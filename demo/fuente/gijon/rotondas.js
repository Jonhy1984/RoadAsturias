// El dibujo de las dos rotondas, con el borde que dice cruces.js: una red de triángulos que se corta justo por donde acaba cada suelo.
import * as T from '../../../js/terceros/three.module.min.js';
import { en } from '../../../js/dibujo/piezas.js';
import { caja } from '../edificios.js';
import { suerte } from '../azar.js';
import { CHAPA, LISO, Malla, PIEDRA } from '../mallas.js';
import { ACERA, CALLE, CEMENTO, HIERBA, LOSA, PINTURA, SETO } from './pinturas.js';

const ARRIBA = [0, 1, 0];
const [GRANDE, PARTES] = [6, 4];
const TINTE = { calle: ['#6d6a66', CALLE], canto: ['#bcb9b0', CEMENTO], losa: ['#98978f', LOSA], acera: ['#a19c90', ACERA], hierba: ['#7db244', HIERBA], raya: ['#eceae2', PINTURA] };
const COLOR = Object.fromEntries(Object.entries(TINTE).map(([k, [c]]) => [k, new T.Color(c)]));

/** Lo que queda de un polígono donde el valor «k» es negativo (o positivo). Cada vértice es { x, z, v: [valores] }. */
function cortar(poli, k, signo = 1) {
  const sale = [];
  poli.forEach((a, i) => {
    const b = poli[(i + 1) % poli.length];
    const [p, q] = [a.v[k] * signo, b.v[k] * signo];
    if (p <= 0) sale.push(a);
    if ((p < 0 && q > 0) || (p > 0 && q < 0)) {
      const t = p / (p - q);
      const v = a.v.map((n, j) => n + (b.v[j] - n) * t);
      v[k] = 0;
      sale.push({ x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t, v });
    }
  });
  return sale.length > 2 ? sale : null;
}

/** Calzada, bordillo, aceras y césped de una rotonda. @param m la malla del suelo; r: la de la pintura */
function* parche(c, m, r) {
  const sitio = new Map();
  /** Un vértice, que se comparte con sus vecinos. */
  const punto = (malla, p, que, alto) => {
    const clave = `${que}${Math.round(p.x * 500)}_${Math.round(p.z * 500)}`;
    let n = sitio.get(clave);
    if (n === undefined) { n = malla.punto([p.x, alto(p.x, p.z), p.z], ARRIBA, COLOR[que], TINTE[que][1], 1, [p.x, p.z]); sitio.set(clave, n); }
    return n;
  };
  const calzada = (x, z) => c.alto(x, z) - c.hundir(x, z);
  const encima = (x, z) => calzada(x, z) + 0.009;
  const acera = (x, z) => c.altoFuera(x, z, c.sube(x, z));
  const cesped = (x, z) => c.altoFuera(x, z, c.sube(x, z) - 0.03);
  const ALTOS = { calle: calzada, canto: acera, losa: acera, acera, hierba: cesped };
  const pintar = (malla, poli, que, alto = ALTOS[que]) => { const k = poli.map((p) => punto(malla, p, que, alto)); for (let i = 2; i < k.length; i += 1) if (k[0] !== k[i] && k[0] !== k[i - 1] && k[i] !== k[i - 1]) malla.i.push(k[0], k[i], k[i - 1]); };
  /** Valores: 0 isleta, 1 límite, 2 calzada, 3 bordillo, 4 losa, 5 acera, 6 y 7 la raya del borde. */
  const valores = (x, z) => { const d = c.borde(x, z); return [c.isla - c.lejos(x, z), c.limite(x, z), d, d - 0.2, c.losa(x, z), c.aLaAcera(x, z), d + 0.42, -d - 0.56]; };
  const bordillos = [];
  const trozo = (poli) => {
    let p = cortar(poli, 0);
    p = p && cortar(p, 1);
    if (!p) return;
    const calle = cortar(p, 2);
    if (calle) {
      pintar(m, calle, 'calle');
      const raya = cortar(calle, 6);
      const fina = raya && cortar(raya, 7);
      if (fina) pintar(r, fina, 'raya', encima);
      calle.forEach((a, i) => { const b = calle[(i + 1) % calle.length]; if (Math.abs(a.v[2]) < 1e-9 && Math.abs(b.v[2]) < 1e-9) bordillos.push([a, b]); });
    }
    for (const [k, que] of [[2], [3, 'canto'], [4, 'losa'], [5, 'acera']]) {
      if (que) { const q = cortar(p, k); if (q) pintar(m, q, que); }
      p = cortar(p, k, -1);
      if (!p) return;
    }
    pintar(m, p, 'hierba');
  };
  // Cuadros grandes donde todo es lo mismo, y pequeños donde pasa algo
  const R = c.radio + 45;
  const n = Math.ceil((2 * R) / GRANDE);
  for (let j = 0; j < n; j += 1) {
    for (let i = 0; i < n; i += 1) {
      const [x, z] = [c.x - R + i * GRANDE, c.z - R + j * GRANDE];
      const medio = valores(x + GRANDE / 2, z + GRANDE / 2);
      if (medio[1] > GRANDE || medio[0] > GRANDE) continue;
      const entero = medio[1] < -9 && medio.every((v, k) => k > 5 || Math.abs(v) > 5.2);
      const partes = entero ? 1 : PARTES;
      const paso = GRANDE / partes;
      const red = Array.from({ length: (partes + 1) ** 2 }, (_, k) => { const [a, b] = [x + (k % (partes + 1)) * paso, z + Math.floor(k / (partes + 1)) * paso]; return { x: a, z: b, v: valores(a, b) }; });
      for (let b = 0; b < partes; b += 1) for (let a = 0; a < partes; a += 1) {
        const k = b * (partes + 1) + a;
        const [p, q, s, t] = [red[k], red[k + 1], red[k + partes + 1], red[k + partes + 2]];
        trozo([p, q, t]);
        trozo([p, t, s]);
      }
    }
    if (j % 6 === 0) yield;
  }
  // El canto del bordillo, que mira a la calzada
  const gris = new T.Color('#9c9990');
  for (const [a, b] of bordillos) {
    const l = Math.hypot(b.x - a.x, b.z - a.z);
    if (l < 1e-3) continue;
    const e = 0.05;
    const [x, z] = [(a.x + b.x) / 2, (a.z + b.z) / 2];
    const g = [c.borde(x + e, z) - c.borde(x - e, z), c.borde(x, z + e) - c.borde(x, z - e)];
    const q = Math.hypot(...g) || 1;
    const k = [a, b].flatMap((p) => [calzada, acera].map((alto, h) => m.punto([p.x, alto(p.x, p.z) - (h ? 0 : 0.03), p.z], [-g[0] / q, 0.1, -g[1] / q], gris, CEMENTO, 0.85, [h * 0.14, p.x + p.z])));
    m.i.push(k[0], k[1], k[2], k[1], k[3], k[2]);
  }
}

/** Las rayas: ceda el paso en cada entrada, pasos de cebra y líneas discontinuas. */
function marcas(c, r) {
  const loseta = (x, z, dx, dz, largo, ancho) => {
    const k = [[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([a, b]) => { const [px, pz] = [x + dx * a * largo / 2 - dz * b * ancho / 2, z + dz * a * largo / 2 + dx * b * ancho / 2]; return r.punto([px, c.alto(px, pz) + 0.011, pz], ARRIBA, COLOR.raya, PINTURA, 1, [px, pz]); });
    r.i.push(k[0], k[1], k[2], k[1], k[3], k[2]);
  };
  for (const b of c.brazos) {
    b.p.slice(0, b.calzadas ?? 1).forEach((p) => {
      // Cada medio metro, de dentro afuera
      const pasos = [];
      for (let i = 1; i < p.length; i += 1) { const [u, v] = [p[i - 1], p[i]]; const l = Math.hypot(v[0] - u[0], v[1] - u[1]); for (let t = 0; t < l; t += 0.5) pasos.push([u[0] + ((v[0] - u[0]) * t) / l, u[1] + ((v[1] - u[1]) * t) / l, (v[0] - u[0]) / l, (v[1] - u[1]) / l]); }
      if (c.lejos(pasos[0][0], pasos[0][1]) > c.lejos(pasos.at(-1)[0], pasos.at(-1)[1])) { pasos.reverse(); for (const q of pasos) { q[2] *= -1; q[3] *= -1; } }
      const fuera = pasos.filter(([x, z]) => c.lejos(x, z) > c.fuera && c.limite(x, z) < -0.5);
      if (!fuera.length) return;
      const cebra = b.cebra ? fuera[Math.round(b.cebra * 2)] : null;
      if (cebra) { const [x, z, dx, dz] = cebra; for (let l = -9; l <= 9; l += 1) { const [px, pz] = [x - dz * l, z + dx * l]; if (c.borde(px, pz) < -0.9) loseta(px, pz, dx, dz, 3.6, 0.5); } }
      fuera.forEach(([x, z, dx, dz], i) => { const m = i / 2; if (m > 5 && i % 18 === 0 && !(cebra && Math.abs(m - b.cebra) < 4.5)) loseta(x + dx, z + dz, dx, dz, 3, 0.12); });
      // El ceda, en el lado de los que entran: a la derecha de quien mira a la rotonda
      const [x, z, dx, dz] = fuera[0];
      const a0 = Math.atan2(z - c.z, x - c.x);
      const R = c.fuera + 0.35;
      for (let k = 0; k < 40; k += 1) { const a = a0 - (k * 0.9 + 0.4) / R; const [px, pz] = [c.x + Math.cos(a) * R, c.z + Math.sin(a) * R]; if (c.borde(px, pz) > -0.75 || (px - x) * dz - (pz - z) * dx < 0 || (px - x) * dz - (pz - z) * dx > 5.5) break; loseta(px, pz, -Math.sin(a), Math.cos(a), 0.5, 0.35); }
    });
  }
}

const vuelta = (n, hacer) => Array.from({ length: n + 1 }, (_, i) => hacer((i / n) * Math.PI * 2, i));
/** Anillos del centro afuera: [radio, altura, color, clase]. Cada par seguido es una tira. */
function anillos(m, c, lista, n = 56) {
  for (const [[r0, y0, color, clase], [r1, y1]] of lista) {
    const d = Math.hypot(r1 - r0, y1 - y0) || 1;
    const normal = (a) => { const [s, h] = [(y0 - y1) / d, Math.abs(r1 - r0) / d]; return [Math.cos(a) * s, h, Math.sin(a) * s]; };
    m.tira(vuelta(n, (a) => [[r1, y1], [r0, y0]].map(([q, y]) => { const [x, z] = [c.x + Math.cos(a) * q, c.z + Math.sin(a) * q]; return { p: [x, c.alto(x, z) + y, z], normal: normal(a), color, clase, hueco: 0.95, uv: [x, z] }; })));
  }
}
const seguidos = (l) => l.slice(1).map((b, i) => [l[i], b]);
/** Matas de flor y de seto: bolas bajas y aplastadas. */
function matas(m, c, lista) {
  const bola = new T.IcosahedronGeometry(1, 1);
  lista.forEach(([x, z, r, y, color], i) => m.meter(bola, color, en(c.x + x, c.alto(c.x + x, c.z + z) + y, c.z + z, { gy: suerte(i, 3, 8) * 6 }).multiply(new T.Matrix4().makeScale(r, r * 0.7, r)), SETO, (_, h) => 0.62 + 0.38 * Math.max(0, h)));
}
const conHierba = (m) => { while (m.uv.length < m.puntos * 2) m.uv.push(0, 0); return m; };

/** La del final del Muro: murete blanco, césped y seto por dentro y una plazoleta de losas en el centro, como en la foto aérea. */
function isletaPiles(c, pintura, poner) {
  const m = new Malla();
  const R = c.isla;
  const [blanco, tapa] = ['#d9d8d2', '#e6e5df'];
  anillos(m, c, [...seguidos([[R + 0.06, -0.05, blanco, CEMENTO], [R, 0.5, tapa, CEMENTO], [R - 0.45, 0.5, blanco, CEMENTO], [R - 0.45, 0.3, '#7db244', HIERBA]]), ...seguidos([[R - 0.45, 0.32, '#7db244', HIERBA], [R - 3.4, 0.5, '#7db244', HIERBA], [10.6, 0.46, '#bcb9b0', CEMENTO], [10.4, 0.46, '#a7a498', LOSA], [4.2, 0.48, '#7c7a74', LOSA], [3.7, 0.48, '#a7a498', LOSA], [1.3, 0.49, '#7c7a74', LOSA], [0.01, 0.49]])]);
  poner(conHierba(m).pieza(pintura.suelo), 'asfalto');
  const [v, l] = [new Malla(), []];
  for (let k = 0; k < 64; k += 1) { const a = (k / 64) * Math.PI * 2; if (Math.sin(a * 2 + 0.6) > -0.55) l.push([Math.cos(a) * 12, Math.sin(a) * 12, 0.72 + 0.2 * suerte(k, 1, 4), 0.62, k % 5 ? '#4f7d35' : '#6a8f3c']); }
  matas(v, c, l);
  poner(conHierba(v).pieza(pintura.suelo), 'hito');
}

/** La de El Molinón: una corona de adoquín, césped en loma, flores rojas y blancas y, en el centro, la estatua. */
function isletaMolinon(c, via, pintura, poner) {
  const m = new Malla();
  const R = c.isla;
  const verde = ['#7db244', HIERBA];
  anillos(m, c, [...seguidos([[R + 0.05, -0.04, '#aeaba3', CEMENTO], [R - 0.1, 0.1, '#8d6a5c', ACERA], [R - 1.9, 0.16, '#aeaba3', CEMENTO], [R - 1.95, 0.34, '#bcb9b0', CEMENTO], [R - 2.25, 0.34, ...verde]]),
    ...seguidos([[R - 2.25, 0.33, ...verde], [13, 0.72, ...verde], [8, 1.0, ...verde], [5.9, 1.08, '#5a4636', HIERBA], [3.1, 1.12, '#bcb9b0', CEMENTO], [2.95, 1.2, '#a7a498', LOSA], [0.01, 1.2]])]);
  // El macizo, a gajos rojos y blancos
  poner(conHierba(m).pieza(pintura.suelo), 'asfalto');
  const [v, l] = [new Malla(), []];
  for (let k = 0; k < 132; k += 1) { const a = suerte(k, 1, 51) * Math.PI * 2; const q = 3.5 + 2.1 * Math.sqrt(suerte(k, 2, 51)); l.push([Math.cos(a) * q, Math.sin(a) * q, 0.26 + 0.1 * suerte(k, 3, 51), 1.16, Math.floor((a / (Math.PI * 2)) * 12) % 2 ? '#c3141c' : '#efece4']); }
  matas(v, c, l);
  poner(conHierba(v).pieza(pintura.suelo), 'hito');
  estatua(c, via, pintura, poner);
}

/** A quién mira: a los que llegan por el parque, del Muro. */
const MIRA = Math.atan2(-50, -32);
const [PEANA, GRANDEZA] = [1.5, 1.5];
/** Manuel Preciado celebrando un gol, en bronce. Modelada para el juego a partir de la pose de la estatua que hay junto al estadio. */
function estatua(c, via, pintura, poner) {
  const y = c.alto(c.x, c.z) + 1.2;
  const M = en(c.x, y, c.z, { gy: MIRA });
  const b = new Malla();
  caja(b, M, 0, 0.09, 0, 3.3, 0.18, 3.3, '#b9b5aa', PIEDRA);
  caja(b, M, 0, 0.18 + (PEANA - 0.3) / 2, 0, 1.9, PEANA - 0.3, 1.9, '#a8a397', PIEDRA);
  caja(b, M, 0, PEANA - 0.06, 0, 2.1, 0.12, 2.1, '#c4c0b5', PIEDRA);
  caja(b, M, 0, 0.85, 0.965, 1.1, 0.5, 0.03, '#6b4a26', CHAPA);
  poner(b.pieza(pintura.obra), 'hito');
  const datos = new DataView(via.estatua);
  const [n, caras] = [datos.getUint32(0, true), datos.getUint32(4, true)];
  const sitio = new Int16Array(via.estatua, 8, n * 3);
  const tras = 8 + n * 6;
  const normal = new Int8Array(via.estatua, tras, n * 4);
  const indices = new Uint16Array(via.estatua, Math.ceil((tras + n * 4) / 4) * 4, caras);
  const m = new Malla();
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(Float32Array.from(sitio, (v) => v / 10000), 3));
  g.setAttribute('normal', new T.BufferAttribute(Float32Array.from({ length: n * 3 }, (_, k) => normal[Math.floor(k / 3) * 4 + (k % 3)] / 127), 3));
  g.setIndex(new T.BufferAttribute(indices, 1));
  // El bronce: pardo, más oscuro en los pliegues
  const desde = m.puntos;
  m.meter(g, '#6e5230', en(c.x, y + PEANA, c.z, { gy: MIRA }).multiply(new T.Matrix4().makeScale(GRANDEZA, GRANDEZA, GRANDEZA)), LISO);
  for (let k = 0; k < n; k += 1) m.n[(desde + k) * 4 + 3] = Math.max(0.15, normal[k * 4 + 3] / 127);
  poner(m.pieza(pintura.bronce), 'hito');
}

export function* rotondas(via, pintura, poner) {
  for (const c of via.cruces) {
    const [m, r] = [new Malla(), new Malla()];
    yield* parche(c, m, r);
    marcas(c, r);
    poner(m.pieza(pintura.suelo), 'asfalto');
    poner(r.pieza(pintura.raya), 'raya');
    yield;
  }
  isletaPiles(via.cruces[0], pintura, poner);
  isletaMolinon(via.cruces[1], via, pintura, poner);
  yield;
}
