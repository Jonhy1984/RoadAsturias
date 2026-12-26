// Cómo va la salida hasta ahora: las mismas cuentas que luego salen en Mis salidas, pero punto a punto, sin repasarla entera.
import { desnivel } from './modelo.js';

const VENTANA = 30; // segundos con los que se alisan los vatios para la normalizada

/** La media de lo que vaya llegando. */
class Media {
  #suma = 0;
  #cuantos = 0;

  poner(n) { if (n !== null) { this.#suma += n; this.#cuantos += 1; } }

  get valor() { return this.#cuantos ? this.#suma / this.#cuantos : null; }
}

const redondo = (n) => (n === null ? null : Math.round(n));

export class Medias {
  #vatios = new Media();
  #cadencia = new Media();
  #pulso = new Media();
  #cuartas = new Media(); // los vatios alisados, a la cuarta
  #ultimos = [];
  #alturas = [];
  #subido = { hasta: 0, metros: null }; // se pregunta muchas veces por segundo: solo se cuenta con cada altura nueva

  /** @param punto uno de los de la salida, por segundo: ver modelo.js */
  apuntar([, vatios, cadencia, pulso, , , altura = null]) {
    this.#vatios.poner(vatios);
    if (cadencia > 0) this.#cadencia.poner(cadencia);
    this.#pulso.poner(pulso);
    if (altura !== null) this.#alturas.push(altura);
    if (vatios === null) return;
    this.#ultimos.push(vatios);
    if (this.#ultimos.length > VENTANA) this.#ultimos.shift();
    if (this.#ultimos.length === VENTANA) this.#cuartas.poner((this.#ultimos.reduce((a, b) => a + b, 0) / VENTANA) ** 4);
  }

  get vatios() { return redondo(this.#vatios.valor); }

  /**
   * La potencia normalizada, de Andrew Coggan: media de 30 segundos, a la cuarta, media de todo y raíz cuarta.
   * Los ratos fuertes pesan más. Es null hasta que hay 30 segundos. Las pausas no cuentan.
   */
  get normalizada() {
    const media = this.#cuartas.valor;
    return media === null ? null : Math.round(media ** 0.25);
  }

  /** Sin contar los ratos sin pedalear. */
  get cadencia() { return redondo(this.#cadencia.valor); }

  get pulso() { return redondo(this.#pulso.valor); }

  /** Metros subidos, o null si no se va por una carretera. */
  get desnivel() {
    if (this.#subido.hasta !== this.#alturas.length) this.#subido = { hasta: this.#alturas.length, metros: desnivel(this.#alturas) };
    return this.#subido.metros;
  }
}

/** Las de una salida ya hecha. */
export function mediasDe(trozos) {
  const medias = new Medias();
  for (const { puntos } of trozos) puntos.forEach((punto) => medias.apuntar(punto));
  return medias;
}
