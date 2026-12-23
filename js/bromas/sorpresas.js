// Lo que pasa rodando, de vez en cuando y al azar: quién sale, dónde, cuándo habla y cuándo se va. Solo cuentas, sin pantalla.
import { categoria, subidas } from '../mundo/cimas.js';
import { AGENTE, BOCADILLO, BOCADO, CARTELES, CIMA, ESCAMPA, GUELAS, LLUEVE, RADAR, SACUDE, TRASGADA, TRASGU } from './frases.js';

const PRIMERA = [150, 330]; // segundos rodando hasta la primera
const DESCANSO = [240, 480]; // y entre una y otra
const DELANTE = 170; // metros a los que se pone lo que espera en la orilla
const HUECO = 70; // metros entre cartel y cartel
const ALTO = 1100; // cerca de un alto ya está la afición: ahí no se pone a nadie
/** Segundos de cada cosa. */
export const NUBE = { llega: 3, saca: 7, puesto: 9.5, escampa: 10.5, seVa: 15, guarda: 32 };
export const MONTADO = { sube: 1.2, baja: 24, fin: 25.2 };
export const MORDISCOS = 14;
export const CELEBRA = 5.5;

/** Si en ese metro del recorrido cabe alguien en la orilla: carretera seguida, sin curva, puente, túnel, rotonda ni alto cerca. */
export function hayOrilla(recorrido, m, altos) {
  if (m < 30 || m > recorrido.largo - 60) return false;
  if ([-12, 0, 12].some((d) => Math.abs(recorrido.punto(m + d).curvatura) > 0.012)) return false;
  const { via } = recorrido;
  const { s } = recorrido.punto(m);
  if (via.enPuente(s, 12) || via.rotondas.some(({ s: [a, b] }) => s > a - 60 && s < b + 60) || (via.saltoEn && Math.abs(s - via.saltoEn) < 90)) return false;
  return altos.every((a) => Math.abs(a.s - s) > ALTO);
}

export class Sorpresas {
  /** Lo que hay en marcha, por nombre: { nube, trasgu, guela, bocadillo, radar, carteles, cima }. Cada una, con «lleva» en segundos. */
  hay = {};
  /** El último alto coronado: { s, metros }, por si se para allí mismo. */
  coronado = null;
  #memoria;
  #decir;
  #azar;
  #espera;
  #via = null;
  #altos = [];
  #antes = null; // el metro de la carretera en el que se estaba

  /**
   * @param memoria una Memoria, para no repetirse de una salida a otra
   * @param decir(quien, nombre, frase) quien: 'yo', 'guela', 'agente' o 'trasgu'
   */
  constructor({ memoria, decir, azar = Math.random }) {
    this.#memoria = memoria;
    this.#decir = decir;
    this.#azar = azar;
    this.vaciar();
  }

  #entre([a, b]) { return a + (b - a) * this.#azar(); }

  #frase(baraja, lista) { return this.#memoria.sacar(`bromas: ${baraja}`, lista); }

  vaciar() {
    this.hay = {};
    this.coronado = null;
    this.#antes = null;
    this.#espera = this.#entre(PRIMERA);
  }

  /** Quita lo que lleva encima al bajarse de la bici. Lo que está en la orilla se queda. */
  apearse() { for (const n of ['nube', 'trasgu', 'bocadillo', 'cima']) delete this.hay[n]; }

  /**
   * @param datos {{ rodado, metros, velocidad, recorrido, mareado, ocupado }} rodado: el metro del recorrido; metros: los de la salida;
   *   mareado: si va con una pájara; liado: si ya le está pasando otra cosa; ocupado(m): si en ese metro hay ya alguien parado
   */
  avanzar(dt, datos) {
    const { velocidad, recorrido, rodado } = datos;
    const { via } = recorrido;
    if (via !== this.#via) {
      this.#via = via;
      this.#altos = subidas(via);
      this.#antes = null;
      for (const n of ['guela', 'radar', 'carteles']) delete this.hay[n];
    }
    const punto = recorrido.punto(rodado);
    this.#mirarAlto(datos, punto);
    for (const [nombre, h] of Object.entries(this.hay)) {
      h.lleva += dt;
      this[`_${nombre}`](h, datos);
    }
    if (velocidad < 1.5) return;
    this.#espera -= dt;
    if (this.#espera > 0 || Object.keys(this.hay).length || datos.mareado || datos.liado) return;
    this.#sacar(datos);
  }

  #sacar(datos) {
    const { recorrido, rodado, ocupado = () => false } = datos;
    const sitio = rodado + DELANTE;
    const cabe = (m) => hayOrilla(recorrido, m, this.#altos) && !ocupado(m);
    const orilla = cabe(sitio);
    // El trasgu y la nube van con él; los demás necesitan sitio en la orilla
    const cual = this.#frase('cuál', ['nube', 'guela', 'radar', 'trasgu', 'carteles']);
    if (['guela', 'radar', 'carteles'].includes(cual) && !orilla) { this.#pendiente(cual, cabe, sitio, datos); return; }
    this.empezar(cual, datos, sitio);
  }

  /** Si justo ahí no cabe, se busca un poco más adelante. Si tampoco, otra vez será. */
  #pendiente(cual, cabe, sitio, datos) {
    for (let mas = 15; mas <= 240; mas += 15) if (cabe(sitio + mas)) { this.empezar(cual, datos, sitio + mas); return; }
    this.#espera = 20;
  }

  /** También la usan las pruebas, para no esperar. */
  empezar(cual, { recorrido, rodado }, sitio = rodado + DELANTE) {
    this.#espera = this.#entre(DESCANSO);
    const nueva = { lleva: 0, dicho: 0 };
    if (cual === 'guela' || cual === 'radar') nueva.sitio = sitio;
    if (cual === 'guela') nueva.nombre = this.#frase('güelas', GUELAS);
    if (cual === 'carteles') {
      const serie = this.#frase('carteles', CARTELES.map((c) => c.join('|'))).split('|');
      // El que no quepa se corre un poco
      const puestos = [];
      for (const texto of serie) {
        let m = puestos.length ? puestos.at(-1).sitio + HUECO : sitio;
        for (let i = 0; i < 8 && !hayOrilla(recorrido, m, []); i += 1) m += 12;
        puestos.push({ texto, sitio: m });
      }
      nueva.puestos = puestos;
    }
    this.hay[cual] = nueva;
  }

  // ---------- Cada una, según pasa el tiempo. Se llaman como en «hay» ----------

  /** Dice algo una sola vez, al llegar a ese segundo. */
  #aLas(h, turno, segundos, hablar) {
    if (h.dicho !== turno || h.lleva < segundos) return;
    h.dicho += 1;
    hablar();
  }

  _nube(h) {
    this.#aLas(h, 0, NUBE.llega + 0.6, () => this.#decir('yo', 'Tú', this.#frase('llueve', LLUEVE)));
    this.#aLas(h, 1, NUBE.escampa + 0.8, () => this.#decir('yo', 'Tú', this.#frase('escampa', ESCAMPA)));
    if (h.lleva > NUBE.guarda) delete this.hay.nube;
  }

  _trasgu(h) {
    this.#aLas(h, 0, 3, () => this.#decir('trasgu', TRASGU, this.#frase('trasgu', TRASGADA)));
    this.#aLas(h, 1, 13, () => this.#decir('trasgu', TRASGU, this.#frase('trasgu', TRASGADA)));
    this.#aLas(h, 2, MONTADO.baja - 2.5, () => this.#decir('yo', 'Tú', this.#frase('sacude', SACUDE)));
    if (h.lleva > MONTADO.fin) delete this.hay.trasgu;
  }

  _guela(h, { rodado, velocidad }) {
    const falta = h.sitio - rodado;
    if (!h.dicho && falta < Math.max(9, velocidad * 2.2)) {
      h.dicho = 1;
      this.#decir('guela', h.nombre, this.#frase('bocadillo', BOCADILLO));
    }
    if (!h.dado && falta < 0.4) {
      h.dado = true;
      this.hay.bocadillo = { lleva: 0, dicho: 0 };
    }
    if (falta < -60) delete this.hay.guela;
  }

  _bocadillo(h) {
    this.#aLas(h, 0, 5, () => this.#decir('yo', 'Tú', this.#frase('bocado', BOCADO)));
    if (h.lleva > MORDISCOS) delete this.hay.bocadillo;
  }

  _radar(h, { rodado, velocidad }) {
    const falta = h.sitio - rodado;
    if (!h.dicho && falta < Math.max(8, velocidad * 1.8)) {
      h.dicho = 1;
      h.foto = h.lleva;
      const v = velocidad * 3.6;
      const tono = v < 17 ? 'lento' : v < 36 ? 'normal' : 'rapido';
      this.#decir('agente', AGENTE, this.#frase(`radar ${tono}`, RADAR[tono]).replace('{v}', Math.round(v)));
    }
    if (falta < -60) delete this.hay.radar;
  }

  _carteles(h, { rodado }) { if (rodado > h.puestos.at(-1).sitio + 40) delete this.hay.carteles; }

  _cima(h) {
    this.#aLas(h, 0, 0.8, () => this.#decir('yo', 'Tú', this.#frase('cima', CIMA)));
    if (h.lleva > CELEBRA) delete this.hay.cima;
  }

  // ---------- Lo que no va al azar ----------

  /** Al pasar por lo alto de un puerto después de subirlo. */
  #mirarAlto({ metros, mareado }, { s, vuelve }) {
    const antes = this.#antes;
    this.#antes = s;
    const sentido = vuelve ? -1 : 1;
    if (this.coronado && metros - this.coronado.metros > 400) this.coronado = null;
    if (antes === null || Math.abs(s - antes) > 60) return;
    const alto = this.#altos.find((a) => a.sentido === sentido && a.sube >= 200 && (a.s - antes) * sentido > 0 && (a.s - s) * sentido <= 0);
    // Saliendo de casi arriba no hay nada que celebrar
    if (!alto || metros < 1500) return;
    this.coronado = { s: alto.s, metros, categoria: categoria(alto) };
    if (!mareado) this.hay.cima = { lleva: 0, dicho: 0 };
  }
}
