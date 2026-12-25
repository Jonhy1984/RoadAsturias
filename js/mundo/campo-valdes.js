// Lo que queda detrás de la salida de Gijón: el paseo que sigue hasta San Pedro y la plaza, con sus árboles, hasta las casas de Cimavilla.
// La carretera de esa parte la pone detras.js. Versión de juguete, no un plano.
import * as T from '../terceros/three.module.min.js';
import { bola, caja, en, juntar } from '../dibujo/piezas.js';
import { MEDIO_ANCHO } from './carretera.js';
import { tira } from './paisaje.js';

const ACERA = MEDIO_ANCHO + 4.65; // hasta dónde llega la acera del Muro
const LOSA = 0.36; // lo que sube la plaza sobre el terreno, para tapar las calles de debajo
const ANCHA = 27; // metros de la calzada a las casas
const DELANTE = 20; // la plaza empieza un poco por delante de la salida, donde la primera casa
/** El borde del mar, en metros al este y al sur de la salida: sigue el pretil del Muro y pasa por detrás de la iglesia. */
const MAR = [[27, -12], [39, -28], [53, -40], [67, -48], [83, -57], [101, -66]];
const NORTE = [[101, -66], [92, -88], [63, -93]]; // y vuelve por el otro lado de la iglesia
const [TORRE, FIN] = [-72, -98]; // metros de la carretera a los que se pasa por la iglesia y se acaba la plaza

const mezclar = (a, b, t) => a + (b - a) * t;
const suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** Un punto de una línea quebrada, con «t» de 0 a 1. */
function enLinea(linea, t) {
  const largos = linea.slice(1).map((p, i) => Math.hypot(p[0] - linea[i][0], p[1] - linea[i][1]));
  let m = t * largos.reduce((a, b) => a + b);
  let i = 0;
  while (i < largos.length - 1 && m > largos[i]) { m -= largos[i]; i += 1; }
  const u = Math.min(1, m / largos[i]);
  return [0, 1].map((k) => mezclar(linea[i][k], linea[i + 1][k], u));
}

/** Las losas, por filas que van de la acera al borde: { dentro, fuera } dan el punto [x, z] de cada una, con «t» de 0 a 1. */
function paños(via) {
  const { x: [x0], z: [z0] } = via.ficha;
  const enMapa = (linea) => linea.map(([x, z]) => [x + x0, z + z0]);
  const llano = ([x, , z]) => [x, z];
  const pretil = llano(via.junto(0, -via.ficha.muro.ancho));
  const mar = [pretil, ...enMapa(MAR)];
  return {
    mar,
    paños: [
      { filas: 46, s: (t) => TORRE * t, lado: () => -MEDIO_ANCHO - 0.05, fuera: (t) => enLinea(mar, t) },
      { filas: 16, s: (t) => mezclar(TORRE, FIN, t), lado: () => -MEDIO_ANCHO - 0.05, fuera: (t) => enLinea(enMapa(NORTE), t) },
      { filas: 60, s: (t) => mezclar(DELANTE, FIN, t), lado: () => ACERA - 0.05, fuera: (t) => { const s = mezclar(DELANTE, FIN, t); return llano(via.junto(s, mezclar(ANCHA, ACERA + 1, suave(-56, -80, s)))); } },
    ],
  };
}

const COLUMNAS = 14;
/** Los puntos de un paño: [x, z, t de fila, u de columna, altura de la calzada]. */
function* puntosDe(via, { filas, s, lado, fuera }) {
  for (let i = 0; i <= filas; i += 1) {
    const t = i / filas;
    const [ax, ay, az] = via.junto(s(t), lado(t));
    const [bx, bz] = fuera(t);
    for (let k = 0; k <= COLUMNAS; k += 1) yield [mezclar(ax, bx, k / COLUMNAS), mezclar(az, bz, k / COLUMNAS), k / COLUMNAS, ay];
  }
}

const hay = (via) => Boolean(via.ficha.muro && via.detras);

/** Donde hay losas no nace nada. */
export function pisadoEnPlaza(via) {
  if (!hay(via)) return [];
  return paños(via).paños.flatMap((p) => [...puntosDe(via, { ...p, filas: Math.ceil(p.filas / 3) })].filter((_, i) => i % 3 === 0).map(([x, z]) => ({ x, z })));
}

/** A qué altura quedan las losas en un punto: por encima de todo el terreno de alrededor. */
function enlosado(via, x, z) {
  let alto = -Infinity;
  for (const [a, b] of [[0, 0], [1.3, 0], [-1.3, 0], [0, 1.3], [0, -1.3]]) alto = Math.max(alto, via.suelo(x + a, z + b));
  return alto + LOSA;
}

function enlosar(via, paño) {
  const filas = [];
  const uvs = [];
  let n = 0;
  for (const [x, z, u, calzada] of puntosDe(via, paño)) {
    if (n % (COLUMNAS + 1) === 0) { filas.push([]); uvs.push([]); }
    n += 1;
    const y = u === 0 ? calzada + 0.14 : Math.max(enlosado(via, x, z), mezclar(calzada + 0.14, via.ficha.y[0] + 0.14, u));
    filas.at(-1).push([x, y, z]);
    uvs.at(-1).push([x / 4, z / 4]);
  }
  return tira(filas, { uvs });
}

/** Un plátano de paseo, en su alcorque. */
const platano = () => juntar([
  caja(1.7, 0.1, 1.7, '#8a6f52', en(0, 0.02, 0)),
  [new T.CylinderGeometry(0.17, 0.27, 3.4, 8), '#b9a583', en(0, 1.7, 0)],
  bola(2, '#5fa838', en(0, 4.7, 0, { sy: 0.85 }), 10), bola(1.4, '#77b540', en(1.2, 4.2, 0.5), 8), bola(1.35, '#4f9a35', en(-1.1, 4.3, -0.6), 8),
]);

/**
 * La plaza entera.
 * @param muro las piezas del Muro, para que siga igual: { losas, liso, farola, banco, pretil(junto, rumbo, desde, hasta) }
 */
export function crearCampoValdes(via, { losas, liso, farola, banco, pretil }) {
  const grupo = new T.Group();
  if (!hay(via)) return grupo;
  const { mar, paños: todos } = paños(via);
  const poner = (forma, material, sombra = false) => {
    const m = new T.Mesh(forma, material);
    m.receiveShadow = true;
    m.castShadow = sombra;
    m.userData.hasta = 900;
    grupo.add(m);
  };
  for (const paño of todos) poner(enlosar(via, paño), losas);
  // El pretil sigue por la orilla, del revés: se cuenta desde la iglesia para que el mar quede a la izquierda, como en el Muro
  const largo = mar.slice(1).reduce((n, p, i) => n + Math.hypot(p[0] - mar[i][0], p[1] - mar[i][1]), 0);
  const alto = via.ficha.y[0];
  const sitio = (m) => enLinea(mar, 1 - Math.min(largo, Math.max(0, m)) / largo);
  const rumbo = (m) => { const [a, b] = [sitio(Math.max(0, m - 3)), sitio(Math.min(largo, m + 3))]; return Math.atan2(b[0] - a[0], b[1] - a[1]); };
  const junto = (m, lado, y = 0) => { const [x, z] = sitio(m); const r = rumbo(m); return [x - Math.cos(r) * lado, alto + y, z + Math.sin(r) * lado]; };
  grupo.add(pretil(junto, rumbo, 0, largo));
  // Árboles, farolas y bancos, todos en una pieza de cada
  const enFila = (forma, sitios) => {
    const m = new T.InstancedMesh(forma, liso, sitios.length);
    sitios.forEach(([s, lado, giro = 0], i) => {
      const [x, , z] = via.junto(s, lado);
      m.setMatrixAt(i, en(x, enlosado(via, x, z) - 0.05, z, { gy: via.punto(s).rumbo + giro }));
    });
    m.computeBoundingSphere();
    m.castShadow = true;
    m.userData.hasta = 700;
    grupo.add(m);
  };
  enFila(platano(), [[12, 15], [-2, 15], [-16, 15], [-30, 15], [-44, 15], [-9, 22, 1], [-23, 22, 2], [-37, 22, 1], [-24, -13, 2], [-40, -14, 1], [-56, -13]]);
  enFila(farola, [[-20, -5], [-52, -5], [-4, 9.6], [-36, 9.6]]);
  enFila(banco, [[5, 13.4, Math.PI], [-9, 13.4, Math.PI], [-23, 13.4, Math.PI], [-37, 13.4, Math.PI], [-32, -11], [-48, -11]]);
  return grupo;
}
