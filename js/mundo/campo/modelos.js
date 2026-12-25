// Lo que lleva explanada en cualquier carretera: el merendero y el polígono. Como los de ../parajes/modelos.js, reciben (barniz, sitio, via).
// Los nombres de los rótulos son inventados.
import * as T from '../../terceros/three.module.min.js';
import { tono, unaVez } from '../../dibujo/juguete.js';
import { en } from '../../dibujo/piezas.js';
import { gente } from '../adornos-piezas.js';
import { COLOR as C, bloque, cono, deLado, huevo, mover as llevar, muro, tejado, vara, veces, ventana } from '../lugar/formas.js';
import { COCHES, LUGARES, comensales, mesasDeBar } from '../parajes/modelos.js';
import { ASFALTO, CHAPA, GRAVA, HIERRO, PIEDRA, coche, lisa, patio, rotulo } from '../parajes/piezas.js';
import { corro } from './andarines.js';

// ---------- El merendero ----------

const carbayo = (x, z, alto) => [vara([x, -1, z], [x, alto * 0.55, z], 0.3, C.roble, 0.22), ...[[0, 0.72, 0, 0.36], [0.24, 0.6, 0.1, 0.26], [-0.25, 0.63, -0.06, 0.27], [0.02, 0.62, -0.25, 0.26]].map(([a, y, b, r], i) => huevo(x + a * alto, y * alto, z + b * alto, r * alto, r * alto * 0.78, r * alto, i % 2 ? C.verde : C.hoja, {}, 12))];
const MESAS = [[-5.4, 1.8, 0.15], [-1.6, -2.2, -0.2], [2.2, 2.4, 0.1], [5.4, -2.2, 0.25]];
/** La comida de encima: tortilla, empanada y la nevera al lado. */
const merienda = ([x, z], i) => [cono(x - 0.25, 0.79, z, 0.19, 0.19, 0.07, i % 2 ? C.amarillo : C.oro, 14), bloque(x + 0.35, 0.79, z + 0.05, 0.34, 0.09, 0.26, C.madera), bloque(x + 1.5, 0, z + 0.3, 0.55, 0.4, 0.36, i % 2 ? C.azul : C.rojo), bloque(x + 1.5, 0.4, z + 0.3, 0.58, 0.08, 0.39, C.blanco)];

const formaMerendero = unaVez(() => lisa([
  ...mesasDeBar(MESAS), ...MESAS.flatMap(merienda), ...carbayo(-7.6, -5.4, 7), ...carbayo(1.8, -5.6, 6.2), ...carbayo(12.4, -5.2, 6.6),
  // La fuente, la barbacoa y la papelera
  muro(8.2, -4.6, 1.5, 1.7, 0.7, PIEDRA), bloque(8.2, 0.25, -3.85, 1.5, 0.45, 0.9, PIEDRA), bloque(8.2, 0.62, -3.85, 1.15, 0.09, 0.6, C.cristal), vara([8.2, 1.15, -4.2], [8.2, 1.1, -3.9], 0.05, HIERRO),
  muro(-12.6, -4.4, 1.9, 0.85, 1, PIEDRA), bloque(-12.6, 0.85, -4.4, 1.6, 0.06, 0.8, HIERRO), muro(-12.6, -4.95, 1.9, 2.1, 0.35, PIEDRA), ...veces(4, (i) => [cono(-13.1 + i * 0.35, 0.91, -4.35, 0.06, 0.05, 0.28, C.teja, 7)]),
  cono(6.4, 0, 2.6, 0.26, 0.3, 0.85, C.verde, 12),
  // La valla de palos y el aparcamiento
  ...veces(8, (i) => [vara([-13.6 + i * 2.4, -0.6, 5.6], [-13.6 + i * 2.4, 0.95, 5.6], 0.07, C.roble)]), ...[0.45, 0.85].map((y) => vara([-13.6, y, 5.6], [3.2, y, 5.6], 0.05, C.madera)),
  patio(8.5, 6.5, GRAVA, 9.6, 3.4), ...coche(8, 3.6, 1.62, COCHES[2]), ...coche(11.4, 3.2, 1.5, COCHES[0]),
]));

function* merendero(barniz) {
  const forma = formaMerendero().clone();
  yield;
  const comen = gente(comensales(MESAS), barniz);
  const depie = gente([[-12.3, 0, -3.3, Math.PI], [7.9, 0, -2.9, 2.9], [5.6, 0, 0.8, 0.4]], barniz);
  yield;
  const juegan = corro(3, 1.9, barniz);
  const prau = new T.Group();
  prau.position.set(-10, 0, 1.4);
  prau.add(...juegan.cosas);
  return { cosas: [forma, ...comen.mallas, ...depie.mallas, prau], mover: juegan.mover };
}

// ---------- El polígono ----------

/** Quién hay en cada nave: [rótulo, fondo, letra]. */
const EMPRESAS = [
  [['MADREÑES INDUSTRIALES', '#7a4320', '#fff4df'], ['FABES A GRANEL', '#f4f1ea', '#c0392b'], ['TORNIELLOS PACHU', '#1f4fa0', '#ffd23f']],
  [['TALLERES EL RUXÍU', '#24232a', '#ffc83d'], ['CORCHOS Y TAPONES', '#2f8f4e', '#fffdf6'], ['MUEBLES COXOS', '#c0392b', '#fffdf6']],
  [['PARAGÜES 365', '#2a6fb8', '#fffdf6'], ['CHAPA Y PINTURA CHURRO', '#e8742c', '#24232a'], ['CENCERROS HIFI', '#ffc83d', '#7a4320']],
];
const PAREDES = ['#dfe3e6', '#e9dfc8', '#c9d6dc'].map(tono);
const CUBIERTAS = ['#8b9097', '#a65a45', '#5f7f8f'].map(tono);
const [NX, NZ, NA, NF, NH] = [27, -9, 23, 19, 7]; // cada cuánto hay una nave, dónde, y lo que mide

/** Un camión de caja, que mira a +x. */
const camion = (x, z, giro, color) => llevar([
  bloque(-1.4, 0.9, 0, 6.4, 2.6, 2.3, C.blanco), bloque(-1.4, 1.7, 0, 6.44, 0.7, 2.34, color), bloque(3, 0.6, 0, 1.9, 2.1, 2.2, color), bloque(3.5, 1.6, 0, 0.95, 0.85, 2.24, C.noche), bloque(0.4, 0.6, 0, 7.2, 0.3, 1.8, C.negro),
  ...[-3.6, -2.4, 2.9].flatMap((a) => deLado((k) => [[new T.CylinderGeometry(0.48, 0.48, 0.34, 14), C.negro, en(a, 0.48, k * 0.95, { gx: Math.PI / 2 })]])), ...deLado((k) => [bloque(3.97, 0.8, k * 0.75, 0.06, 0.22, 0.36, C.crema)]),
], en(x, 0, z, { gy: giro }));

function* poligono(barniz, { cual = 0 }) {
  const suyas = EMPRESAS[cual % EMPRESAS.length];
  const frente = NZ + NF / 2;
  const partes = [
    patio(84, 40, ASFALTO), ...suyas.flatMap((_, i) => {
      const x = (i - 1) * NX;
      return [
        muro(x, NZ, NA, NH, NF, PAREDES[i]), muro(x, NZ, NA + 0.12, 1.1, NF + 0.12, CUBIERTAS[i]), tejado(x, NH, NZ, NA + 0.8, 1.9, NF + 0.8, CUBIERTAS[i]),
        // El portón, medio abierto en una de ellas, la oficina y las tiras de luz
        bloque(x - 5, 0, frente, 6.4, 4.6, 0.12, i === 1 ? C.negro : HIERRO), ...veces(i === 1 ? 2 : 6, (k) => [bloque(x - 5, 4.6 - (k + 1) * 0.76, frente + 0.06, 6.3, 0.7, 0.1, CHAPA)]),
        ventana(x + 6, 0, frente + 0.08, 1.3, 2.3, C.cristal, true), ...[3.4, 8.4].map((a) => ventana(x + a, 1.1, frente + 0.08, 1.8, 1.2, C.cristal, true)), bloque(x + 6, 2.6, frente + 0.5, 3, 0.12, 1.1, CUBIERTAS[i]),
        ...[-6, 0, 6].map((a) => cono(x + a, NH + 0.9, NZ - 3, 0.45, 0.45, 1.1, CHAPA, 10)),
      ];
    }),
    ...camion(-32, 6.4, 0.05, C.rojo), ...camion(-5, 4.6, -Math.PI / 2, C.azul), ...camion(23, 6.8, 3.1, C.verde),
    ...[[-20, 0], [-17, 1], [-14, 4], [8, 5], [11, 1], [33, 3], [36, 0]].flatMap(([x, k]) => coche(x, 14, Math.PI / 2, COCHES[k])), ...veces(9, (i) => [bloque(-22 + i * 3, 0.06, 14, 0.12, 0.02, 4.4, C.blanco)]),
    // Palés, bidones y las farolas
    ...[[-22, 2.6, 3], [-20.4, 2.4, 2], [15.4, 3, 4]].flatMap(([x, z, n]) => veces(n, (i) => [bloque(x, i * 0.62, z, 1.2, 0.14, 1, C.roble), bloque(x, 0.14 + i * 0.62, z, 1.1, 0.46, 0.9, C.madera)])), ...veces(5, (i) => [cono(38 + (i % 2) * 0.7, 0, 3 + i * 0.4, 0.3, 0.3, 0.9, C.azul, 12)]),
    ...[-40, -13.5, 13.5, 40].flatMap((x) => [vara([x, -1, 10.5], [x, 8.4, 10.5], 0.1, HIERRO), bloque(x, 8.4, 11.2, 0.35, 0.14, 1.6, HIERRO)]),
    // El directorio de la entrada
    bloque(-1.5, -1, 18.4, 0.25, 6.4, 0.25, HIERRO), bloque(5.5, -1, 18.4, 0.25, 6.4, 0.25, HIERRO), bloque(2, 1.9, 18.4, 7, 3.4, 0.2, C.blanco),
  ];
  yield;
  const personas = gente([[-31, 0, 2.6, 0.4], [-29.8, 0, 2.9, -1.2], [-3.4, 0, 0.9, 2.6], [6, 0, 2.1, 0.2], [22.6, 0, 2.2, 0.6], [16.6, 0, 4, -2]], barniz);
  const cosas = [lisa(partes), ...personas.mallas];
  for (const [i, [nombre, fondo, letra]] of suyas.entries()) cosas.push(rotulo([(i - 1) * NX, 5.75, frente + 0.12], 15, 1.5, fondo, [[nombre, 0.53, 0.66, letra]], 0, 60));
  yield;
  cosas.push(rotulo([2, 3.6, 18.52], 6.8, 3.2, '#1f4fa0', [['POLÍGONU INDUSTRIAL', 0.2, 0.2, '#fffdf6'], ...suyas.map(([nombre], i) => [nombre, 0.45 + i * 0.19, 0.13, '#ffd23f'])]));
  return { cosas, mover() {} };
}

export const DEL_CAMPO = { merendero, surtidores: LUGARES.surtidores, poligono };

/** Para verlos en el estudio. */
export function muestra(que, barniz) {
  const obra = DEL_CAMPO[que](barniz, { cual: 1 });
  let paso = obra.next();
  while (!paso.done) paso = obra.next();
  const grupo = new T.Group();
  grupo.add(...paso.value.cosas);
  return { grupo, mover: paso.value.mover };
}
