// Hacer una obra larga a ratos, para que la imagen y el Bluetooth no se paren mientras tanto.
// La obra es una función con «yield» en cada sitio donde se puede descansar.

const unRato = () => new Promise((listo) => { setTimeout(listo); });

export class Turno {
  /** Lo que se trabaja de un tirón. Se puede cambiar a media obra. */
  ms;
  #descansar;
  #dejado = false;

  /** @param descansar a qué se espera entre un rato y otro */
  constructor(ms = 60, descansar = unRato) {
    this.ms = ms;
    this.#descansar = descansar;
  }

  /** Deja la obra a medias: quien la esperaba recibe un fallo. */
  dejar() { this.#dejado = true; }

  get dejado() { return this.#dejado; }

  /** Hace la obra entera y devuelve lo que ella devuelva. */
  async hacer(obra, avisar = () => {}) {
    let desde = performance.now();
    for (;;) {
      const { done, value } = obra.next();
      if (done) return value;
      if (performance.now() - desde < this.ms) continue;
      avisar(value);
      await this.#descansar();
      if (this.#dejado) throw new Error('obra dejada a medias');
      desde = performance.now();
    }
  }
}

/** Trabajar solo un poco en cada imagen, para hacerlo mientras se rueda. */
export const entreImagenes = (ms) => new Turno(ms, () => new Promise((listo) => {
  // Con la pestaña tapada no hay imágenes: que no se quede esperando
  const reloj = setTimeout(listo, 250);
  requestAnimationFrame(() => { clearTimeout(reloj); listo(); });
}));
