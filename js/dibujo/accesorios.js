// Lo que distingue a unos ciclistas de otros: boinas, barbas, cestas, alforjas… Cada cosa cuelga de la cabeza, del tronco o de la bici.
// Lo que va en blanco puro y con «tinte» se tiñe del color de cada uno.
import { bola, caja, en, entre, tubo } from './piezas.js';
import * as T from '../terceros/three.module.min.js';

const [BLANCO, NEGRO, HAYA, MIMBRE, ROJO, PLATA] = ['#ffffff', '#1b1e24', '#e2b27c', '#c79a56', '#d8322c', '#c3ccd6'];
const [ROSA_CLARO, CELESTE_CLARO] = ['#ff9ccb', '#9fd3ff'];
const deLado = (hacer) => [-1, 1].flatMap(hacer);
const cono = (radio, alto, color, matriz, lados = 12) => [new T.ConeGeometry(radio, alto, lados), color, matriz];
const rosca = (radio, grueso, color, matriz) => [new T.TorusGeometry(radio, grueso, 8, 24), color, matriz];

// La cabeza mide unos 0,1 de radio, con la nariz hacia +z; luego se agranda entera
const cesta = () => [
  [new T.CylinderGeometry(0.17, 0.13, 0.2, 14), MIMBRE, en(0, 0.98, 0.79)], rosca(0.17, 0.014, '#8a6430', en(0, 1.08, 0.79, { gx: Math.PI / 2 })),
  ...[0.93, 1.0].map((y) => rosca(0.13 + (y - 0.88) * 0.2, 0.007, '#8a6430', en(0, y, 0.79, { gx: Math.PI / 2 }))),
];

export const ACCESORIOS = {
  boina: { en: 'cabeza', partes: () => [bola(0.15, NEGRO, en(0.012, 0.075, -0.012, { sx: 1, sy: 0.36, sz: 1, gz: -0.12 }), 20), bola(0.012, NEGRO, en(0.02, 0.135, -0.012))] },
  toca: { en: 'cabeza', partes: () => [
    // La cofia blanca, un aro que enmarca la cara, y el velo por detrás
    rosca(0.103, 0.024, '#fbf8f2', en(0, 0.008, 0.012, { gx: -0.12, sy: 1.12 })),
    bola(0.122, NEGRO, en(0, 0.022, -0.035, { sy: 1.1 }), 22),
    [new T.CylinderGeometry(0.11, 0.17, 0.24, 16), NEGRO, en(0, -0.09, -0.085, { gx: 0.35, sz: 0.55 })],
  ] },
  ojos: { en: 'cabeza', partes: () => deLado((x) => [bola(0.0165, NEGRO, en(0.036 * x, 0.012, 0.088, { sy: 1.25, sz: 0.5 })), bola(0.005, BLANCO, en(0.031 * x, 0.02, 0.0965))]) },
  bigote: { en: 'cabeza', tinte: 'pelo', partes: () => deLado((x) => [bola(0.034, BLANCO, en(0.026 * x, -0.05, 0.094, { gz: -0.35 * x, sy: 0.42, sz: 0.5 })), bola(0.014, BLANCO, en(0.056 * x, -0.053, 0.082, { gz: 0.5 * x, sy: 0.6 }))]) },
  barba: { en: 'cabeza', tinte: 'pelo', partes: () => [bola(0.074, BLANCO, en(0, -0.09, 0.052, { sx: 1.05, sy: 0.72, sz: 0.82 }), 18), ...deLado((x) => [bola(0.03, BLANCO, en(0.07 * x, -0.06, 0.038, { sy: 1.4, sz: 0.8 })), bola(0.026, BLANCO, en(0.02 * x, -0.052, 0.094, { gz: -0.3 * x, sy: 0.36, sz: 0.4 }))])] },
  // Los pelos que asoman por los agujeros del casco
  melena: { en: 'cabeza', tinte: 'pelo', partes: () => [bola(0.108, BLANCO, en(0, -0.045, -0.05, { sx: 1.02, sy: 1.15, sz: 0.72 }), 20), ...deLado((x) => [bola(0.04, BLANCO, en(0.088 * x, -0.06, 0.0, { sy: 2.1, sz: 1.15 }), 14)])] },
  mechones: { en: 'cabeza', tinte: 'pelo', partes: () => [[-0.045, 0.108, 0.05, 0.5], [0.0, 0.118, 0.055, 0.45], [0.045, 0.108, 0.05, 0.5], [-0.025, 0.122, 0.0, 0.1], [0.025, 0.122, 0.0, 0.1], [0, 0.112, -0.055, -0.4], [-0.05, 0.095, -0.05, -0.4], [0.05, 0.095, -0.05, -0.4]].map(([x, y, z, gx]) => cono(0.02, 0.07, BLANCO, en(x, y, z, { gx: gx - 0.5, gz: -x * 9 }), 7)) },
  // El casco de contrarreloj: un colín que se afila hacia atrás
  colin: { en: 'cabeza', tinte: 'casco', partes: () => [cono(0.088, 0.24, BLANCO, en(0, 0.035, -0.17, { gx: -Math.PI / 2 - 0.12, sz: 0.75 }), 18)] },
  bufanda: { en: 'tronco', partes: () => [rosca(0.085, 0.045, ROJO, en(0, 0.47, 0.0, { gx: Math.PI / 2 - 0.27 })), [new T.BoxGeometry(0.09, 0.3, 0.03), ROJO, en(0.05, 0.38, -0.155, { gx: 0.25, gz: 0.15 })], [new T.BoxGeometry(0.092, 0.05, 0.032), BLANCO, en(0.036, 0.29, -0.178, { gx: 0.25, gz: 0.15 })]] },
  bota: { en: 'tronco', partes: () => [bola(0.1, '#7a3f22', en(0.1, 0.12, -0.17, { sx: 0.8, sy: 1.25, sz: 0.5 }), 16), cono(0.035, 0.1, NEGRO, en(0.1, 0.27, -0.17)), tubo([0.1, 0.24, -0.15], [-0.13, 0.42, 0.02], 0.009, ROJO, 6)] },
  bidones: { en: 'tronco', partes: () => [[-0.11, 0.1], [-0.037, 0.13], [0.037, 0.13], [0.11, 0.1], [-0.075, 0.27], [0, 0.29], [0.075, 0.27]].flatMap(([x, y], i) => [tubo([x, y, -0.158 + Math.abs(x) * 0.4], [x, y + 0.09, -0.158 + Math.abs(x) * 0.4], 0.033, ['#fffdf6', '#74c0fc', '#ffd23f'][i % 3]), tubo([x, y + 0.13, -0.158 + Math.abs(x) * 0.4], [x, y + 0.14, -0.158 + Math.abs(x) * 0.4], 0.016, ROJO, 7)]) },
  cesta: { en: 'bici', partes: () => [...cesta(), ...[[-0.07, 0.1], [0.02, -0.05], [0.08, 0.06]].map(([x, z], i) => tubo([x, 0.95, 0.79 + z * 0.5], [x * 1.8, 1.26 - i * 0.03, 0.79 + z], 0.036, ['#d99a4a', '#c98436', '#e2ab5c'][i]))] },
  caja: { en: 'bici', partes: () => [
    ...[0.82, 0.91, 1.0].flatMap((y) => [caja(0.36, 0.06, 0.016, HAYA, en(0, y, -0.47)), caja(0.36, 0.06, 0.016, HAYA, en(0, y, -0.77)), ...deLado((x) => [caja(0.016, 0.06, 0.3, HAYA, en(0.172 * x, y, -0.62))])]),
    caja(0.36, 0.02, 0.3, '#b5803f', en(0, 0.79, -0.62)), ...deLado((x) => [tubo([0.06 * x, 0.34, -0.43], [0.1 * x, 0.78, -0.6], 0.008, PLATA, 5)]),
    // Berces de la huerta
    ...[[-0.08, -0.55], [0.08, -0.6], [-0.03, -0.7]].flatMap(([x, z], i) => [bola(0.1, ['#3f9142', '#57ab4c', '#4a9e47'][i], en(x, 1.0, z)), bola(0.07, '#9fd077', en(x, 1.055, z))]),
  ] },
  alforjas: { en: 'bici', partes: () => [
    ...deLado((x) => [caja(0.13, 0.32, 0.34, '#d8322c', en(0.15 * x, 0.52, -0.5)), caja(0.14, 0.09, 0.36, '#8f1d1d', en(0.15 * x, 0.67, -0.5)), caja(0.11, 0.22, 0.22, '#d8322c', en(0.14 * x, 0.42, 0.6)), caja(0.12, 0.06, 0.23, '#8f1d1d', en(0.14 * x, 0.53, 0.6))]),
    [new T.CapsuleGeometry(0.075, 0.34, 4, 12), '#3b6ea5', en(0, 0.8, -0.56, { gz: Math.PI / 2 })], tubo([0.17, 0.7, -0.66], [0.17, 1.75, -0.72], 0.006, PLATA, 5),
    [new T.CylinderGeometry(0.13, 0.13, 0.012, 3), '#ffd23f', en(0.17, 1.66, -0.82, { gz: Math.PI / 2 })],
  ] },
  bolsas: { en: 'bici', partes: () => [tubo([0, 0.86, -0.28], [0, 0.93, -0.6], 0.075, '#4b5232', 12), [new T.CapsuleGeometry(0.075, 0.24, 4, 12), '#4b5232', en(0, 0.93, 0.68, { gz: Math.PI / 2 })], caja(0.05, 0.09, 0.42, '#4b5232', en(0, 0.76, 0.16))] },
  bateria: { en: 'bici', partes: () => [[new T.CapsuleGeometry(0.052, 0.3, 4, 12), NEGRO, entre([0, 0.4, 0.13], [0, 0.66, 0.39])], bola(0.085, NEGRO, en(0, 0.3, 0, { sx: 0.6 }), 16), caja(0.112, 0.03, 0.05, '#6be36b', entre([0, 0.52, 0.27], [0, 0.56, 0.31]))] },
  pantallona: { en: 'bici', partes: () => [caja(0.46, 0.3, 0.03, NEGRO, en(0, 1.2, 0.66, { gx: -0.35 })), caja(0.42, 0.26, 0.01, '#bfe6f5', en(0, 1.206, 0.644, { gx: -0.35 })), tubo([0, 1.0, 0.58], [0, 1.12, 0.67], 0.018, NEGRO, 7), ...[0.05, 0.1, 0.07, 0.14, 0.09, 0.17].map((alto, i) => caja(0.045, alto, 0.008, ['#2a86e0', '#3fae49', '#f7c600', '#f57c14', '#3fae49', '#e0252d'][i], en(-0.15 + i * 0.06, 1.1 + alto / 2, 0.674 - alto * 0.18, { gx: -0.35 })))] },
  molinillo: { en: 'bici', partes: () => [tubo([0.2, 0.98, 0.58], [0.23, 1.3, 0.6], 0.008, BLANCO, 5), ...[0, 1, 2, 3, 4, 5].map((i) => cono(0.045, 0.13, ['#e2382f', '#ffd23f', '#2a86e0'][i % 3], en(0.23 + Math.sin(i * 1.047) * 0.075, 1.3 + Math.cos(i * 1.047) * 0.075, 0.585, { gz: Math.PI - i * 1.047, sz: 0.25 }), 6))] },
  // ---------- Más cosas de la cabeza ----------
  cuernos: { en: 'cabeza', partes: () => deLado((x) => [tubo([0.075 * x, 0.085, 0], [0.13 * x, 0.105, 0.01], 0.017, '#efe4cc'), cono(0.018, 0.075, '#4a3a2c', en(0.143 * x, 0.14, 0.012, { gz: -0.25 * x })), bola(0.035, '#e8a0a0', en(0.13 * x, 0.045, -0.01, { sy: 0.55, sz: 0.5, gz: -0.3 * x }))]) },
  cresta: { en: 'cabeza', partes: () => [...[[0.075, 0.105, 0.03], [0.03, 0.125, 0.038], [-0.02, 0.128, 0.036], [-0.065, 0.112, 0.028]].map(([z, y, r]) => bola(r, ROJO, en(0, y, z, { sx: 0.4 }))), cono(0.026, 0.075, '#f57c14', en(0, -0.028, 0.135, { gx: Math.PI / 2 })), bola(0.02, ROJO, en(0, -0.075, 0.1, { sy: 1.5 }))] },
  corona: { en: 'cabeza', partes: () => [[new T.CylinderGeometry(0.075, 0.07, 0.035, 18, 1), '#f7c600', en(0, 0.125, -0.005)], ...[0, 1, 2, 3, 4, 5].map((i) => cono(0.02, 0.05, '#f7c600', en(Math.sin(i * 1.047) * 0.063, 0.162, Math.cos(i * 1.047) * 0.063 - 0.005), 6)), ...[0, 2, 4].map((i) => bola(0.01, ROJO, en(Math.sin(i * 1.047) * 0.075, 0.125, Math.cos(i * 1.047) * 0.075 - 0.005)))] },
  pluma: { en: 'cabeza', partes: () => [bola(0.03, '#fffdf6', en(0.07, 0.15, -0.045, { sx: 0.3, sy: 2.9, gx: -0.5 })), bola(0.02, ROJO, en(0.07, 0.095, -0.015))] },
  lampara: { en: 'cabeza', partes: () => [[new T.CylinderGeometry(0.032, 0.026, 0.035, 14), PLATA, en(0, 0.075, 0.115, { gx: Math.PI / 2 - 0.25 })], bola(0.026, '#fff6b8', en(0, 0.079, 0.128, { sz: 0.5 }))] },
  velo: { en: 'cabeza', partes: () => [[new T.CylinderGeometry(0.1, 0.19, 0.42, 18, 1), '#fffdf6', en(0, -0.11, -0.165, { gx: 0.5, sz: 0.4 })], ...[-0.07, -0.035, 0, 0.035, 0.07].map((x) => bola(0.021, x % 0.07 ? ROSA_CLARO : '#fffdf6', en(x, 0.118 - Math.abs(x) * 0.35, 0.05)))] },
  flor: { en: 'cabeza', partes: () => [0, 1, 2, 3, 4].map((i) => bola(0.018, ROSA_CLARO, en(0.088 + Math.cos(i * 1.257) * 0.0, 0.07 + Math.sin(i * 1.257) * 0.022, 0.03 + Math.cos(i * 1.257) * 0.022, { sx: 0.5 }))).concat([bola(0.013, '#ffd23f', en(0.096, 0.07, 0.03))]) },

  // ---------- Más cosas a la espalda ----------
  mochilon: { en: 'tronco', partes: () => [caja(0.4, 0.42, 0.36, '#7c5cc4', en(0, 0.24, -0.33)), caja(0.41, 0.04, 0.37, NEGRO, en(0, 0.4, -0.33)), caja(0.2, 0.12, 0.012, '#ffd23f', en(0, 0.22, -0.516)), ...deLado((x) => [tubo([0.11 * x, 0.42, -0.1], [0.11 * x, 0.1, -0.13], 0.016, NEGRO, 6)])] },
  llave: { en: 'tronco', partes: () => [tubo([0.13, 0.04, -0.17], [-0.1, 0.38, -0.17], 0.02, PLATA), rosca(0.042, 0.017, PLATA, en(0.15, 0.01, -0.17)), ...deLado((x) => [tubo([-0.12 + 0.018 * x, 0.4 + 0.013 * x, -0.17], [-0.145 + 0.036 * x, 0.45 + 0.022 * x, -0.17], 0.015, PLATA, 7)])] },
  fonendo: { en: 'tronco', partes: () => [rosca(0.09, 0.012, '#1b2433', en(0, 0.45, 0.01, { gx: Math.PI / 2 - 0.27 })), tubo([0.05, 0.41, 0.1], [0.03, 0.22, 0.165], 0.009, '#1b2433', 6), [new T.CylinderGeometry(0.028, 0.028, 0.014, 14), PLATA, en(0.03, 0.2, 0.168, { gx: Math.PI / 2 })]] },
  gaita: { en: 'tronco', partes: () => [bola(0.15, '#9c1c2b', en(0.12, 0.17, -0.2, { sx: 1.15, sy: 1.25, sz: 0.7 }), 18), tubo([0.05, 0.3, -0.2], [-0.13, 0.95, -0.3], 0.02, '#3a2417'), tubo([-0.11, 0.86, -0.29], [-0.13, 0.95, -0.3], 0.034, '#f1ede4'), tubo([0.19, 0.02, -0.18], [0.27, -0.2, -0.1], 0.016, '#3a2417'), ...[0, 1, 2].map((i) => bola(0.022, '#ffd23f', en(-0.02 - i * 0.022, 0.52 + i * 0.09, -0.27)))] },
  cencerro: { en: 'tronco', partes: () => [rosca(0.085, 0.015, '#7a3f22', en(0, 0.44, 0.015, { gx: Math.PI / 2 - 0.27 })), [new T.CylinderGeometry(0.035, 0.055, 0.1, 12), '#d4a72c', en(0, 0.33, 0.165, { gx: -0.6 })], bola(0.018, NEGRO, en(0, 0.29, 0.19))] },
  cana: { en: 'tronco', partes: () => [tubo([0.13, 0.0, -0.17], [-0.16, 1.45, -0.62], 0.011, '#7a5230', 6), tubo([-0.16, 1.45, -0.62], [-0.16, 1.02, -0.85], 0.0035, PLATA, 4), bola(0.05, '#74a7c9', en(-0.16, 0.95, -0.86, { sx: 0.4, sy: 1.6 })), cono(0.035, 0.06, '#74a7c9', en(-0.16, 0.86, -0.86, { sx: 0.4 })), [new T.CylinderGeometry(0.032, 0.032, 0.05, 12), NEGRO, en(0.1, 0.13, -0.2, { gz: Math.PI / 2 })]] },
  capa: { en: 'tronco', partes: () => [[new T.CylinderGeometry(0.16, 0.36, 0.72, 16, 1, false), ROJO, en(0, 0.13, -0.32, { gx: 0.62, sz: 0.14 })], rosca(0.085, 0.022, ROJO, en(0, 0.45, 0.005, { gx: Math.PI / 2 - 0.27 }))] },
  flotador: { en: 'tronco', partes: () => [rosca(0.2, 0.062, '#ffd23f', en(0, 0.04, 0.0, { gx: Math.PI / 2, sy: 1.05 })), bola(0.075, '#ffd23f', en(0, 0.18, 0.27)), tubo([0, 0.04, 0.25], [0, 0.15, 0.27], 0.035, '#ffd23f'), cono(0.028, 0.07, '#f57c14', en(0, 0.17, 0.355, { gx: Math.PI / 2 }))] },

  // ---------- Más cosas de la bici ----------
  cafe: { en: 'bici', partes: () => [[new T.CylinderGeometry(0.05, 0.036, 0.11, 14), '#fffdf6', en(0, 1.09, 0.6)], [new T.CylinderGeometry(0.046, 0.046, 0.006, 14), '#5a3a24', en(0, 1.146, 0.6)], [new T.CylinderGeometry(0.049, 0.043, 0.045, 14), '#7a5230', en(0, 1.085, 0.6, { sx: 1.05, sz: 1.05 })], rosca(0.026, 0.008, '#fffdf6', en(0.055, 1.09, 0.6))] },
  despertador: { en: 'bici', partes: () => [[new T.CylinderGeometry(0.075, 0.075, 0.05, 20), ROJO, en(0, 1.12, 0.6, { gx: Math.PI / 2 - 0.35 })], ...[1, -1].map((z) => [new T.CylinderGeometry(0.062, 0.062, 0.054, 20), '#fffdf6', en(0, 1.12, 0.6, { gx: Math.PI / 2 - 0.35, sx: 0.98 * z * z })]), ...deLado((x) => [bola(0.032, PLATA, en(0.05 * x, 1.195, 0.57, { sy: 0.7 }))]), tubo([0, 1.12, 0.572], [0, 1.155, 0.56], 0.005, NEGRO, 4), tubo([0, 1.12, 0.572], [0.025, 1.12, 0.572], 0.005, NEGRO, 4)] },
  timbre: { en: 'bici', partes: () => [bola(0.052, PLATA, en(0.1, 1.04, 0.56, { sy: 0.75 }), 16), bola(0.012, ROJO, en(0.1, 1.085, 0.56))] },
  placa: { en: 'bici', partes: () => [caja(0.24, 0.24, 0.014, '#2f9e44', en(0, 0.72, -0.5)), caja(0.035, 0.15, 0.02, BLANCO, en(0.04, 0.72, -0.503)), caja(0.1, 0.035, 0.02, BLANCO, en(0.008, 0.662, -0.503)), tubo([0, 0.84, -0.47], [0, 0.86, -0.3], 0.01, PLATA, 5)] },
  lecheres: { en: 'bici', partes: () => deLado((x) => [[new T.CylinderGeometry(0.095, 0.105, 0.3, 16), PLATA, en(0.17 * x, 0.52, -0.5)], [new T.CylinderGeometry(0.055, 0.09, 0.07, 16), PLATA, en(0.17 * x, 0.7, -0.5)], [new T.CylinderGeometry(0.066, 0.066, 0.035, 16), '#8b949c', en(0.17 * x, 0.75, -0.5)]]) },
  tabla: { en: 'bici', partes: () => [bola(0.24, '#fffdf6', en(0.3, 0.78, -0.05, { sx: 0.12, sy: 1, sz: 4.1 }), 24), bola(0.1, '#ff5a3c', en(0.315, 0.78, -0.05, { sx: 0.24, sy: 0.6, sz: 8.6 }), 18), cono(0.06, 0.14, NEGRO, en(0.35, 0.8, -0.86, { gz: -Math.PI / 2, sz: 0.3 }))] },
  selfie: { en: 'bici', partes: () => [tubo([-0.12, 1.0, 0.56], [-0.3, 1.72, 1.05], 0.01, PLATA, 6), caja(0.1, 0.19, 0.016, NEGRO, en(-0.3, 1.78, 1.08, { gx: 0.25, gy: 0.2 })), caja(0.086, 0.165, 0.004, '#bfe6f5', en(-0.302, 1.78, 1.07, { gx: 0.25, gy: 0.2 }))] },
  pota: { en: 'bici', partes: () => [[new T.CylinderGeometry(0.2, 0.18, 0.22, 20), '#b5202b', en(0, 0.95, -0.62)], [new T.CylinderGeometry(0.205, 0.205, 0.025, 20), '#8f1d1d', en(0, 1.065, -0.62)], [new T.CylinderGeometry(0.03, 0.03, 0.04, 10), NEGRO, en(0, 1.095, -0.62)], ...deLado((x) => [rosca(0.035, 0.011, '#8f1d1d', en(0.21 * x, 0.98, -0.62)), tubo([0.06 * x, 0.34, -0.43], [0.09 * x, 0.84, -0.6], 0.008, PLATA, 5)]), caja(0.26, 0.015, 0.34, PLATA, en(0, 0.835, -0.6))] },
  ruedines: { en: 'bici', partes: () => deLado((x) => [rosca(0.075, 0.022, NEGRO, en(0.24 * x, 0.1, -0.45, { gy: Math.PI / 2 })), [new T.CylinderGeometry(0.06, 0.06, 0.02, 14), '#ffd23f', en(0.24 * x, 0.1, -0.45, { gz: Math.PI / 2 })], tubo([0.06 * x, 0.34, -0.43], [0.22 * x, 0.11, -0.45], 0.011, PLATA, 6)]) },
  barraTandem: { en: 'bici', tinte: 'bici', partes: () => [tubo([0, 0.29, -0.02], [0, 0.29, -0.76], 0.026, BLANCO), tubo([0, 0.8, -0.155], [0, 0.88, -0.36], 0.022, BLANCO)] },

  // ---------- Lo que llevan en la mano los de la cuneta ----------
  movil: { en: 'mano', partes: () => [caja(0.09, 0.17, 0.016, NEGRO, en(0, 0.09, 0.07)), caja(0.076, 0.145, 0.004, '#bfe6f5', en(0, 0.09, 0.06))] },
  mapa: { en: 'mano', partes: () => [caja(0.46, 0.32, 0.008, '#f3ead2', en(0.2, 0.08, 0.1, { gx: -0.5 })), ...[[0.1, 0.11], [0.22, 0.03], [0.32, 0.12]].map(([x, y], i) => caja(0.11, 0.05, 0.012, ['#8fce6b', '#74c0fc', '#e2382f'][i], en(x, y, 0.1, { gx: -0.5 })))] },
  bocata: { en: 'mano', partes: () => [tubo([-0.08, 0.03, 0.09], [0.17, 0.03, 0.09], 0.05, '#d99a4a', 12), caja(0.26, 0.018, 0.1, ROJO, en(0.045, 0.035, 0.105))] },
  camara: { en: 'mano', partes: () => [caja(0.17, 0.11, 0.07, NEGRO, en(0.08, 0.04, 0.08)), [new T.CylinderGeometry(0.04, 0.045, 0.09, 16), '#374151', en(0.08, 0.04, 0.15, { gx: Math.PI / 2 })], caja(0.05, 0.03, 0.04, PLATA, en(0.08, 0.11, 0.08))] },
  gel: { en: 'mano', partes: () => [caja(0.055, 0.13, 0.018, '#ff5a3c', en(0, 0.09, 0.06)), caja(0.03, 0.03, 0.016, PLATA, en(0, 0.168, 0.06)), caja(0.057, 0.03, 0.02, '#fffdf6', en(0, 0.085, 0.06))] },
  barrita: { en: 'mano', partes: () => [caja(0.055, 0.17, 0.028, '#8a5a34', en(0, 0.1, 0.06)), caja(0.062, 0.1, 0.034, '#2f9e44', en(0, 0.065, 0.06))] },
  platano: { en: 'mano', partes: () => [tubo([0, 0, 0.06], [0.012, 0.08, 0.045], 0.024, '#ffd23f'), tubo([0.012, 0.08, 0.045], [0, 0.16, 0.06], 0.023, '#ffd23f'), bola(0.024, '#ffd23f', en(0.012, 0.08, 0.045)), tubo([0, 0.155, 0.06], [-0.006, 0.19, 0.07], 0.009, '#6b4a1f', 6)] },
  bomba: { en: 'mano', partes: () => [tubo([0.05, -1, 0.05], [0.05, -0.35, 0.05], 0.03, '#8b949c'), tubo([0.05, -0.4, 0.05], [0.05, 0.02, 0.05], 0.012, PLATA), tubo([-0.07, 0.03, 0.05], [0.17, 0.03, 0.05], 0.018, NEGRO, 8)] },

  // ---------- Los que se te ponen al lado ----------
  medallas: { en: 'tronco', partes: () => [[-0.07, 0.19, '#f7c600'], [0, 0.15, '#f7c600'], [0.07, 0.19, '#f7c600'], [-0.035, 0.09, PLATA], [0.04, 0.08, '#c98436']].flatMap(([x, y, color], i) => [tubo([x * 0.9, 0.42, 0.1], [x, y + 0.03, 0.2], 0.007, [ROJO, '#2a86e0', '#fffdf6'][i % 3], 5), [new T.CylinderGeometry(0.034, 0.034, 0.012, 16), color, en(x, y, 0.205, { gx: Math.PI / 2 - 0.2 })]]) },
  copa: { en: 'bici', partes: () => [[new T.CylinderGeometry(0.085, 0.045, 0.13, 18), '#f7c600', en(0, 1.2, 0.62)], tubo([0, 1.05, 0.62], [0, 1.14, 0.62], 0.016, '#f7c600'), [new T.CylinderGeometry(0.05, 0.06, 0.035, 18), '#7a3f22', en(0, 1.04, 0.62)], ...deLado((x) => [rosca(0.036, 0.009, '#f7c600', en(0.09 * x, 1.205, 0.62))])] },
  cinta: { en: 'cabeza', partes: () => [rosca(0.1, 0.016, '#fffdf6', en(0, 0.055, 0, { gx: Math.PI / 2 - 0.08, sz: 1.5 })), ...deLado((x) => [caja(0.018, 0.1, 0.006, '#fffdf6', en(0.018 * x, 0.0, -0.118, { gx: 0.25, gz: 0.3 * x }))])] },
  integral: { en: 'cabeza', tinte: 'casco', partes: () => [bola(0.137, BLANCO, en(0, 0.012, -0.008, { sy: 1.05 }), 24), bola(0.075, BLANCO, en(0, -0.062, 0.085, { sx: 1.1, sy: 0.6 }), 18), bola(0.118, NEGRO, en(0, 0.022, 0.038, { sy: 0.5, sx: 1.02 }), 22)] },
  gorro: { en: 'cabeza', tinte: 'casco', partes: () => [bola(0.117, BLANCO, en(0, 0.028, -0.012, { sy: 1.02 }), 22)] },
  nadar: { en: 'cabeza', partes: () => [...deLado((x) => [bola(0.027, '#12324d', en(0.038 * x, 0.014, 0.091, { sy: 0.8, sz: 0.55 })), bola(0.012, '#74c0fc', en(0.036 * x, 0.018, 0.103, { sz: 0.4 }))]), tubo([-0.014, 0.014, 0.1], [0.014, 0.014, 0.1], 0.006, NEGRO, 5)] },
  gorra: { en: 'cabeza', partes: () => [bola(0.119, '#fffdf6', en(0, 0.05, -0.008, { sy: 0.78 }), 20), [new T.CylinderGeometry(0.085, 0.085, 0.012, 18), '#2f8f4e', en(0, 0.062, 0.105, { gx: 0.15 })], bola(0.012, '#2f8f4e', en(0, 0.143, -0.008))] },
  lazo: { en: 'cabeza', partes: () => [...deLado((x) => [cono(0.045, 0.08, '#ffd23f', en(0.045 * x, 0.165, -0.02, { gz: Math.PI / 2 * x, sz: 0.5 }))]), bola(0.02, '#ffd23f', en(0, 0.165, -0.02))] },
  chispa: { en: 'cabeza', partes: () => [tubo([0, 0.11, 0], [0.04, 0.18, 0], 0.013, '#ffe14d', 6), tubo([0.04, 0.18, 0], [-0.02, 0.2, 0], 0.013, '#ffe14d', 6), tubo([-0.02, 0.2, 0], [0.03, 0.29, 0], 0.013, '#ffe14d', 6)] },
  microfono: { en: 'cabeza', partes: () => [rosca(0.118, 0.01, NEGRO, en(0, 0.03, -0.01)), ...deLado((x) => [bola(0.036, NEGRO, en(0.108 * x, 0.005, -0.005, { sx: 0.6 }))]), tubo([0.105, -0.01, 0.01], [0.045, -0.055, 0.12], 0.005, NEGRO, 5), bola(0.018, ROJO, en(0.04, -0.056, 0.124))] },
  raqueta: { en: 'tronco', partes: () => [rosca(0.12, 0.012, '#e2382f', en(-0.1, 0.45, -0.21, { gz: 0.35, sy: 1.25 })), ...[-0.06, -0.02, 0.02, 0.06].flatMap((d) => [tubo([-0.1 + d * 0.94, 0.45 + d * 0.34 - 0.11, -0.21], [-0.1 + d * 0.94 - 0.07, 0.45 + d * 0.34 + 0.12, -0.21], 0.003, BLANCO, 4), tubo([-0.2, 0.42 + d * 1.4, -0.21], [0.0, 0.48 + d * 1.4, -0.21], 0.003, BLANCO, 4)]), tubo([-0.045, 0.31, -0.21], [0.05, 0.06, -0.19], 0.017, NEGRO)] },
  pala: { en: 'tronco', partes: () => [tubo([-0.62, 0.62, -0.2], [0.62, -0.06, -0.2], 0.014, NEGRO), ...deLado((x) => [bola(0.12, '#ff5a3c', en(-0.7 * x, 0.28 + 0.385 * x, -0.2, { sx: 1.35, sy: 0.6, sz: 0.12, gz: -0.5 }), 18)])] },
  piolet: { en: 'tronco', partes: () => [tubo([0.12, 0.02, -0.18], [-0.12, 0.46, -0.2], 0.012, '#c98436'), tubo([-0.21, 0.4, -0.2], [-0.03, 0.5, -0.2], 0.013, PLATA), cono(0.015, 0.06, PLATA, en(-0.235, 0.385, -0.2, { gz: 2.1 })), ...[0.075, 0.095, 0.115].map((r) => rosca(r, 0.013, '#e2382f', en(0.02, 0.12, -0.175 - (r - 0.075) * 0.5, { sy: 1.15 })))] },
  palos: { en: 'tronco', partes: () => [tubo([0.1, -0.02, -0.21], [-0.06, 0.42, -0.24], 0.07, '#2f8f4e', 14), ...[[-0.1, 0.62, PLATA], [-0.03, 0.66, '#7a5230'], [-0.13, 0.7, PLATA]].flatMap(([x, y, color], i) => [tubo([-0.055 + i * 0.01, 0.4, -0.24], [x, y, -0.25 - i * 0.02], 0.007, PLATA, 5), bola(0.034, color, en(x - 0.012, y, -0.25 - i * 0.02, { sx: 1.3, sy: 0.7, sz: 0.6 }))])] },
  almohada: { en: 'tronco', partes: () => [bola(0.2, '#fffdf6', en(0, 0.24, -0.23, { sx: 1.05, sy: 0.72, sz: 0.42 }), 18), ...[-0.09, 0, 0.09].map((x) => caja(0.022, 0.26, 0.012, CELESTE_CLARO, en(x, 0.24, -0.312)))] },
  balon: { en: 'bici', partes: () => [bola(0.115, '#fffdf6', en(0, 1.13, 0.68), 20), ...[[0, 0, 1], [0, 1, 0], [0.9, 0.3, 0.3], [-0.9, 0.3, 0.3], [0.55, 0.6, -0.6], [-0.55, 0.6, -0.6], [0.5, -0.5, 0.7], [-0.5, -0.5, 0.7]].map(([x, y, z]) => bola(0.036, NEGRO, en(x * 0.088, 1.13 + y * 0.088, 0.68 + z * 0.088))), rosca(0.09, 0.01, PLATA, en(0, 1.045, 0.68, { gx: Math.PI / 2 }))] },
  canasta: { en: 'bici', partes: () => [bola(0.13, '#e8792b', en(0, 1.15, 0.68), 22), rosca(0.131, 0.004, NEGRO, en(0, 1.15, 0.68)), rosca(0.131, 0.004, NEGRO, en(0, 1.15, 0.68, { gx: Math.PI / 2 })), rosca(0.131, 0.004, NEGRO, en(0, 1.15, 0.68, { gy: Math.PI / 2 })), rosca(0.1, 0.011, ROJO, en(0, 1.055, 0.68, { gx: Math.PI / 2 }))] },
  volante: { en: 'bici', partes: () => [rosca(0.13, 0.02, NEGRO, en(0, 1.14, 0.56, { gx: -0.5, sy: 0.75 })), caja(0.15, 0.08, 0.03, '#374151', en(0, 1.14, 0.56, { gx: -0.5 })), ...[[-0.045, ROJO], [0, '#6be36b'], [0.045, '#ffd23f']].map(([x, color]) => bola(0.013, color, en(x, 1.15, 0.54))), tubo([0, 1.0, 0.52], [0, 1.1, 0.56], 0.016, NEGRO, 6)] },
  carenado: { en: 'bici', partes: () => [bola(0.2, '#f04e23', en(0, 0.92, 0.66, { sx: 0.95, sy: 1.05, sz: 0.8 }), 22), bola(0.12, '#bfe6f5', en(0, 1.1, 0.64, { sx: 1, sy: 0.8, sz: 0.8 }), 18), ...deLado((x) => [bola(0.034, '#fff6b8', en(0.08 * x, 0.93, 0.8, { sz: 0.5 }))]), ...deLado((x) => [tubo([0.09 * x, 0.42, -0.35], [0.11 * x, 0.56, -0.78], 0.035, PLATA, 10)])] },
  calculadora: { en: 'bici', partes: () => [caja(0.22, 0.32, 0.03, '#374151', en(0, 1.18, 0.62, { gx: -0.35 })), caja(0.18, 0.07, 0.01, '#c9e8b0', en(0, 1.275, 0.571, { gx: -0.35 })), ...[0, 1, 2].flatMap((f) => [-0.06, -0.02, 0.02, 0.06].map((x, c) => caja(0.03, 0.032, 0.012, c === 3 ? '#f57c14' : '#fffdf6', en(x, 1.19 - f * 0.05, 0.6 + f * 0.018, { gx: -0.35 }))))] },
  rosquilla: { en: 'bici', partes: () => [rosca(0.085, 0.045, '#d99a4a', en(0, 1.15, 0.64, { gx: -0.3 })), rosca(0.085, 0.036, '#ff9ccb', en(0, 1.153, 0.625, { gx: -0.3 })), ...[0, 1, 2, 3, 4, 5].map((i) => bola(0.009, ['#fffdf6', '#2a86e0', '#ffd23f'][i % 3], en(Math.cos(i * 1.047) * 0.085, 1.153 + Math.sin(i * 1.047) * 0.082, 0.587 + Math.sin(i * 1.047) * 0.026)))] },
  plumas: { en: 'bici', partes: () => [bola(0.04, '#fffdf6', en(0, 1.08, 0.64)), [new T.CylinderGeometry(0.09, 0.034, 0.13, 14, 1, true), '#fffdf6', en(0, 1.165, 0.64)], rosca(0.055, 0.006, '#2f8f4e', en(0, 1.14, 0.64, { gx: Math.PI / 2 }))] },
  guante: { en: 'mano', partes: () => [bola(0.06, '#ff8a3c', en(0, 0.02, 0.03, { sx: 1.05, sy: 0.55, sz: 1.3 }), 14), ...[-0.045, -0.015, 0.015, 0.045].map((x) => tubo([x, 0.02, 0.08], [x * 1.3, 0.025, 0.15], 0.017, '#fffdf6', 8))] },
};
