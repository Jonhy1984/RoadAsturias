// Herramientas de dibujo: juntar formas sencillas en una sola pieza y darles aire de tebeo.
import * as T from '../terceros/three.module.min.js';

export const TINTA = '#17324d';

/** Coloca una forma: posición, giro y tamaño. */
export function en(x = 0, y = 0, z = 0, { gx = 0, gy = 0, gz = 0, sx = 1, sy = 1, sz = 1 } = {}) {
  return new T.Matrix4().compose(
    new T.Vector3(x, y, z),
    new T.Quaternion().setFromEuler(new T.Euler(gx, gy, gz)),
    new T.Vector3(sx, sy, sz),
  );
}

const ARRIBA = new T.Vector3(0, 1, 0);

/** Coloca una forma alargada (dibujada a lo largo de Y) entre dos puntos. */
export function entre(a, b, ancho = 1, fondo = ancho) {
  const de = new T.Vector3(...a);
  const hasta = new T.Vector3(...b);
  const eje = hasta.clone().sub(de);
  return new T.Matrix4().compose(
    de.add(hasta).multiplyScalar(0.5),
    new T.Quaternion().setFromUnitVectors(ARRIBA, eje.normalize()),
    new T.Vector3(ancho, 1, fondo),
  );
}

/** Tubo de puntas redondas entre dos puntos. */
export function tubo(a, b, radio, color, detalle = 10) {
  const largo = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  return [new T.CapsuleGeometry(radio, largo, 3, detalle), color, entre(a, b)];
}

export const bola = (radio, color, matriz, detalle = 14) => [new T.SphereGeometry(radio, detalle, Math.ceil(detalle * 0.7)), color, matriz];
export const caja = (x, y, z, color, matriz) => [new T.BoxGeometry(x, y, z), color, matriz];

/** Tubo aplastado, como los de una bici aerodinámica: estrecho de frente y hondo de lado. */
export function perfil(a, b, ancho, fondo, color) {
  const [forma, , matriz] = tubo(a, b, fondo, color);
  return [forma, color, matriz.scale(new T.Vector3(ancho / fondo, 1, 1))];
}

/**
 * Junta varias formas [geometría, color, matriz] en una, para que la tarjeta gráfica dibuje de una vez.
 * El color puede ser una función (x, y, z, triángulo) que da el de cada esquina.
 */
export function juntar(partes) {
  const posiciones = [];
  const normales = [];
  const colores = [];
  const tono = new T.Color();
  for (const [forma, color, matriz] of partes) {
    const suelta = forma.index ? forma.toNonIndexed() : forma.clone();
    const { position } = suelta.attributes;
    for (let i = 0; i < position.count; i += 1) {
      tono.set(typeof color === 'function' ? color(position.getX(i), position.getY(i), position.getZ(i), Math.floor(i / 3)) : color);
      colores.push(tono.r, tono.g, tono.b);
    }
    if (matriz) suelta.applyMatrix4(matriz);
    for (const v of suelta.attributes.position.array) posiciones.push(v);
    for (const v of suelta.attributes.normal.array) normales.push(v);
  }
  return geometria(posiciones, normales, colores);
}

export function geometria(posiciones, normales, colores) {
  const pieza = new T.BufferGeometry();
  pieza.setAttribute('position', new T.Float32BufferAttribute(posiciones, 3));
  pieza.setAttribute('normal', new T.Float32BufferAttribute(normales, 3));
  pieza.setAttribute('color', new T.Float32BufferAttribute(colores, 3));
  return pieza;
}

// Tres tonos y ya: luz, media y sombra, como un tebeo
const escalones = new T.DataTexture(new Uint8Array([90, 190, 255].flatMap((v) => [v, v, v, 255])), 3, 1);
escalones.minFilter = T.NearestFilter;
escalones.magFilter = T.NearestFilter;
escalones.needsUpdate = true;
export const tebeo = new T.MeshToonMaterial({ vertexColors: true, gradientMap: escalones });

/** El contorno de tinta: la misma pieza, un poco más gorda y vista por dentro. */
export function contorno(grosor, color = TINTA) {
  const material = new T.MeshBasicMaterial({ color, side: T.BackSide });
  material.onBeforeCompile = (programa) => {
    programa.vertexShader = programa.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>\n transformed += normalize(normal) * ${grosor.toFixed(4)};`,
    );
  };
  material.customProgramCacheKey = () => `contorno${grosor}`;
  return material;
}

/** Pieza de tebeo con su contorno. Los «adornos» van pegados encima, sin contorno, para que no emborronen. */
export function pieza(partes, tinta, adornos) {
  const forma = juntar(partes);
  const malla = new T.Mesh(forma, tebeo);
  if (tinta) malla.add(new T.Mesh(forma, tinta));
  if (adornos) malla.add(new T.Mesh(juntar(adornos), tebeo));
  return malla;
}

/** Dibujo plano hecho con el lápiz del navegador, para carteles y dorsales. */
export function lamina(ancho, alto, dibujar) {
  const lienzo = document.createElement('canvas');
  lienzo.width = ancho;
  lienzo.height = alto;
  dibujar(lienzo.getContext('2d'), ancho, alto);
  const textura = new T.CanvasTexture(lienzo);
  textura.colorSpace = T.SRGBColorSpace;
  textura.anisotropy = 4;
  return textura;
}

export const LETRA = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';
