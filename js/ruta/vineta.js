// La viñeta de tebeo: sale encima de la cabeza de quien habla y le sigue hasta que acaba o se va de la pantalla.
const MARGEN = 14; // píxeles que se dejan hasta el borde
const [MINIMO, POR_LETRA] = [3.2, 0.065]; // segundos que dura, y los que se suman por cada letra que haya que leer

export class Vineta {
  /** Quien está hablando, tal como lo da la compañía. Si no hay nadie, null. */
  quien = null;
  #caja;
  #queda = 0;
  #tamano = null;

  constructor(caja) { this.#caja = caja; }

  decir(quien, nombre, frase) {
    const [titulo, texto] = this.#caja.children;
    titulo.textContent = nombre;
    texto.textContent = frase;
    this.quien = quien;
    this.#queda = MINIMO + frase.length * POR_LETRA;
    // Vuelve a salir de golpe aunque ya hubiera otra
    this.#caja.hidden = true;
    this.#tamano = null;
  }

  callar() {
    this.quien = null;
    this.#caja.hidden = true;
  }

  /** @param sitio dónde está su cabeza en la pantalla, en píxeles { x, y }, o null si no se le ve */
  mover(dt, sitio) {
    if (!this.quien) return;
    this.#queda -= dt;
    if (this.#queda <= 0 || !sitio) { this.callar(); return; }
    const caja = this.#caja;
    caja.hidden = false;
    this.#tamano ??= [caja.offsetWidth, caja.offsetHeight];
    const [ancho, alto] = this.#tamano;
    const x = Math.min(innerWidth - ancho - MARGEN, Math.max(MARGEN, sitio.x - ancho / 2));
    const y = Math.max(MARGEN, sitio.y - alto - 26);
    caja.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
    caja.style.setProperty('--pico', `${Math.min(ancho - 40, Math.max(40, sitio.x - x)).toFixed(1)}px`);
  }
}
