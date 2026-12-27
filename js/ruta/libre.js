// Rodar libre: se sale de un sitio y en cada rotonda se elige por dónde seguir. Lleva la cuenta del camino, de lo que se
// ofrece en la próxima rotonda y de traer a tiempo las carreteras que hagan falta. Sin pantalla.
import { Camino } from '../mundo/camino.js';
import { fichaDe } from '../mundo/red.js';

export const AVISO = 1000; // metros antes de la rotonda en los que se pregunta
const MONTAR = 2000; // y en los que se empieza a montar la carretera marcada, para que esté al llegar
export const CIERRE = 150; // y en los que ya se coge lo que esté marcado
const RECIEN = 500; // metros que hay que alejarse de una rotonda para dar la vuelta: si no, se vuelve a ella sin tiempo de elegir
const BOCA = 30; // y los que hay que dejar hasta un túnel
const GUARDADAS = 3; // carreteras que se tienen a mano, por si se vuelve a ellas

export class Libre {
  camino = null;
  /** Lo que se puede hacer en la próxima rotonda: { sitio, opciones, marcada, aLaVista, pregunta, metros }. «pregunta» es que haya algo que elegir. */
  oferta = null;
  /** Lo último que se ha cogido, hasta que se deja atrás la rotonda: { sitio, opcion, opciones, hasta }. */
  decidido = null;
  #red;
  #cargar;
  #registrar;
  #vias = new Map(); // archivo: { via, promesa }, de la más olvidada a la más usada
  #salida = null;

  /** @param cargar(archivo) trae una carretera */
  constructor(red, { cargar, registrar = () => {} }) {
    this.#red = red;
    this.#cargar = cargar;
    this.#registrar = registrar;
  }

  /** Trae una carretera, o la da si ya estaba. */
  #traer(archivo) {
    const guardada = this.#vias.get(archivo);
    if (guardada) {
      this.#vias.delete(archivo);
      this.#vias.set(archivo, guardada);
      return guardada.promesa;
    }
    const nueva = { via: null, promesa: null };
    nueva.promesa = this.#cargar(archivo).then((via) => { nueva.via = via; return via; }).catch((error) => {
      // Que se pueda volver a intentar
      this.#vias.delete(archivo);
      throw error;
    });
    this.#vias.set(archivo, nueva);
    while (this.#vias.size > GUARDADAS) this.#vias.delete(this.#vias.keys().next().value);
    return nueva.promesa;
  }

  /** Prepara la salida, que es la opción que da Red.salida. Falla si no se puede traer la carretera. */
  async preparar(opcion) {
    const [archivo] = fichaDe(opcion);
    const via = await this.#traer(archivo);
    this.#salida = { opcion, archivo, via };
    this.volver();
  }

  /** Otra vez en la salida, con el camino por hacer. */
  volver() {
    const { opcion, archivo, via } = this.#salida;
    this.camino = new Camino(opcion, archivo, via);
    this.decidido = null;
    this.#ofrecer();
  }

  /** Mira qué hay en la rotonda a la que se va y marca lo que se hará si no se dice nada. */
  #ofrecer() {
    const { opcion, ultima: { archivo, vuelve, sale, largo } } = this.camino;
    const opciones = this.#red.opciones(opcion.destino, opcion);
    // Recién salido no hay a dónde volver: esa carretera es una más
    const nueva = opcion.ultimos && opciones.find((o) => o.atras);
    if (nueva) nueva.nombre = opcion.nombre;
    const nombres = opciones.map((o) => o.nombre);
    for (const o of opciones) o.despues = o.atras ? [] : this.#red.masAlla(o, nombres);
    const siga = this.#red.porDefecto(opciones, { archivo, s: vuelve ? sale - largo : sale + largo, vuelve });
    this.oferta = { sitio: opcion.destino, opciones, marcada: opciones.indexOf(siga), aLaVista: false, pregunta: opciones.filter((o) => !o.atras).length !== 1, metros: largo };
    this.#pedir(siga);
  }

  /** Va trayendo la carretera de una opción. Si no se puede, ya se verá al llegar. */
  #pedir(opcion) { this.#traer(this.archivoDe(opcion)).catch((error) => this.#registrar(`Rodar libre: ${error.message}`)); }

  /** En qué ficha se rodaría esa opción: si se puede, en la que ya se está. */
  archivoDe(opcion) { return fichaDe(opcion, this.camino.ultima.archivo)[0]; }

  #lista(opcion) {
    const archivo = this.archivoDe(opcion);
    return archivo === this.camino.ultima.archivo ? this.camino.ultima.via : this.#vias.get(archivo)?.via ?? null;
  }

  marcar(cual) {
    const { oferta } = this;
    if (!oferta?.aLaVista || !oferta.pregunta || !oferta.opciones[cual]) return;
    oferta.marcada = cual;
    this.#pedir(oferta.opciones[cual]);
  }

  /** Mueve la marca a la izquierda (-1) o a la derecha (1). */
  mover(pasos) {
    if (!this.oferta) return;
    this.marcar(Math.min(this.oferta.opciones.length - 1, Math.max(0, this.oferta.marcada + pasos)));
  }

  /** La carretera que toca después, si es otra y ya está traída: { via, sitio } para ir montándola. */
  get siguiente() {
    const { oferta } = this;
    if (!oferta || oferta.metros > MONTAR) return null;
    const opcion = oferta.opciones[oferta.marcada];
    const via = this.#lista(opcion);
    if (!via || via === this.camino.ultima.via) return null;
    return { via, sitio: via.punto(fichaDe(opcion, this.archivoDe(opcion))[1]) };
  }

  /** Por qué no se puede dar la vuelta en ese metro, o null si se puede. @param m donde se empezaría a girar */
  pegaParaVolver(m) {
    const { camino } = this;
    const { tipo, inicio, largo, archivo, via, vuelve } = camino.ultima;
    if (tipo !== 'tramo' || m < inicio) return 'Aún estás en la rotonda.';
    if (inicio + largo - m <= CIERRE) return 'La rotonda está encima.';
    const { s } = camino.punto(m);
    const [, punta] = fichaDe(camino.opcion, archivo);
    if ((s - punta) * (vuelve ? -1 : 1) < RECIEN) return 'Un poco más adelante: acabas de salir.';
    // Lo que ocupa el giro, y un poco más
    if ([-1, 1].some((lado) => via.enTunel(via.punto(s + lado * 8), BOCA))) return 'En el túnel no se puede.';
    return null;
  }

  /** Da la vuelta en ese metro, que tiene que valer: se vuelve a la rotonda de la que se venía. */
  darLaVuelta(m) {
    const { camino } = this;
    const { opcion } = camino;
    const vuelta = this.#red.opciones(opcion.destino, opcion).find((o) => o.atras);
    camino.darLaVuelta(m, vuelta);
    this.decidido = null;
    this.#registrar(`Media vuelta, hacia ${vuelta.destino}`);
    this.#ofrecer();
  }

  /** @param m metros rodados desde la salida */
  avanzar(m) {
    const { camino, oferta } = this;
    camino.olvidar(m);
    if (this.decidido?.hasta <= m) this.decidido = null;
    oferta.metros = Math.max(0, camino.largo - m);
    if (oferta.metros > CIERRE) {
      oferta.aLaVista = oferta.metros <= AVISO;
      return;
    }
    const { opciones, marcada, sitio } = oferta;
    // Sin internet puede no haber llegado la elegida: se sigue por lo que haya, y si no hay más, se da la vuelta
    const puede = [opciones[marcada], ...opciones].find((o) => this.#lista(o));
    if (puede !== opciones[marcada]) this.#registrar(`En ${sitio} no ha llegado a tiempo la carretera de ${opciones[marcada].nombre}`);
    this.#registrar(`En ${sitio}: ${puede.nombre}, hacia ${puede.destino}`);
    camino.seguir(puede, this.archivoDe(puede), this.#lista(puede));
    this.decidido = { sitio, opcion: puede, opciones, hasta: camino.ultima.inicio };
    this.#ofrecer();
  }
}
