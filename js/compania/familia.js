// Cuándo hablan los de la casa de la familia: al pasar cerca, una vez por pasada. Solo cuentas, sin pantalla.
import { paraQuien } from '../bromas/bromas.js';
import { loQueDura } from '../ruta/vineta.js';
import { EL, ELLA } from './frases/familia.js';

const LLAMA = 62; // metros a los que te ve venir
const OTRA_VEZ = 250; // y los que tienes que alejarte para que vuelva a llamarte
const CALLAN = 9; // segundos antes de un cruce
const CONTESTA = 0.6; // las veces que ella también dice algo

export class VozDeCasa {
  #memoria;
  #decir;
  #azar;
  #ya = false;
  #falta = 0; // segundos hasta que conteste ella
  #habla = 0; // segundos que le quedan a quien habla
  #antes = null; // la casa de la última vez: cambia al cambiar de carretera

  /** @param decir(quien, nombre, frase) quien: 'el' o 'ella' */
  constructor({ memoria, decir, azar = Math.random }) {
    this.#memoria = memoria;
    this.#decir = decir;
    this.#azar = azar;
  }

  /** @param casa la del paisaje: { distancia, hacen, datos, hablando }, o undefined si no la hay. margen: segundos hasta un cruce, donde callan */
  avanzar(dt, casa, muneco, margen = Infinity) {
    if (casa !== this.#antes) {
      this.#antes = casa;
      this.#ya = false;
      this.#falta = this.#habla = 0;
    }
    if (!casa) return;
    this.#habla -= dt;
    if (this.#habla <= 0) casa.hablando = null;
    if (casa.distancia > OTRA_VEZ) this.#ya = false;
    if (margen < CALLAN) { this.#falta = 0; return; }
    if (!this.#ya && casa.distancia < LLAMA) {
      this.#ya = true;
      const que = this.#azar() < 0.2 ? 'siempre' : casa.hacen.el;
      const dura = this.#soltar(casa, 'el', this.#memoria.sacar(`casa: ${que}`, EL[que]), muneco);
      this.#falta = this.#azar() < CONTESTA ? dura : 0;
    } else if (this.#falta > 0 && (this.#falta -= dt) <= 0 && casa.distancia < LLAMA) {
      this.#soltar(casa, 'ella', this.#memoria.sacar('casa: ella', ELLA), muneco);
    }
  }

  #soltar(casa, quien, frase, muneco) {
    const dicha = paraQuien(frase, muneco);
    this.#decir(quien, casa.datos[quien].nombre, dicha);
    casa.hablando = quien;
    this.#habla = loQueDura(dicha);
    return this.#habla + 0.2;
  }
}
