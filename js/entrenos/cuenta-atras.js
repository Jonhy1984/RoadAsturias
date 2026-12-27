// Avisar de que viene otro bloque: los últimos cinco segundos, en grande y con un pitido cada uno, y otro más largo al cambiar.
import { formatoDuracion } from './modelo.js';

const DESDE = 5; // segundos
const RESPIRO = 1.5; // en un bloque muy corto, lo que se espera desde que empieza para contar el siguiente
const YA = 1200; // milisegundos que se queda el aviso al cambiar
const NOTABLE = 1.1; // de aquí para arriba, lo que viene es más fuerte; al revés, más suave

/** Qué viene, en pocas palabras. @param ajustar pone la intensidad y los topes a unos vatios */
export function queViene(tramo, siguiente, ajustar) {
  if (!siguiente) return { texto: 'Fin del entreno', fuerte: false };
  const [antes, luego] = [tramo.hasta, siguiente.desde];
  const fuerte = siguiente.libre ? siguiente.tipo === 'series' : luego > antes * NOTABLE;
  const como = fuerte ? 'Fuerte' : siguiente.libre ? '' : luego * NOTABLE < antes ? 'Suave' : 'Sigue';
  const [desde, hasta] = [ajustar(siguiente.desde), ajustar(siguiente.hasta)];
  const vatios = siguiente.libre ? 'libre' : desde === hasta ? `${desde} W` : `de ${desde} a ${hasta} W`;
  const texto = [como, formatoDuracion(siguiente.segundos), vatios].filter(Boolean).join(', ');
  return { texto: texto[0].toUpperCase() + texto.slice(1), fuerte };
}

/** Lleva la cuenta. Entre aviso y aviso del entreno sigue sola, para que cada número salga a su hora. */
export class Cuenta {
  #avisar;
  #tramo = null;
  #fin = 0;
  #viene = null;
  #ultimo = Infinity; // el último número cantado de este tramo
  #ya = 0; // hasta cuándo se deja el aviso del cambio

  /** @param avisar recibe { numero, viene }, con numero 0 al cambiar, o null para quitarlo. Solo cuando hay algo nuevo */
  constructor(avisar) { this.#avisar = avisar; }

  /** @param datos {{ tramo, queda, viene } | null} queda, en milisegundos; null, si el entreno no corre */
  seguir(ahora, datos) {
    if (!datos) {
      this.#tramo = null;
      this.#ultimo = Infinity;
      if (ahora < this.#ya) return; // se acaba el entreno: que dé tiempo a leerlo
      if (this.activa) this.#avisar(null);
      this.activa = false;
      return;
    }
    if (datos.tramo !== this.#tramo) {
      if (this.#ultimo === 1) this.#cambiar(ahora);
      else if (this.#ultimo > 0 && this.#ultimo < Infinity) this.#avisar(null); // se ha saltado el bloque
      this.#tramo = datos.tramo;
      this.#ultimo = Infinity;
    }
    this.#fin = ahora + datos.queda;
    this.#viene = datos.viene;
    this.tic(ahora);
  }

  /** Si hay que mirarla seguido. */
  activa = false;

  /** Devuelve si acaba de tocar cambiar. */
  tic(ahora) {
    if (this.#ya && ahora >= this.#ya) { this.#ya = 0; this.#avisar(null); }
    if (!this.#tramo) { this.activa = this.#ya > 0; return false; }
    const queda = (this.#fin - ahora) / 1000;
    const numero = Math.max(0, Math.ceil(queda));
    this.activa = queda < DESDE + 1.5 || this.#ya > 0;
    if (numero === 0) {
      if (this.#ultimo === 0 || this.#ultimo === Infinity) return false;
      this.#ultimo = 0;
      this.#cambiar(ahora);
      return true;
    }
    if (numero > Math.min(DESDE, this.#tramo.segundos - RESPIRO) || numero >= this.#ultimo) return false;
    this.#ultimo = numero;
    this.#ya = 0;
    this.#avisar({ numero, viene: this.#viene });
    return false;
  }

  #cambiar(ahora) {
    this.#ya = ahora + YA;
    this.activa = true;
    this.#avisar({ numero: 0, viene: this.#viene });
  }
}

// ---------- Pantalla y pitidos ----------

const $ = (id) => document.getElementById(id);
const VOLUMEN = 0.3; // de 1
let audio = null;

function pitar(hercios, segundos) {
  try {
    if (localStorage.getItem('roadasturias.sonido') === 'no') return; // el botón de sonido de la carretera
    audio ??= new AudioContext();
    if (audio.state === 'suspended') audio.resume();
    const [tono, volumen] = [audio.createOscillator(), audio.createGain()];
    const ahora = audio.currentTime;
    tono.frequency.value = hercios;
    volumen.gain.setValueAtTime(0, ahora);
    volumen.gain.linearRampToValueAtTime(VOLUMEN, ahora + 0.01);
    volumen.gain.setValueAtTime(VOLUMEN, ahora + segundos - 0.03);
    volumen.gain.linearRampToValueAtTime(0, ahora + segundos);
    tono.connect(volumen).connect(audio.destination);
    tono.start(ahora);
    tono.stop(ahora + segundos);
  } catch { /* sin sonido se rueda igual */ }
}

export class CuentaAtras {
  #cuenta = new Cuenta((aviso) => this.#pintar(aviso));
  #reloj = null;
  #alCambiar;

  /** @param alCambiar se llama justo al tocar el bloque nuevo, para que el entreno pase sin esperar */
  constructor(alCambiar) { this.#alCambiar = alCambiar; }

  seguir(datos) {
    this.#cuenta.seguir(performance.now(), datos);
    if (this.#cuenta.activa) this.#reloj ??= setInterval(() => this.#tic(), 50);
  }

  #tic() {
    const toca = this.#cuenta.tic(performance.now());
    if (!this.#cuenta.activa) { clearInterval(this.#reloj); this.#reloj = null; }
    if (toca) this.#alCambiar();
  }

  #pintar(aviso) {
    $('cuenta-atras').hidden = !aviso;
    if (!aviso) return;
    const { numero, viene } = aviso;
    $('cuenta-atras').classList.toggle('fuerte', viene.fuerte);
    $('cuenta-numero').textContent = numero || '¡Ya!';
    $('cuenta-viene').textContent = viene.texto;
    if (numero) pitar(880, 0.11);
    else pitar(1320, 0.5);
  }
}
