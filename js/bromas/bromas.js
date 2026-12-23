// Todas las bromas juntas: les dice cómo va la salida y quién puede hablar. Solo cuentas, sin pantalla, y nada que toque el rodillo ni lo que se guarda.
import { Excesos } from './excesos.js';
import { PAJARAS } from './frases.js';
import { Pajara } from './pajara.js';
import { Parada } from './parada.js';
import { Sorpresas } from './sorpresas.js';

const QUEJAS = [2, 14]; // segundos desde que le da la pájara hasta cada frase

export class Bromas {
  /** Metros que se va hacia los lados, con la pájara. */
  bandazo = 0;
  #reloj = 0;
  #mal = 0; // segundos que lleva con la pájara
  #quejas = 0;
  #decir;
  #memoria;
  #marca = null; // el último resultado de un puerto que ya se ha mirado

  /** @param decir(quien, nombre, frase) */
  constructor({ memoria, decir, azar }) {
    this.#decir = decir;
    this.#memoria = memoria;
    this.parada = new Parada({ memoria, decir, azar });
    this.sorpresas = new Sorpresas({ memoria, decir, azar });
    this.excesos = new Excesos({ memoria, decir, azar });
    this.pajara = new Pajara();
  }

  /** Se ha saltado a otro sitio o se empieza de nuevo. */
  vaciar() {
    this.parada.dejar();
    this.sorpresas.vaciar();
    this.excesos.vaciar();
    this.pajara.vaciar();
    this.#mal = 0;
  }

  /**
   * @param datos {{ estado, corte, rodado, metros, velocidad, vatios, cadencia, ftp, muneco, recorrido, ocupado }}
   *   y del esfuerzo, si se saben: conEntreno, fuerte, objetivo y cambia; y resultado, el del último puerto, tal como lo da el fantasma.
   *   estado: el del cronómetro; corte: si hay a la vista un aviso de que algo se ha perdido
   */
  avanzar(dt, datos) {
    const { estado, corte, metros } = datos;
    const enMarcha = estado === 'en marcha' && !corte;
    const { parada, sorpresas, excesos, pajara } = this;
    pajara.avanzar(dt, { ...datos, enMarcha });
    this.#quejarse(dt);
    parada.avanzar(dt, { ...datos, coronado: Boolean(sorpresas.coronado && metros - sorpresas.coronado.metros < 300) });
    if (parada.escena) sorpresas.apearse();
    const { resultado = null } = datos;
    if (resultado !== this.#marca) {
      this.#marca = resultado;
      if (resultado?.marca) sorpresas.marca();
    }
    const mareado = pajara.fuerza > 0;
    if (enMarcha) {
      excesos.avanzar(dt, { ...datos, liado: mareado || Object.keys(sorpresas.hay).length > 0 });
      sorpresas.avanzar(dt, { ...datos, mareado, liado: excesos.activo });
    } else excesos.vaciar();
    this.#reloj += dt;
    const t = this.#reloj;
    this.bandazo = pajara.fuerza * (0.32 * Math.sin(t * 1.15) + 0.16 * Math.sin(t * 2.3 + 1)) * Math.min(1, datos.velocidad / 2);
  }

  #quejarse(dt) {
    if (this.pajara.fuerza <= 0) { this.#mal = 0; this.#quejas = 0; return; }
    this.#mal += dt;
    if (this.#mal < QUEJAS[this.#quejas]) return;
    if (this.#quejas < QUEJAS.length && this.pajara.fuerza === 1) {
      this.#quejas += 1;
      this.#decir('yo', 'Tú', this.#memoria.sacar('bromas: pájara', PAJARAS));
    }
  }

  /** Segundos que lleva con la pájara. */
  get mal() { return this.#mal; }
}
