// Lo que sale en las bromas al rodar, hecho a piezas: la nube, el trasgu, el bocadillo, el helicóptero… Solo formas: quien las mueve es rodando.js.
// Ejes de cada cosa: +z hacia delante, +y arriba y +x a su izquierda.
import * as T from '../../terceros/three.module.min.js';
import { bola, curvo, ensamblar, palo, tono } from '../juguete.js';
import { en, lamina, LETRA } from '../piezas.js';
import { esfera, mezclar, redondeo, torneado } from '../torno.js';

const [BLANCO, NEGRO, GRIS, CLARO, ROJO, AMARILLO, AZUL, VERDE, TABLA, PAN, CARNE, GOMA] =
  ['#fffdf6', '#1b1e24', '#6f7884', '#c3ccd6', '#d8342b', '#ffc83d', '#2a86e0', '#3f9b3c', '#b98247', '#d99a4a', '#b3322b', '#22262d'].map(tono);
const deLado = (hacer) => [-1, 1].flatMap(hacer);
const huevo = (x, y, z, a, b, c, color, giros = {}, detalle = 16) => [esfera(a, b, c, detalle, Math.ceil(detalle * 0.7)), color, en(x, y, z, giros)];
const caja = (x, y, z, w, h, d, color, giros = {}) => [new T.BoxGeometry(w, h, d), color, en(x, y, z, giros)];
const rosca = (x, y, z, radio, grueso, color, giros = {}) => [new T.TorusGeometry(radio, grueso, 8, 28), color, en(x, y, z, giros)];
const rulo = (x, y, z, radio, alto, color, giros = {}, lados = 20) => [new T.CylinderGeometry(radio, radio, alto, lados), color, en(x, y, z, giros)];
const ojos = (x, y, z, r) => deLado((k) => [bola(r, BLANCO, en(x * k, y, z), 12), bola(r * 0.55, NEGRO, en(x * k * 0.92, y, z + r * 0.65), 10)]);

export const TRASTOS = {
  /** Gorda, gris y con mala idea. Lleva sombrerón, como los que mandan en las nubes. */
  nube: () => {
    const [NUBE, SOMBRA] = [tono('#8d99a8'), tono('#74808f')];
    return [
      ...[[0, 0, 0, 0.4], [0.36, -0.04, 0, 0.29], [-0.37, -0.03, 0, 0.3], [0.17, 0.15, -0.05, 0.3], [-0.17, 0.16, -0.05, 0.28], [0.6, -0.1, 0, 0.17], [-0.6, -0.09, 0, 0.18]].map(([x, y, z, r]) => [esfera(r, r * 0.82, r * 0.85, 22, 14), (p) => (p.y < -0.08 ? SOMBRA : NUBE), en(x, y, z)]),
      // La cara va por los dos lados, que de frente y de espaldas se la vea
      ...deLado((k) => [...ojos(0.12, 0.05, 0.34, 0.055), ...deLado((x) => [palo([0.04 * x, 0.12, 0.38], [0.2 * x, 0.18, 0.34], 0.014, 0.014, NEGRO)]), [curvo([[-0.1, -0.11, 0.33], [0, -0.07, 0.36], [0.1, -0.11, 0.33]], () => 0.014, 10, 8), NEGRO]]
        .map(([f, c, m]) => [f, c, en(0, 0, 0, { gy: k > 0 ? 0 : Math.PI }).multiply(m ?? new T.Matrix4())])),
      [torneado(0, 0.04, (v) => 0.42 * redondeo(v, 0.3, 0.3) ** 0.3, { vueltas: 28, anillos: 6 }), NEGRO, en(0, 0.36, -0.03, { gz: 0.07 })],
      [torneado(0, 0.24, (v) => redondeo(v, 0.02, 0.3) * mezclar(0.21, 0.17, v), { vueltas: 24, anillos: 12 }), NEGRO, en(0, 0.38, -0.03, { gz: 0.07 })],
    ];
  },

  /** El trasgu, sentado: gorro colorado, orejas grandes y cara de haber sido él. */
  trasgu: () => {
    const [TEZ, ROPA] = [tono('#7a4d2c'), ROJO];
    return [
      [torneado(0, 0.22, (v) => redondeo(v, 0.2, 0.4) * mezclar(0.085, 0.065, v), { vueltas: 18, anillos: 12 }), ROPA], huevo(0, 0.29, 0.01, 0.085, 0.08, 0.08, TEZ),
      huevo(0, 0.285, 0.095, 0.018, 0.018, 0.035, tono('#8f5a34')), ...ojos(0.032, 0.31, 0.07, 0.017), [curvo([[-0.045, 0.262, 0.07], [0, 0.245, 0.086], [0.045, 0.262, 0.07]], () => 0.008, 8, 6), BLANCO],
      ...deLado((x) => [huevo(0.105 * x, 0.31, -0.01, 0.05, 0.022, 0.014, TEZ, { gz: 0.5 * x }, 10), palo([0.045 * x, 0.02, 0.03], [0.09 * x, 0.0, 0.17], 0.03, 0.024, NEGRO), palo([0.09 * x, 0.0, 0.17], [0.1 * x, -0.13, 0.17], 0.024, 0.02, NEGRO), huevo(0.1 * x, -0.14, 0.2, 0.025, 0.02, 0.05, TABLA)]),
      [torneado(0, 0.2, (v) => mezclar(0.088, 0.008, v ** 0.8), { vueltas: 18, anillos: 10 }), ROPA, en(0, 0.335, -0.005, { gx: -0.35 })], bola(0.018, AMARILLO, en(0, 0.52, -0.075), 8),
    ];
  },
  brazoTrasgu: () => [palo([0, 0, 0], [0, 0.17, 0], 0.024, 0.02, ROJO), bola(0.026, tono('#7a4d2c'), en(0, 0.185, 0), 10)],

  /** De chorizo, y de media barra. */
  bocadillo: () => [
    [new T.CapsuleGeometry(0.036, 0.17, 6, 14), PAN, en(0, 0.02, 0, { gz: Math.PI / 2, sz: 1.15 })], [new T.CapsuleGeometry(0.034, 0.17, 6, 14), tono('#e6b468'), en(0, -0.022, 0, { gz: Math.PI / 2, sz: 1.15 })],
    ...[-0.08, -0.03, 0.02, 0.07].map((x) => rulo(x, 0, 0.012, 0.04, 0.014, CARNE, { gz: 0.25 }, 12)),
  ],

  /** Lo que va comiendo, de menos a más. Todas miran a +z, que es donde tiene la boca. */
  galleta: () => [rulo(0, 0.05, 0, 0.055, 0.016, tono('#c98a45'), { gx: Math.PI / 2 }), ...[[0.02, 0.07], [-0.025, 0.055], [0.005, 0.025], [0.03, 0.035]].flatMap(([x, y]) => deLado((k) => [bola(0.008, tono('#4a2a18'), en(x, y, 0.008 * k), 6)]))],
  gel: () => [caja(0, 0.06, 0, 0.055, 0.12, 0.02, tono('#ff7eb6')), caja(0, 0.06, 0, 0.057, 0.04, 0.022, BLANCO), caja(0, 0.135, 0, 0.022, 0.04, 0.012, CLARO)],
  bizcocho: () => [caja(0, 0.075, 0, 0.17, 0.09, 0.12, tono('#efc873')), caja(0, 0.125, 0, 0.175, 0.02, 0.125, tono('#a8642c')), ...[-0.05, 0, 0.05].map((x) => huevo(x, 0.138, 0, 0.018, 0.008, 0.03, BLANCO, {}, 8))],
  filete: () => [[esfera(0.19, 0.13, 0.022, 26, 16), (p) => tono(Math.abs(Math.sin((p.x + p.y) * 42)) < 0.3 ? '#4a2416' : '#8a4a2c'), en(0, 0.13, 0)], huevo(0.13, 0.19, 0, 0.07, 0.03, 0.024, tono('#f3dfc4'), { gz: -0.6 }), palo([-0.05, 0, 0], [-0.12, 0.08, 0], 0.014, 0.014, BLANCO)],
  cachopoEnMano: () => [[esfera(0.31, 0.2, 0.045, 34, 22), (p) => tono(Math.sin(p.x * 70) + Math.sin(p.y * 83 + p.x * 31) > 0.7 ? '#b8762c' : '#d99a3e'), en(0, 0.2, 0)], rosca(0, 0.2, 0, 0.2, 0.014, tono('#f7d36a'), { sx: 1.5, sy: 0.97 })],
  huevos: () => [
    rulo(0, 0.03, 0, 0.26, 0.022, BLANCO, {}, 34), rosca(0, 0.04, 0, 0.245, 0.014, AZUL, { gx: Math.PI / 2 }), ...deLado((x) => [huevo(0.09 * x, 0.05, 0.08, 0.085, 0.016, 0.07, BLANCO), bola(0.036, tono('#ffb020'), en(0.09 * x, 0.062, 0.08), 12)]),
    ...Array.from({ length: 16 }, (_, i) => caja(-0.14 + (i % 6) * 0.055, 0.06 + (i % 3) * 0.028, -0.1 + (i % 2) * 0.05, 0.028, 0.028, 0.14, tono('#f2c14e'), { gy: i * 1.3, gx: 0.2 * (i % 3) })),
  ],
  pota: () => [
    [torneado(0, 0.26, (v) => redondeo(v, 0.12, 0.02) * 0.21, { vueltas: 30, anillos: 14 }), tono('#c0392b')], rosca(0, 0.255, 0, 0.2, 0.016, GOMA, { gx: Math.PI / 2 }), huevo(0, 0.25, 0, 0.19, 0.035, 0.19, tono('#d9793a')),
    ...deLado((x) => [rosca(0.22 * x, 0.18, 0, 0.045, 0.014, GOMA)]), ...Array.from({ length: 12 }, (_, i) => huevo(Math.sin(i * 2.4) * 0.13, 0.28, Math.cos(i * 2.4) * 0.13, 0.03, 0.018, 0.02, BLANCO, { gy: i }, 8)),
    [new T.CapsuleGeometry(0.03, 0.1, 5, 12), CARNE, en(0.04, 0.295, 0.03, { gz: 1.4 })], [new T.CapsuleGeometry(0.03, 0.08, 5, 12), tono('#2a1614'), en(-0.05, 0.295, -0.03, { gx: 1.4 })], palo([-0.05, 0.24, 0.08], [-0.2, 0.5, 0.14], 0.012, 0.016, TABLA),
  ],

  /** El radar de mano, para la derecha. */
  pistola: () => [caja(0, 0.02, 0.06, 0.07, 0.09, 0.2, NEGRO), rulo(0, 0.02, 0.17, 0.045, 0.04, GRIS, { gx: Math.PI / 2 }), palo([0, 0, 0.02], [0, -0.11, 0], 0.022, 0.02, NEGRO)],
  radar: () => [
    rulo(0, 0.75, 0, 0.055, 1.5, GRIS), caja(0, 1.7, 0, 0.42, 0.5, 0.34, tono('#8f98a3')), caja(0, 1.96, 0, 0.48, 0.05, 0.42, GRIS), caja(0, 1.7, 0.175, 0.34, 0.4, 0.02, NEGRO),
    rulo(-0.06, 1.77, 0.19, 0.07, 0.04, CLARO, { gx: Math.PI / 2 }), caja(0.09, 1.6, 0.19, 0.12, 0.1, 0.02, AMARILLO), ...deLado((x) => [bola(0.022, BLANCO, en(0.04 * x - 0.06, 1.87, 0.19), 8)]),
  ],

  mosca: () => [huevo(0, 0, 0, 0.02, 0.019, 0.03, NEGRO, {}, 10), bola(0.016, CARNE, en(0.009, 0.006, 0.027), 8), bola(0.016, CARNE, en(-0.009, 0.006, 0.027), 8), ...deLado((x) => [huevo(0.026 * x, 0.016, -0.008, 0.024, 0.004, 0.014, CLARO, { gz: 0.3 * x }, 8)])],
  /** La boca abierta y los ojos como platos, para la cabeza sin agrandar. */
  susto: () => [huevo(0, -0.071, 0.083, 0.024, 0.03, 0.014, tono('#5a1512')), huevo(0, -0.089, 0.09, 0.014, 0.008, 0.008, tono('#e0776c'), {}, 10), ...deLado((x) => [palo([0.02 * x, 0.052, 0.103], [0.055 * x, 0.064, 0.09], 0.005, 0.004, tono('#4a3020'))])],
  lengua: () => [huevo(0.012, -0.098, 0.093, 0.013, 0.034, 0.008, tono('#e0607a'), { gx: -0.12 }, 12)],

  /** Con casco, que para adelantar hay que ir protegido. */
  caracol: () => {
    const CUERPO = tono('#d9b98a');
    const concha = Array.from({ length: 26 }, (_, i) => { const a = i * 0.52; const r = 0.17 * (1 - i / 30); return [0, 0.25 + Math.sin(a) * r * 0.62, -0.05 + Math.cos(a) * r * 0.62]; });
    return [
      [curvo([[0, 0.05, -0.36], [0, 0.055, -0.05], [0, 0.07, 0.2], [0, 0.2, 0.31], [0, 0.29, 0.33]], (t) => mezclar(0.02, 0.066, Math.min(1, t * 3)), 26, 14), CUERPO],
      huevo(0, 0.25, -0.05, 0.1, 0.18, 0.18, tono('#9a5a30')), [curvo(concha, (t) => mezclar(0.06, 0.02, t), 60, 10), tono('#c98248'), en(0.055, 0, 0)], [curvo(concha, (t) => mezclar(0.06, 0.02, t), 60, 10), tono('#c98248'), en(-0.055, 0, 0)],
      huevo(0, 0.32, 0.35, 0.07, 0.07, 0.08, CUERPO), ...deLado((x) => [palo([0.03 * x, 0.36, 0.37], [0.055 * x, 0.52, 0.42], 0.012, 0.01, CUERPO), bola(0.026, BLANCO, en(0.056 * x, 0.53, 0.42), 10), bola(0.014, NEGRO, en(0.056 * x, 0.532, 0.441), 8)]),
      huevo(0, 0.375, 0.335, 0.078, 0.05, 0.095, ROJO), ...[-0.03, 0.03].map((x) => huevo(x, 0.418, 0.33, 0.01, 0.012, 0.06, NEGRO, {}, 8)),
    ];
  },
  arana: () => [bola(0.045, NEGRO, en(0, 0, 0), 14), bola(0.028, NEGRO, en(0, -0.05, 0.012), 12), ...ojos(0.011, -0.055, 0.032, 0.01), ...deLado((x) => [0, 1, 2, 3].flatMap((i) => [palo([0.03 * x, 0.01 - i * 0.01, 0.02 - i * 0.015], [0.095 * x, 0.045 - i * 0.012, 0.05 - i * 0.034], 0.005, 0.005, NEGRO), palo([0.095 * x, 0.045 - i * 0.012, 0.05 - i * 0.034], [0.12 * x, -0.045 - i * 0.01, 0.06 - i * 0.04], 0.005, 0.003, NEGRO)])), palo([0, 0.04, 0], [0, 0.34, 0], 0.002, 0.002, BLANCO)],
  buitre: () => [huevo(0, 0, 0, 0.13, 0.12, 0.27, tono('#4b3a2c')), [curvo([[0, 0.03, 0.22], [0, 0.1, 0.32], [0, 0.04, 0.42]], () => 0.035, 10, 10), tono('#e8b9a0')], bola(0.055, tono('#e8b9a0'), en(0, 0.05, 0.45), 12), [new T.ConeGeometry(0.025, 0.09, 10), AMARILLO, en(0, 0.03, 0.52, { gx: Math.PI / 2 + 0.4 })], rosca(0, 0.05, 0.24, 0.055, 0.035, BLANCO), ...ojos(0.03, 0.07, 0.485, 0.012), caja(0, 0, -0.32, 0.2, 0.02, 0.2, tono('#33271d'))],
  /** Un ala, hacia +x. */
  alaBuitre: () => [huevo(0.36, 0, 0, 0.38, 0.018, 0.15, tono('#4b3a2c')), ...[0, 1, 2, 3].map((i) => huevo(0.7 + 0.03 * i, 0, 0.09 - i * 0.075, 0.14, 0.01, 0.034, tono('#2c2119'), { gy: 0.12 * i }, 10))],

  carretilla: () => [
    [new T.CylinderGeometry(0.36, 0.22, 0.28, 4, 1), VERDE, en(0, 0.52, 0.72, { gy: Math.PI / 4, sz: 1.25 })], huevo(0, 0.66, 0.72, 0.27, 0.2, 0.33, tono('#6b4a2a')), huevo(0.08, 0.8, 0.66, 0.12, 0.09, 0.14, tono('#7d5833')),
    rosca(0, 0.18, 1.2, 0.14, 0.04, GOMA, { gy: Math.PI / 2 }), ...deLado((x) => [palo([0.27 * x, 0.88, 0.18], [0.1 * x, 0.2, 1.2], 0.018, 0.018, TABLA), palo([0.2 * x, 0.42, 0.5], [0.2 * x, 0.02, 0.45], 0.016, 0.016, GRIS)]),
  ],
  cesta: () => [[torneado(-0.36, -0.14, (v) => mezclar(0.12, 0.17, v), { vueltas: 18, anillos: 5 }), tono('#c79a56')], [curvo([[0, -0.16, 0.16], [0, 0.02, 0.05], [0, 0.02, -0.05], [0, -0.16, -0.16]], () => 0.012, 10, 8), tono('#8a6430')], ...[-0.06, 0.05].map((x, i) => [new T.CapsuleGeometry(0.035, 0.3, 5, 12), PAN, en(x, -0.03, 0.02 * i, { gz: 0.25 * (i ? -1 : 1) })])],
  /** El sofá, con el asiento a 0,45 y mirando a +z. */
  sofa: () => {
    const TELA = tono('#b5532c');
    return [caja(0, 0.27, 0, 1.5, 0.3, 0.7, TELA), caja(0, 0.66, -0.3, 1.5, 0.62, 0.2, TELA), ...deLado((x) => [caja(0.76 * x, 0.42, 0, 0.2, 0.52, 0.76, TELA), huevo(0.37 * x, 0.44, 0.04, 0.35, 0.07, 0.31, tono('#c8683c')), rulo(0.65 * x, 0.06, 0.25, 0.03, 0.12, TABLA)]), huevo(-0.45, 0.62, -0.1, 0.17, 0.17, 0.08, AMARILLO, { gz: 0.3 })];
  },

  moto: () => [
    ...[-0.72, 0.72].flatMap((z) => [rosca(0, 0.32, z, 0.26, 0.065, GOMA, { gy: Math.PI / 2 }), rulo(0, 0.32, z, 0.2, 0.05, CLARO, { gz: Math.PI / 2 })]),
    huevo(0, 0.5, 0.05, 0.17, 0.2, 0.42, GRIS), huevo(0, 0.74, 0.22, 0.2, 0.17, 0.32, BLANCO), huevo(0, 0.75, -0.32, 0.17, 0.08, 0.36, NEGRO), huevo(0, 0.68, -0.78, 0.19, 0.12, 0.2, BLANCO),
    huevo(0, 0.82, 0.62, 0.24, 0.24, 0.16, BLANCO), bola(0.085, AMARILLO, en(0, 0.8, 0.74), 14), ...deLado((x) => [caja(0.27 * x, 0.6, -0.62, 0.16, 0.3, 0.4, BLANCO), caja(0.27 * x, 0.6, -0.62, 0.165, 0.09, 0.405, VERDE), palo([0.08 * x, 0.34, 0.72], [0.12 * x, 0.95, 0.5], 0.028, 0.028, CLARO), palo([0.1 * x, 0.98, 0.5], [0.38 * x, 1.0, 0.36], 0.018, 0.022, NEGRO), palo([0.16 * x, 0.3, -0.1], [0.17 * x, 0.36, -0.85], 0.04, 0.05, CLARO)]),
    palo([-0.34, 0.75, -0.85], [-0.34, 1.35, -0.88], 0.014, 0.014, GRIS),
  ],
  patinete: () => [caja(0, 0.12, -0.05, 0.17, 0.05, 0.95, VERDE), ...[-0.5, 0.5].map((z) => rosca(0, 0.09, z, 0.065, 0.03, GOMA, { gy: Math.PI / 2 })), palo([0, 0.12, 0.45], [0, 1.02, 0.34], 0.022, 0.022, GRIS), palo([-0.27, 1.02, 0.34], [0.27, 1.02, 0.34], 0.018, 0.018, NEGRO), caja(0, 1.05, 0.38, 0.14, 0.09, 0.05, NEGRO)],
  /** La luz azul, aparte, para que parpadee. */
  helicoptero: () => [
    huevo(0, 0, 0.25, 0.62, 0.62, 0.95, (p) => (p.z > 0.55 && p.y > -0.22 ? tono('#9fd3ea') : p.y < -0.1 ? VERDE : BLANCO), {}, 36), palo([0, 0.12, -0.5], [0, 0.32, -2.3], 0.2, 0.08, BLANCO), caja(0, 0.55, -2.3, 0.05, 0.6, 0.32, VERDE, { gx: 0.3 }), caja(0, 0.3, -2.1, 0.8, 0.04, 0.22, VERDE),
    rulo(0, 0.7, 0.1, 0.07, 0.3, GRIS), ...deLado((x) => [palo([0.42 * x, -0.78, -0.6], [0.42 * x, -0.78, 1.0], 0.035, 0.035, GRIS), ...[-0.2, 0.6].map((z) => palo([0.42 * x, -0.78, z], [0.3 * x, -0.4, z], 0.025, 0.025, GRIS))]),
    // El megáfono
    [new T.CylinderGeometry(0.05, 0.16, 0.28, 16), AMARILLO, en(0.3, -0.62, 0.7, { gx: 2.4 })],
  ],
  helices: () => [0, 1].map((i) => caja(0, 0, 0, 4.2, 0.03, 0.16, GOMA, { gy: (i * Math.PI) / 2 })),
  ovni: () => [
    [torneado(-0.16, 0.16, (v) => 1.5 * Math.sin(Math.PI * v) ** 0.75, { vueltas: 48, anillos: 20 }), tono('#aab4c2')], huevo(0, 0.18, 0, 0.55, 0.42, 0.55, tono('#9de8c8'), {}, 28),
    ...Array.from({ length: 12 }, (_, i) => bola(0.07, [ROJO, AMARILLO, AZUL][i % 3], en(Math.sin(i * 0.5236) * 1.32, 0, Math.cos(i * 0.5236) * 1.32), 10)), huevo(0, 0.24, 0.0, 0.17, 0.22, 0.15, tono('#5fbf5a')), ...deLado((k) => ojos(0.07, 0.3, 0.12, 0.05).map(([f, c, m]) => [f, c, en(0, 0, 0, { gy: k > 0 ? 0 : Math.PI }).multiply(m)])),
  ],

  pajarin: () => [huevo(0, 0, 0, 0.034, 0.032, 0.044, AMARILLO, {}, 14), bola(0.026, AMARILLO, en(0, 0.024, 0.036), 12), [new T.ConeGeometry(0.01, 0.026, 8), tono('#f57c14'), en(0, 0.02, 0.068, { gx: Math.PI / 2 })], ...ojos(0.013, 0.032, 0.054, 0.007), ...deLado((x) => [huevo(0.04 * x, 0.014, -0.004, 0.032, 0.006, 0.02, tono('#e8a520'), { gz: 0.35 * x }, 8)])],
  estrella: () => {
    const forma = new T.Shape(Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 0.016 : 0.038; return new T.Vector2(Math.sin(i * 0.6283) * r, Math.cos(i * 0.6283) * r); }));
    const g = new T.ExtrudeGeometry(forma, { depth: 0.012, bevelEnabled: false }).translate(0, 0, -0.006);
    g.setIndex([...Array(g.attributes.position.count).keys()]);
    return [[g, tono('#ffe14d')]];
  },
  /** El cachopo de la aparición: en su plato, con patatinas y con alas. */
  cachopo: () => [
    rulo(0, 0, 0, 0.4, 0.025, BLANCO, {}, 36), rosca(0, 0.015, 0, 0.38, 0.02, AZUL, { gx: Math.PI / 2 }), [esfera(0.29, 0.06, 0.18, 34, 20), (p) => tono(Math.sin(p.x * 70) + Math.sin(p.z * 83 + p.x * 31) > 0.7 ? '#b8762c' : '#d99a3e'), en(0, 0.06, 0.03)],
    huevo(0.27, 0.05, 0.12, 0.06, 0.02, 0.05, tono('#f7d36a')), ...Array.from({ length: 9 }, (_, i) => caja(-0.2 + (i % 5) * 0.075, 0.05 + (i % 2) * 0.03, -0.22 - (i % 3) * 0.03, 0.026, 0.026, 0.13, tono('#f2c14e'), { gy: i * 1.3 })), huevo(-0.27, 0.05, -0.1, 0.07, 0.035, 0.06, VERDE),
    rosca(0, 0.36, 0, 0.17, 0.018, tono('#ffe88a'), { gx: Math.PI / 2 }),
  ],
  alaCachopo: () => [0, 1, 2, 3].map((i) => huevo(0.16 + i * 0.05, 0.08 - i * 0.045, -0.02 * i, 0.18 - i * 0.025, 0.045, 0.03, BLANCO, { gz: 0.55 - i * 0.28 }, 12)),

  /** Una jeringa de tebeo, más grande que un brazo. La aguja mira a +z y sale del origen. */
  jeringa: () => [
    rulo(0, 0, 0.12, 0.008, 0.3, CLARO, { gx: Math.PI / 2 }, 8), rulo(0, 0, -0.06, 0.03, 0.06, BLANCO, { gx: Math.PI / 2 }), rulo(0, 0, -0.32, 0.075, 0.46, tono('#b9f27c'), { gx: Math.PI / 2 }), ...[-0.1, -0.54].map((z) => rosca(0, 0, z, 0.075, 0.012, BLANCO)),
    ...[0, 1, 2, 3].map((i) => caja(0, 0.076, -0.18 - i * 0.09, i % 2 ? 0.05 : 0.08, 0.006, 0.01, NEGRO)), rulo(0, 0, -0.64, 0.02, 0.2, CLARO, { gx: Math.PI / 2 }, 12), rulo(0, 0, -0.75, 0.075, 0.025, BLANCO, { gx: Math.PI / 2 }), caja(0, 0, -0.55, 0.26, 0.05, 0.02, BLANCO),
  ],
  maletin: () => [caja(0, -0.16, 0, 0.09, 0.22, 0.3, NEGRO), caja(0, -0.16, 0, 0.1, 0.05, 0.16, BLANCO), caja(0, -0.16, 0, 0.102, 0.16, 0.05, ROJO), rosca(0, -0.03, 0, 0.045, 0.01, GRIS, { gy: Math.PI / 2 })],
  /** La ambulancia, sin emblemas de verdad: un corazón con su tirita. */
  ambulancia: () => [
    caja(0, 1.25, -0.55, 1.9, 1.75, 3.2, BLANCO), caja(0, 0.85, 1.55, 1.86, 0.95, 1.3, BLANCO), caja(0, 1.55, 1.2, 1.8, 0.75, 0.75, tono('#2c3a48'), { gx: -0.25 }), caja(0, 1.05, -0.55, 1.93, 0.22, 3.22, AMARILLO), caja(0, 0.83, 0.1, 1.94, 0.14, 4.3, ROJO),
    caja(0, 2.17, 0.75, 1.3, 0.1, 0.3, GRIS), ...deLado((x) => [bola(0.13, AMARILLO, en(0.68 * x, 0.85, 2.2), 14), caja(0.96 * x, 1.6, 1.12, 0.03, 0.5, 0.55, tono('#9fd3ea')), ...[-1.35, 1.45].flatMap((z) => [rosca(0.85 * x, 0.36, z, 0.25, 0.11, GOMA, { gy: Math.PI / 2 }), rulo(0.88 * x, 0.36, z, 0.2, 0.12, CLARO, { gz: Math.PI / 2 })])]),
    // Los corazones: uno a cada lado y otro atrás
    ...[[0.97, -0.5, Math.PI / 2], [-0.97, -0.5, -Math.PI / 2], [0, -2.17, Math.PI]].flatMap(([x, z, gy]) => {
      const suyo = (matriz) => en(x, 1.62, z, { gy }).multiply(matriz);
      return [...deLado((k) => [[esfera(0.15, 0.26, 0.03, 16, 12), ROJO, suyo(en(0.1 * k, 0, 0, { gz: -0.65 * k }))]]), [new T.BoxGeometry(0.3, 0.09, 0.075), tono('#f0c79a'), suyo(en(0, 0.03, 0, { gz: 0.6 }))]];
    }),
  ],
  /** El bote del control, con tapa. */
  bote: () => [rulo(0, 0.05, 0.03, 0.05, 0.12, tono('#f5e06a')), rulo(0, 0.12, 0.03, 0.054, 0.03, AZUL)],
  /** El mazo, que sigue la línea del brazo. */
  mazo: () => {
    const [ty, tz] = [-0.86, 0.51];
    const sitio = (d) => [0, ty * d, tz * d];
    const a = Math.atan2(tz, -ty);
    return [
      palo(sitio(-0.28), sitio(0.72), 0.026, 0.03, TABLA), [new T.CylinderGeometry(0.17, 0.17, 0.46, 20), tono('#8a5a34'), en(...sitio(0.72), { gx: Math.PI / 2 - a })],
      ...deLado((k) => [[new T.CylinderGeometry(0.178, 0.178, 0.05, 20), NEGRO, en(...sitio(0.72), { gx: Math.PI / 2 - a }).multiply(en(0, 0.15 * k, 0))]]),
    ];
  },
  tablilla: () => [caja(0, 0.06, 0.03, 0.2, 0.28, 0.015, TABLA, { gx: -0.5 }), caja(0, 0.07, 0.02, 0.17, 0.23, 0.012, BLANCO, { gx: -0.5 })],

  /** Los hitos de piedra de lo alto. */
  mojon: () => [[torneado(0, 0.95, (v) => redondeo(v, 0.02, 0.25) * 0.22, { vueltas: 26, anillos: 16 }), (p) => tono(p.y > 0.62 ? '#ffc83d' : '#efe9da')], rulo(0, 0.02, 0, 0.3, 0.05, GRIS)],
};

/** Las mangas y el cuerpo del chubasquero, para ponérselos encima al muñeco. */
export function chubasquero(material) {
  const COLOR = tono('#ffd23f');
  const malla = (partes) => { const m = new T.Mesh(ensamblar(partes), material); m.castShadow = true; return m; };
  return {
    tronco: malla([
      [torneado(-0.09, 0.46, (v) => { const r = redondeo(v, 0.05, 0.3); return [r * mezclar(0.215, 0.2, v), r * mezclar(0.185, 0.165, v)]; }, { vueltas: 36, anillos: 22 }), COLOR], [esfera(0.12, 0.07, 0.1, 18, 12), COLOR, en(0, 0.42, -0.1)],
      caja(0, 0.2, 0.18, 0.012, 0.5, 0.02, BLANCO),
    ]),
    brazos: [0, 1].map(() => [malla([palo([0, -0.01, 0], [0, 0.31, 0], 0.079, 0.06, COLOR)]), malla([palo([0, -0.02, 0], [0, 0.26, 0], 0.06, 0.052, COLOR)])]),
  };
}

/** Una telaraña dibujada, para pegarla donde sea. */
export const telarana = () => lamina(512, 512, (l, w) => {
  l.clearRect(0, 0, w, w);
  Object.assign(l, { strokeStyle: '#ffffff', lineWidth: 5, lineCap: 'round' });
  const punta = (i, r) => [w / 2 + Math.cos(i * 0.6283) * r, w / 2 + Math.sin(i * 0.6283) * r];
  l.beginPath();
  for (let i = 0; i < 10; i += 1) { l.moveTo(w / 2, w / 2); l.lineTo(...punta(i, w * 0.49)); }
  for (let k = 1; k < 7; k += 1) for (let i = 0; i < 10; i += 1) { const r = (k / 6.6) * w * 0.49; l.moveTo(...punta(i, r)); l.quadraticCurveTo(...punta(i + 0.5, r * 0.84), ...punta(i + 1, r)); }
  l.stroke();
});

/** Pinta un texto en un cartel de tabla. */
export function pintarTabla(l, w, h, texto) {
  l.fillStyle = '#d9b27c';
  l.fillRect(0, 0, w, h);
  l.strokeStyle = '#9a7440';
  l.lineWidth = 10;
  l.strokeRect(5, 5, w - 10, h - 10);
  Object.assign(l, { fillStyle: '#22201f', textAlign: 'center', textBaseline: 'middle' });
  // En dos renglones si es largo
  const palabras = texto.split(' ');
  let renglones = [texto];
  if (texto.length > 11 && palabras.length > 1) {
    const cortes = palabras.slice(1).map((_, i) => [palabras.slice(0, i + 1).join(' '), palabras.slice(i + 1).join(' ')]);
    renglones = cortes.reduce((a, b) => (Math.max(...b.map((x) => x.length)) < Math.max(...a.map((x) => x.length)) ? b : a));
  }
  renglones.forEach((r, i) => {
    let cuerpo = renglones.length > 1 ? 116 : 140;
    do { cuerpo -= 4; l.font = `900 ${cuerpo}px "Lilita One", "Arial Black", ${LETRA}`; } while (l.measureText(r).width > w - 60);
    l.fillText(r, w / 2, (h / renglones.length) * (i + 0.5) + 6);
  });
}

/** El golpe, como en los tebeos. */
export const porrazo = () => lamina(420, 300, (l, w, h) => {
  const picos = 13;
  const estrella = (k, color) => {
    l.beginPath();
    for (let i = 0; i < picos * 2; i += 1) {
      const a = (i / picos) * Math.PI;
      const r = (i % 2 ? 0.66 : 0.94 + 0.05 * Math.sin(i * 3)) * k;
      l.lineTo(w / 2 + Math.cos(a) * r * w * 0.5, h / 2 + Math.sin(a) * r * h * 0.5);
    }
    l.closePath();
    l.fillStyle = color;
    l.fill();
  };
  estrella(1, '#1b1e24');
  estrella(0.94, '#ffc83d');
  estrella(0.74, '#fffdf6');
  Object.assign(l, { textAlign: 'center', textBaseline: 'middle', font: `900 74px "Arial Black", Impact, ${LETRA}`, fillStyle: '#d8342b', strokeStyle: '#1b1e24', lineWidth: 9, lineJoin: 'round' });
  l.translate(w / 2, h / 2);
  l.rotate(-0.12);
  l.strokeText('¡PUMBA!', 0, 4);
  l.fillText('¡PUMBA!', 0, 4);
});
