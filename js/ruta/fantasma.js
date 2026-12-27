// El fantasma: en cada puerto, uno mismo otro día. Mira qué puerto se está subiendo, cronometra la subida y, si hay una
// anterior del mismo puerto y el mismo lado, dice dónde iría aquel día en este momento. Sin pantalla.
import { puertoEn } from '../mundo/puertos.js';
import * as almacenDeChrome from '../salidas/almacen.js';
import { CUENTAS, elegirSubida, Estela } from '../salidas/subidas.js';

const PASARSE = 60; // metros que se pueden llevar subidos y que cuente como empezar en el pie: los datos llegan a saltos
const PERDERSE = 300; // metros fuera del puerto para darlo por dejado. Dentro de una rotonda no se sabe por dónde se va
const RESULTADO = 15000; // lo que se enseña al acabar

export class Fantasma {
  /** Los puertos subidos enteros en esta salida, para su ficha. */
  subidas = [];
  /**
   * El puerto que se está subiendo, o null: { puerto, pie, tiempoPie, metros, tiempo, rival, estela }.
   * pie y metros, los rodados; tiempoPie y tiempo, los del cronómetro. rival es { ficha, subida }.
   */
  curso = null;
  /** Lo que ha pasado en el último: { puerto, tiempo, diferencia o null si no había fantasma, marca: si ha batido la mejor suya, hasta }. */
  resultado = null;
  #almacen;
  #registrar;
  #quien = null;
  #fichas = Promise.resolve([]);
  #ultimo = null; // { ahora, enMarcha }
  #ultimoMetro = 0; // el último en el que se estaba dentro del puerto
  #vuelta = -Infinity; // metros rodados en la última media vuelta: lo de antes no es de la subida siguiente

  constructor({ registrar = () => {}, almacen = almacenDeChrome } = {}) {
    this.#registrar = registrar;
    this.#almacen = almacen;
  }

  /** @param quien {{ persona: string | null, simulada: boolean, cual: 'mejor' | 'ultima' | 'no' }} */
  empezar(quien) {
    Object.assign(this, { subidas: [], curso: null, resultado: null });
    this.#quien = quien;
    this.#vuelta = -Infinity;
    this.#fichas = quien.cual === 'no' ? Promise.resolve([]) : this.#almacen.listar().catch((error) => {
      this.#registrar(`Fantasma: no puedo leer las salidas (${error.message})`);
      return [];
    });
  }

  acabar() { this.curso = null; }

  /** Se va a dar la vuelta. Si aún se está en el puerto, esa subida no cuenta. @param metros los rodados al girar; via y punto, dónde se gira */
  darLaVuelta(metros, via, { s, vuelve }) {
    this.#vuelta = metros;
    if (puertoEn(via, s, vuelve)?.nombre === this.curso?.puerto.puerto) this.curso = null;
  }

  /** Trae la salida contra la que se corre. Mientras llega, se sigue cronometrando igual. */
  async #buscarRival(curso) {
    try {
      const fichas = await this.#fichas;
      curso.mejor = elegirSubida(fichas, curso.puerto, { ...this.#quien, cual: 'mejor' })?.subida ?? null;
      const rival = elegirSubida(fichas, curso.puerto, this.#quien);
      if (!rival) return;
      const salida = await this.#almacen.leer(rival.ficha.id);
      if (!salida) return;
      const estela = new Estela(salida.trozos, rival.subida);
      if (estela.vale) Object.assign(curso, { rival, estela });
    } catch (error) {
      this.#registrar(`Fantasma: ${error.message}`);
    }
  }

  /**
   * @param punto dónde se está: { s, vuelve }, y via, la carretera
   * @param datos {{ enMarcha, metros, velocidad, tiempo }} los rodados, metros por segundo y milisegundos de cronómetro
   */
  actualizar(ahora, via, { s, vuelve }, { enMarcha, metros, velocidad, tiempo }) {
    this.#ultimo = { ahora, enMarcha };
    if (this.resultado?.hasta < ahora) this.resultado = null;
    const puerto = puertoEn(via, s, vuelve);
    const { curso } = this;
    if (curso) {
      Object.assign(curso, { metros, tiempo });
      if (puerto?.nombre === curso.puerto.puerto) {
        this.#ultimoMetro = metros;
        curso.falta = Math.abs(puerto.cima - s);
        return;
      }
      // Pasada la cima ya no se está en el puerto. Si faltaba menos de lo que se ha andado, es que se ha coronado
      const pasado = metros - this.#ultimoMetro;
      if (pasado < 150 && curso.falta <= pasado + 5) this.#coronar(ahora, metros - Math.max(0, pasado - curso.falta), velocidad);
      else if (puerto || pasado > PERDERSE) this.curso = null;
      if (this.curso) return;
    }
    if (!puerto || !enMarcha) return;
    const subido = Math.abs(s - puerto.pie);
    if (subido > PASARSE || metros - subido < this.#vuelta) return;
    const atras = Math.min(subido, metros);
    const nuevo = {
      puerto: { puerto: puerto.nombre, lado: puerto.lado, largo: puerto.largo },
      pie: metros - atras, tiempoPie: tiempo - (velocidad > 0.5 ? (atras / velocidad) * 1000 : 0),
      metros, tiempo, falta: puerto.largo - subido, rival: null, estela: null,
    };
    this.#ultimoMetro = metros;
    this.curso = nuevo;
    this.resultado = null;
    this.#buscarRival(nuevo);
  }

  /** @param cima metros rodados al pasar por ella */
  #coronar(ahora, cima, velocidad) {
    const { curso } = this;
    const { puerto, lado, largo } = curso.puerto;
    const tiempo = Math.round(curso.tiempo - curso.tiempoPie - (velocidad > 0.5 ? ((curso.metros - cima) / velocidad) * 1000 : 0));
    const redondo = (m) => Math.round(m * 10) / 10;
    this.subidas = [...this.subidas, { puerto, lado, largo: Math.round(largo), pie: redondo(curso.pie), cima: redondo(cima), tiempo, cuentas: CUENTAS }];
    const desde = this.#salidaComun(curso);
    // Cada uno, de la salida común a su propia cima
    const diferencia = desde && (curso.estela.tiempoEn(curso.rival.subida.pie) + curso.rival.subida.tiempo - desde.suyo) - (curso.tiempoPie + tiempo - desde.mio);
    const { mejor } = curso;
    // A igualdad de ritmo, como al elegirla: el pie no siempre queda en el mismo metro
    const marca = Boolean(mejor) && tiempo / largo < mejor.tiempo / mejor.largo;
    this.resultado = { puerto, tiempo, diferencia, marca, ficha: curso.rival?.ficha ?? null, hasta: ahora + RESULTADO };
    this.#registrar(`${puerto}: ${(tiempo / 60000).toFixed(1)} minutos${desde ? `, ${Math.round(Math.abs(diferencia) / 1000)} s ${diferencia >= 0 ? 'menos' : 'más'} que el fantasma` : ', sin fantasma'}`);
    this.curso = null;
  }

  /**
   * Desde dónde se compara: { corrido, mio, suyo }, o null si aún no se puede. corrido es lo que hay que sumar a mis
   * metros para tener los suyos; mio y suyo, el cronómetro de cada uno en la salida común. Casi siempre es el pie. Si en
   * la otra carretera quedaba en otro metro, se cuadran por la cima; y si aquel día se salió ya más arriba, se espera a llegar allí.
   */
  #salidaComun(curso) {
    const { estela, rival, pie, puerto, tiempoPie } = curso;
    if (!estela) return null;
    const corrido = rival.subida.pie + rival.subida.largo - puerto.largo - pie;
    if (estela.empieza <= pie + corrido + 1) return { corrido, mio: tiempoPie, suyo: estela.tiempoEn(pie + corrido) };
    if (!curso.espera && curso.metros + corrido >= estela.empieza) curso.espera = { metros: curso.metros, tiempo: curso.tiempo };
    return curso.espera ? { corrido, mio: curso.espera.tiempo, suyo: estela.tiempoEn(curso.espera.metros + corrido) } : null;
  }

  /**
   * Cómo va la carrera en este instante, o null si no se corre contra nadie.
   * @param metros los rodados
   * @returns {{ delante, diferencia, vatios, cadencia, velocidad, metros, arriba, ficha, tiempoRival }} delante, los metros
   *   que saca el fantasma, negativos si va detrás; diferencia, los milisegundos que se le sacan a él; metros, los suyos de
   *   aquel día, para mover las ruedas; arriba, si ya ha coronado y espera en la cima
   */
  carrera(ahora, metros) {
    const { curso } = this;
    const desde = curso && this.#salidaComun(curso);
    if (!desde) return null;
    const { estela, rival: { ficha, subida } } = curso;
    // Entre dato y dato el cronómetro sigue
    const pasa = this.#ultimo.enMarcha ? Math.min(Math.max(0, ahora - this.#ultimo.ahora), 1500) : 0;
    const suTiempo = desde.suyo + curso.tiempo - desde.mio + pasa;
    const suyo = estela.en(suTiempo);
    const arriba = suyo.metros >= subida.cima;
    const quieto = { vatios: 0, cadencia: 0, velocidad: 0 };
    return {
      ...suyo, ...((arriba || !this.#ultimo.enMarcha) && quieto), ...(arriba && { metros: subida.cima }), arriba, ficha, tiempoRival: subida.tiempo,
      delante: Math.min(suyo.metros, subida.cima) - desde.corrido - metros,
      diferencia: estela.tiempoEn(Math.min(metros + desde.corrido, subida.cima)) - suTiempo,
    };
  }
}
