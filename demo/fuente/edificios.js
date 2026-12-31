// Los edificios: casas de pueblo de planta baja, de piedra con corredor, casonas con galería, de colores, chalés, bloques de pisos, hórreos, cuadras y naves.
// Cada uno sale de sus medidas y de su número: nunca hay dos iguales. Van en dos mallas: lo gordo, que se ve de lejos, y lo menudo, solo de cerca.
import * as T from '../../js/terceros/three.module.min.js';
import { en } from '../../js/dibujo/piezas.js';
import { asiento } from '../../js/mundo/casas.js';
import { suerte } from './azar.js';
import { CHAPA, CRISTAL, LADRILLO, LISO, MADERA, PARED, PIEDRA, ROTULO, TEJA, VIDRIERA } from './mallas.js';

const limitar = (x, a, b) => Math.min(b, Math.max(a, x));
/** Los colores de las fachadas, por clase de casa. */
const COLOR = {
  baja: ['#f4efe3', '#efe6d0', '#f6f3ec', '#e9d8b4', '#f1e4cf', '#dfe5e2'],
  pueblo: ['#d9a441', '#b5533c', '#7ea3b8', '#e8c9a0', '#8fa98a', '#c97b63', '#f2ead8', '#d8b7a0', '#6f8fae', '#e3c25f', '#a8483f'],
  casona: ['#f3ecdc', '#ecd9b0', '#e6c7a4', '#f6f2e8', '#cfd9d6'],
  chale: ['#f5f2ea', '#ece4d4', '#dcd3c3', '#f0e2c8', '#cfc6b6'],
  bloque: ['#e6d9c0', '#d8c7a8', '#efe9dc', '#cfd3d1', '#dcb894', '#c9b8a2'],
  ladrillo: ['#8d4a35', '#a3573c', '#7a4433', '#b0704a'],
  nave: ['#a9b3b5', '#7f9a8c', '#b9b4a6', '#8aa0b0', '#c4c0b2'],
  tejas: ['#c0573a', '#a94b32', '#b86a48', '#8f4a38', '#c9704a'],
  madera: ['#6d4a30', '#59402c', '#7b5a3c', '#4c3a2b'],
  carpinteria: ['#f3f1ea', '#2f4a3c', '#3c5a78', '#6b3a2a', '#5a4632', '#7c2f2a', '#e9e5da', '#355f56'],
  toldo: ['#a5312c', '#2f5e47', '#2b4d78', '#c98a2b'],
};
/** Los rótulos de los bajos. Inventados y genéricos: ningún negocio de verdad. */
export const ROTULOS = ['PANADERÍA', 'SIDRERÍA', 'ULTRAMARINOS', 'BICICLETAS', 'FARMACIA', 'CAFÉ'];

const tono = new T.Color();
const CARAS = [[0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0]];

/** Una caja puesta con su matriz, sin pasar por las formas de three.js: hacen falta miles. */
export function caja(m, M, x, y, z, w, h, l, color, clase = LISO, hueco = 0.85) {
  const e = M.elements;
  tono.set(color);
  for (const [a, b, c] of CARAS) {
    const n = [e[0] * a + e[4] * b + e[8] * c, e[1] * a + e[5] * b + e[9] * c, e[2] * a + e[6] * b + e[10] * c];
    const [u, v] = [[b || c ? 1 : 0, 0, a ? 1 : 0], [0, b ? 0 : 1, b ? 1 : 0]];
    const desde = m.puntos;
    for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const [px, py, pz] = [x + ((a + u[0] * i + v[0] * j) * w) / 2, y + ((b + u[1] * i + v[1] * j) * h) / 2, z + ((c + u[2] * i + v[2] * j) * l) / 2];
      m.punto([e[0] * px + e[4] * py + e[8] * pz + e[12], e[1] * px + e[5] * py + e[9] * pz + e[13], e[2] * px + e[6] * py + e[10] * pz + e[14]], n, tono, clase, hueco);
    }
    // El orden de los puntos, para que la cara mire hacia fuera
    const derecho = c > 0 || a < 0 || b < 0;
    m.i.push(...(derecho ? [desde, desde + 1, desde + 2, desde, desde + 2, desde + 3] : [desde, desde + 2, desde + 1, desde, desde + 3, desde + 2]));
  }
}

const [va, vb, vn] = [new T.Vector3(), new T.Vector3(), new T.Vector3()];
/** Un polígono plano, mirando hacia donde se le diga. */
export function plano(m, M, puntos, mira, color, clase, hueco = 0.85) {
  const q = puntos.map((p) => new T.Vector3(...p).applyMatrix4(M));
  vn.crossVectors(va.subVectors(q[1], q[0]), vb.subVectors(q[2], q[0])).normalize();
  const hacia = new T.Vector3(...mira).transformDirection(M);
  if (vn.dot(hacia) < 0) { q.reverse(); vn.negate(); }
  tono.set(color);
  const desde = m.puntos;
  for (const p of q) m.punto(p.toArray(), vn.toArray(), tono, clase, hueco);
  for (let k = 1; k < q.length - 1; k += 1) m.i.push(desde, desde + k, desde + k + 1);
}

/** Un faldón del tejado: por arriba teja, por abajo madera, y su canto. */
export function faldon(m, M, puntos, color, clase = TEJA, grueso = 0.16) {
  plano(m, M, puntos, [0, 1, 0], color, clase, 1);
  const abajo = puntos.map(([x, y, z]) => [x, y - grueso, z]);
  plano(m, M, abajo, [0, -1, 0], clase === TEJA ? '#6b4a33' : '#8c9092', clase === TEJA ? MADERA : CHAPA, 0.45);
  const centro = puntos.reduce((s, p) => s.map((v, i) => v + p[i] / puntos.length), [0, 0, 0]);
  puntos.forEach((p, k) => {
    const s = (k + 1) % puntos.length;
    plano(m, M, [p, puntos[s], abajo[s], abajo[k]], [(p[0] + puntos[s][0]) / 2 - centro[0], 0, (p[2] + puntos[s][2]) / 2 - centro[2]], color, clase === TEJA ? LISO : clase, 0.8);
  });
}

/** Una casa en obras: sabe dónde está cada fachada y va metiendo piezas en las dos mallas. */
class Obra {
  constructor(m, d, casa, via, i) {
    Object.assign(this, { m, d, casa, i, via });
    const { x, z, giro, largo, ancho } = casa;
    Object.assign(this, (via.asentar?.bind(via) ?? asiento)(casa, via), { l: largo / 2, a: ancho / 2 });
    this.base = en(x, this.suelo, z, { gy: giro });
    [this.desdeM, this.desdeD] = [m.puntos, d.puntos];
    this.viejo = this.suerte(90);
    // La fachada buena mira a la carretera o a la calle que tenga más cerca
    const cuesta = [via.libre(x + 4, z, 80) - via.libre(x - 4, z, 80), via.libre(x, z + 4, 80) - via.libre(x, z - 4, 80)];
    const [ax, az] = [Math.cos(giro), -Math.sin(giro)];
    const [lx, lz] = [Math.sin(giro), Math.cos(giro)];
    const [hx, hz] = [-(cuesta[0] * ax + cuesta[1] * az), -(cuesta[0] * lx + cuesta[1] * lz)];
    this.frente = casa.frente ?? (Math.abs(hx) * 1.3 > Math.abs(hz) ? (hx > 0 ? 2 : 3) : hz > 0 ? 0 : 1);
    this.caras = [[0, ancho, this.l], [Math.PI, ancho, this.l], [Math.PI / 2, largo, this.a], [-Math.PI / 2, largo, this.a]].map(([g, ancha, fuera]) => ({ ancha, M: this.base.clone().multiply(en(0, 0, 0, { gy: g })).multiply(en(0, 0, fuera)) }));
  }

  suerte(k) { return suerte(this.i + 0.5, k + 11); }
  una(lista, k) { return lista[Math.floor(this.suerte(k) * lista.length * 0.9999)]; }

  /** El cuerpo: pared partida en dos alturas, que pegada al suelo ve menos cielo, y su zócalo. */
  cuerpo(alto, color, clase = PARED, zocalo = null) {
    const { m, base, a, l, fondo } = this;
    const abajo = Math.min(1.2, alto * 0.4);
    caja(m, base, 0, (abajo - fondo) / 2, 0, a * 2, abajo + fondo, l * 2, color, clase, 0.62);
    caja(m, base, 0, (alto + abajo) / 2, 0, a * 2, alto - abajo, l * 2, color, clase, 0.85);
    if (zocalo) caja(m, base, 0, (0.85 - fondo) / 2, 0, a * 2 + 0.1, 0.85 + fondo, l * 2 + 0.1, zocalo[0], zocalo[1], 0.55);
  }

  /** Esquinas de sillares o de otro color. */
  esquinas(alto, color, clase) {
    const { d, base, a, l, suelo } = this;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      if (clase !== PIEDRA) { caja(d, base, sx * (a - 0.13), alto / 2, sz * (l - 0.13), 0.36, alto, 0.36, color, clase); continue; }
      for (let y = 0.2, k = 0; y < alto - 0.1; y += 0.4, k += 1) caja(d, base, sx * (a - (k % 2 ? 0.2 : 0.32)), y, sz * (l - (k % 2 ? 0.32 : 0.2)), k % 2 ? 0.46 : 0.7, 0.37, k % 2 ? 0.7 : 0.46, color, clase);
    }
    return suelo;
  }

  /** A dos aguas, con la cumbre a lo largo. vuelos: lo que sale el alero por cada lado de la x. */
  dosAguas(alto, { color, clase = TEJA, pared, paredClase = PARED, pende = 0.42, vuelo = 0.55, vuelos = [vuelo, vuelo], testero = 0.4 }) {
    const { m, d, base, a, l } = this;
    const cumbre = a * pende;
    for (const s of [-1, 1]) {
      plano(m, base, [[-a, alto, s * l], [a, alto, s * l], [0, alto + cumbre, s * l]], [0, 0, s], pared, paredClase, 0.75);
      const v = vuelos[s > 0 ? 1 : 0];
      const [x0, y0] = [s * (a + v), alto - v * pende + 0.1];
      faldon(m, base, [[x0, y0, -l - testero], [x0, y0, l + testero], [0, alto + cumbre + 0.1, l + testero], [0, alto + cumbre + 0.1, -l - testero]], color, clase);
      if (clase !== TEJA) continue;
      // El canalón, con su bajante, y los canes que sujetan el alero
      caja(d, base, x0 + s * 0.05, y0 - 0.1, 0, 0.12, 0.1, (l + testero) * 2, '#8a8d8f', LISO, 0.8);
      caja(d, base, s * (a + 0.06), alto / 2, l - 0.25, 0.08, alto, 0.08, '#8a8d8f', LISO, 0.8);
      for (let z = -l + 0.2; z < l; z += 0.62) caja(d, base, s * (a + v / 2), alto - (v / 2) * pende - 0.13, z, v, 0.1, 0.09, '#5a3f2b', MADERA, 0.4);
    }
    if (clase === TEJA) for (let z = -l - testero + 0.2; z < l + testero; z += 0.4) caja(d, base, 0, alto + cumbre + 0.13, z, 0.24, 0.12, 0.37, color, LISO, 1);
    return alto + cumbre;
  }

  /** A cuatro aguas. */
  cuatroAguas(alto, { color, clase = TEJA, pende = 0.42, vuelo = 0.6 }) {
    const { m, d, base, a, l } = this;
    const [x, z] = [a + vuelo, l + vuelo];
    const menor = Math.min(x, z);
    const [y0, y1] = [alto - 0.02, alto + menor * pende];
    const [cx, cz] = [x - menor, z - menor];
    const p = { a: [-x, y0, -z], b: [x, y0, -z], c: [x, y0, z], d: [-x, y0, z] };
    const [q, r] = cz >= cx ? [[0, y1, -cz], [0, y1, cz]] : [[-cx, y1, 0], [cx, y1, 0]];
    if (cz >= cx) { faldon(m, base, [p.b, p.c, r, q], color, clase); faldon(m, base, [p.d, p.a, q, r], color, clase); faldon(m, base, [p.a, p.b, q], color, clase); faldon(m, base, [p.c, p.d, r], color, clase); }
    else { faldon(m, base, [p.a, p.b, r, q], color, clase); faldon(m, base, [p.c, p.d, q, r], color, clase); faldon(m, base, [p.d, p.a, q], color, clase); faldon(m, base, [p.b, p.c, r], color, clase); }
    for (const s of [-1, 1]) { caja(d, base, s * (x + 0.05), y0 - 0.06, 0, 0.12, 0.1, z * 2, '#8a8d8f'); caja(d, base, 0, y0 - 0.06, s * (z + 0.05), x * 2, 0.1, 0.12, '#8a8d8f'); }
    return y1;
  }

  chimenea(x, z, hasta, color, clase) {
    const { m, d, base } = this;
    caja(m, base, x, hasta - 0.3, z, 0.62, 1.9, 0.5, color, clase, 0.9);
    caja(d, base, x, hasta + 0.70, z, 0.8, 0.1, 0.68, '#9a938a', PIEDRA, 1);
    for (const s of [-1, 1]) caja(d, base, x + s * 0.15, hasta + 0.88, z, 0.17, 0.3, 0.17, '#b3603f', LISO, 1);
  }

  antena(x, z, y) {
    const { d, base } = this;
    caja(d, base, x, y + 0.9, z, 0.04, 2.2, 0.04, '#9a9d9f');
    for (let k = 0; k < 6; k += 1) caja(d, base, x + 0.12 + k * 0.13, y + 1.85, z, 0.02, 0.02, 0.7 - k * 0.07, '#b2b5b7');
    caja(d, base, x + 0.45, y + 1.85, z, 0.95, 0.025, 0.025, '#b2b5b7');
  }

  /** Una ventana. modo: 'contras', 'persiana' o 'limpia'. cerco: [color, clase] del recercado, o null. */
  ventana(M, u, v, w, h, k, { modo = 'limpia', marco = '#f3f1ea', cerco = null, contra = marco, flores = false } = {}) {
    const { m, d } = this;
    const r = this.suerte(200 + k);
    const luz = this.suerte(500 + k) < 0.38;
    const dentro = luz ? '#c9a26a' : r < 0.45 ? '#8f8c84' : '#23282d';
    plano(m, M, [[u - w / 2, v - h / 2, 0.03], [u + w / 2, v - h / 2, 0.03], [u + w / 2, v + h / 2, 0.03], [u - w / 2, v + h / 2, 0.03]], [0, 0, 1], dentro, luz ? VIDRIERA : CRISTAL, 0.7);
    for (const s of [-1, 1]) {
      caja(d, M, u + s * (w / 2 - 0.035), v, 0.05, 0.07, h, 0.05, marco);
      caja(d, M, u, v + s * (h / 2 - 0.035), 0.05, w, 0.07, 0.05, marco);
      if (cerco) caja(d, M, u + s * (w / 2 + 0.08), v, 0.05, 0.17, h + 0.32, 0.13, ...cerco);
    }
    if (w > 0.8) caja(d, M, u, v, 0.055, 0.06, h, 0.05, marco);
    if (h > 1.3 && modo !== 'persiana') caja(d, M, u, v + h * 0.18, 0.055, w, 0.045, 0.045, marco);
    if (cerco) caja(d, M, u, v + h / 2 + 0.09, 0.055, w + 0.34, 0.18, 0.14, ...cerco);
    caja(d, M, u, v - h / 2 - 0.05, 0.09, w + 0.36, 0.08, 0.24, ...(cerco ?? ['#bdb6a8', PIEDRA]));
    if (modo === 'contras') for (const s of [-1, 1]) {
      const x = u + s * (w / 2 + w / 4 + (cerco ? 0.17 : 0.02));
      caja(d, M, x, v, 0.06, w / 2, h, 0.045, contra, MADERA);
      for (const y of [-0.32, 0.32]) caja(d, M, x, v + y * h, 0.09, w / 2 - 0.06, 0.07, 0.02, contra, MADERA);
    }
    if (modo === 'persiana') {
      const baja = this.suerte(800 + k) ** 1.6 * 0.85;
      if (baja > 0.1) for (let y = 0; y < baja * h; y += 0.055) caja(d, M, u, v + h / 2 - y - 0.02, 0.065, w - 0.1, 0.045, 0.03, '#d8d3c6');
    }
    if (flores) this.jardinera(M, u, v - h / 2 + 0.06, 0.2, w * 0.9);
  }

  jardinera(M, u, v, z, w) {
    const { d } = this;
    caja(d, M, u, v, z, w, 0.16, 0.18, '#8c4f35');
    for (let k = 0; k < w / 0.13; k += 1) {
      const [a, b] = [this.suerte(900 + k), this.suerte(950 + k)];
      caja(d, M.clone().multiply(en(u - w / 2 + 0.08 + k * 0.13, v + 0.16 + a * 0.07, z + (b - 0.5) * 0.1, { gy: a * 3, gx: b * 2 })), 0, 0, 0, 0.12, 0.12, 0.12, k % 3 === 1 ? '#c4283a' : a < 0.25 ? '#e0566a' : '#3f6b2c', LISO, 0.9);
    }
  }

  puerta(M, u, w, h, color, cerco, { cristal = false, alero = false } = {}) {
    const { m, d } = this;
    caja(m, M, u, h / 2, 0.02, w, h, 0.06, color, MADERA, 0.6);
    for (const s of [-1, 1]) caja(d, M, u + s * (w / 2 + 0.09), h / 2, 0.05, 0.19, h + 0.05, 0.14, ...cerco);
    caja(d, M, u, h + 0.11, 0.055, w + 0.4, 0.22, 0.15, ...cerco);
    caja(d, M, u, 0.0, 0.3, w + 0.5, 0.2, 0.62, '#a49c8f', PIEDRA, 0.6);
    for (const y of [0.28, 0.72]) for (const s of w > 1.5 ? [-0.25, 0.25] : [0]) caja(d, M, u + s * w, h * y, 0.065, w * (w > 1.5 ? 0.36 : 0.66), h * 0.32, 0.03, color, MADERA, 0.8);
    if (cristal) plano(m, M, [[u - w * 0.28, h * 0.6, 0.09], [u + w * 0.28, h * 0.6, 0.09], [u + w * 0.28, h * 0.9, 0.09], [u - w * 0.28, h * 0.9, 0.09]], [0, 0, 1], '#c9a26a', VIDRIERA);
    caja(d, M, u + w * 0.36, h * 0.47, 0.1, 0.04, 0.16, 0.05, '#c9a24a');
    if (alero) faldon(m, M, [[u - w / 2 - 0.45, h + 0.42, 0.95], [u + w / 2 + 0.45, h + 0.42, 0.95], [u + w / 2 + 0.45, h + 0.75, 0], [u - w / 2 - 0.45, h + 0.75, 0]], this.teja);
  }

  /** Barandilla de barrotes por delante y por los lados. */
  baranda(M, u, v, w, fondo, { color = '#23272b', clase = LISO, cada = 0.13, grueso = 0.022, alto = 1 }) {
    const { d } = this;
    for (const y of [0.08, alto]) {
      caja(d, M, u, v + y, fondo, w, clase === MADERA ? 0.09 : 0.045, 0.06, color, clase);
      for (const s of [-1, 1]) caja(d, M, u + (s * w) / 2, v + y, fondo / 2, 0.05, clase === MADERA ? 0.09 : 0.045, fondo, color, clase);
    }
    const n = Math.max(2, Math.round(w / cada));
    for (let k = 0; k <= n; k += 1) caja(d, M, u - w / 2 + (k * w) / n, v + alto / 2, fondo, grueso, alto - 0.08, grueso, color, clase);
    const nl = Math.max(1, Math.round(fondo / cada));
    for (const s of [-1, 1]) for (let k = 1; k < nl; k += 1) caja(d, M, u + (s * w) / 2, v + alto / 2, (k * fondo) / nl, grueso, alto - 0.08, grueso, color, clase);
  }

  /** El corredor de madera de las casas de aldea. */
  corredor(M, v, w, color) {
    const { m, d } = this;
    const fondo = 1.05;
    caja(m, M, 0, v - 0.08, fondo / 2, w, 0.16, fondo, color, MADERA, 0.6);
    for (let x = -w / 2 + 0.2; x < w / 2; x += 0.9) caja(d, M, x, v - 0.22, fondo / 2, 0.13, 0.15, fondo + 0.18, color, MADERA, 0.4);
    const n = Math.max(2, Math.round(w / 1.9));
    for (let k = 0; k <= n; k += 1) caja(m, M, -w / 2 + 0.07 + (k * (w - 0.14)) / n, v + 1.18, fondo - 0.07, 0.13, 2.36, 0.13, color, MADERA, 0.8);
    caja(m, M, 0, v + 2.4, fondo - 0.07, w, 0.16, 0.15, color, MADERA, 0.6);
    this.baranda(M, 0, v, w - 0.1, fondo - 0.06, { color, clase: MADERA, cada: 0.16, grueso: 0.05, alto: 0.95 });
  }

  /** La galería acristalada, de cuarterones. */
  galeria(M, u, v, w, h, color) {
    const { m, d } = this;
    const fondo = 0.95;
    caja(m, M, u, v - 0.1, fondo / 2, w + 0.1, 0.2, fondo + 0.1, color, LISO, 0.6);
    caja(m, M, u, v + 0.42, fondo / 2, w, 0.85, fondo, color, LISO, 0.8);
    caja(m, M, u, v + h - 0.12, fondo / 2, w + 0.16, 0.26, fondo + 0.14, color, LISO, 0.9);
    const [y0, y1] = [v + 0.84, v + h - 0.24];
    const luz = this.suerte(77) < 0.5;
    plano(m, M, [[u - w / 2, y0, fondo - 0.03], [u + w / 2, y0, fondo - 0.03], [u + w / 2, y1, fondo - 0.03], [u - w / 2, y1, fondo - 0.03]], [0, 0, 1], luz ? '#c9a878' : '#5b6266', luz ? VIDRIERA : CRISTAL);
    for (const s of [-1, 1]) plano(m, M, [[u + (s * w) / 2, y0, 0], [u + (s * w) / 2, y0, fondo - 0.03], [u + (s * w) / 2, y1, fondo - 0.03], [u + (s * w) / 2, y1, 0]], [s, 0, 0], '#5b6266', CRISTAL);
    const n = Math.max(3, Math.round(w / 0.62));
    for (let k = 0; k <= n; k += 1) caja(d, M, u - w / 2 + (k * w) / n, (y0 + y1) / 2, fondo, k % 3 ? 0.045 : 0.1, y1 - y0, 0.07, color);
    for (const t of [0.33, 0.66]) { caja(d, M, u, y0 + (y1 - y0) * t, fondo, w, 0.04, 0.05, color); for (const s of [-1, 1]) caja(d, M, u + (s * w) / 2, y0 + (y1 - y0) * t, fondo / 2, 0.05, 0.04, fondo, color); }
    for (let k = 0; k < n; k += 1) caja(d, M, u - w / 2 + ((k + 0.5) * w) / n, v + 0.42, fondo + 0.01, w / n - 0.14, 0.55, 0.03, color, LISO, 0.7);
  }

  /** Reparte ventanas por las cuatro fachadas. hueco(cara, planta, k, u): true si ahí va otra cosa. */
  ventanas(plantas, altoPlanta, { w = 1, h = 1.35, cada = 2.7, pie = 0, op = {}, lisas = [], hueco = () => false }) {
    this.caras.forEach(({ ancha, M }, c) => {
      if (lisas.includes(c)) return;
      const n = Math.min(12, Math.floor((ancha - 0.9) / cada));
      for (let p = 0; p < plantas; p += 1) for (let k = 0; k < n; k += 1) {
        const u = (k - (n - 1) / 2) * Math.min(cada * 1.25, ancha / n);
        // Por detrás y a los lados, alguna de menos
        if (hueco(c, p, k, u) || (c !== this.frente && this.suerte(300 + c * 40 + p * 9 + k) < 0.3)) continue;
        this.ventana(M, u, pie + p * altoPlanta + 1.55, w, h, c * 100 + p * 20 + k, { ...op, flores: c === this.frente && p > 0 && this.suerte(700 + k + p * 9) < 0.3 });
      }
    });
  }

  /** Al acabar se apunta en cada punto lo que hay hasta el suelo y lo vieja que es la casa: con eso se ponen humedades y musgo. */
  cerrar() {
    for (const [m, desde] of [[this.m, this.desdeM], [this.d, this.desdeD]]) for (let k = desde; k < m.puntos; k += 1) m.uv.push(m.p[k * 3 + 1] - this.suelo, this.viejo);
  }
}

const VACIO = { rotulos: [], tendales: [] };
export const TIPOS = {
  /** De pueblo, de planta baja. */
  baja(o) {
    const alto = limitar(o.casa.alto, 2.7, 3.4);
    const [color, marco] = [o.una(COLOR.baja, 1), o.una(COLOR.carpinteria, 2)];
    const piedra = o.suerte(3) < 0.35;
    o.cuerpo(alto, piedra ? '#d9d2c4' : color, piedra ? PIEDRA : PARED, piedra ? null : [o.una(['#8f8a80', '#5d7f93', '#a35a3c', '#b7ac97'], 4), o.suerte(5) < 0.5 ? PIEDRA : PARED]);
    const arriba = o.dosAguas(alto, { color: o.teja, pared: piedra ? '#d9d2c4' : color, paredClase: piedra ? PIEDRA : PARED, pende: 0.38 + 0.12 * o.suerte(6), vuelo: 0.45 });
    const cerco = piedra ? ['#cfc7b6', PIEDRA] : [o.suerte(7) < 0.5 ? '#c9c0ae' : o.una(['#5d7f93', '#a35a3c', '#7c8b6a', '#e9e4d8'], 8), o.suerte(7) < 0.5 ? PIEDRA : PARED];
    const { M, ancha } = o.caras[o.frente];
    const u = ancha > 7 ? 0 : -ancha / 4;
    o.puerta(M, u, 1.05, 2.1, marco, cerco, { cristal: true, alero: o.suerte(9) < 0.5 });
    o.ventanas(1, 3, { w: 0.95, h: 1.15, op: { marco, cerco, modo: o.suerte(10) < 0.55 ? 'contras' : 'limpia', contra: marco }, hueco: (c, p, k, x) => c === o.frente && Math.abs(x - u) < 1.5 });
    o.chimenea(o.a * 0.35, o.l * 0.5, arriba, piedra ? '#cfc7b6' : color, piedra ? PIEDRA : PARED);
    if (o.suerte(12) < 0.6) o.antena(-0.2, -o.l * 0.4, arriba);
    return { ...VACIO, tendales: [[(o.frente + 2) % 4]] };
  },
  /** De piedra, con su corredor de madera. */
  piedra(o) {
    const alto = limitar(o.casa.alto, 5.2, 6.2);
    const madera = o.una(COLOR.madera, 1);
    const abajo = o.suerte(2) < 0.5;
    o.cuerpo(alto, '#d6cfc0', PIEDRA);
    if (abajo) caja(o.m, o.base, 0, (2.75 + alto) / 2, 0, o.a * 2 + 0.06, alto - 2.75, o.l * 2 + 0.06, o.una(COLOR.casona, 3), PARED);
    o.esquinas(alto, '#ddd6c6', PIEDRA);
    const lado = o.frente;
    const vuelos = [0.55, 0.55];
    if (lado === 2) vuelos[1] = 1.3;
    if (lado === 3) vuelos[0] = 1.3;
    const arriba = o.dosAguas(alto, { color: o.teja, pared: '#d6cfc0', paredClase: PIEDRA, pende: 0.4, vuelos, testero: lado < 2 ? 1.3 : 0.5 });
    const { M, ancha } = o.caras[lado];
    o.corredor(M, 2.75, ancha * (0.7 + 0.28 * o.suerte(4)), madera);
    const cerco = ['#cdc5b4', PIEDRA];
    o.puerta(M, -ancha * 0.18, 1.3, 2.15, madera, cerco);
    o.ventanas(2, 2.75, { w: 0.9, h: 1.25, op: { marco: madera, cerco, modo: 'limpia' }, hueco: (c, p, k, x) => c === lado && p === 0 && Math.abs(x + ancha * 0.18) < 1.5 });
    o.chimenea(-o.a * 0.3, -o.l * 0.55, arriba, '#cdc5b4', PIEDRA);
    return VACIO;
  },
  /** Casona con galería. */
  casona(o) {
    const alto = limitar(o.casa.alto, 5.8, 7);
    const [color, marco] = [o.una(COLOR.casona, 1), '#f5f3ec'];
    o.cuerpo(alto, color, PARED, ['#b9b1a1', PIEDRA]);
    o.esquinas(alto, '#cfc7b6', PIEDRA);
    const arriba = o.cuatroAguas(alto, { color: o.teja, vuelo: 0.75 });
    const { M, ancha } = o.caras[o.frente];
    const w = Math.min(ancha - 1.2, 4.4 + 3 * o.suerte(2));
    o.galeria(M, 0, 2.95, w, 2.75, marco);
    const cerco = ['#d3cbbb', PIEDRA];
    o.puerta(M, 0, 1.5, 2.3, o.una(COLOR.madera, 3), cerco, { cristal: true });
    o.ventanas(2, 2.95, { w: 1, h: 1.6, op: { marco, cerco, modo: 'contras', contra: o.una(COLOR.carpinteria, 4) }, hueco: (c, p, k, x) => c === o.frente && (p === 1 ? Math.abs(x) < w / 2 + 0.9 : Math.abs(x) < 1.7) });
    caja(o.d, o.base, 0, 2.95, 0, o.a * 2 + 0.12, 0.16, o.l * 2 + 0.12, '#cfc7b6', PIEDRA);
    for (const s of [-1, 1]) o.chimenea(s * o.a * 0.35, 0, arriba, color, PARED);
    return VACIO;
  },
  /** Casa de pueblo de colores, estrecha y alta. */
  pueblo(o) {
    const plantas = limitar(Math.round(o.casa.alto / 2.9), 2, 3);
    const alto = plantas * 2.9 + 0.3;
    const color = o.una(COLOR.pueblo, 1);
    const claro = '#f1ece0';
    const marco = o.suerte(2) < 0.6 ? '#f5f3ec' : o.una(COLOR.carpinteria, 3);
    o.cuerpo(alto, color, PARED, [o.suerte(4) < 0.5 ? '#b5ad9e' : claro, PIEDRA]);
    if (!o.casa.pegada) o.esquinas(alto, claro, PARED);
    const arriba = o.dosAguas(alto, { color: o.teja, pared: color, vuelo: 0.5, testero: o.casa.pegada ? 0.05 : 0.35 });
    const { M, ancha } = o.caras[o.frente];
    const cerco = [claro, PARED];
    const u = o.suerte(5) < 0.5 ? -ancha * 0.27 : ancha * 0.27;
    o.puerta(M, u, 1.1, 2.25, o.una(COLOR.madera, 6), cerco, { cristal: true });
    const balcones = o.suerte(7);
    for (let p = 1; p < plantas; p += 1) {
      caja(o.d, o.base, 0, p * 2.9, 0, o.a * 2 + 0.1, 0.13, o.l * 2 + 0.1, claro, PARED);
      if (balcones < 0.25 && p === 1) o.galeria(M, 0, 2.9, ancha * 0.72, 2.7, marco);
      else if (balcones < 0.8) { const w = ancha * (0.45 + 0.4 * o.suerte(8 + p)); caja(o.m, M, 0, p * 2.9 + 0.02, 0.42, w, 0.12, 0.84, '#cfc8ba', PIEDRA, 0.6); o.baranda(M, 0, p * 2.9 + 0.08, w - 0.06, 0.8, {}); if (o.suerte(20 + p) < 0.6) o.jardinera(M, -w * 0.25, p * 2.9 + 0.98, 0.93, w * 0.35); }
    }
    o.ventanas(plantas, 2.9, { w: 1, h: 1.7, cada: 2.4, op: { marco, cerco, modo: o.suerte(9) < 0.4 ? 'contras' : 'persiana', contra: marco }, lisas: o.casa.pegada ? [o.casa.primera ? -1 : 1, o.casa.ultima ? -1 : 0] : [], hueco: (c, p, k, x) => c === o.frente && ((p === 0 && Math.abs(x - u) < 1.3) || (p === 1 && balcones < 0.25)) });
    o.chimenea(o.a * 0.4, o.l * 0.3, arriba, color, PARED);
    if (o.suerte(12) < 0.6) o.antena(0, -o.l * 0.3, arriba);
    return VACIO;
  },
  /** Chalé de ahora. */
  chale(o) {
    const alto = limitar(o.casa.alto, 5.4, 6.2);
    const [color, marco] = [o.una(COLOR.chale, 1), o.una(['#3a3d40', '#f5f3ec', '#6b4a33'], 2)];
    o.cuerpo(alto, color, PARED);
    caja(o.m, o.base, 0, (2.8 - o.fondo) / 2, 0, o.a * 2 + 0.12, 2.8 + o.fondo, o.l * 2 + 0.12, '#cfc6b4', o.suerte(3) < 0.55 ? PIEDRA : LADRILLO, 0.75);
    const arriba = o.cuatroAguas(alto, { color: o.teja, pende: 0.36, vuelo: 0.7 });
    const { M, ancha } = o.caras[o.frente];
    const g = Math.min(2.7, ancha * 0.36);
    const ug = -ancha / 2 + g / 2 + 0.7;
    // El garaje, de lamas
    for (let y = 0.18; y < 2.2; y += 0.27) caja(o.m, M, ug, y, 0.08, g, 0.25, 0.05, o.una(['#d9d6cd', '#6b4a33', '#5f6569'], 4), CHAPA, 0.6);
    const up = ug + g / 2 + 1.3;
    o.puerta(M, up, 1.05, 2.15, '#5b3a28', ['#e4ded0', PARED], { alero: true });
    const w = ancha * 0.5;
    caja(o.m, M, ancha * 0.18, 2.86, 0.65, w, 0.16, 1.3, '#d8d1c2', PARED, 0.6);
    o.baranda(M, ancha * 0.18, 2.92, w - 0.08, 1.24, { color: '#4a4e52', cada: 0.16 });
    o.ventanas(2, 2.8, { w: 1.35, h: 1.25, cada: 3, op: { marco, modo: 'persiana' }, hueco: (c, p, k, x) => c === o.frente && p === 0 && x < up + 1.4 });
    o.chimenea(o.a * 0.4, -o.l * 0.3, arriba, '#a3573c', LADRILLO);
    if (o.suerte(9) < 0.5) for (let k = 0; k < 3; k += 1) caja(o.d, o.base.clone().multiply(en(o.a * 0.55, alto + (o.a + 0.7) * 0.36 - o.a * 0.55 * 0.36 + 0.12, (k - 1) * 1.1, { gz: -0.346 })), 0, 0, 0, 1.6, 0.05, 1, '#141c2b', CRISTAL);
    return { ...VACIO, tendales: [[(o.frente + 1) % 4]] };
  },
  /** Bloque de pisos con bajos comerciales. */
  bloque(o) {
    const plantas = limitar(Math.round(o.casa.alto / 3), 3, 6);
    const [bajo, alta] = [3.5, 2.85];
    const alto = bajo + (plantas - 1) * alta + 0.35;
    const ladrillo = o.suerte(1) < 0.45;
    const [color, franja] = [o.una(ladrillo ? COLOR.ladrillo : COLOR.bloque, 2), o.una(['#f0ebdf', '#d5ccba', '#b9a98f'], 3)];
    o.cuerpo(alto, color, ladrillo ? LADRILLO : PARED);
    caja(o.m, o.base, 0, (bajo - o.fondo) / 2, 0, o.a * 2 + 0.1, bajo + o.fondo, o.l * 2 + 0.1, '#c8c0b2', PIEDRA, 0.65);
    for (let p = 1; p < plantas; p += 1) caja(o.d, o.base, 0, bajo + (p - 1) * alta + 0.02, 0, o.a * 2 + 0.12, 0.2, o.l * 2 + 0.12, franja, PARED);
    let arriba = alto;
    if (o.suerte(4) < 0.65) arriba = o.cuatroAguas(alto, { color: o.teja, pende: 0.34, vuelo: 0.6 });
    else {
      // Azotea con su pretil y el casetón del ascensor
      for (const s of [-1, 1]) { caja(o.m, o.base, s * (o.a - 0.1), alto + 0.45, 0, 0.2, 0.9, o.l * 2, franja, PARED); caja(o.m, o.base, 0, alto + 0.45, s * (o.l - 0.1), o.a * 2, 0.9, 0.2, franja, PARED); }
      caja(o.m, o.base, 0, alto + 1.2, 0, 2.6, 2.4, 3.2, color, ladrillo ? LADRILLO : PARED);
      arriba += 1.8;
    }
    const salida = { rotulos: [], tendales: [] };
    const { M, ancha } = o.caras[o.frente];
    const n = Math.max(2, Math.round(ancha / 4.2));
    const paso = (ancha - 0.6) / n;
    const portal = Math.floor(o.suerte(5) * n);
    for (let k = 0; k < n; k += 1) {
      const u = (k - (n - 1) / 2) * paso;
      if (k === portal) { o.puerta(M, u, 1.5, 2.5, '#3c3f42', ['#e4ded0', PIEDRA], { cristal: true }); continue; }
      const w = paso - 0.6;
      plano(o.m, M, [[u - w / 2, 0.45, 0.08], [u + w / 2, 0.45, 0.08], [u + w / 2, 2.6, 0.08], [u - w / 2, 2.6, 0.08]], [0, 0, 1], o.suerte(30 + k) < 0.75 ? '#d0a870' : '#2a2f33', o.suerte(30 + k) < 0.75 ? VIDRIERA : CRISTAL);
      for (const x of [-w / 2, -w / 6, w / 6, w / 2]) caja(o.d, M, u + x, 1.5, 0.1, 0.07, 2.2, 0.07, '#3a3d40');
      for (const y of [0.42, 2.62]) caja(o.d, M, u, y, 0.1, w + 0.08, 0.09, 0.09, '#3a3d40');
      caja(o.m, M, u, 3.02, 0.12, w + 0.1, 0.62, 0.1, '#23272b', LISO);
      salida.rotulos.push({ M, u, v: 3.02, z: 0.18, w: Math.min(w, 2.9), h: 0.56, cual: (Math.floor(o.suerte(40) * ROTULOS.length) + k) % ROTULOS.length });
      if (o.suerte(50 + k) < 0.6) {
        const c = o.una(COLOR.toldo, 60 + k);
        const [t, ne] = [w + 0.1, 8];
        for (let q = 0; q < ne; q += 1) faldon(o.m, M, [[u - t / 2 + (q * t) / ne, 2.22, 1.25], [u - t / 2 + ((q + 1) * t) / ne, 2.22, 1.25], [u - t / 2 + ((q + 1) * t) / ne, 2.68, 0.12], [u - t / 2 + (q * t) / ne, 2.68, 0.12]], q % 2 ? '#efe9dc' : c, LISO, 0.03);
      }
    }
    const marco = o.suerte(6) < 0.6 ? '#f3f1ea' : '#4c3a2d';
    for (let p = 1; p < plantas; p += 1) for (const s of n > 2 ? [-1, 0, 1] : [-0.6, 0.6]) {
      if (o.suerte(80 + p * 5 + s) < 0.25) continue;
      const [u, v, w] = [s * ancha * 0.31, bajo + (p - 1) * alta + 0.1, 2.5];
      caja(o.m, M, u, v, 0.55, w, 0.14, 1.1, franja, PARED, 0.6);
      if (o.suerte(7) < 0.5) o.baranda(M, u, v + 0.07, w - 0.06, 1.05, { color: '#33383c' });
      else { caja(o.m, M, u, v + 0.55, 1.05, w, 0.95, 0.09, franja, PARED); for (const q of [-1, 1]) caja(o.m, M, u + (q * w) / 2, v + 0.55, 0.55, 0.08, 0.95, 1.05, franja, PARED); }
      if (o.suerte(90 + p * 7 + s) < 0.35) o.jardinera(M, u, v + 1.12, 1.05, 1.2);
      if (o.suerte(120 + p * 7 + s) < 0.25) caja(o.d, M, u + 0.8, v + 0.4, 0.3, 0.75, 0.55, 0.3, '#e4e4e0');
    }
    o.ventanas(plantas - 1, alta, { w: 1.25, h: 1.3, cada: 2.6, pie: bajo, op: { marco, modo: 'persiana' } });
    if (o.suerte(8) < 0.8) o.antena(1, 1, arriba);
    return salida;
  },
  /** Hórreo: de madera, sobre pegollos de piedra. */
  horreo(o) {
    const { m, d, base } = o;
    const madera = o.una(COLOR.madera, 1);
    const [a, l] = [o.a - 0.7, o.l - 0.7];
    const y = 2.05;
    caja(m, base, 0, -o.fondo / 2 + 0.06, 0, o.a * 2, o.fondo, o.l * 2, '#b3ab9c', PIEDRA, 0.5);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const [x, z] = [sx * (a - 0.35), sz * (l - 0.35)];
      for (let k = 0; k < 5; k += 1) caja(m, base, x, 0.17 + k * 0.33, z, 0.58 - k * 0.055, 0.34, 0.58 - k * 0.055, '#cfc7b6', PIEDRA, 0.6);
      caja(m, base, x, y - 0.3, z, 1.05, 0.16, 1.05, '#c2baa9', PIEDRA, 0.6);
    }
    for (const s of [-1, 1]) { caja(m, base, s * (a - 0.35), y - 0.09, 0, 0.3, 0.28, l * 2 + 0.3, madera, MADERA, 0.5); caja(m, base, 0, y + 0.1, s * (l - 0.35), a * 2 + 0.3, 0.26, 0.3, madera, MADERA, 0.5); }
    caja(m, base, 0, y + 0.28, 0, a * 2 + 1.3, 0.12, l * 2 + 1.3, madera, MADERA, 0.5);
    caja(m, base, 0, y + 1.35, 0, a * 2 - 0.3, 2.1, l * 2 - 0.3, madera, MADERA, 0.6);
    const fuera = o.casa.alto;
    const [oa, ol] = [o.a, o.l];
    Object.assign(o, { a: a + 0.35, l: l + 0.35 });
    o.cuatroAguas(y + 2.4, { color: o.teja, pende: 0.5, vuelo: 0.75 });
    Object.assign(o, { a: oa, l: ol });
    o.caras.forEach(({ ancha, M }) => {
      const N = M.clone().multiply(en(0, 0, -0.65));
      o.baranda(N, 0, y + 0.34, ancha - 0.2, 0.5, { color: madera, clase: MADERA, cada: 0.17, grueso: 0.06, alto: 0.85 });
      for (const s of [-1, 1]) caja(d, N, s * (ancha / 2 - 0.14), y + 1.35, 0.5, 0.13, 2.1, 0.13, madera, MADERA);
    });
    const { M } = o.caras[o.frente];
    caja(d, M, 0, y + 1.2, -0.82, 0.95, 1.75, 0.06, '#3a2a1e', MADERA);
    for (let k = 0; k < 7; k += 1) caja(m, M, 1.1, 0.13 + k * 0.27, 1.1 - k * 0.26, 1.1, 0.27 + k * 0.02, 0.32, '#c2baa9', PIEDRA, 0.6);
    return { ...VACIO, alto: fuera };
  },
  /** Cuadra de piedra o de bloque, con portón. */
  cuadra(o) {
    const alto = limitar(o.casa.alto, 2.8, 3.6);
    const piedra = o.suerte(1) < 0.65;
    o.cuerpo(alto, piedra ? '#cbc4b5' : '#cfcac0', piedra ? PIEDRA : PARED);
    const chapa = o.suerte(2) < 0.35;
    o.dosAguas(alto, { color: chapa ? '#8d9294' : o.teja, clase: chapa ? CHAPA : TEJA, pared: piedra ? '#cbc4b5' : '#cfcac0', paredClase: piedra ? PIEDRA : PARED, pende: 0.34, vuelo: 0.35 });
    const { M, ancha } = o.caras[o.frente];
    const w = Math.min(2.4, ancha * 0.45);
    o.puerta(M, 0, w, 2.3, o.una(['#5a4632', '#2f4a3c', '#7c2f2a', '#6d4a30'], 3), ['#bdb5a4', PIEDRA]);
    o.ventanas(1, 3, { w: 0.6, h: 0.6, cada: 3.2, op: { marco: '#5a4632' }, hueco: (c, p, k, x) => c === o.frente && Math.abs(x) < w / 2 + 0.7 });
    return VACIO;
  },
  /** Nave de chapa. */
  nave(o) {
    const alto = limitar(o.casa.alto, 4.2, 7);
    const color = o.una(COLOR.nave, 1);
    o.cuerpo(alto, color, CHAPA, ['#b5b0a6', PARED]);
    o.dosAguas(alto, { color: '#9aa0a2', clase: CHAPA, pared: color, paredClase: CHAPA, pende: 0.2, vuelo: 0.25, testero: 0.2 });
    const { M, ancha } = o.caras[o.frente];
    const n = Math.max(1, Math.floor(ancha / 7));
    for (let k = 0; k < n; k += 1) {
      const u = (k - (n - 1) / 2) * 6.5;
      for (let y = 0.2; y < 3.6; y += 0.4) caja(o.m, M, u, y, 0.08, 3.8, 0.38, 0.06, o.una(['#5f7d6b', '#4f6b86', '#8b8f91', '#a4553c'], 2), CHAPA, 0.7);
      for (const s of [-1, 1]) caja(o.d, M, u + s * 2, 1.85, 0.1, 0.16, 3.7, 0.12, '#5b5f61');
    }
    o.caras.forEach(({ M: N, ancha: w }) => { for (let x = -w / 2 + 1.5; x < w / 2 - 1; x += 3.2) plano(o.m, N, [[x, alto - 1.15, 0.04], [x + 2.2, alto - 1.15, 0.04], [x + 2.2, alto - 0.35, 0.04], [x, alto - 0.35, 0.04]], [0, 0, 1], '#6d767a', CRISTAL); });
    return VACIO;
  },
};

/** Qué clase de casa sale con esas medidas. */
export function claseDe(casa) {
  if (casa.tipo) return casa.tipo;
  const { largo, ancho, alto, numero } = casa;
  const [r, area, proporcion] = [suerte(numero + 0.5, 5), largo * ancho, Math.max(largo, ancho) / Math.min(largo, ancho)];
  if (area > 330) return 'nave';
  if (area < 52 && proporcion < 1.35 && alto < 3.9 && Math.min(largo, ancho) > 4.4) return r < 0.4 ? 'horreo' : r < 0.75 ? 'cuadra' : 'baja';
  if (alto < 4.6) return area < 40 || proporcion > 2.3 ? (r < 0.8 ? 'cuadra' : 'baja') : r < 0.8 ? 'baja' : 'cuadra';
  if (Math.min(largo, ancho) < 5.6) return r < 0.6 ? 'pueblo' : 'piedra';
  return r < 0.28 ? 'piedra' : r < 0.52 ? 'casona' : r < 0.76 ? 'pueblo' : 'chale';
}

/**
 * Levanta una casa. m: lo que se ve siempre; d: lo menudo.
 * @returns { rotulos, tendales }: dónde van los letreros de los bajos y la ropa tendida
 */
export function levantar(m, d, casa, via) {
  const o = new Obra(m, d, casa, via, casa.numero);
  o.teja = casa.teja ?? o.una(COLOR.tejas, 70);
  const sale = TIPOS[claseDe(casa)](o);
  o.cerrar();
  return { ...sale, obra: { caras: o.caras, frente: o.frente, suelo: o.suelo } };
}

/** Una farola, para las calles con casas. */
export function farola(m, M) {
  const desde = m.puntos;
  caja(m, M, 0, 0.3, 0, 0.26, 0.9, 0.26, '#2c3236');
  caja(m, M, 0, 2.6, 0, 0.1, 4.2, 0.1, '#2c3236');
  caja(m, M, 0, 4.72, 0.35, 0.07, 0.07, 0.8, '#2c3236');
  caja(m, M, 0, 4.62, 0.75, 0.34, 0.14, 0.34, '#2c3236');
  caja(m, M, 0, 4.42, 0.75, 0.24, 0.26, 0.24, '#ffd59a', ROTULO, 1);
  for (let k = desde; k < m.puntos; k += 1) m.uv.push(3, 0.2);
}

/** Una losa de acera. */
export function acera(m, M, ancho, largo, fondo) {
  const desde = m.puntos;
  caja(m, M, 0, 0.08 - fondo / 2, 0, ancho, fondo, largo, '#8f8b82', PARED, 0.8);
  for (let k = desde; k < m.puntos; k += 1) m.uv.push(3, 0.15);
}

/**
 * Las casas de más: tres tramos de calle inventados, para que haya bloques y casas pegadas junto a la carretera.
 * @param casas las que ya hay; @returns las nuevas, con su tipo y su fachada
 */
export function calles(via, casas, tramos) {
  const nuevas = [];
  const toca = (x, z, r) => casas.lista.some((c) => Math.hypot(c.x - x, c.z - z) < r + Math.max(c.largo, c.ancho) / 2 + 0.5);
  const cabe = (s, lado, largo, ancho, retiro) => {
    const p = via.punto(s + largo / 2);
    const d = (retiro + ancho / 2) * lado;
    const [x, , z] = via.junto(s + largo / 2, d);
    for (const u of [-1, 0, 1]) for (const v of [-1, 1]) {
      const [a, b] = [x + (u * largo * Math.sin(p.rumbo) + v * ancho * Math.cos(p.rumbo)) / 2, z + (u * largo * Math.cos(p.rumbo) - v * ancho * Math.sin(p.rumbo)) / 2];
      if (via.libre(a, b, 40) < 7.8 || (via.lagoCerca(a, b)?.d ?? 99) < 9 || Math.abs(via.suelo(a, b) - p.y) > 3.2) return null;
    }
    return toca(x, z, Math.max(largo, ancho) / 2) ? null : { x, z, giro: p.rumbo, frente: lado > 0 ? 2 : 3, s: s + largo / 2, lado, retiro };
  };
  let numero = 9000;
  for (const [desde, hasta, pisos] of tramos) for (const lado of [-1, 1]) {
    for (let s = desde + (lado > 0 ? 0 : 7); s < hasta;) {
      numero += 1;
      const r = suerte(numero, 3);
      const [t, t2] = [suerte(numero, 4), suerte(numero, 6)];
      const plan = r < pisos ? { tipo: 'bloque', largo: 13 + 7 * t, ancho: 10.5 + 1.5 * t2, alto: 9 + 3 * Math.floor(t * 3) } : r < 0.62 ? { tipo: 'pueblo', largo: 6.4 + 1.6 * t, ancho: 8.5, alto: t2 < 0.5 ? 6 : 8.7, pegada: true, filas: 2 + Math.floor(t2 * 2.99) } : { tipo: ['baja', 'piedra', 'casona', 'chale'][Math.floor(t * 3.99)], largo: 9 + 3 * t2, ancho: 7.5 + 1.5 * t, alto: 6 };
      const retiro = plan.pegada || plan.tipo === 'bloque' ? 10.6 : 11.5 + 4 * t2;
      let puestas = 0;
      for (let k = 0; k < (plan.filas ?? 1); k += 1) {
        const sitio = cabe(s, lado, plan.largo, plan.ancho, retiro);
        if (!sitio) break;
        nuevas.push({ ...plan, ...sitio, numero: numero * 10 + k });
        s += plan.largo;
        puestas += 1;
      }
      // En una fila, solo las de las puntas tienen ventanas al costado
      if (plan.pegada && puestas) { nuevas.at(-puestas).primera = true; nuevas.at(-1).ultima = true; }
      s += puestas ? 3 + 7 * t2 : 4;
    }
    for (const c of nuevas) if (!casas.lista.includes(c)) casas.lista.push(c);
  }
  return nuevas;
}
