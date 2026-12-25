// Lo que comparten las carreras del velódromo: el pelotón. Solo cuentas, sin pantalla.
// Los rivales empujan vatios contra el mismo aire que tú, se ponen a rueda y se cansan. Cada carrera pone sus reglas encima.
import { avanzar, BICI, resistencia } from '../fisica/velocidad.js';
import { VUELTA } from '../mundo/pista.js';

export const PASO = 0.1; // segundos de cada pasito
/** Para quien no ha puesto su FTP. No es de nadie. */
export const FTP_DE_EJEMPLO = 200;

/**
 * Cómo de fuertes son los rivales, contado en FTP de quien corre. Números inventados y ajustados con carreras simuladas.
 * ritmo: a lo que va el pelotón entre esprints; flojo y fuerte: el FTP del peor y del mejor rival;
 * tirones: en la eliminación, el pelotón entero acelera antes de cada meta.
 */
export const NIVELES = {
  globero: { nombre: 'Globero', ritmo: 0.62, flojo: 0.42, fuerte: 0.76, tirones: true },
  dominguero: { nombre: 'Dominguero', ritmo: 0.78, flojo: 0.56, fuerte: 0.95 },
  pro: { nombre: 'Pro', ritmo: 0.94, flojo: 0.7, fuerte: 1.15 },
};

const CARRILES = [0.42, 1.3, 2.18, 3.06, 3.94];
const LARGO_BICI = 1.9;
const DE_LADO = 0.65; // más juntos que esto, chocarían
const FUERA = 5.9; // arriba del todo, donde no molestan
export const HUECO = 1.25; // metros de pelotón por corredor
const RESERVA = 45; // segundos de FTP que caben en las piernas para esprintar

/** Metros que le saca uno a otro por la pista, dé las vueltas que dé cada uno: de media vuelta detrás a media delante. */
export const separacion = (delante, detras) => {
  const metros = (((delante.sitio - detras.sitio) % VUELTA) + VUELTA) % VUELTA;
  return metros > VUELTA / 2 ? metros - VUELTA : metros;
};

/** Cuánto aire quita ir a rueda: 1 es ir solo. El máximo, un 33 %, es una suposición razonable. */
export function rebufo(corredor, todos) {
  let mejor = 0;
  for (const otro of todos) {
    const delante = separacion(otro, corredor);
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
export const entre = (x, minimo, maximo) => Math.min(maximo, Math.max(minimo, x));

/**
 * Las reglas de cada carrera dicen:
 * - ritmo(vivos): cuánto se aprieta entre esprints, 1 es el ritmo del nivel
 * - quiereEsprintar(c, puesto, vivos)
 * - mirarMeta(vivos)
 */
export class Carrera {
  segundos = 0;
  /** Lo que ha pasado desde la última vez que se miró. Quien lo lee, lo vacía. */
  novedades = [];
  paseo = false; // ya no se corre: los que quedan ruedan suave
  cabeza = 0; // por dónde va el pelotón
  caza = 1.13; // cuánto aprietan si te escapas
  chispa = 1; // cuánto más que su FTP puede dar un rival fresco esprintando
  recupera = RESERVA * 2; // y segundos de FTP que tarda en volver a estarlo

  /** @param quienes los números de los rivales que corren @param aguante la fuerza mínima de un rival, en partes del ritmo del nivel */
  constructor({ quienes, nivel = 'dominguero', ftp = FTP_DE_EJEMPLO, peso, azar = Math.random, aguante = 0 }) {
    this.nivel = NIVELES[nivel];
    this.peso = peso;
    this.azar = azar;
    this.velocidadBase = velocidadDe(this.nivel.ritmo * ftp, peso);
    const { fuerte } = this.nivel;
    const flojo = Math.max(this.nivel.flojo, this.nivel.ritmo * aguante);
    const fuerzas = barajar(quienes.map((_, i) => i / Math.max(1, quienes.length - 1)), azar);
    this.rivales = quienes.map((numero, i) => ({
      numero, velocidad: 0, vatios: 0, reserva: 1, fuera: false, ganadas: 0,
      ftp: ftp * (flojo + (fuerte - flojo) * fuerzas[i]),
      nervio: 90 + 50 * azar(), // a cuántos metros de la meta se pone a esprintar
    }));
    this.tu = { tu: true, velocidad: 0, fuera: false, ganadas: 0 };
    // Parrilla: filas de tres por detrás de la meta, contigo abajo en la primera
    this.todos.forEach((c, i) => {
      c.sitio = -1.5 - Math.floor(i / 3) * 2.6;
      c.carril = CARRILES[i % 3];
    });
    this.total = quienes.length + 1;
    this.ordenar();
  }

  get todos() { return [this.tu, ...this.rivales]; }
  /** Los que siguen en carrera, del primero al último. */
  get vivos() { return this.todos.filter((c) => !c.fuera).sort((a, b) => this.avance(b) - this.avance(a)); }
  get rebufo() { return this.tu.fuera ? 1 : rebufo(this.tu, this.vivos); }

  /** Metros de carrera. Quien le ha sacado una vuelta al pelotón va en la misma vuelta que él, pero con premio. */
  avance(c) { return c.sitio - c.ganadas * VUELTA; }

  /** @param tu {{ sitio, velocidad }} dónde vas ya, con tus vatios de verdad */
  avanzar(segundos, { sitio, velocidad }) {
    const pasos = Math.ceil(segundos / PASO - 1e-9);
    const desde = this.tu.sitio;
    this.tu.velocidad = velocidad;
    for (let i = 1; i <= pasos; i += 1) {
      this.tu.sitio = desde + ((sitio - desde) * i) / pasos;
      this.paso(segundos / pasos);
    }
  }

  paso(dt) {
    this.segundos += dt;
    const { vivos } = this;
    const velocidad = this.#llevarCabeza(dt, vivos);
    vivos.forEach((c, i) => {
      const tapado = this.#elegirCarril(c, vivos, dt);
      if (c.tu) return;
      c.esprinta = !this.paseo && this.quiereEsprintar(c, i, vivos);
      this.#pedalear(c, { vivos, velocidad, tapado }, dt);
    });
    for (const c of this.todos) if (c.fuera) this.#apartarse(c, dt);
    if (!this.paseo) this.mirarMeta(vivos);
  }

  /** El sitio de cada uno en el pelotón: los fuertes, más bien delante. */
  ordenar() {
    const nota = new Map(this.rivales.map((c) => [c, c.ftp * (0.8 + 0.4 * this.azar())]));
    this.rivales.filter((c) => !c.fuera).sort((a, b) => nota.get(b) - nota.get(a)).forEach((c, i) => { c.lugar = i; });
  }

  #llevarCabeza(dt, vivos) {
    let velocidad = this.velocidadBase * (this.paseo ? 0.75 : this.ritmo(vivos));
    const primero = vivos.find((c) => !c.tu);
    // No te dejan ir delante: los de cabeza te pasan mientras puedan
    if (!this.tu.fuera && !this.paseo) velocidad += entre((this.avance(this.tu) + 5 - this.cabeza) * 0.15, 0, Math.max(0, this.velocidadBase * this.caza - velocidad));
    this.cabeza = Math.min(this.cabeza + velocidad * dt, (primero ? this.avance(primero) : 0) + 5);
    return velocidad;
  }

  /** Se va por abajo, que es más corto, salvo que haya alguien. Devuelve a quién se tiene delante sin poder pasar. */
  #elegirCarril(c, vivos, dt) {
    const actual = c.busca ?? c.carril;
    const estorba = (carril, otro) => {
      if (otro === c || Math.min(Math.abs(carril - otro.carril), Math.abs(carril - (otro.busca ?? otro.carril))) > DE_LADO) return false;
      const delante = separacion(otro, c);
      const margen = carril < actual ? 1 : 0; // para bajar hace falta más sitio, y así no se baila
      if (delante <= 0) return carril !== actual && delante > -LARGO_BICI - margen;
      return delante < LARGO_BICI + 0.3 + margen + Math.max(0, c.velocidad - otro.velocidad) * 1.6;
    };
    const libre = CARRILES.find((carril) => !vivos.some((otro) => estorba(carril, otro)));
    if (libre !== undefined) c.busca = libre;
    c.carril += entre((c.busca ?? c.carril) - c.carril, -dt * 1.1, dt * 1.1);
    return libre === undefined ? vivos.find((otro) => separacion(otro, c) > 0 && estorba(actual, otro)) : undefined;
  }

  #pedalear(c, { vivos, velocidad, tapado }, dt) {
    const falta = this.cabeza - c.lugar * HUECO - this.avance(c);
    const objetivo = c.esprinta ? c.velocidad + 2 : velocidad + entre(falta * 0.35, -1.2, 2);
    const bici = { ...BICI, aire: BICI.aire * rebufo(c, vivos) };
    const empuje = resistencia(c.velocidad, this.peso, 0, bici) + (this.peso + bici.peso) * entre(objetivo - c.velocidad, -1, 1.3);
    const tope = c.ftp * (1 + (c.esprinta ? this.chispa : 0.35) * c.reserva);
    c.vatios = entre((empuje * Math.max(c.velocidad, 1.5)) / bici.transmision, 0, tope);
    c.reserva = entre(c.reserva - ((c.vatios / c.ftp - 1) * dt) / (c.vatios > c.ftp ? RESERVA : this.recupera), 0, 1);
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
}
