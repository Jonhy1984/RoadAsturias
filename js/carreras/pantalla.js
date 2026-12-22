// La carrera en la pista: elegirla, la salida, el marcador y el final. Las cuentas están en eliminacion.js.
import { Eliminacion, FTP_DE_EJEMPLO, NIVELES } from './eliminacion.js';
import { RIVALES } from './rivales.js';

const $ = (id) => document.getElementById(id);
const PARA_SALIR = 10; // segundos de cuenta atrás
const PARA_SEGUIR = 5; // tras una pausa o un corte
const SALTO_MAXIMO = 5; // el mismo que el de la rodada
const MEDALLAS = ['🥇', '🥈', '🥉'];

const escribir = (id, texto) => { if ($(id).textContent !== texto) $(id).textContent = texto; };
const nombre = (corredor) => (corredor.tu ? 'Tú' : RIVALES[corredor.numero][0]);
const elegido = (que) => document.querySelector(`[name=${que}]:checked`).value;

function alAzar(cuantos) {
  const numeros = RIVALES.map((_, i) => i);
  return Array.from({ length: cuantos }, () => numeros.splice(Math.floor(Math.random() * numeros.length), 1)[0]);
}

export class Carreras {
  #fase = null; // null, elegir, salida, corriendo o final
  #carrera = null;
  #cuenta = 0;
  #ultimo = 0;
  #noticia = { texto: '', queda: 0 };
  #rodada;
  #opciones;

  /** @param opciones {{ rodada, traerRivales: () => Promise, pega: () => string | null, ftp: () => number | undefined, registrar }} */
  constructor({ rodada, ...opciones }) {
    this.#rodada = rodada;
    this.#opciones = opciones;
    $('carrera').addEventListener('click', () => (this.#fase === 'elegir' ? this.#cerrar() : this.#elegir()));
    $('carrera-cerrar').addEventListener('click', () => this.#cerrar());
    $('carrera-salir').addEventListener('click', () => this.#salir());
    $('carrera-otra').addEventListener('click', () => this.#elegir());
    $('carrera-fin').addEventListener('click', () => this.#cerrar());
    for (const [clave, { nombre: titulo }] of Object.entries(NIVELES)) escribir(`nivel-${clave}`, titulo);
  }

  /** A qué altura de la madera vas tú, si lo decide la carrera. */
  get carril() { return this.#carrera?.tu.carril; }

  async #elegir() {
    this.#carrera = null;
    this.#poner('elegir');
    escribir('carrera-pega', 'Llamando a los rivales…');
    $('carrera-salir').disabled = true;
    try {
      await this.#opciones.traerRivales();
      $('carrera-salir').disabled = false;
      escribir('carrera-pega', this.#opciones.ftp() ? '' : `Sin tu FTP, los rivales van a la medida de uno de ${FTP_DE_EJEMPLO} W.`);
    } catch (error) {
      this.#opciones.registrar(`Rivales: ${error.name}: ${error.message}`);
      escribir('carrera-pega', 'Los rivales no han venido. El motivo está en Detalles técnicos.');
    }
  }

  #cerrar() {
    this.#carrera = null;
    this.#poner(null);
  }

  #salir() {
    const pega = this.#opciones.pega();
    escribir('carrera-pega', pega ?? '');
    if (pega) return;
    const nivel = elegido('carrera-nivel');
    const quienes = alAzar(Number(elegido('carrera-rivales')));
    this.#rodada.carrera = { quieta: true, rebufo: 1 };
    this.#carrera = new Eliminacion({ quienes, nivel, ftp: this.#opciones.ftp(), peso: this.#rodada.pesoUsado });
    this.#rodada.colocar(this.#carrera.tu.sitio);
    this.#cuenta = PARA_SALIR;
    this.#noticia = { texto: '', queda: 0 };
    this.#poner('salida');
    this.#pintar('en marcha', 0);
    this.#opciones.registrar(`Carrera de eliminación: ${quienes.length} rivales, nivel ${NIVELES[nivel].nombre}`);
  }

  #poner(fase) {
    this.#fase = fase;
    const corre = fase === 'salida' || fase === 'corriendo';
    if (!corre) this.#rodada.carrera = null;
    $('carrera').hidden = corre || fase === 'final';
    $('carrera-elegir').hidden = fase !== 'elegir';
    $('carrera-marcador').hidden = !corre;
    $('carrera-final').hidden = fase !== 'final';
    $('carrera-cuenta').hidden = true;
  }

  /** Va detrás de rodada.avanzar(). @param estado el del cronómetro */
  avanzar(ahora, estado) {
    const segundos = Math.min(Math.max(0, (ahora - this.#ultimo) / 1000), SALTO_MAXIMO);
    this.#ultimo = ahora;
    if (!this.#carrera) return;
    const rodada = this.#rodada;
    if (this.#fase === 'final') {
      this.#carrera.avanzar(segundos, rodada);
      return;
    }
    if (estado === 'parada') {
      this.#opciones.registrar('Carrera abandonada');
      this.#cerrar();
      return;
    }
    if (estado === 'pausada') {
      // Todo congelado, y al volver hay unos segundos para coger los pedales
      rodada.carrera.quieta = true;
      if (this.#fase === 'corriendo') this.#cuenta = PARA_SEGUIR;
    } else if (this.#cuenta > 0) {
      // Al empezar una sesión la rodada se va a la meta: hay que devolverla a la parrilla
      if (this.#fase === 'salida') rodada.colocar(this.#carrera.tu.sitio);
      this.#cuenta -= segundos;
      if (this.#cuenta <= 0) {
        rodada.carrera.quieta = false;
        this.#noticia = { texto: this.#fase === 'salida' ? '¡A correr!' : '¡Seguimos!', queda: 3 };
        this.#fase = 'corriendo';
      }
    } else {
      this.#correr(segundos);
    }
    if (this.#fase !== 'final') this.#pintar(estado, segundos);
  }

  #correr(segundos) {
    const carrera = this.#carrera;
    carrera.avanzar(segundos, this.#rodada);
    this.#rodada.carrera.rebufo = carrera.rebufo;
    for (const cae of carrera.novedades.splice(0)) {
      this.#noticia = { texto: `¡Fuera ${nombre(cae)}! Quedáis ${carrera.vivos.length}.`, queda: 5 };
    }
    if (carrera.tu.fuera || carrera.acabada) this.#terminar();
  }

  #terminar() {
    const carrera = this.#carrera;
    const orden = carrera.resolver();
    const puesto = orden.findIndex((c) => c.tu) + 1;
    carrera.paseo = true;
    this.#opciones.registrar(`Carrera terminada: ${puesto} de ${orden.length} en ${Math.round(carrera.segundos)} s`);
    escribir('carrera-titulo', puesto === 1 ? '¡Has ganado!' : puesto <= 3 ? `¡Al podio! ${puesto}.º de ${orden.length}` : `Eliminado: ${puesto}.º de ${orden.length}`);
    escribir('carrera-coletilla', puesto === 1 ? 'La sidra la paga el resto.' : puesto === orden.length ? 'El primero en llegar a la ducha.' : `Has dejado atrás a ${orden.length - puesto}.`);
    const filas = orden.slice(0, 3).map((c, i) => [c, `${MEDALLAS[i]} ${nombre(c)}`]);
    if (puesto > 3) filas.push([orden[puesto - 1], `${puesto}.º Tú`]);
    $('carrera-podio').replaceChildren(...filas.map(([c, texto]) => {
      const fila = document.createElement('li');
      fila.textContent = texto;
      fila.classList.toggle('tuyo', Boolean(c.tu));
      return fila;
    }));
    this.#poner('final');
  }

  #pintar(estado, segundos) {
    const { vivos, tu, meta } = this.#carrera;
    const puesto = vivos.indexOf(tu) + 1;
    const falta = Math.ceil((meta - tu.sitio) / 10) * 10;
    const saliendo = this.#fase === 'salida';
    const ultimo = !saliendo && puesto === vivos.length;
    escribir('carrera-puesto', saliendo ? `Sois ${vivos.length}` : `${puesto}.º de ${vivos.length}`);
    escribir('carrera-falta', falta <= 0 ? 'Has cruzado. A ver quién cae…'
      : vivos.length === 2 ? `Final: gana el primero en ${falta} m`
        : ultimo ? `¡Vas último! Te vas a casa en ${falta} m`
          : `El último cae en ${falta} m`);
    $('carrera-marcador').dataset.apuro = ultimo ? 'si' : '';
    this.#noticia.queda = Math.max(0, this.#noticia.queda - segundos);
    escribir('carrera-noticia', this.#noticia.queda > 0 ? this.#noticia.texto : '');
    const contando = this.#cuenta > 0;
    $('carrera-cuenta').hidden = !contando;
    if (contando) {
      escribir('carrera-numero', estado === 'pausada' ? 'En pausa' : String(Math.ceil(this.#cuenta)));
      $('carrera-numero').classList.toggle('cifra', estado !== 'pausada');
      escribir('carrera-consejo', estado === 'pausada' ? 'La carrera te espera donde la dejaste.' : saliendo ? 'Cada dos vueltas cae el último.' : '¡A los pedales!');
    }
  }

  /** Los rivales, como los quiere el dibujo: cada uno en su número y null si no está en la pista. */
  marcha() {
    if (!this.#carrera) return [];
    const lista = Array(RIVALES.length).fill(null);
    const quieta = this.#rodada.carrera?.quieta;
    for (const c of this.#carrera.rivales) {
      const metros = c.sitio - (c.visto ?? c.sitio);
      c.visto = c.sitio;
      if (c.fuera && c.velocidad < 1) continue; // ya se ha bajado de la bici
      lista[c.numero] = {
        sitio: c.sitio, carril: c.carril, velocidad: c.velocidad, metros, vatios: c.vatios,
        cadencia: quieta || c.vatios <= 0 ? 0 : Math.min(118, Math.max(55, 88 + (c.velocidad - 10.5) * 6)),
        dePie: Boolean(c.esprinta) && c.vatios > c.ftp * 1.25,
      };
    }
    return lista;
  }
}
