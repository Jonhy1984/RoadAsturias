// Qué hace el muñeco cuando se queda parado un rato: primero mea, luego echa unos culinos y al final aparece alguien del pueblo a charlar.
// Solo cuentas, sin pantalla. Es teatro: no toca el rodillo ni lo que se guarda.
import { ALIVIO, CHARLAS, FOTO, SIDRA, VECINOS } from './frases.js';

/** Segundos parado a los que empieza cada cosa. La primera, según el muñeco: el 2 no mea, se hace una foto. */
export const ESCENAS = [['primera', 20], ['sidra', 75], ['charla', 170]];
const PASEO = 7; // segundos que tarda en llegar el vecino
const RESPIRO = [6, 12]; // entre una charla y otra
const QUIETO = 0.3; // m/s por debajo de los que se está parado
const PEDALEA = { cadencia: 15, vatios: 15 }; // a partir de aquí ya vuelve a la bici

/** Saca una de la lista, sin repetir hasta que se acaban. */
export class Bolsa {
  #quedan = [];
  constructor(lista, azar) { Object.assign(this, { lista, azar }); }
  sacar() {
    if (!this.#quedan.length) this.#quedan = [...this.lista];
    return this.#quedan.splice(Math.floor(this.azar() * this.#quedan.length), 1)[0];
  }
}

export class Parada {
  /** Lo que está haciendo: 'mear', 'foto', 'sidra', 'charla' o, si va en la bici, null. */
  escena = null;
  /** Segundos que lleva con ello. */
  lleva = 0;
  /** Quién ha venido a charlar, de VECINOS. */
  vecino = null;
  /** Quién tiene la palabra: 'vecino', 'yo' o null. */
  habla = null;
  #parado = 0;
  #decir;
  #bolsas;
  #guion = []; // lo que falta por decir: [segundos hasta decirlo, quién, frase]
  #entre;

  /** @param decir(quien, nombre, frase) quien: 'yo' o 'vecino' */
  constructor({ decir, azar = Math.random }) {
    this.#decir = decir;
    this.#entre = ([a, b]) => a + (b - a) * azar();
    this.#bolsas = Object.fromEntries(Object.entries({ mear: ALIVIO, foto: FOTO, sidra: SIDRA, charla: CHARLAS, vecinos: VECINOS }).map(([nombre, lista]) => [nombre, new Bolsa(lista, azar)]));
  }

  /**
   * @param datos {{ estado, velocidad, vatios, cadencia, corte, muneco }} estado: el del cronómetro; corte: si hay un aviso de que se ha perdido algo
   */
  avanzar(dt, { estado, velocidad, vatios = 0, cadencia = 0, corte = false, muneco = 1 }) {
    const pedalea = cadencia > PEDALEA.cadencia || vatios > PEDALEA.vatios;
    // Con un corte no hay bromas: lo que importa es el aviso
    if (estado === 'parada' || corte || pedalea || velocidad > QUIETO) { this.dejar(); return; }
    this.#parado += dt;
    const [cual] = ESCENAS.findLast(([, desde]) => this.#parado >= desde) ?? [];
    if (!cual) return;
    const escena = cual === 'primera' ? (muneco === 2 ? 'foto' : 'mear') : cual;
    if (escena !== this.escena) this.#empezar(escena);
    this.lleva += dt;
    this.#hablar(dt);
  }

  dejar() {
    this.#parado = 0;
    this.escena = null;
    this.habla = null;
    this.#guion = [];
  }

  #empezar(escena) {
    this.escena = escena;
    this.lleva = 0;
    this.habla = null;
    if (escena === 'charla') {
      this.vecino = this.#bolsas.vecinos.sacar();
      this.#guion = [];
      this.#charla(PASEO - 1.5);
    } else {
      const frase = () => this.#bolsas[escena].sacar();
      this.#guion = escena === 'sidra' ? [[5, 'yo', frase()], [32, 'yo', frase()], [32, 'yo', frase()]] : [[4.5, 'yo', frase()], [17, 'yo', frase()]];
    }
  }

  #charla(espera) {
    this.#bolsas.charla.sacar().forEach(([quien, frase], i, todas) => {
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
export const tarda = (frase) => 3.7 + frase.length * 0.065;
