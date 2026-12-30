// Las ramas con hojas de los árboles, dibujadas al cargar: carbayu, ocalito y mato. Van en una sola lámina, con el fondo transparente.
import * as T from '../../js/terceros/three.module.min.js';
import { dado } from './azar.js';

const LADO = 512;
/** Qué cuarto de la lámina le toca a cada clase: 0, 1 y 2. Devuelve la esquina de abajo a la izquierda, en partes de uno. */
export const cuartoDe = (clase) => [(clase % 2) * 0.5, Math.floor(clase / 2) * 0.5];

/** Una hoja de carbayu, con sus lóbulos, o una hoz de ocalito, desde (0, 0) hacia arriba. */
function hoja(l, tipo, largo, ancho) {
  l.beginPath();
  l.moveTo(0, 0);
  if (tipo === 1) {
    l.bezierCurveTo(-ancho * 1.1, -largo * 0.25, -ancho * 0.7, -largo * 0.7, ancho * 0.9, -largo);
    l.bezierCurveTo(ancho * 0.3, -largo * 0.7, ancho * 0.9, -largo * 0.25, 0, 0);
  } else {
    const n = tipo === 0 ? 5 : 1;
    const borde = (t) => ancho * Math.sin(Math.PI * Math.min(1, t * 0.86 + 0.09)) ** 0.8 * (tipo === 0 ? 0.78 + 0.3 * Math.abs(Math.sin(t * Math.PI * n)) : 1);
    for (let k = 1; k <= 18; k += 1) l.lineTo(-borde(k / 18), (-largo * k) / 18);
    for (let k = 18; k >= 0; k -= 1) l.lineTo(borde(k / 18), (-largo * k) / 18);
  }
  l.closePath();
}

function rama(l, clase, azar) {
  const [centro, pie] = [LADO / 2, LADO * 0.98];
  const poner = (x, y, giro, tam, tono) => {
    const [largo, ancho] = clase === 1 ? [118 * tam, 10.5 * tam] : clase === 0 ? [58 * tam, 17 * tam] : [40 * tam, 13 * tam];
    l.save();
    l.translate(x, y);
    l.rotate(giro);
    l.scale(0.55 + 0.45 * azar(), 1); // unas de frente y otras de canto
    hoja(l, clase, largo, ancho);
    const v = Math.round(255 * tono);
    l.fillStyle = `rgb(${v},${v},${Math.round(v * 0.94)})`;
    l.fill();
    l.strokeStyle = `rgba(255,255,235,${0.22 + 0.2 * azar()})`;
    l.lineWidth = 2.2;
    l.beginPath();
    l.moveTo(0, 0);
    l.lineTo(clase === 1 ? ancho * 0.25 : 0, -largo * 0.86);
    l.stroke();
    l.restore();
  };
  const ramita = (x0, y0, x1, y1, w) => { l.strokeStyle = '#6b5a48'; l.lineWidth = w; l.lineCap = 'round'; l.beginPath(); l.moveTo(x0, y0); l.quadraticCurveTo((x0 + x1) / 2 + (azar() - 0.5) * 30, (y0 + y1) / 2, x1, y1); l.stroke(); };
  // El palo y sus ramitas; las hojas, de las de atrás, oscuras, a las de delante, claras
  const puntas = [];
  const ramas = clase === 1 ? 9 : 13;
  for (let k = 0; k < ramas; k += 1) {
    const t = 0.1 + (0.86 * k) / (ramas - 1);
    const lado = k % 2 ? 1 : -1;
    const largo = LADO * 0.36 * Math.sin(Math.PI * (0.2 + 0.68 * t)) * (0.75 + 0.35 * azar());
    const a = lado * (clase === 1 ? 0.75 : 0.95 - 0.35 * t);
    const [x, y] = [centro + (azar() - 0.5) * 12, pie - t * LADO * 0.78];
    puntas.push([x, y, x + Math.sin(a) * largo, y - Math.cos(a) * largo * (clase === 1 ? 0.35 : 0.72), a]);
  }
  ramita(centro, pie, centro + 8, LADO * 0.16, 7);
  for (const [x, y, x1, y1] of puntas) ramita(x, y, x1, y1, 3.5);
  const cuantas = clase === 1 ? 95 : clase === 0 ? 150 : 260;
  for (let k = 0; k < cuantas; k += 1) {
    const [x, y, x1, y1, a] = puntas[Math.floor(azar() * puntas.length)];
    const t = azar() ** 0.6;
    const tono = 0.3 + 0.6 * (k / cuantas) + 0.16 * (azar() - 0.5);
    // Las del ocalito cuelgan
    const giro = clase === 1 ? Math.PI + (azar() - 0.5) * 1.5 + a * 0.35 : a + (azar() - 0.5) * 2.4;
    poner(x + (x1 - x) * t, y + (y1 - y) * t, giro, 0.75 + 0.5 * azar(), tono);
  }
}

/** @returns la lámina: el tono de cada hoja y, en el alfa, lo que tapa */
export function hacerRamas() {
  const c = document.createElement('canvas');
  c.width = c.height = LADO * 2;
  const l = c.getContext('2d', { willReadFrequently: true });
  for (const clase of [0, 1, 2]) {
    const [u, v] = cuartoDe(clase);
    l.save();
    l.beginPath();
    l.rect(u * 2 * LADO + 3, (1 - v * 2) * LADO + 3, LADO - 6, LADO - 6);
    l.clip();
    l.translate(u * 2 * LADO, (1 - v * 2) * LADO);
    rama(l, clase, dado(77 + clase));
    l.restore();
  }
  // Lo transparente se rellena de tono medio: si no, de lejos las hojas cogen un borde negro
  const { data } = l.getImageData(0, 0, LADO * 2, LADO * 2);
  const vuelta = new Uint8Array(data.length);
  const fila = LADO * 8;
  for (let y = 0; y < LADO * 2; y += 1) vuelta.set(data.subarray(y * fila, (y + 1) * fila), (LADO * 2 - 1 - y) * fila);
  for (let k = 0; k < vuelta.length; k += 4) {
    const a = vuelta[k + 3] / 255;
    for (const [e, medio] of [[0, 165], [1, 165], [2, 152]]) vuelta[k + e] = vuelta[k + e] * a + medio * (1 - a);
  }
  const t = new T.DataTexture(vuelta, LADO * 2, LADO * 2);
  return Object.assign(t, { magFilter: T.LinearFilter, minFilter: T.LinearMipmapLinearFilter, generateMipmaps: true, anisotropy: 4, needsUpdate: true });
}
