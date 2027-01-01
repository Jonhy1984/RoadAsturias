// Lo que se pisa y lo que hay a ras de suelo: calzada, paseo, aceras, arena, mar, río, muro, barandilla, escaleras y farolas.
import * as T from '../../../js/terceros/three.module.min.js';
import { en, entre } from '../../../js/dibujo/piezas.js';
import { caja } from '../edificios.js';
import { suerte } from '../azar.js';
import { CHAPA, LISO, Malla, PARED, PIEDRA, ROTULO } from '../mallas.js';
import { ACERA, ARENA, CALLE, CEMENTO, HIERBA, LOSA, PINTURA, SETO } from './pinturas.js';
import { muro, PILES } from './via.js';

const ARRIBA = [0, 1, 0];
const pares = (a, b, paso) => { const n = Math.max(1, Math.round((b - a) / paso)); return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n); };
const color = { losa: '#98978f', acera: '#a19c90', calle: '#6d6a66', hierba: '#7db244', cemento: '#aeaba3', raya: '#eceae2', arena: '#e9d7b4' };
const DE = { losa: LOSA, acera: ACERA, calle: CALLE, hierba: HIERBA, cemento: CEMENTO, raya: PINTURA, arena: ARENA };

/** Una tira de suelo a lo largo del camino, del lado «a» al «b». Los lados pueden cambiar con el metro. */
function franja(via, m, s0, s1, a, b, alto, de, paso = 5) {
  const [la, lb] = [a, b].map((l) => (typeof l === 'function' ? l : () => l));
  m.tira(pares(s0, s1, paso).map((s) => [la(s), lb(s)].map((l) => ({ p: via.en(s, l, alto), normal: ARRIBA, color: color[de], clase: DE[de], uv: [l, s] }))));
}
/** Un bordillo: su canto y su cara de arriba. */
function bordillo(via, m, s0, s1, l, mira, alto = 0.14, desde = 0) {
  const r = (s) => (typeof l === 'function' ? l(s) : l);
  const canto = (s) => { const g = via.rumboEn(s); return [-Math.cos(g) * mira, 0, Math.sin(g) * mira]; };
  m.tira(pares(s0, s1, 5).map((s) => [desde, alto].map((h) => ({ p: via.en(s, r(s), h), normal: canto(s), color: '#9c9990', clase: CEMENTO, hueco: 0.8, uv: [h, s] }))));
  m.tira(pares(s0, s1, 5).map((s) => [0, 0.16].map((e) => ({ p: via.en(s, r(s) - e * mira, alto + 0.004), normal: ARRIBA, color: '#bcb9b0', clase: CEMENTO, uv: [e, s] }))));
}
/** Un suelo de cualquier forma, a la altura que diga. */
function plaza(m, puntos, alto, de, cada = null) {
  const caras = T.ShapeUtils.triangulateShape(puntos.map(([x, z]) => new T.Vector2(x, z)), []);
  const desde = m.puntos;
  const c = new T.Color(cada ?? color[de]);
  for (const [x, z] of puntos) m.punto([x, alto(x, z), z], ARRIBA, c, DE[de], 1, [x, z]);
  for (const [a, b, d] of caras) m.i.push(desde + a, desde + b, desde + d);
}
const redondo = (x, z, r, n = 40, a0 = 0, a1 = Math.PI * 2) => Array.from({ length: n }, (_, i) => { const a = a0 + ((a1 - a0) * i) / (a1 - a0 > 6.2 ? n : n - 1); return [x + Math.cos(a) * r, z + Math.sin(a) * r]; });
function aro(m, x, z, r0, r1, y, de, n = 64) {
  m.tira(Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * Math.PI * 2; return [r0, r1].map((r) => ({ p: [x + Math.cos(a) * r, y, z + Math.sin(a) * r], normal: ARRIBA, color: color[de], clase: DE[de], uv: [r, (a * (r0 + r1)) / 2] })); }));
}

/** Un aro que se abre donde lo cruza una calle. */
function aroAbierto(via, m, x, z, r0, r1, y, de, libre) {
  const n = 120;
  for (let i = 0; i < n; i += 1) {
    const [a, b] = [i, i + 1].map((k) => (k / n) * Math.PI * 2);
    const c = via.calzada(x + Math.cos((a + b) / 2) * (r0 + r1) / 2, z + Math.sin((a + b) / 2) * (r0 + r1) / 2, 30);
    if (c.d < libre || (c.s > 1560 && c.s < 1610 && c.d < 17)) continue;
    m.tira([a, b].map((g) => [[r0, y - 0.15], [r0, y], [r1, y], [r1, y - 0.3]].map(([r, h], k) => ({ p: [x + Math.cos(g) * r, h, z + Math.sin(g) * r], normal: k ? ARRIBA : [-Math.cos(g), 0.2, -Math.sin(g)], color: color[de], clase: DE[de], uv: [r, (g * (r0 + r1)) / 2] }))));
  }
}

/** El reparto de la calle, por tramos. */
export const FIN = 1586;
const SEGUNDA = [612, 1578]; // entre estos metros hay una segunda calzada, tras la mediana
const isla = { x: -486, z: -312 };

export function* suelos(via, mat, pintura, poner, asfalto) {
  const { atras } = via;
  const [INI, FINAL] = [-atras, via.largo - atras];
  // La calzada por la que se rueda, con sus rayas
  const calzada = (a, b) => poner(new Malla().tira(pares(a, b, 2).map((s) => [-3.6, 3.6].map((l, i) => ({ p: via.en(s, l), normal: ARRIBA, uv: [i, s / 36 + 4] })))).pieza(asfalto), 'asfalto');
  const BOCA = 2256;
  for (let s = INI; s < 2164; s += 120) { calzada(s, Math.min(2164, s + 120)); yield; }
  calzada(BOCA + 144, FINAL);
  // En la calle no hay arcén de grava: la calzada llega hasta el bordillo
  for (const [a, b] of [[INI, 2168]]) for (let s = a; s < b; s += 300) { const m = new Malla(); for (const k of [-1, 1]) franja(via, m, s, Math.min(b, s + 300), k * 3.17, k * 3.95, 0.006, 'calle', 4); poner(m.pieza(pintura.raya), 'asfalto'); }

  const zonas = new Map();
  const de = (s) => { const k = Math.floor(s / 150); if (!zonas.has(k)) zonas.set(k, [new Malla(), new Malla()]); return zonas.get(k); };
  // ---------- El paseo ----------
  for (let s = 40; s < FIN; s += 75) {
    const b = Math.min(FIN, s + 75);
    const [m] = de(s);
    franja(via, m, s, b, (q) => muro(q) + 0.3, (q) => (q > SEGUNDA[0] - 30 ? -7.6 : -4), 0.14, 'losa');
    if (b > SEGUNDA[0] - 30) { franja(via, m, Math.max(s, SEGUNDA[0] - 30), b, -7.6, -5.2, 0.15, 'cemento'); franja(via, m, Math.max(s, SEGUNDA[0] - 30), b, -5.2, -4, 0.14, 'losa'); }
    bordillo(via, m, s, b, -3.9, 1);
    yield;
  }
  // ---------- Del lado de la ciudad ----------
  for (let s = 20; s < FIN; s += 60) {
    const b = Math.min(FIN, s + 60);
    const [m] = de(s);
    const trozo = (x, y, hacer) => { const [p, q] = [Math.max(s, x), Math.min(b, y)]; if (q > p + 0.5) hacer(p, q); };
    trozo(20, SEGUNDA[0], (p, q) => { bordillo(via, m, p, q, 3.9, -1); franja(via, m, p, q, 4, 14, 0.14, 'acera'); franja(via, m, p, q, 14, 34, 0.1, 'acera', 12); });
    trozo(225, 372, (p, q) => { franja(via, m, p, q, 6.5, 13, 0.2, 'hierba'); bordillo(via, m, p, q, 6.4, -1, 0.3, 0.1); bordillo(via, m, p, q, 13.1, 1, 0.3, 0.1); });
    trozo(...SEGUNDA, (p, q) => {
      bordillo(via, m, p, q, 3.9, -1);
      franja(via, m, p, q, 4.05, 6.1, 0.12, 'hierba');
      bordillo(via, m, p, q, 6.25, 1);
      franja(via, m, p, q, 6.2, 15.4, 0, 'calle');
      franja(via, m, p, q, 12.9, 13.02, 0.012, 'raya');
      for (let k = Math.ceil(p / 9) * 9; k < q; k += 9) franja(via, m, k, k + 3, 9.5, 9.62, 0.012, 'raya');
      bordillo(via, m, p, q, 15.4, -1);
      franja(via, m, p, q, 15.5, 30, 0.14, 'acera');
    });
    yield;
  }
  // Pasos de cebra, donde los hay en la foto
  for (const s of [66, 455, 622, 749, 905, 1104, 1272, 1432, 1532]) for (let l = -3.2; l < (s > 612 ? 15 : 3.4); l += 1) if (l < 3.3 || l > 6.3) franja(via, de(s)[1], s - 2, s + 2, l, l + 0.5, 0.014, 'raya', 2);

  // ---------- Campo Valdés y San Pedro ----------
  const [m0] = de(0);
  const yAqui = (x, z) => { const c = via.calzada(x, z, 90); return (c.d < 90 ? c.y : 9.5) + 0.11; };
  const limite = via.costa.filter(([x, z]) => x < -1700 && z < -862).map(([x, z]) => [x, z]);
  const acera0 = pares(-124, 40, 4).map((s) => via.en(s, -3.95)).map(([x, , z]) => [x, z]).reverse();
  plaza(m0, [...limite, ...[38].map((s) => via.en(s, muro(s))).map(([x, , z]) => [x, z]), ...acera0], yAqui, 'losa');
  bordillo(via, m0, -124, 40, -3.9, 1);
  bordillo(via, m0, -56, 20, 3.9, -1);
  franja(via, m0, -56, 20, 4, 30, 0.13, 'acera');

  // ---------- La rotonda del Piles y el paseo del parque ----------
  const [m1] = de(1620);
  const yP = via.en(1632)[1];
  // Donde se juntan la avenida y la rotonda
  franja(via, m1, 1577, 1607, 3.9, 15.6, -0.012, 'calle');
  franja(via, m1, 1577, 1600, 15.5, 30, 0.1, 'acera');
  franja(via, m1, 1585, 1604, -24, -3.9, 0.1, 'losa');
  bordillo(via, m1, 1585, 1604, -3.9, 1);
  plaza(m1, redondo(isla.x, isla.z, 31), () => yP - 0.03, 'calle');
  for (const [r0, r1] of [[12.9, 13.15], [20.8, 20.95]]) aro(m1, isla.x, isla.z, r0, r1, yP - 0.012, 'raya');
  aro(m1, isla.x, isla.z, 11.2, 12, yP + 0.16, 'cemento');
  aroAbierto(via, m1, isla.x, isla.z, 31, 36, yP + 0.12, 'acera', 5.4);
  aroAbierto(via, m1, isla.x, isla.z, 36, 46, yP + 0.1, 'hierba', 6);
  plaza(m1, redondo(isla.x, isla.z, 11.3), () => yP + 0.2, 'hierba');
  for (let s = 1655; s < 2156; s += 60) {
    const b = Math.min(2156, s + 60);
    const [m] = de(s);
    franja(via, m, s, b, -8.5, -3.55, -0.02, 'hierba');
    franja(via, m, s, b, 3.55, 7.4, -0.02, 'hierba');
    franja(via, m, s, b, 7.4, 12.6, 0.06, 'losa');
    franja(via, m, s, b, 12.6, 15, -0.01, 'hierba');
    yield;
  }
  // El paseo de la ribera
  const ribera = PILES[0].slice(3, 10);
  m1.tira(ribera.map(([x, z], i) => { const [p, q] = [ribera[Math.max(0, i - 1)], ribera[Math.min(ribera.length - 1, i + 1)]]; const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [0, 5.5].map((e) => ({ p: [x - ((q[1] - p[1]) / l) * e, 6.95, z + ((q[0] - p[0]) / l) * e], normal: ARRIBA, color: color.losa, clase: LOSA, uv: [e, i * 40] })); }));

  // ---------- La rotonda de El Molinón ----------
  const [m2, r2] = de(2180);
  plaza(m2, redondo(0, 0, 29.6, 64), () => 6.575, 'calle');
  aro(r2, 0, 0, 28.9, 29.05, 6.6, 'raya');
  aro(r2, 0, 0, 19.3, 19.45, 6.6, 'raya');
  for (let k = 0; k < 24; k += 1) { const a = (k / 24) * Math.PI * 2; r2.tira([0, 1].map((i) => [23.95, 24.08].map((r) => ({ p: [Math.cos(a + i * 0.1) * r, 6.6, Math.sin(a + i * 0.1) * r], normal: ARRIBA, color: color.raya, clase: PINTURA, uv: [r, i] })))); }
  aroAbierto(via, m2, 0, 0, 29.6, 33, 6.72, 'acera', 5.2);
  aro(m2, 0, 0, 18.3, 19, 6.78, 'cemento');
  for (const [r0, r1, y0, y1] of [[18.3, 12, 6.8, 7.25], [12, 6, 7.25, 7.6], [6, 0.05, 7.6, 7.75]]) m2.tira(Array.from({ length: 49 }, (_, i) => { const a = (i / 48) * Math.PI * 2; return [[r0, y0], [r1, y1]].map(([r, y]) => ({ p: [Math.cos(a) * r, y, Math.sin(a) * r], normal: ARRIBA, color: color.hierba, clase: HIERBA, uv: [r, a] })); }));
  // Las carreteras que salen de ella
  const suelta = (puntos, ancho, alto, clase, a0 = -ancho, a1 = ancho) => m2.tira(puntos.map(([x, z, y], i) => { const [p, q] = [puntos[Math.max(0, i - 1)], puntos[Math.min(puntos.length - 1, i + 1)]]; const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [a0, a1].map((e) => ({ p: [x - ((q[1] - p[1]) / l) * e, y + alto, z + ((q[0] - p[0]) / l) * e], normal: ARRIBA, color: color[clase], clase: DE[clase], uv: [e, i * 4] })); }));
  const aBoca = Array.from({ length: 17 }, (_, i) => { const [x, y, z] = via.en(2192 + i * 4); return [x, z, y]; });
  const deAviles = via.ramas.aviles.slice(0, -Math.round((144 + 60) / 4) + 1).filter(([x, z]) => Math.hypot(x, z) > 23);
  const inf = via.ramas.infanzon.filter(([x, z]) => Math.hypot(x, z) > 24);
  for (const r of [aBoca, deAviles, inf]) {
    suelta(r, 3.7, -0.008, 'calle');
    for (const e of [-3.35, 3.35]) suelta(r, 0, 0.006, 'raya', e - 0.07, e + 0.07);
    for (let k = 2; k < r.length - 1; k += 3) suelta(r.slice(k, k + 2), 0, 0.006, 'raya', -0.07, 0.07);
    for (const e of [-1, 1]) suelta(r.slice(2), 0, 0.02, r === inf ? 'acera' : 'hierba', e * 3.7, e * 7.5);
  }
  for (const [a, b] of zonas.values()) {
    if (a.puntos) poner(a.pieza(pintura.suelo), 'asfalto');
    if (b.puntos) poner(b.pieza(pintura.raya), 'raya');
  }
  yield;
}

// ---------- El borde: muro, barandilla y escaleras ----------

const BLANCO = '#eef0ee';
/** Tres metros de barandilla: pies de fundición con su bola y tres tubos, blanca, como la del Muro. */
function barandilla(m, a, b, piedra = false, lisa = false) {
  const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / (piedra ? 2.6 : 2.3)));
  const giro = Math.atan2(b[0] - a[0], b[2] - a[2]);
  const q = (t, h) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + h, a[2] + (b[2] - a[2]) * t];
  for (let k = 0; k < n; k += 1) {
    const [x, y, z] = q(k / n, 0);
    const M = en(x, y, z, { gy: giro });
    if (piedra) {
      caja(m, M, 0, 0.55, 0, 0.42, 1.1, 0.42, '#c9b48b', PIEDRA);
      caja(m, M, 0, 1.13, 0, 0.5, 0.1, 0.5, '#d2be96', PIEDRA);
      for (let e = 1; e < 8; e += 1) m.meter(new T.CylinderGeometry(0.06, 0.085, 0.72, 5, 1, true), '#cdb98f', en(...q((k + e / 8) / n, 0.5)), PIEDRA);
    } else if (lisa) m.meter(new T.CylinderGeometry(0.032, 0.05, 1.06, 5, 1, true), BLANCO, en(x, y + 0.53, z));
    else {
      m.meter(new T.CylinderGeometry(0.032, 0.05, 1.02, 7, 1, true), BLANCO, en(x, y + 0.51, z));
      m.meter(new T.CylinderGeometry(0.075, 0.085, 0.16, 7), BLANCO, en(x, y + 0.08, z));
      m.meter(new T.SphereGeometry(0.068, 7, 5), BLANCO, en(x, y + 1.08, z));
    }
  }
  const largo = Math.hypot(...b.map((v, i) => v - a[i]));
  if (piedra) for (const [h, g] of [[0.14, 0.2], [0.94, 0.16]]) caja(m, entre(q(0, h), q(1, h)), 0, 0, 0, 0.3, largo, g, '#d2be96', PIEDRA);
  else for (const [h, g] of [[0.98, 0.034], [0.66, 0.024], [0.34, 0.024]]) m.meter(new T.CylinderGeometry(g, g, largo, lisa ? 4 : 5, 1, true), BLANCO, entre(q(0, h), q(1, h)));
}

export function* borde(via, pintura, poner) {
  const { costa } = via;
  const grupo = (n, hacer) => { const ms = [new Malla(), new Malla(), new Malla(), new Malla()]; hacer(ms); [[pintura.obra, 'casa'], [pintura.cosa, 'hito'], [pintura.muro, 'casa'], [pintura.obra, 'hito']].forEach(([p, clase], k) => { if (ms[k].puntos) poner(ms[k].pieza(p), clase); }); };
  const fuera = (i) => { const [p, q] = [costa[Math.max(0, i - 1)], costa[Math.min(costa.length - 1, i + 1)]]; const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[1] - p[1]) / l, -(q[0] - p[0]) / l]; };
  const abiertas = via.ficha.escaleras.slice(1);
  let metros = 0;
  for (let a = 0; a < costa.length - 1; a += 8) {
    const b = Math.min(costa.length - 1, a + 8);
    grupo(0, ([, d, w, m]) => {
      // El muro, de sillería, algo echado hacia atrás, con su albardilla
      const filas = [];
      for (let i = a; i <= b; i += 1) {
        const [x, z, y] = costa[i];
        const [nx, nz] = fuera(i);
        if (i > a) metros += Math.hypot(x - costa[i - 1][0], z - costa[i - 1][1]);
        filas.push([[1.1, -3], [0.55, 0.5], [0.12, y - 0.28], [0.3, y - 0.26], [0.3, y + 0.02], [-0.45, y + 0.02], [-0.45, y - 0.1]].map(([e, h], k) => ({ p: [x + nx * e, h, z + nz * e], normal: k < 3 ? [nx * 0.99, 0.12, nz * 0.99] : k > 4 ? ARRIBA : [nx, 0.1, nz], color: k < 3 ? '#8d8676' : '#b9b3a4', clase: PIEDRA, hueco: k ? 0.9 : 0.5, uv: [h, 0.35] })));
      }
      w.tira(filas);
      // La acera del borde, donde no llega el paseo
      const sinPaseo = (i) => costa[i][0] > -545 || costa[i][1] < -1040;
      if (sinPaseo(a) || sinPaseo(b)) w.tira(filas.map((_, k) => { const [x, z, y] = costa[a + k]; const [nx, nz] = fuera(a + k); return [0.3, -9].map((e) => ({ p: [x + nx * e, y + 0.03, z + nz * e], normal: ARRIBA, color: '#a5a49e', clase: PARED, uv: [3, 0.2] })); }));
      for (let i = a; i < b; i += 1) {
        const [p, q] = [costa[i], costa[i + 1]];
        if (q[0] > -100 || p[1] < -1260) continue;
        // En cada bajada a la playa se abre un hueco
        const abre = p[0] > -1850 && abiertas.some((s) => { const [x, , z] = via.en(s, muro(s)); return Math.abs(x - (p[0] + q[0]) / 2) + Math.abs(z - (p[1] + q[1]) / 2) < 10; });
        const trozo = (u, v) => barandilla(p[1] < -860 && p[0] < -1700 ? m : d, ...[u, v].map((t) => [p[0] + (q[0] - p[0]) * t, p[2] + (q[2] - p[2]) * t + 0.02, p[1] + (q[1] - p[1]) * t]), p[1] < -860 && p[0] < -1700);
        if (!abre) trozo(0, 1); else { trozo(0, 0.28); trozo(0.72, 1); }
      }
    });
    yield;
  }
  // Las escaleras: un descansillo fuera del muro y dos tramos que bajan pegados a él
  for (const [k, s] of via.ficha.escaleras.entries()) {
    if (k < 1 || k === 3) continue;
    grupo(0, ([m, d]) => {
      const l0 = muro(s) - 0.3;
      const gy = via.rumboEn(s);
      const [, yTop] = via.en(s, l0, 0.14);
      const pie = Math.max(0.4, via.playa(...[0, 2].map((e) => via.en(s, l0 - 5)[e])));
      const PASOS = 26;
      const alto = (yTop - pie) / PASOS;
      const puesto = (ds, l, y, largo, h, ancho, c = '#948c7c') => { const [x, , z] = via.en(s + ds, l0 - l); caja(m, en(x, y - h / 2, z, { gy }), 0, 0, 0, ancho, h, largo, c, PIEDRA); };
      puesto(0, 1.6, yTop, 5, yTop + 1, 3.2);
      for (const lado of [-1, 1]) {
        for (let i = 1; i < PASOS; i += 1) puesto(lado * (2.5 + i * 0.34), 1.6, yTop - i * alto, 0.36, yTop - i * alto + 1.5, 2.6, i % 2 ? '#8d8576' : '#989081');
        const [A, B] = [[2.5, yTop], [2.5 + PASOS * 0.34, pie]].map(([ds, y]) => { const [x, , z] = via.en(s + lado * ds, l0 - 2.85); return [x, y, z]; });
        barandilla(d, A, B);
      }
      const [A, B] = [-2.5, 2.5].map((ds) => { const [x, , z] = via.en(s + ds, l0 - 3.1); return [x, yTop, z]; });
      barandilla(d, A, B);
    });
    yield;
  }
}

// ---------- Farolas, bancos y demás ----------

/** La farola del paseo: pedestal oscuro, fuste blanco con adornos y tres globos. */
function farolaDelMuro(m, M) {
  const q = (x, y, z) => M.clone().multiply(en(x, y, z));
  caja(m, M, 0, 0.3, 0, 0.62, 0.6, 0.62, '#4a4844', PIEDRA);
  caja(m, M, 0, 0.64, 0, 0.5, 0.1, 0.5, '#5a5852', PIEDRA);
  for (const [y, h, a, b] of [[1.0, 0.64, 0.10, 0.17], [2.6, 2.6, 0.055, 0.085], [4.0, 0.3, 0.09, 0.06]]) m.meter(new T.CylinderGeometry(a, b, h, 8, 1, true), BLANCO, q(0, y, 0));
  for (const y of [1.34, 2.2, 3.86]) m.meter(new T.SphereGeometry(0.115, 8, 5), BLANCO, q(0, y, 0));
  for (const k of [-1, 1]) for (const [a, b] of [[[0, 3.7, 0], [0, 3.55, k * 0.42]], [[0, 3.55, k * 0.42], [0, 3.95, k * 0.62]]]) m.meter(new T.CylinderGeometry(0.028, 0.028, Math.hypot(a[1] - b[1], a[2] - b[2]), 5, 1, true), BLANCO, M.clone().multiply(entre(a, b)));
  for (const [y, z, r] of [[4.42, 0, 0.27], [4.16, -0.62, 0.22], [4.16, 0.62, 0.22]]) { m.meter(new T.SphereGeometry(r, 10, 7), '#f4f1e4', q(0, y, z), ROTULO); m.meter(new T.CylinderGeometry(0.02, 0.06, 0.1, 6), BLANCO, q(0, y + r, z)); }
}
/** El mástil alto de la avenida, con dos brazos. */
function mastil(m, M) {
  m.meter(new T.CylinderGeometry(0.05, 0.1, 11, 8, 1, true), '#dfe2e2', M.clone().multiply(en(0, 5.5, 0)));
  for (const k of [-1, 1]) { caja(m, M, k * 0.95, 10.85, 0, 1.9, 0.07, 0.09, '#dfe2e2'); caja(m, M, k * 1.75, 10.78, 0, 0.8, 0.1, 0.26, '#c9cdcd'); caja(m, M, k * 1.75, 10.71, 0, 0.66, 0.04, 0.2, '#f6f0de', ROTULO); }
}
function banco(m, M) {
  for (const z of [-0.18, 0, 0.18]) caja(m, M, z, 0.45, 0, 0.14, 0.05, 1.9, '#8a5a34');
  for (const y of [0.64, 0.8]) caja(m, M, -0.3, y, 0, 0.04, 0.12, 1.9, '#8a5a34');
  for (const e of [-0.75, 0.75]) { caja(m, M, 0, 0.22, e, 0.5, 0.44, 0.07, BLANCO); caja(m, M, -0.3, 0.62, e, 0.05, 0.5, 0.07, BLANCO); }
}
/** La marquesina blanca del paseo. */
function marquesina(m, M) {
  for (const e of [-2.6, 2.6]) for (const k of [-0.9, 0.9]) caja(m, M, k, 1.35, e, 0.1, 2.7, 0.1, BLANCO);
  caja(m, M, 0, 2.78, 0, 2.9, 0.16, 6.6, '#f2f3f1');
  caja(m, M, -1.05, 1.3, 0, 0.04, 1.9, 5, '#9fb4b8');
  caja(m, M, -0.5, 0.45, 0, 0.45, 0.06, 4.2, '#8a5a34');
}

export function* mobiliario(via, pintura, poner) {
  const puesta = (s, l, mas = 0, alto = 0.14) => { const [x, y, z] = via.en(s, l, alto); return en(x, y, z, { gy: via.rumboEn(s) + mas }); };
  for (let a = -60; a < 2160; a += 120) {
    const [m, d] = [new Malla(), new Malla()];
    for (let s = a; s < a + 120 && s < 2160; s += 1) {
      if (s > 44 && s < 1570 && s % 27 === 0) farolaDelMuro(m, puesta(s, muro(s) + 2.1));
      if (s > 620 && s < 1570 && s % 36 === 8) mastil(m, puesta(s, 5.1));
      if (s > 20 && s < 600 && s % 36 === 8) mastil(m, puesta(s, 4.6, 0));
      if (s > 70 && s < 1560 && s % 27 === 13) banco(d, puesta(s, muro(s) + 3.4));
      if (s > 1670 && s < 2150 && s % 30 === 5) { farolaDelMuro(m, puesta(s, 13.4, 0, 0)); }
      if (s > 1670 && s < 2150 && s % 30 === 20) banco(d, puesta(s, 12.9, 0, 0.06));
    }
    for (const s of [735, 900, 1116, 1270, 1390, 1455]) if (s >= a && s < a + 120) marquesina(m, puesta(s, -6.4));
    if (m.puntos) poner(m.pieza(pintura.cosa), 'hito');
    if (d.puntos) poner(d.pieza(pintura.cosa), 'detalle');
    yield;
  }
  // Papeleras, señales y setos de la mediana, a tramos
  const seto = new Malla();
  for (let s = 616; s < 1570; s += 4) if (s % 60 > 6) { const M = puesta(s + 2, 5.1, 0, 0.1); if (Math.abs(((s - 8) % 36) - 2) > 3) caja(seto, M, 0, 0.32, 0, 0.9, 0.64, 4.02, suerte(s, 1) > 0.5 ? '#4f7d35' : '#578539', LISO, 0.8); }
  for (let s = 228; s < 370; s += 4) caja(seto, puesta(s + 2, 6.9, 0, 0.2), 0, 0.3, 0, 0.7, 0.6, 4.02, '#568438', LISO, 0.8);
  // El seto lleva la hierba de la ciudad
  for (let k = 0; k < seto.puntos; k += 1) { seto.c[k * 4 + 3] = (SETO * 20) / 255; seto.uv.push(0, 0); }
  poner(seto.pieza(pintura.suelo), 'hito');
  yield;
}

// ---------- La playa, el mar y el río ----------

export function* aguas(via, pintura, poner) {
  // La arena, en cuadros de seis metros
  const P = 6;
  const [X0, Z0, NX, NZ] = [-1866, -884, 234, 92];
  const altos = new Float32Array((NX + 1) * (NZ + 1)).fill(NaN);
  for (let j = 0; j <= NZ; j += 1) { for (let i = 0; i <= NX; i += 1) { const [x, z] = [X0 + i * P, Z0 + j * P]; const o = via.aLaOrilla(x, z); const b = via.alBorde(x, z, 60); const fuera = !via.enTierra(x, z); if ((fuera && o > -40) || (!fuera && b.d < 14)) altos[j * (NX + 1) + i] = fuera ? via.playa(x, z) : Math.max(0.3, via.playa(x + (x < -700 ? 9 : -4), z - 13)); } if (j % 6 === 0) yield; }
  const alto = (i, j) => { const v = altos[Math.min(NZ, Math.max(0, j)) * (NX + 1) + Math.min(NX, Math.max(0, i))]; return Number.isNaN(v) ? null : v; };
  for (let a = 0; a < NX; a += 39) {
    const m = new Malla();
    const sitio = new Map();
    const punto = (i, j) => {
      const k = j * (NX + 1) + i;
      if (!sitio.has(k)) { const y = alto(i, j); const [e, o, n, s] = [alto(i + 1, j) ?? y, alto(i - 1, j) ?? y, alto(i, j - 1) ?? y, alto(i, j + 1) ?? y]; const v = new T.Vector3((o - e) * 0.6, 2 * P, (n - s) * 0.6).normalize(); sitio.set(k, m.punto([X0 + i * P, y, Z0 + j * P], v.toArray(), new T.Color(color.arena), ARENA, 1, [X0 + i * P, Z0 + j * P])); }
      return sitio.get(k);
    };
    for (let i = a; i < Math.min(NX, a + 39); i += 1) for (let j = 0; j < NZ; j += 1) {
      if ([[0, 0], [1, 0], [0, 1], [1, 1]].some(([u, v]) => alto(i + u, j + v) === null)) continue;
      const [p, q, r, t] = [punto(i, j), punto(i + 1, j), punto(i, j + 1), punto(i + 1, j + 1)];
      m.i.push(p, r, q, q, r, t);
    }
    if (m.puntos) poner(m.pieza(pintura.suelo), 'asfalto');
    yield;
  }
  // El mar: cerca, en cuadros que saben a cuánto queda la orilla; lejos, una lámina hasta el horizonte
  const Q = 14;
  const [mx, mz, nx, nz] = [-2200, -1560, 130, 92];
  const m = new Malla();
  const c = new T.Color('#ffffff');
  const vale = [];
  for (let j = 0; j <= nz; j += 1) {
    for (let i = 0; i <= nx; i += 1) {
      const [x, z] = [mx + i * Q, mz + j * Q];
      const fuera = !via.enTierra(x, z);
      const b = via.alBorde(x, z, 400);
      vale.push(fuera || b.d < 20);
      m.punto([x, 0, z], ARRIBA, c, 0, 1, [-via.aLaOrilla(x, z), fuera ? Math.min(b.d, 400) : 0]);
      if (i < nx && j < nz) { const k = j * (nx + 1) + i; m.i.push(k, k + nx + 1, k + 1, k + 1, k + nx + 1, k + nx + 2); }
    }
    if (j % 8 === 0) yield;
  }
  m.i = m.i.filter((_, k) => { const t = k - (k % 3); return vale[m.i[t]] && vale[m.i[t + 1]] && vale[m.i[t + 2]]; });
  const cerca = m.pieza(pintura.mar);
  poner(cerca, 'mar');
  const lejos = new Malla();
  const plano = (x0, z0, x1, z1) => lejos.tira([z0, z1].map((z) => [x0, x1].map((x) => ({ p: [x, 0, z], normal: ARRIBA, uv: [600, 600] }))));
  plano(-30000, -40000, 30000, mz);
  plano(-30000, mz, mx, 200);
  plano(mx + nx * Q, mz, 30000, -560);
  poner(lejos.pieza(pintura.mar), 'mar');
  // El Piles, entre sus muros
  const rio = new Malla();
  rio.tira(PILES[0].map((a, i) => [a, PILES[1][i]].map(([x, z]) => ({ p: [x, via.constructor.RIO, z], normal: ARRIBA, uv: [30, 999] }))));
  poner(rio.pieza(pintura.mar), 'mar');
  const cauce = new Malla();
  for (const [lado, signo] of [[0, 1], [1, -1]]) {
    const p = PILES[lado];
    let pasos = new Malla();
    const y = (x, z) => Math.max(5.6, via.base(x, z));
    for (let i = 0; i < p.length - 1; i += 1) {
      const [a, b] = [p[i], p[i + 1]];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const n = [(-(b[1] - a[1]) / l) * signo, ((b[0] - a[0]) / l) * signo];
      const normal = [-n[0] * -1, 0, -n[1] * -1].map((v) => -v);
      cauce.tira([a, b].map(([x, z]) => [[0, 1], [0, y(x, z) + 0.05], [0.6, y(x, z) + 0.05], [0.6, y(x, z) - 1]].map(([e, h], k) => ({ p: [x + n[0] * e, h, z + n[1] * e], normal: k < 2 ? normal : ARRIBA, color: k < 2 ? '#9a9486' : '#bcb7aa', clase: PIEDRA, hueco: k ? 0.95 : 0.6, uv: [h, 0.6] }))));
      if (i > 0 && i < 12) barandilla(pasos, ...[a, b].map(([x, z]) => [x + n[0] * 0.3, y(x, z) + 0.05, z + n[1] * 0.3]), false, true);
      if (pasos.puntos && (i % 3 === 0 || i === p.length - 2)) { poner(pasos.pieza(pintura.cosa), 'hito'); pasos = new Malla(); }
    }
  }
  poner(cauce.pieza(pintura.muro), 'casa');
  yield;
}
export { barandilla, isla };
