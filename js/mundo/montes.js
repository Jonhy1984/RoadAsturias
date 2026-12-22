// Lo lejano: los montes de roca y prau, el mar por un lado, los árboles y las casinas de las laderas.
import * as T from '../terceros/three.module.min.js';
import { caja, en, geometria, juntar } from '../dibujo/piezas.js';
import { junto, VUELTA } from './pista.js';

const { clamp, lerp, smoothstep } = T.MathUtils;
const DENTRO = 118;
const FUERA = 430;
const MAR = 4.1; // hacia dónde se ve el mar, en radianes
const ALTO = 150;
const SEMILLA = 3.1;

const azar = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
function ruido(x, y) {
  const [i, j] = [Math.floor(x), Math.floor(y)];
  let [u, v] = [x - i, y - j];
  u = u * u * (3 - 2 * u);
  v = v * v * (3 - 2 * v);
  return lerp(lerp(azar(i, j), azar(i + 1, j), u), lerp(azar(i, j + 1), azar(i + 1, j + 1), u), v);
}
/** Ruido con aristas: el que hace crestas y no lomas. */
function crestas(x, y) {
  let suma = 0;
  let [f, k] = [1, 0.5];
  for (let i = 0; i < 5; i += 1) {
    const n = 1 - Math.abs(2 * ruido(x * f + i * 17, y * f - i * 9) - 1);
    suma += n * n * k;
    f *= 2.05;
    k *= 0.5;
  }
  return suma;
}

const haciaElMar = (a) => Math.abs(Math.atan2(Math.sin(a - MAR), Math.cos(a - MAR)));

function altura(x, z) {
  const t = clamp((Math.hypot(x, z) - DENTRO) / (FUERA - DENTRO), 0, 1) ** (1 / 1.3);
  const sube = smoothstep(t, 0, 0.5) * (1 - 0.25 * smoothstep(t, 0.8, 1));
  const deja = lerp(0.03, 1, smoothstep(haciaElMar(Math.atan2(x, z)), 0.35, 0.95));
  return ((crestas(x / 150 + SEMILLA, z / 150) * ALTO * 1.15 - ALTO * 0.22) * sube + ruido(x / 30, z / 30) * 7 * sube) * deja - 6 * (1 - sube * 0.6);
}

function crearMontes() {
  const [ANILLOS, LADOS] = [46, 340];
  const posiciones = [];
  const colores = [];
  const caras = [];
  const [prau, monte, clara, oscura, nieve] = ['#6f9a45', '#4f7f3c', '#b9b6ac', '#8f9298', '#f6f8fb'].map((c) => new T.Color(c));
  const tono = new T.Color();
  const altos = [];
  for (let i = 0; i <= ANILLOS; i += 1) {
    for (let j = 0; j <= LADOS; j += 1) {
      const radio = lerp(DENTRO, FUERA, (i / ANILLOS) ** 1.3);
      const a = (j / LADOS) * Math.PI * 2;
      const [x, z] = [Math.sin(a) * radio, Math.cos(a) * radio];
      const y = altura(x, z);
      altos.push(y);
      posiciones.push(x, y, z);
      // Lo empinado se queda en roca, y arriba del todo, nieve
      const antes = i ? altos[altos.length - LADOS - 2] : y;
      const cuesta = Math.abs(y - antes) / (radio - lerp(DENTRO, FUERA, (Math.max(0, i - 1) / ANILLOS) ** 1.3) || 1);
      const roca = smoothstep(y + ruido(x / 12, z / 12) * 22, ALTO * 0.3, ALTO * 0.62) * 0.8 + smoothstep(cuesta, 1.0, 1.9) * 0.8;
      tono.copy(prau).lerp(monte, ruido(x / 22, z / 22)).lerp(ruido(x / 9, z / 9) > 0.5 ? clara : oscura, clamp(roca, 0, 1));
      if (y > ALTO * 0.72 + ruido(x / 14, z / 14) * 22) tono.copy(nieve);
      colores.push(tono.r, tono.g, tono.b);
    }
  }
  for (let i = 0; i < ANILLOS; i += 1) {
    for (let j = 0; j < LADOS; j += 1) {
      const a = i * (LADOS + 1) + j;
      const b = a + LADOS + 1;
      caras.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }
  const forma = new T.BufferGeometry();
  forma.setAttribute('position', new T.Float32BufferAttribute(posiciones, 3));
  forma.setAttribute('color', new T.Float32BufferAttribute(colores, 3));
  forma.setIndex(caras);
  forma.computeVertexNormals();
  return new T.Mesh(forma, new T.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: T.DoubleSide }));
}

/** Una franja de mar en el hueco de los montes. */
function crearMar() {
  const [posiciones, normales, colores] = [[], [], []];
  const tono = new T.Color('#3f8fc4');
  const PASOS = 24;
  const punta = (k, y) => { const a = MAR - 0.9 + (1.8 * k) / PASOS; return [Math.sin(a) * 440, y, Math.cos(a) * 440]; };
  for (let k = 0; k < PASOS; k += 1) {
    for (const p of [punta(k, -5), punta(k + 1, -5), punta(k, 9), punta(k, 9), punta(k + 1, -5), punta(k + 1, 9)]) {
      posiciones.push(...p);
      normales.push(0, 1, 0);
      colores.push(tono.r, tono.g, tono.b);
    }
  }
  return new T.Mesh(geometria(posiciones, normales, colores), new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }));
}

const COPAS = [['#4f8f42', '#3f7c3b', '#66a64c'], ['#8fae3f', '#7b9c38', '#a6c04e'], ['#d99a3a', '#c9822e', '#e3b24a']];

function arbol(x, z, t, n) {
  const suerte = azar(n, 41);
  const copa = COPAS[suerte < 0.62 ? 0 : suerte < 0.84 ? 1 : 2];
  const partes = [[new T.CylinderGeometry(0.13 * t, 0.26 * t, 2 * t, 6), '#7a5638', en(x, t, z)]];
  for (let k = 0; k < 10; k += 1) {
    const h = k / 10;
    const lejos = (1.05 - Math.abs(h - 0.35) * 1.1) * t;
    partes.push([
      new T.IcosahedronGeometry((0.68 + azar(n, k) * 0.35) * t, 1), copa[Math.floor(azar(k, n) * 3)],
      en(x + Math.cos(k * 2.4) * lejos, (1.75 + h * 2.5) * t, z + Math.sin(k * 2.4) * lejos, { gy: k }),
    ]);
  }
  return partes;
}

/** Los árboles que asoman por encima de la valla. */
function crearArboles() {
  const partes = [];
  for (let n = 0, puestos = 0; puestos < 46 && n < 400; n += 1) {
    const [x, , z] = junto(azar(n, 7) * VUELTA, 19 + azar(n, 8) * 42);
    if (Math.hypot(x, z) < 50 || Math.hypot(x, z) > 95) continue;
    partes.push(...arbol(x, z, 1.4 + azar(n, 9) * 1.3, n));
    puestos += 1;
  }
  return juntar(partes);
}

function crearCasinas() {
  const casas = [];
  const ventanas = [];
  for (let n = 0, puestas = 0; puestas < 24 && n < 300; n += 1) {
    const a = azar(n, 21) * Math.PI * 2;
    const radio = 124 + azar(n, 22) * 40;
    const [x, z] = [Math.sin(a) * radio, Math.cos(a) * radio];
    const y = altura(x, z);
    if (y < 1 || y > 20) continue;
    puestas += 1;
    // Las ventanas miran al velódromo
    const sitio = en(x, y - 1, z, { gy: a + Math.PI + (azar(n, 23) - 0.5) * 0.7 });
    const poner = (matriz) => sitio.clone().multiply(matriz);
    casas.push(
      caja(8, 5, 6, '#f4ead6', poner(en(0, 2.5, 0))),
      [new T.CylinderGeometry(0.01, 1, 2.6, 4, 1).rotateY(Math.PI / 4), '#cf5b3a', poner(en(0, 6.3, 0, { sx: 6.6, sz: 5 }))],
    );
    for (const dx of [-2.4, 0, 2.4]) ventanas.push([new T.PlaneGeometry(1.2, 1.5), '#ffffff', poner(en(dx, 3, 3.05))]);
  }
  return { casas: juntar(casas), ventanas: new T.Mesh(juntar(ventanas), new T.MeshBasicMaterial({ color: '#24466b' })) };
}

/** @param cerca material de lo que está en el mapa de luz */
export function crearLejania(cerca) {
  const montes = crearMontes();
  const mar = crearMar();
  const { casas, ventanas } = crearCasinas();
  const caserio = new T.Mesh(casas, new T.MeshLambertMaterial({ vertexColors: true }));
  const arboles = new T.Mesh(crearArboles(), cerca);
  const grupo = new T.Group();
  grupo.add(montes, mar, caserio, ventanas, arboles);
  function ponerAmbiente(deNoche) {
    montes.material.color.set(deNoche ? '#6a55b8' : '#ffffff');
    caserio.material.color.set(deNoche ? '#3a3470' : '#ffffff');
    mar.material.color.set(deNoche ? '#1b2a5e' : '#ffffff');
    if (deNoche) ventanas.material.color.set('#ffc56b').multiplyScalar(2.6);
    else ventanas.material.color.set('#24466b');
  }
  return { grupo, arboles, ponerAmbiente };
}
