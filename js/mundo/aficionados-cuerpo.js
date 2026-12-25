// El cuerpo de la gente de los puertos, por piezas: piernas, tronco, cabeza, pelo, gorros y brazos. Todo con pocas caras, que son muchos.
// Cada pieza es [forma, color, matriz, { mueve, tela }]. «mueve» dice cómo se menea y «tela», de qué se tiñe en cada persona.
import * as T from '../terceros/three.module.min.js';
import { tono } from '../dibujo/juguete.js';
import { en, entre } from '../dibujo/piezas.js';
import { esfera, mezclar, redondeo, suave, torneado } from '../dibujo/torno.js';
import { BLANCO, CARBON, OSCURO, PIEL } from './adornos-piezas.js';

export const [NADA, ROPA, PELO, PIERNA, TEZ] = [0, 1, 2, 3, 4];
export const CANAS = tono('#e9e4da');

// [x e y del eje, cuánto va de lado a lado, cuánto de atrás adelante]
export const QUIETO = [0, 0, 0, 0];
export const HOMBRO = 0.235;
export const CABEZA = [0, 1.45, 0.09, 0.05];
export const brazoDe = (lado, deLado, adelante) => [HOMBRO * lado, 1.3, deLado, adelante];

export const vara = (a, b, grueso, fino, color, mueve = QUIETO, tela = NADA) => {
  const largo = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  return [torneado(-largo / 2, largo / 2, (v) => redondeo(v, 0.14, 0.14) * mezclar(grueso, fino, v), { vueltas: 7, anillos: 4 }), color, entre(a, b), { mueve, tela }];
};
export const huevo = (x, y, z, [ancho, alto, fondo], color, mueve = QUIETO, tela = NADA, [vueltas, anillos] = [10, 7], giros = {}) => [esfera(ancho, alto, fondo, vueltas, anillos), color, en(x, y, z, giros), { mueve, tela }];
export const deCabeza = (forma, color, matriz, tela = NADA) => [forma, color, matriz, { mueve: CABEZA, tela }];

/** Lleva unas piezas a otro sitio, y más pequeñas si hace falta, con sus ejes de movimiento. */
export const llevar = (partes, x, y, z = 0, talla = 1) => partes.map(([forma, color, matriz, como]) => {
  const [ex, ey, lado, adelante] = como.mueve;
  return [forma, color, en(x, y, z, { sx: talla, sy: talla, sz: talla }).multiply(matriz ?? new T.Matrix4()), { ...como, mueve: [ex * talla + x, ey * talla + y, lado, adelante] }];
});

/** Un brazo doblado por el codo, del hombro a la mano. */
export const brazo = (lado, codo, mano, mueve = QUIETO, { manga = BLANCO, tela = ROPA, mujer = false } = {}) => {
  const g = mujer ? 0.84 : 1;
  const hombro = [(mujer ? 0.195 : HOMBRO) * lado, 1.3, 0];
  return [vara(hombro, codo, 0.076 * g, 0.064 * g, manga, mueve, tela), vara(codo, mano, 0.056 * g, 0.046 * g, PIEL, mueve, TEZ), huevo(...mano, [0.057 * g, 0.057 * g, 0.057 * g], PIEL, mueve, TEZ, [7, 5])];
};
export const dosBrazos = (codo, mano, mueve, como) => [-1, 1].flatMap((k) => brazo(k, [codo[0] * k, codo[1], codo[2]], [mano[0] * k, mano[1], mano[2]], mueve ? brazoDe(k, ...mueve) : QUIETO, como));

export function tronco({ mujer = false, camisa = BLANCO, tela = ROPA } = {}) {
  const deHombre = (v) => { const r = redondeo(v, 0.2, 0.3); return [r * 0.232, r * mezclar(0.2, 0.17, v)]; };
  // Cadera, talle, pecho y hombros
  const deMujer = (v) => {
    const r = redondeo(v, 0.12, 0.25);
    const [talle, pecho] = [suave(0.05, 0.42, v) * (1 - suave(0.42, 0.72, v)), Math.exp(-(((v - 0.7) / 0.14) ** 2))];
    return [r * (0.206 - 0.05 * talle), r * (0.158 - 0.03 * talle + 0.035 * pecho)];
  };
  return [[torneado(0.76, 1.42, mujer ? deMujer : deHombre, { vueltas: 12, anillos: mujer ? 9 : 6 }), camisa, null, { mueve: QUIETO, tela }], vara([0, 1.36, 0], [0, 1.52, 0.01], 0.06, 0.058, PIEL, CABEZA, TEZ)];
}

/** La cabeza con su cara, sin pelo. Con «sonrie», la boca cerrada y contenta. */
export function cara({ mujer = false, gafas = null, sonrie = false } = {}) {
  const k = mujer ? 0.94 : 1;
  const partes = [
    huevo(0, 1.62, 0.01, [0.165 * k, 0.185 * k, 0.165 * k], PIEL, CABEZA, TEZ, [12, 8]),
    huevo(0, 1.615, 0.175, [0.03 * k, 0.028 * k, 0.03 * k], tono('#d98a5e'), CABEZA, TEZ, [6, 4]),
    // La boca, bien abierta, que están animando
    sonrie ? deCabeza(new T.TorusGeometry(0.05 * k, 0.009, 5, 10, 2.1).rotateZ(-Math.PI / 2 - 1.05), tono(mujer ? '#b3323a' : '#7d2620'), en(0, 1.585, 0.158, { gx: 0.25 })) : huevo(0, 1.54, 0.143, [0.05 * k, 0.034 * k, 0.025], tono(mujer ? '#b3323a' : '#7d2620'), CABEZA, NADA, [8, 4]),
  ];
  for (const x of [-1, 1]) {
    if (gafas === 'sol') partes.push(huevo(0.07 * x, 1.655, 0.15, [0.052, 0.034, 0.022], CARBON, CABEZA, NADA, [8, 4]));
    else partes.push(huevo(0.062 * x, 1.655, 0.148, [0.02, 0.028, 0.014], CARBON, CABEZA, NADA, [6, 4]));
    if (gafas === 'ver') partes.push(deCabeza(new T.TorusGeometry(0.042, 0.007, 4, 10), OSCURO, en(0.064 * x, 1.655, 0.165)));
  }
  return partes;
}

// ---------- Pelo y gorros ----------

const mechon = (matriz, ancho, alto, fondo) => deCabeza(esfera(ancho, alto, fondo, 10, 6), BLANCO, matriz, PELO);
export const PEINADOS = {
  corto: () => [mechon(en(0, 1.7, -0.035), 0.176, 0.14, 0.17)],
  melena: () => [mechon(en(0, 1.705, -0.03), 0.178, 0.13, 0.17), mechon(en(0, 1.56, -0.09), 0.185, 0.2, 0.115)],
  coleta: () => [mechon(en(0, 1.7, -0.03), 0.17, 0.132, 0.165), mechon(en(0, 1.74, -0.21), 0.062, 0.062, 0.062), mechon(en(0, 1.6, -0.26, { gx: 0.25 }), 0.055, 0.16, 0.055)],
  mono: () => [mechon(en(0, 1.695, -0.035), 0.172, 0.135, 0.168), mechon(en(0, 1.86, -0.07), 0.08, 0.075, 0.08)],
  trenzas: () => [mechon(en(0, 1.7, -0.03), 0.174, 0.132, 0.167), ...[-1, 1].map((x) => mechon(en(0.165 * x, 1.5, 0.01, { gz: 0.12 * x }), 0.042, 0.15, 0.042))],
};
/** Lo que asoma por debajo de un gorro. */
export const nuca = (mujer) => (mujer ? [mechon(en(0, 1.57, -0.075), 0.172, 0.17, 0.115)] : [mechon(en(0, 1.63, -0.05), 0.172, 0.09, 0.14)]);

export const montera = () => [
  deCabeza(torneado(0, 0.085, (v) => 0.18 * redondeo(v, 0.12, 0.12) ** 0.25, { vueltas: 12, anillos: 4 }), CARBON, en(0, 1.7, 0, { gx: -0.1 })),
  deCabeza(torneado(0, 0.22, (v) => mezclar(0.16, 0.012, v ** 0.9), { vueltas: 10, anillos: 5 }), CARBON, en(0.02, 1.76, -0.01, { gx: -0.16, gz: -0.3 })),
];
export const boina = () => [deCabeza(esfera(0.2, 0.062, 0.2, 14, 6), CARBON, en(0.02, 1.775, -0.01, { gz: -0.14 })), deCabeza(esfera(0.016, 0.03, 0.016, 5, 4), CARBON, en(0.02, 1.84, -0.01))];
export const gorra = () => [deCabeza(esfera(0.176, 0.115, 0.176, 12, 7), BLANCO, en(0, 1.715, -0.005), ROPA), deCabeza(esfera(0.12, 0.014, 0.12, 10, 4), BLANCO, en(0, 1.725, 0.17, { gx: 0.12 }), ROPA)];
export const paja = () => [deCabeza(torneado(0, 0.025, (v) => 0.29 * redondeo(v, 0.3, 0.3) ** 0.3, { vueltas: 14, anillos: 3 }), tono('#e6c877'), en(0, 1.735, -0.01, { gx: -0.08 })), deCabeza(esfera(0.165, 0.13, 0.165, 12, 6), tono('#e6c877'), en(0, 1.76, -0.01)), deCabeza(torneado(0, 0.045, () => 0.172, { vueltas: 12, anillos: 1 }), BLANCO, en(0, 1.76, -0.01), ROPA)];
export const casco = () => [
  deCabeza(esfera(0.185, 0.135, 0.205, 12, 7), BLANCO, en(0, 1.735, -0.015, { gx: -0.08 }), ROPA),
  ...[-0.09, 0, 0.09].map((x) => deCabeza(esfera(0.02, 0.03, 0.15, 6, 5), CARBON, en(x, 1.848 - Math.abs(x) * 0.35, -0.01))),
];
export const bigote = () => [-1, 1].map((x) => deCabeza(esfera(0.062, 0.024, 0.03, 8, 5), BLANCO, en(0.05 * x, 1.575, 0.16, { gz: -0.25 * x }), PELO));
export const barba = () => [deCabeza(esfera(0.135, 0.1, 0.09, 10, 6), BLANCO, en(0, 1.495, 0.08), PELO)];

// ---------- De cintura para abajo ----------

const ANCAS = (mujer) => (mujer ? 0.098 : 0.11);
const zapato = (x, z = 0.05, y = 0.05) => huevo(x, y, z, [0.074, 0.056, 0.135], OSCURO, QUIETO, NADA, [8, 4]);
export const PIERNAS = {
  pantalon: ({ mujer }) => [-1, 1].flatMap((x) => [vara([ANCAS(mujer) * x, 0.84, 0], [0.12 * x, 0.05, 0], mujer ? 0.105 : 0.115, mujer ? 0.068 : 0.085, BLANCO, QUIETO, PIERNA), zapato(0.125 * x)]),
  corto: ({ mujer }) => [-1, 1].flatMap((x) => [vara([ANCAS(mujer) * x, 0.84, 0], [0.115 * x, 0.46, 0], 0.115, 0.1, BLANCO, QUIETO, PIERNA), vara([0.115 * x, 0.52, 0], [0.12 * x, 0.05, 0], 0.074, 0.05, PIEL, QUIETO, TEZ), zapato(0.125 * x)]),
  culote: ({ mujer }) => [-1, 1].flatMap((x) => [vara([ANCAS(mujer) * x, 0.86, 0], [0.115 * x, 0.42, 0], 0.112, 0.082, CARBON), vara([0.115 * x, 0.48, 0], [0.12 * x, 0.05, 0], 0.074, 0.05, PIEL, QUIETO, TEZ), huevo(0.125 * x, 0.05, 0.05, [0.07, 0.055, 0.135], BLANCO, QUIETO, NADA, [8, 4])]),
  falda: () => [
    [torneado(0.42, 0.95, (v) => redondeo(v, 0.03, 0.1) * mezclar(0.285, 0.17, v ** 0.8), { vueltas: 14, anillos: 5 }), BLANCO, null, { mueve: QUIETO, tela: PIERNA }],
    ...[-1, 1].flatMap((x) => [vara([0.09 * x, 0.55, 0], [0.105 * x, 0.05, 0], 0.07, 0.048, PIEL, QUIETO, TEZ), zapato(0.11 * x)]),
  ],
  saya: () => [[torneado(0.1, 0.98, (v) => redondeo(v, 0.03, 0.1) * mezclar(0.31, 0.19, v), { vueltas: 14, anillos: 6 }), BLANCO, null, { mueve: QUIETO, tela: PIERNA }], zapato(-0.13), zapato(0.13)],
  /** Sentado en una silla: las rodillas para delante. */
  sentado: ({ mujer }) => [-1, 1].flatMap((x) => [vara([ANCAS(mujer) * x, 0.5, 0], [0.13 * x, 0.52, 0.45], 0.108, 0.082, BLANCO, QUIETO, PIERNA), vara([0.13 * x, 0.54, 0.43], [0.13 * x, 0.06, 0.5], 0.08, 0.062, BLANCO, QUIETO, PIERNA), zapato(0.13 * x, 0.56)]),
};
