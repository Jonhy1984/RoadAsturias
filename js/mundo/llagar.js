// La fábrica de sidra de la salida de la Villa. Recuerda a la que hay de verdad entre la carretera y la ría: naves en fila, oficinas
// con ladrillo en las ventanas, chimenea con letras y una pumarada enfrente. La marca, la etiqueta y las medidas son inventadas.
import * as T from '../terceros/three.module.min.js';
import { bola, ensamblar, palo, tono, unaVez } from '../dibujo/juguete.js';
import { en, lamina, LETRA } from '../dibujo/piezas.js';
import { esfera, mezclar, torneado } from '../dibujo/torno.js';
import { AMARILLO, BLANCO, MADERA, OSCURO, ROJO, VERDE, caja, gente, repetida, uno } from './adornos-piezas.js';

const MARCA = 'El Globeru';
const LEMA = 'Revienta en el mundu enteru';
const [CAL, TEJA, LADRILLO, PIEDRA, VENTANA, VIDRIO, ORO, HOJA, PATIO] = ['#fff4df', '#c9502c', '#b4532f', '#cbbf9f', '#2c4a5e', '#1f5a35', '#e0aa2c', '#4f9a35', '#c2b9a5'].map(tono);
const TINTA = '#2a1a12';
const GORDA = `"Arial Black", Impact, ${LETRA}`;

/** El medio de la fábrica, en metros desde el principio del tramo y a la derecha de la carretera. */
const [MEDIO, LADO] = [290, 22];

// ---------- La etiqueta ----------

/** Un ciclista reventado: colorado, con el casco torcido y la lengua fuera. Alrededor del centro, de unos 200 de alto. */
function globeru(l) {
  const ovalo = (color, x, y, rx, ry = rx, giro = 0) => { l.fillStyle = color; l.beginPath(); l.ellipse(x, y, rx, ry, giro, 0, Math.PI * 2); l.fill(); };
  const trazo = (color, grueso, pasos) => {
    Object.assign(l, { strokeStyle: color, lineWidth: grueso, lineCap: 'round', lineJoin: 'round' });
    l.beginPath();
    pasos();
    l.stroke();
  };
  // La cara, hinchada como un globo, y las orejas
  for (const k of [-1, 1]) ovalo('#d8492f', k * 84, 12, 14, 20);
  ovalo('#e8583a', 0, 14, 82, 78);
  for (const k of [-1, 1]) ovalo('#c93420', k * 52, 34, 24, 20);
  // Ojos en aspa
  for (const k of [-1, 1]) trazo(TINTA, 9, () => { l.moveTo(k * 32 - 13, -14); l.lineTo(k * 32 + 13, 10); l.moveTo(k * 32 + 13, -14); l.lineTo(k * 32 - 13, 10); });
  ovalo('#b92b1a', 0, 22, 12, 10);
  // La boca abierta y la lengua hasta el maillot
  ovalo(TINTA, 0, 56, 32, 20);
  l.fillStyle = '#ff9aa5';
  l.beginPath();
  l.roundRect(-4, 54, 30, 62, 15);
  l.fill();
  trazo('#d9606f', 4, () => { l.moveTo(11, 62); l.lineTo(11, 96); });
  // El casco, torcido
  l.save();
  l.rotate(-0.16);
  l.fillStyle = '#1f5fa8';
  l.beginPath();
  l.moveTo(-88, -26);
  l.bezierCurveTo(-84, -112, 74, -124, 92, -30);
  l.quadraticCurveTo(0, -58, -88, -26);
  l.fill();
  for (const x of [-46, -8, 30]) trazo('#ffd23f', 11, () => { l.moveTo(x, -56); l.lineTo(x + 10, -82); });
  l.restore();
  // Las gotas de sudor
  for (const [x, y, r] of [[-112, -44, 11], [-124, 2, 8], [112, -52, 10], [126, -8, 13]]) {
    l.fillStyle = '#58b9e8';
    l.beginPath();
    l.moveTo(x, y - r * 2);
    l.quadraticCurveTo(x + r * 1.7, y + r, x, y + r);
    l.quadraticCurveTo(x - r * 1.7, y + r, x, y - r * 2);
    l.fill();
  }
}

function renglon(l, texto, x, y, ancho, talla, color, letra = GORDA) {
  Object.assign(l, { fillStyle: color, textAlign: 'center', textBaseline: 'middle' });
  let cuerpo = talla;
  do { l.font = `900 ${cuerpo}px ${letra}`; cuerpo -= 2; } while (l.measureText(texto).width > ancho && cuerpo > 8);
  l.fillText(texto, x, y);
}

const etiqueta = () => new T.MeshLambertMaterial({ map: lamina(512, 512, (l, w, h) => {
  l.fillStyle = '#ffd23f';
  l.fillRect(0, 0, w, h);
  Object.assign(l, { strokeStyle: '#b3261e', lineWidth: 14 });
  l.strokeRect(16, 16, w - 32, h - 32);
  l.fillStyle = '#fffdf6';
  l.beginPath();
  l.ellipse(w / 2, 236, 178, 158, 0, 0, Math.PI * 2);
  l.fill();
  l.save();
  l.translate(w / 2, 226);
  l.scale(1.2, 1.2);
  globeru(l);
  l.restore();
  l.fillStyle = '#b3261e';
  l.fillRect(24, 372, w - 48, 74);
  renglon(l, MARCA.toUpperCase(), w / 2, 411, w - 90, 62, '#fffdf6');
  renglon(l, 'SIDRA ASFIXIADA', w / 2, 468, w - 90, 30, TINTA, LETRA);
  renglon(l, 'LA VILLA', w / 2, 52, 200, 32, '#b3261e', LETRA);
}) });

const letrero = () => new T.MeshLambertMaterial({ map: lamina(1536, 256, (l, w, h) => {
  l.fillStyle = '#b3261e';
  l.fillRect(0, 0, w, h);
  Object.assign(l, { strokeStyle: '#ffd23f', lineWidth: 10 });
  l.strokeRect(12, 12, w - 24, h - 24);
  l.fillStyle = '#ffd23f';
  l.beginPath();
  l.arc(152, h / 2, 106, 0, Math.PI * 2);
  l.fill();
  l.save();
  l.translate(152, h / 2 + 2);
  l.scale(0.78, 0.78);
  globeru(l);
  l.restore();
  renglon(l, MARCA.toUpperCase(), 890, 98, 1180, 140, '#fffdf6');
  renglon(l, LEMA.toUpperCase(), 890, 200, 1180, 58, '#ffd23f', LETRA);
}) });

/** Las letras de la chimenea, de arriba abajo. */
const vertical = () => new T.MeshLambertMaterial({ transparent: true, polygonOffset: true, polygonOffsetFactor: -2, map: lamina(128, 1024, (l, w, h) => {
  l.clearRect(0, 0, w, h);
  const letras = [...MARCA.toUpperCase()];
  letras.forEach((c, i) => renglon(l, c, w / 2, ((i + 0.5) / letras.length) * h, w, 104, '#fffdf6'));
}) });

// ---------- Los edificios ----------

/** Tejado a dos aguas con la cumbrera a lo largo de z. */
function dosAguas(ancho, largo, sube) {
  const forma = new T.ExtrudeGeometry(new T.Shape([new T.Vector2(-ancho / 2, 0), new T.Vector2(ancho / 2, 0), new T.Vector2(0, sube)]), { depth: largo, bevelEnabled: false });
  forma.setIndex(Array.from({ length: forma.attributes.position.count }, (_, i) => i));
  return forma.translate(0, 0, -largo / 2);
}

/** Una ventana, con el marco de ladrillo, en una pared que mira a +z. */
const ventana = (x, y, z, ancho = 1.3, alto = 2) => [
  caja(ancho + 0.6, alto + 0.6, 0.16, LADRILLO, en(x, y, z)), caja(ancho, alto, 0.24, VENTANA, en(x, y, z)),
  caja(0.1, alto, 0.3, BLANCO, en(x, y, z)), caja(ancho, 0.1, 0.3, BLANCO, en(x, y, z)),
];

const oficinas = () => {
  const [A, L, H] = [20, 13, 8.4];
  const partes = [caja(A, H + 5, L, CAL, en(0, H / 2 - 2.5, 0)), caja(A + 0.5, 0.35, L + 0.5, PIEDRA, en(0, 4.3, 0)), caja(A + 1.4, 0.4, L + 1.4, PIEDRA, en(0, H, 0))];
  // Cuatro aguas
  partes.push([new T.ConeGeometry(Math.SQRT1_2, 1, 4, 1).rotateY(Math.PI / 4).toNonIndexed(), TEJA, en(0, H + 2.1, 0, { sx: A + 1.8, sy: 3.8, sz: L + 1.8 })]);
  const tejado = partes.at(-1)[0];
  tejado.computeVertexNormals();
  tejado.setIndex(Array.from({ length: tejado.attributes.position.count }, (_, i) => i));
  for (const x of [-A / 2, A / 2]) for (const z of [-L / 2, L / 2]) for (let y = 0.4; y < H - 0.4; y += 0.8) partes.push(caja(y % 1.6 < 0.8 ? 1.3 : 0.9, 0.7, y % 1.6 < 0.8 ? 0.9 : 1.3, PIEDRA, en(x * 0.985, y, z * 0.985)));
  for (const x of [-7.4, -4.4, 4.4, 7.4]) partes.push(...ventana(x, 2.3, L / 2));
  for (const x of [-7.4, -4.4, 0, 4.4, 7.4]) partes.push(...ventana(x, 6.3, L / 2));
  partes.push(caja(2.8, 3.6, 0.2, LADRILLO, en(0, 1.8, L / 2)), caja(2, 3.2, 0.3, MADERA, en(0, 1.6, L / 2)));
  // Las ventanas del costado por el que se llega
  for (const z of [-3.5, 0, 3.5]) for (const y of [2.3, 6.3]) for (const p of ventana(0, 0, 0)) partes.push([p[0], p[1], en(A / 2, y, z, { gy: Math.PI / 2 }).multiply(p[2])]);
  return partes;
};

/** Una nave que enseña el piñón: portón, dos ventanas y un ojo de buey. */
const nave = (ancho, fondo, alto) => {
  const [z, sube] = [fondo / 2, ancho * 0.27];
  return [
    caja(ancho, alto + 5, fondo, CAL, en(0, alto / 2 - 2.5, 0)), [dosAguas(ancho, fondo, sube), CAL, en(0, alto, 0)],
    ...[-1, 1].map((k) => caja(Math.hypot(ancho / 2, sube) + 0.9, 0.3, fondo + 1, TEJA, en(k * ancho * 0.26, alto + sube / 2 + 0.12, 0, { gz: -k * Math.atan2(sube, ancho / 2) }))),
    ...[-1, 1].map((k) => caja(0.9, alto, 0.3, LADRILLO, en(k * (ancho / 2 - 0.45), alto / 2, z))),
    caja(ancho, 0.35, 0.3, LADRILLO, en(0, alto - 0.1, z)),
    caja(4.6, 4.9, 0.2, LADRILLO, en(0, 2.4, z)), caja(3.8, 4.5, 0.3, VERDE, en(0, 2.2, z)), caja(0.12, 4.5, 0.36, OSCURO, en(0, 2.2, z)),
    ...[-1, 1].flatMap((k) => ventana(k * ancho * 0.33, 3.4, z)),
    [new T.CylinderGeometry(1.15, 1.15, 0.2, 26).rotateX(Math.PI / 2), LADRILLO, en(0, alto + sube * 0.38, z)], [new T.CylinderGeometry(0.8, 0.8, 0.3, 26).rotateX(Math.PI / 2), VENTANA, en(0, alto + sube * 0.38, z)],
  ];
};

/** La nave larga, con el alero hacia la carretera y sitio para el letrero. */
const larga = (largo, fondo, alto) => {
  const sube = 3.6;
  const partes = [caja(largo, alto + 5, fondo, CAL, en(0, alto / 2 - 2.5, 0)), [dosAguas(fondo, largo, sube), CAL, en(0, alto, 0, { gy: Math.PI / 2 })]];
  for (const k of [-1, 1]) partes.push(caja(largo + 1, 0.3, Math.hypot(fondo / 2, sube) + 0.9, TEJA, en(0, alto + sube / 2 + 0.12, k * fondo * 0.26, { gx: k * Math.atan2(sube, fondo / 2) })));
  for (let x = -largo / 2 + 4; x <= largo / 2 - 4; x += 6) partes.push(...ventana(x, 2.5, fondo / 2, 1.8, 2));
  return partes;
};

const ALTO_CHIMENEA = 40;
const radio = (y) => mezclar(2.5, 1.45, y / ALTO_CHIMENEA);
const chimenea = () => [
  [torneado(-5, ALTO_CHIMENEA, (v) => radio(v * (ALTO_CHIMENEA + 5) - 5), { vueltas: 28, anillos: 60 }), (p) => (Math.floor(p.y / 0.75) % 2 ? LADRILLO : tono('#c2633c'))],
  caja(6.6, 8, 6.6, CAL, en(0, -1.5, 0)), caja(7.2, 0.4, 7.2, PIEDRA, en(0, 2.6, 0)),
  ...[[ALTO_CHIMENEA - 0.4, 0.45], [ALTO_CHIMENEA - 2.4, 0.28]].map(([y, de]) => [torneado(-0.45, 0.45, () => radio(y) + de, { vueltas: 28, anillos: 2 }), PIEDRA, en(0, y, 0)]),
];

/** La botella gigante del patio, de tres pisos. Mide 1 de radio por 7 de alto. */
const botella = () => [
  [torneado(0, 6.9, (v) => {
    const y = v * 6.9;
    if (y < 3.7) return Math.min(1, 0.82 + y * 0.9);
    return y < 5.3 ? mezclar(1, 0.36, 0.5 - 0.5 * Math.cos(((y - 3.7) / 1.6) * Math.PI)) : 0.36;
  }, { vueltas: 36, anillos: 60 }), (p) => (p.y > 4.9 ? ORO : VIDRIO)],
  [torneado(-0.16, 0.16, () => 0.47, { vueltas: 28, anillos: 3 }), ORO, en(0, 6.35, 0)], bola(0.42, ORO, en(0, 6.9, 0), 18),
];

const formas = unaVez(() => ({
  tonel: ensamblar([
    [torneado(-0.75, 0.75, (v) => 0.5 + 0.13 * Math.sin(Math.PI * v), { vueltas: 20, anillos: 10 }), MADERA],
    ...[-0.5, -0.2, 0.2, 0.5].map((y) => [torneado(-0.05, 0.05, () => 0.53 + 0.13 * Math.cos((y / 0.75) * (Math.PI / 2)), { vueltas: 20, anillos: 1 }), OSCURO, en(0, y, 0)]),
    [new T.CylinderGeometry(0.5, 0.5, 1.4, 20), tono('#d0a066')], // las tapas
  ]),
  caja: ensamblar([caja(1.3, 0.7, 0.9, MADERA, en(0, 0.35, 0)), ...Array.from({ length: 12 }, (_, i) => bola(0.17, i % 4 ? ROJO : AMARILLO, en(-0.48 + (i % 4) * 0.32, 0.74, -0.26 + Math.floor(i / 4) * 0.26), 9))]),
  manzana: ensamblar([bola(0.3, BLANCO, en(0, 0, 0), 9)]),
  pumar: ensamblar([
    palo([0, -0.6, 0], [0.1, 1.9, 0], 0.22, 0.15, MADERA), palo([0.05, 1.3, 0], [0.9, 2.4, 0.3], 0.11, 0.08, MADERA),
    [esfera(1.9, 1.35, 1.8, 12, 8), HOJA, en(0, 2.9, 0)], [esfera(1.2, 0.95, 1.2, 9, 6), tono('#63b043'), en(0.9, 3.4, 0.5)],
    ...Array.from({ length: 16 }, (_, i) => { const a = i * 2.4; const b = 0.2 + ((i * 7) % 11) * 0.11; return bola(0.17, i % 5 ? ROJO : AMARILLO, en(Math.cos(a) * 1.85 * Math.cos(b - 0.5), 2.9 + Math.sin(b - 0.5) * 1.35, Math.sin(a) * 1.78 * Math.cos(b - 0.5)), 5); }),
  ]),
  muro: ensamblar([caja(0.45, 2.4, 4.05, CAL, en(0, -0.2, 0)), caja(0.65, 0.18, 4.1, PIEDRA, en(0, 1.05, 0))]),
}));

// ---------- Todo junto ----------

export function* llagar(via, tramo, barniz) {
  const enSuelo = (m, lado) => { const [x, , z] = tramo.junto(m, lado); return [x, via.suelo(x, z), z]; };
  const grupo = new T.Group();
  // La fábrica va en un patio llano: z mira a la carretera, y x crece hacia atrás, hacia la salida
  const fabrica = new T.Group();
  const [x, , z] = tramo.junto(MEDIO, LADO);
  const y = Math.max(...Array.from({ length: 34 }, (_, i) => enSuelo(125 + i * 10, 16)[1])) + 0.12;
  fabrica.position.set(x, y, z);
  fabrica.rotation.y = tramo.rumbo(MEDIO) + Math.PI / 2;
  grupo.add(fabrica);
  const liso = new T.MeshLambertMaterial({ vertexColors: true }); // las paredes, sin veta: de cerca parecía un tablón gigante
  const poner = (partes, sitio, material = liso) => { const m = uno(ensamblar(partes), material); m.position.set(...sitio); fabrica.add(m); return m; };

  poner([caja(332, 7, 57, PATIO, en(0, -3.5, -21.5))], [0, 0, 0]).castShadow = false;
  poner(oficinas(), [138, 0, -9]);
  yield;
  const naves = Array.from({ length: 5 }, (_, i) => [en(112 - i * 17.4, 0, -23)]);
  fabrica.add(repetida(ensamblar(nave(17, 38, 7.4)), liso, naves));
  yield;
  poner(larga(84, 22, 8.6), [-66, 0, -20]);
  poner(nave(24, 40, 9), [-126, 0, -24]);
  yield;
  const cartel = new T.Mesh(new T.PlaneGeometry(27, 4.5), letrero());
  cartel.position.set(-58, 6.3, -8.7);
  fabrica.add(cartel);
  // Otro igual de canto, para leerlo de lejos al llegar
  const torre = poner([caja(0.5, 7, 18.4, MADERA, en(0, 16, 0)), ...[-6, 6].map((k) => palo([0, 8, k], [0, 19.2, k], 0.22, 0.22, MADERA))], [-25, 0, -20], barniz);
  const alto = new T.Mesh(new T.PlaneGeometry(18, 3), cartel.material);
  alto.scale.y = 2;
  alto.position.set(0.3, 16, 0);
  alto.rotation.y = Math.PI / 2;
  torre.add(alto);
  yield;
  poner(chimenea(), [14, 0, -36]);
  const [DE, A] = [9, 36];
  const letras = new T.Mesh(new T.CylinderGeometry(radio(A) + 0.03, radio(DE) + 0.03, A - DE, 14, 1, true, 0.75 - 0.85, 1.7), vertical());
  letras.position.set(14, (DE + A) / 2, -36);
  fabrica.add(letras);
  yield;
  const grande = poner(botella(), [8, 0, -4], barniz);
  const papel = new T.Mesh(new T.CylinderGeometry(1.012, 1.012, 2.1, 26, 1, true, 0.35 - 1.05, 2.1), etiqueta());
  papel.position.y = 2.1;
  grande.add(papel);
  grande.scale.setScalar(1.9);
  yield;

  // El patio: montaña de manzanas, cajas, toneles y gente
  const { tonel, caja: cajon, manzana, pumar, muro } = formas();
  const monton = [];
  for (let i = 0; i < 260; i += 1) {
    const a = i * 2.399;
    const r = 3.6 * Math.sqrt(i / 260);
    monton.push([en(-8 + Math.cos(a) * r, 0.15 + (3.6 - r) * 0.72, -7 + Math.sin(a) * r), i % 6 ? (i % 4 ? ROJO : tono('#e8602c')) : AMARILLO]);
  }
  fabrica.add(repetida(manzana, barniz, monton));
  poner([[new T.ConeGeometry(3.5, 2.5, 20, 1), ROJO, en(0, 1.2, 0)]], [-8, 0, -7], barniz);
  const pilas = [93, 58, -35, -53, -95].flatMap((px) => [[0, 0], [1.4, 0], [2.8, 0], [0.7, 0.72], [2.1, 0.72], [1.4, 1.44]].map(([dx, dy]) => [en(px + dx, dy, 1.5)]));
  fabrica.add(repetida(cajon, barniz, pilas));
  const toneles = [75, 41, -43, -79, -115].flatMap((px) => [[0, 0], [1.35, 0], [2.7, 0], [0.68, 1.15], [2.02, 1.15], [1.35, 2.3]].map(([dx, dy]) => [en(px + dx, 0.66 + dy, 0.8, { gx: Math.PI / 2 })]));
  fabrica.add(repetida(tonel, barniz, toneles));
  yield;
  const faena = [[-120, 3, 0.4], [-98, 3.4, 2.6], [-93, 3.2, -2.4], [-70, 3, 0.2], [-60, 3.6, 3], [-40, 3, 0.5], [-13, 2, 1.8], [-3, 3.6, -2.6], [2, 1, 1.4], [13, -2, -1.5], [30, 3.4, 1.2], [36, 3.2, -1.4], [55, 3.4, 2.8], [80, 3.2, 0], [98, 3, -2.2], [120, 3, 0.3]];
  fabrica.add(...gente(faena.map(([px, pz, giro]) => [-px, 0, pz, -giro]), barniz).mallas);
  // El muro de la carretera, con la entrada enfrente de la botella
  const tramos = [];
  for (let m = 126; m < 456; m += 4) if (Math.abs(m - 288) > 9) tramos.push([en(...enSuelo(m, 11.5), { gy: tramo.rumbo(m) })]);
  grupo.add(repetida(muro, liso, tramos));
  yield;
  // La pumarada, al otro lado, y los que apañen la manzana
  const pumares = [];
  for (let m = 118; m < 462; m += 11) {
    [-13, -23.5, -34].forEach((lado, i) => {
      const [a, b, c] = enSuelo(m + (i % 2) * 5.5, lado);
      if (via.linea.mirar(a, c, 30, via.alturas).d > 9) pumares.push([en(a, b, c, { gy: m * 1.7 + i, sx: 0.9 + ((m * 7) % 5) * 0.06, sy: 0.9 + ((m * 3) % 5) * 0.07, sz: 0.95 })]);
    });
  }
  grupo.add(repetida(pumar, barniz, pumares));
  yield;
  const apañando = Array.from({ length: 12 }, (_, i) => { const m = 130 + i * 27; return [...enSuelo(m, -9.4 - (i % 3)), tramo.rumbo(m) + i * 1.3]; });
  grupo.add(...gente(apañando, barniz).mallas);
  grupo.add(repetida(cajon, barniz, apañando.map((_, i) => { const m = 131.5 + i * 27; const [px, py, pz] = enSuelo(m, -9.8 - (i % 3)); return [en(px, py, pz, { gy: i })]; })));
  return [{ grupo, centro: new T.Vector3(x, y, z), lejos: 700, mover() {} }];
}
