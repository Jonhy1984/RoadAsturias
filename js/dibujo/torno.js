// El torno: piezas de madera redondeadas y la pintura que llevan encima.
import * as T from '../terceros/three.module.min.js';

export const limitar = (x, min, max) => Math.min(max, Math.max(min, x));
export const mezclar = (a, b, t) => a + (b - a) * t;
export const suave = (a, b, x) => {
  const t = limitar((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

/** Cuánto se cierra una pieza en sus puntas redondeadas: 0 en los extremos y 1 en medio. */
export const redondeo = (t, principio, final) =>
  Math.sqrt(limitar(1 - (1 - limitar(t / principio, 0, 1)) ** 2, 0, 1)) * Math.sqrt(limitar(1 - (1 - limitar((1 - t) / final, 0, 1)) ** 2, 0, 1));

/** Superficie de vueltas y anillos. sitio(u, v) da el punto; u da la vuelta y v va de punta a punta, los dos de 0 a 1. */
export function superficie(sitio, vueltas, anillos) {
  const puntos = [];
  const dibujo = [];
  const caras = [];
  for (let i = 0; i <= anillos; i++) {
    const v = 0.5 - 0.5 * Math.cos((i / anillos) * Math.PI); // más anillos en las puntas, que es donde hay curva
    for (let j = 0; j <= vueltas; j++) {
      puntos.push(...sitio(j / vueltas, v));
      dibujo.push(j / vueltas, v);
      if (i === anillos || j === vueltas) continue;
      const a = i * (vueltas + 1) + j;
      const b = a + vueltas + 1;
      caras.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(puntos, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(dibujo, 2));
  g.setIndex(caras);
  g.userData.rejilla = { vueltas, anillos };
  g.computeVertexNormals();
  // La costura, donde se juntan el principio y el final de la vuelta, no se tiene que notar
  const n = g.attributes.normal;
  const suma = new T.Vector3();
  const otra = new T.Vector3();
  for (let i = 0; i <= anillos; i++) {
    const a = i * (vueltas + 1);
    suma.fromBufferAttribute(n, a).add(otra.fromBufferAttribute(n, a + vueltas)).normalize();
    n.setXYZ(a, ...suma);
    n.setXYZ(a + vueltas, ...suma);
  }
  return g;
}

/** La misma pieza con la cuarta parte de triángulos, para lo que se ve de lejos o se repite mucho. */
export function aligerar(g) {
  const { vueltas, anillos } = g.userData.rejilla;
  const caras = [];
  for (let i = 0; i < anillos; i += 2) {
    for (let j = 0; j < vueltas; j += 2) {
      const a = i * (vueltas + 1) + j;
      const b = a + 2 * (vueltas + 1);
      caras.push(a, b, a + 2, b, b + 2, a + 2);
    }
  }
  const ligera = g.clone();
  ligera.setIndex(caras);
  return ligera;
}

/**
 * Pieza torneada a lo largo de Y, de «desde» a «hasta». radio(v) da el ancho, o [ancho, fondo].
 * u = 0.25 mira hacia delante (+z) y u = 0.75 hacia atrás.
 */
export function torneado(desde, hasta, radio, { vueltas = 28, anillos = 26 } = {}) {
  return superficie((u, v) => {
    const r = radio(v);
    const [ancho, fondo] = Array.isArray(r) ? r : [r, r];
    const a = u * Math.PI * 2;
    return [Math.cos(a) * ancho, mezclar(desde, hasta, v), Math.sin(a) * fondo];
  }, vueltas, anillos);
}

export const esfera = (ancho, alto = ancho, fondo = ancho, vueltas = 28, anillos = 18) => superficie((u, v) => {
  const a = u * Math.PI * 2;
  const e = (v - 0.5) * Math.PI;
  return [Math.cos(a) * Math.cos(e) * ancho, Math.sin(e) * alto, Math.sin(a) * Math.cos(e) * fondo];
}, vueltas, anillos);

// ---------- Pintura ----------

const azar = (x, y, z) => {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
};
/** Manchas suaves de 0 a 1. */
function manchas(x, y, z) {
  const [i, j, k] = [x, y, z].map(Math.floor);
  const [u, v, w] = [x - i, y - j, z - k].map((t) => t * t * (3 - 2 * t));
  const fila = (b, c) => mezclar(azar(i, j + b, k + c), azar(i + 1, j + b, k + c), u);
  return mezclar(mezclar(fila(0, 0), fila(1, 0), v), mezclar(fila(0, 1), fila(1, 1), v), w);
}

/** La veta en un punto de la pieza, de 0 a 1. Cada semilla es otro trozo de madera. */
export function veta(u, v, semilla) {
  const a = u * Math.PI * 2;
  const anillo = 0.5 + 0.5 * Math.sin(manchas(Math.cos(a) * 2.2 + semilla * 3, v * 1.4 + semilla, Math.sin(a) * 2.2) * 46);
  return 0.1 + 0.5 * anillo ** 3;
}

export function lienzo(ancho, alto) {
  const c = document.createElement('canvas');
  c.width = ancho;
  c.height = alto;
  return c;
}

export function estampado(c) {
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.wrapS = T.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

/** Pinta una pieza punto a punto. color(u, v) devuelve un T.Color. */
export function pintar(ancho, alto, color) {
  const c = lienzo(ancho, alto);
  const pincel = c.getContext('2d');
  const hoja = pincel.createImageData(ancho, alto);
  const tono = new T.Color();
  for (let y = 0; y < alto; y++) {
    for (let x = 0; x < ancho; x++) {
      tono.copy(color(x / (ancho - 1), 1 - y / (alto - 1))).convertLinearToSRGB();
      hoja.data.set([tono.r * 255, tono.g * 255, tono.b * 255, 255], (y * ancho + x) * 4);
    }
  }
  pincel.putImageData(hoja, 0, 0);
  return estampado(c);
}
