// Los edificios de Gijón: cada uno con su planta de verdad (Overture y OpenStreetMap) y una fachada de las que hay en el Muro.
import * as T from '../../../js/terceros/three.module.min.js';
import { en } from '../../../js/dibujo/piezas.js';
import { caja } from '../edificios.js';
import { suerte } from '../azar.js';
import { CHAPA, LISO, Malla, PARED, TEJA } from '../mallas.js';
import { ANCHO, ANTIGUA, BAJO, CORRIDA, GALERIA, MEDIANERA, NERVIOS, PAREJA, PERSIANA, PISO, PORTAL, SUELTA, TERRAZA, TIENDA, VIDRIO } from './pinturas.js';

const LADRILLO = ['#9a5638', '#a9633f', '#8a4a34', '#b5734a', '#7d4630'];
const CLAROS = ['#e6e1d4', '#d9d0bb', '#eeeae0', '#cfc6b4', '#dccfae', '#c9cac6'];
const VIVOS = ['#c98a4b', '#d8b25e', '#b65a3f', '#8fa98c', '#b3bcbd', '#dcae8e', '#e7d9b0', '#c77c5c'];
/** Las maneras de las torres del Muro: el color de la pared, el del antepecho y qué va en cada trozo. */
const MANERAS = [
  { pared: LADRILLO, peto: '#efece3', trozos: [PAREJA, CORRIDA, CORRIDA, PAREJA] },
  { pared: CLAROS, peto: '#4f7f5f', trozos: [CORRIDA, CORRIDA, SUELTA] },
  { pared: CLAROS, peto: '#f2f0ea', trozos: [NERVIOS, CORRIDA, NERVIOS] },
  { pared: LADRILLO, peto: '#e9e3d4', trozos: [TERRAZA, PAREJA, TERRAZA] },
  { pared: ['#b9c0c2', '#c7ccca'], peto: '#dfe3e3', trozos: [VIDRIO, VIDRIO, NERVIOS] },
  { pared: ['#b8683f', '#c0744a'], peto: '#f0ece2', trozos: [CORRIDA, PAREJA, CORRIDA, CORRIDA] },
  { pared: CLAROS, peto: '#a65438', trozos: [SUELTA, TERRAZA, TERRAZA, SUELTA] },
];
const ANTIGUAS = { pared: VIVOS, peto: '#ffffff', trozos: [ANTIGUA, GALERIA, ANTIGUA] };
const CORRIENTES = [
  { pared: [...LADRILLO, ...CLAROS], trozos: [SUELTA, TERRAZA, SUELTA] }, { pared: LADRILLO, trozos: [PAREJA, PAREJA, TERRAZA] },
  { pared: CLAROS, trozos: [SUELTA] }, { pared: [...VIVOS, ...CLAROS], trozos: [SUELTA, SUELTA, CORRIDA] },
];
const CASITA = { pared: [...CLAROS, ...VIVOS], trozos: [SUELTA, MEDIANERA] };

/** Lee los edificios: { puntos: [x, z]…, alto, s, primera, cerca, tejado }. */
export function leerEdificios(via) {
  const d = via.datos.edificios;
  const lista = [];
  for (let k = 0; k < d.length;) {
    const [n, h, s, fila, r, g, b] = d.subarray(k, k + 8);
    const puntos = Array.from({ length: n }, (_, i) => [d[k + 8 + i * 2] / 10, d[k + 9 + i * 2] / 10]);
    lista.push({ puntos, alto: h / 10, s, primera: fila === 1, cerca: fila >= 1, tejado: [r, g, b], numero: lista.length });
    k += 8 + n * 2;
  }
  return lista;
}

const centroDe = (p) => p.reduce(([a, b], [x, z]) => [a + x / p.length, b + z / p.length], [0, 0]);
const tinta = new T.Color();

/** Una pared: la planta baja aparte y, encima, los pisos, por trozos de fachada. */
function pared(m, a, b, y0, alto, manera, color, { cerca, semilla, tienda }) {
  const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
  const l = Math.hypot(dx, dz);
  if (l < 0.25) return [];
  const n = [dz / l, 0, -dx / l];
  const trozos = l < 2 ? 0 : Math.max(1, Math.round(l / ANCHO));
  const quad = (t0, t1, h0, h1, lamina, u0, u1, v0, v1) => {
    const d = m.puntos;
    for (const [t, h, u, v] of [[t0, h0, u0, v0], [t1, h0, u1, v0], [t0, h1, u0, v1], [t1, h1, u1, v1]]) m.punto([a[0] + dx * t, y0 + h, a[1] + dz * t], n, tinta.set(color), lamina, Math.min(1, 0.02 + h / 20), [u, v]);
    m.i.push(d, d + 1, d + 2, d + 1, d + 3, d + 2);
  };
  const pisos = Math.max(1, Math.round((alto - BAJO) / PISO));
  const puestos = [];
  if (!trozos) { quad(0, 1, -1, alto, MEDIANERA, 0, 0.4, 0, pisos + 1); return puestos; }
  if (!cerca) { quad(0, 1, -1, alto, manera.trozos[0] === MEDIANERA ? SUELTA : manera.trozos[semilla % manera.trozos.length], 0, trozos, 0, Math.max(1, Math.round(alto / PISO))); return puestos; }
  const bajo = alto < 5 ? alto : BAJO;
  // Abajo, tiendas seguidas, persianas echadas y un portal
  const portal = Math.floor(suerte(semilla, 3, 5) * trozos);
  const deAbajo = (i) => (i === portal ? PORTAL : !tienda ? (i % 2 ? PERSIANA : MEDIANERA) : suerte(semilla + i, 7, 2) < 0.24 ? PERSIANA : TIENDA);
  const correr = (de, hacer) => { for (let i = 0; i < trozos;) { let j = i + 1; while (j < trozos && de(j) === de(i)) j += 1; hacer(de(i), i, j); i = j; } };
  quad(0, 1, -1.5, 0, MEDIANERA, 0, 1, 0, 0.1);
  correr(deAbajo, (q, i, j) => quad(i / trozos, j / trozos, 0, bajo, q, i, j, 0, 1));
  if (alto < 5) return puestos;
  const arriba = (i) => manera.trozos[i % manera.trozos.length];
  correr(arriba, (q, i, j) => { quad(i / trozos, j / trozos, bajo, alto, q, i, j, 0, pisos); puestos.push({ q, t0: i / trozos, t1: j / trozos }); });
  return puestos.map((p) => ({ ...p, a, dx, dz, l, n, bajo, pisos, paso: (alto - bajo) / pisos }));
}

/** El tejado: plano con su peto, o a cuatro aguas en las casas bajas. */
function techo(m, e, y, color, detalle) {
  const { puntos: p } = e;
  const [cx, cz] = centroDe(p);
  tinta.setRGB(...color.map((v) => v / 255), T.SRGBColorSpace);
  const teja = e.alto < 14 && p.length <= 8 && color[0] > color[2] * 1.25;
  if (teja) {
    const sube = Math.min(3, Math.sqrt(Math.min(...p.map(([x, z]) => Math.hypot(x - cx, z - cz)))) * 0.9);
    for (let i = 0; i < p.length; i += 1) {
      const [a, b] = [p[i], p[(i + 1) % p.length]];
      const fuera = ([x, z], k, h) => [cx + (x - cx) * k, y + h, cz + (z - cz) * k];
      const q = [fuera(a, 1.06, -0.1), fuera(b, 1.06, -0.1), fuera(a, 0.3, sube), fuera(b, 0.3, sube)];
      const n = new T.Vector3(...q[2]).sub(new T.Vector3(...q[0])).cross(new T.Vector3(...q[1]).sub(new T.Vector3(...q[0]))).normalize();
      if (n.y < 0) n.negate();
      const d = m.puntos;
      for (const v of q) m.punto(v, n.toArray(), tinta, TEJA, 1);
      m.i.push(d, d + 1, d + 2, d + 1, d + 3, d + 2);
    }
    const d = m.puntos;
    for (const [x, z] of p) m.punto([cx + (x - cx) * 0.3, y + sube, cz + (z - cz) * 0.3], [0, 1, 0], tinta, TEJA, 1);
    for (let i = 1; i < p.length - 1; i += 1) m.i.push(d, d + i, d + i + 1);
    return;
  }
  const d = m.puntos;
  for (const [x, z] of p) m.punto([x, y, z], [0, 1, 0], tinta, detalle ? PARED : LISO, 1);
  for (const [a, b, c] of T.ShapeUtils.triangulateShape(p.map(([x, z]) => new T.Vector2(x, z)), [])) m.i.push(d + a, d + b, d + c);
}

/** Los salientes de la primera fila: losas y antepechos de las terrazas, cornisa, ático y trastos del tejado. */
function salientes(m, e, y, paredes, manera, hacia) {
  const peto = manera.peto ?? '#e8e4da';
  for (const w of paredes.flat()) {
    if (w.n[0] * hacia[0] + w.n[2] * hacia[1] < -0.3 || ![CORRIDA, TERRAZA, GALERIA].includes(w.q)) continue;
    const t = (w.t0 + w.t1) / 2;
    const largo = (w.t1 - w.t0) * w.l;
    const fondo = w.q === CORRIDA ? 1.1 : w.q === GALERIA ? 0.55 : 0.75;
    const M = en(w.a[0] + w.dx * t, y, w.a[1] + w.dz * t, { gy: Math.atan2(w.n[0], w.n[2]) });
    for (let k = 0; k < w.pisos; k += 1) {
      const h = w.bajo + k * w.paso;
      if (w.q === GALERIA) { if (k) caja(m, M, 0, h + 0.1, fondo / 2, largo, 0.22, fondo, '#f4f2ec', PARED); continue; }
      caja(m, M, 0, h + 0.06, fondo / 2, largo, 0.18, fondo, '#d9d5ca', PARED, 0.8);
      caja(m, M, 0, h + 0.62, fondo - 0.05, largo, 0.95, 0.1, peto, PARED, 0.95);
      for (const s of [-1, 1]) caja(m, M, s * (largo / 2 - 0.05), h + 0.62, fondo / 2, 0.1, 0.95, fondo, peto, PARED, 0.9);
    }
    if (w.q === GALERIA) caja(m, M, 0, w.bajo + w.pisos * w.paso, fondo / 2, largo + 0.2, 0.25, fondo + 0.2, '#f4f2ec', PARED);
  }
  const { puntos: p, alto } = e;
  const [cx, cz] = centroDe(p);
  for (let i = 0; i < p.length; i += 1) {
    const [a, b] = [p[i], p[(i + 1) % p.length]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l < 1.5) continue;
    const M = en((a[0] + b[0]) / 2, y + alto, (a[1] + b[1]) / 2, { gy: Math.atan2(b[1] - a[1], -(b[0] - a[0])) });
    caja(m, M, 0, 0.35, 0, l + 0.5, 0.9, 0.5, '#d8d3c6', PARED, 1);
  }
  // Ático y caseta del ascensor
  const lado = Math.min(...p.map(([x, z]) => Math.hypot(x - cx, z - cz)));
  if (lado > 6) { const M = en(cx, y + alto, cz, { gy: Math.atan2(hacia[0], hacia[1]) }); caja(m, M, 0, 1.5, 0, lado * 1.1, 3, lado * 0.9, '#cfcabd', PARED, 1); caja(m, M, lado * 0.2, 3.8, 0, 3, 1.8, 3, '#b9b4a8', PARED, 1); caja(m, M, -lado * 0.3, 5, 0, 0.06, 4, 0.06, '#7d8084', CHAPA, 1); }
}

const TILA = 220;
/** Todos los edificios. quitar(x, z): los que se levantan a mano. En «muros» se apuntan las paredes de la primera fila, para colgar los rótulos. */
export function* edificios(via, pintura, poner, quitar, muros = []) {
  const tilas = new Map();
  const de = (x, z, cerca) => { const k = `${Math.floor(x / (cerca ? TILA : 700))},${Math.floor(z / (cerca ? TILA : 700))},${cerca}`; if (!tilas.has(k)) tilas.set(k, { cerca, f: new Malla(), t: new Malla(), b: new Malla() }); return tilas.get(k); };
  let hechos = 0;
  for (const e of leerEdificios(via)) {
    const [cx, cz] = centroDe(e.puntos);
    if (quitar(cx, cz)) continue;
    const c = via.calzada(cx, cz, 90);
    const cerca = e.cerca || c.d < 90;
    const y = c.d < 90 ? c.y + 0.1 : via.base(cx, cz);
    const k = e.numero;
    const azar = suerte(k, 11, 3);
    const casona = e.primera && e.s > 455 && e.s < 612 && e.alto < 22;
    const manera = e.primera ? (casona ? ANTIGUAS : MANERAS[k % MANERAS.length]) : e.alto < 9 ? CASITA : CORRIENTES[Math.floor(azar * CORRIENTES.length)];
    const color = manera.pared[Math.floor(suerte(k, 5, 9) * manera.pared.length)];
    const { f, t, b } = de(cx, cz, cerca);
    const paredes = e.puntos.map((a, i) => pared(f, a, e.puntos[(i + 1) % e.puntos.length], y, e.alto, manera, color, { cerca, semilla: k * 7 + i, tienda: e.alto > 9 }));
    techo(t, e, y + e.alto, e.tejado, cerca);
    if (e.primera) {
      const g = via.rumboEn(Math.min(2200, Math.max(-60, e.s)));
      const hacia = [Math.cos(g), -Math.sin(g)];
      e.puntos.forEach((a, i) => { const q = e.puntos[(i + 1) % e.puntos.length]; const w = Math.hypot(q[0] - a[0], q[1] - a[1]) || 1; const n = [(q[1] - a[1]) / w, 0, -(q[0] - a[0]) / w]; if (n[0] * hacia[0] + n[2] * hacia[1] > 0.3) muros.push({ a, b: q, y, n, hacia }); });
      salientes(b, e, y, paredes, manera, hacia);
    }
    hechos += 1;
    if (hechos % 40 === 0) yield;
  }
  for (const { cerca, f, t, b } of tilas.values()) {
    if (f.puntos) poner(f.pieza(pintura.fachada), cerca ? 'casa' : 'ciudad');
    if (t.puntos) poner(t.pieza(pintura.obra), cerca ? 'casa' : 'ciudad');
    if (b.puntos) poner(b.pieza(pintura.obra), 'saliente');
    yield;
  }
}
