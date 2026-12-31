// Resolución que se ajusta sola y tope de imágenes estable. Solo cuentas: quien pregunta cambia el dibujo.
const TANDA = 700; // milisegundos que se miran de una vez
const PARADA = 400; // una espera así, suelta, es de cargar algo y no cuenta; dos seguidas, es que va así de lento
const [MINIMA, MAXIMA] = [0.5, 1];
const DE_SOBRA = 8; // tandas buenas seguidas para probar a subir cuando no se sabe lo que trabaja la tarjeta

export class Ritmo {
  escala = 1;
  tope = 60;
  imagenes = 0;
  #tiempos = [];
  #tarjeta = [];
  #suma = 0;
  #malas = 0;
  #buenas = 0;
  #espera = 1; // cada vez que se sube y no se llega, se tarda el doble en volver a probar
  #subio = false;
  #larga = false;

  /**
   * @param pedido 'auto', 60 o 30. Automático: 60 y, si no llega ni con pocos puntos, 30 clavados
   * @param minima60 la nitidez de la que no se baja por seguir a 60
   */
  constructor(pedido = 'auto', minima60 = MINIMA) { this.minima60 = minima60; this.pedir(pedido); }

  pedir(pedido) {
    Object.assign(this, { pedido, tope: pedido === 30 ? 30 : 60, escala: 1 });
    this.olvidar();
    this.#espera = 1;
  }

  /** Tras un cambio de mejoras, lo medido ya no vale. */
  olvidar() {
    this.#tiempos = [];
    this.#tarjeta = [];
    [this.#suma, this.#malas, this.#buenas] = [0, 0, 0];
    this.#subio = false;
  }

  /** Si toca pintar ya, según lo que ha pasado desde la última. Con margen, porque la pantalla solo admite ciertos momentos. */
  toca(ms) { return ms >= 1000 / this.tope - 3; }

  /**
   * Una imagen más. Devuelve si ha cambiado la escala o el tope.
   * @param ms desde la anterior; tarjeta: milisegundos que ha trabajado la tarjeta gráfica, si se sabe
   */
  imagen(ms, tarjeta = null) {
    const larga = ms > PARADA;
    const suelta = larga && !this.#larga;
    this.#larga = larga;
    if (suelta) return false;
    this.#tiempos.push(ms);
    if (tarjeta !== null) this.#tarjeta.push(tarjeta);
    this.#suma += ms;
    if (this.#suma < TANDA) return false;
    const orden = (l) => l.sort((a, b) => a - b);
    const tipico = orden(this.#tiempos)[Math.floor(this.#tiempos.length * 0.7)];
    this.imagenes = Math.round((1000 * this.#tiempos.length) / this.#suma);
    const trabajo = this.#tarjeta.length ? orden(this.#tarjeta)[Math.floor(this.#tarjeta.length * 0.7)] : null;
    [this.#tiempos, this.#tarjeta, this.#suma] = [[], [], 0];
    const hueco = 1000 / this.tope;
    if (tipico > hueco * 1.18 + 1) return this.#bajar(tipico / hueco);
    this.#malas = 0;
    this.#buenas += 1;
    if (this.#buenas > 12) this.#espera = 1;
    if (trabajo !== null) {
      // Sabiendo lo que trabaja, se sube solo si cabe de sobra
      if (this.escala < MAXIMA) return trabajo < hueco * 0.62 && this.#buenas >= 2 && this.#subir();
      return this.pedido === 'auto' && this.tope === 30 && trabajo < 11 && this.#buenas >= 8 && this.#pasar(60, 0.8);
    }
    return this.escala < MAXIMA && this.#buenas >= DE_SOBRA * this.#espera && this.#subir();
  }

  #bajar(veces) {
    if (this.#subio) this.#espera = Math.min(16, this.#espera * 2);
    this.#subio = false;
    this.#buenas = 0;
    this.#malas += 1;
    const minima = this.pedido === 'auto' && this.tope === 60 ? this.minima60 : MINIMA;
    if (this.escala > minima) {
      this.escala = Math.max(minima, Math.round(this.escala * Math.max(0.8, 1 / Math.sqrt(veces)) * 20 - 0.4) / 20);
      return true;
    }
    // A 60 no llega ni con la mitad de puntos: mejor 30 seguidas y más nítido
    return this.pedido === 'auto' && this.tope === 60 && this.#malas >= 2 && this.#pasar(30, 0.8);
  }

  #subir() {
    this.escala = Math.min(MAXIMA, Math.round((this.escala + 0.05) * 20) / 20);
    this.#buenas = 0;
    this.#subio = true;
    return true;
  }

  #pasar(tope, escala) {
    Object.assign(this, { tope, escala });
    this.olvidar();
    return true;
  }
}
