// La voz de la grupeta: la que traen Chrome y el sistema. A cada uno se le busca una voz inglesa que le pegue, y si hay pocas,
// se distinguen por el tono y el ritmo.
const MUJER = /female|woman|hazel|susan|libby|sonia|maisie|zira|aria|jenny|michelle|ana\b|emma|ava|samantha|karen|moira|catherine|natasha|emily|clara|fiona|serena|tessa|kate|martha|allison|victoria|google us english/i;
const HOMBRE = /\bmale|\bman\b|george|ryan|thomas|david|mark|guy|christopher|eric|roger|steffan|andrew|brian|connor|james|william|daniel|oliver|arthur|alex\b|fred|lee\b|gordon|aaron/i;
const RITMOS = [['Despacio', 0.78], ['Normal', 0.95], ['Deprisa', 1.12]];
const TROZO = 160; // letras: las voces de internet de Chrome se callan a los 15 segundos, así que las frases largas van en trozos
const POR_LETRA = 85; // milisegundos que tarda en decirse una letra, para no quedarse esperando si Chrome no avisa del final

export const VELOCIDADES = RITMOS.map(([nombre]) => nombre);

const deQue = (voz) => (MUJER.test(voz.name) ? 'mujer' : HOMBRE.test(voz.name) ? 'hombre' : null);
const idioma = (voz) => voz.lang.replace('_', '-').toLowerCase();

/** Qué voz le toca a cada uno: Map de id a voz. Primero su acento, luego que sea hombre o mujer, y que no la tenga ya otro. */
export function repartirVoces(companeros, voces) {
  const inglesas = voces.filter((v) => idioma(v).startsWith('en'));
  const cogidas = new Map();
  const reparto = new Map();
  for (const c of companeros) {
    const nota = (v) => (idioma(v) === c.acento.toLowerCase() ? 4 : idioma(v) === 'en-gb' ? 1.5 : 0)
      + (deQue(v) === c.voz.de ? 5 : deQue(v) === null ? 1.5 : 0) + (/natural|online|neural/i.test(v.name) ? 1 : 0) - (cogidas.get(v) ?? 0) * 2.5;
    const mejor = inglesas.reduce((a, v) => (!a || nota(v) > nota(a) ? v : a), null);
    if (!mejor) continue;
    cogidas.set(mejor, (cogidas.get(mejor) ?? 0) + 1);
    reparto.set(c.id, mejor);
  }
  return reparto;
}

/** Parte una frase larga por los puntos o, si no los hay, por las comas o los espacios. */
export function trocear(texto, largo = TROZO) {
  const trozos = [];
  for (const frase of texto.match(/[^.!?…]+(?:[.!?…]+["”']?|$)/g) ?? [texto]) {
    let queda = frase.trim();
    while (queda.length > largo) {
      const coma = queda.lastIndexOf(',', largo);
      const corte = coma > largo / 3 ? coma + 1 : queda.lastIndexOf(' ', largo) > 0 ? queda.lastIndexOf(' ', largo) : largo;
      trozos.push(queda.slice(0, corte).trim());
      queda = queda.slice(corte).trim();
    }
    if (!queda) continue;
    if (trozos.length && trozos.at(-1).length + queda.length < largo) trozos[trozos.length - 1] += ` ${queda}`;
    else trozos.push(queda);
  }
  return trozos;
}

const dormir = (ms, signal) => new Promise((listo, fallo) => {
  signal?.throwIfAborted();
  const reloj = setTimeout(listo, ms);
  signal?.addEventListener('abort', () => { clearTimeout(reloj); fallo(signal.reason); }, { once: true });
});

export class Voz {
  /** De 0 a 1. */
  volumen = 1;
  /** Cuál de las VELOCIDADES. */
  velocidad = 1;
  #habla = globalThis.speechSynthesis;
  #voces = null; // Map de id a voz
  #companeros;

  constructor(companeros) {
    this.#companeros = companeros;
    // Chrome las trae cuando puede, y a veces en dos tandas
    this.#habla?.addEventListener?.('voiceschanged', () => { this.#voces = null; });
    this.#habla?.getVoices();
  }

  get #reparto() {
    if (!this.#voces?.size) this.#voces = repartirVoces(this.#companeros, this.#habla?.getVoices() ?? []);
    return this.#voces;
  }

  /** Si este aparato tiene alguna voz inglesa. Sin ella se lee, pero no se oye. */
  get hay() { return this.#reparto.size > 0; }
  /** Las que hay y quién lleva cada una, para el informe. */
  get resumen() {
    const voces = (this.#habla?.getVoices() ?? []).filter((v) => idioma(v).startsWith('en'));
    return `${voces.length} voces inglesas${voces.length ? `: ${[...this.#reparto].map(([id, v]) => `${id}, ${v.name} (${v.lang})`).join('; ')}` : ''}`;
  }

  /** Dice una frase y espera a que acabe. @param lento para repetir lo que no se ha entendido */
  async decir({ quien, texto }, { signal, lento = false } = {}) {
    signal?.throwIfAborted();
    const voz = this.#reparto.get(quien);
    const { tono, ritmo } = this.#companeros.find((c) => c.id === quien).voz;
    // Sin voz, o sin volumen, se deja el tiempo de leerlo
    if (!voz || this.volumen === 0) { await dormir(1200 + texto.length * 60, signal); return; }
    for (const trozo of trocear(texto)) await this.#soltar(trozo, { voz, tono, ritmo: ritmo * (lento ? 0.7 : RITMOS[this.velocidad][1]) }, signal);
  }

  #soltar(texto, { voz, tono, ritmo }, signal) {
    signal?.throwIfAborted();
    return new Promise((listo, fallo) => {
      const frase = new SpeechSynthesisUtterance(texto);
      Object.assign(frase, { voice: voz, lang: voz.lang, pitch: tono, rate: ritmo, volume: this.volumen });
      const acabar = () => { clearTimeout(reloj); signal?.removeEventListener('abort', cortar); listo(); };
      const cortar = () => { clearTimeout(reloj); frase.onend = frase.onerror = null; this.#habla.cancel(); fallo(signal.reason); };
      const reloj = setTimeout(() => { this.#habla.cancel(); acabar(); }, 5000 + (texto.length * POR_LETRA * 1.6) / ritmo);
      frase.onend = frase.onerror = acabar;
      signal?.addEventListener('abort', cortar, { once: true });
      this.#frase = frase; // si nadie la guarda, Chrome a veces la tira a medias y no avisa
      this.#habla.speak(frase);
    });
  }
  #frase = null;
}
