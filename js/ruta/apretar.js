// Saber si una tecla se está dejando apretada. Solo cuentas, sin pantalla.
// BikeControl puede mandarla de dos maneras cuando no se suelta un botón: apretada de verdad o, con «repetir», a golpecitos cada cuarto de segundo.

export const TOQUE = 450; // milisegundos: soltándola antes es un toque normal
const AGUANTA = 1200; // lo que hay que tenerla apretada
const [SEGUIDOS, HUECO] = [6, 350]; // golpecitos que valen lo mismo, y lo más que pasa de uno al siguiente

export class Apretar {
  #desde = null; // cuándo se apretó, si no se ha soltado
  #toques = 0;
  #ultimo = -Infinity;
  #cumplida = false; // ya ha valido: hasta que se suelte y pase un rato no cuenta otra vez

  /** Se aprieta. Devuelve si empieza algo, y no es otro golpecito. */
  apretar(ahora) {
    if (this.#desde !== null) return false;
    const nueva = ahora - this.#ultimo > HUECO;
    if (nueva) { this.#toques = 0; this.#cumplida = false; }
    this.#desde = ahora;
    this.#ultimo = ahora;
    this.#toques += 1;
    return nueva;
  }

  soltar(ahora) {
    if (this.#desde !== null && ahora - this.#desde > TOQUE) this.#toques = 0; // apretada de verdad no es un golpecito
    this.#desde = null;
  }

  /** Cuánto lleva, de 0 a 1: 0 mientras sea un toque normal. Al llegar a 1 no vuelve a contar hasta que se suelte. */
  parte(ahora) {
    if (this.#cumplida) return 0;
    const lleva = this.#desde === null ? 0 : ahora - this.#desde;
    const golpes = ahora - this.#ultimo > HUECO ? 0 : this.#toques;
    const parte = Math.min(1, Math.max(lleva > TOQUE ? lleva / AGUANTA : 0, golpes > 2 ? golpes / SEGUIDOS : 0));
    if (parte === 1) this.#cumplida = true;
    return parte;
  }

  /** Si no queda nada que mirar. */
  quieta(ahora) { return this.#desde === null && ahora - this.#ultimo > HUECO; }
}
