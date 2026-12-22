// La estatua azul de la rotonda de El Berrón: una asturiana de madera con madreñas y pandereta. Diseño propio.
// Ejes: +z hacia delante, +y arriba y +x a su izquierda. Mide lo que una persona baja; la escala la pone quien la coloca.
import * as T from '../terceros/three.module.min.js';
import { bola, curvo, ensamblar, palo, pintura, tono } from '../dibujo/juguete.js';
import { en } from '../dibujo/piezas.js';
import { esfera, mezclar, redondeo, suave, superficie, torneado } from '../dibujo/torno.js';

const AZUL = tono('#3f9fe0');
const AZUL_CLARO = tono('#7cc4f2');
const ROJO = tono('#d23a2f');
const NEGRO = tono('#24232a');
const BLANCO = tono('#fffaf0');
const AMARILLO = tono('#ffc83d');
const MADERA = tono('#c08a4a');
const PELO = tono('#7a3b1d');
const PIEDRA = tono('#c9c2b2');

function forma() {
  const falda = (p) => (p.y < 0.2 || (p.y > 0.25 && p.y < 0.3) ? NEGRO : ROJO);
  const panuelo = (p) => (Math.sin(p.x * 48) * Math.sin(p.y * 48) * Math.sin(p.z * 48) > 0.32 ? BLANCO : AMARILLO);
  const partes = [
    // Falda con vuelo, blusa, dengue cruzado y mandil
    [torneado(0.13, 0.72, (v) => redondeo(v, 0.05, 0.02) * mezclar(0.37, 0.15, v ** 0.75), { vueltas: 48, anillos: 60 }), falda],
    [superficie((u, v) => {
      const a = Math.PI * mezclar(0.27, 0.73, u);
      const y = mezclar(0.22, 0.7, v);
      const radio = mezclar(0.37, 0.15, ((y - 0.13) / 0.59) ** 0.75) + 0.014;
      return [Math.cos(a) * radio, y, Math.sin(a) * radio];
    }, 20, 16), NEGRO],
    [torneado(0.66, 1.0, (v) => redondeo(v, 0.16, 0.34) * mezclar(0.16, 0.155, v), { vueltas: 36, anillos: 24 }), BLANCO],
    ...[-1, 1].map((x) => [curvo([[0.13 * x, 0.97, 0.03], [0.03 * x, 0.86, 0.165], [-0.09 * x, 0.73, 0.13]], () => 0.03, 14, 10), NEGRO]),
    palo([0, 0.96, 0], [0, 1.06, 0], 0.055, 0.055, AZUL, [0.02, 0.02]),
    // Cabeza, orejas, carrillos y nariz
    [esfera(0.235, 0.215, 0.215, 40, 30), AZUL, en(0, 1.23, 0)],
    bola(0.036, AZUL_CLARO, en(0, 1.2, 0.222)),
    // Moño a cada lado y flequillo, que asoman del pañuelo
    [curvo([[-0.185, 1.33, 0.09], [0, 1.4, 0.155], [0.185, 1.33, 0.09]], (t) => 0.05 * (0.6 + 0.4 * Math.sin(Math.PI * t)), 18, 10), PELO],
    // Pañuelo amarillo de lunares, atado atrás
    [superficie((u, v) => {
      const a = -u * Math.PI * 2;
      const b = mezclar(0.03, 0.5, v) * Math.PI;
      return [Math.cos(a) * Math.sin(b) * 0.252, Math.cos(b) * 0.232, Math.sin(a) * Math.sin(b) * 0.232];
    }, 40, 20), panuelo, en(0, 1.25, -0.022, { gx: -0.5 })],
    bola(0.045, AMARILLO, en(0, 1.17, -0.235)),
    ...[-1, 1].map((x) => palo([0.015 * x, 1.16, -0.235], [0.075 * x, 1.02, -0.27], 0.03, 0.045, AMARILLO)),
    [curvo([[-0.07, 1.135, 0.197], [0, 1.105, 0.212], [0.07, 1.135, 0.197]], () => 0.011, 12, 8), tono('#8c2430')],
    // Pandereta en alto, con sus sonajas
    [torneado(-0.022, 0.022, (v) => 0.125 * redondeo(v, 0.2, 0.2) ** 0.3, { vueltas: 36, anillos: 10 }), (p) => (Math.hypot(p.x + 0.36, p.y - 1.42) > 0.112 ? MADERA : BLANCO), en(-0.36, 1.42, 0.09, { gx: Math.PI / 2 })],
    ...Array.from({ length: 6 }, (_, i) => bola(0.019, AMARILLO, en(-0.36 + Math.cos(i * 1.05) * 0.127, 1.42 + Math.sin(i * 1.05) * 0.127, 0.09), 10)),
  ];
  for (const x of [-1, 1]) {
    partes.push(
      [esfera(0.036, 0.055, 0.026), AZUL, en(0.232 * x, 1.21, 0.0)],
      bola(0.018, AMARILLO, en(0.24 * x, 1.15, 0.01), 10),
      bola(0.06, PELO, en(0.205 * x, 1.09, -0.06)),
      [esfera(0.036, 0.018, 0.012), tono('#ef8fa0'), en(0.125 * x, 1.17, 0.178, { gy: 0.55 * x })],
      [esfera(0.034, 0.046, 0.014), BLANCO, en(0.074 * x, 1.262, 0.198, { gy: 0.34 * x, gx: -0.12 })],
      [esfera(0.017, 0.026, 0.01), NEGRO, en(0.07 * x, 1.258, 0.211, { gy: 0.34 * x })],
      bola(0.006, BLANCO, en(0.074 * x, 1.269, 0.22), 8),
      // Pierna y madreña, con sus tacos y la punta arriba
      palo([0.095 * x, 0.2, 0], [0.095 * x, 0.075, 0], 0.045, 0.045, BLANCO, [0.02, 0.02]),
      [esfera(0.068, 0.056, 0.13), MADERA, en(0.095 * x, 0.08, 0.05)],
      [curvo([[0.095 * x, 0.085, 0.14], [0.095 * x, 0.11, 0.19], [0.095 * x, 0.155, 0.205]], (t) => mezclar(0.04, 0.01, t), 10, 10), MADERA],
      ...[-0.03, 0.115].map((z) => palo([0.095 * x, 0.06, z], [0.095 * x, 0, z], 0.032, 0.026, MADERA, [0.02, 0.02])),
    );
  }
  // Un brazo arriba con la pandereta y el otro en jarras
  partes.push(
    palo([-0.14, 0.92, 0], [-0.29, 1.07, 0.03], 0.055, 0.05, BLANCO), palo([-0.29, 1.07, 0.03], [-0.35, 1.28, 0.07], 0.036, 0.03, AZUL),
    bola(0.043, AZUL, en(-0.35, 1.3, 0.075)),
    palo([0.14, 0.92, 0], [0.31, 0.8, 0.0], 0.055, 0.05, BLANCO), palo([0.31, 0.8, 0], [0.18, 0.69, 0.08], 0.036, 0.03, AZUL),
    bola(0.04, AZUL, en(0.175, 0.69, 0.085)),
  );
  // Peana de piedra
  partes.push([torneado(-0.42, 0, (v) => mezclar(0.52, 0.44, suave(0, 0.35, v)) * redondeo(v, 0.05, 0.06) ** 0.4, { vueltas: 40, anillos: 24 }), PIEDRA]);
  return ensamblar(partes);
}

/** @param alto metros de estatua, sin contar la peana */
export function crearEstatua(alto = 5) {
  const m = new T.Mesh(forma(), pintura(0.3));
  m.castShadow = true;
  m.scale.setScalar(alto / 1.47);
  return m;
}
