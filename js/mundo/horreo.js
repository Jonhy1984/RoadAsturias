// El hórreo: pegoyos y muelas de piedra, trabes, colondres, corredor torneado y tejado a cuatro aguas.
// Mira hacia +z, que es donde lleva el cartel.
import * as T from '../terceros/three.module.min.js';
import { bola, curvo, ensamblar, palo, pintura, tono } from '../dibujo/juguete.js';
import { en, lamina, LETRA, TINTA } from '../dibujo/piezas.js';
import { esfera, mezclar, redondeo, superficie, torneado } from '../dibujo/torno.js';

const ROBLE = tono('#8a5a30');
const CASTANO = tono('#b07640');
const OSCURO = tono('#5b3a20');
const PIEDRA = tono('#b9b2a3');
const TEJA = tono('#cf5b35');
const MAIZ = tono('#f2b92f');
const HOJA = tono('#4a9a45');
const FLOR = tono('#e0342f');

const LADO = 2.15; // media casa
const VUELO = 2.7; // medio corredor
const ALERO = { lado: 3.15, alto: 4.3 };
const CUMBRE = 6.1;

/** Un poco más clara o más oscura, para que no parezcan todas del mismo árbol. */
const varia = (color, n, cuanto = 0.05) => color.clone().offsetHSL(0, 0, cuanto * (((n * 0.618) % 1) * 2 - 1));
const tabla = (ancho, alto, fondo, color, matriz) => [new T.BoxGeometry(ancho, alto, fondo), color, matriz];

/** Pilar cuadrado de esquinas redondas que adelgaza hacia arriba. */
const pegoyo = (alto) => superficie((u, v) => {
  const a = u * Math.PI * 2;
  const [c, s] = [Math.cos(a), Math.sin(a)];
  const r = mezclar(0.33, 0.2, v) * redondeo(v, 0.02, 0.02) / (Math.abs(c) ** 5 + Math.abs(s) ** 5) ** 0.2;
  return [c * r, v * alto, s * r];
}, 32, 12);

const barrote = () => torneado(0, 0.72, (v) => 0.034 + 0.02 * Math.sin(v * Math.PI) * Math.abs(Math.sin(v * Math.PI * 3)) + (v < 0.08 || v > 0.92 ? 0.012 : 0), { vueltas: 8, anillos: 14 });

/** Teja árabe: media caña que se estrecha, dibujada a lo largo de z. */
function teja() {
  const forma = new T.CylinderGeometry(0.125, 0.155, 0.46, 8, 1, true, -Math.PI / 2, Math.PI);
  return forma.rotateX(-Math.PI / 2);
}

function formaMadera(vueltas) {
  const partes = [];
  // Trabes cruzadas, que asoman por las esquinas
  for (const l of [-1.9, 1.9]) {
    partes.push(tabla(5.5, 0.26, 0.3, varia(ROBLE, l + 3), en(0, 2.2, l)), tabla(0.3, 0.26, 5.5, varia(ROBLE, l + 8), en(l, 2.24, 0)));
  }
  for (let i = 0; i < 18; i += 1) partes.push(tabla(0.29, 0.07, VUELO * 2, varia(CASTANO, i), en(-VUELO + 0.15 + i * 0.3, 2.4, 0)));
  partes.push(tabla(ALERO.lado * 2 - 0.1, 0.08, ALERO.lado * 2 - 0.1, OSCURO, en(0, ALERO.alto - 0.02, 0)));
  vueltas.forEach((gira, cara) => {
    const pon = (matriz) => gira.clone().multiply(matriz);
    // Colondres: las tablas de la pared, una más metida que otra
    for (let i = 0; i < 14; i += 1) {
      partes.push(tabla(0.305, 1.85, 0.1, varia(CASTANO, i + cara * 5, 0.07), pon(en(-LADO + 0.155 + i * 0.3075, 3.36, LADO - 0.05 + (i % 2) * 0.035))));
    }
    partes.push(tabla(LADO * 2 + 0.14, 0.14, 0.16, ROBLE, pon(en(0, 2.5, LADO + 0.02))), tabla(LADO * 2 + 0.14, 0.16, 0.16, ROBLE, pon(en(0, 4.18, LADO + 0.02))));
    partes.push(tabla(0.2, 1.85, 0.2, OSCURO, pon(en(LADO, 3.36, LADO))));
    // Corredor: barrotes torneados, pasamanos y postes hasta el alero
    for (let i = 0; i < 15; i += 1) partes.push([barrote(), varia(ROBLE, i, 0.04), pon(en(-2.45 + i * 0.35, 2.45, VUELO - 0.08))]);
    partes.push(palo([-VUELO, 3.2, VUELO - 0.08], [VUELO, 3.2, VUELO - 0.08], 0.062, 0.062, OSCURO, [0.02, 0.02]));
    partes.push(palo([VUELO - 0.08, 2.4, VUELO - 0.08], [VUELO - 0.08, 4.3, VUELO - 0.08], 0.075, 0.065, OSCURO, [0.02, 0.02]));
    if (cara % 2 === 0) {
      // Puerta, con su marco y su tirador
      for (const i of [-1, 0, 1]) partes.push(tabla(0.3, 1.45, 0.06, varia(tono('#2f6f4a'), i + 2, 0.03), pon(en(i * 0.31, 3.27, LADO + 0.07))));
      partes.push(tabla(1.2, 0.12, 0.12, OSCURO, pon(en(0, 4.03, LADO + 0.08))), tabla(0.12, 1.5, 0.12, OSCURO, pon(en(-0.54, 3.27, LADO + 0.08))), tabla(0.12, 1.5, 0.12, OSCURO, pon(en(0.54, 3.27, LADO + 0.08))));
      partes.push(bola(0.045, MAIZ, pon(en(0.33, 3.25, LADO + 0.13)), 10));
    } else {
      partes.push(tabla(0.7, 0.6, 0.06, tono('#2b2a2c'), pon(en(0, 3.5, LADO + 0.05))));
      partes.push(tabla(0.86, 0.1, 0.12, OSCURO, pon(en(0, 3.84, LADO + 0.08))), tabla(0.86, 0.1, 0.12, OSCURO, pon(en(0, 3.16, LADO + 0.08))), tabla(0.07, 0.6, 0.1, OSCURO, pon(en(0, 3.5, LADO + 0.08))));
    }
    // Riestras de maíz colgando del alero
    for (const x of [-2.1, -1.65, -1.2, 1.2, 1.65, 2.1]) {
      for (let k = 0; k < 5; k += 1) {
        for (const d of [-1, 1]) partes.push([esfera(0.045, 0.1, 0.045, 8, 6), varia(MAIZ, k + x * 3, 0.06), pon(en(x + 0.045 * d, 4.1 - k * 0.14, VUELO - 0.25, { gz: 0.45 * d }))]);
      }
    }
    // Geranios en el pasamanos
    for (const x of [-1.9, 1.9]) {
      partes.push([torneado(0, 0.2, (v) => mezclar(0.085, 0.125, v) * redondeo(v, 0.02, 0.02), { vueltas: 14, anillos: 6 }), TEJA, pon(en(x, 3.25, VUELO - 0.08))]);
      partes.push(bola(0.15, HOJA, pon(en(x, 3.53, VUELO - 0.08)), 12));
      for (let k = 0; k < 7; k += 1) partes.push(bola(0.05, FLOR, pon(en(x + Math.cos(k * 2.4) * 0.12, 3.56 + 0.08 * Math.sin(k * 1.7), VUELO - 0.08 + Math.sin(k * 2.4) * 0.12)), 8));
    }
  });
  return ensamblar(partes);
}

function formaPiedra(vueltas) {
  const partes = [];
  for (const x of [-1.9, 1.9]) {
    for (const z of [-1.9, 1.9]) {
      partes.push(tabla(0.86, 0.2, 0.86, varia(PIEDRA, x + z * 2 + 9), en(x, 0.1, z)), [pegoyo(1.72), varia(PIEDRA, x * 2 + z + 9), en(x, 0.2, z)]);
      partes.push([torneado(0, 0.15, (v) => 0.6 * redondeo(v, 0.3, 0.3) ** 0.4, { vueltas: 28, anillos: 8 }), varia(PIEDRA, x + z + 5), en(x, 1.92, z)]);
    }
  }
  // La escalera, separada del hórreo para que no suban los ratones
  for (let i = 0; i < 6; i += 1) {
    const alto = 0.34 * (i + 1);
    partes.push(tabla(0.42, alto, 1.1, varia(PIEDRA, i * 2 + 1), en(5.15 - i * 0.4, alto / 2, 0)));
  }
  // Tejado: el bulto por debajo y las tejas encima, por hileras
  partes.push([ensamblar([[new T.ConeGeometry(ALERO.lado * Math.SQRT2, CUMBRE - ALERO.alto, 4), TEJA]]), varia(TEJA, 2, 0.12), en(0, (CUMBRE + ALERO.alto) / 2, 0, { gy: Math.PI / 4 })]);
  const caida = Math.atan2(CUMBRE - ALERO.alto, ALERO.lado);
  const largo = Math.hypot(CUMBRE - ALERO.alto, ALERO.lado);
  const HILERAS = 10;
  vueltas.forEach((gira, cara) => {
    for (let h = 0; h < HILERAS; h += 1) {
      const t = (h + 0.35) / HILERAS;
      const medio = ALERO.lado * (1 - t) - 0.06;
      const cuantas = Math.max(1, Math.floor((medio * 2) / 0.29));
      for (let i = 0; i < cuantas; i += 1) {
        const x = (i - (cuantas - 1) / 2) * 0.29;
        const sitio = en(x, ALERO.alto + 0.02 + Math.sin(caida) * largo * t, ALERO.lado - Math.cos(caida) * largo * t, { gx: caida - 0.06 });
        partes.push([teja(), varia(TEJA, h * 7 + i * 3 + cara, 0.07), gira.clone().multiply(sitio)]);
      }
    }
    // El lomo de cada esquina
    for (let h = 0; h < 11; h += 1) {
      const t = (h + 0.3) / 11;
      const d = ALERO.lado * (1 - t);
      const cae = Math.atan2(CUMBRE - ALERO.alto, ALERO.lado * Math.SQRT2);
      partes.push([teja(), varia(TEJA, h * 5 + cara, 0.07), gira.clone().multiply(en(d, ALERO.alto + 0.1 + (CUMBRE - ALERO.alto) * t, d, { gy: Math.PI / 4 }).multiply(en(0, 0, 0, { gx: cae - 0.05, sx: 1.25, sy: 1.1 })))]);
    }
  });
  partes.push([torneado(0, 0.5, (v) => mezclar(0.2, 0.05, v) * redondeo(v, 0.05, 0.1), { vueltas: 18, anillos: 12 }), PIEDRA, en(0, CUMBRE - 0.02, 0)], bola(0.11, PIEDRA, en(0, CUMBRE + 0.5, 0), 14));
  return ensamblar(partes);
}

function crearCartel() {
  const cartel = new T.Group();
  const letras = lamina(768, 132, (l, w, h) => {
    l.fillStyle = '#ffd23f';
    l.fillRect(0, 0, w, h);
    l.strokeStyle = TINTA;
    l.lineWidth = 14;
    l.strokeRect(0, 0, w, h);
    l.fillStyle = TINTA;
    l.font = `900 70px ${LETRA}`;
    l.textAlign = 'center';
    l.textBaseline = 'middle';
    l.fillText('JUECES Y GOCHOS', w / 2, h / 2 + 4, w - 60);
  });
  const cara = new T.Mesh(new T.PlaneGeometry(3.3, 0.57), new T.MeshBasicMaterial({ map: letras }));
  cara.position.set(0, 2.82, VUELO + 0.075);
  cartel.add(cara);
  return cartel;
}

export function crearHorreo() {
  const horreo = new T.Group();
  const vueltas = [0, 1, 2, 3].map((n) => en(0, 0, 0, { gy: (n * Math.PI) / 2 }));
  const madera = pintura(0.55);
  const piedra = pintura(0.85);
  const cuerdas = [-1.4, 1.4].map((x) => [curvo([[x, 3.2, VUELO + 0.02], [x, 3.15, VUELO + 0.06], [x, 3.08, VUELO + 0.05]], () => 0.014, 6, 6), OSCURO]);
  const sombra = new T.Mesh(new T.PlaneGeometry(6, 6).rotateX(-Math.PI / 2).translate(0, 0.012, 0), new T.MeshBasicMaterial({ color: TINTA, transparent: true, opacity: 0.24, depthWrite: false }));
  horreo.add(
    new T.Mesh(formaMadera(vueltas), madera), new T.Mesh(formaPiedra(vueltas), piedra),
    new T.Mesh(ensamblar([tabla(3.42, 0.68, 0.06, OSCURO, en(0, 2.82, VUELO + 0.04)), ...cuerdas]), madera), crearCartel(), sombra,
  );
  return horreo;
}
