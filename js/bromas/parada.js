// Qué hace el muñeco cuando se queda parado un rato: primero mea, luego echa unos culinos y al final aparece alguien del pueblo a charlar.
// Solo cuentas, sin pantalla. Es teatro: no toca el rodillo ni lo que se guarda.
import { loQueDura } from '../ruta/vineta.js';
import { ALIVIO, CHARLAS, FOTO, MOJON, RENDIDO, SIDRA, VECINOS, YOGA } from './frases.js';

/** Segundos parado a los que empieza cada cosa. */
export const ESCENAS = [['primera', 20], ['sidra', 75], ['charla', 170]];
/** Y lo que va pasando si la charla se alarga. */
const LUEGO = { silla: 270, perro: 340, setas: 420, cartel: 540 };
const PASEO = 7; // segundos que tarda en llegar el vecino
const RESPIRO = [6, 12]; // entre una charla y otra
const QUIETO = 0.3; // m/s por debajo de los que se está parado
const PEDALEA = { cadencia: 15, vatios: 15 }; // a partir de aquí ya vuelve a la bici

/** Lo que puede tocar primero: recién coronado un puerto, o según el muñeco. */
const PRIMERAS = { cima: ['suelo', 'mojon'], 1: ['mear'], 2: ['foto', 'yoga'] };
const DICEN = { mear: ALIVIO, foto: FOTO, yoga: YOGA, suelo: RENDIDO, mojon: MOJON, sidra: SIDRA };

export class Parada {
  /** Lo que está haciendo: una de PRIMERAS, 'sidra', 'charla' o, si va en la bici, null. */
  escena = null;
  /** Segundos que lleva con ello. */
  lleva = 0;
  /** Quién ha venido a charlar, de VECINOS. */
  vecino = null;
  /** Quién tiene la palabra: 'vecino', 'yo' o null. */
  habla = null;
  #parado = 0;
  #decir;
  #memoria;
  #primera = null;
  #guion = []; // lo que falta por decir: [segundos hasta decirlo, quién, frase]
  #entre;

  /**
   * @param memoria una Memoria, para no repetirse de una salida a otra
   * @param decir(quien, nombre, frase) quien: 'yo' o 'vecino'
   */
  constructor({ memoria, decir, azar = Math.random }) {
    this.#memoria = memoria;
    this.#decir = decir;
    this.#entre = ([a, b]) => a + (b - a) * azar();
  }

  #sacar(baraja, lista) { return this.#memoria.sacar(`bromas: ${baraja}`, lista); }

  /**
   * @param datos {{ estado, velocidad, vatios, cadencia, corte, muneco, coronado, margen }} estado: el del cronómetro; corte: si hay un aviso de que se ha perdido algo;
   *   coronado: si acaba de pasar por lo alto de un puerto
   */
  avanzar(dt, { estado, velocidad, vatios = 0, cadencia = 0, corte = false, muneco = 1, coronado = false, margen = Infinity }) {
    const pedalea = cadencia > PEDALEA.cadencia || vatios > PEDALEA.vatios;
    // Con un corte no hay bromas: lo que importa es el aviso
    if (estado === 'parada' || corte || pedalea || velocidad > QUIETO) { this.dejar(); return; }
    // En un cruce lo que se está haciendo es elegir
    if (margen <= 0 && !this.escena) { this.#parado = 0; return; }
    this.#parado += dt;
    const [cual] = ESCENAS.findLast(([, desde]) => this.#parado >= desde) ?? [];
    if (!cual) return;
    if (cual === 'primera' && !this.#primera) {
      const montan = coronado ? 'cima' : muneco;
      this.#primera = this.#sacar(`primera ${montan}`, PRIMERAS[montan]);
    }
    const escena = cual === 'primera' ? this.#primera : cual;
    if (escena !== this.escena) this.#empezar(escena);
    this.lleva += dt;
    this.#hablar(dt);
  }

  /** Segundos que lleva ahí la silla, el perro, las setas o el cartel. Si aún no toca, 0. */
  tiene(cosa) { return this.escena === 'charla' ? Math.max(0, this.#parado - LUEGO[cosa]) : 0; }

  dejar() {
    this.#parado = 0;
    this.#primera = null;
    this.escena = null;
    this.habla = null;
    this.#guion = [];
  }

  #empezar(escena) {
    this.escena = escena;
    this.lleva = 0;
    this.habla = null;
    if (escena === 'charla') {
      const nombre = this.#sacar('vecinos', VECINOS.map((v) => v.nombre));
      this.vecino = VECINOS.find((v) => v.nombre === nombre);
      this.#guion = [];
      this.#charla(PASEO - 1.5);
    } else {
      const frase = () => this.#sacar(escena, DICEN[escena]);
      this.#guion = escena === 'sidra' ? [[5, 'yo', frase()], [32, 'yo', frase()], [32, 'yo', frase()]] : [[4.5, 'yo', frase()], [17, 'yo', frase()]];
    }
  }

  #charla(espera) {
    // Las charlas se recuerdan por cómo empiezan
    const empieza = this.#sacar('charlas', CHARLAS.map(([[, frase]]) => frase));
    CHARLAS.find(([[, frase]]) => frase === empieza).forEach(([quien, frase], i, todas) => {
      const antes = todas[i - 1]?.[1];
      this.#guion.push([i ? tarda(antes) : espera, quien === 'v' ? 'vecino' : 'yo', frase]);
    });
    this.#guion.push([tarda(this.#guion.at(-1)[2]), null, null]);
  }

  #hablar(dt) {
    if (!this.#guion.length) {
      if (this.escena === 'charla') this.#charla(this.#entre(RESPIRO));
      return;
    }
    this.#guion[0][0] -= dt;
    if (this.#guion[0][0] > 0) return;
    const [, quien, frase] = this.#guion.shift();
    this.habla = this.escena === 'charla' ? quien : null;
    if (quien) this.#decir(quien, quien === 'vecino' ? this.vecino.nombre : 'Tú', frase);
  }
}

/** Segundos para leer una frase sin prisa: lo que dura la viñeta y un poco más. */
export const tarda = (frase) => loQueDura(frase) + 0.5;
