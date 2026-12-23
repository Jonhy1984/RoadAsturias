// Para hacer juguetes de madera: formas redondeadas que se juntan en una sola pieza, con su veta y su barniz.
import * as T from '../terceros/three.module.min.js';
import { entre } from './piezas.js';
import { esfera, mezclar, pintar, redondeo, superficie, torneado, veta } from './torno.js';

export const V = (x, y, z) => new T.Vector3(x, y, z);
export const tono = (c) => new T.Color(c);

/**
 * Junta formas [geometría, color, matriz] en una sola, guardando por dónde va la veta.
 * El color puede ser una función del punto ya colocado.
 */
export function ensamblar(partes) {
  const [puntos, normales, vetas, colores, caras] = [[], [], [], [], []];
  const p = V(0, 0, 0);
  for (const [forma, color, matriz] of partes) {
    if (matriz) forma.applyMatrix4(matriz);
    const antes = puntos.length / 3;
    const { position, normal, uv } = forma.attributes;
    for (let i = 0; i < position.count; i += 1) {
      p.fromBufferAttribute(position, i);
      const c = typeof color === 'function' ? color(p) : color;
      puntos.push(p.x, p.y, p.z);
      normales.push(normal.getX(i), normal.getY(i), normal.getZ(i));
      vetas.push(uv.getX(i), uv.getY(i));
      colores.push(c.r, c.g, c.b);
    }
    for (const i of forma.index.array) caras.push(antes + i);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(puntos, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(normales, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(vetas, 2));
  g.setAttribute('color', new T.Float32BufferAttribute(colores, 3));
  g.setIndex(caras);
  return g;
}

/** Forma tumbada a lo largo de z. perfil(v) da { ancho, sube, baja, centro } en cada corte. */
export const tumbado = (desde, hasta, perfil, vueltas = 36, anillos = 34) => superficie((u, v) => {
  const a = u * Math.PI * 2;
  const s = -Math.sin(a);
  const { ancho, sube, baja = sube, centro = 0 } = perfil(v);
  return [Math.cos(a) * ancho, mezclar(desde, hasta, v), -(centro + s * (s > 0 ? sube : baja))];
}, vueltas, anillos).rotateX(Math.PI / 2);

/** Un tubo que sigue unos puntos y cambia de grueso. grueso(t) va del principio, 0, al final, 1. */
export function curvo(puntos, grueso, tramos = 16, vueltas = 12) {
  const linea = new T.CatmullRomCurve3(puntos.map((p) => V(...p)));
  const forma = new T.TubeGeometry(linea, tramos, 1, vueltas);
  const { position } = forma.attributes;
  const p = V(0, 0, 0);
  for (let i = 0; i <= tramos; i += 1) {
    const centro = linea.getPointAt(i / tramos);
    for (let j = 0; j <= vueltas; j += 1) {
      const n = i * (vueltas + 1) + j;
      p.fromBufferAttribute(position, n).sub(centro).multiplyScalar(grueso(i / tramos)).add(centro);
      position.setXYZ(n, p.x, p.y, p.z);
    }
  }
  return forma;
}

export const bola = (radio, color, matriz, detalle = 20) => [esfera(radio, radio, radio, detalle, Math.ceil(detalle * 0.7)), color, matriz];
export const palo = (a, b, grueso, fino, color, puntas = [0.12, 0.12]) => {
  const largo = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  return [torneado(-largo / 2, largo / 2, (v) => redondeo(v, ...puntas) * mezclar(grueso, fino, v), { vueltas: 20, anillos: 14 }), color, entre(a, b)];
};

/** Algo que siempre es igual: se hace la primera vez y luego se repite lo mismo. */
export const unaVez = (hacer) => {
  let hecho;
  return () => (hecho ??= hacer());
};

const madera = unaVez(() => pintar(256, 256, (u, v) => tono('#fff').multiplyScalar(1 - 0.2 * veta(u, v, 4))));
/** Pintura de juguete: el color lo pone cada punto y la veta asoma por debajo. */
export const pintura = (roughness = 0.34) => new T.MeshStandardMaterial({ vertexColors: true, roughness, map: madera() });
