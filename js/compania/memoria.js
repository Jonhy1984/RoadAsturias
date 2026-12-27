// Para que nadie se repita: reparte una lista al azar y no vuelve a dar nada hasta haberla dado entera. Se acuerda de una
// salida a otra, en este ordenador.
const CLAVE = 'roadasturias.compania';

export class Memoria {
  #dado;
  #clave;
  #almacen;
  #azar;

  /** @param almacen dónde se guarda, como localStorage. Sin él, o si falla, se acuerda solo hasta cerrar la página. clave: cada memoria, la suya, o se pisan */
  constructor({ almacen = null, azar = Math.random, clave = CLAVE } = {}) {
    this.#clave = clave;
    this.#almacen = almacen;
    this.#azar = azar;
    try {
      this.#dado = JSON.parse(almacen?.getItem(this.#clave) ?? '{}') ?? {};
    } catch { this.#dado = {}; }
  }

  /** Uno de la lista que no haya salido ya. Los textos nuevos entran solos y los borrados se olvidan. */
  sacar(baraja, lista) {
    const salidos = [].concat(this.#dado[baraja] ?? []);
    const quedan = lista.filter((x) => !salidos.includes(x));
    // Al empezar otra vuelta, que no salga el mismo que acaba de salir
    const libres = quedan.length ? quedan : lista.filter((x) => x !== salidos.at(-1) || lista.length === 1);
    const elegido = libres[Math.floor(this.#azar() * libres.length)];
    this.#dado[baraja] = quedan.length ? [...salidos, elegido] : [elegido];
    try { this.#almacen?.setItem(this.#clave, JSON.stringify(this.#dado)); } catch { /* sin sitio o sin permiso: se sigue igual */ }
    return elegido;
  }
}
