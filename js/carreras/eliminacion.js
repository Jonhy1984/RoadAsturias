// La carrera de eliminación: cada dos vueltas, el último en cruzar la meta se va a casa. Gana quien quede.
import { VUELTA } from '../mundo/pista.js';
import { Carrera, NIVELES, PASO } from './carrera.js';

export const VUELTAS_POR_CAIDA = 2;
const TRAMO = VUELTA * VUELTAS_POR_CAIDA;
/**
 * Con tirones. De la primera caída a la última: lo que se rueda entre meta y meta, lo que se acelera antes de cada una, desde cuántos metros
 * y qué parte del pelotón se la juega. Lo demás, igual toda la carrera. Ajustado con carreras simuladas.
 */
const TIRON = {
  rodando: [0.92, 1.06], acelera: [1.18, 1.2], metros: [150, 160], pelean: [0.5, 1],
  respiro: 90, // metros después de cada meta en los que se afloja
  chispa: 0.5, recupera: 15, aguante: 0.8, // lo que dan esprintando, lo que tardan en reponerse y lo que vale el más flojo
};
const segun = ([a, b], hecho) => a + (b - a) * hecho;

export class Eliminacion extends Carrera {
  constructor(datos) {
    super(NIVELES[datos.nivel]?.tirones ? { ...datos, aguante: TIRON.aguante } : datos);
    if (this.nivel.tirones) Object.assign(this, { chispa: TIRON.chispa, recupera: TIRON.recupera });
  }

  clasificacion = []; // del primero al último, según se va sabiendo

  /** La próxima meta en la que cae alguien, en metros desde la salida. */
  get meta() { return (this.clasificacion.length + 1) * TRAMO; }
  get acabada() { return this.clasificacion.length === this.total; }
  /** Para ti se acaba al caer, aunque los demás sigan. */
  get terminada() { return this.tu.fuera || this.acabada; }

  ritmo(vivos) {
    const hecho = (this.total - vivos.length) / this.total;
    if (this.nivel.tirones) return this.#ritmoATirones(hecho);
    return (0.92 + 0.12 * hecho) * (this.meta - this.cabeza < 130 ? 1.05 : 1);
  }

  /** Cada dos vueltas nadie quiere ser el último: acelera todo el pelotón, luego se respira un poco y vuelta a empezar, cada vez más fuerte. */
  #ritmoATirones(hecho) {
    const falta = this.meta - this.cabeza;
    // A la primera meta se llega aún arrancando: ahí no se tira
    if (hecho && falta < segun(TIRON.metros, hecho)) return segun(TIRON.rodando, hecho) * segun(TIRON.acelera, hecho);
    return segun(TIRON.rodando, hecho) * (TRAMO - falta < TIRON.respiro && hecho ? 0.95 : 1);
  }

  /** Aprietan los que se ven en peligro. */
  quiereEsprintar(c, puesto, vivos) {
    const falta = this.meta - c.sitio;
    const cuantos = this.nivel.tirones && this.clasificacion.length ? segun(TIRON.pelean, (this.total - vivos.length) / this.total) : 0.3;
    const peligra = vivos.length - 1 - puesto < Math.max(1, Math.ceil(vivos.length * cuantos));
    return peligra && falta > 0 && falta < c.nervio * (vivos.length === 2 ? 1.6 : 1);
  }

  mirarMeta(vivos) {
    if (vivos.length < 2 || vivos.filter((c) => c.sitio >= this.meta).length < vivos.length - 1) return;
    const orden = this.vivos;
    const ultimo = orden.pop();
    ultimo.fuera = true;
    this.clasificacion.unshift(ultimo);
    this.novedades.push(ultimo);
    if (orden.length === 1) this.clasificacion.unshift(orden[0]);
    this.ordenar();
  }

  /** Cómo acabaría la carrera entre los que quedan. Se corre aparte y de golpe: lo que se ve no se toca. */
  resolver() {
    if (this.acabada) return this.clasificacion;
    const copia = new Eliminacion({ quienes: [], peso: this.peso, azar: this.azar });
    Object.assign(copia, this, { tu: { ...this.tu }, rivales: this.rivales.map((c) => ({ ...c })), clasificacion: [...this.clasificacion], novedades: [] });
    // El tope es por si acaso: nadie tarda dos minutos en dar dos vueltas
    for (let i = 0; i < (this.total * 120) / PASO && !copia.acabada; i += 1) copia.paso(PASO);
    return copia.clasificacion;
  }
}
