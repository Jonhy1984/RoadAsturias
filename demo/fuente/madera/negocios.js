// Los tres negocios que se reconocen al pasar. Forma y colores, a ojo de fotos; hechos aquí, sin sus logotipos y con el nombre cambiado.
import { en } from '../../../js/dibujo/piezas.js';
import { caja, faldon, plano, TIPOS } from '../edificios.js';
import { CHAPA, CRISTAL, LISO, MADERA, PARED, PIEDRA, TEJA, VIDRIERA } from '../mallas.js';

const CREMA = '#ead8a6';
const ALBERO = ['#d39a4c', PARED];

/** Un cuerpo a dos aguas con la fachada en el plano de M: de u0 a u1, y hacia atrás. */
function cuerpo(o, M, u0, u1, alto, fondo, color, teja, pende = 0.36) {
  const [u, w] = [(u0 + u1) / 2, u1 - u0];
  caja(o.m, M, u, (alto - o.fondo) / 2, -fondo / 2, w, alto + o.fondo, fondo, color, PARED, 0.75);
  const cima = alto + (fondo / 2) * pende;
  for (const s of [-1, 1]) {
    plano(o.m, M, [[u + (s * w) / 2, alto, 0], [u + (s * w) / 2, alto, -fondo], [u + (s * w) / 2, cima, -fondo / 2]], [s, 0, 0], color, PARED);
    const z = s > 0 ? 0.45 : -fondo - 0.45;
    faldon(o.m, M, [[u0 - 0.2, alto - 0.45 * pende + 0.1, z], [u1 + 0.2, alto - 0.45 * pende + 0.1, z], [u1 + 0.2, cima + 0.1, -fondo / 2], [u0 - 0.2, cima + 0.1, -fondo / 2]], teja, TEJA);
  }
  caja(o.d, M, u, alto - 0.1, 0.5, w + 0.4, 0.11, 0.12, '#d9cfae', LISO);
}
/** Hueco con el recercado ancho, de otro color. */
function hueco(o, M, u, abajo, w, h, puerta) {
  caja(o.m, M, u, abajo + h / 2 + (puerta ? 0.14 : 0), 0.03, w + 0.62, h + (puerta ? 0.34 : 0.62), 0.09, ...ALBERO);
  caja(o.m, M, u, abajo + h / 2, 0.05, w, h, 0.07, '#4a3020', MADERA, 0.6);
  for (const s of [-1, 1]) plano(o.m, M, [[u + s * w * 0.25 - w * 0.19, abajo + h * (puerta ? 0.42 : 0.08), 0.1], [u + s * w * 0.25 + w * 0.19, abajo + h * (puerta ? 0.42 : 0.08), 0.1], [u + s * w * 0.25 + w * 0.19, abajo + h * 0.94, 0.1], [u + s * w * 0.25 - w * 0.19, abajo + h * 0.94, 0.1]], [0, 0, 1], '#8f8c84', CRISTAL);
}

Object.assign(TIPOS, {
  /** Casa de comidas: garaje, cuerpo de dos plantas con toldo y cuerpo largo y bajo, pegados a la carretera. */
  comidas(o) {
    // Por detrás el monte cae: el suelo bueno es el de la puerta, a ras de carretera
    const { ancha } = o.caras[o.frente];
    const [x, , z] = en(0, 0, 0).premultiply(o.caras[o.frente].M).elements.slice(12);
    const sube = Math.max(0, o.via.suelo(x, z) - o.suelo);
    o.fondo += sube;
    const M = o.caras[o.frente].M.clone().multiply(en(0, sube, 0));
    const [a, b, c, d] = [-ancha / 2, -ancha / 2 + 6.4, -ancha / 2 + 14.6, ancha / 2];
    cuerpo(o, M, a, b, 2.7, 6.5, '#e6dcc0', o.teja);
    cuerpo(o, M, b, c, 5.5, 8.6, '#e4d6b4', o.teja);
    cuerpo(o, M, c, d, 3.75, 8.6, CREMA, o.teja);
    for (let y = 0.15; y < 2.1; y += 0.26) caja(o.m, M, a + 3.6, y, 0.06, 2.5, 0.24, 0.05, '#e9e7df', CHAPA, 0.7);
    const m = (b + c) / 2;
    hueco(o, M, m - 1.6, 0, 1.1, 2.15, true);
    hueco(o, M, m + 1.6, 0.75, 1.3, 1.35);
    for (const s of [-1, 0, 1]) o.ventana(M, m + s * 2.6, 4.1, 0.95, 1.2, 20 + s, { marco: '#4a3020', cerco: ['#c9bb98', PARED] });
    const n = Math.max(3, Math.round((d - c) / 2.3));
    for (let k = 0; k < n; k += 1) hueco(o, M, c + ((k + 0.5) * (d - c)) / n, k % 2 ? 0.75 : 0, 1, k % 2 ? 1.3 : 2.1, !(k % 2));
    o.casa.fachada = M;
    return { rotulos: [], tendales: [] };
  },
  /** La nave del taller: blanca, larga, de fibrocemento gris y con los portones azules. */
  taller(o) {
    const alto = 4.3;
    o.cuerpo(alto, '#e9e8e3', PARED);
    o.dosAguas(alto, { color: '#85888a', clase: CHAPA, pared: '#e9e8e3', pende: 0.24, vuelo: 0.35, testero: 0.25 });
    const { M, ancha } = o.caras[o.frente];
    const n = Math.max(1, Math.round(ancha / 13));
    for (let k = 0; k < n; k += 1) {
      const u = ((k + 0.5) / n - 0.5) * ancha;
      for (let x = -1.8; x <= 1.8; x += 0.4) caja(o.m, M, u + x, 1.8, 0.08, 0.38, 3.6, 0.06, '#1f6fb5', CHAPA, 0.8);
      for (let x = -1.1; x <= 1.1; x += 0.4) caja(o.d, M, u + 3.6 + x, 1.25, 0.08, 0.38, 2.5, 0.06, '#2a7cc4', CHAPA, 0.8);
      for (const s of [-4.6, 3.6]) { plano(o.m, M, [[u + s - 1.3, 2.75, 0.05], [u + s + 1.3, 2.75, 0.05], [u + s + 1.3, 3.55, 0.05], [u + s - 1.3, 3.55, 0.05]], [0, 0, 1], '#23282d', CRISTAL); for (const x of [-1.3, 0, 1.3]) caja(o.d, M, u + s + x, 3.15, 0.07, 0.08, 0.8, 0.05, '#c9ccca'); }
    }
    return { rotulos: [], tendales: [] };
  },
  /** La parrilla: comedor acristalado alrededor, terraza almenada de piedra, cuerpo de madera como un hórreo y chimenea. +x, al aparcamiento; -z, a la carretera. */
  parrilla(o) {
    const { m, d, a, l, fondo } = o;
    const B = o.base;
    const [x1, z1, techo] = [2, -l + 8, 3]; // hasta dónde llega la piedra
    const roble = '#4d3323';
    const naranja = '#c8683c';
    caja(m, B, 0, 0.1 - fondo / 2, 0, a * 2, fondo + 0.2, l * 2, '#b3ab9c', PIEDRA, 0.6);
    caja(m, B, (x1 - a) / 2, techo / 2, (z1 + l) / 2, x1 + a, techo, l - z1, '#c9c2b4', PIEDRA, 0.8);
    // El comedor: cristal de suelo a techo y pilares de madera
    const vidrio = (p, q, mira) => plano(m, B, [[p[0], 0.25, p[1]], [q[0], 0.25, q[1]], [q[0], 2.6, q[1]], [p[0], 2.6, p[1]]], mira, '#7d8a8c', CRISTAL, 0.8);
    const luz = (p, q, mira) => plano(m, B, [[p[0], 0.5, p[1]], [q[0], 0.5, q[1]], [q[0], 1.05, q[1]], [p[0], 1.05, p[1]]], mira, '#e9dcc0', VIDRIERA, 0.8);
    vidrio([a - 0.2, -l + 0.2], [a - 0.2, l - 0.2], [1, 0, 0]);
    vidrio([-a + 0.2, -l + 0.2], [a - 0.2, -l + 0.2], [0, 0, -1]);
    vidrio([-a + 0.2, -l + 0.2], [-a + 0.2, z1], [-1, 0, 0]);
    vidrio([x1, l - 0.2], [a - 0.2, l - 0.2], [0, 0, 1]);
    for (let z = -l + 2; z < l - 2; z += 4.8) luz([a - 0.17, z], [a - 0.17, z + 1.8], [1, 0, 0]);
    for (let x = -a + 1.5; x < a - 2; x += 4.4) luz([x, -l + 0.17], [x + 1.8, -l + 0.17], [0, 0, -1]);
    const pilar = (x, z) => { caja(m, B, x, 1.45, z, 0.24, 2.6, 0.24, roble, MADERA, 0.7); caja(d, B, x, 0.32, z, 0.32, 0.4, 0.32, '#e9e6de', PARED); };
    for (let k = 0; k <= 8; k += 1) pilar(a - 0.1, -l + 0.1 + (k * (l * 2 - 0.2)) / 8);
    for (let k = 0; k < 6; k += 1) pilar(-a + 0.1 + (k * (a * 2 - 0.2)) / 6, -l + 0.1);
    const [bajo, arriba] = [2.75, 3.95];
    faldon(m, B, [[a + 0.6, bajo, -l - 0.6], [a + 0.6, bajo, l + 0.6], [x1, arriba, l + 0.6], [x1, arriba, z1]], naranja);
    faldon(m, B, [[-a - 0.3, bajo, -l - 0.6], [a + 0.6, bajo, -l - 0.6], [x1, arriba, z1], [-a - 0.3, arriba, z1]], naranja);
    // La terraza, con sus almenas y sus tablas blancas
    const almenas = (p, q) => {
      const [largo, n] = [Math.hypot(q[0] - p[0], q[1] - p[1]), Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 2.3)];
      for (let k = 0; k <= n; k += 1) caja(m, B, p[0] + ((q[0] - p[0]) * k) / n, techo + 0.6, p[1] + ((q[1] - p[1]) * k) / n, 0.6, 1.3, 0.6, '#c9c2b4', PIEDRA, 0.9);
      for (const y of [0.45, 0.85]) caja(d, B, (p[0] + q[0]) / 2, techo + y, (p[1] + q[1]) / 2, q[0] === p[0] ? 0.07 : largo, 0.12, q[0] === p[0] ? largo : 0.07, '#efede6', MADERA, 0.9);
    };
    almenas([-a + 0.3, z1 + 0.3], [-a + 0.3, l - 0.3]);
    almenas([-a + 0.3, l - 0.3], [x1 - 0.3, l - 0.3]);
    almenas([-a + 0.3, z1 + 0.3], [x1 - 0.3, z1 + 0.3]);
    // Encima, el cuerpo de madera, a cuatro aguas
    const [w, h] = [6.6, 9.4];
    const S = B.clone().multiply(en(-1.6, 0, (z1 + l) / 2));
    caja(m, S, 0, techo + 1.35, 0, w, 2.7, h, roble, MADERA, 0.6);
    for (const s of [-1, 1]) { for (let z = -3.6; z <= 3.6; z += 2.4) plano(m, S, [[(s * w) / 2 + s * 0.04, techo + 0.9, z - 0.6], [(s * w) / 2 + s * 0.04, techo + 0.9, z + 0.6], [(s * w) / 2 + s * 0.04, techo + 2.1, z + 0.6], [(s * w) / 2 + s * 0.04, techo + 2.1, z - 0.6]], [s, 0, 0], '#5b6266', CRISTAL); for (const x of [-1.5, 1.5]) plano(m, S, [[x - 0.6, techo + 0.9, (s * h) / 2 + s * 0.04], [x + 0.6, techo + 0.9, (s * h) / 2 + s * 0.04], [x + 0.6, techo + 2.1, (s * h) / 2 + s * 0.04], [x - 0.6, techo + 2.1, (s * h) / 2 + s * 0.04]], [0, 0, s], '#5b6266', CRISTAL); }
    const antes = [o.base, o.a, o.l];
    Object.assign(o, { base: S, a: w / 2, l: h / 2 });
    const cima = o.cuatroAguas(techo + 2.75, { color: naranja, pende: 0.4, vuelo: 0.9 });
    for (const s of [-1, 1]) caja(d, S, 0, cima + 0.25, (s * (h - w)) / 2, 0.28, 0.6, 0.28, '#b9b1a2', PIEDRA);
    Object.assign(o, { base: antes[0], a: antes[1], l: antes[2] });
    // La chimenea de la parrilla y la leña
    caja(m, B, -a + 1, 4.2, l + 0.7, 1.9, 8.4, 1.4, '#c9c2b4', PIEDRA, 0.8);
    caja(m, B, -a + 1, 8.7, l + 0.7, 1.2, 1.4, 1, '#c9c2b4', PIEDRA, 0.9);
    caja(d, B, -a + 1, 9.75, l + 0.7, 1.5, 0.1, 1.3, '#4a4f52', LISO);
    for (let y = 0; y < 6; y += 1) for (let k = 0; k < 7 - y; k += 1) caja(m, B, -a + 3.2 + k * 0.62 + y * 0.31, 0.2 + y * 0.32, l + 1.1, 0.5, 0.28, 1.5, ['#b98a55', '#a57746', '#c79a66'][(k + y) % 3], MADERA, 0.7);
    return { rotulos: [], tendales: [] };
  },
});
