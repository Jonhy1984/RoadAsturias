// Lo que pasa cuando ya se lleva mucho rato pedaleado: el muñeco habla solo y, más tarde, se para a su lado una ambulancia por si acaso.
// Solo cuentas, sin pantalla.
import { A_SOLAS } from './frases.js';

const HABLA = [420, 840]; // segundos pedaleados entre una frase y otra
const EMPIEZA = [0, 240]; // y desde que ya puede hablar hasta la primera
const AMBULANCIA = [4800, 6300]; // la primera, entre 80 y 105 minutos
const OTRA = [3600, 5400]; // y las siguientes

export class Largo {
  #memoria;
  #decir;
  #entre;
  #habla;
  #ambulancia;
  #antes = 0;

  constructor({ memoria, decir, azar = Math.random }) {
    this.#memoria = memoria;
    this.#decir = decir;
    this.#entre = ([a, b]) => a + (b - a) * azar();
    this.empezar();
  }

  /** Una salida nueva. */
  empezar() {
    this.#antes = 0;
    this.#habla = A_SOLAS[1][0][0] * 60 + this.#entre(EMPIEZA);
    this.#ambulancia = this.#entre(AMBULANCIA);
  }

  /**
   * @param datos {{ pedaleado, muneco, libre }} pedaleado: segundos dando pedales en la salida; libre: si no hay otra broma ni un esfuerzo que lo deje sin aire
   * @returns si ya toca la ambulancia
   */
  avanzar({ pedaleado, muneco = 1, libre }) {
    if (pedaleado < this.#antes) this.empezar();
    this.#antes = pedaleado;
    if (!libre) return false;
    if (pedaleado > this.#ambulancia) {
      this.#ambulancia = pedaleado + this.#entre(OTRA);
      this.#habla = Math.max(this.#habla, pedaleado + 120);
      return true;
    }
    if (pedaleado > this.#habla) {
      this.#habla = pedaleado + this.#entre(HABLA);
      const [desde, frases] = A_SOLAS[muneco].findLast(([minutos]) => pedaleado >= minutos * 60);
      this.#decir('yo', 'Tú', this.#memoria.sacar(`bromas: a solas ${muneco} ${desde}`, frases));
    }
    return false;
  }
}
