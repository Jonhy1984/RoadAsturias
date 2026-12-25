// Todas las bromas juntas: les dice cómo va la salida y quién puede hablar. Solo cuentas, sin pantalla, y nada que toque el rodillo ni lo que se guarda.
import { Excesos } from './excesos.js';
import { PAJARAS } from './frases.js';
import { Largo } from './largo.js';
import { Pajara } from './pajara.js';
import { Parada } from './parada.js';
import { Sorpresas } from './sorpresas.js';

const UNA_FRASE = 9; // segundos que hacen falta antes de un cruce para decir algo
const UN_RATO = 26; // y para lo que hace él solo: comer, o que le mire la ambulancia
const QUEJAS = [2, 14]; // segundos desde que le da la pájara hasta cada frase

/** Pone cada frase para quien la dice o la oye: «sol{u|a}». */
export const paraQuien = (frase, muneco) => frase.replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (_, uno, dos) => (muneco === 2 ? dos : uno));

export class Bromas {
  /** Metros que se va hacia los lados, con la pájara. */
  bandazo = 0;
  #reloj = 0;
  #mal = 0; // segundos que lleva con la pájara
  #quejas = 0;
  #decir;
  #memoria;
  #muneco = 1;
  #marca = null; // el último resultado de un puerto que ya se ha mirado

  /** @param decir(quien, nombre, frase) */
  constructor({ memoria, decir: soltar, azar }) {
    const decir = (quien, nombre, frase) => soltar(quien, nombre, paraQuien(frase, this.#muneco));
    this.#decir = decir;
    this.#memoria = memoria;
    this.parada = new Parada({ memoria, decir, azar });
    this.sorpresas = new Sorpresas({ memoria, decir, azar });
    this.excesos = new Excesos({ memoria, decir, azar });
    this.pajara = new Pajara();
    this.largo = new Largo({ memoria, decir, azar });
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
   * @param datos {{ estado, corte, rodado, metros, velocidad, vatios, cadencia, pedaleado, ftp, muneco, recorrido, ocupado, acompanado }}
   *   y del esfuerzo, si se saben: conEntreno, fuerte, objetivo y cambia; y resultado, el del último puerto, tal como lo da el fantasma.
   *   margen: segundos hasta un cruce, y 0 si se está en él: ahí no empieza nada (tranquilo.js);
   *   estado: el del cronómetro; acompanado: si lleva a alguien cerca; corte: si hay a la vista un aviso de que algo se ha perdido
   */
  avanzar(dt, datos) {
    const { estado, corte, metros, margen = Infinity } = datos;
    const enMarcha = estado === 'en marcha' && !corte;
    const { parada, sorpresas, excesos, pajara, largo } = this;
    this.#muneco = datos.muneco;
    pajara.avanzar(dt, { ...datos, enMarcha });
    if (margen > UNA_FRASE) this.#quejarse(dt);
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
      sorpresas.avanzar(dt, { ...datos, mareado, liado: excesos.activo || Boolean(datos.acompanado) });
      const libre = !mareado && !excesos.activo && !Object.keys(sorpresas.hay).length && !datos.fuerte && !datos.cambia && margen > UN_RATO;
      const toca = largo.avanzar({ pedaleado: datos.pedaleado ?? 0, muneco: datos.muneco, libre });
      if (toca === 'ambulancia') sorpresas.auxilio();
      else if (toca) sorpresas.comer(toca);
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

  /** Si está pasando algo y no conviene que se junte más gente. */
  get activas() { return this.parada.escena !== null || this.excesos.activo || Object.keys(this.sorpresas.hay).length > 0; }

  /** Segundos que lleva con la pájara. */
  get mal() { return this.#mal; }
}
