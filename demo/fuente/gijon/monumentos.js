// Lo que se levanta a mano, mirando fotos: San Pedro, la Pescadería, la Escalerona y El Molinón. Las plantas, de Overture; las alturas, a ojo.
import * as T from '../../../js/terceros/three.module.min.js';
import { en, lamina } from '../../../js/dibujo/piezas.js';
import { caja, faldon, plano } from '../edificios.js';
import { CHAPA, CRISTAL, LISO, Malla, MADERA, PARED, PIEDRA, TEJA } from '../mallas.js';
import { muro } from './via.js';
import { barandilla } from './suelo.js';

const DORADA = '#cdb283';
const LABRADA = '#dcc69b';
const TEJADO = '#8f4f38';
/** Un arco de medio punto, plano: los puntos de su contorno, de abajo a la izquierda en redondo. */
const arco = (x, y, w, h, z, n = 8) => [[x - w / 2, y, z], [x + w / 2, y, z], ...Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * Math.PI; return [x + (Math.cos(a) * w) / 2, y + h - w / 2 + (Math.sin(a) * w) / 2, z]; })];
/** Una ventana de arco, hundida, con su recerco de piedra. mira: 1 o -1, hacia qué lado de z. */
function ventana(m, M, x, y, w, h, z, mira, { fondo = '#2a3540', clase = CRISTAL, cerco = LABRADA, grueso = 0.28 } = {}) {
  const n = 8;
  const [a, b] = [arco(x, y, w, h, z + 0.02 * mira, n), arco(x, y - grueso * 0.3, w + grueso * 2, h + grueso * 1.3, z + 0.16 * mira, n)];
  plano(m, M, a, [0, 0, mira], fondo, clase, 0.5);
  for (let i = 1; i < a.length; i += 1) plano(m, M, [a[i], a[(i + 1) % a.length], b[(i + 1) % b.length], b[i]], [0, 0, mira], cerco, PIEDRA, 0.95);
}

// ---------- La iglesia de San Pedro ----------

function sanPedro(via, pintura, poner) {
  const m = new Malla();
  // z: del pie de la iglesia hacia el ábside; x: a lo ancho. La torre, a los pies
  const [x0, z0] = [-1791, -938];
  const y = via.en(-52)[1] + 0.1;
  const G = en(x0, y, z0, { gy: Math.atan2(0.85, -0.53) });
  const muroDe = (x, h, z, w, alto, l, c = DORADA) => caja(m, G, x, h + alto / 2, z, w, alto, l, c, PIEDRA, 0.92);
  muroDe(0, 0, 21, 27.5, 0.7, 46, '#a99a78');
  // Las tres naves y el ábside
  muroDe(0, 0, 20, 12, 13, 36);
  for (const s of [-1, 1]) {
    muroDe(s * 9.3, 0, 20.5, 7, 7.2, 33);
    faldon(m, G, [[s * 5.9, 10, 3.6], [s * 13.3, 7.1, 3.6], [s * 13.3, 7.1, 37.4], [s * 5.9, 10, 37.4]], TEJADO);
    faldon(m, G, [[0, 17.6, 1.6], [s * 6.5, 12.9, 1.6], [s * 6.5, 12.9, 38.4], [0, 17.6, 38.4]], TEJADO);
    for (let k = 0; k < 6; k += 1) {
      const z = 6.5 + k * 5.6;
      // Contrafuertes y ventanas de medio punto, en las naves bajas y en la alta
      muroDe(s * 13, 0, z - 2.8, 1, 6.4, 1.1, LABRADA);
      const L = G.clone().multiply(en(0, 0, z, { gy: (s * Math.PI) / 2 }));
      ventana(m, L, 0, 2.4, 1.3, 3.4, 12.8, 1);
      ventana(m, L, 0, 10.3, 1.5, 2.1, 6.02, 1);
    }
    caja(m, G, s * 12.9, 7.05, 20.5, 0.5, 0.35, 33.4, LABRADA, PIEDRA, 1);
    caja(m, G, s * 6.1, 12.75, 20, 0.5, 0.4, 36.6, LABRADA, PIEDRA, 1);
  }
  for (const z of [1.95, 38.05]) plano(m, G, [[-6, 13, z], [6, 13, z], [0, 17.2, z]], [0, 0, z > 20 ? 1 : -1], DORADA, PIEDRA);
  const q = (x, h, z) => G.clone().multiply(en(x, h, z));
  m.meter(new T.CylinderGeometry(5.6, 5.6, 10.5, 14, 1), DORADA, q(0, 5.25, 38), PIEDRA);
  m.meter(new T.ConeGeometry(6.2, 3.6, 14), TEJADO, q(0, 12.3, 38), TEJA);
  for (const s of [-1, 1]) { m.meter(new T.CylinderGeometry(3, 3, 6.4, 10, 1), DORADA, q(s * 9.2, 3.2, 37), PIEDRA); m.meter(new T.ConeGeometry(3.4, 2.1, 10), TEJADO, q(s * 9.2, 7.45, 37), TEJA); }
  for (const a of [-0.9, 0, 0.9]) ventana(m, q(0, 0, 38).multiply(en(0, 0, 0, { gy: a })), 0, 3.6, 1.2, 4.4, 5.55, 1);
  // La fachada de los pies: portada, óculo y pórtico
  muroDe(0, 0, 1.6, 26, 7.6, 1.2);
  ventana(m, G, 0, 0.7, 3.2, 5.2, 1, -1, { fondo: '#4b3222', clase: MADERA, grueso: 0.75 });
  for (const s of [-1, 1]) ventana(m, G, s * 8.5, 1.8, 1.6, 3.4, 1, -1);
  // La torre: cuadrada, con dos cuerpos de campanas, balaustrada y aguja de piedra
  const tx = 9.3;
  const tz = 1.5;
  const W = 7.4;
  muroDe(tx, 0, tz, W, 27, W);
  muroDe(tx, 0, tz, W + 0.9, 1.4, W + 0.9, '#b9a47a');
  for (const h of [9.5, 16.4, 21.6]) muroDe(tx, h, tz, W + 0.55, 0.4, W + 0.55, LABRADA);
  for (const a of [0, 1, 2, 3]) {
    const L = G.clone().multiply(en(tx, 0, tz, { gy: (a * Math.PI) / 2 }));
    for (const s of [-1, 1]) { caja(m, L, s * (W / 2 - 0.35), 13.4, W / 2 + 0.1, 0.9, 26.8, 0.5, LABRADA, PIEDRA, 0.95); ventana(m, L, s * 1.35, 17.4, 1.5, 3.5, W / 2, 1, { fondo: '#15130f', clase: LISO }); ventana(m, L, s * 1.35, 22.6, 1.5, 3.4, W / 2, 1, { fondo: '#15130f', clase: LISO }); }
    ventana(m, L, 0, 11, 1.1, 3.2, W / 2, 1);
    ventana(m, L, 0, 4, 1.0, 2.6, W / 2, 1);
    for (let k = -3; k <= 3; k += 1) caja(m, L, k * 1.05, 28.1, W / 2 + 0.1, 0.24, 1, 0.24, LABRADA, PIEDRA);
    caja(m, L, 0, 28.7, W / 2 + 0.1, W + 0.5, 0.25, 0.4, LABRADA, PIEDRA);
    // Pináculos en las esquinas
    const P = L.clone().multiply(en(W / 2, 0, W / 2));
    caja(m, P, 0, 28.6, 0, 1, 2.4, 1, LABRADA, PIEDRA);
    m.meter(new T.ConeGeometry(0.72, 2.6, 4, 1), LABRADA, P.clone().multiply(en(0, 31.1, 0, { gy: Math.PI / 4 })), PIEDRA);
  }
  muroDe(tx, 27, tz, W + 0.9, 0.55, W + 0.9, LABRADA);
  muroDe(tx, 27.5, tz, 5.6, 2.4, 5.6);
  m.meter(new T.ConeGeometry(4, 11.5, 8, 1), '#bca57a', q(tx, 35.6, tz), PIEDRA);
  for (const h of [32.6, 35.4]) m.meter(new T.CylinderGeometry((41.5 - h) * 0.35, (41.5 - h) * 0.37, 0.3, 8), LABRADA, q(tx, h, tz), PIEDRA);
  caja(m, q(tx, 42.4, tz), 0, 0, 0, 0.1, 2.4, 0.1, '#3c3c3c', CHAPA);
  caja(m, q(tx, 42.8, tz), 0, 0, 0, 0.9, 0.1, 0.1, '#3c3c3c', CHAPA);
  poner(m.pieza(pintura.obra), 'casa');
  // La explanada que la rodea, con su escalinata
  const e = new Malla();
  for (let k = 0; k < 4; k += 1) caja(e, G, 0, 0.08 + k * 0.15, -1.9 + k * 0.38, 9 - k * 0.5, 0.16, 4 - k * 0.5, '#b5a98c', PIEDRA);
  poner(e.pieza(pintura.obra), 'casa');
}

// ---------- La Pescadería ----------

function pescaderia(via, pintura, poner) {
  const m = new Malla();
  const P = [[-1912, -847], [-1908, -813], [-1883, -805], [-1880, -808], [-1879, -816], [-1881, -834], [-1886, -850]];
  const y = via.calzada(-1890, -830, 200).y + 0.1;
  const H = 9.4;
  for (let i = 0; i < P.length; i += 1) {
    const [a, b] = [P[i], P[(i + 1) % P.length]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    // Por si vienen al revés, se mira hacia fuera del centro
    const [cx, cz] = [-1896, -829];
    const mitad = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    let g = Math.atan2(b[1] - a[1], -(b[0] - a[0]));
    if (Math.sin(g) * (mitad[0] - cx) + Math.cos(g) * (mitad[1] - cz) < 0) g += Math.PI;
    const M = en(mitad[0], y, mitad[1], { gy: g });
    caja(m, M, 0, H / 2 - 0.5, -0.4, l + 0.2, H + 1, 0.8, '#c3bda9', PIEDRA, 0.95);
    caja(m, M, 0, 0.5, 0.1, l + 0.5, 1, 0.5, '#8f8b7e', PIEDRA, 0.8);
    caja(m, M, 0, H - 1.1, 0.15, l + 0.7, 0.35, 0.7, '#d2ccb8', PIEDRA, 1);
    caja(m, M, 0, H + 0.2, 0, l + 0.5, 0.9, 0.5, '#cbc5b1', PIEDRA, 1);
    const n = Math.floor(l / 5);
    for (let k = 0; k < n; k += 1) {
      const x = (k - (n - 1) / 2) * (l / Math.max(1, n));
      ventana(m, M, x, 1.1, 3.1, 6.1, 0, 1, { fondo: '#3f6d60', cerco: '#d8d2be', grueso: 0.36 });
      for (const u of [-0.75, 0, 0.75]) caja(m, M, x + u, 3.7, 0.1, 0.09, 5, 0.1, '#2f4f46', CHAPA);
      for (const v of [2.6, 4.2, 5.7]) caja(m, M, x, v, 0.1, 3, 0.09, 0.1, '#2f4f46', CHAPA);
    }
  }
  plano(m, new T.Matrix4(), P.map(([x, z]) => [x, y + H, z]), [0, 1, 0], '#a7a49a', PARED, 1);
  poner(m.pieza(pintura.obra), 'casa');
}

// ---------- La Escalerona ----------

function reloj() {
  return Object.assign(lamina(256, 256, (l) => {
    l.fillStyle = '#f2efe4'; l.beginPath(); l.arc(128, 128, 126, 0, 7); l.fill();
    l.strokeStyle = '#26282a'; l.lineWidth = 8; l.beginPath(); l.arc(128, 128, 120, 0, 7); l.stroke();
    for (let k = 0; k < 12; k += 1) { const a = (k / 12) * 6.2832; l.lineWidth = k % 3 ? 7 : 13; l.beginPath(); l.moveTo(128 + Math.sin(a) * 92, 128 - Math.cos(a) * 92); l.lineTo(128 + Math.sin(a) * 111, 128 - Math.cos(a) * 111); l.stroke(); }
    for (const [a, r, w] of [[5.34, 58, 13], [1.05, 90, 8]]) { l.lineWidth = w; l.beginPath(); l.moveTo(128, 128); l.lineTo(128 + Math.sin(a) * r, 128 - Math.cos(a) * r); l.stroke(); }
  }), { colorSpace: T.NoColorSpace });
}
function escalerona(via, pintura, mat, poner) {
  const [m, d] = [new Malla(), new Malla()];
  const s = via.ficha.escaleras[3];
  const l0 = muro(s) - 0.4;
  const g = via.rumboEn(s);
  const [cx, yTop, cz] = via.en(s, l0 - 5, 0.14);
  const pie = Math.max(0.4, via.playa(cx, cz));
  // Un mirador redondo y dos tramos en curva que bajan a la arena
  m.meter(new T.CylinderGeometry(7.5, 7.9, yTop - pie + 2, 36, 1), '#c9c2ae', en(cx, (yTop + pie) / 2 - 1, cz), PIEDRA);
  m.meter(new T.CylinderGeometry(7.9, 7.9, 0.35, 36, 1), '#d8d1bd', en(cx, yTop - 0.15, cz), PIEDRA);
  const P = 24;
  for (const lado of [-1, 1]) {
    for (let i = 0; i < P; i += 1) {
      const a = lado * (1.25 - i * 0.034) ;
      const r = 9.6;
      const h = yTop - ((i + 1) * (yTop - pie)) / P;
      const ang = g - Math.PI / 2 * 0 + a;
      const [x, z] = [cx + Math.sin(ang + Math.PI / 2) * r, cz + Math.cos(ang + Math.PI / 2) * r];
      caja(m, en(x, h - 2, z, { gy: ang }), 0, 0, 0, 3.4, 4, 0.42, i % 2 ? '#bdb6a2' : '#c6bfab', PIEDRA);
    }
  }
  const N = 20;
  for (let i = 0; i < N; i += 1) { const [p, q] = [i, i + 1].map((k) => { const a = g + Math.PI / 2 - 1.45 + (2.9 * k) / N; return [cx + Math.sin(a) * 7.6, yTop, cz + Math.cos(a) * 7.6]; }); barandilla(d, p, q); }
  // La columna del reloj
  const C = en(cx, yTop, cz, { gy: g });
  caja(m, C, 0, 0.5, 0, 2.6, 1, 2.6, '#bcb5a1', PIEDRA);
  caja(m, C, 0, 7.5, 0, 1.55, 14, 1.55, '#d5ceba', PIEDRA);
  for (const e of [-1, 1]) for (const [a, b] of [[e, 0], [0, e]]) caja(m, C, a * 0.8, 7.2, b * 0.8, a ? 0.12 : 0.5, 13, b ? 0.12 : 0.5, '#e2dcc9', PIEDRA);
  caja(m, C, 0, 14.7, 0, 1.95, 0.35, 1.95, '#e2dcc9', PIEDRA);
  caja(m, C, 0, 15.9, 0, 1.8, 2.1, 1.8, '#d5ceba', PIEDRA);
  caja(m, C, 0, 17.05, 0, 2.1, 0.25, 2.1, '#e2dcc9', PIEDRA);
  poner(m.pieza(pintura.obra), 'casa');
  poner(d.pieza(pintura.cosa), 'hito');
  const r = new Malla();
  for (let k = 0; k < 4; k += 1) { const M = C.clone().multiply(en(0, 15.9, 0, { gy: (k * Math.PI) / 2 })); const q = (x, y) => new T.Vector3(x, y, 0.92).applyMatrix4(M).toArray(); r.tira([-1, 1].map((v) => [-1, 1].map((u) => ({ p: q(u * 0.8, v * 0.8), normal: new T.Vector3(0, 0, 1).transformDirection(M).toArray(), uv: [(u + 1) / 2, (v + 1) / 2] })))); }
  poner(r.pieza(mat.crear('CHAPA', { side: T.DoubleSide, transparent: true, defines: { LETRERO: 1 }, uniforms: { atlas: { value: reloj() } } })), 'hito');
}

// ---------- El Molinón ----------

const GRISES = ['#3f4448', '#4d5358', '#5f656a', '#33383b', '#74797d', '#474d51'];
function rotuloMolinon() {
  return Object.assign(lamina(1024, 128, (l, w, h) => {
    l.fillStyle = '#c3141c'; l.fillRect(0, 0, w, h);
    l.fillStyle = '#ffffff'; l.textAlign = 'center'; l.textBaseline = 'middle'; l.font = '400 96px "Lilita One", sans-serif';
    l.fillText('EL MOLINÓN', w / 2, h / 2 + 6);
  }), { colorSpace: T.NoColorSpace });
}
function* molinon(via, pintura, mat, poner) {
  const bruto = via.ficha.estadio;
  const Y = 6.7;
  // La planta, redondeada y repartida cada siete metros
  const casco = (() => { const p = [...bruto].sort((a, b) => a[0] - b[0] || a[1] - b[1]); const giro = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); const medio = (l) => { const q = []; for (const v of l) { while (q.length > 1 && giro(q.at(-2), q.at(-1), v) <= 0) q.pop(); q.push(v); } return q.slice(0, -1); }; return [...medio(p), ...medio([...p].reverse())]; })();
  const curva = new T.CatmullRomCurve3(casco.map(([x, z]) => new T.Vector3(x, 0, z)), true, 'centripetal', 0.5);
  const largo = curva.getLength();
  const N = Math.round(largo / 7);
  const p = curva.getSpacedPoints(N).slice(0, N);
  const c = p.reduce((s, v) => s.addScaledVector(v, 1 / N), new T.Vector3());
  const hacia = (v, k) => { const d = v.clone().sub(c); const r = d.length(); return v.clone().addScaledVector(d, k / r); };
  const [a, b] = [new Malla(), new Malla()];
  const tri = (m, q, color, clase, fuera = null, hueco = 0.95) => { const n = new T.Vector3().crossVectors(q[1].clone().sub(q[0]), q[2].clone().sub(q[0])).normalize(); if (fuera && n.dot(fuera) < 0) n.negate(); const d = m.puntos; const t = new T.Color(color); for (const v of q) m.punto(v.toArray(), n.toArray(), t, clase, hueco); m.i.push(d, d + 1, d + 2); };
  const alto = (v, h) => new T.Vector3(v.x, Y + h, v.z);
  // Las chapas de la fachada, en triángulos, que salen hacia fuera según suben
  const filas = [[4.6, 0.4], [10.5, 1.6], [16.5, 2.7], [22.5, 3.6]];
  for (let i = 0; i < N; i += 1) {
    const [u, v] = [p[i], p[(i + 1) % N]];
    const fuera = hacia(u, 1).sub(u).add(hacia(v, 1).sub(v)).normalize();
    for (let f = 0; f < filas.length - 1; f += 1) {
      const [[h0, e0], [h1, e1]] = [filas[f], filas[f + 1]];
      const hunde = ((i * 7 + f * 5) % 4) * 0.28;
      const q = [alto(hacia(u, e0), h0), alto(hacia(v, e0), h0), alto(hacia(u, e1 + hunde * (f < 2 ? 1 : 0)), h1), alto(hacia(v, e1), h1)];
      const g = (k) => GRISES[(i * 5 + f * 3 + k * 2) % GRISES.length];
      if ((i + f) % 2) { tri(a, [q[0], q[1], q[2]], g(0), CHAPA, fuera); tri(a, [q[1], q[3], q[2]], g(1), CHAPA, fuera); } else { tri(a, [q[0], q[1], q[3]], g(0), CHAPA, fuera); tri(a, [q[0], q[3], q[2]], g(1), CHAPA, fuera); }
    }
    // Abajo, cristal retranqueado, puertas rojas y pilares
    const [d0, d1] = [hacia(u, -2.2), hacia(v, -2.2)];
    for (const [q0, q1, q2, q3, color, clase] of [[alto(d0, -1.5), alto(d1, -1.5), alto(d0, 4.7), alto(d1, 4.7), i % 4 === 1 ? '#7d0d12' : '#2b3135', i % 4 === 1 ? CHAPA : CRISTAL], [alto(d0, 4.6), alto(d1, 4.6), alto(hacia(u, 0.5), 4.6), alto(hacia(v, 0.5), 4.6), '#77797a', PARED]]) { tri(a, [q0, q1, q2], color, clase, clase === PARED ? new T.Vector3(0, -1, 0) : fuera, 0.55); tri(a, [q1, q3, q2], color, clase, clase === PARED ? new T.Vector3(0, -1, 0) : fuera, 0.55); }
    const pilar = hacia(u, -0.2);
    caja(a, en(pilar.x, Y, pilar.z, { gy: Math.atan2(fuera.x, fuera.z) }), 0, 1.8, 0, 0.7, 6, 0.7, '#a9abab', PARED, 0.8);
    // La cubierta, hacia dentro, y la grada roja y blanca
    const r = (w, k) => w.clone().lerp(c, k);
    const techo = [alto(hacia(u, 4.6), 23.2), alto(hacia(v, 4.6), 23.2), alto(r(u, 0.30), 26), alto(r(v, 0.30), 26)];
    tri(b, [techo[0], techo[1], techo[2]], '#8fa0ab', CHAPA, new T.Vector3(0, 1, 0), 1); tri(b, [techo[1], techo[3], techo[2]], '#8496a2', CHAPA, new T.Vector3(0, 1, 0), 1);
    const canto = [alto(hacia(u, 4.6), 22.4), alto(hacia(v, 4.6), 22.4), techo[0], techo[1]];
    tri(a, [canto[0], canto[1], canto[2]], '#c9cdcf', CHAPA, fuera); tri(a, [canto[1], canto[3], canto[2]], '#c9cdcf', CHAPA, fuera);
    const grada = [alto(r(u, 0.06), 17), alto(r(v, 0.06), 17), alto(r(u, 0.42), 1), alto(r(v, 0.42), 1)];
    const t = i % 3 ? '#b3161d' : '#e9e6e0';
    tri(b, [grada[0], grada[1], grada[2]], t, LISO, new T.Vector3(0, 1, 0), 0.6); tri(b, [grada[1], grada[3], grada[2]], t, LISO, new T.Vector3(0, 1, 0), 0.6);
  }
  const cesped = p.map((v) => v.clone().lerp(c, 0.42));
  for (let i = 0; i < N; i += 1) tri(b, [alto(cesped[i], 0.9), alto(cesped[(i + 1) % N], 0.9), alto(c, 0.9)], '#4f8f35', LISO, new T.Vector3(0, 1, 0));
  poner(a.pieza(pintura.obra), 'casa');
  poner(b.pieza(pintura.obra), 'casa');
  yield;
  // El rótulo, hacia la rotonda: el trozo de fachada que mejor la mira
  let mejor = 0;
  for (let i = 0; i < N; i += 1) if (p[i].length() < p[mejor].length()) mejor = i;
  const v = p[mejor];
  const u = p[(mejor + 1) % N];
  const fuera = new T.Vector3(v.z - u.z, 0, u.x - v.x).normalize();
  if (fuera.dot(v.clone().sub(c)) < 0) fuera.negate();
  const M = en((v.x + u.x) / 2 + fuera.x * 4.9, Y + 19.2, (v.z + u.z) / 2 + fuera.z * 4.9, { gy: Math.atan2(fuera.x, fuera.z) });
  const r = new Malla();
  r.tira([-1, 1].map((e) => [-1, 1].map((w) => ({ p: new T.Vector3(w * 11, e * 1.4, 0).applyMatrix4(M).toArray(), normal: fuera.toArray(), uv: [(w + 1) / 2, (e + 1) / 2] }))));
  poner(r.pieza(mat.crear('CHAPA', { side: T.DoubleSide, defines: { LETRERO: 1 }, uniforms: { atlas: { value: rotuloMolinon() } } })), 'casa');
  const s = new Malla();
  caja(s, M, 0, 0, -0.9, 22.4, 3.1, 1.6, '#3a3d40', CHAPA);
  poner(s.pieza(pintura.obra), 'casa');
  yield;
}

export function* monumentos(via, pintura, mat, poner) {
  sanPedro(via, pintura, poner); yield;
  pescaderia(via, pintura, poner); yield;
  escalerona(via, pintura, mat, poner); yield;
  yield* molinon(via, pintura, mat, poner);
}
/** Los edificios de la lista que sobran, porque van a mano. */
export function aMano(x, z) {
  return (x > -1803 && x < -1738 && z > -985 && z < -915) || (x > -1916 && x < -1878 && z > -852 && z < -803) || (x > 0 && x < 185 && z > 20 && z < 190 && Math.hypot(x - 85, z - 105) < 75);
}
