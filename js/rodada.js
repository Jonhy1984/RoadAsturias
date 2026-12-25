// La salida: a qué velocidad se va, cuántos metros van y en qué punto de la pista.
import { avanzar, BICI, EN_CARRETERA, frenoSinPedalear, PESO_DE_EJEMPLO } from './fisica/velocidad.js';

/** Tope por salto, igual que el del cronómetro, para no sumar el rato que el PC estuvo dormido. */
const SALTO_MAXIMO = 5;

const PEDALEA = 15; // vatios a partir de los que se está pedaleando
const SUELTA = [1.5, 3]; // segundos sin pedalear a los que empieza a frenar de más y a los que ya frena del todo: un cero suelto no cuenta

export class Rodada {
  velocidad = 0; // m/s
  metros = 0; // de la sesión: solo cuenta en marcha
  sitio = 0; // metros desde la meta, sin dar la vuelta al contador
  /** Segundos de la sesión dando pedales: parado o dejándose caer no cuentan. */
  pedaleado = 0;
  /** En carrera: { quieta: en la parrilla o en pausa, rebufo: parte del aire que se nota yendo a rueda }. Si no, null. */
  carrera = null;
  /** Por la carretera, parte del aire que se nota yendo a rueda de otro. 1 es ir solo. */
  rebufo = 1;
  #estadoAnterior = 'parada';
  #ultimo;
  #sinPedalear = 0; // segundos

  constructor(ahora, peso = null) {
    this.#ultimo = ahora;
    this.peso = peso;
  }

  get pesoUsado() { return this.peso ?? PESO_DE_EJEMPLO; }

  vueltas(largo) { return Math.floor(this.metros / largo + 1e-6); }

  /** Parado en un punto de la pista. Los metros de la sesión no se tocan. */
  colocar(sitio) {
    this.sitio = sitio;
    this.velocidad = 0;
  }

  /**
   * @param datos {{ vatios?: number, estado: string, pendiente?: number, enRuta?: boolean }} estado del cronómetro:
   * parada, en marcha o pausada; pendiente en %; enRuta, si se va por una carretera: ahí no se anda hasta empezar
   */
  avanzar(ahora, { vatios = 0, estado, pendiente = 0, enRuta = false }) {
    const segundos = Math.min(Math.max(0, (ahora - this.#ultimo) / 1000), SALTO_MAXIMO);
    this.#ultimo = ahora;
    // Al empezar una sesión se sale desde la meta, para que las vueltas cuadren con lo que se ve
    if (estado === 'en marcha' && this.#estadoAnterior === 'parada') {
      this.metros = 0;
      this.sitio = 0;
      this.pedaleado = 0;
    }
    this.#estadoAnterior = estado;
    if (estado === 'en marcha' && vatios > PEDALEA) this.pedaleado += segundos;
    if (enRuta && estado === 'parada') { this.velocidad = 0; return; }
    // Una carrera en pausa se congela entera: al volver se sigue a la misma velocidad que los rivales
    if (this.carrera && (this.carrera.quieta || estado === 'pausada')) return;
    const suya = enRuta && !this.carrera ? EN_CARRETERA : BICI;
    const bici = { ...suya, aire: suya.aire * (this.carrera?.rebufo ?? this.rebufo) };
    this.#sinPedalear = vatios > PEDALEA ? 0 : this.#sinPedalear + segundos;
    // Solo por la carretera: la pista y las carreras van con las cuentas de siempre
    const suelta = enRuta && !this.carrera ? Math.min(1, Math.max(0, (this.#sinPedalear - SUELTA[0]) / (SUELTA[1] - SUELTA[0]))) : 0;
    const freno = suelta && suelta * frenoSinPedalear(this.velocidad, pendiente);
    // En pausa frena solo; sin sesión se puede rodar, pero no cuenta
    const paso = avanzar({ velocidad: this.velocidad, segundos, vatios, peso: this.pesoUsado, pendiente, frenar: estado === 'pausada', freno, bici });
    this.velocidad = paso.velocidad;
    this.sitio += paso.metros;
    if (estado === 'en marcha') this.metros += paso.metros;
  }
}
