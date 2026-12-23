// La carrera de puntuación: un esprint cada diez vueltas, con puntos para los cuatro primeros. Gana quien más sume.
// Son las reglas de la UCI para pistas de 250 m (3.2.114 a 3.2.119): el último vale doble y ganar una vuelta son 20 puntos.
import { VUELTA } from '../mundo/pista.js';
import { Carrera } from './carrera.js';

export const VUELTAS_POR_ESPRINT = 10;
export const PUNTOS = [5, 3, 2, 1];
export const PUNTOS_POR_VUELTA = 20;
const TRAMO = VUELTA * VUELTAS_POR_ESPRINT;
const CORTE = 15; // metros sin nadie que parten el pelotón
const CORTESIA = 20; // segundos que se espera a los rezagados cuando ya han llegado cuatro

export class Puntuacion extends Carrera {
  chispa = 1.5;
  caza = 1.1;
  esprint = 1; // el que se está disputando
  llegada = []; // en qué orden se va cruzando ese esprint
  #tiron = 0;
  #espera = 0;
  #visto;

  constructor({ vueltas = 30, ...opciones }) {
    // Aquí no se cae nadie: hasta el más flojo tiene que aguantar a rueda, o acabaría a varias vueltas
    super({ aguante: 0.92, ...opciones });
    this.esprints = vueltas / VUELTAS_POR_ESPRINT;
    for (const c of this.todos) c.puntos = 0;
    this.#sortear();
  }

  get meta() { return this.esprint * TRAMO; }
  get ultimo() { return this.esprint === this.esprints; }
  /** Con el último esprint repartido, cuando has llegado o se cansan de esperarte. */
  get terminada() { return this.ultimo && this.repartido && (this.avance(this.tu) >= this.meta || this.#espera > CORTESIA); }
  get repartido() { return this.llegada.length >= Math.min(PUNTOS.length, this.total); }

  /** Del primero al último, por puntos. Los empates los decide el último esprint. */
  get tabla() {
    const llegada = (c) => {
      const puesto = this.ultimo ? this.llegada.indexOf(c) : -1;
      return puesto < 0 ? Infinity : puesto;
    };
    return this.todos.sort((a, b) => b.puntos - a.puntos || (llegada(a) === llegada(b) ? this.avance(b) - this.avance(a) : llegada(a) - llegada(b)));
  }
  resolver() { return this.tabla; }

  ritmo() {
    const falta = this.meta - this.cabeza;
    if (this.esprint > 1 && TRAMO - falta < 300) return 0.9; // respiran tras el esprint
    if (falta < 450) return 1.05;
    return Math.abs(falta - this.#tiron) < 130 ? 1.08 : 0.96;
  }

  quiereEsprintar(c) {
    const falta = this.meta - this.avance(c);
    return c.busca && falta > 0 && falta < c.nervio && this.avance(c) > this.cabeza - 45;
  }

  /** Quién va a por el próximo esprint, desde dónde lo lanza y en qué momento pega un tirón el pelotón. */
  #sortear() {
    this.#tiron = 700 + 1300 * this.azar();
    for (const c of this.rivales) {
      c.busca = this.ultimo || this.azar() < 0.55;
      c.nervio = 110 + 90 * this.azar();
    }
    this.ordenar();
  }

  mirarMeta(vivos) {
    for (const c of vivos) {
      const vuelta = Math.floor(c.sitio / VUELTA);
      const cruza = vuelta > (c.vuelta ?? -1);
      c.vuelta = vuelta;
      if (cruza && this.avance(c) >= this.meta && !this.llegada.includes(c)) this.#cruzar(c);
    }
    this.#contarVueltas(vivos);
    if (!this.repartido) return;
    if (this.ultimo) {
      this.#espera += this.segundos - (this.#visto ?? this.segundos);
      this.#visto = this.segundos;
    } else if (this.cabeza > this.meta + 60) {
      // Se cambia de esprint cuando ya ha pasado el pelotón
      this.esprint += 1;
      this.llegada = [];
      this.#sortear();
    }
  }

  #cruzar(c) {
    this.llegada.push(c);
    const puntos = (PUNTOS[this.llegada.length - 1] ?? 0) * (this.ultimo ? 2 : 1);
    c.puntos += puntos;
    if (this.llegada.length === Math.min(PUNTOS.length, this.total) || (c.tu && puntos === 0)) this.novedades.push({ que: 'esprint', numero: this.esprint, orden: [...this.llegada] });
  }

  /** Quien alcanza por detrás al pelotón le ha ganado una vuelta. A quien alcanza el pelotón, se la ha quitado. */
  #contarVueltas(vivos) {
    const { cabeza, cola } = this.#peloton(vivos);
    for (const c of vivos) {
      const avance = this.avance(c);
      const gana = avance - cola >= VUELTA ? 1 : cabeza - avance >= VUELTA ? -1 : 0;
      if (!gana) continue;
      c.ganadas += gana;
      c.puntos += gana * PUNTOS_POR_VUELTA;
      this.novedades.push({ que: gana > 0 ? 'ganada' : 'perdida', corredor: c });
    }
  }

  /** El grupo gordo: el del rival de en medio y todos los que van seguidos con él. */
  #peloton(vivos) {
    const avances = vivos.filter((c) => !c.tu).map((c) => this.avance(c));
    const medio = Math.floor(avances.length / 2);
    let [delante, detras] = [medio, medio];
    while (delante > 0 && avances[delante - 1] - avances[delante] < CORTE) delante -= 1;
    while (detras < avances.length - 1 && avances[detras] - avances[detras + 1] < CORTE) detras += 1;
    return { cabeza: avances[delante], cola: avances[detras] };
  }
}
