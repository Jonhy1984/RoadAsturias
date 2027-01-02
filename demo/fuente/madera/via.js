// La subida a La Madera con su relieve de verdad: el del IGN, a 5 metros, hasta el mismo borde del asfalto.
import * as T from '../../../js/terceros/three.module.min.js';
import { Carretera, CUADRO } from '../../../js/mundo/carretera.js';
import { asiento } from '../../../js/mundo/casas.js';
import { suerte } from '../azar.js';
import { enCeldas } from '../arboles.js';
import { llanosDe } from './sitios.js';

const limitar = (x, a, b) => Math.min(b, Math.max(a, x));
const suave = (a, b, x) => { const t = limitar((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const mezclar = (a, b, t) => a + (b - a) * t;
/** Metros a cada lado en los que el suelo es el talud, hecho aparte y más fino que el resto. */
export const TALUD = 30;
const [LLANO, MONTE] = [4.7, 8]; // donde acaba el arcén y donde el monte ya es como es

export class CarreteraReal extends Carretera {
  #esquinas = new Map();
  #calzadas;
  #tapado;
  #llanos = new Map();
  /** El arcén acaba antes: lo demás es talud. */
  cortesArcen = [[3.55, -0.01, '#b7ad95', 0], [4.0, -0.05, '#a9a583', 0], [4.7, -0.12, '#86ba45', 0.9], [5.4, -0.42, '#79b03e', 1]];

  /** La autovía: cada calzada, con sus puntos [x, altura, z] cada 10 metros desde la boca del túnel, y entre cuáles va en viaducto. */
  get calzadas() {
    return this.#calzadas ??= this.ficha.autoviaDebajo.map(({ p, puente }) => ({ puente, puntos: Array.from({ length: p.length / 3 }, (_, i) => [p[i * 3], p[i * 3 + 2], p[i * 3 + 1]]) }));
  }

  /** Hasta dónde puede subir el monte en cada esquina, para no asomar por el asfalto de la autovía. */
  get #topes() {
    if (this.#tapado) return this.#tapado;
    this.#tapado = new Map();
    for (const { puntos, puente } of this.calzadas) for (let i = 0; i < puntos.length; i += 1) for (const t of [0, 0.5]) {
      const [p, q] = [puntos[i], puntos[Math.min(i + 1, puntos.length - 1)]];
      const [x, y, z] = p.map((v, k) => mezclar(v, q[k], t));
      const [b, c] = [puntos[Math.max(0, i - 1)], puntos[Math.min(puntos.length - 1, i + 1)]];
      const baja = i >= puente[0] && i < puente[1] ? 2.6 : 0.6;
      for (let u = Math.ceil((x - 12) / CUADRO); u * CUADRO <= x + 12; u += 1) for (let v = Math.ceil((z - 12) / CUADRO); v * CUADRO <= z + 12; v += 1) {
        const [dx, dz] = [u * CUADRO - x, v * CUADRO - z];
        if (Math.hypot(dx, dz) > 12 || (i < 2 && dx * (c[0] - b[0]) + dz * (c[2] - b[2]) < 0)) continue;
        const clave = u * 100003 + v;
        this.#tapado.set(clave, Math.min(this.#tapado.get(clave) ?? Infinity, y - baja));
      }
    }
    return this.#tapado;
  }

  /** Los trozos de terreno que toca la autovía. */
  masFino(lado) {
    const claves = new Set();
    for (const { puntos } of this.calzadas) for (const [x, , z] of puntos) for (const [a, b] of [[40, 40], [-40, 40], [40, -40], [-40, -40]]) claves.add(`${Math.floor((x + a) / lado)},${Math.floor((z + b) / lado)}`);
    return [...claves];
  }

  /**
   * Cada casa, en su llano: el monte se corta por arriba y se rellena por abajo, como se hace de verdad, y así ninguna queda enterrada.
   * Las que están junto a la carretera, a la altura que tiene el monte por el lado de la carretera, que es por donde se entra.
   */
  allanar(casas) {
    const nuevos = new Map();
    for (const c of casas) {
      const [s, k, l, a] = [Math.sin(c.giro), Math.cos(c.giro), c.largo / 2, c.ancho / 2];
      const q = this.linea.mirar(c.x, c.z, 60, this.alturas);
      const borde = [];
      for (let u = -1; u <= 1; u += 0.5) for (const v of [-1, 1]) for (const [e, f] of [[u * l, v * a], [v * l, u * a]]) {
        const [x, z] = [c.x + e * s + f * k, c.z + e * k - f * s];
        borde.push([this.monte(x, z), this.linea.mirar(x, z, 60, this.alturas).d]);
      }
      const alturas = borde.map(([y]) => y);
      const media = (Math.min(...alturas) + Math.max(...alturas)) / 2;
      const cerca = borde.reduce((m, b) => (b[1] < m[1] ? b : m))[0];
      const y = mezclar(cerca, media, suave(14, 34, q.d));
      const llano = { x: c.x, z: c.z, s, k, l, a, y, margen: c.margen ?? (q.d + Math.max(l, a) < TALUD - 4 ? 2.4 : 8) };
      const lejos = Math.hypot(l, a) + 16;
      for (let i = Math.floor((c.x - lejos) / 32); i <= Math.floor((c.x + lejos) / 32); i += 1) for (let j = Math.floor((c.z - lejos) / 32); j <= Math.floor((c.z + lejos) / 32); j += 1) {
        const clave = i * 100003 + j;
        if (!nuevos.has(clave)) nuevos.set(clave, []);
        nuevos.get(clave).push(llano);
      }
    }
    this.#llanos = nuevos;
    this.#esquinas.clear();
  }

  /** El suelo de cada casa, nunca por debajo del terreno que la rodea; lo que falte por el lado de abajo lo pone el cimiento de piedra. */
  asentar(casa) {
    const { suelo, fondo } = asiento(casa, this);
    const [s, k, l, a] = [Math.sin(casa.giro), Math.cos(casa.giro), casa.largo / 2 + 0.3, casa.ancho / 2 + 0.3];
    let alto = -Infinity;
    for (let u = -1; u <= 1; u += 0.25) for (const v of [-1, 1]) for (const [e, f] of [[u * l, v * a], [v * l, u * a]]) alto = Math.max(alto, this.suelo(casa.x + e * s + f * k, casa.z + e * k - f * s));
    const sube = Math.max(0, alto - 0.3 - suelo);
    return { suelo: suelo + sube, fondo: fondo + sube };
  }

  monte(x, z) {
    const real = this.#natural(x, z);
    const llanos = this.#llanos.get(Math.floor(x / 32) * 100003 + Math.floor(z / 32));
    if (!llanos) return real;
    let [suma, peso, mayor] = [0, 0, 0];
    for (const e of llanos) {
      const [dx, dz] = [x - e.x, z - e.z];
      const fuera = Math.max(Math.abs(dx * e.s + dz * e.k) - e.l, Math.abs(dx * e.k - dz * e.s) - e.a) - e.margen;
      if (fuera > 7) continue;
      const w = 1 - suave(0, 7, fuera);
      const p = w * w * (fuera < 0 ? 20 : 1);
      suma += e.y * p; peso += p; mayor = Math.max(mayor, w);
    }
    return peso ? mezclar(real, suma / peso, mayor) : real;
  }

  #natural(x, z) {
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
      alto = Math.min(alto, this.#topes.get(clave) ?? Infinity);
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
  const [ficha, coches, bruto] = await Promise.all([pedir(archivo).then((r) => r.json()), pedir('coches.json').then((r) => r.json()), pedir('coches.bin').then((r) => r.arrayBuffer())]);
  const via = new CarreteraReal(ficha, await (await pedir(ficha.bruto)).arrayBuffer());
  return Object.assign(via, { coches: { coches, bruto, dibujo: `${carpeta}coches.jpg` } });
}

/** Los árboles que se ven en la foto aérea, cada uno en su sitio, con su tamaño y su tono. */
export function plantarReal(via) {
  const d = via.datos.arboles;
  const [ex, ez] = via.ficha.arbol ?? [20, 20]; // en cuántas partes va cada metro
  const [a0, a1, a2, clase] = [[], [], [], []];
  for (let k = 0; k < d.length; k += 8) {
    const [x, z, cual, tam, alto, r, g, b] = d.subarray(k, k + 8);
    const [px, pz] = [x / ex, z / ez];
    const y = via.distancia(px, pz, 212) < 212 ? via.suelo(px, pz) : Math.min(via.basto(px, pz), via.monte(px, pz));
    a0.push(px, y - 0.15, pz, suerte(k, 3, 7) * 6.28);
    a1.push(tam / 100, alto / 100, cual, 0);
    a2.push(r, g, b, 255);
    clase.push(cual);
  }
  return enCeldas(a0, a1, a2, clase);
}

/** A cada casa, la clase que le pega vista desde arriba, y su llano en la ladera. */
export function arreglarCasas(via, casas) {
  for (const c of casas.lista) Object.assign(c, via.ficha.edificios[c.numero]);
  // También los coches aparcados en cuesta: nadie deja el coche de medio lado en el talud
  const { cosas } = via.ficha;
  const coches = [...cosas.coches, ...cosas.camiones.map(([s, l, giro]) => [s, l, giro + Math.PI / 2, null, 1.5])].map(([s, l, giro, , talla = 1]) => { const [x, , z] = via.junto(s, l); return { x, z, giro: via.punto(s).rumbo + giro + Math.PI / 2, largo: 4.6 * talla, ancho: 2, margen: 2.2 }; });
  via.puestas = casas.lista;
  via.allanar([...casas.lista, ...llanosDe(via), ...coches.filter(({ x, z }) => !casas.tocan(x, z, 0.5))]);
}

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
