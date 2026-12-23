// Que el rodillo siga la pendiente de por donde se va: le pasa a su mando lo que diga la dureza, sin atosigarlo.
import { Dureza } from './dureza.js';

const ENTRE_ORDENES = 500;

export class Seguir {
  dureza = new Dureza();
  #orden = { pendiente: null, hora: -Infinity };

  /** datos: { rodillo (el aparato), enMarcha, pendiente (la de la carretera, en %), vatios, cadencia } */
  paso(ahora, { rodillo, enMarcha, ...lectura }) {
    const pendiente = this.dureza.paso(ahora, { enMarcha, ...lectura });
    if (!rodillo.mandando) { this.#orden.pendiente = null; return; }
    const suelta = pendiente === 0 && !enMarcha; // esto no espera
    if (pendiente === this.#orden.pendiente || (ahora - this.#orden.hora < ENTRE_ORDENES && !suelta)) return;
    this.#orden = { pendiente, hora: ahora };
    rodillo.pedirPendiente(pendiente);
  }
}
