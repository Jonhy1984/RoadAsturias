// Los animales de la orilla, en juguete: burros, cabras, mastines, gallinas y las fieras del monte. Las vacas son las de vacas.js.
// Cada especie son cinco piezas que se repiten: cuerpo, cabeza, cara, rabo y pata. Lo que va en blanco puro se tiñe del color de cada animal.
// En metros, con +z hacia delante y las patas en y = 0.
import * as T from '../../terceros/three.module.min.js';
import { bola, curvo, ensamblar, palo, tono, tumbado } from '../../dibujo/juguete.js';
import { en } from '../../dibujo/piezas.js';
import { esfera, limitar, mezclar, redondeo, suave } from '../../dibujo/torno.js';

const [BLANCO, NEGRO, ROSA, HUESO, ROJO, ORO] = ['#ffffff', '#1f1b1a', '#e6a593', '#f1e6cc', '#d8342b', '#e8a93a'].map(tono);
const mezcla = new T.Color();
/** Un color que pasa de «a» a «b» entre dos alturas, o entre dos sitios a lo largo. */
const pasa = (a, b, desde, hasta, eje = 'y') => (p) => mezcla.copy(a).lerp(b, suave(desde, hasta, p[eje]));
const dos = (hacer) => [-1, 1].flatMap(hacer);

/** El tronco, tumbado de «desde» a «hasta»: medio ancho, medio alto y a qué altura va. */
const tronco = (desde, hasta, ancho, alto, centro, color, panza = 0.12, cruz = 0) => [tumbado(desde, hasta, (v) => {
  const punta = redondeo(v, 0.24, 0.24);
  const tripa = Math.exp(-(((v - 0.45) / 0.3) ** 2));
  return { ancho: punta * ancho * (1 + panza * tripa), sube: punta * alto * (1 + cruz * v), baja: punta * alto * (1 + panza * 2 * tripa), centro: centro + 0.05 * v };
}, 20, 16), color];
/** Una cabeza tumbada hacia delante, que se afila hasta el morro. */
const testa = (atras, delante, ancha, morro, color) => [tumbado(atras, delante, (v) => {
  const punta = redondeo(v, 0.32, 0.2);
  const r = mezclar(ancha, morro, suave(0.35, 0.85, v));
  return { ancho: punta * r, sube: punta * r * 0.95, baja: punta * r * 0.9, centro: -0.35 * morro * v };
}, 18, 16), color];
const ojos = (x, y, z, r) => dos((k) => [[esfera(r, r * 1.2, r * 0.7, 10, 8), tono('#fffdf6'), en(k * x, y, z, { gy: k * 0.6 })], bola(r * 0.6, NEGRO, en(k * (x + r * 0.28), y, z + r * 0.42), 8)]);
const oreja = (x, y, z, ancha, larga, giros, color = BLANCO, dentro = ROSA) => dos((k) => [
  [esfera(ancha, larga, ancha * 0.4, 10, 8), color, en(k * x, y, z, { gx: giros[0], gz: -k * giros[1] })],
  [esfera(ancha * 0.62, larga * 0.78, ancha * 0.3, 8, 6), dentro, en(k * x, y, z + ancha * 0.2, { gx: giros[0], gz: -k * giros[1] })],
]);
const pata = (largo, arriba, abajo, casco, color = BLANCO) => [palo([0, 0.06, 0], [0, 0.05 - largo, 0], arriba, abajo, color), [esfera(abajo * 1.25, 0.05, abajo * 1.45, 10, 6), casco, en(0, 0.045 - largo, abajo * 0.3)]];

/**
 * Cada especie: sus cinco piezas; «cuello», de dónde sale la cabeza [y, z]; «patas» [x, z] y «cadera», su altura; «baja», lo que se agacha a comer;
 * «anda», metros por segundo; «lejos», lo que se aparta de su sitio; «tintes», de qué color sale cada uno; «calma», los segundos que tarda
 * en cambiar de idea, y «talla», lo que se agranda para que se le vea desde la bici.
 */
const ESPECIES = {
  burro: {
    cuerpo: () => [
      tronco(-0.72, 0.62, 0.27, 0.28, 0.9, pasa(tono('#efe9df'), BLANCO, 0.62, 0.8)), ...dos((k) => [[esfera(0.13, 0.26, 0.17, 12, 8), BLANCO, en(k * 0.15, 0.78, -0.5)], [esfera(0.12, 0.24, 0.14, 12, 8), BLANCO, en(k * 0.15, 0.78, 0.42)]]),
      // La cruz del lomo
      palo([0, 1.2, -0.6], [0, 1.24, 0.5], 0.03, 0.03, tono('#4a4440')), ...dos((k) => [palo([0, 1.24, 0.34], [k * 0.27, 0.95, 0.34], 0.026, 0.02, tono('#4a4440'))]),
    ],
    cabeza: () => [
      palo([0, -0.06, -0.12], [0, 0.42, 0.3], 0.19, 0.14, BLANCO), [testa(0.08, 0.86, 0.17, 0.115, pasa(BLANCO, tono('#fbf6ec'), 0.6, 0.68, 'z'))[0], pasa(BLANCO, tono('#fbf6ec'), 0.6, 0.68, 'z'), en(0, 0.52, 0.06, { gx: 0.5 })],
      ...oreja(0.12, 0.85, 0.2, 0.065, 0.24, [-0.15, 0.32]), [curvo([[0, 0.02, -0.26], [0, 0.42, 0.03], [0, 0.72, 0.18]], () => 0.045, 10, 8), tono('#3d3835')],
    ],
    cara: () => [...ojos(0.135, 0.52, 0.36, 0.045), ...dos((k) => [bola(0.022, NEGRO, en(k * 0.055, 0.17, 0.83), 8)])],
    rabo: () => [palo([0, 0, 0], [0, -0.42, -0.08], 0.03, 0.02, BLANCO), [esfera(0.05, 0.14, 0.05, 8, 6), tono('#3d3835'), en(0, -0.5, -0.09)]],
    pata: () => pata(0.72, 0.085, 0.05, NEGRO), cuello: [1.05, 0.5], cola: [1.12, -0.72], patas: [[0.15, 0.42], [-0.15, 0.42], [0.15, -0.5], [-0.15, -0.5]], cadera: 0.72, baja: 1.15, anda: 0.5, lejos: 3, calma: [5, 12],
    tintes: ['#8f8a86', '#6f5a4c', '#a59d95'],
  },
  cabra: {
    cuerpo: () => [tronco(-0.45, 0.4, 0.18, 0.19, 0.6, BLANCO, 0.2), ...dos((k) => [[esfera(0.09, 0.17, 0.12, 10, 8), BLANCO, en(k * 0.1, 0.52, -0.3)]]), [esfera(0.09, 0.09, 0.1, 10, 8), ROSA, en(0, 0.38, -0.2)]],
    cabeza: () => [palo([0, -0.05, -0.08], [0, 0.24, 0.14], 0.12, 0.085, BLANCO), [testa(0, 0.36, 0.095, 0.058, BLANCO)[0], BLANCO, en(0, 0.31, 0.08, { gx: 0.45 })], ...oreja(0.13, 0.32, 0.1, 0.035, 0.1, [0, 1.45])],
    cara: () => [
      ...ojos(0.078, 0.31, 0.22, 0.028), ...dos((k) => [[curvo([[k * 0.045, 0.37, 0.1], [k * 0.07, 0.52, 0.03], [k * 0.12, 0.6, -0.1], [k * 0.17, 0.57, -0.2]], (t) => 0.026 * Math.sqrt(1 - 0.96 * t), 10, 8), tono('#6d6259')], bola(0.012, NEGRO, en(k * 0.025, 0.155, 0.41), 6)]),
      palo([0, 0.14, 0.3], [0, 0.0, 0.3], 0.028, 0.008, tono('#fffdf6')),
      [new T.TorusGeometry(0.1, 0.016, 6, 16), ROJO, en(0, 0.1, 0.03, { gx: 1.1 })], [esfera(0.035, 0.045, 0.035, 8, 6), ORO, en(0, 0.02, 0.12)],
    ],
    rabo: () => [palo([0, 0, 0], [0, 0.11, -0.06], 0.035, 0.015, BLANCO)],
    pata: () => pata(0.5, 0.05, 0.032, NEGRO), cuello: [0.72, 0.32], cola: [0.72, -0.43], patas: [[0.1, 0.27], [-0.1, 0.27], [0.1, -0.32], [-0.1, -0.32]], cadera: 0.5, baja: 1.2, anda: 0.7, lejos: 4, calma: [3, 8],
    tintes: ['#fffaf0', '#b0733f', '#4b3a30', '#f3e3c8', '#8a5a34'], talla: 1.15,
  },
  mastin: {
    cuerpo: () => [tronco(-0.5, 0.46, 0.22, 0.22, 0.62, BLANCO, 0.05, 0.2), ...dos((k) => [[esfera(0.12, 0.2, 0.16, 12, 8), BLANCO, en(k * 0.12, 0.52, -0.34)], [esfera(0.1, 0.19, 0.12, 12, 8), BLANCO, en(k * 0.13, 0.55, 0.32)]]), [esfera(0.15, 0.16, 0.12, 12, 8), tono('#fff6e6'), en(0, 0.58, 0.4)]],
    cabeza: () => [
      palo([0, -0.05, -0.1], [0, 0.17, 0.13], 0.2, 0.165, BLANCO), [esfera(0.175, 0.16, 0.17, 16, 12), BLANCO, en(0, 0.26, 0.16)],
      ...dos((k) => [[esfera(0.055, 0.13, 0.03, 10, 8), tono('#5b4636'), en(k * 0.18, 0.22, 0.13, { gz: k * 0.22 })]]),
    ],
    cara: () => [
      [esfera(0.1, 0.085, 0.13, 14, 10), tono('#3b2e27'), en(0, 0.2, 0.31)], [esfera(0.045, 0.032, 0.03, 10, 8), NEGRO, en(0, 0.245, 0.435)], ...ojos(0.075, 0.31, 0.3, 0.026),
      [esfera(0.035, 0.012, 0.075, 10, 6), tono('#e8788a'), en(0, 0.125, 0.4, { gx: 0.5 })],
      [new T.TorusGeometry(0.185, 0.028, 8, 20), tono('#7a3f22'), en(0, 0.05, 0.02, { gx: 1.05 })], ...[-1, -0.4, 0.4, 1].map((a) => [new T.ConeGeometry(0.018, 0.05, 6), tono('#c3ccd6'), en(Math.sin(a) * 0.21, 0.0 + 0.02 * Math.cos(a), Math.cos(a) * 0.18, { gx: 1.5, gz: -a })]),
    ],
    rabo: () => [[curvo([[0, 0, 0], [0, 0.02, -0.16], [0, 0.16, -0.27], [0, 0.32, -0.22]], (t) => 0.05 * (1 - 0.45 * t), 10, 8), BLANCO]],
    pata: () => pata(0.5, 0.085, 0.06, tono('#fff1dc')), cuello: [0.76, 0.36], cola: [0.72, -0.48], patas: [[0.13, 0.31], [-0.13, 0.31], [0.12, -0.34], [-0.12, -0.34]], cadera: 0.5, baja: 0.55, anda: 0.8, lejos: 5, calma: [5, 11], menea: 1,
    tintes: ['#d9a866', '#c9b18f', '#a77a4a', '#e6d6b8'], talla: 1.2,
  },
  gallina: {
    cuerpo: () => [[esfera(0.13, 0.12, 0.17, 14, 10), BLANCO, en(0, 0.27, -0.01, { gx: -0.25 })], ...dos((k) => [[esfera(0.03, 0.08, 0.12, 10, 8), pasa(tono('#d9d0c4'), BLANCO, 0.2, 0.32), en(k * 0.12, 0.28, -0.03, { gx: -0.2 })]])],
    cabeza: () => [palo([0, -0.05, -0.02], [0, 0.13, 0.05], 0.065, 0.045, BLANCO), bola(0.052, BLANCO, en(0, 0.16, 0.06), 12)],
    cara: () => [
      [new T.ConeGeometry(0.018, 0.05, 6), ORO, en(0, 0.155, 0.13, { gx: Math.PI / 2 })], ...ojos(0.036, 0.17, 0.09, 0.012), ...[[0.215, 0.085], [0.225, 0.06], [0.215, 0.035]].map(([y, z]) => bola(0.018, ROJO, en(0, y, z, { sx: 0.6 }), 8)), ...dos((k) => [bola(0.014, ROJO, en(k * 0.012, 0.112, 0.105), 6)]),
    ],
    rabo: () => [-0.5, 0, 0.5].map((a) => [esfera(0.022, 0.095, 0.045, 8, 6), BLANCO, en(Math.sin(a) * 0.045, 0.07, -0.05, { gx: -0.55, gz: -a * 0.5 })]),
    pata: () => [palo([0, 0.03, 0], [0, -0.15, 0], 0.014, 0.01, ORO), ...[-0.5, 0, 0.5].map((a) => palo([0, -0.15, 0], [Math.sin(a) * 0.05, -0.155, Math.cos(a) * 0.055], 0.008, 0.006, ORO))],
    cuello: [0.34, 0.1], cola: [0.34, -0.14], patas: [[0.05, 0], [-0.05, 0]], cadera: 0.16, baja: 1.75, anda: 0.55, lejos: 2.6, calma: [1.2, 4], picotea: true,
    tintes: ['#a9572a', '#fffaf0', '#2d2a2c', '#c98a4a'], talla: 1.6, patasAparte: true,
  },
  jabali: {
    cuerpo: () => [tronco(-0.55, 0.5, 0.25, 0.28, 0.55, pasa(tono('#d8c8b8'), BLANCO, 0.35, 0.6), 0.05, 0.25), ...[-0.35, -0.15, 0.05, 0.25, 0.42].map((z) => [new T.ConeGeometry(0.05, 0.16, 5), tono('#4a4038'), en(0, 0.86 + z * 0.12, z, { gx: -0.5 })])],
    cabeza: () => [[testa(-0.12, 0.56, 0.2, 0.085, BLANCO)[0], BLANCO, en(0, -0.04, 0, { gx: 0.28 })], ...oreja(0.13, 0.2, 0.08, 0.055, 0.1, [-0.2, 0.35])],
    cara: () => [[new T.CylinderGeometry(0.072, 0.08, 0.05, 14), ROSA, en(0, -0.21, 0.545, { gx: Math.PI / 2 + 0.28 })], ...dos((k) => [bola(0.016, NEGRO, en(k * 0.027, -0.21, 0.575), 6), [curvo([[k * 0.07, -0.24, 0.42], [k * 0.12, -0.2, 0.45], [k * 0.12, -0.11, 0.45]], (t) => 0.018 * Math.sqrt(1 - 0.95 * t), 8, 7), HUESO]]), ...ojos(0.125, 0.05, 0.22, 0.024)],
    rabo: () => [palo([0, 0, 0], [0.02, -0.18, -0.05], 0.02, 0.012, BLANCO)],
    pata: () => pata(0.36, 0.08, 0.045, NEGRO), cuello: [0.62, 0.44], cola: [0.66, -0.54], patas: [[0.14, 0.32], [-0.14, 0.32], [0.14, -0.36], [-0.14, -0.36]], cadera: 0.36, baja: 0.55, anda: 0.9, lejos: 4, calma: [3, 7],
    tintes: ['#5d4c40', '#6b5546'], talla: 1.5, crias: 'rayon',
  },
  rayon: {
    cuerpo: () => [[tronco(-0.24, 0.2, 0.1, 0.105, 0.22, BLANCO)[0], (p) => (Math.abs(((Math.atan2(p.x, p.y - 0.22) * 2.4 + 20) % 1) - 0.5) < 0.2 && p.y > 0.2 ? HUESO : tono('#8a5a34'))]],
    cabeza: () => [[testa(-0.05, 0.22, 0.085, 0.036, tono('#8a5a34'))[0], tono('#8a5a34'), en(0, 0, 0, { gx: 0.2 })], ...oreja(0.055, 0.085, 0.03, 0.024, 0.045, [-0.2, 0.35], tono('#7a4d2b'))],
    cara: () => [[new T.CylinderGeometry(0.03, 0.033, 0.02, 10), ROSA, en(0, -0.06, 0.215, { gx: Math.PI / 2 + 0.2 })], ...ojos(0.052, 0.025, 0.09, 0.014)],
    rabo: () => [palo([0, 0, 0], [0, 0.02, -0.07], 0.01, 0.005, tono('#8a5a34'))],
    pata: () => pata(0.15, 0.033, 0.02, NEGRO, tono('#8a5a34')), cuello: [0.25, 0.18], cola: [0.26, -0.23], patas: [[0.055, 0.12], [-0.055, 0.12], [0.055, -0.14], [-0.055, -0.14]], cadera: 0.15, baja: 0.5, anda: 1.1, lejos: 3, calma: [1.5, 4],
    tintes: ['#ffffff'], talla: 1.6,
  },
  lobo: {
    cuerpo: () => [tronco(-0.48, 0.42, 0.15, 0.17, 0.62, pasa(tono('#fff4e2'), BLANCO, 0.48, 0.64), 0, 0.25), ...dos((k) => [[esfera(0.075, 0.17, 0.11, 10, 8), BLANCO, en(k * 0.09, 0.54, -0.34)]]), [esfera(0.13, 0.17, 0.12, 12, 8), tono('#fff4e2'), en(0, 0.6, 0.36)]],
    cabeza: () => [palo([0, -0.06, -0.1], [0, 0.15, 0.1], 0.18, 0.15, BLANCO), [esfera(0.15, 0.135, 0.14, 16, 12), pasa(tono('#fff4e2'), BLANCO, 0.17, 0.25), en(0, 0.24, 0.12)], [testa(0, 0.3, 0.09, 0.055, BLANCO)[0], pasa(tono('#fff4e2'), BLANCO, 0.19, 0.23), en(0, 0.21, 0.16)],
      ...dos((k) => [[new T.ConeGeometry(0.06, 0.15, 4), BLANCO, en(k * 0.09, 0.4, 0.1, { gz: -k * 0.16, sz: 0.55 })], [new T.ConeGeometry(0.035, 0.1, 4), NEGRO, en(k * 0.09, 0.395, 0.119, { gz: -k * 0.16, sz: 0.55 })], [esfera(0.05, 0.09, 0.05, 10, 8), tono('#fff4e2'), en(k * 0.12, 0.18, 0.1)]])],
    cara: () => [bola(0.032, NEGRO, en(0, 0.215, 0.455), 8), ...dos((k) => [[esfera(0.026, 0.02, 0.014, 8, 6), ORO, en(k * 0.07, 0.275, 0.245, { gz: k * 0.4 })], bola(0.008, NEGRO, en(k * 0.071, 0.275, 0.258), 6)])],
    rabo: () => [[curvo([[0, 0, 0], [0, -0.1, -0.12], [0, -0.3, -0.2], [0, -0.45, -0.2]], (t) => 0.035 + 0.05 * Math.sin(Math.PI * Math.min(1, t * 1.05)), 10, 8), BLANCO]],
    pata: () => pata(0.52, 0.06, 0.034, NEGRO, pasa(tono('#fff4e2'), BLANCO, -0.3, -0.05)), cuello: [0.72, 0.36], cola: [0.7, -0.46], patas: [[0.09, 0.3], [-0.09, 0.3], [0.09, -0.34], [-0.09, -0.34]], cadera: 0.52, baja: 0.5, anda: 1, lejos: 5, calma: [5, 10],
    tintes: ['#7f8288', '#6d665f'], talla: 1.25,
  },
  oso: {
    cuerpo: () => [tronco(-0.85, 0.72, 0.46, 0.46, 0.92, BLANCO, 0.12, 0.12), ...dos((k) => [[esfera(0.24, 0.36, 0.3, 14, 10), BLANCO, en(k * 0.24, 0.72, -0.55)], [esfera(0.22, 0.36, 0.25, 14, 10), BLANCO, en(k * 0.27, 0.78, 0.48)]]), [esfera(0.3, 0.2, 0.32, 14, 10), BLANCO, en(0, 1.32, 0.42)]],
    cabeza: () => [palo([0, -0.05, -0.15], [0, 0.1, 0.18], 0.34, 0.28, BLANCO), [esfera(0.28, 0.27, 0.28, 18, 14), BLANCO, en(0, 0.18, 0.3)], ...dos((k) => [[esfera(0.095, 0.095, 0.05, 12, 8), BLANCO, en(k * 0.21, 0.41, 0.24)], [esfera(0.058, 0.058, 0.04, 10, 6), tono('#c99a6b'), en(k * 0.21, 0.41, 0.265)]])],
    cara: () => [[esfera(0.135, 0.11, 0.17, 14, 10), tono('#c99a6b'), en(0, 0.1, 0.55)], [esfera(0.055, 0.04, 0.035, 10, 8), NEGRO, en(0, 0.16, 0.71)], ...ojos(0.105, 0.26, 0.54, 0.032)],
    rabo: () => [bola(0.09, BLANCO, en(0, 0, 0), 10)],
    pata: () => pata(0.6, 0.18, 0.13, tono('#3a2a20')), cuello: [1.12, 0.66], cola: [1.12, -0.85], patas: [[0.26, 0.48], [-0.26, 0.48], [0.25, -0.56], [-0.25, -0.56]], cadera: 0.6, baja: 0.7, anda: 0.7, lejos: 4, calma: [5, 11], menguan: 0.52,
    tintes: ['#6b4327', '#7d5232'],
  },
};

const hechas = {};
/** Las piezas de una especie: se hacen la primera vez y las comparten todas las manadas. */
const piezasDe = (que) => (hechas[que] ??= Object.fromEntries(['cuerpo', 'cabeza', 'cara', 'rabo', 'pata'].map((n) => [n, ensamblar(ESPECIES[que][n]())])));
const derecho = (a) => Math.atan2(Math.sin(a), Math.cos(a));

class Bicho {
  x = 0;
  z = 0;
  rumbo = 0;
  baja = 0; // la cabeza: 0 arriba, 1 en el suelo
  mira = 0;
  paso = 0;
  ritmo = 0;
  reloj = 0;
  #estado = 'mira';
  #queda = 0;
  #meta = [0, 0];

  constructor(especie, azar) { Object.assign(this, { especie, azar }); }

  /** Lo suelta en otro sitio. */
  soltar(x, z, talla) {
    Object.assign(this, { casa: [x, z], x, z, talla, rumbo: this.azar() * Math.PI * 2, reloj: this.azar() * 9, tinte: Math.floor(this.azar() * 97) });
    this.#queda = this.azar() * 3;
  }

  /** Al lado de quien lo lleva: va por donde le digan, al paso que le digan. */
  seguir(dt, { x, z, rumbo, ritmo }) {
    Object.assign(this, { x, z, ritmo });
    this.reloj += dt;
    this.rumbo += derecho(rumbo - this.rumbo) * Math.min(1, dt * 5);
    this.paso += (ritmo * dt) / (this.especie.cadera * 1.1 * this.talla);
    this.baja += (0.12 - this.baja) * Math.min(1, dt * 2);
    this.mira += (0.35 * Math.sin(this.reloj * 0.6) - this.mira) * Math.min(1, dt * 3);
  }

  mover(dt, ciclista) {
    const { especie, azar } = this;
    this.reloj += dt;
    this.#queda -= dt;
    let [dx, dz] = [this.#meta[0] - this.x, this.#meta[1] - this.z];
    if (this.#queda <= 0 || (this.#estado === 'anda' && Math.hypot(dx, dz) < 0.3)) {
      const t = azar();
      this.#estado = this.#estado === 'anda' ? (t < 0.65 ? 'pasta' : 'mira') : t < 0.5 ? 'anda' : this.#estado === 'pasta' ? 'mira' : 'pasta';
      this.#queda = mezclar(...especie.calma, azar());
      if (this.#estado === 'anda') {
        const [a, lejos] = [azar() * Math.PI * 2, especie.lejos * Math.sqrt(azar())];
        this.#meta = [this.casa[0] + Math.sin(a) * lejos, this.casa[1] + Math.cos(a) * lejos];
        [dx, dz] = [this.#meta[0] - this.x, this.#meta[1] - this.z];
      }
    }
    const anda = this.#estado === 'anda';
    const desvio = derecho(Math.atan2(dx, dz) - this.rumbo);
    this.ritmo += ((anda ? mezclar(1, 0.25, Math.min(1, Math.abs(desvio) / 1.5)) : 0) - this.ritmo) * Math.min(1, dt * 4);
    if (anda) this.rumbo += limitar(desvio, -1.6 * dt, 1.6 * dt);
    const avance = this.ritmo * especie.anda * dt;
    this.x += Math.sin(this.rumbo) * avance;
    this.z += Math.cos(this.rumbo) * avance;
    this.paso += avance / (especie.cadera * 1.1 * this.talla);
    // Con la cabeza alta, mira a quien pasa
    this.baja += ((this.#estado === 'pasta' ? 1 : 0) - this.baja) * Math.min(1, dt * (especie.picotea ? 7 : 2));
    const hacia = this.#estado === 'mira' ? limitar(derecho(Math.atan2(ciclista.x - this.x, ciclista.z - this.z) - this.rumbo), -1.15, 1.15) : 0;
    this.mira += (hacia - this.mira) * Math.min(1, dt * 3);
  }
}

/** Unos cuantos de la misma especie, que se pueden llevar de un prau a otro. */
export class Manada {
  grupo = new T.Group();
  #bichos;
  #mallas;
  #crias;

  /** @param caben los que hay como mucho */
  constructor(que, caben, barniz, azar = Math.random) {
    const especie = ESPECIES[que];
    this.especie = especie;
    this.#bichos = Array.from({ length: caben }, () => new Bicho(especie, azar));
    const piezas = piezasDe(que);
    this.#mallas = Object.fromEntries(Object.entries(piezas).map(([n, forma]) => {
      const m = new T.InstancedMesh(forma, barniz, caben * (n === 'pata' ? especie.patas.length : 1));
      m.frustumCulled = false;
      m.castShadow = true;
      if (n !== 'cara' && !(n === 'pata' && especie.patasAparte)) m.setColorAt(0, new T.Color());
      this.grupo.add(m);
      return [n, m];
    }));
    if (especie.crias) {
      this.#crias = new Manada(especie.crias, caben, barniz, azar);
      this.grupo.add(this.#crias.grupo);
    }
  }

  /** @param sitio { x, z, van }: el primero es el grande; donde hay crías, los demás lo son */
  soltar({ x, z, van }) {
    const { especie } = this;
    const grandes = especie.crias ? 1 : van;
    this.#bichos.forEach((b, i) => {
      b.esta = i < grandes;
      const a = i * 2.4 + 0.6;
      const r = i ? Math.min(especie.lejos * 0.7, 0.9 + i * 0.5) * (especie.cadera > 0.55 ? 1.5 : 1) : 0;
      b.soltar(x + Math.sin(a) * r, z + Math.cos(a) * r, (especie.talla ?? 1) * (i && especie.menguan ? especie.menguan : 1));
    });
    const color = new T.Color();
    this.#bichos.forEach((b, i) => {
      color.set(especie.tintes[(b.tinte + i) % especie.tintes.length]);
      for (const n of ['cuerpo', 'cabeza', 'rabo']) this.#mallas[n].setColorAt(i, color);
      if (!especie.patasAparte) especie.patas.forEach((_, k) => this.#mallas.pata.setColorAt(i * especie.patas.length + k, color));
    });
    for (const [n, m] of Object.entries(this.#mallas)) {
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
      m.count = grandes * (n === 'pata' ? especie.patas.length : 1);
    }
    this.#crias?.soltar({ x: x + 0.7, z: z + 0.7, van: van - 1 });
  }

  /** @param suelo(x, z) a qué altura está el prau; guia, si va al lado de alguien, { x, z, rumbo, ritmo } */
  mover(dt, ciclista, suelo, guia) {
    const { especie } = this;
    const { cuerpo, cabeza, cara, rabo, pata } = this.#mallas;
    this.#bichos.forEach((b, i) => {
      if (!b.esta) return;
      if (guia) b.seguir(dt, guia); else b.mover(dt, ciclista);
      const { talla, reloj } = b;
      // El cuerpo se inclina con el prau
      const [sx, cz] = [Math.sin(b.rumbo), Math.cos(b.rumbo)];
      const largo = especie.patas[0][1] - especie.patas.at(-1)[1] || 0.2;
      const cuesta = Math.atan2(suelo(b.x + sx * largo * 0.5, b.z + cz * largo * 0.5) - suelo(b.x - sx * largo * 0.5, b.z - cz * largo * 0.5), largo);
      const bote = Math.abs(Math.sin(b.paso * Math.PI)) * 0.03 * b.ritmo * especie.cadera;
      const base = en(b.x, suelo(b.x, b.z), b.z, { gy: b.rumbo, sx: talla, sy: talla, sz: talla }).multiply(en(0, bote, 0, { gx: limitar(-cuesta, -0.5, 0.5) }));
      cuerpo.setMatrixAt(i, base);
      const pica = b.baja * (especie.picotea ? 0.3 * Math.max(0, Math.sin(reloj * 9)) - 0.15 : 0.05 * Math.sin(reloj * 4));
      const [y, z] = especie.cuello;
      const suya = base.clone().multiply(en(0, y, z, { gy: b.mira })).multiply(en(0, 0, 0, { gx: b.baja * especie.baja + pica + 0.05 * Math.sin(reloj * 1.3 + i) + (especie.picotea ? 0.14 * b.ritmo * Math.sin(b.paso * 12) : 0) }));
      cabeza.setMatrixAt(i, suya);
      cara.setMatrixAt(i, suya);
      rabo.setMatrixAt(i, base.clone().multiply(en(0, especie.cola[0], especie.cola[1], { gy: especie.menea ? 0.6 * Math.sin(reloj * 7) : 0, gz: especie.menea ? 0 : 0.22 * Math.sin(reloj * 2.3 + i) })));
      especie.patas.forEach(([px, pz], k) => {
        const turno = especie.patas.length === 2 ? k * Math.PI : ((k === 0 || k === 3) ? 0 : Math.PI);
        pata.setMatrixAt(i * especie.patas.length + k, base.clone().multiply(en(px, especie.cadera, pz, { gx: 0.5 * b.ritmo * Math.sin(b.paso * Math.PI + turno) })));
      });
    });
    for (const m of [cuerpo, cabeza, cara, rabo, pata]) m.instanceMatrix.needsUpdate = true;
    this.#crias?.mover(dt, ciclista, suelo);
  }
}
