// Cuándo saluda el andarín de La Madera: una vez por pasada, al tenerlo cerca. Solo cuentas, sin pantalla.
import { paraQuien } from '../bromas/bromas.js';
import { ANDARIN } from './frases/vecinos.js';

const SALUDA = 48; // metros

export class SaludoDelAndarin {
  #memoria;
  #decir;
  #saludado = null; // el sitio en el que ya saludó: en cada pasada sale en uno nuevo

  /** @param decir(quien, nombre, frase) */
  constructor({ memoria, decir }) {
    this.#memoria = memoria;
    this.#decir = decir;
  }

  /** @param andarin el del paisaje: { distancia, cuentas: { sitio } }, o undefined si no lo hay */
  avanzar(andarin, muneco, margen = Infinity) {
    const sitio = andarin?.cuentas.sitio;
    if (!sitio || sitio === this.#saludado || andarin.distancia > SALUDA || margen < 9) return;
    this.#saludado = sitio;
    this.#decir('andarin', 'Paisano', paraQuien(this.#memoria.sacar('andarín', ANDARIN), muneco));
  }
}
