// Levanta Gijón entero y dice dónde van los árboles y la gente.
import * as T from '../../../js/terceros/three.module.min.js';
import { enCeldas } from '../arboles.js';
import { dado, suerte } from '../azar.js';
import { aparcados } from '../madera/coches.js';
import { Lote } from '../mallas.js';
import { TOPE } from '../materiales.js';
import { dibujoAsfalto, terreno } from '../mundo.js';
import { ABAJO, ARRIBA, banco, HOMBRES, MUJERES, TELAS } from '../reparto.js';
import { edificios } from './fachadas.js';
import { aMano, monumentos } from './monumentos.js';
import { pinturasDeGijon } from './pinturas.js';
import { rotondas } from './rotondas.js';
import { negocios } from './negocios.js';
import { aguas, borde, mobiliario, suelos } from './suelo.js';
import { tuneles } from './tunel.js';
import { aTrazo } from './cruces.js';
import { muro, PILES } from './via.js';

const PINTURAS = ['#e4e6e6', '#23262b', '#9aa0a5', '#8d1f1c', '#23406f', '#d8dadb', '#5b6167', '#e4e6e6', '#3d5a47', '#b9b2a2'];
/** Los coches aparcados de la avenida, en fila y con sus huecos. */
function filasDeCoches(via) {
  const coches = [];
  const fila = (a, b, l, paso, lleno) => { for (let s = a, k = 0; s < b; s += paso, k += 1) { const t = suerte(k, Math.round(l * 10), 21); if (t < lleno) coches.push([s + via.atras + (t - 0.4) * 0.5, l, Math.PI / 2, PINTURAS[Math.floor(suerte(k, 9, Math.round(l))* PINTURAS.length)], suerte(k, 4, 6) > 0.9 ? 1.2 : 1]); } };
  for (const [a, b] of [[640, 738], [762, 895], [918, 1092], [1118, 1260], [1285, 1420], [1445, 1522]]) fila(a, b, 14.2, 5.9, 0.86);
  return coches;
}

export function* levantarGijon(via, casas, mat, poner) {
  const pintura = via.pintura = pinturasDeGijon(mat, via);
  const asfalto = mat.crear('ASFALTO', { dibujo: dibujoAsfalto(true), side: T.DoubleSide });
  // El terreno que queda bajo el mar no se ve: fuera
  const seco = (pieza, clase) => { if (pieza.userData.caja.max.y > -3.5) poner(pieza, clase); };
  const foto = { FOTO: 1 };
  yield* terreno(via, mat.crear('SUELO', { defines: { CERCANO: 1, ...foto } }), mat.crear('SUELO', { defines: foto }), seco);
  yield* suelos(via, mat, pintura, poner, asfalto);
  yield* rotondas(via, pintura, poner);
  yield* aguas(via, pintura, poner);
  yield* borde(via, pintura, poner);
  yield* mobiliario(via, pintura, poner);
  const muros = [];
  yield* edificios(via, pintura, poner, aMano, muros);
  yield* negocios(via, pintura, mat, poner, muros);
  yield* monumentos(via, pintura, mat, poner);
  yield* tuneles(via, pintura, poner);
  via.ficha.cosas = { coches: filasDeCoches(via), camiones: [] };
  yield* aparcados(via, mat, poner);
  return { farolas: [], tendales: [] };
}

// ---------- Árboles ----------
const VERDES = ['#5fa838', '#4f9a35', '#77b540', '#6b9a45', '#3f8a3a', '#7fa04a'].map((c) => new T.Color(c));
const TAMARINDO = ['#7f9a62', '#8ba46b', '#728f58'].map((c) => new T.Color(c));
export function plantarGijon(via) {
  const [a0, a1, a2, clase] = [[], [], [], []];
  const poner = (x, z, y, tam, alto, color, c = 0) => { a0.push(x, y - 0.12, z, suerte(Math.round(x * 3), Math.round(z * 3), 7) * 6.28); a1.push(tam, alto, c, 0); a2.push(...[color.r, color.g, color.b].map((v) => Math.round(Math.sqrt(Math.min(1, v / TOPE)) * 255)), 255); clase.push(c); };
  const d = via.datos.arboles;
  for (let k = 0; k < d.length; k += 4) {
    const [x, z, tam, tono] = [d[k] / 10, d[k + 1] / 10, d[k + 2] / 100, d[k + 3]];
    const c = via.calzada(x, z, 40);
    if (c.d < 3.9 + 2.2 * tam || via.enRotonda(x, z) < 2.2 + 2.2 * tam || aMano(x, z)) continue;
    // En la foto, el agua oscura del Piles pasa por copa de árbol; y el paseo de la ribera, libre
    if (via.alRio(x, z) < 3 || aTrazo(PILES[0], x, z) < 4 + 2 * tam) continue;
    poner(x, z, c.d < 26 ? c.y + 0.05 : via.base(x, z), tam, tam * (0.95 + 0.3 * suerte(k, 1, 2)), VERDES[Math.abs(tono + k) % VERDES.length]);
  }
  const junto = (s, l, tam, alto, paleta, c) => { const [x, y, z] = via.en(s, l, 0.12); poner(x, z, y, tam, alto, paleta[Math.floor(suerte(Math.round(s), 2, 3) * paleta.length)], c); };
  // Los tamarindos del paseo
  for (let s = 590; s < 1560; s += 8.5) if (![622, 749, 905, 1104, 1272, 1432, 1532].some((c) => Math.abs(c - s) < 4)) junto(s, -6.35, 0.44 + 0.1 * suerte(Math.round(s), 5, 5), 0.5 + 0.08 * suerte(Math.round(s), 6, 5), TAMARINDO, 0);
  // Los plátanos del Campo Valdés y los de la acera de enfrente
  for (const [x, z] of [[-1833, -920], [-1822, -909], [-1880, -904], [-1875, -893], [-1833, -932], [-1812, -916]]) poner(x, z, via.calzada(x, z, 90).y + 0.1, 0.95, 1.2, VERDES[2]);
  for (let s = 232; s < 368; s += 17) junto(s, 9.7, 0.7, 0.85, VERDES, 0);
  // Encima de los túneles
  for (const b of via.bocas) for (let k = 0; k < 46; k += 1) { const [m, l] = [8 + suerte(k, 1, 77) * (b.largo - 16), (suerte(k, 2, 77) - 0.5) * 52]; const h = [[0, 10.2], [9, 9], [15, 6.4], [24, 2.6], [34, -1]]; const e = Math.abs(l); const i = Math.max(1, h.findIndex(([q]) => q > e)); const y = h[i - 1][1] + ((h[i][1] - h[i - 1][1]) * (e - h[i - 1][0])) / (h[i][0] - h[i - 1][0]); poner(b.x + b.dx * m - b.dz * l, b.z + b.dz * m + b.dx * l, b.y + y, 0.7 + 0.6 * suerte(k, 3, 77), 0.8 + 0.6 * suerte(k, 4, 77), VERDES[k % 6], k % 3 === 0 ? 2 : 0); }
  return enCeldas(a0, a1, a2, clase);
}

// ---------- La gente ----------
/** A qué altura se pisa. */
export const altoEnGijon = (via) => (m, l) => { const s = m - via.atras; const y = via.junto(m, l)[1]; if (s > 1655 && s < 2150) return y + 0.07; return l < muro(s) ? via.playa(...[0, 2].map((e) => via.junto(m, l)[e])) : y + 0.14; };
/** Paseantes de ida y vuelta, corrillos mirando al mar, alguno sentado, perros, y unos pocos en la arena. */
export function genteDeGijon({ via, alto, solido }, clases) {
  const azar = dado(20270101);
  const de = (l) => l[Math.floor(azar() * l.length)];
  const [vecinos, bancos] = [[], []];
  const quienes = [...MUJERES, ...HOMBRES].filter((n) => n in clases);
  let ultimo = 0;
  const persona = (mas) => {
    ultimo = (ultimo + 1 + Math.floor(azar() * 3)) % quienes.length;
    const quien = quienes[ultimo];
    const mujer = MUJERES.includes(quien);
    const v = { quien, azar: dado(Math.floor(azar() * 1e9)), escala: 0.95 + azar() * 0.09 - (mujer ? 0.02 : 0), arriba: de(ARRIBA), abajo: de(ABAJO), tono: de(TELAS), complemento: azar() < 0.12 ? (mujer ? 'gorro' : 'boina') : null, x: 0, y: 0, z: 0, giro: 0, ...mas };
    vecinos.push(v);
    return v;
  };
  const M = (s) => s + via.atras;
  const quieta = (s, l, giro, mas) => { const [x, , z] = via.en(s, l); return persona({ x, y: alto(M(s), l), z, giro, fijo: true, ...mas }); };
  let perros = 0;
  const pasea = (s, l, largo = 40) => {
    const v = persona({ andaPor: [M(s - largo), M(s + largo)], s: M(s), lado: l, va: azar() < 0.5 ? 1 : -1, hace: 'anda' });
    if (azar() < 0.2) { const n = ['pastor', 'beagle'][perros++ % 2]; if (n in clases) vecinos.push({ quien: n, azar: dado(perros), escala: 0.95, con: v, aparte: 1, hace: 'anda', x: 0, y: 0, z: 0, giro: 0, fijo: true }); }
    return v;
  };
  for (let s = 75; s < 1540; s += 11 + azar() * 12) {
    const l = muro(s) + 4.6 + azar() * (s > 590 ? 4.2 : 3.4);
    const q = azar();
    if (q < 0.66) { const v = pasea(s, l); if (azar() < 0.4) persona({ andaPor: v.andaPor, s: v.s, lado: l + 0.75, va: v.va, hace: 'anda' }); }
    else if (q < 0.84) { const g = via.rumboEn(s) + Math.PI / 2; quieta(s, muro(s) + 0.75, g + azar() * 0.5 - 0.25, { hace: de(['mira', 'quieta']) }); if (azar() < 0.5) quieta(s + 0.9, muro(s) + 0.75, g - 0.4, { hace: 'charla' }); }
    else { const g = via.rumboEn(s); quieta(s - 0.45, l, g, { hace: 'charla' }); quieta(s + 0.45, l, g + Math.PI, { hace: de(['cuenta', 'quieta']) }); }
  }
  for (let s = 40; s < 600; s += 34 + azar() * 20) pasea(s, 6 + azar() * 1.6, 28);
  for (let s = 640; s < 1540; s += 40 + azar() * 30) pasea(s, 18 + azar() * 1.5, 35);
  for (let s = 1690; s < 2130; s += 22 + azar() * 26) pasea(s, 8.6 + azar() * 2.6, 35);
  for (let s = 120; s < 1400; s += 60 + azar() * 90) quieta(s, muro(s) - 14 - azar() * 14, azar() * 6.28, { hace: 'mira' });
  for (const [s, l] of [[1690, 9], [2130, 9], [30, -6.5], [-20, -7]]) quieta(s, l, via.rumboEn(Math.max(-100, s)) - (Math.sign(l) * Math.PI) / 2 * -1, { hace: 'aplaude', anima: 'aplaude' });
  const lote = new Lote(banco(), solido, 1);
  lote.subir();
  return { vecinos, bancos: lote };
}
