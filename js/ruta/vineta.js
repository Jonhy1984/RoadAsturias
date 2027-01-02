// La viñeta de tebeo: sale encima de la cabeza de quien habla y le sigue. Al llegar a su lado se queda quieta en un sitio fijo, arriba, hasta que acaba.
// En el móvil, quieta siempre: ahí quien pasa se sale enseguida de la pantalla y no daba tiempo a leer. Se queda quieta arriba hasta que acaba.
const MARGEN = 14; // píxeles que se dejan hasta el borde
const HUECO = 6; // y hasta los paneles
const PICO = 20; // lo que mide el pico
const ESQUINA = 40; // lo más cerca de una esquina que puede salir el pico
const MIRAR = 0.5; // cada cuánto se mira, en el móvil, si ha cambiado el hueco
const PANELES = 0.2; // y en el ordenador, si algún panel ha salido, crecido o se ha quitado
const [MINIMO, POR_LETRA] = [3.2, 0.065]; // segundos que dura, y los que se suman por cada letra que haya que leer

/** Segundos que se queda una frase en pantalla. */
export const loQueDura = (frase) => MINIMO + frase.length * POR_LETRA;

const limitar = (x, a, b) => Math.min(b, Math.max(a, x));

/** Si puesta ahí no pisa ningún panel. */
export const cabe = (x, y, [ancho, alto], tapados) => tapados.every((t) => x + ancho + HUECO < t.left || x - HUECO > t.right || y + alto + HUECO < t.top || y - HUECO > t.bottom);

/**
 * Dónde ponerla para no pisar los paneles: encima de la cabeza, corrida a un lado si hace falta; si no cabe, a la izquierda, y si tampoco, donde quepa.
 * @param cabeza { x, y }; tapados, los paneles { left, top, right, bottom }
 * @returns {{ x, y, pico, deLado }} su esquina y a cuántos píxeles de ella sale el pico
 */
export function ponerVineta(cabeza, [ancho, alto], tapados, [pantalla, altura]) {
  const libre = (x, y) => cabe(x, y, [ancho, alto], tapados);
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
  // Quien habla está detrás de un panel: el hueco limpio más cercano, y el pico hacia allí
  let [hueco, lejos] = [null, Infinity];
  for (let b = MARGEN; b <= altura - alto - MARGEN; b += 16) {
    for (let a = MARGEN; a <= pantalla - ancho - MARGEN; a += 16) {
      const falta = Math.hypot(a + ancho / 2 - cabeza.x, b + alto / 2 - cabeza.y);
      if (falta < lejos && libre(a, b)) [hueco, lejos] = [{ x: a, y: b }, falta];
    }
  }
  if (hueco) return { ...hueco, pico: limitar(cabeza.x - hueco.x, ESQUINA, ancho - ESQUINA), deLado: hueco.x + ancho <= cabeza.x };
  // No hay sitio limpio: que por lo menos se lea entera
  return { x: centro, y: Math.max(MARGEN, y), pico: limitar(cabeza.x - centro, ESQUINA, ancho - ESQUINA), deLado: false };
}

/**
 * En el móvil, el hueco donde se queda quieta, en el cielo: de pie, debajo de los paneles de arriba; tumbado, entre los de la izquierda y los de la derecha.
 * @returns {{ x, y, ancho }} por dónde pasa su centro, su borde de arriba y lo más ancha que puede ser
 */
export function huecoFijo(tapados, [pantalla, altura]) {
  const arriba = tapados.filter((t) => t.top < altura * 0.45);
  if (pantalla < altura) return { x: pantalla / 2, y: Math.max(MARGEN, ...arriba.map((t) => t.bottom + HUECO)), ancho: pantalla - 2 * MARGEN };
  // La tira de datos va de lado a lado: es lo que empieza pegado al borde de arriba
  const [tira, demas] = [arriba.filter((t) => t.top < altura * 0.12), arriba.filter((t) => t.top >= altura * 0.12)];
  const izquierda = Math.max(MARGEN, ...demas.filter((t) => t.left < pantalla * 0.25).map((t) => t.right + HUECO));
  const derecha = Math.min(pantalla - MARGEN, ...demas.filter((t) => t.right > pantalla * 0.75).map((t) => t.left - HUECO));
  return { x: (izquierda + derecha) / 2, y: Math.max(MARGEN, ...tira.map((t) => t.bottom + 2 * HUECO)), ancho: derecha - izquierda };
}

export class Vineta {
  /** Quien está hablando, tal como lo da la compañía. Si no hay nadie, null. */
  quien = null;
  #caja;
  #paneles;
  #queda = 0;
  #medidas = null;
  #pequena = matchMedia('(max-width: 760px), (max-height: 500px)');
  #mirado = 0; // segundos hasta volver a mirar el hueco
  #cerca = false; // si quien habla ya está al lado: se queda quieta hasta que acabe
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
    this.#cerca = false;
    this.#mirado = 0;
  }

  callar() {
    this.quien = null;
    this.#caja.hidden = true;
  }

  /** @param cabeza dónde está su cabeza en la pantalla, en píxeles { x, y }, o null si no se le ve; cerca: si ya está al lado, que seguirle sería un temblor */
  mover(dt, cabeza, cerca = false) {
    if (!this.quien) return;
    this.#queda -= dt;
    if (cerca && !this.#cerca) { this.#cerca = true; this.#mirado = 0; }
    const fija = this.#pequena.matches || this.#cerca;
    if (this.#queda <= 0 || (!cabeza && !fija)) { this.callar(); return; }
    const caja = this.#caja;
    caja.hidden = false;
    caja.classList.toggle('fija', fija);
    if (fija) { this.#dejarQuieta(dt, cabeza); return; }
    caja.style.maxWidth = '';
    if (!this.#medidas?.tamano) this.#medidas = { tamano: [caja.offsetWidth, caja.offsetHeight] };
    this.#mirado -= dt;
    if (this.#mirado <= 0 || !this.#medidas.tapados) {
      this.#mirado = PANELES;
      this.#medidas.tapados = this.#paneles().map((p) => p.getBoundingClientRect()).filter((r) => r.width);
    }
    const { tamano, tapados } = this.#medidas;
    const { x, y, pico, deLado } = ponerVineta(cabeza, tamano, tapados, [innerWidth, innerHeight]);
    const meta = { x: x - cabeza.x, y: y - cabeza.y };
    this.#corre ??= meta;
    for (const eje of ['x', 'y']) this.#corre[eje] += (meta[eje] - this.#corre[eje]) * (1 - Math.exp(-dt * 6));
    // De camino a su sitio tampoco se sale ni pasa por encima de un panel: se salta
    const [va, baja] = [cabeza.x + this.#corre.x, cabeza.y + this.#corre.y];
    const dentro = va >= 0 && baja >= 0 && va + tamano[0] <= innerWidth && baja + tamano[1] <= innerHeight;
    if (!dentro || !cabe(va, baja, tamano, tapados)) this.#corre = meta;
    caja.classList.toggle('de-lado', deLado);
    caja.style.translate = `${(cabeza.x + this.#corre.x).toFixed(1)}px ${(cabeza.y + this.#corre.y).toFixed(1)}px`;
    caja.style.setProperty('--pico', `${(deLado ? pico : limitar(-this.#corre.x, 24, tamano[0] - 24)).toFixed(1)}px`);
  }

  /** El pico señala hacia quien habla mientras se le vea. */
  #dejarQuieta(dt, cabeza) {
    const caja = this.#caja;
    this.#mirado -= dt;
    if (this.#mirado <= 0) {
      this.#mirado = MIRAR;
      const { x, y, ancho } = huecoFijo(this.#paneles().map((p) => p.getBoundingClientRect()).filter((r) => r.width), [innerWidth, innerHeight]);
      caja.classList.remove('de-lado');
      caja.style.maxWidth = `${ancho}px`;
      this.#medidas = { ancho: caja.offsetWidth, x: x - caja.offsetWidth / 2 };
      caja.style.translate = `${this.#medidas.x.toFixed(1)}px ${y.toFixed(1)}px`;
    }
    caja.classList.toggle('sin-pico', !cabeza);
    if (cabeza) caja.style.setProperty('--pico', `${limitar(cabeza.x - this.#medidas.x, 24, this.#medidas.ancho - 24).toFixed(1)}px`);
  }
}
