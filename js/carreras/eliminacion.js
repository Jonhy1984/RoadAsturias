// La carrera de eliminación: cada dos vueltas, el último en cruzar la meta se va a casa. Gana quien quede.
import { VUELTA } from '../mundo/pista.js';
import { Carrera, PASO } from './carrera.js';

export const VUELTAS_POR_CAIDA = 2;
const TRAMO = VUELTA * VUELTAS_POR_CAIDA;

export class Eliminacion extends Carrera {
  clasificacion = []; // del primero al último, según se va sabiendo

  /** La próxima meta en la que cae alguien, en metros desde la salida. */
  get meta() { return (this.clasificacion.length + 1) * TRAMO; }
  get acabada() { return this.clasificacion.length === this.total; }
  /** Para ti se acaba al caer, aunque los demás sigan. */
  get terminada() { return this.tu.fuera || this.acabada; }

  ritmo(vivos) {
    const hecho = (this.total - vivos.length) / this.total;
    return (0.92 + 0.12 * hecho) * (this.meta - this.cabeza < 130 ? 1.05 : 1);
  }

  /** Aprietan los que se ven en peligro. */
  quiereEsprintar(c, puesto, vivos) {
    const falta = this.meta - c.sitio;
    const peligra = vivos.length - 1 - puesto < Math.max(1, Math.ceil(vivos.length * 0.3));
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
