// Las piezas de los monumentos fuera de lugar: bloques, columnas, arcos y ventanas de madera, con pocos triángulos.
// Todo en metros, con +z hacia la carretera, +y arriba y el suelo en y = 0. Lo que toca el suelo baja HONDO metros, por si el prau no es llano.
import * as T from '../../terceros/three.module.min.js';
import { ensamblar, tono } from '../../dibujo/juguete.js';
import { en, entre, lamina, LETRA } from '../../dibujo/piezas.js';
import { esfera } from '../../dibujo/torno.js';

export const HONDO = 4;
export const COLOR = Object.fromEntries(Object.entries({
  blanco: '#fffaf0', negro: '#24232a', noche: '#2f3b4a', rojo: '#d23a2f', teja: '#cf5b35', amarillo: '#ffc83d', azul: '#2a6fb8', verde: '#4f9f45', hoja: '#3f7f3a', madera: '#b98247', roble: '#7d5230',
  piedra: '#cfc6b2', gris: '#a9a59b', arena: '#e9cf94', ladrillo: '#c9764f', crema: '#f2dfb8', cristal: '#35607c', piel: '#e2b27c', cobre: '#74b8a0', oro: '#e8b53a',
}).map(([n, c]) => [n, tono(c)]));

/** Un bloque: el centro de su base, ancho, alto y fondo. */
export const bloque = (x, y, z, ancho, alto, fondo, color, giros) => [new T.BoxGeometry(ancho, alto, fondo), color, en(x, y + alto / 2, z, giros)];
/** Un bloque que se mete en el suelo. */
export const muro = (x, z, ancho, alto, fondo, color, giros) => bloque(x, -HONDO, z, ancho, alto + HONDO, fondo, color, giros);
/** Una vara redonda de un punto a otro. */
export const vara = (a, b, grueso, color, fino = grueso, lados = 8) => [new T.CylinderGeometry(fino, grueso, Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), lados), color, entre(a, b)];
/** Un tronco de cono de pie: el centro de su base, el radio de abajo, el de arriba y el alto. */
export const cono = (x, y, z, abajo, arriba, alto, color, lados = 20, giros) => [new T.CylinderGeometry(arriba, abajo, alto, lados), color, en(x, y + alto / 2, z, giros)];
export const huevo = (x, y, z, a, b, c, color, giros = {}, detalle = 14) => [esfera(a, b, c, detalle, Math.ceil(detalle * 0.7)), color, en(x, y, z, giros)];
export const aro = (x, y, z, radio, grueso, color, giros = {}, tramos = 24) => [new T.TorusGeometry(radio, grueso, 6, tramos), color, en(x, y, z, giros)];
export const deLado = (hacer) => [-1, 1].flatMap(hacer);
export const veces = (n, hacer) => Array.from({ length: n }, (_, i) => hacer(i)).flat();

/** Las mismas piezas, llevadas a otro sitio. */
export const mover = (partes, matriz) => partes.map(([forma, color, suya]) => [forma, color, suya ? matriz.clone().multiply(suya) : matriz.clone()]);
/** Lo mismo en las cuatro caras de una torre: hacer() lo da para la cara que mira a +z. */
export const enCuatro = (hacer, x = 0, z = 0) => veces(4, (i) => mover(hacer(i), en(x, 0, z, { gy: (i * Math.PI) / 2 })));

/** Una lámina de triángulos sueltos. */
function deTriangulos(puntos) {
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(puntos.flat(), 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(puntos.flatMap(([x, y, z]) => [(x + z) / 9, y / 9]), 2));
  g.setIndex(puntos.map((_, i) => i));
  g.computeVertexNormals();
  return g;
}

/** El paño de encima de un arco: de lado a lado «ancho», con el hueco de radio «radio» abajo en el centro, y la base en el arranque. */
export function arco(x, y, z, ancho, alto, radio, fondo, color, giros, n = 10) {
  const [a, f] = [ancho / 2, fondo / 2];
  const dentro = Array.from({ length: n + 1 }, (_, i) => { const t = (i / n) * Math.PI; return [Math.cos(t) * radio, Math.sin(t) * radio]; });
  const fuera = dentro.map((_, i) => [a - (2 * a * i) / n, alto]);
  const caras = [];
  for (const k of [f, -f]) {
    const tri = (p, q, r) => { const c = [p, q, r].map(([u, v]) => [u, v, k]); caras.push(...(k > 0 ? c : c.reverse())); };
    tri([radio, 0], [a, 0], [a, alto]);
    tri([-radio, 0], [-a, alto], [-a, 0]);
    for (let i = 0; i < n; i += 1) { tri(dentro[i], fuera[i], fuera[i + 1]); tri(dentro[i], fuera[i + 1], dentro[i + 1]); }
  }
  const tapa = (p, q) => caras.push([...p, f], [...p, -f], [...q, f], [...q, f], [...p, -f], [...q, -f]);
  for (let i = 0; i < n; i += 1) tapa(dentro[i + 1], dentro[i]);
  tapa([a, alto], [-a, alto]);
  tapa([a, 0], [a, alto]);
  tapa([-a, alto], [-a, 0]);
  return [deTriangulos(caras), color, en(x, y, z, giros)];
}

/** Un tejado a dos aguas, o el frontón de un templo: la cumbre va a lo largo de z. */
export function tejado(x, y, z, ancho, alto, fondo, color, giros) {
  const [a, f] = [ancho / 2, fondo / 2];
  const [i, d, c] = [(k) => [-a, 0, k], (k) => [a, 0, k], (k) => [0, alto, k]];
  return [deTriangulos([i(f), d(f), c(f), d(-f), i(-f), c(-f), d(f), d(-f), c(f), c(f), d(-f), c(-f), i(-f), i(f), c(-f), c(-f), i(f), c(f), i(-f), d(-f), i(f), i(f), d(-f), d(f)]), color, en(x, y, z, giros)];
}

/** Una pirámide de base cuadrada. */
export const piramide = (x, y, z, lado, alto, color, giro = 0) => [new T.ConeGeometry(lado * Math.SQRT1_2, alto, 4), color, en(x, y + alto / 2, z, { gy: Math.PI / 4 + giro })];

/** Un hueco pintado en una pared que mira a +z: la mitad de su base, ancho y alto. Acaba en redondo, salvo que sea «recto». */
export function ventana(x, y, z, ancho, alto, color = COLOR.noche, recto = false, giros = {}) {
  const [a, h] = [ancho / 2, recto ? alto : alto - ancho / 2];
  const silueta = new T.Shape().moveTo(-a, 0).lineTo(a, 0).lineTo(a, h);
  if (!recto) silueta.absarc(0, h, a, 0, Math.PI, false);
  silueta.lineTo(-a, h).lineTo(-a, 0);
  return [new T.ShapeGeometry(silueta, 6), color, en(x, y, z, giros)];
}

/** Algo recortado en un tablón: puntos [x, y] del borde. */
export function silueta(puntos, grueso, color, matriz) {
  const g = new T.ExtrudeGeometry(new T.Shape(puntos.map(([x, y]) => new T.Vector2(x, y))), { depth: grueso, bevelEnabled: false }).translate(0, 0, -grueso / 2);
  g.setIndex([...Array(g.attributes.position.count).keys()]);
  return [g, color, matriz];
}

/** Las almenas de un muro de «ancho» que mira a +z. */
export const almenas = (y, z, ancho, color, tam = 0.9) => veces(Math.max(2, Math.floor(ancho / (tam * 2)) + 1), (i) => {
  const n = Math.max(2, Math.floor(ancho / (tam * 2)) + 1);
  return [bloque(-ancho / 2 + tam / 2 + (i * (ancho - tam)) / (n - 1), y, z - tam / 2, tam, tam, tam, color), [new T.ConeGeometry(tam * 0.7, tam * 0.5, 4), color, en(-ancho / 2 + tam / 2 + (i * (ancho - tam)) / (n - 1), y + tam * 1.25, z - tam / 2, { gy: Math.PI / 4 })]];
});

export const cipres = (x, z, alto) => [vara([x, -1, z], [x, 1, z], 0.18, COLOR.roble), huevo(x, alto * 0.55, z, alto * 0.13, alto * 0.48, alto * 0.13, COLOR.hoja, {}, 10)];
export function palmera(x, z, alto, vuelco = 0.8) {
  const copa = [x + vuelco, alto, z];
  return [
    vara([x, -1, z], [x + vuelco * 0.4, alto * 0.55, z], 0.26, COLOR.madera, 0.2), vara([x + vuelco * 0.4, alto * 0.55, z], copa, 0.2, COLOR.madera, 0.16), ...veces(3, (i) => [huevo(copa[0] + Math.sin(i * 2.1) * 0.3, alto - 0.25, z + Math.cos(i * 2.1) * 0.3, 0.17, 0.17, 0.17, COLOR.roble, {}, 8)]),
    ...veces(8, (i) => { const a = i * 0.785; return [huevo(copa[0] + Math.sin(a) * 1.15, alto + 0.1 - (i % 2) * 0.25, z + Math.cos(a) * 1.15, 0.3, 0.08, 1.3, i % 2 ? COLOR.verde : COLOR.hoja, { gx: 0.45, gy: a }, 8)].map(([f, c]) => [f, c, en(copa[0], alto, z, { gy: a }).multiply(en(0, 0.05, 1.1, { gx: 0.4 + (i % 2) * 0.25 }))]); }),
  ];
}

export const malla = (partes, barniz) => {
  const m = new T.Mesh(ensamblar(partes), barniz);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
};

/** Un renglón que quepa: baja el cuerpo de la letra hasta que entre en «ancho». */
function escribir(l, texto, x, y, ancho, cuerpo, peso = 800) {
  let tam = cuerpo;
  do { tam -= 2; l.font = `${peso} ${tam}px ${LETRA}`; } while (l.measureText(texto).width > ancho && tam > 12);
  l.fillText(texto, x, y);
}

/** Cartel marrón de los de «monumento», con su nombre y lo que haya que decir. Se lee desde +z. */
export function cartelMarron(nombre, letra) {
  const [ancho, alto] = [3.3, 1.5];
  const dibujo = lamina(660, 300, (l, w, h) => {
    l.fillStyle = '#fffdf6';
    l.fillRect(0, 0, w, h);
    l.fillStyle = '#7a4320';
    l.fillRect(9, 9, w - 18, h - 18);
    Object.assign(l, { fillStyle: '#fffdf6', textAlign: 'center', textBaseline: 'middle' });
    escribir(l, nombre, w / 2, h * 0.36, w - 60, 96);
    escribir(l, letra, w / 2, h * 0.73, w - 60, 56, 700);
  });
  const grupo = new T.Group();
  const chapa = new T.Mesh(new T.PlaneGeometry(ancho, alto), new T.MeshLambertMaterial({ map: dibujo }));
  chapa.position.set(0, 1.95, 0.06);
  const postes = new T.Mesh(ensamblar([...deLado((k) => [bloque(k * 1.25, -1.2, 0, 0.12, 3.9, 0.08, COLOR.roble)]), bloque(0, 1.2, 0, ancho, alto, 0.06, COLOR.roble)]), new T.MeshLambertMaterial({ vertexColors: true }));
  postes.castShadow = true;
  grupo.add(chapa, postes);
  return grupo;
}
