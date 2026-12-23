// La viñeta de tebeo: sale encima de la cabeza de quien habla y le sigue hasta que acaba o se va de la pantalla.
const MARGEN = 14; // píxeles que se dejan hasta el borde
const HUECO = 6; // y hasta los paneles
const PICO = 26; // lo que mide el pico
const ESQUINA = 40; // lo más cerca de una esquina que puede salir el pico
const [MINIMO, POR_LETRA] = [3.2, 0.065]; // segundos que dura, y los que se suman por cada letra que haya que leer

/** Segundos que se queda una frase en pantalla. */
export const loQueDura = (frase) => MINIMO + frase.length * POR_LETRA;

const limitar = (x, a, b) => Math.min(b, Math.max(a, x));

/**
 * Dónde ponerla para no pisar los paneles: encima de la cabeza, corrida a un lado si hace falta o, si no cabe, a la izquierda.
 * @param cabeza { x, y }; tapados, los paneles { left, top, right, bottom }
 * @returns {{ x, y, pico, deLado }} su esquina y a cuántos píxeles de ella sale el pico
 */
export function ponerVineta(cabeza, [ancho, alto], tapados, [pantalla, altura]) {
  const libre = (x, y) => tapados.every((t) => x + ancho + HUECO < t.left || x - HUECO > t.right || y + alto + HUECO < t.top || y - HUECO > t.bottom);
  const y = cabeza.y - alto - PICO;
  const [izquierda, derecha] = [Math.max(MARGEN, cabeza.x - ancho + ESQUINA), Math.min(pantalla - ancho - MARGEN, cabeza.x - ESQUINA)];
  const centro = limitar(cabeza.x - ancho / 2, MARGEN, pantalla - ancho - MARGEN);
  if (y >= MARGEN) {
    for (let corre = 0; corre <= ancho / 2; corre += 12) {
      for (const x of [centro + corre, centro - corre]) if (x >= izquierda && x <= derecha && libre(x, y)) return { x, y, pico: cabeza.x - x, deLado: false };
    }
  }
  const lado = { x: cabeza.x - ancho - 2 * PICO, y: limitar(cabeza.y - alto * 0.4, MARGEN, altura - alto - MARGEN) };
  if (lado.x >= MARGEN && libre(lado.x, lado.y)) return { ...lado, pico: 0, deLado: true };
  // No hay sitio limpio: que por lo menos se lea entera
  return { x: centro, y: Math.max(MARGEN, y), pico: limitar(cabeza.x - centro, ESQUINA, ancho - ESQUINA), deLado: false };
}

export class Vineta {
  /** Quien está hablando, tal como lo da la compañía. Si no hay nadie, null. */
  quien = null;
  #caja;
  #paneles;
  #queda = 0;
  #medidas = null;
  #corre = null; // lo que se ha corrido respecto a la cabeza: se decide al salir, para que no vaya dando saltos

  /** @param paneles() los elementos que no se deben tapar */
  constructor(caja, paneles) {
    this.#caja = caja;
    this.#paneles = paneles;
  }

  decir(quien, nombre, frase) {
    const [titulo, texto] = this.#caja.children;
    titulo.textContent = nombre;
    texto.textContent = frase;
    this.quien = quien;
    this.#queda = loQueDura(frase);
    // Vuelve a salir de golpe aunque ya hubiera otra
    this.#caja.hidden = true;
    this.#medidas = null;
    this.#corre = null;
  }

  callar() {
    this.quien = null;
    this.#caja.hidden = true;
  }

  /** @param cabeza dónde está su cabeza en la pantalla, en píxeles { x, y }, o null si no se le ve */
  mover(dt, cabeza) {
    if (!this.quien) return;
    this.#queda -= dt;
    if (this.#queda <= 0 || !cabeza) { this.callar(); return; }
    const caja = this.#caja;
    caja.hidden = false;
    this.#medidas ??= { tamano: [caja.offsetWidth, caja.offsetHeight], tapados: this.#paneles().map((p) => p.getBoundingClientRect()).filter((r) => r.width) };
    const { tamano, tapados } = this.#medidas;
    const { x, y, pico, deLado } = ponerVineta(cabeza, tamano, tapados, [innerWidth, innerHeight]);
    const meta = { x: x - cabeza.x, y: y - cabeza.y };
    this.#corre ??= meta;
    for (const eje of ['x', 'y']) this.#corre[eje] += (meta[eje] - this.#corre[eje]) * (1 - Math.exp(-dt * 6));
    caja.classList.toggle('de-lado', deLado);
    caja.style.translate = `${(cabeza.x + this.#corre.x).toFixed(1)}px ${(cabeza.y + this.#corre.y).toFixed(1)}px`;
    caja.style.setProperty('--pico', `${(deLado ? pico : limitar(-this.#corre.x, 24, tamano[0] - 24)).toFixed(1)}px`);
  }
}
