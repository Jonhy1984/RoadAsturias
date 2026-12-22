// La carrera de eliminación: cada dos vueltas, el último en cruzar la meta se va a casa. Gana quien quede.
// Solo cuentas, sin pantalla. Los rivales empujan vatios contra el mismo aire que tú y se cansan.
import { avanzar, BICI, resistencia } from '../fisica/velocidad.js';
import { VUELTA } from '../mundo/pista.js';

export const VUELTAS_POR_CAIDA = 2;
const TRAMO = VUELTA * VUELTAS_POR_CAIDA;
const PASO = 0.1; // segundos de cada pasito
/** Para quien no ha puesto su FTP. No es de nadie. */
export const FTP_DE_EJEMPLO = 200;

/**
 * Cómo de fuertes son los rivales, contado en FTP de quien corre. Números inventados y ajustados con carreras simuladas.
 * ritmo: a lo que va el pelotón entre esprints; flojo y fuerte: el FTP del peor y del mejor rival.
 */
export const NIVELES = {
  globero: { nombre: 'Globero', ritmo: 0.62, flojo: 0.42, fuerte: 0.76 },
  dominguero: { nombre: 'Dominguero', ritmo: 0.78, flojo: 0.56, fuerte: 0.95 },
  pro: { nombre: 'Pro', ritmo: 0.94, flojo: 0.7, fuerte: 1.15 },
};

const CARRILES = [0.42, 1.3, 2.18, 3.06, 3.94];
const LARGO_BICI = 1.9;
const DE_LADO = 0.65; // más juntos que esto, chocarían
const FUERA = 5.9; // arriba del todo, donde no molestan
const HUECO = 1.25; // metros de pelotón por corredor
const RESERVA = 45; // segundos de FTP que caben en las piernas para esprintar

/** Cuánto aire quita ir a rueda: 1 es ir solo. El máximo, un 33 %, es una suposición razonable. */
export function rebufo(corredor, todos) {
  let mejor = 0;
  for (const otro of todos) {
    const delante = otro.sitio - corredor.sitio;
    const lado = Math.abs(otro.carril - corredor.carril);
    if (delante < 1 || delante > 10 || lado > 0.9) continue;
    mejor = Math.max(mejor, 0.33 * Math.exp(-Math.max(0, delante - 2.2) / 4) * (1 - lado / 0.9));
  }
  return 1 - mejor;
}

function barajar(lista, azar) {
  for (let i = lista.length - 1; i > 0; i -= 1) {
    const j = Math.floor(azar() * (i + 1));
    [lista[i], lista[j]] = [lista[j], lista[i]];
  }
  return lista;
}

/** La velocidad a la que uno se queda, solo y a esos vatios. */
const velocidadDe = (vatios, peso) => avanzar({ velocidad: 8, segundos: 300, vatios, peso }).velocidad;
const entre = (x, minimo, maximo) => Math.min(maximo, Math.max(minimo, x));

export class Eliminacion {
  segundos = 0;
  clasificacion = []; // del primero al último: se rellena por el final, según van cayendo
  /** Los que han caído desde la última vez que se miró. Quien lo lee, lo vacía. */
  novedades = [];
  paseo = false; // ya no se corre: los que quedan ruedan suave
  #cabeza = 0; // por dónde va el pelotón
  #ritmo;

  /** @param quienes los números de los rivales que corren */
  constructor({ quienes, nivel = 'dominguero', ftp = FTP_DE_EJEMPLO, peso, azar = Math.random }) {
    this.nivel = NIVELES[nivel];
    this.peso = peso;
    this.azar = azar;
    this.#ritmo = velocidadDe(this.nivel.ritmo * ftp, peso);
    const { flojo, fuerte } = this.nivel;
    const fuerzas = barajar(quienes.map((_, i) => i / Math.max(1, quienes.length - 1)), azar);
    this.rivales = quienes.map((numero, i) => ({
      numero, velocidad: 0, vatios: 0, metros: 0, reserva: 1, fuera: false,
      ftp: ftp * (flojo + (fuerte - flojo) * fuerzas[i]),
      nervio: 90 + 50 * azar(), // a cuántos metros de la meta se pone a esprintar si va mal
    }));
    this.tu = { tu: true, velocidad: 0, fuera: false };
    // Parrilla: filas de tres por detrás de la meta, contigo abajo en la primera
    this.todos.forEach((c, i) => {
      c.sitio = -1.5 - Math.floor(i / 3) * 2.6;
      c.carril = CARRILES[i % 3];
    });
    this.total = quienes.length + 1;
    this.#ordenar();
  }

  get todos() { return [this.tu, ...this.rivales]; }
  /** Los que siguen en carrera, del primero al último. */
  get vivos() { return this.todos.filter((c) => !c.fuera).sort((a, b) => b.sitio - a.sitio); }
  get acabada() { return this.clasificacion.length === this.total; }
  /** La próxima meta en la que cae alguien, en metros desde la salida. */
  get meta() { return (this.clasificacion.length + 1) * TRAMO; }
  get rebufo() { return this.tu.fuera ? 1 : rebufo(this.tu, this.vivos); }

  /** @param tu {{ sitio, velocidad }} dónde vas ya, con tus vatios de verdad */
  avanzar(segundos, { sitio, velocidad }) {
    const pasos = Math.ceil(segundos / PASO - 1e-9);
    const desde = this.tu.sitio;
    this.tu.velocidad = velocidad;
    for (let i = 1; i <= pasos; i += 1) {
      this.tu.sitio = desde + ((sitio - desde) * i) / pasos;
      this.#paso(segundos / pasos);
    }
  }

  /** Cómo acabaría la carrera entre los que quedan. Se corre aparte y de golpe: lo que se ve no se toca. */
  resolver() {
    if (this.acabada) return this.clasificacion;
    const copia = new Eliminacion({ quienes: [], peso: this.peso, azar: this.azar });
    Object.assign(copia, { nivel: this.nivel, total: this.total, tu: { ...this.tu }, clasificacion: [...this.clasificacion], rivales: this.rivales.map((c) => ({ ...c })) });
    copia.#cabeza = this.#cabeza;
    copia.#ritmo = this.#ritmo;
    // El tope es por si acaso: nadie tarda dos minutos en dar dos vueltas
    for (let i = 0; i < (this.total * 120) / PASO && !copia.acabada; i += 1) copia.#paso(PASO);
    return copia.clasificacion;
  }

  #paso(dt) {
    this.segundos += dt;
    const { vivos } = this;
    const ritmo = this.#llevarCabeza(dt, vivos);
    vivos.forEach((c, i) => {
      const tapado = this.#elegirCarril(c, vivos, dt);
      if (!c.tu) this.#pedalear(c, { vivos, detras: vivos.length - 1 - i, ritmo, tapado }, dt);
    });
    for (const c of this.todos) if (c.fuera) this.#apartarse(c, dt);
    if (!this.paseo) this.#mirarMeta(vivos);
  }

  /** El sitio de cada uno en el pelotón: los fuertes, más bien delante. Cambia en cada caída. */
  #ordenar() {
    const nota = new Map(this.rivales.map((c) => [c, c.ftp * (0.8 + 0.4 * this.azar())]));
    [...this.rivales].filter((c) => !c.fuera).sort((a, b) => nota.get(b) - nota.get(a)).forEach((c, i) => { c.lugar = i; });
  }

  #llevarCabeza(dt, vivos) {
    const hecho = (this.total - vivos.length) / this.total;
    let ritmo = this.#ritmo * (this.paseo ? 0.75 : 0.92 + 0.12 * hecho);
    if (!this.paseo && this.meta - this.#cabeza < 130) ritmo *= 1.05;
    const primero = vivos.find((c) => !c.tu);
    // No te dejan ir delante: los de cabeza te pasan mientras puedan
    if (!this.tu.fuera && !this.paseo) ritmo += entre((this.tu.sitio + 5 - this.#cabeza) * 0.15, 0, Math.max(0, this.#ritmo * 1.13 - ritmo));
    this.#cabeza = Math.min(this.#cabeza + ritmo * dt, (primero?.sitio ?? 0) + 5);
    return ritmo;
  }

  /** Se va por abajo, que es más corto, salvo que haya alguien. Devuelve a quién se tiene delante sin poder pasar. */
  #elegirCarril(c, vivos, dt) {
    const actual = c.busca ?? c.carril;
    const estorba = (carril, otro) => {
      if (otro === c || Math.min(Math.abs(carril - otro.carril), Math.abs(carril - (otro.busca ?? otro.carril))) > DE_LADO) return false;
      const delante = otro.sitio - c.sitio;
      const margen = carril < actual ? 1 : 0; // para bajar hace falta más sitio, y así no se baila
      if (delante <= 0) return carril !== actual && delante > -LARGO_BICI - margen;
      return delante < LARGO_BICI + 0.3 + margen + Math.max(0, c.velocidad - otro.velocidad) * 1.6;
    };
    const libre = CARRILES.find((carril) => !vivos.some((otro) => estorba(carril, otro)));
    if (libre !== undefined) c.busca = libre;
    c.carril += entre((c.busca ?? c.carril) - c.carril, -dt * 1.1, dt * 1.1);
    return libre === undefined ? vivos.find((otro) => otro.sitio > c.sitio && estorba(actual, otro)) : undefined;
  }

  #pedalear(c, { vivos, detras, ritmo, tapado }, dt) {
    const falta = this.meta - c.sitio;
    const peligra = detras < Math.max(1, Math.ceil(vivos.length * 0.3));
    c.esprinta = !this.paseo && falta > 0 && peligra && falta < c.nervio * (vivos.length === 2 ? 1.6 : 1);
    const objetivo = c.esprinta ? c.velocidad + 2 : ritmo + entre((this.#cabeza - c.lugar * HUECO - c.sitio) * 0.35, -1.2, 2);
    const bici = { ...BICI, aire: BICI.aire * rebufo(c, vivos) };
    const empuje = resistencia(c.velocidad, this.peso, 0, bici) + (this.peso + bici.peso) * entre(objetivo - c.velocidad, -1, 1.3);
    const tope = c.ftp * (1 + (c.esprinta ? 1 : 0.35) * c.reserva);
    c.vatios = entre((empuje * Math.max(c.velocidad, 1.5)) / bici.transmision, 0, tope);
    c.reserva = entre(c.reserva - ((c.vatios / c.ftp - 1) * dt) / (c.vatios > c.ftp ? RESERVA : RESERVA * 2), 0, 1);
    const paso = avanzar({ velocidad: c.velocidad, segundos: dt, vatios: c.vatios, peso: this.peso, bici });
    c.velocidad = tapado ? Math.min(paso.velocidad, tapado.velocidad) : paso.velocidad;
    c.sitio += paso.metros;
  }

  /** El que cae se sube a lo alto de la pista y se deja ir. */
  #apartarse(c, dt) {
    c.carril += entre(FUERA - c.carril, 0, dt * 1.6);
    if (c.tu) return;
    c.vatios = 0;
    c.esprinta = false;
    const paso = avanzar({ velocidad: c.velocidad, segundos: dt, vatios: 0, peso: this.peso });
    c.velocidad = Math.max(0, paso.velocidad - 0.35 * dt);
    c.sitio += paso.metros;
  }

  #mirarMeta(vivos) {
    if (vivos.length < 2 || vivos.filter((c) => c.sitio >= this.meta).length < vivos.length - 1) return;
    const orden = this.vivos;
    const ultimo = orden.pop();
    ultimo.fuera = true;
    this.clasificacion.unshift(ultimo);
    this.novedades.push(ultimo);
    if (orden.length === 1) this.clasificacion.unshift(orden[0]);
    this.#ordenar();
  }
}
