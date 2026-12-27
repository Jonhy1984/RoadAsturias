// Que el rodillo siga la cuesta: qué pendiente hay que pedirle en cada momento.
// Aquí están los seguros. No sabe nada de Bluetooth ni de pantalla: recibe lecturas y devuelve pendientes, en %.

/** Lo que admite el KICKR Core 2, según Wahoo. En pantalla y en la velocidad cuenta siempre la pendiente real. */
export const LIMITE = { min: -10, max: 16 };

const SUBIDA = 1; // puntos por segundo: una rampa del 8 % se nota entera a los 8 segundos
const BAJADA = 2;
const CAMBIO = 5; // recién cambiada la marcha virtual, al endurecer: hay que notarla, pero sin golpe. Al ablandar va de una vez
const PARADO = 3000;
const PEDALEA = 1000;
const SALTO_MAXIMO = 1000; // si el PC se atasca, que la dureza no pegue un salto al volver

const acotar = (n, min, max) => Math.min(max, Math.max(min, n));

export class Dureza {
  /** esperando: suelto hasta que se pedalee. normal: a por la pendiente. */
  estado = 'esperando';
  actual = 0; // la pendiente que lleva puesta el rodillo
  asentada = false; // ya lleva puesta la que toca
  topada = false; // tocaría más de lo que admite el rodillo
  #ultimo = null;
  #entrando = true; // viene de estar suelto y aún no ha llegado: aquí no hay prisas que valgan
  #plazo = 0; // segundos que quedan para tener puesta la que toca, si se ha pedido
  #desde = {};

  /** @param plazo si ya se viene pedaleando: no se espera, y la primera dureza entra poco a poco pero entera en esos segundos */
  constructor({ plazo = 0 } = {}) {
    this.#plazo = plazo;
    if (plazo) this.estado = 'normal';
  }

  /** Quita la cuesta de golpe. Una bajada se queda, que ya va suelta. Para volver hay que pedalear, y sube poco a poco. */
  soltar() {
    this.estado = 'esperando';
    this.#entrando = true;
    this.#plazo = 0;
    this.asentada = false;
    this.actual = Math.min(0, this.actual);
    this.#desde = {};
  }

  /**
   * Un paso más. Devuelve la pendiente que hay que pedirle al rodillo.
   * lectura: { enMarcha, pendiente, vatios, cadencia, prisa? }. Los datos que no lleguen, undefined.
   */
  paso(ahora, { enMarcha, pendiente = 0, vatios, cadencia, prisa = false }) {
    const segundos = this.#ultimo === null ? 0 : acotar(ahora - this.#ultimo, 0, SALTO_MAXIMO) / 1000;
    this.#ultimo = ahora;
    this.topada = pendiente > LIMITE.max;
    if (!enMarcha) this.soltar();
    else {
      this.#mirarPiernas(ahora, vatios, cadencia);
      if (this.estado === 'normal') {
        const meta = acotar(pendiente, LIMITE.min, LIMITE.max);
        const baja = prisa ? Infinity : BAJADA * segundos;
        // Con plazo, lo que falte se reparte entre los segundos que quedan
        const ritmo = this.#plazo > 0 ? acotar((meta - this.actual) / this.#plazo, SUBIDA, CAMBIO) : prisa && !this.#entrando ? CAMBIO : SUBIDA;
        const sube = ritmo * segundos;
        if (this.#plazo > 0) {
          this.#plazo -= segundos;
          if (this.#plazo <= 0) this.#entrando = false;
        }
        this.actual = acotar(meta, this.actual - baja, this.actual + sube);
        this.asentada = this.actual === meta;
        if (this.asentada) this.#entrando = false;
      }
    }
    return Math.round(this.actual * 10) / 10 + 0;
  }

  /** Si se cumple algo sin interrupción desde hace un rato. */
  #lleva(clave, seCumple, ahora, rato) {
    if (!seCumple) { delete this.#desde[clave]; return false; }
    this.#desde[clave] ??= ahora;
    return ahora - this.#desde[clave] >= rato;
  }

  // Subiendo se va atrancado de verdad, así que aquí la cadencia baja no quita dureza, como sí hace en los entrenos
  #mirarPiernas(ahora, vatios, cadencia) {
    const parado = this.#lleva('parado', cadencia < 15 || vatios < 10, ahora, PARADO);
    const pedalea = this.#lleva('pedalea', cadencia === undefined ? vatios >= 20 : cadencia >= 30, ahora, PEDALEA);
    if (this.estado === 'normal' && parado) this.soltar();
    else if (this.estado === 'esperando' && pedalea) this.estado = 'normal';
  }
}
