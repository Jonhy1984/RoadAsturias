// Que el rodillo siga la pendiente de por donde se va: le pasa a su mando lo que diga la dureza, sin atosigarlo.
import { Dureza } from './dureza.js';

const ENTRE_ORDENES = 500;
const TRAS_CAMBIAR = 250;

export class Seguir {
  dureza;
  #orden = { pendiente: null, hora: -Infinity };
  #cambios = 0; // los que llevaba la caja en la última orden

  /** opciones: las de la dureza */
  constructor(opciones) { this.dureza = new Dureza(opciones); }

  /**
   * datos: { rodillo (el aparato), enMarcha, pendiente (la de la carretera, en %), vatios, cadencia }. 
   * parte: cuánta cuesta se quiere notar, de 0 a 1. La velocidad cuenta siempre con la entera.
   * Con cambio virtual, también { caja, peso, velocidadRodillo, bici }, la bici de velocidad.js con la que se rueda.
   */
  paso(ahora, { rodillo, enMarcha, caja, parte = 1, ...lectura }) {
    const prisa = Boolean(caja?.recien(ahora));
    const notada = lectura.pendiente * parte;
    const cuesta = caja ? caja.cuesta(ahora, { ...lectura, pendiente: notada }) : notada;
    const pendiente = this.dureza.paso(ahora, { ...lectura, enMarcha, pendiente: cuesta, prisa });
    if (!rodillo.mandando) { this.#orden.pendiente = null; return; }
    const suelta = pendiente === 0 && !enMarcha; // esto no espera
    const otraMarcha = prisa && caja.cambios !== this.#cambios; // y la primera orden tras cambiar, tampoco
    if (pendiente === this.#orden.pendiente || (ahora - this.#orden.hora < (prisa ? TRAS_CAMBIAR : ENTRE_ORDENES) && !suelta && !otraMarcha)) return;
    this.#cambios = caja?.cambios ?? 0;
    this.#orden = { pendiente, hora: ahora };
    rodillo.pedirPendiente(pendiente);
  }
}
