// Lo que comparten los sitios de verdad que hay junto a la carretera: casas, mesas, coches y rótulos. En metros, con +z hacia la carretera.
import * as T from '../../terceros/three.module.min.js';
import { ensamblar, tono } from '../../dibujo/juguete.js';
import { en, lamina, LETRA } from '../../dibujo/piezas.js';
import { HONDO, COLOR as C, bloque, cono, deLado, mover, muro, silueta, tejado, vara, veces, ventana } from '../lugar/formas.js';

export const [CAL, TEJA, PIEDRA, HIERRO, ASFALTO, GRAVA, CHAPA, PINO] = ['#fff4df', '#c9502c', '#b9ad95', '#3a3d45', '#6d6f76', '#bdb3a0', '#dfe3e6', '#2f6b3c'].map(tono);

const lisos = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
/** Una pieza sin veta: de cerca, una pared barnizada parece un tablón. */
export function lisa(partes) {
  const m = new T.Mesh(ensamblar(partes), lisos);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/** Un dibujo colgado, de cara a +z. */
export function cuadro([x, y, z], ancho, alto, puntos, dibujar, giro = 0) {
  const m = new T.Mesh(new T.PlaneGeometry(ancho, alto), new T.MeshLambertMaterial({ map: lamina(Math.round(ancho * puntos), Math.round(alto * puntos), dibujar) }));
  m.position.set(x, y, z);
  m.rotation.y = giro;
  return m;
}

/** Un renglón centrado que quepa en «ancho». */
export function renglon(l, texto, x, y, ancho, cuerpo, color, letra = `"Arial Black", Impact, ${LETRA}`) {
  Object.assign(l, { fillStyle: color, textAlign: 'center', textBaseline: 'middle' });
  let tam = cuerpo;
  do { l.font = `900 ${tam}px ${letra}`; tam -= 2; } while (l.measureText(texto).width > ancho && tam > 10);
  l.fillText(texto, x, y);
}

/** Un rótulo de renglones: [texto, dónde (0 a 1), cuerpo (0 a 1), color]. */
export const rotulo = (sitio, ancho, alto, fondo, renglones, giro = 0, puntos = 90) => cuadro(sitio, ancho, alto, puntos, (l, w, h) => {
  l.fillStyle = fondo;
  l.fillRect(0, 0, w, h);
  Object.assign(l, { strokeStyle: renglones[0][3], lineWidth: h * 0.035 });
  l.strokeRect(h * 0.05, h * 0.05, w - h * 0.1, h * 0.9);
  for (const [texto, donde, cuerpo, color, letra] of renglones) renglon(l, texto, w / 2, h * donde, w * 0.9, h * cuerpo, color, letra);
}, giro);

/** Una casa de pueblo con la cumbrera a lo largo de x: zócalo de piedra, ventanas con contras y tejado de teja. */
export function casona(ancho, fondo, alto, { pared = CAL, contras = C.verde, plantas = 2, corredor = true, sube = 2.4 } = {}) {
  const z = fondo / 2;
  const cada = alto / plantas;
  const huecos = Math.floor((ancho - 2) / 2.9);
  const sitio = (i) => ((i + 0.5) / huecos - 0.5) * (ancho - 1.6);
  const deVentana = (x, y) => [ventana(x, y, z + 0.05, 1, 1.3, C.noche, true), bloque(x, y - 0.12, z, 1.3, 0.12, 0.3, C.blanco), ...deLado((k) => [bloque(x + k * 0.76, y, z + 0.02, 0.46, 1.3, 0.08, contras)])];
  return [
    muro(0, 0, ancho, alto, fondo, pared), muro(0, 0, ancho + 0.16, 1, fondo + 0.16, PIEDRA),
    ...deLado((k) => veces(Math.floor(alto / 0.6), (i) => [bloque(k * (ancho / 2 - 0.2), i * 0.6, z - 0.2, i % 2 ? 0.5 : 0.8, 0.55, 0.55, PIEDRA)])),
    tejado(0, alto, 0, fondo + 1.6, sube, ancho + 1.4, TEJA, { gy: Math.PI / 2 }), bloque(ancho * 0.3, alto + sube * 0.5, -1, 0.9, sube * 0.9, 0.9, PIEDRA),
    ...veces(plantas, (p) => veces(huecos, (i) => {
      if (!p && i === huecos >> 1) return [ventana(sitio(i), 0, z + 0.1, 1.5, 2.3, contras, true), bloque(sitio(i), 2.3, z, 1.9, 0.2, 0.4, C.roble)];
      return deVentana(sitio(i), p * cada + 0.95);
    })),
    ...(corredor && plantas > 1 ? [
      bloque(0, cada - 0.05, z + 0.7, ancho * 0.8, 0.16, 1.5, C.roble), bloque(0, cada + 0.95, z + 1.38, ancho * 0.8, 0.1, 0.12, C.roble),
      ...veces(Math.round(ancho * 1.6), (i) => [bloque(((i + 0.5) / Math.round(ancho * 1.6) - 0.5) * ancho * 0.8, cada, z + 1.38, 0.07, 1, 0.07, C.madera)]),
      ...deLado((k) => [vara([k * ancho * 0.39, 0, z + 1.38], [k * ancho * 0.39, alto + 0.4, z + 1.38], 0.08, C.roble)]),
    ] : []),
  ];
}

/** Una mesa de merendero con sus dos bancos. */
export const mesa = (x, z, giro = 0, y = 0) => mover([
  bloque(0, 0.7, 0, 1.9, 0.08, 0.85, C.madera), ...deLado((k) => [bloque(k * 0.65, -0.3, 0, 0.12, 1, 0.6, C.roble), bloque(0, 0.4, k * 0.78, 1.9, 0.07, 0.32, C.madera), bloque(k * 0.65, 0.3, 0, 0.1, 0.1, 1.7, C.roble)]),
  ...[[-0.5, 0.1], [0.1, -0.15], [0.55, 0.2]].flatMap(([a, b]) => [cono(a, 0.78, b, 0.045, 0.045, 0.2, C.hoja, 8), cono(a, 0.98, b, 0.04, 0.018, 0.12, C.hoja, 8)]),
], en(x, y, z, { gy: giro }));

export const sombrilla = (x, z, color, y = 0) => [vara([x, y - 0.3, z], [x, y + 2.6, z], 0.035, C.blanco), cono(x, y + 2.15, z, 1.55, 0.05, 0.55, color, 8)];

/** Un coche de juguete que mira a +x. */
export const coche = (x, z, giro, color, y = 0) => mover([
  silueta([[-1.95, 0.35], [1.95, 0.35], [2, 0.85], [1.05, 1], [0.45, 1.5], [-1.15, 1.52], [-1.75, 1.02], [-2, 0.95]], 1.66, color, en(0, 0, 0)),
  silueta([[0.95, 1.02], [0.42, 1.43], [-1.08, 1.45], [-1.55, 1.02]], 1.7, C.noche, en(0, 0, 0)), bloque(-0.25, 1, 0, 0.12, 0.46, 1.72, color),
  ...[-1.22, 1.22].flatMap((a) => deLado((k) => [[new T.CylinderGeometry(0.34, 0.34, 0.22, 14), C.negro, en(a, 0.34, k * 0.76, { gx: Math.PI / 2 })], [new T.CylinderGeometry(0.18, 0.18, 0.24, 10), C.gris, en(a, 0.34, k * 0.76, { gx: Math.PI / 2 })]])),
  ...deLado((k) => [bloque(1.95, 0.62, k * 0.58, 0.1, 0.16, 0.3, C.crema), bloque(-1.95, 0.68, k * 0.6, 0.1, 0.16, 0.26, C.rojo)]),
], en(x, y, z, { gy: giro }));

/** Una placa de suelo, que se mete en la tierra. */
export const patio = (ancho, fondo, color, x = 0, z = 0, sube = 0.06) => bloque(x, -HONDO, z, ancho, HONDO + sube, fondo, color);

/** Un ciprés de los de seto, en cono. */
export const conifera = (x, z, alto, y = 0) => [vara([x, y - 1, z], [x, y + 1, z], 0.2, C.roble), cono(x, y + 0.7, z, alto * 0.24, alto * 0.13, alto * 0.55, PINO, 9), cono(x, y + alto * 0.5, z, alto * 0.18, 0.05, alto * 0.5, C.hoja, 9)];

export const peñasco = (x, y, z, a, b, c, color, giro = 0) => [new T.DodecahedronGeometry(1, 0), color, en(x, y, z, { gy: giro, gx: giro * 0.7, sx: a, sy: b, sz: c })];
/** Las piedras vienen sin índice: se lo ponemos para poder juntarlas con lo demás. */
export const conIndice = (partes) => partes.map(([g, ...resto]) => { if (!g.index) g.setIndex([...Array(g.attributes.position.count).keys()]); return [g, ...resto]; });
