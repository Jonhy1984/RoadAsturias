// Con cuánto detalle se puede dibujar sin que la imagen vaya a tirones. Solo cuentas: el dibujo lo cambia quien pregunta.
// Busca el mejor escalón que aguante el ordenador y se queda: el que va a tirones se prueba una segunda vez, por si fue un mal rato, y si falla no se vuelve a poner.
const TANDA = 120; // imágenes que se miran de una vez, unos 2 segundos
const NO_CUENTA = 500; // milisegundos: una parada así es de cargar algo o de tener la página tapada
const [A_TIRONES, SOBRADO] = [45, 55]; // imágenes por segundo por debajo de las que se aligera, y por encima de las que se prueba a subir
const PARA_SUBIR = 8; // tandas buenas seguidas antes de probar a subir, unos 16 segundos
const MALAS = 2; // tandas a tirones seguidas para aligerar: un tropiezo suelto no cuenta
const ESPERA = 120000; // milisegundos hasta probar otra vez un escalón que ha fallado
const INTENTOS = 2;

export class Fluidez {
  escalon = 0; // 0 es el mejor
  imagenesPorSegundo = 0;
  #ultimo;
  #tiempos = [];
  #buenas = 0;
  #malas = 0;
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
    this.#malas = tipico > 1000 / A_TIRONES ? this.#malas + 1 : 0;
    const { escalon } = this;
    if (this.#malas >= MALAS && escalon < this.#ultimo) {
      this.#fallos[escalon] += 1;
      this.#hasta[escalon] = this.#fallos[escalon] < INTENTOS ? this.#reloj + ESPERA : Infinity;
      return this.#pasar(escalon + 1);
    }
    return this.#buenas >= PARA_SUBIR && escalon > 0 && this.#reloj >= this.#hasta[escalon - 1] && this.#pasar(escalon - 1);
  }

  #pasar(escalon) {
    this.escalon = escalon;
    this.#buenas = 0;
    this.#malas = 0;
    return true;
  }
}
