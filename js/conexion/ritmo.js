// Cómo de seguidos llegan los datos de un aparato. Chrome no dice la potencia de la señal de algo
// ya conectado, pero si la radio va mal los datos se retrasan y aparecen huecos.

const VENTANA = 10000;
const MEMORIA = 60000;

export const FLUIDO = 3;
export const A_TIRONES = 2;
export const CON_HUECOS = 1;

export class Ritmo {
  #llegadas = [];
  #desde;

  constructor(ahora) {
    this.#desde = ahora;
  }

  anotar(ahora) {
    this.#llegadas.push(ahora);
    while (this.#llegadas[0] < ahora - MEMORIA) this.#llegadas.shift();
  }

  /** Peor hueco de los últimos `ms`, contando el que esté abierto ahora mismo. */
  mayorHueco(ahora, ms = VENTANA) {
    let peor = 0;
    let siguiente = ahora;
    for (let i = this.#llegadas.length - 1; i >= 0; i -= 1) {
      peor = Math.max(peor, siguiente - this.#llegadas[i]);
      siguiente = this.#llegadas[i];
      if (siguiente < ahora - ms) break;
    }
    return peor;
  }

  /** Datos por segundo de media en los últimos `ms`. */
  porSegundo(ahora, ms = VENTANA) {
    const tramo = Math.min(ms, Math.max(ahora - this.#desde, 1000));
    return (this.#llegadas.filter((t) => t > ahora - tramo).length * 1000) / tramo;
  }

  /** Un aparato que de por sí manda un dato por segundo no va a tirones: se compara con su paso normal. */
  nivel(ahora) {
    const paso = this.#pasoNormal();
    const hueco = this.mayorHueco(ahora);
    if (hueco > Math.max(2500, paso * 4)) return CON_HUECOS;
    return hueco > Math.max(1000, paso * 2.5) ? A_TIRONES : FLUIDO;
  }

  /** Cuántos datos llegaron en cada uno de los últimos segundos, del más antiguo al más reciente. */
  segundoASegundo(ahora, segundos) {
    const cuenta = new Array(segundos).fill(0);
    for (const t of this.#llegadas) {
      const hace = Math.floor((ahora - t) / 1000);
      if (hace < segundos) cuenta[segundos - 1 - hace] += 1;
    }
    return cuenta;
  }

  #pasoNormal() {
    const pasos = this.#llegadas.slice(-100).map((t, i, lista) => (i ? t - lista[i - 1] : 0)).slice(1).sort((a, b) => a - b);
    return pasos[Math.floor(pasos.length / 2)] ?? 0;
  }
}
