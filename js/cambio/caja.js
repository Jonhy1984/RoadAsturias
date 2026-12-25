// La caja de cambios: qué marcha va puesta y qué cuesta le toca por ella al rodillo.
// No sabe nada de pantalla ni de Bluetooth.
import { cuestaParaMarcha, desarrolloMedido, marchasDe } from './marchas.js';

const DE_SALIDA = 2.4; // se empieza por la marcha que más se le parezca: ni para esprintar ni para el Angliru
const RECIEN = 2000; // rato tras cambiar en el que la dureza se mueve más deprisa
const SUAVIZADO = 3; // segundos. La cadencia baila, y el rodillo no tiene que bailar con ella
const CADENCIA_TIPICA = 85;

export class Caja {
  cual;
  cambios = 0;
  #fisico;
  #hora = -Infinity;
  #cadencia = CADENCIA_TIPICA;
  #ultimo = null;
  #medido = { suma: 0, veces: 0 };

  /** ajuste: { tipo: 'zwift' | 'propio', platos, pinones, plato, pinon }, los dos últimos, los que mueven la cadena */
  constructor(ajuste) {
    this.marchas = marchasDe(ajuste);
    this.#fisico = ajuste.plato / ajuste.pinon;
    const lejos = (m) => Math.abs(m.desarrollo - DE_SALIDA);
    this.cual = this.marchas.reduce((mejor, m, i) => (lejos(m) < lejos(this.marchas[mejor]) ? i : mejor), 0);
  }

  get marcha() { return this.marchas[this.cual]; }

  /** Más es más dura. Devuelve si ha cambiado: en los extremos no hay más. */
  mover(pasos, ahora) {
    const nueva = Math.min(this.marchas.length - 1, Math.max(0, this.cual + pasos));
    if (nueva === this.cual) return false;
    this.cual = nueva;
    this.cambios += 1;
    this.#hora = ahora;
    return true;
  }

  recien(ahora) { return ahora - this.#hora < RECIEN; }

  /** La cuesta para el rodillo, en %. Se llama seguido mientras se rueda. */
  cuesta(ahora, { pendiente, cadencia, peso, velocidadRodillo, bici }) {
    const segundos = this.#ultimo === null ? 0 : Math.min(ahora - this.#ultimo, 1000) / 1000;
    this.#ultimo = ahora;
    if (cadencia !== undefined) this.#cadencia += (cadencia - this.#cadencia) * (1 - Math.exp(-segundos / SUAVIZADO));
    if (cadencia > 50 && velocidadRodillo > 5) {
      this.#medido.suma += desarrolloMedido(velocidadRodillo, cadencia);
      this.#medido.veces += 1;
    }
    return cuestaParaMarcha({ pendiente, desarrollo: this.marcha.desarrollo, fisico: this.#fisico, cadencia: this.#cadencia, peso, bici });
  }

  /** Para el informe. Si lo puesto y lo medido no se parecen, el plato o el piñón de los ajustes están mal. */
  resumen() {
    const { suma, veces } = this.#medido;
    const n = (x) => x.toLocaleString('es-ES', { maximumFractionDigits: 2 });
    return `Cambio virtual: ${this.cambios} cambios, acaba en la ${this.cual + 1} de ${this.marchas.length}. Plato entre piñón: ${n(this.#fisico)} en los ajustes, ${veces ? n(suma / veces) : 'sin dato'} según el rodillo`;
  }
}
