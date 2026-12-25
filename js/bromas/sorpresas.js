// Lo que pasa rodando, de vez en cuando y al azar: quién sale, dónde, cuándo habla y cuándo se va. Solo cuentas, sin pantalla.
import { categoria, subidas } from '../mundo/cimas.js';
import {
  AGENTE, BOCADILLO, BOCADO, CACA, CARTELES, CIMA, COMIDAS, CONTROL, ESCAMPA, GOLPE, GUAJADA, GUAJES, GUELAS, LLUEVE, MEDICO, MUESTRA, PINCHAZO, PIQUETE, PREGUNTA, PIRAGUA, RADAR, RECETA, RESPUESTA, SACUDE, SANITARIO, TRASGADA, TRASGU, VEREDICTO,
} from './frases.js';

const PRIMERA = [150, 330]; // segundos rodando hasta la primera
const DESCANSO = [480, 840]; // y entre una y otra
const DELANTE = 170; // metros a los que se pone lo que espera en la orilla
const HUECO = 70; // metros entre cartel y cartel
const DURA = 36; // segundos de la más larga de las que van contigo
const DE_LEJOS = 700; // metros que hacen falta para las de la orilla, desde que se ponen hasta que se dejan atrás
const DESPUES = [30, 90]; // lo que no cabe antes de un cruce sale este rato después
const EN_SERIO = 1.8; // apretando de verdad, se espacian más
/** Las largas, para cuando se va tranquilo, y las que valen siempre, que pasan en un momento. */
const LARGAS = ['nube', 'guela', 'trasgu', 'piragua'];
const CORTAS = ['radar', 'carteles', 'guajes', 'caca', 'piquete'];
const EN_LA_ORILLA = ['guela', 'radar', 'carteles', 'guajes', 'piquete'];
/** Lo que solo pasa en su comarca. */
const DE_ALLI = { piquete: 'cuencas', caca: 'costa', piragua: 'sella' };
const COMARCAS = {
  cuencas: /mieres|langreo|figare|tur[oó]n|entrego|sotrondio|blimea|laviana|^lada$|cia[ñn]u|abla[ñn]a|^ujo$|moreda|caborana|bustiello|santa cruz$|barredos|urbi[eé]s|la nueva|santu? emiliano|carroc|colladiella|mozqueta|oyanco|pola de lena|la rebollada|samuño|miano/i,
  costa: /gij[oó]n|molin[oó]n|villaviciosa|la villa$|avil[eé]s|san juan de nieva|salinas|arnao|colunga|soto del barco|infanz[oó]n|la gu[ií]a|granda$/i,
  sella: /cangas|arriondas|tornín|ozanes|triongo|soto? cangues|villanueva|covadonga|la riera|cañu|puente tendi/i,
};
const CERCA = 6000; // metros hasta el pueblo que dice en qué comarca se está
/** Lo que lanzan los guajes, y cuándo da en el casco, en segundos desde que sale. */
export const VUELO = 0.7;
const TIROS = ['balon', 'piedra', 'globo'];
export const CACA_CAE = 3.4;
const ALTO = 1100; // cerca de un alto ya está la afición: ahí no se pone a nadie
/** Segundos de cada cosa. */
export const NUBE = { llega: 3, saca: 7, puesto: 9.5, escampa: 10.5, seVa: 15, guarda: 32 };
export const MONTADO = { sube: 1.2, baja: 24, fin: 25.2 };
export const MORDISCOS = 14;
export const CELEBRA = 5.5;
export const PINCHA = { jeringa: 4.5, medico: 8 }; // cuándo clava la aguja
export const CONTROLA = { llega: 5, dice: 15, seVa: 20, fin: 25 };
/** Después de batir una marca: segundos hasta que lo pinchan y hasta el control. */
const DOPAJE = [9, 40];
export const AMBULANCIA = { llega: 6, seVa: 17, fin: 22 };

/** En qué comarca cae ese metro de la carretera, por el pueblo conocido más cercano: 'cuencas', 'costa', 'sella' o null. */
export function comarca({ ficha }, s) {
  let mejor = [CERCA, null];
  for (const [nombre, donde] of [...ficha.sitios, ...(ficha.carteles ?? [])]) {
    const suya = Object.keys(COMARCAS).find((c) => COMARCAS[c].test(nombre));
    if (suya && Math.abs(donde - s) < mejor[0]) mejor = [Math.abs(donde - s), suya];
  }
  return mejor[1];
}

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
  /** Lo que hay en marcha, por nombre: { nube, trasgu, guela, bocadillo, radar, carteles, guajes, golpe, piquete, piragua, caca, cima, jeringa, medico, control, ambulancia }. Cada una, con «lleva» en segundos. */
  hay = {};
  /** El último alto coronado: { s, metros }, por si se para allí mismo. */
  coronado = null;
  #memoria;
  #decir;
  #azar;
  #espera;
  #via = null;
  #altos = [];
  #cola = []; // lo que pasa por algo, y no al azar: [segundos que faltan, qué, sus datos]
  #antes = null; // el metro de la carretera en el que se estaba

  /**
   * @param memoria una Memoria, para no repetirse de una salida a otra
   * @param decir(quien, nombre, frase) quien: 'yo' o el nombre de la sorpresa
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
    this.#cola = [];
    this.#antes = null;
    this.#espera = this.#entre(PRIMERA);
  }

  /** Quita lo que lleva encima al bajarse de la bici. Lo que está en la orilla se queda. */
  apearse() { for (const n of ['nube', 'trasgu', 'bocadillo', 'cima', 'golpe', 'caca', 'jeringa', 'medico', 'control', 'ambulancia']) delete this.hay[n]; }

  /**
   * @param datos {{ rodado, metros, velocidad, recorrido, mareado, ocupado }} rodado: el metro del recorrido; metros: los de la salida;
   *   mareado: si va con una pájara; liado: si ya le está pasando otra cosa; fuerte: si va apretando de verdad; cambia: si el entreno está a punto de cambiar de bloque; margen: segundos hasta un cruce; ocupado(m): si en ese metro hay ya alguien parado
   */
  avanzar(dt, datos) {
    const { velocidad, recorrido, rodado, margen = Infinity } = datos;
    const { via } = recorrido;
    if (via !== this.#via) {
      this.#via = via;
      this.#altos = subidas(via);
      this.#antes = null;
      for (const n of [...EN_LA_ORILLA, 'piragua']) delete this.hay[n];
    }
    const punto = recorrido.punto(rodado);
    this.#mirarAlto(datos, punto);
    for (const [nombre, h] of Object.entries(this.hay)) {
      h.lleva += dt;
      this[`_${nombre}`](h, datos);
    }
    // En un cruce se paran los relojes, para que luego no venga todo junto
    if (velocidad < 1.5 || margen <= 0) return;
    this.#seguirCola(dt, datos);
    this.#espera -= datos.fuerte ? dt / EN_SERIO : dt;
    if (this.#espera > 0 || datos.cambia || Object.keys(this.hay).length || datos.mareado || datos.liado || this.#cola.length) return;
    this.#sacar(datos);
  }

  #sacar(datos) {
    const { recorrido, rodado, velocidad, fuerte = false, ocupado = () => false, margen = Infinity } = datos;
    const aqui = comarca(recorrido.via, recorrido.punto(rodado + DELANTE).s);
    const pueden = [...(fuerte ? [] : LARGAS), ...CORTAS]
      .filter((c) => (!DE_ALLI[c] || DE_ALLI[c] === aqui) && margen > (EN_LA_ORILLA.includes(c) ? DE_LEJOS / velocidad : DURA));
    if (!pueden.length) { this.#espera = this.#entre(DESPUES); return; }
    // Lo de la comarca, con preferencia: solo se ve allí
    const suya = pueden.find((c) => DE_ALLI[c]);
    const cual = suya && this.#azar() < 0.35 ? suya : this.#frase('cuál', pueden);
    if (!EN_LA_ORILLA.includes(cual)) { this.empezar(cual, datos); return; }
    // Si justo ahí no cabe, se busca un poco más adelante. Si tampoco, otra vez será
    for (let m = rodado + DELANTE; m <= rodado + DELANTE + 240; m += 15) {
      if (hayOrilla(recorrido, m, this.#altos) && !ocupado(m)) { this.empezar(cual, datos, m); return; }
    }
    this.#espera = 20;
  }

  /** También la usan las pruebas, para no esperar. */
  empezar(cual, { recorrido, rodado }, sitio = rodado + DELANTE) {
    this.#espera = this.#entre(DESCANSO);
    const nueva = { lleva: 0, dicho: 0 };
    if (EN_LA_ORILLA.includes(cual)) nueva.sitio = sitio;
    if (cual === 'guajes') nueva.tiro = this.#frase('tiros', TIROS);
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
      this.hay.bocadillo = { lleva: 0, dicho: 0, que: 'bocadillo' };
    }
    if (falta < -60) delete this.hay.guela;
  }

  _bocadillo(h) {
    this.#aLas(h, 0, 5, () => {
      const suya = COMIDAS.find(([, que]) => que === h.que);
      this.#decir('yo', 'Tú', suya ? this.#frase(h.que, suya[2]) : this.#frase('bocado', BOCADO));
    });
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

  _guajes(h, { rodado, velocidad }) {
    const falta = h.sitio - rodado;
    // Tiran con tiempo para que dé al pasar
    if (h.tira === undefined && falta < velocidad * VUELO + 1.2) h.tira = h.lleva;
    if (!h.dicho && h.tira !== undefined && h.lleva > h.tira + VUELO) {
      h.dicho = 1;
      this.hay.golpe = { lleva: 0, dicho: 0, tiro: h.tiro };
      this.#decir('guajes', GUAJES, this.#frase(`guajes ${h.tiro}`, GUAJADA[h.tiro]));
    }
    if (falta < -60) delete this.hay.guajes;
  }

  _golpe(h) {
    this.#aLas(h, 0, 4.5, () => this.#decir('yo', 'Tú', this.#frase(`golpe ${h.tiro}`, GOLPE[h.tiro])));
    if (h.lleva > 7) delete this.hay.golpe;
  }

  _piquete(h, { rodado, velocidad }) {
    const falta = h.sitio - rodado;
    // Apartan los neumáticos con tiempo de sobra
    if (h.abre === undefined && falta < Math.max(45, velocidad * 5)) {
      h.abre = h.lleva;
      this.#decir('piquete', 'El piquete', this.#frase('piquete', PIQUETE));
    }
    if (falta < -70) delete this.hay.piquete;
  }

  _piragua(h) {
    this.#aLas(h, 0, 6, () => this.#decir('piragua', 'Uno con piragua', this.#frase('piragua', PIRAGUA)));
    if (h.lleva > 24) delete this.hay.piragua;
  }

  _caca(h) {
    this.#aLas(h, 0, CACA_CAE + 0.8, () => this.#decir('yo', 'Tú', this.#frase('caca', CACA)));
    if (h.lleva > 25) delete this.hay.caca;
  }

  _carteles(h, { rodado }) { if (rodado > h.puestos.at(-1).sitio + 40) delete this.hay.carteles; }

  _cima(h) {
    this.#aLas(h, 0, 0.8, () => this.#decir('yo', 'Tú', this.#frase('cima', CIMA)));
    if (h.lleva > CELEBRA) delete this.hay.cima;
  }

  // ---------- Lo que no va al azar ----------

  /** Ha batido su marca en un puerto: eso hay que investigarlo. */
  marca() { this.#cola = [[DOPAJE[0], this.#frase('pinchazo', ['jeringa', 'medico'])], [DOPAJE[1], 'control']]; }

  /** Lleva demasiado rato: vienen a ver si está bien. */
  auxilio() { this.#cola.push([0, 'ambulancia']); }

  /** Saca algo del bolsillo. */
  comer(que) { this.#cola.push([0, 'bocadillo', { que }]); }

  #seguirCola(dt, { cambia, liado, mareado, margen = Infinity }) {
    for (const una of this.#cola) una[0] -= dt;
    if (!(this.#cola[0]?.[0] <= 0) || margen < DURA || cambia || liado || mareado || Object.keys(this.hay).length) return;
    const [, cual, mas] = this.#cola.shift();
    this.hay[cual] = { lleva: 0, dicho: 0, ...mas };
  }

  _ambulancia(h) {
    this.#aLas(h, 0, AMBULANCIA.llega, () => this.#decir('ambulancia', SANITARIO, this.#frase('ambulancia', PREGUNTA)));
    this.#aLas(h, 1, AMBULANCIA.llega + 6, () => this.#decir('yo', 'Tú', this.#frase('respuesta', RESPUESTA)));
    if (h.lleva > AMBULANCIA.fin) delete this.hay.ambulancia;
  }

  _jeringa(h) {
    this.#aLas(h, 0, PINCHA.jeringa + 0.4, () => this.#decir('yo', 'Tú', this.#frase('ay', PINCHAZO)));
    if (h.lleva > 10) delete this.hay.jeringa;
  }

  _medico(h) {
    this.#aLas(h, 0, 4, () => this.#decir('medico', MEDICO, this.#frase('receta', RECETA)));
    this.#aLas(h, 1, PINCHA.medico + 1.2, () => this.#decir('yo', 'Tú', this.#frase('ay', PINCHAZO)));
    if (h.lleva > 17) delete this.hay.medico;
  }

  _control(h) {
    this.#aLas(h, 0, CONTROLA.llega + 0.5, () => this.#decir('control', CONTROL, this.#frase('muestra', MUESTRA)));
    this.#aLas(h, 1, CONTROLA.dice, () => this.#decir('control', CONTROL, this.#frase('veredicto', VEREDICTO)));
    if (h.lleva > CONTROLA.fin) delete this.hay.control;
  }

  /** Al pasar por lo alto de un puerto después de subirlo. */
  #mirarAlto({ metros, mareado, margen = Infinity }, { s, vuelve }) {
    const antes = this.#antes;
    this.#antes = s;
    const sentido = vuelve ? -1 : 1;
    if (this.coronado && metros - this.coronado.metros > 400) this.coronado = null;
    if (antes === null || Math.abs(s - antes) > 60) return;
    const alto = this.#altos.find((a) => a.sentido === sentido && a.sube >= 200 && (a.s - antes) * sentido > 0 && (a.s - s) * sentido <= 0);
    // Saliendo de casi arriba no hay nada que celebrar
    if (!alto || metros < 1500) return;
    this.coronado = { s: alto.s, metros, categoria: categoria(alto) };
    // Con la comida en la mano no se levantan los brazos
    if (!mareado && !this.hay.bocadillo && margen > CELEBRA) this.hay.cima = { lleva: 0, dicho: 0 };
  }
}
