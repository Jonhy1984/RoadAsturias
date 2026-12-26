// Cuánto pone cada pierna. Pedalada a pedalada baila mucho, así que se da la media de los últimos segundos,
// contando más lo que más vatios lleva.

const RATO = 5000;

export class Balance {
  #apuntes = []; // { ahora, vatios, izquierda }
  /** Si este medidor lo da. Los de un solo lado, como los Assioma UNO, no lo mandan. */
  loMide = false;

  anotar(ahora, { vatios, izquierda }) {
    if (izquierda === undefined) return;
    this.loMide = true;
    // Sin hacer fuerza, los Assioma mandan un 50 clavado que no dice nada
    if (vatios > 0) this.#apuntes.push({ ahora, vatios, izquierda });
    this.#olvidar(ahora);
  }

  #olvidar(ahora) { this.#apuntes = this.#apuntes.filter((a) => ahora - a.ahora <= RATO); }

  /** El tanto por ciento de cada pierna, que suman 100, o null si ahora no se pedalea. */
  piernas(ahora) {
    this.#olvidar(ahora);
    const total = this.#apuntes.reduce((suma, a) => suma + a.vatios, 0);
    if (!total) return null;
    const izquierda = Math.round(this.#apuntes.reduce((suma, a) => suma + a.vatios * a.izquierda, 0) / total);
    return { izquierda, derecha: 100 - izquierda };
  }
}
