// El cartel del fantasma: qué puerto se sube, cuánto se le saca y de qué día es. Y antes de salir, contra cuál se corre.
import { guardarFantasma, leerFantasma } from '../perfiles/almacen.js';
import { formatoTiempo } from '../sesion.js';

const $ = (id) => document.getElementById(id);
const escribir = (id, texto) => { if ($(id).textContent !== texto) $(id).textContent = texto; };
const km = (m) => (m / 1000).toLocaleString('es-ES', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const dia = (inicio) => new Date(inicio).toLocaleDateString('es-ES', { day: 'numeric', month: 'long' });
const tiempo = (ms) => formatoTiempo(Math.round(ms / 1000) * 1000).replace(/^0(?=\d:)/, '');
/** Menos de un segundo es ir a la par: los puntos guardados no dan para más. */
const PAR = 1000;

export class CartelFantasma {
  #lista = document.querySelector('#fantasma-cual select');

  constructor() {
    this.#lista.addEventListener('change', () => guardarFantasma(this.#lista.value));
  }

  /** @param fantasma el que lleva la cuenta, si se está rodando, o null; antes, si aún se puede elegir */
  pintar(fantasma, metros, { antes }) {
    $('fantasma-cual').hidden = !antes;
    if (antes && document.activeElement !== this.#lista) this.#lista.value = leerFantasma();
    const { curso, resultado } = fantasma ?? {};
    const carrera = curso && fantasma.carrera(performance.now(), metros);
    $('fantasma').hidden = !carrera && !resultado;
    if (carrera) {
      const { diferencia, ficha, tiempoRival, arriba } = carrera;
      const par = Math.abs(diferencia) < PAR;
      $('fantasma').dataset.va = par ? 'par' : diferencia > 0 ? 'delante' : 'detras';
      escribir('fantasma-puerto', `${curso.puerto.puerto}, quedan ${km(curso.falta)} km`);
      escribir('fantasma-va', arriba ? 'Ya te espera arriba' : par ? 'Vais a la par' : `${tiempo(Math.abs(diferencia))} por ${diferencia > 0 ? 'delante' : 'detrás'}`);
      escribir('fantasma-cuando', `Tu subida del ${dia(ficha.inicio)}: ${tiempo(tiempoRival)}`);
    } else if (resultado) {
      const { puerto, tiempo: mio, diferencia, ficha } = resultado;
      const par = diferencia !== null && Math.abs(diferencia) < PAR;
      $('fantasma').dataset.va = diferencia === null || par ? 'par' : diferencia > 0 ? 'delante' : 'detras';
      escribir('fantasma-puerto', `${puerto}, coronado`);
      escribir('fantasma-va', tiempo(mio));
      escribir('fantasma-cuando', diferencia === null ? 'Apuntado: ya puedes correr contra este tiempo otro día'
        : `${par ? 'Clavado a' : `${tiempo(Math.abs(diferencia))} ${diferencia > 0 ? 'menos' : 'más'} que`} tu fantasma del ${dia(ficha.inicio)}`);
    }
  }
}
