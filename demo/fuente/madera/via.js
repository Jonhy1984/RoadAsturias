// La subida a La Madera con su relieve de verdad: el del IGN, a 5 metros, hasta el mismo borde del asfalto.
import * as T from '../../../js/terceros/three.module.min.js';
import { Carretera, CUADRO } from '../../../js/mundo/carretera.js';
import { suerte } from '../azar.js';
import { enCeldas } from '../arboles.js';

const limitar = (x, a, b) => Math.min(b, Math.max(a, x));
const suave = (a, b, x) => { const t = limitar((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const mezclar = (a, b, t) => a + (b - a) * t;
/** Metros a cada lado en los que el suelo es el talud, hecho aparte y más fino que el resto. */
export const TALUD = 30;
const [LLANO, MONTE] = [4.7, 8]; // donde acaba el arcén y donde el monte ya es como es

export class CarreteraReal extends Carretera {
  #esquinas = new Map();
  /** El arcén acaba antes: lo demás es talud. */
  cortesArcen = [[3.55, -0.01, '#b7ad95', 0], [4.0, -0.05, '#a9a583', 0], [4.7, -0.12, '#86ba45', 0.9], [5.4, -0.42, '#79b03e', 1]];

  monte(x, z) {
    const f = this.ficha.fina;
    const [a, b] = [(x - f.x) / f.paso, (z - f.z) / f.paso];
    if (a < 0 || b < 0 || a > f.nx - 1.01 || b > f.nz - 1.01) return super.monte(x, z);
    const [i, j] = [Math.floor(a), Math.floor(b)];
    const v = (di, dj) => this.datos.fina[(j + dj) * f.nx + i + di];
    return mezclar(mezclar(v(0, 0), v(1, 0), a - i), mezclar(v(0, 1), v(1, 1), a - i), b - j) / 50;
  }

  /** La altura del talud, y a cuántos metros de la raya cae. */
  talud(x, z, q = this.linea.mirar(x, z, 40, this.alturas)) {
    const real = this.monte(x, z);
    if (q.d > MONTE) return real;
    return mezclar(mezclar(this.alturas[q.i], q.y, suave(3, 8, q.d)) - 0.16, real, suave(LLANO, MONTE, q.d));
  }

  /** Por debajo del talud, para que no asome: el de verdad lo pone taludes(). */
  esquina(i, j) {
    const clave = i * 100003 + j;
    let alto = this.#esquinas.get(clave);
    if (alto === undefined) {
      const [x, z] = [i * CUADRO, j * CUADRO];
      const q = this.linea.mirar(x, z, 44, this.alturas);
      alto = this.monte(x, z);
      if (q.d < TALUD) {
        for (const [a, b] of [[5, 0], [-5, 0], [0, 5], [0, -5]]) alto = Math.min(alto, this.monte(x + a, z + b));
        if (q.d < 16) alto = Math.min(alto, this.alturas[q.i] - 0.9);
        alto -= 0.7 * (1 - suave(20, TALUD, q.d));
      }
      this.#esquinas.set(clave, alto);
    }
    return alto;
  }

  suelo(x, z) {
    const q = this.linea.mirar(x, z, 40, this.alturas);
    return q.d < TALUD - 1.5 ? this.talud(x, z, q) : super.suelo(x, z);
  }

  /** El monte de lejos va en cuadros grandes: esto es lo que se ve pintado. */
  basto(x, z) {
    const { x: x0, z: z0, paso } = this.ficha.cerca;
    const [a, b] = [(x - x0) / paso, (z - z0) / paso];
    const [i, j] = [Math.floor(a), Math.floor(b)];
    const v = (di, dj) => this.monte(x0 + (i + di) * paso, z0 + (j + dj) * paso);
    return mezclar(mezclar(v(0, 0), v(1, 0), a - i), mezclar(v(0, 1), v(1, 1), a - i), b - j) - 0.4;
  }
}

export async function cargarReal(archivo, carpeta = 'madera/') {
  const pedir = async (n) => { const r = await fetch(carpeta + n); if (!r.ok) throw new Error(`No se pudo descargar ${n} (${r.status})`); return r; };
  const ficha = await (await pedir(archivo)).json();
  return new CarreteraReal(ficha, await (await pedir(ficha.bruto)).arrayBuffer());
}

/** Los árboles que se ven en la foto aérea, cada uno en su sitio, con su tamaño y su tono. */
export function plantarReal(via) {
  const d = via.datos.arboles;
  const [a0, a1, a2, clase] = [[], [], [], []];
  for (let k = 0; k < d.length; k += 8) {
    const [x, z, cual, tam, alto, r, g, b] = d.subarray(k, k + 8);
    const [px, pz] = [x / 20, z / 20];
    const y = via.distancia(px, pz, 212) < 212 ? via.suelo(px, pz) : Math.min(via.basto(px, pz), via.monte(px, pz));
    a0.push(px, y - 0.15, pz, suerte(k, 3, 7) * 6.28);
    a1.push(tam / 100, alto / 100, cual, 0);
    a2.push(r, g, b, 255);
    clase.push(cual);
  }
  return enCeldas(a0, a1, a2, clase);
}

/** A cada casa, la clase que le pega vista desde arriba. */
export function arreglarCasas(via, casas) { for (const c of casas.lista) Object.assign(c, via.ficha.edificios[c.numero]); }

const CORTES = [4.6, 5.4, 6.4, 7.6, 9, 11, 13.5, 16.5, 20, 25, TALUD];
/** El suelo de los lados, metro a metro, con sus desmontes y sus caídas. */
export function* taludes(via, material, poner) {
  const n = new T.Vector3();
  for (const lado of [-1, 1]) for (let a = 0; a < via.largo - 1; a += 96) {
    const filas = [];
    for (let s = a; s <= Math.min(via.largo, a + 96) + 0.01; s += 3) filas.push(CORTES.map((l) => {
      const [x, , z] = via.junto(Math.min(s, via.largo), l * lado);
      const alto = (u, v) => via.talud(u, v);
      n.set(alto(x - 1, z) - alto(x + 1, z), 2, alto(x, z - 1) - alto(x, z + 1)).normalize();
      return { p: [x, alto(x, z) - (l === TALUD ? 0.5 : l < 5 ? 0.2 : 0), z], normal: n.toArray(), color: '#79b03e', clase: 0, uv: [x / 5, z / 5] };
    }));
    yield poner(filas, material);
  }
}
