// Las figuras de las rotondas, una por pueblo. Juguetes de madera pintada, de diseño propio, como la canoa y la asturiana azul.
// Ejes: +z hacia quien llega, +y arriba y +x a su izquierda. Medidas en metros, con el suelo de la figura en y = 0.
import * as T from '../terceros/three.module.min.js';
import { bola, curvo, ensamblar, palo, pintura, tono } from '../dibujo/juguete.js';
import { en } from '../dibujo/piezas.js';
import { esfera, mezclar, redondeo, suave, superficie, torneado } from '../dibujo/torno.js';
import { crearPaisanaje } from './paisanaje.js';

const BLANCO = tono('#fffaf0');
const NEGRO = tono('#24232a');
const ROJO = tono('#d23a2f');
const AMARILLO = tono('#ffc83d');
const MADERA = tono('#c08a4a');
const PIEDRA = tono('#c9c2b2');
const GRIS = tono('#a9adb0');
const VERDE = tono('#5fae4a');
const CRISTAL = tono('#35607c');

const disco = (radio, desde, hasta, color, matriz, vueltas = 40) => [torneado(desde, hasta, (v) => radio * redondeo(v, 0.03, 0.03) ** 0.25, { vueltas, anillos: 10 }), color, matriz];
const caja = (ancho, alto, fondo, color, matriz) => [new T.BoxGeometry(ancho, alto, fondo), color, matriz];
/** Base de piedra que se mete en el montículo de la isleta. */
const peana = (radio, hondo = 1.7) => disco(radio, -hondo, 0, PIEDRA);

// ---------- Colunga: el dinosaurio ----------

function dinosaurio() {
  const CLARO = tono('#f3e2a4');
  const OSCURO = tono('#2f8a57');
  const LISO = tono('#57b765');
  const mezcla = tono('#000');
  // Barriga clara, lomo verde y manchas oscuras por arriba
  const piel = (barriga) => (p) => {
    const mancha = Math.sin(p.x * 2.7 + 1) * Math.sin(p.z * 2.3) * Math.sin(p.y * 2.1 + 0.6) > 0.34;
    return p.y < barriga ? mezcla.copy(CLARO) : mezcla.copy(mancha ? OSCURO : LISO);
  };
  const cuello = [[0, 2.9, 1.4], [0, 3.7, 2.5], [0, 5.1, 3.1], [0, 6.4, 3.35], [0, 7.05, 3.7]];
  const cola = [[0, 2.7, -1.4], [0, 2.2, -3], [0.4, 1.4, -4.6], [1.3, 0.95, -5.9], [2.5, 1.2, -6.6]];
  const partes = [
    peana(3.4),
    [esfera(1.45, 1.35, 2.3, 48, 34), piel(1.95), en(0, 2.75, 0)],
    [curvo(cuello, (t) => mezclar(1.0, 0.4, suave(0, 0.75, t)), 40, 24), piel(0)],
    [curvo(cola, (t) => mezclar(1.05, 0.07, t ** 0.75), 44, 22), piel(0)],
    // Cabeza con su hocico, narices y sonrisa
    [esfera(0.6, 0.55, 0.72, 34, 24), LISO, en(0, 7.2, 3.95)],
    [esfera(0.47, 0.36, 0.55, 30, 20), CLARO, en(0, 7.03, 4.5)],
    [curvo([[-0.4, 7.05, 4.72], [-0.2, 6.93, 4.99], [0, 6.9, 5.07], [0.2, 6.93, 4.99], [0.4, 7.05, 4.72]], () => 0.03, 20, 8), tono('#8c3a2a')],
  ];
  for (const x of [-1, 1]) {
    partes.push(
      bola(0.16, BLANCO, en(0.42 * x, 7.45, 4.28)),
      bola(0.09, NEGRO, en(0.47 * x, 7.47, 4.41)),
      bola(0.03, BLANCO, en(0.48 * x, 7.52, 4.49), 8),
      bola(0.045, NEGRO, en(0.15 * x, 7.2, 4.99), 10),
    );
    for (const z of [-1.15, 1.15]) {
      partes.push(palo([0.85 * x, 2.4, z], [0.98 * x, 0.02, z * 1.1], 0.66, 0.52, piel(-1), [0.3, 0.1]));
      for (const d of [-0.28, 0, 0.28]) partes.push(bola(0.13, CLARO, en(0.98 * x + d, 0.13, z * 1.1 + 0.48), 12));
    }
  }
  // Cresta de púas del cogote a la cola
  const lomo = new T.CatmullRomCurve3([[0, 7.75, 3.6], [0, 6.6, 2.92], [0, 5.2, 2.5], [0, 4.4, 1.6], [0, 4.1, 0], [0, 3.6, -1.7], [0, 2.85, -3], [0.4, 1.95, -4.6]].map((p) => new T.Vector3(...p)));
  for (let i = 0; i <= 16; i += 1) {
    const p = lomo.getPointAt(i / 16);
    const t = lomo.getTangentAt(i / 16);
    const alto = 0.34 + 0.3 * Math.sin((Math.PI * i) / 16);
    partes.push([esfera(0.09, alto, 0.24, 14, 12), AMARILLO, en(p.x, p.y, p.z, { gx: Math.atan2(-t.y, -t.z) })]);
  }
  return partes;
}

// ---------- La Villa: la manzana ----------

function manzana() {
  const PINTA = tono('#ffd76a');
  const mezcla = tono('#000');
  const piel = (p) => {
    // Roja por un lado, con el rubor amarillo por el otro y motas claras
    const rubor = suave(0.1, 1.5, Math.sin(p.x * 0.55 + 0.5) + 0.3 * Math.sin(p.y * 1.4)) * 0.75;
    return mezcla.copy(ROJO).lerp(tono('#f2b632'), rubor);
  };
  const cuerpo = superficie((u, v) => {
    const a = u * Math.PI * 2;
    const b = v * Math.PI; // 0 abajo, PI arriba
    const r = 2.75 * (1 + 0.035 * Math.cos(5 * a) * Math.cos(b / 2) ** 2);
    const ancho = r * Math.sin(b) ** 0.82 * mezclar(0.8, 1.04, suave(0, 0.7, v));
    const hoyo = 0.95 * Math.exp(-((ancho / 0.8) ** 2));
    return [Math.cos(a) * ancho, 2.55 - 2.5 * Math.cos(b) * (1 + 0.05 * Math.cos(b)) + (v < 0.5 ? hoyo * 0.35 : -hoyo), Math.sin(a) * ancho];
  }, 60, 60);
  const hoja = superficie((u, v) => {
    const ancho = 0.62 * Math.sin(Math.PI * v) ** 0.8;
    const l = Math.cos(u * Math.PI * 2);
    return [v * 2.3, Math.sin(v * Math.PI) * 0.5 - 0.22 * (1 - Math.abs(l)) + 0.05 * Math.sin(u * Math.PI * 2), l * ancho];
  }, 24, 20);
  return [
    peana(1.9),
    [cuerpo, piel],
    [curvo([[0, 4.1, 0], [0.06, 4.9, 0], [0.3, 5.6, 0.05], [0.62, 6.0, 0.05]], (t) => mezclar(0.13, 0.2, t ** 2), 16, 12), tono('#7a4a22')],
    [hoja, VERDE, en(0.2, 5.2, 0.05, { gz: 0.35, gy: -0.5 })],
    ...Array.from({ length: 26 }, (_, i) => {
      const a = i * 2.4;
      const b = 0.75 + ((i * 7) % 26) / 26 * 1.45;
      const r = 2.75 * Math.sin(b) ** 0.82 * mezclar(0.8, 1.04, suave(0, 0.7, b / Math.PI));
      return bola(0.05, PINTA, en(Math.cos(a) * r, 2.55 - 2.5 * Math.cos(b), Math.sin(a) * r), 8);
    }),
  ];
}

// ---------- La Pola: el abuelo azul ----------

/** El güelu de la asturiana azul de El Berrón: barba blanca, montera, chaleco, madreñas y cayao. Mide como una persona baja. */
function abuelo() {
  const AZUL = tono('#3f9fe0');
  const CLARO = tono('#7cc4f2');
  const CHALECO = tono('#7a4a2a');
  const CALZON = tono('#34435e');
  const partes = [
    peana(0.55, 0.45),
    // Calzón, faja, camisa y chaleco abierto
    [esfera(0.2, 0.15, 0.18, 32, 22), CALZON, en(0, 0.52, 0)],
    [torneado(0.5, 1.02, (v) => redondeo(v, 0.18, 0.3) * mezclar(0.225, 0.17, v), { vueltas: 40, anillos: 28 }), (p) => (p.z > 0.04 && Math.abs(p.x) < 0.085 ? BLANCO : CHALECO)],
    [torneado(0.54, 0.635, (v) => 0.224 * redondeo(v, 0.3, 0.3) ** 0.3, { vueltas: 36, anillos: 10 }), ROJO],
    ...[0.7, 0.8].map((y) => bola(0.014, AMARILLO, en(0.105, y, 0.2), 10)),
    // Cabeza, nariz y barba
    [esfera(0.235, 0.215, 0.215, 40, 30), AZUL, en(0, 1.22, 0)],
    bola(0.05, CLARO, en(0, 1.2, 0.225)),
    [esfera(0.205, 0.2, 0.12, 36, 26), BLANCO, en(0, 1.045, 0.13, { gx: 0.12 })],
    [esfera(0.11, 0.15, 0.075, 28, 20), BLANCO, en(0, 0.9, 0.195)],
    // Montera picona, con el pico caído a un lado
    [torneado(0, 0.1, (v) => 0.245 * redondeo(v, 0.12, 0.12) ** 0.25, { vueltas: 36, anillos: 12 }), NEGRO, en(0, 1.32, -0.02, { gx: -0.14 })],
    [torneado(0, 0.27, (v) => mezclar(0.215, 0.015, v ** 0.9), { vueltas: 28, anillos: 16 }), NEGRO, en(0.02, 1.4, -0.035, { gx: -0.18, gz: -0.32 })],
    bola(0.028, ROJO, en(0.235, 1.38, 0.06), 12),
    // El cayao
    [curvo([[-0.4, -0.02, 0.17], [-0.4, 0.5, 0.17], [-0.39, 0.98, 0.17], [-0.35, 1.1, 0.17], [-0.27, 1.1, 0.17], [-0.245, 1.0, 0.17]], () => 0.026, 40, 12), MADERA],
    // Un brazo al cayao y el otro saludando
    palo([-0.16, 0.92, 0], [-0.31, 0.8, 0.05], 0.06, 0.052, BLANCO), palo([-0.31, 0.8, 0.05], [-0.385, 0.86, 0.16], 0.04, 0.034, AZUL),
    bola(0.05, AZUL, en(-0.395, 0.88, 0.17)),
    palo([0.16, 0.92, 0], [0.33, 0.98, 0.03], 0.06, 0.052, BLANCO), palo([0.33, 0.98, 0.03], [0.4, 1.19, 0.06], 0.04, 0.034, AZUL),
    bola(0.052, AZUL, en(0.41, 1.22, 0.065)),
    ...[-0.5, -0.15, 0.2, 0.55].map((a) => palo([0.41, 1.23, 0.065], [0.41 + Math.sin(a) * 0.095, 1.23 + Math.cos(a) * 0.095, 0.07], 0.017, 0.015, AZUL)),
  ];
  for (const x of [-1, 1]) {
    partes.push(
      // Bigote, ceja, ojo, oreja y patilla
      [curvo([[0.005 * x, 1.145, 0.225], [0.07 * x, 1.125, 0.225], [0.14 * x, 1.155, 0.175]], (t) => 0.036 * Math.sqrt(1 - 0.95 * t * t), 14, 10), BLANCO],
      [curvo([[0.035 * x, 1.31, 0.2], [0.08 * x, 1.325, 0.192], [0.125 * x, 1.3, 0.168]], () => 0.016, 10, 8), BLANCO],
      [esfera(0.033, 0.044, 0.014), BLANCO, en(0.074 * x, 1.255, 0.198, { gy: 0.34 * x, gx: -0.12 })],
      [esfera(0.017, 0.025, 0.01), NEGRO, en(0.07 * x, 1.25, 0.211, { gy: 0.34 * x })],
      bola(0.006, BLANCO, en(0.074 * x, 1.26, 0.22), 8),
      [esfera(0.036, 0.055, 0.026), AZUL, en(0.235 * x, 1.21, 0)],
      [esfera(0.04, 0.085, 0.06), BLANCO, en(0.205 * x, 1.14, 0.05)],
      // Pierna y madreña
      palo([0.1 * x, 0.5, 0], [0.105 * x, 0.25, 0], 0.095, 0.08, CALZON),
      palo([0.105 * x, 0.3, 0], [0.105 * x, 0.075, 0], 0.056, 0.052, BLANCO, [0.02, 0.02]),
      [esfera(0.075, 0.06, 0.14), MADERA, en(0.105 * x, 0.085, 0.05)],
      [curvo([[0.105 * x, 0.09, 0.145], [0.105 * x, 0.115, 0.2], [0.105 * x, 0.165, 0.215]], (t) => mezclar(0.043, 0.011, t), 10, 10), MADERA],
      ...[-0.03, 0.12].map((z) => palo([0.105 * x, 0.065, z], [0.105 * x, 0, z], 0.034, 0.028, MADERA, [0.02, 0.02])),
    );
  }
  return partes;
}

// ---------- Langreo: la torre de refrigeración del museo de la siderurgia ----------

/** Tronco de cono gris, acanalado, sobre pilares, con la corona pintada a tiras. De verdad mide 45 m; aquí, doce. */
function refrigerante() {
  const ALTO = 12;
  const PATAS = 1.3;
  const TIRAS = ['#d8342b', '#ef7d2c', '#ffc83d', '#8cc63f', '#2f9e6b', '#35a7d8', '#2c5fb3', '#8a4fa3'].map(tono);
  const CANALES = 48;
  const radio = (y) => mezclar(3.7, 2.35, ((y - PATAS) / (ALTO - PATAS)) ** 0.8);
  const color = (p) => {
    const canal = Math.floor(((Math.atan2(p.z, p.x) / (Math.PI * 2) + 1.0001) % 1) * CANALES);
    // Cada tira baja hasta una altura distinta
    return p.y > 7.7 + ((canal * 5) % 8) * 0.17 ? TIRAS[(canal * 3) % TIRAS.length] : GRIS;
  };
  // Las caras van sueltas por canal para que las tiras salgan con el borde limpio
  const canales = Array.from({ length: CANALES }, (_, i) => [superficie((u, v) => {
    const a = ((i + mezclar(0.015, 0.985, u)) / CANALES) * Math.PI * 2;
    const y = mezclar(PATAS, ALTO, v);
    const r = radio(y) + 0.09 * Math.sin(u * Math.PI);
    return [Math.cos(a) * r, y, Math.sin(a) * r];
  }, 4, 40), color]);
  return [
    disco(4.5, -1.9, 0, PIEDRA),
    ...canales,
    [torneado(PATAS, ALTO - 0.05, (v) => radio(mezclar(PATAS, ALTO, v)) - 0.03, { vueltas: 60, anillos: 24 }), GRIS],
    disco(3.95, PATAS - 0.25, PATAS + 0.12, GRIS, undefined, 60),
    disco(2.5, ALTO - 0.12, ALTO + 0.12, BLANCO, undefined, 60),
    // El lucernario
    [torneado(ALTO + 0.05, ALTO + 0.75, (v) => 2.25 * (1 - v) + 0.05, { vueltas: 24, anillos: 6 }), tono('#bfe3ef')],
    disco(2.9, 0, PATAS, CRISTAL),
    ...Array.from({ length: 16 }, (_, i) => {
      const a = (i / 16) * Math.PI * 2;
      return palo([Math.cos(a) * 3.95, -0.1, Math.sin(a) * 3.95], [Math.cos(a) * 3.65, PATAS, Math.sin(a) * 3.65], 0.16, 0.16, GRIS, [0.02, 0.02]);
    }),
  ];
}

// ---------- Avilés: el Niemeyer ----------

/** La plaza con la cúpula, la torre del mirador, el auditorio y la pasarela, en maqueta. */
function niemeyer() {
  const LIMPIO = tono('#fffefa');
  // El auditorio: una ola blanca, alta por un lado, con su pared amarilla y su portón rojo
  const ola = (t) => 0.5 + 4.6 * Math.sin(Math.PI * Math.min(1, t * 1.06) ** 1.75) ** 0.85;
  const [LARGO, FONDO] = [8.6, 4.4];
  const cubierta = superficie((u, v) => {
    const a = u * Math.PI * 2;
    const alto = ola(v);
    const canto = 0.16;
    return [mezclar(LARGO / 2, -LARGO / 2, v), alto + Math.sin(a) * canto, Math.cos(a) * (FONDO / 2 + 0.25)];
  }, 32, 60);
  const pared = (z) => {
    const perfil = new T.Shape();
    perfil.moveTo(LARGO / 2 - 0.1, 0);
    for (let i = 0; i <= 40; i += 1) perfil.lineTo(mezclar(LARGO / 2 - 0.1, -LARGO / 2 + 0.1, i / 40), ola(mezclar(0.012, 0.988, i / 40)));
    perfil.lineTo(-LARGO / 2 + 0.1, 0);
    return new T.ExtrudeGeometry(perfil, { depth: 0.12, bevelEnabled: false }).translate(0, 0, z);
  };
  const conIndice = (g) => { if (!g.index) g.setIndex([...Array(g.attributes.position.count).keys()]); return g; };
  const auditorio = en(3.3, 0, -3.1, { gy: -0.25 });
  const torre = [4.6, 0, 3.6];
  return [
    disco(9.2, -2.6, 0, tono('#f1ead6'), undefined, 72),
    disco(9.35, -2.7, -0.18, PIEDRA, undefined, 72),
    // Cúpula, con su anillo y su puerta
    [torneado(-0.02, 3.0, (v) => 4.0 * Math.sqrt(Math.max(0, 1 - v * v)), { vueltas: 56, anillos: 40 }), LIMPIO, en(-4.2, 0, 1.3)],
    caja(1.5, 0.95, 0.8, CRISTAL, en(-4.2, 0.47, 5.0)),
    caja(1.8, 0.14, 1.1, LIMPIO, en(-4.2, 1.0, 5.0)),
    // Auditorio
    [cubierta, LIMPIO, auditorio],
    [conIndice(pared(FONDO / 2 - 0.12)), AMARILLO, auditorio],
    [conIndice(pared(-FONDO / 2)), LIMPIO, auditorio],
    caja(2.1, 1.5, 0.1, ROJO, auditorio.clone().multiply(en(-1.2, 0.75, FONDO / 2 + 0.04))),
    // La mujer tumbada del mural, en cuatro trazos y a nuestra manera
    ...[
      [[-2.75, 2.7, 0], [-2.35, 2.3, 0], [-1.9, 2.35, 0], [-1.45, 2.75, 0], [-1.05, 2.3, 0], [-0.5, 2.0, 0], [0.1, 2.3, 0], [0.6, 2.3, 0], [1.1, 1.75, 0], [1.6, 1.8, 0], [2.0, 1.2, 0], [2.6, 0.75, 0]],
      [[-2.45, 2.05, 0], [-1.7, 1.85, 0], [-0.8, 1.7, 0], [0.2, 1.65, 0], [1.0, 1.25, 0], [1.7, 1.05, 0], [2.6, 0.62, 0]],
      Array.from({ length: 13 }, (_, k) => [-2.62 + Math.cos(k * 0.5) * 0.3, 2.95 + Math.sin(k * 0.5) * 0.33, 0]),
      [[-2.9, 3.1, 0], [-3.2, 2.7, 0], [-3.1, 2.2, 0], [-3.3, 1.7, 0]],
    ].map((trazo) => [curvo(trazo, () => 0.05, 48, 8), NEGRO, auditorio.clone().multiply(en(0, 0, FONDO / 2 + 0.04))]),
    // Torre: fuste, plato con cristalera y escalera de caracol
    palo(torre, [torre[0], 4.2, torre[2]], 0.42, 0.42, LIMPIO, [0.01, 0.01]),
    disco(1.75, 4.1, 4.32, LIMPIO, en(torre[0], 0, torre[2])),
    disco(1.55, 4.3, 4.85, CRISTAL, en(torre[0], 0, torre[2])),
    disco(1.75, 4.82, 5.05, LIMPIO, en(torre[0], 0, torre[2])),
    [curvo(Array.from({ length: 25 }, (_, i) => {
      const a = (i / 24) * Math.PI * 3.4;
      const r = mezclar(1.5, 0.85, i / 24);
      return [torre[0] + Math.cos(a) * r, 0.05 + (i / 24) * 4.1, torre[2] + Math.sin(a) * r];
    }), () => 0.13, 90, 10), LIMPIO],
    // La pasarela que serpentea entre la cúpula y el auditorio
    [curvo([[-1.2, 0.95, -0.3], [0.2, 1.0, 0.9], [1.4, 1.0, 0.7], [2.0, 1.0, -0.6]], () => 0.2, 30, 12), LIMPIO],
    ...[[0.2, 0.9], [1.4, 0.7]].map(([x, z]) => palo([x, 0, z], [x, 0.9, z], 0.09, 0.09, LIMPIO, [0.01, 0.01])),
  ];
}

// ---------- Figaredo: el castillete ----------

export function castillete() {
  const HIERRO = tono('#b5382c');
  const OSCURO = tono('#3a3d45');
  const LADRILLO = tono('#c56a45');
  const viga = (a, b, grueso = 0.13, color = HIERRO) => palo(a, b, grueso, grueso, color, [0.01, 0.01]);
  const partes = [disco(5.2, -1.9, 0, PIEDRA)];
  const ARRIBA = 9.2;
  // La torre: cuatro patas que se juntan un poco, con sus aspas
  const pata = (x, z, y) => [x * mezclar(1.45, 0.95, y / ARRIBA), y, z * mezclar(1.45, 0.95, y / ARRIBA)];
  const pisos = [0, 2.3, 4.6, 6.9, ARRIBA];
  const esquinas = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  esquinas.forEach(([x, z], i) => {
    const [x2, z2] = esquinas[(i + 1) % 4];
    partes.push(viga(pata(x, z, 0), pata(x, z, ARRIBA), 0.17));
    for (let k = 0; k < 4; k += 1) {
      partes.push(
        viga(pata(x, z, pisos[k + 1]), pata(x2, z2, pisos[k + 1])),
        viga(pata(x, z, pisos[k]), pata(x2, z2, pisos[k + 1]), 0.075),
        viga(pata(x2, z2, pisos[k]), pata(x, z, pisos[k + 1]), 0.075),
      );
    }
  });
  // Las tornapuntas, que tiran hacia la casa de máquinas
  for (const z of [-1, 1]) {
    partes.push(viga([0.9, ARRIBA, 0.85 * z], [4.3, 0, 1.35 * z], 0.17));
    for (const [y1, y2] of [[2.3, 4.6], [4.6, 2.3]]) {
      const punto = (y, l) => [mezclar(4.3, 0.9, y / ARRIBA), y, l * mezclar(1.35, 0.85, y / ARRIBA)];
      if (z > 0) partes.push(viga(punto(y1, 1), punto(y2, -1), 0.075));
    }
  }
  for (const y of [2.3, 4.6, 6.9]) {
    const x = mezclar(4.3, 0.9, y / ARRIBA);
    const l = mezclar(1.35, 0.85, y / ARRIBA);
    partes.push(viga([x, y, -l], [x, y, l]), viga([x, y, 1 * l], [pata(1, 1, y)[0], y, pata(1, 1, y)[2]], 0.075), viga([x, y, -l], [pata(1, -1, y)[0], y, pata(1, -1, y)[2]], 0.075));
  }
  // Plataforma, las dos poleas con sus radios y el tejadillo
  partes.push(caja(2.7, 0.18, 2.7, OSCURO, en(0, ARRIBA + 0.05, 0)));
  for (const z of [-0.5, 0.5]) {
    partes.push([new T.TorusGeometry(1.05, 0.12, 12, 48), OSCURO, en(0, ARRIBA + 1.35, z)], palo([0, ARRIBA + 1.35, z - 0.25], [0, ARRIBA + 1.35, z + 0.25], 0.16, 0.16, AMARILLO, [0.05, 0.05]));
    for (let i = 0; i < 4; i += 1) {
      const a = (i / 4) * Math.PI;
      partes.push(viga([Math.cos(a) * 1.02, ARRIBA + 1.35 + Math.sin(a) * 1.02, z], [-Math.cos(a) * 1.02, ARRIBA + 1.35 - Math.sin(a) * 1.02, z], 0.055, AMARILLO));
    }
    // Los cables: uno al pozo y otro a la casa de máquinas
    partes.push(viga([-1.05, ARRIBA + 1.35, z], [-1.05, 0.4, z * 0.8], 0.035, OSCURO), viga([0.75, ARRIBA + 2.08, z], [4.6, 1.2, z * 0.6], 0.035, OSCURO));
  }
  for (const [x, z] of esquinas) partes.push(viga([x * 1.2, ARRIBA, z * 1.05], [x * 1.2, ARRIBA + 2.75, z * 1.05], 0.09));
  for (const x of [-1, 1]) partes.push(caja(1.75, 0.12, 2.9, OSCURO, en(0.75 * x, ARRIBA + 3.0, 0, { gz: -0.35 * x })));
  // Casa de máquinas
  partes.push(caja(1.5, 1.5, 2.4, LADRILLO, en(4.75, 0.75, 0)));
  for (const x of [-1, 1]) partes.push(caja(1.0, 0.1, 2.7, OSCURO, en(4.75 + 0.42 * x, 1.7, 0, { gz: -0.5 * x })));
  // Una vagoneta cargada de carbón, en su vía
  for (const z of [2.3, 3.0]) partes.push(viga([-3.6, 0.05, z], [1.6, 0.05, z], 0.05, OSCURO));
  for (let x = -3.4; x < 1.6; x += 0.6) partes.push(caja(0.18, 0.06, 1.1, MADERA, en(x, 0.02, 2.65)));
  partes.push(caja(1.7, 0.75, 0.95, AMARILLO, en(-1.3, 0.8, 2.65)));
  for (const x of [-1.85, -0.75]) for (const z of [2.25, 3.05]) partes.push([torneado(-0.05, 0.05, () => 0.23, { vueltas: 20, anillos: 2 }), OSCURO, en(x, 0.28, z, { gx: Math.PI / 2 })], bola(0.07, GRIS, en(x, 0.28, z + 0.06 * Math.sign(z - 2.65)), 8));
  for (let i = 0; i < 14; i += 1) partes.push(bola(0.2 + (i % 3) * 0.05, NEGRO, en(-1.95 + ((i * 5) % 14) * 0.1, 1.2 + (i % 2) * 0.1, 2.42 + (i % 4) * 0.15), 7));
  return partes;
}

// ---------- Reparto ----------

// Lo que va en cada rotonda: la forma, la escala, lo que sube sobre el asfalto y cuánto se gira para que luzca
const DE = {
  Colunga: { forma: dinosaurio, giro: 1.05 },
  'La Villa': { forma: manzana },
  'La Pola': { forma: abuelo, escala: 4.7 },
  Langreo: { forma: refrigerante, sube: 2.4 },
  Avilés: { forma: niemeyer, sube: 2.5 },
  Figaredo: { forma: castillete, sube: 2.4, giro: -0.4 },
};
const hechas = new Map();
// Al llegar, la carretera ya tuerce a la derecha para entrar: esto las pone de cara a quien viene
const DE_CARA = Math.PI + 0.7;

/** La figura del pueblo de una rotonda, ya en su sitio, o nada si no tiene. */
export function crearFigura({ nombre, x, y, z }, rumbo) {
  const de = DE[nombre];
  if (!de) return null;
  if (!hechas.has(nombre)) hechas.set(nombre, ensamblar(de.forma()));
  const m = new T.Mesh(hechas.get(nombre), pintura(0.3));
  m.castShadow = true;
  m.scale.setScalar(de.escala ?? 1);
  m.position.set(x, y + (de.sube ?? 3.2), z);
  m.rotation.y = rumbo + DE_CARA + (de.giro ?? 0);
  return m;
}

/** Nava: el paisano del prau, en gigante y echando sidra de verdad. */
export function crearEscanciador({ x, y, z }, rumbo) {
  const { grupo, mover } = crearPaisanaje([], [x, z, rumbo + DE_CARA]);
  const paisano = grupo.children[1];
  paisano.scale.setScalar(4.6);
  paisano.position.y = y + 2.45;
  grupo.traverse((o) => {
    if (!o.isMesh) return;
    const mancha = o.material.isMeshBasicMaterial && o.material.transparent;
    if (mancha) o.visible = false;
    o.castShadow = !mancha;
  });
  const suelo = new T.Mesh(ensamblar([disco(1.6, -0.6, 0, PIEDRA, undefined, 48)]), pintura(0.3));
  paisano.add(suelo);
  return { grupo, mover, centro: new T.Vector3(x, y + 5, z) };
}
