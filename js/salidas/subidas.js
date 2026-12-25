// Los puertos que se han subido enteros en una salida, y cómo sacar de ella el fantasma. Sin pantalla ni almacén.
//
// Subida: { puerto, lado, largo, pie, cima, tiempo }. Va en la ficha de la salida, en «subidas».
//   puerto es el nombre y lado, por qué vertiente: dónde queda el pie visto desde la cima, en metros [al este, al sur].
//   largo son los metros de la subida. pie y cima, los metros rodados de la salida al pasar por cada uno, y tiempo,
//   lo que costó, en milisegundos de cronómetro (sin pausas).
import { enFila, mismoNombre } from './modelo.js';

const SUAVE = 3; // segundos a cada lado con los que se alisa: cada punto se apuntó en cualquier momento de su segundo

/** Metros que puede moverse el pie visto desde la cima y seguir siendo la misma subida. */
const HOLGURA = 1000;
// Aquí la cima estaba mal puesta y se movió 268 metros. Lo cronometrado hasta la vieja no vale ni de marca ni de fantasma:
// se descarta al leerlo, venga de este ordenador o de la copia de Drive, y la salida guardada no se toca
const HOLGURAS = { 'Alto de la Madera': 100 };

/** Si es el mismo puerto por el mismo lado, aunque salga en dos carreteras distintas y no empiece en el mismo metro. */
export const mismaSubida = (a, b) => a.puerto === b.puerto
  && Math.hypot(a.lado[0] - b.lado[0], a.lado[1] - b.lado[1]) < (HOLGURAS[a.puerto] ?? HOLGURA) && Math.abs(a.largo - b.largo) < 0.2 * Math.max(a.largo, b.largo);

/**
 * La subida contra la que se corre: { ficha, subida }, o null si no hay ninguna.
 * @param cual 'mejor' o 'ultima'
 * Las del simulador solo corren contra las del simulador: sus vatios son de mentira.
 */
export function elegirSubida(fichas, puerto, { persona = null, simulada = false, cual = 'mejor' }) {
  const suyas = fichas
    .filter((f) => f.estado === 'terminada' && f.simulada === simulada && mismoNombre(f.persona, persona))
    .flatMap((ficha) => (ficha.subidas ?? []).filter((s) => mismaSubida(s, puerto)).map((subida) => ({ ficha, subida })));
  const mejor = cual === 'ultima'
    ? (a, b) => b.ficha.inicio - a.ficha.inicio || b.subida.pie - a.subida.pie
    // Si el pie no está en el mismo metro, a igualdad de ritmo: si no, ganaría la que empieza más arriba
    : (a, b) => a.subida.tiempo / a.subida.largo - b.subida.tiempo / b.subida.largo;
  return suyas.sort(mejor)[0] ?? null;
}

/** Por dónde iba aquel día en cada momento de la subida. */
export class Estela {
  #puntos;

  constructor(trozos, subida) {
    this.subida = subida;
    const fila = enFila(trozos).filter((p) => p.metros !== null);
    const liso = (i) => {
      const lado = Math.min(SUAVE, i, fila.length - 1 - i);
      const cerca = fila.slice(i - lado, i + lado + 1);
      return cerca.reduce((n, p) => n + p.metros, 0) / cerca.length;
    };
    this.#puntos = fila.map(({ crono, vatios, cadencia, velocidad }, i) => ({ t: crono * 1000, m: liso(i), vatios: vatios ?? 0, cadencia: cadencia ?? 0, velocidad: velocidad ?? 0 }));
  }

  /** Con menos de dos puntos no hay por dónde ir. */
  get vale() { return this.#puntos.length > 1; }

  /** El primer metro de aquella salida. */
  get empieza() { return this.#puntos[0].m; }

  /** El primer punto en el que «clave» llega a ese valor. */
  #busca(clave, valor) {
    let [a, b] = [1, this.#puntos.length - 1];
    while (a < b) {
      const medio = (a + b) >> 1;
      if (this.#puntos[medio][clave] < valor) a = medio + 1; else b = medio;
    }
    return a;
  }

  #entre(clave, valor, otra) {
    const i = this.#busca(clave, valor);
    const [a, b] = [this.#puntos[i - 1], this.#puntos[i]];
    const t = b[clave] > a[clave] ? Math.min(1, Math.max(0, (valor - a[clave]) / (b[clave] - a[clave]))) : 1;
    return a[otra] + (b[otra] - a[otra]) * t;
  }

  /** Milisegundos de cronómetro de aquella salida al pasar por ese metro. */
  tiempoEn(metros) { return this.#entre('m', metros, 't'); }

  /** Dónde iba y cómo pedaleaba en ese milisegundo. */
  en(tiempo) {
    const { vatios, cadencia, velocidad } = this.#puntos[this.#busca('t', tiempo)];
    return { metros: this.#entre('t', tiempo, 'm'), vatios, cadencia, velocidad };
  }
}
