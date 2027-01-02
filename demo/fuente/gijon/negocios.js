// Los negocios del Muro, cada uno en su sitio. De qué son y por dónde caen, de Overture; los colores, a ojo. Los nombres van cambiados y sin logotipos.
import * as T from '../../../js/terceros/three.module.min.js';
import { CHAPA, LISO, Malla } from '../mallas.js';
import { caja } from '../edificios.js';

/** [metro, rótulo, qué es, fondo, letra, toldo, letra de mano] */
const NEGOCIOS = [
  [80, 'Café San Pablo', 'cafetería', '#4b2b1c', '#f4e6c4', '#7a3f26'],
  [156, 'El Muru', 'comida rápida', '#c8281f', '#fff3d2', '#c8281f'],
  [184, 'Cracovia', 'cócteles', '#16171a', '#d9b45a', '#1d1f24', 1],
  [272, "Fosco's Jolivud", 'costillas y hamburguesas', '#8e1a1c', '#ffe9c0', '#a42123'],
  [300, 'El Náufrago', 'café bar', '#12365e', '#ffffff', '#1b4c80'],
  [396, 'Ambrosio', 'cafetería', '#6b4a2b', '#fbeed2', '#8f6a42', 1],
  [432, 'Tablones', 'surf shop', '#0f7f92', '#ffffff', null],
  [448, 'El Cafetón', 'café', '#2f4a32', '#f2e6c8', '#3c6040'],
  [464, 'Chibuya', 'sushi', '#191919', '#f05a4a', null],
  [536, 'Puerta Rial', 'heladería artesana', '#f3efe6', '#b3273c', '#e9a7b0'],
  [596, 'Lupina', 'mexicano', '#e2672a', '#fff6d8', '#1f8a5b'],
  [660, 'Limbón', 'cervezas', '#20262b', '#f1b93a', null],
  [812, 'Biarrís', 'cafetería', '#1f3f6d', '#f6f1e2', '#2c568f', 1],
  [836, 'México Guapu', 'restaurante', '#1d7a4a', '#ffe9a8', '#c33a2a'],
  [862, 'El Trópico', 'sidrería', '#1f6b3a', '#fff2c4', '#2a8549'],
  [892, 'Reigma', 'helados', '#f4f4f1', '#c22a36', '#d94a52'],
  [910, 'Marisol', 'bar', '#174f86', '#ffffff', '#2467a8'],
  [930, 'Yogurtísimu', 'yogur helado', '#e84d8a', '#ffffff', null],
  [1032, 'El Galión', 'restaurante', '#3a2618', '#e9c982', '#5a3a24'],
  [1078, 'Umamina', 'cocina asiática', '#22272e', '#f4d9a0', null],
  [1176, 'La Pérgula', 'pizzería', '#b32a22', '#ffffff', '#2f7d4a'],
  [1208, 'Hotel Princesa', 'de Asturies', '#20324f', '#f3e3b6', null],
  [1272, 'Straciatela', 'heladería', '#f7efe0', '#6b3d22', '#c99a63'],
  [1320, 'Ciroco', 'surf center', '#111417', '#ffffff', null],
  [1372, 'El Corral', 'churros y chocolate', '#e46f53', '#fff8ea', '#ea8a70'],
  [1420, 'Don Pelayu', 'cafetería', '#2b2f5c', '#f4e7bd', '#3c417c'],
  [1460, 'Topolín', 'trattoria', '#1f7d46', '#ffffff', '#bb2f2a'],
  [1492, 'Búrguer Quin', 'hamburguesas', '#a3361c', '#ffd9a0', '#e07b28'],
  [1552, 'Shivo', 'copas', '#33204f', '#e6c9ff', null],
  [1580, 'Marrío', 'restaurante', '#1a5b78', '#ffffff', '#2b7ea3'],
];
const [LADO, ALTO, COLUMNAS] = [512, 96, 2];
const FILAS = Math.ceil(NEGOCIOS.length / COLUMNAS);

function letras() {
  const lienzo = Object.assign(document.createElement('canvas'), { width: LADO * COLUMNAS, height: ALTO * FILAS });
  const l = lienzo.getContext('2d');
  NEGOCIOS.forEach(([, nombre, que, fondo, letra, , mano], k) => {
    const [x, y] = [(k % COLUMNAS) * LADO, Math.floor(k / COLUMNAS) * ALTO];
    l.fillStyle = fondo;
    l.fillRect(x, y, LADO, ALTO);
    Object.assign(l, { fillStyle: letra, textAlign: 'center', textBaseline: 'middle', font: mano ? 'italic 700 52px Georgia, serif' : '54px "Lilita One", Arial, sans-serif' });
    l.fillText(nombre, x + LADO / 2, y + 37, LADO - 50);
    l.font = '700 22px "Baloo 2", Arial, sans-serif';
    l.fillText(que.toUpperCase(), x + LADO / 2, y + 78, LADO - 60);
  });
  // La pintura de los rótulos aclara: se guardan más oscuros
  l.fillStyle = 'rgba(0, 0, 0, 0.24)';
  l.fillRect(0, 0, lienzo.width, lienzo.height);
  return Object.assign(new T.CanvasTexture(lienzo), { colorSpace: T.NoColorSpace, anisotropy: 8 });
}

/** @param muros las paredes que dan a la calle en la primera fila: { a, b, y, n }; via.en(s, l) → [x, y, z] */
export function* negocios(via, pintura, mat, poner, muros) {
  const [rotulos, obra] = [new Malla(), new Malla()];
  const puestos = [];
  for (const [k, [s, , , fondo, , toldo]] of NEGOCIOS.entries()) {
    const [x, , z] = via.en(s, 20);
    let mejor = null;
    for (const m of muros) {
      const [dx, dz] = [m.b[0] - m.a[0], m.b[1] - m.a[1]];
      const l = Math.hypot(dx, dz);
      if (l < 6) continue;
      const t = Math.min(1 - 3 / l, Math.max(3 / l, ((x - m.a[0]) * dx + (z - m.a[1]) * dz) / (l * l)));
      const [px, pz] = [m.a[0] + dx * t, m.a[1] + dz * t];
      if (puestos.some(([a, b]) => Math.hypot(a - px, b - pz) < 7.5)) continue;
      // De cara a la calle, no a un callejón
      const d = Math.hypot(px - x, pz - z) + (1 - (m.n[0] * m.hacia[0] + m.n[2] * m.hacia[1])) * 40;
      if (!mejor || d < mejor.d) mejor = { d, px, pz, l, m };
    }
    if (!mejor || mejor.d > 30) continue;
    const { px, pz, l, m } = mejor;
    puestos.push([px, pz]);
    const ancho = Math.min(7.4, l - 0.6);
    const M = new T.Matrix4().makeRotationY(Math.atan2(m.n[0], m.n[2])).setPosition(px, m.y, pz);
    caja(obra, M, 0, 3.72, 0.1, ancho + 0.16, 1.5, 0.2, fondo, LISO);
    const [u0, v0] = [(k % COLUMNAS) / COLUMNAS, 1 - (Math.floor(k / COLUMNAS) + 1) / FILAS];
    const [dx, dz] = [new T.Vector3(1, 0, 0).transformDirection(M), new T.Vector3(...m.n)];
    const punto = (q, v) => ({ p: [px + dx.x * q * ancho + dz.x * 0.215, m.y + 3.02 + v * 1.4, pz + dx.z * q * ancho + dz.z * 0.215], uv: [u0 + (q + 0.5) / COLUMNAS, v0 + v / FILAS], normal: m.n });
    rotulos.tira([0, 1].map((v) => [-0.5, 0.5].map((q) => punto(q, v))));
    // Y la banderola, de canto a la fachada: es lo que se lee rodando
    const [desde, saca, alta, sobre] = [1.3, 3, 0.95, 4.75]; // pasados los balcones
    caja(obra, M, 0, sobre + alta / 2, desde + saca / 2, 0.12, alta + 0.1, saca + 0.1, fondo, LISO);
    for (const e of [-1, 1]) {
      const de = (q, v) => ({ p: [px + dz.x * (desde + (e > 0 ? 1 - q : q) * saca) + dx.x * e * 0.07, m.y + sobre + v * alta, pz + dz.z * (desde + (e > 0 ? 1 - q : q) * saca) + dx.z * e * 0.07], uv: [u0 + q / COLUMNAS, v0 + v / FILAS], normal: [dx.x * e, 0, dx.z * e] });
      rotulos.tira([0, 1].map((v) => [0, 1].map((q) => de(q, v))));
    }
    if (toldo) {
      // El toldo, a rayas, con su faldón
      const tiras = Math.round(ancho / 0.58);
      for (let i = 0; i < tiras; i += 1) {
        const q = ((i + 0.5) / tiras - 0.5) * ancho;
        const tela = new T.Matrix4().makeRotationX(0.42).setPosition(q, 2.72, 0.86);
        const N = M.clone().multiply(tela);
        caja(obra, N, 0, 0, 0, ancho / tiras, 0.04, 1.5, i % 2 ? '#f3efe4' : toldo, LISO);
        caja(obra, M, q, 2.3, 1.53, ancho / tiras, 0.24, 0.03, i % 2 ? '#f3efe4' : toldo, LISO);
      }
    }
    // Un par de mesas fuera, si es de sentarse
    if (toldo && k % 2 === 0) for (const e of [-1.5, 1.5]) {
      caja(obra, M, e, 0.72, 2.6, 0.7, 0.04, 0.7, '#e9e7e0', CHAPA);
      caja(obra, M, e, 0.36, 2.6, 0.07, 0.72, 0.07, '#8f9498', CHAPA);
      for (const r of [-1, 1]) { caja(obra, M, e + r * 0.75, 0.45, 2.6, 0.42, 0.05, 0.42, toldo, LISO); caja(obra, M, e + r * 0.95, 0.72, 2.6, 0.04, 0.5, 0.42, toldo, LISO); caja(obra, M, e + r * 0.75, 0.22, 2.6, 0.34, 0.44, 0.34, '#9aa0a3', CHAPA, 0.5); }
    }
  }
  via.negocios = puestos.length;
  poner(obra.pieza(pintura.obra), 'casa');
  poner(rotulos.pieza(mat.crear('CHAPA', { side: T.DoubleSide, defines: { LETRERO: 1 }, uniforms: { atlas: { value: letras() } } })), 'casa');
  yield;
}
