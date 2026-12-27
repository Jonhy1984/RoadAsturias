// Con cuánto detalle se puede dibujar sin que la imagen vaya a tirones. Solo cuentas: el dibujo lo cambia quien pregunta.
const TANDA = 120; // imágenes que se miran de una vez, unos 2 segundos
const NO_CUENTA = 500; // milisegundos: una parada así es de cargar algo o de tener la página tapada
const [A_TIRONES, SOBRADO] = [45, 55]; // imágenes por segundo por debajo de las que se aligera, y por encima de las que se prueba a subir
const PARA_SUBIR = 8; // tandas buenas seguidas antes de probar a subir, unos 16 segundos
const SE_OLVIDA = 30; // y las que borran los tropiezos de un escalón, 1 minuto
const [ESPERA, ESPERA_MAXIMA] = [120000, 900000]; // milisegundos hasta volver a probar un escalón que ha fallado dos veces; cada vez el doble

export class Fluidez {
  escalon = 0; // 0 es el mejor
  imagenesPorSegundo = 0;
  #ultimo;
  #tiempos = [];
  #buenas = 0;
  #reloj = 0;
  #fallos;
  #hasta;

  constructor(escalones) {
    this.#ultimo = escalones - 1;
    this.#fallos = Array(escalones).fill(0);
    this.#hasta = Array(escalones).fill(0);
  }

  /** Una imagen más, con lo que ha tardado. Devuelve si hay que cambiar de escalón. */
  imagen(ms) {
    if (ms > NO_CUENTA) return false;
    this.#reloj += ms;
    this.#tiempos.push(ms);
    if (this.#tiempos.length < TANDA) return false;
    const tipico = this.#tiempos.sort((a, b) => a - b)[TANDA * 0.6];
    this.#tiempos = [];
    this.imagenesPorSegundo = Math.round(1000 / tipico);
    this.#buenas = tipico < 1000 / SOBRADO ? this.#buenas + 1 : 0;
    const { escalon } = this;
    if (tipico > 1000 / A_TIRONES && escalon < this.#ultimo) {
      const fallos = (this.#fallos[escalon] += 1);
      if (fallos > 1) this.#hasta[escalon] = this.#reloj + Math.min(ESPERA_MAXIMA, ESPERA * 2 ** (fallos - 2));
      return this.#pasar(escalon + 1);
    }
    if (this.#buenas === SE_OLVIDA) this.#fallos[escalon] = 0;
    return this.#buenas >= PARA_SUBIR && escalon > 0 && this.#reloj >= this.#hasta[escalon - 1] && this.#pasar(escalon - 1);
  }

  #pasar(escalon) {
    this.escalon = escalon;
    this.#buenas = 0;
    return true;
  }
}
