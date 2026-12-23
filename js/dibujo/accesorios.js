// Lo que distingue a unos ciclistas de otros: boinas, barbas, cestas, alforjas… Cada cosa cuelga de la cabeza, del tronco o de la bici.
// Lo que va en blanco puro y con «tinte» se tiñe del color de cada uno.
import { bola, caja, en, entre, tubo } from './piezas.js';
import * as T from '../terceros/three.module.min.js';

const [BLANCO, NEGRO, HAYA, MIMBRE, ROJO, PLATA] = ['#ffffff', '#1b1e24', '#e2b27c', '#c79a56', '#d8322c', '#c3ccd6'];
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
    rosca(0.098, 0.022, '#fbf8f2', en(0, 0.008, 0.012, { gx: -0.12, sy: 1.12 })),
    bola(0.122, NEGRO, en(0, 0.022, -0.035, { sy: 1.1 }), 22),
    [new T.CylinderGeometry(0.11, 0.17, 0.24, 16), NEGRO, en(0, -0.09, -0.085, { gx: 0.35, sz: 0.55 })],
  ] },
  ojos: { en: 'cabeza', partes: () => deLado((x) => [bola(0.0165, NEGRO, en(0.036 * x, 0.012, 0.088, { sy: 1.25, sz: 0.5 })), bola(0.005, BLANCO, en(0.031 * x, 0.02, 0.0965))]) },
  bigote: { en: 'cabeza', tinte: 'pelo', partes: () => deLado((x) => [bola(0.034, BLANCO, en(0.026 * x, -0.05, 0.094, { gz: -0.35 * x, sy: 0.42, sz: 0.5 })), bola(0.014, BLANCO, en(0.056 * x, -0.053, 0.082, { gz: 0.5 * x, sy: 0.6 }))]) },
  barba: { en: 'cabeza', tinte: 'pelo', partes: () => [bola(0.074, BLANCO, en(0, -0.09, 0.052, { sx: 1.05, sy: 0.72, sz: 0.82 }), 18), ...deLado((x) => [bola(0.03, BLANCO, en(0.07 * x, -0.06, 0.038, { sy: 1.4, sz: 0.8 })), bola(0.026, BLANCO, en(0.02 * x, -0.052, 0.094, { gz: -0.3 * x, sy: 0.36, sz: 0.4 }))])] },
  // Los pelos que asoman por los agujeros del casco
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
};
