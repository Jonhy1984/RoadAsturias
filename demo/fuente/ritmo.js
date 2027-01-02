// Resolución que se ajusta sola y tope de imágenes estable. Busca un punto en el que quedarse: que la imagen no ande cambiando de nitidez a cada rato. Solo cuentas: quien pregunta cambia el dibujo.
const TANDA = 700; // milisegundos que se miran de una vez
const PARADA = 400; // una espera así, suelta, es de cargar algo y no cuenta; dos seguidas, es que va así de lento
const [MINIMA, MAXIMA] = [0.5, 1];
const CALMA = 28; // y tras haber bajado, unos 20 segundos buenos antes de intentar subir
const GRAVE = 1.5; // si va así de lento, se baja ya; si es por poco, se espera a ver si era un momento
const FALLOS = 3; // las veces que se prueba una nitidez que no aguanta antes de dejarlo estar
const PRUEBA = 14; // tandas en las que se sabe si aguanta lo que se acaba de subir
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
  #subio = null; // { de: la nitidez de antes, hace: tandas desde que se subió }
  #techo = MAXIMA; // lo más que aguanta, por lo visto hasta ahora
  #descansa = 0; // tandas hasta volver a probar por encima del techo
  #fallos = 0;
  #baja = false; // si ya ha habido que bajar
  #sesenta = 0; // veces que se ha caído de 60 a 30
  #larga = false;

  /**
   * @param pedido 'auto', 60 o 30. Automático: 60 y, si no llega ni con pocos puntos, 30 clavados
   * @param minima60 la nitidez de la que no se baja por seguir a 60
   */
  constructor(pedido = 'auto', minima60 = MINIMA) { this.minima60 = minima60; this.pedir(pedido); }

  pedir(pedido) {
    Object.assign(this, { pedido, tope: pedido === 30 ? 30 : 60, escala: 1 });
    this.olvidar();
    Object.assign(this, { escala: 1 });
    [this.#espera, this.#techo, this.#descansa, this.#fallos, this.#baja, this.#sesenta] = [1, MAXIMA, 0, 0, false, 0];
  }

  /** Tras un cambio de sitio o de mejoras, lo medido ya no vale. Lo aprendido de este ordenador, sí. */
  olvidar() {
    this.#tiempos = [];
    this.#tarjeta = [];
    [this.#suma, this.#malas, this.#buenas] = [0, 0, 0];
    this.#subio = null;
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
    this.#descansa -= 1;
    if (this.#subio && (this.#subio.hace += 1) > PRUEBA) { this.#subio = null; this.#fallos = 0; }
    if (tipico > hueco * 1.18 + 1) {
      const veces = tipico / hueco;
      this.#buenas = 0;
      this.#malas += 1;
      return (this.#malas > 1 || veces > GRAVE || this.#subio) && this.#bajar(veces);
    }
    this.#malas = 0;
    this.#buenas += 1;
    if (this.#buenas > 12) this.#espera = 1;
    if (trabajo !== null) {
      // Sabiendo lo que trabaja, se sube solo si cabe de sobra
      if (this.escala < MAXIMA) return trabajo < hueco * 0.62 && this.#buenas >= (this.#baja ? CALMA : 2) && this.#subir();
      return this.pedido === 'auto' && this.tope === 30 && trabajo < 11 && this.#buenas >= 8 * 4 ** this.#sesenta && this.#sesenta < FALLOS && this.#pasar(60, 0.8);
    }
    return this.escala < MAXIMA && this.#buenas >= DE_SOBRA * this.#espera && this.#subir();
  }

  #bajar(veces) {
    if (this.#subio) {
      // No aguanta lo que se subió: se vuelve a donde se estaba y se deja un buen rato
      this.#fallos += 1;
      this.#espera = Math.min(16, this.#espera * 2);
      this.#techo = this.#subio.de;
      this.#descansa = this.#fallos >= FALLOS ? Infinity : 90 * 2 ** this.#fallos;
      this.escala = this.#subio.de;
      this.#subio = null;
      this.#malas = 0;
      return true;
    }
    this.#baja = true;
    const minima = this.pedido === 'auto' && this.tope === 60 ? this.minima60 : MINIMA;
    if (this.escala > minima) {
      this.escala = Math.max(minima, Math.round(this.escala * Math.max(0.8, 1 / Math.sqrt(veces)) * 20 - 0.4) / 20);
      return true;
    }
    // A 60 no llega ni con la mitad de puntos: mejor 30 seguidas y más nítido
    return this.pedido === 'auto' && this.tope === 60 && this.#malas >= 2 && this.#pasar(30, 0.8);
  }

  #subir() {
    if (this.escala >= this.#techo - 0.01 && this.#descansa > 0) return false;
    this.#subio = { de: this.escala, hace: 0 };
    this.escala = Math.min(MAXIMA, Math.round((this.escala + 0.05) * 20) / 20);
    this.#buenas = 0;
    return true;
  }

  #pasar(tope, escala) {
    if (tope === 30) { this.#sesenta += 1; [this.#techo, this.#descansa, this.#fallos, this.#baja] = [MAXIMA, 0, 0, false]; }
    Object.assign(this, { tope, escala });
    this.olvidar();
    return true;
  }
}
