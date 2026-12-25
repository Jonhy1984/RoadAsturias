// Los que se te ponen al lado un rato y te hablan: Gallo, el vecino pesado, que además te pica, y los famosos, de tarde en tarde.
// Solo cuentas: cuándo vienen, qué dicen y a qué velocidad van. compania.js los mueve con los demás.
import { avanzar, EN_CARRETERA as bici, PESO_DE_EJEMPLO, resistencia } from '../fisica/velocidad.js';
import { loQueDura } from '../ruta/vineta.js';
import { FAMOSOS } from './frases/famosos.js';
import { PERSONAJES } from './personajes.js';

const entre = (x, a, b) => Math.min(b, Math.max(a, x));

export const DE_VISITA = ['vecino', 'famoso'];
// Segundos rodando hasta que viene, y los que pasan hasta la siguiente
const CUANDO = { vecino: { primera: [240, 540], otra: [2100, 3300] }, famoso: { primera: [840, 2400], otra: [2700, 4800] } };
const A_TU_LADO = 1; // metros que te lleva mientras habla
const TARDA = { vecino: 260, famoso: 90 }; // segundos, desde que asoma por detrás hasta que se va: si llega antes un cruce, no viene
const DESPUES = [40, 110]; // y lo intenta otra vez este rato rodado después
const TE_ESPERA = 20; // segundos parado hasta que se cansa
const PUERTO = 5; // % desde el que un famoso te anima
const LARGA = 3600; // y también a partir de una hora pedaleando
const RESPIRO = [1.4, 3]; // entre una cosa y otra
// El pique: lo que dura a tu velocidad, y lo que aprieta él sobre los vatios a los que ibas
const PIQUE = { segundos: 40, aprieta: 1.12, cada: 0.6, sitio: 250, minimo: 60, cuestaAbajo: -2 };
const NI_CASO = 1.012; // si no vas ni este poco más rápido que antes, es que no quisiste

const trabajo = (velocidad, pendiente) => (resistencia(velocidad, PESO_DE_EJEMPLO, pendiente, bici) * velocidad) / bici.transmision;

export class Visitas {
  #memoria;
  #azar;
  #decir;
  #gallo;
  #reloj = {};

  /** @param datos {{ memoria, azar, decir(uno, frase), gallo }} */
  constructor({ memoria, azar, decir, gallo }) {
    this.#memoria = memoria;
    this.#azar = azar;
    this.#decir = decir;
    this.#gallo = gallo;
    this.empezar();
  }

  #entre([a, b]) { return a + (b - a) * this.#azar(); }

  /** Otra salida: se vuelve a contar. */
  empezar() { for (const papel of DE_VISITA) this.#reloj[papel] = this.#entre(CUANDO[papel].primera); }

  /** Pasa el rato rodando. */
  rodar(dt) { for (const papel of DE_VISITA) this.#reloj[papel] -= dt; }

  /** Quién viene ahora, o null. En las series solo se acercan los famosos, a animar. @param margen segundos hasta el próximo cruce */
  toca(esfuerzo, margen = Infinity) {
    const papel = this.#reloj.famoso <= 0 ? 'famoso' : this.#reloj.vecino <= 0 && !this.#noEsPlan(esfuerzo) ? 'vecino' : null;
    if (!papel) return null;
    if (TARDA[papel] > margen) { this.#reloj[papel] = this.#entre(DESPUES); return null; }
    this.#reloj[papel] = this.#entre(CUANDO[papel].otra);
    const nombre = papel === 'vecino' ? 'Gallo' : this.#memoria.sacar('famosos', Object.keys(FAMOSOS));
    return PERSONAJES.find((p) => p.nombre === nombre);
  }

  /** Vas a tope, o en lo fuerte de un entreno: no está el horno para charlas. */
  #noEsPlan(e) { return Boolean(e && (e.aTope || (e.conEntreno && e.fuerte))); }

  // ---------- Lo que hace ----------

  /**
   * @param datos {{ rodado, velocidad, ritmo, enMarcha, callado, enCruce, recorrido, conFantasma, esfuerzo, pedaleado }} ritmo: tu velocidad de los
   * últimos segundos; callado: que ahora habla otro; enCruce: que hay que elegir por dónde se va, así que se marcha
   */
  avanzar(dt, uno, datos) {
    const { velocidad, enMarcha, callado, esfuerzo } = datos;
    const parado = !enMarcha || velocidad < 1.2;
    uno.gesto = entre((uno.gesto ?? 0) + (uno.hablando > 0 && !uno.pique ? dt : -dt) * 2.5, 0, 1);
    if (uno.seVa) { uno.hablando -= dt; return; }
    if (datos.enCruce) { uno.pique = null; this.#irse(uno); return; }
    if (!uno.junto) {
      if (Math.abs(uno.delante - A_TU_LADO) > 0.6) return;
      uno.junto = true;
      uno.cola ??= uno.papel === 'vecino' ? this.#loDeGallo(datos) : this.#loDelFamoso(uno, datos);
      uno.pausa = 0;
    }
    // Si te paras te espera un poco. No es plan de hablarle a quien descansa
    uno.esperando = parado ? (uno.esperando ?? 0) + dt : 0;
    if (uno.esperando > TE_ESPERA) { this.#irse(uno); return; }
    // Si llega lo fuerte mientras habla, una cosa corta y adiós. Salvo que lo fuerte sea por el pique
    if (!uno.corta && !uno.apuesta && this.#noEsPlan(esfuerzo)) {
      uno.corta = true;
      uno.cola = [uno.papel === 'vecino' ? { frase: this.#gallo.de('corta') } : this.#delFamoso(uno, 'corta')];
      uno.pausa = Math.min(uno.pausa, 0.6);
    }
    if (uno.pique) { this.#picarse(dt, uno, datos); return; }
    uno.hablando -= dt;
    if (parado || callado) return;
    uno.pausa -= dt;
    if (uno.pausa > 0) return;
    const cosa = uno.cola.shift();
    if (!cosa) { this.#irse(uno); return; }
    if (cosa.reta) { this.#retar(uno, datos); return; }
    if (cosa.ya) { this.#salir(uno, datos); return; }
    this.#habla(uno, cosa.frase, cosa.luego);
  }

  #habla(uno, frase, luego = 0.4) {
    this.#decir(uno, frase);
    uno.hablando = loQueDura(frase);
    uno.pausa = uno.hablando + luego;
  }

  #irse(uno) { uno.seVa = uno.pierde ? 'atras' : 'delante'; }

  #loDeGallo({ velocidad, esfuerzo, conFantasma }) {
    const cola = this.#gallo.saluda().map((frase) => ({ frase }));
    const cansa = esfuerzo?.fuerte;
    const veces = cansa ? 1 : 3 + Math.floor(this.#azar() * 3);
    for (let i = 0; i < veces; i += 1) {
      const [frase, puntilla] = this.#gallo.presume(velocidad);
      cola.at(-1).luego = this.#entre(RESPIRO);
      cola.push({ frase }, { frase: puntilla });
    }
    if (!cansa && !esfuerzo?.conEntreno && !conFantasma && this.#azar() < PIQUE.cada) cola.push({ reta: true });
    else cola.push({ frase: this.#gallo.de('vase') });
    return cola;
  }

  #delFamoso({ quien: { nombre } }, que) { return { frase: this.#memoria.sacar(`${nombre}, ${que}`, FAMOSOS[nombre][que]) }; }

  #loDelFamoso(uno, { esfuerzo, recorrido, rodado, pedaleado = 0 }) {
    const de = (que) => this.#delFamoso(uno, que);
    const sufres = esfuerzo?.fuerte || recorrido.punto(rodado).pendiente > PUERTO;
    if (sufres) return [de('saluda'), de('anima'), de('anima'), de('adios')];
    const cola = [de('saluda'), de('dice'), de('dice')];
    if (pedaleado > LARGA || this.#azar() < 0.5) cola.push(de('anima'));
    return [...cola, de('adios')];
  }

  // ---------- El pique ----------

  #retar(uno, { ritmo, recorrido, rodado, conFantasma, esfuerzo }) {
    const metros = Math.max(100, Math.round((ritmo * PIQUE.segundos) / 50) * 50);
    const abajo = [0, 0.5, 1].some((x) => recorrido.punto(rodado + metros * x).pendiente < PIQUE.cuestaAbajo);
    // Cuesta abajo, sin sitio, con el fantasma o en mitad de un entreno, lo deja
    if (abajo || conFantasma || esfuerzo?.conEntreno || rodado + metros + PIQUE.sitio > recorrido.largo) {
      uno.cola = [{ frase: this.#gallo.de('vase') }];
      return;
    }
    uno.apuesta = metros;
    this.#habla(uno, this.#gallo.de('reta').replace('{metros}', metros), 0.2);
    uno.cola = [{ ya: true }];
  }

  #salir(uno, { rodado, ritmo, recorrido }) {
    this.#habla(uno, this.#gallo.de('ya'));
    // Aprieta sobre los vatios que hacen falta para ir como ibas: así cuesta lo mismo ganarle en llano que en el Angliru
    const vatios = Math.max(PIQUE.minimo, trabajo(ritmo, recorrido.punto(rodado).pendiente));
    uno.pique = { tus: 0, ventaja: uno.delante, metros: uno.apuesta, vatios, velocidad: ritmo, igual: { velocidad: ritmo, metros: 0 }, mitad: false };
  }

  #picarse(dt, uno, { rodado, velocidad, enMarcha, recorrido, esfuerzo }) {
    const p = uno.pique;
    uno.hablando -= dt;
    // Si te paras o empieza un entreno, no vale
    if (!enMarcha || velocidad < 1.2 || esfuerzo?.conEntreno) {
      uno.pique = null;
      uno.cola = [{ frase: this.#gallo.de('vase') }];
      uno.pausa = 1;
      return;
    }
    p.tus += velocidad * dt;
    const { tus } = p;
    const sus = tus + uno.delante - p.ventaja;
    p.velocidad = avanzar({ velocidad: p.velocidad, segundos: dt, vatios: p.vatios * PIQUE.aprieta, peso: PESO_DE_EJEMPLO, pendiente: recorrido.punto(rodado + uno.delante).pendiente, bici }).velocidad;
    const igual = avanzar({ velocidad: p.igual.velocidad, segundos: dt, vatios: p.vatios, peso: PESO_DE_EJEMPLO, pendiente: recorrido.punto(rodado).pendiente, bici });
    p.igual = { velocidad: igual.velocidad, metros: p.igual.metros + igual.metros };
    if (!p.mitad && Math.max(tus, sus) > p.metros * 0.5) {
      p.mitad = true;
      this.#habla(uno, this.#gallo.de(tus > sus ? 'vaPerdiendo' : 'vaGanando'));
    }
    if (Math.max(tus, sus) < p.metros) return;
    const quien = tus >= sus ? 'tuya' : tus < p.igual.metros * NI_CASO ? null : 'suya';
    uno.pique = null;
    uno.pierde = quien === 'tuya';
    // Vuelve a tu lado a decírtelo
    uno.junto = false;
    uno.cola = [{ frase: this.#gallo.acaba(quien), luego: 1 }, { frase: this.#gallo.de('vase') }];
  }

  // ---------- A qué va ----------

  /** @param tuya tu velocidad ahora. @param ritmo la de los últimos segundos */
  meta(uno, tuya, ritmo) {
    if (uno.seVa) return uno.seVa === 'atras' ? Math.max(0.8, ritmo * 0.6) : ritmo + 3.5;
    if (uno.pique) return uno.pique.velocidad;
    const falta = A_TU_LADO - uno.delante;
    if (uno.junto || Math.abs(falta) < 6 || falta < 0) return Math.max(0, tuya + entre(falta * 0.6, -2.5, 2.5));
    return ritmo + 4.5;
  }
}
