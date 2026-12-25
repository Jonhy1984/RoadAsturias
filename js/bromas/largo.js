// Lo que pasa según el rato que se lleve pedaleado: el muñeco come cosas cada vez más gordas, habla solo y, más tarde, se para a su lado una ambulancia por si acaso.
// Solo cuentas, sin pantalla.
import { A_SOLAS, COMIDAS } from './frases.js';

const HABLA = [780, 1380]; // segundos pedaleados entre una frase y otra
const EMPIEZA = [0, 240]; // y desde que ya puede hablar hasta la primera
const AMBULANCIA = [4800, 6300]; // la primera, entre 80 y 105 minutos
const OTRA = [3600, 5400]; // y las siguientes
const REPITE = [1300, 1900]; // entre comida y comida cuando ya se han acabado las de la lista
const PLATOS = 3; // las últimas, que son las que repite

export class Largo {
  #memoria;
  #decir;
  #entre;
  #habla;
  #ambulancia;
  #antes = 0;
  #comidas = 0;
  #come;

  constructor({ memoria, decir, azar = Math.random }) {
    this.#memoria = memoria;
    this.#decir = decir;
    this.#entre = ([a, b]) => a + (b - a) * azar();
    this.empezar();
  }

  /** Una salida nueva. */
  empezar() {
    this.#antes = 0;
    this.#comidas = 0;
    this.#come = COMIDAS[0][0] * 60;
    this.#habla = A_SOLAS[1][0][0] * 60 + this.#entre(EMPIEZA);
    this.#ambulancia = this.#entre(AMBULANCIA);
  }

  /**
   * @param datos {{ pedaleado, muneco, libre }} pedaleado: segundos dando pedales en la salida; libre: si no hay otra broma ni un esfuerzo que lo deje sin aire
   * @returns lo que toca: 'ambulancia', el nombre de una comida o null
   */
  avanzar({ pedaleado, muneco = 1, libre }) {
    if (pedaleado < this.#antes) this.empezar();
    this.#antes = pedaleado;
    if (!libre) return null;
    if (pedaleado > this.#ambulancia) {
      this.#ambulancia = pedaleado + this.#entre(OTRA);
      this.#habla = Math.max(this.#habla, pedaleado + 120);
      return 'ambulancia';
    }
    if (pedaleado > this.#come) return this.#comer(pedaleado);
    if (pedaleado > this.#habla) {
      this.#habla = pedaleado + this.#entre(HABLA);
      const [desde, frases] = A_SOLAS[muneco].findLast(([minutos]) => pedaleado >= minutos * 60);
      this.#decir('yo', 'Tú', this.#memoria.sacar(`bromas: a solas ${muneco} ${desde}`, frases));
    }
    return null;
  }

  #comer(pedaleado) {
    // Entrando a mitad, o tras un rato sin poder, se come lo que toque ya, y no todo lo atrasado
    const toca = COMIDAS.findLastIndex(([minuto]) => pedaleado >= minuto * 60);
    const siguiente = COMIDAS[toca + 1];
    const nueva = toca >= this.#comidas;
    this.#comidas = toca + 1;
    this.#come = siguiente ? siguiente[0] * 60 : pedaleado + this.#entre(REPITE);
    this.#habla = Math.max(this.#habla, pedaleado + 90);
    return nueva ? COMIDAS[toca][1] : this.#memoria.sacar('bromas: repite', COMIDAS.slice(-PLATOS).map(([, que]) => que));
  }
}
