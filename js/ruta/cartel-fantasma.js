// El fantasma en pantalla: solo cuánto se le saca, en la ficha de la subida. Y antes de salir, contra cuál se corre.
import { guardarFantasma, leerFantasma } from '../perfiles/almacen.js';
import { formatoTiempo } from '../sesion.js';

const tiempo = (ms) => formatoTiempo(Math.round(ms / 1000) * 1000).replace(/^0(?=\d:)/, '');
/** Menos de un segundo es ir a la par: los puntos guardados no dan para más. */
const PAR = 1000;

export class CartelFantasma {
  #lista = document.querySelector('#fantasma-cual select');
  #carteles = document.querySelectorAll('.fantasma'); // en el mapa y, donde no cabe, en la ficha de la carretera

  constructor() {
    this.#lista.addEventListener('change', () => guardarFantasma(this.#lista.value));
  }

  /** @param fantasma el que lleva la cuenta, si se está rodando, o null; antes, si aún se puede elegir */
  pintar(fantasma, metros, { antes }) {
    document.getElementById('fantasma-cual').hidden = !antes;
    if (antes && document.activeElement !== this.#lista) this.#lista.value = leerFantasma();
    // Al coronar se queda un rato lo que ha salido al final
    const { diferencia = null } = (fantasma?.curso ? fantasma.carrera(performance.now(), metros) : fantasma?.resultado) ?? {};
    const va = diferencia === null ? '' : Math.abs(diferencia) < PAR ? 'par' : diferencia > 0 ? 'delante' : 'detras';
    const texto = !va ? '' : va === 'par' ? 'a la par' : `${tiempo(Math.abs(diferencia))} por ${va === 'delante' ? 'delante' : 'detrás'}`;
    for (const cartel of this.#carteles) {
      cartel.hidden = !va;
      cartel.dataset.va = va;
      if (cartel.textContent !== texto) cartel.textContent = texto;
    }
  }
}
