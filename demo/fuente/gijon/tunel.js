// El túnel: bóveda de hormigón, paneles claros a los lados, dos filas de lámparas, guías de luz y señales. La luz la hace su pintura (POR_DENTRO).
import * as T from '../../../js/terceros/three.module.min.js';
import { en, lamina } from '../../../js/dibujo/piezas.js';
import { caja, plano } from '../edificios.js';
import { suerte } from '../azar.js';
import { Malla, PARED, ROTULO } from '../mallas.js';
import { HIERBA } from './pinturas.js';

const [MEDIO, RECTO, ALTO] = [5.2, 3, 6.2];
const [PANEL, BOVEDA, CALZADA, LAMPARA, GUIA, CARTEL, ACERA, RAYA, FUERA] = [0, 1, 2, 3, 4, 5, 6, 7, 8];

/** Los carteles que lucen dentro: SOS, salida hacia un lado y hacia el otro. */
function carteles() {
  return Object.assign(lamina(768, 256, (l, w, h) => {
    l.fillStyle = '#e06a10'; l.fillRect(0, 0, 256, 256);
    l.strokeStyle = '#fff'; l.lineWidth = 10; l.strokeRect(12, 12, 232, 232);
    l.fillStyle = '#fff'; l.textAlign = 'center'; l.font = '700 104px "Baloo 2", sans-serif'; l.fillText('SOS', 128, 165);
    for (const k of [1, 2]) {
      const x = k * 256;
      l.fillStyle = '#0b8a4a'; l.fillRect(x, 0, 256, 256);
      l.strokeStyle = '#fff'; l.lineWidth = 8; l.strokeRect(x + 10, 10, 236, 236);
      l.save(); l.translate(x + 128, 110); if (k === 2) l.scale(-1, 1);
      // Alguien que corre hacia la puerta
      l.lineWidth = 17; l.lineCap = l.lineJoin = 'round'; l.fillStyle = '#fff';
      l.beginPath(); l.arc(2, -62, 17, 0, 7); l.fill();
      for (const p of [[[-8, -34], [-22, 14]], [[-22, 14], [8, 36], [0, 78]], [[-22, 14], [-40, 48], [-74, 54]], [[-8, -34], [24, -10], [46, -22]], [[-8, -34], [-44, -24], [-54, 4]]]) { l.beginPath(); p.forEach(([a, b], i) => l[i ? 'lineTo' : 'moveTo'](a, b)); l.stroke(); }
      l.beginPath(); l.moveTo(54, 112); l.lineTo(92, 112); l.moveTo(78, 98); l.lineTo(94, 112); l.lineTo(78, 126); l.lineWidth = 11; l.stroke();
      l.restore();
    }
    void w; void h;
  }), { colorSpace: T.NoColorSpace });
}

export function* tuneles(via, pintura, poner) {
  const atlas = carteles();
  for (const [cual, b] of via.bocas.entries()) {
    const { x, z, y, dx, dz, largo } = b;
    const giro = Math.atan2(dx, dz);
    /** m: metros desde la boca; l: a la derecha según se entra. */
    const sitio = (m, l, h) => [x + dx * m - dz * l, y + h, z + dz * m + dx * l];
    const mat = pintura.tunel[cual];
    mat.uniforms.atlas = { value: atlas };
    const m = new Malla();
    const perfil = [[MEDIO, 0.15, PANEL], [MEDIO, RECTO, PANEL], ...Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * Math.PI; return [Math.cos(a) * MEDIO, RECTO + Math.sin(a) * (ALTO - RECTO), BOVEDA]; }), [-MEDIO, RECTO, PANEL], [-MEDIO, 0.15, PANEL]];
    const tiras = [[perfil[0], perfil[1]], perfil.slice(2, 15), [perfil[15], perfil[16]]];
    const N = 12;
    for (const t of tiras) m.tira(Array.from({ length: N + 1 }, (_, i) => t.map(([l, h, de]) => ({ p: sitio((i / N) * largo, l, h), normal: (() => { const v = de === PANEL ? [-Math.sign(l), 0] : [-l / MEDIO, -(h - RECTO) / (ALTO - RECTO)]; const q = Math.hypot(...v) || 1; return [(-dz * v[0]) / q, v[1] / q, (dx * v[0]) / q]; })(), color: de === PANEL ? '#d8d5c8' : '#8f8a80', clase: de, uv: [l, (i / N) * largo] }))));
    const llano = (l0, l1, h, color, de, a = 0, c = largo) => m.tira([a, c].map((q) => [l0, l1].map((l) => ({ p: sitio(q, l, h), normal: [0, 1, 0], color, clase: de, uv: [l, q] }))));
    llano(-3.75, 3.75, -0.004, '#6b6a68', CALZADA);
    for (const s of [-1, 1]) {
      llano(s * 3.7, s * MEDIO, 0.15, '#8d8a82', ACERA);
      m.tira([0, largo].map((q) => [0, 0.15].map((h) => ({ p: sitio(q, s * 3.7, h), normal: [dz * s, 0, -dx * s], color: '#a8a59b', clase: ACERA, uv: [s * 3.7, q] }))));
      llano(s * 3.3, s * 3.42, 0.01, '#e8e6de', RAYA);
      // La canaleta de los cables, arriba
      m.tira([0, largo].map((q) => [[s * 4.75, 4.15], [s * 4.45, 4.15], [s * 4.45, 4.3]].map(([l, h]) => ({ p: sitio(q, l, h), normal: [0, -1, 0], color: '#55575a', clase: ACERA, uv: [l, q] }))));
    }
    for (let q = 3; q < largo - 3; q += 9) llano(-0.06, 0.06, 0.01, '#e8e6de', RAYA, q, q + 3.5);
    const cubo = (q, l, h, a, alto, c, color, de) => {
      const M = en(...sitio(q, l, h), { gy: giro });
      const desde = m.puntos;
      m.meter(new T.BoxGeometry(a, alto, c), color, M, de);
      while (m.uv.length < m.puntos * 2) m.uv.push(l, q);
      return desde;
    };
    for (let q = 3.5; q < largo; q += 7) for (const s of [-1, 1]) { cubo(q, s * 2.5, 5.66, 0.5, 0.16, 1.7, '#3c3e40', ACERA); cubo(q, s * 2.5, 5.56, 0.34, 0.05, 1.5, '#ffffff', LAMPARA); }
    for (let q = 6; q < largo; q += 12) for (const s of [-1, 1]) cubo(q, s * (MEDIO - 0.03), 0.85, 0.06, 0.1, 0.34, s > 0 ? '#ffb347' : '#ffe9c0', GUIA);
    // Señales de la pared
    const senal = (q, s, k) => {
      const [u0, u1] = [k / 3 + 0.002, (k + 1) / 3 - 0.002];
      const l = s * (MEDIO - 0.05);
      m.tira([0, 1].map((v) => [-0.36, 0.36].map((e) => ({ p: sitio(q - e * s, l, 2.1 + v * 0.72), normal: [dz * s, 0, -dx * s], color: '#ffffff', clase: CARTEL, uv: [e < 0 ? u0 : u1, v] }))));
    };
    for (let q = 18; q < largo; q += 36) for (const s of [-1, 1]) { senal(q, s, (q < largo / 2) === (s > 0) ? 1 : 2); if (q % 72 === 18) { senal(q + 9, s, 0); cubo(q + 9, s * (MEDIO - 0.12), 1.35, 0.22, 0.8, 0.6, '#c9581a', ACERA); } }
    // La salida, desde la penumbra, es una mancha de luz: lo que hay detrás es otra parte de Asturias y lo pone el otro dibujo
    const corte = perfil.map(([l, h]) => [l, h]);
    m.tira([0, 1].map((k) => corte.map(([l, h]) => ({ p: sitio(largo + 0.3, k ? l : 0, k ? h : 0.1), normal: [-dx, 0, -dz], color: '#ffffff', clase: FUERA, uv: [l, largo] }))));
    m.tira([-MEDIO, MEDIO].map((l) => [-0.2, 0.3].map((h) => ({ p: sitio(largo + 0.3, l, h), normal: [-dx, 0, -dz], color: '#ffffff', clase: FUERA, uv: [l, largo] }))));
    poner(m.pieza(mat), 'tunel');
    yield;
    // Las dos bocas: el portal de hormigón, con sus aletas
    const portal = new Malla();
    /** La aleta que sujeta el monte a cada lado: un muro que baja según se aleja. */
    const ala = (M, s, mira) => {
      const p = [[0.2, -1], [0.2, 7.3], [9.5, 1.1], [9.5, -1]];
      for (const [x, lado] of [[10.9, -1], [11.5, 1]]) plano(portal, M, p.map(([d, h]) => [s * (x + d * 0.28), h, mira * d]), [s * lado, 0, 0], '#a29e93', PARED, 0.9);
      plano(portal, M, [[0.2, 7.3], [9.5, 1.1]].flatMap(([d, h], i) => (i ? [11.7, 10.7] : [10.7, 11.7]).map((x) => [s * (x + d * 0.28), h + 0.06, mira * d])), [0, 1, 0], '#c2beb2', PARED, 1);
    };
    for (const [q, mira] of [[0, -1], [largo, 1]]) {
      const M = en(...sitio(q, 0, 0), { gy: giro });
      const forma = new T.Shape([[-11, -1], [11, -1], [11, 7.2], [7.5, 9], [-7.5, 9], [-11, 7.2]].map((p) => new T.Vector2(...p)));
      forma.holes.push(new T.Path([[-MEDIO, -1], ...Array.from({ length: 17 }, (_, i) => { const a = Math.PI - (i / 16) * Math.PI; return [Math.cos(a) * MEDIO, RECTO + Math.sin(a) * (ALTO - RECTO)]; }), [MEDIO, -1]].map((p) => new T.Vector2(...p))));
      const g = new T.ExtrudeGeometry(forma, { depth: 0.9, bevelEnabled: false });
      portal.meter(g, '#aaa69b', M.clone().multiply(en(0, 0, mira > 0 ? -0.2 : -0.7)), PARED, 0.95);
      caja(portal, M, 0, 9.1, 0, 15.6, 0.3, 1.5, '#c2beb2', PARED);
      for (const s of [-1, 1]) { const w = M.clone().multiply(en(s * 9.2, 8.1, 0, { gz: s * -0.474 })); caja(portal, w, 0, 0.08, 0, 4.1, 0.3, 1.5, '#c2beb2', PARED); ala(M, s, mira); }
      // El cartel de la entrada
      caja(portal, M, 0, 7.5, mira * 0.55, 6.2, 1.1, 0.1, '#1f4f9a', ROTULO);
    }
    poner(portal.pieza(pintura.obra), 'casa');
    // El monte que lleva encima
    const verde = new Malla();
    const ALTOS = [[-34, -1], [-24, 2.6], [-15, 6.4], [-9, 9], [0, 10.2], [9, 9], [15, 6.4], [24, 2.6], [34, -1]];
    const filas = Array.from({ length: 25 }, (_, i) => { const q = (i / 24) * largo; return ALTOS.map(([l, h], k) => { const p = sitio(q, l, h + (k && k < 8 ? 0.9 * (suerte(i, k, 31) - 0.5) + 1.6 * Math.sin((i / 24) * Math.PI) : 0)); if (i === 0 || i === 24) p[1] = y + Math.min(h, 8.9); return { p, color: '#79ad40', clase: HIERBA, uv: [p[0], p[2]] }; }); });
    verde.tira(filas);
    poner(verde.pieza(pintura.suelo), 'casa');
    yield;
  }
}
/** Lo metido que se está en un túnel: 0 fuera, 1 dentro del todo. Y los metros que quedan a la salida más cercana. */
export function dentroDelTunel(via, x, z) {
  for (const b of via.bocas) {
    const [rx, rz] = [x - b.x, z - b.z];
    const m = rx * b.dx + rz * b.dz;
    if (Math.abs(rz * b.dx - rx * b.dz) < 6 && m > -10 && m < b.largo + 10) return { m, sale: b.largo - m, largo: b.largo };
  }
  return null;
}
