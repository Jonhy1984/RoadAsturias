// Lo que hay al borde de la carretera y se ve en la foto aérea: muros, cierres, quitamiedos, coches aparcados, palmeras, la torre de la luz y la marquesina.
import * as T from '../../../js/terceros/three.module.min.js';
import { en } from '../../../js/dibujo/piezas.js';
import { HOJA, LISO, Malla, PIEDRA, TRONCO } from '../mallas.js';
import './negocios.js';
import { taludes } from './via.js';

const caja = (x, y, z) => new T.BoxGeometry(x, y, z);

/** Las caras de una tira, mirando hacia donde dice su normal: el sombreador le da la vuelta a la que ve por detrás. */
function derechas(filas) {
  const [a, b, c] = [filas[0][0], filas[0][1], filas[1][0]].map(({ p }) => new T.Vector3(...p));
  return b.sub(a).cross(c.sub(a)).dot(new T.Vector3(...filas[0][0].normal)) < 0 ? filas.reverse() : filas;
}

function muro(m, via, [a, b, l, alto, color = '#bdb6a6']) {
  const filas = [];
  for (let s = a; s <= b + 0.01; s += 2) {
    const [q, t] = [Math.min(s, b), Math.sign(l)];
    const [x0, , z0] = via.junto(q, l);
    const [x1, , z1] = via.junto(q, l + 0.38 * t);
    const [x2, , z2] = via.junto(q, l + 2.4 * t);
    const pie = Math.min(via.suelo(x0, z0), via.punto(q).y) - 0.3;
    // Donde el prau queda más alto que la carretera, el muro lo aguanta
    const cima = Math.max(via.suelo(x0, z0) + alto, Math.min(via.suelo(x2, z2) + 0.35, pie + 2.6));
    const arriba = [0, 1, 0];
    const fuera = new T.Vector3(x0 - x1, 0, z0 - z1).normalize().toArray();
    const punto = (x, y, z, normal, hueco = 0.9) => ({ p: [x, y, z], normal, color, clase: PIEDRA, hueco, uv: [y - pie, 0.6] });
    const dentro = fuera.map((v) => -v);
    filas.push([punto(x0, pie, z0, fuera, 0.6), punto(x0, cima, z0, fuera), punto(x0, cima, z0, arriba, 1), punto(x1, cima, z1, arriba, 1), punto(x1, cima, z1, dentro), punto(x1, pie, z1, dentro, 0.6)]);
  }
  m.tira(derechas(filas));
}

function estacas(postes, via, [a, b, l]) {
  for (let s = a; s < b; s += 2.6) {
    const [[x, , z], [u, , w]] = [via.junto(s, l), via.junto(Math.min(s + 2.6, b), l)];
    const [y, v] = [via.suelo(x, z), via.suelo(u, w)];
    postes.meter(caja(0.09, 1.35, 0.09), '#7a6a55', en(x, y + 0.5, z, { gy: s, gz: 0.05 * Math.sin(s * 3.1) }), TRONCO, 0.8);
    // Tres hilos, de canto y tumbados: de lejos no miden ni un punto
    const largo = Math.hypot(u - x, w - z);
    for (const h of [0.45, 0.75, 1.05]) postes.meter(caja(0.012, 0.012, largo), '#7f8385', new T.Matrix4().lookAt(new T.Vector3(x, y, z), new T.Vector3(u, v, w), new T.Vector3(0, 1, 0)).setPosition((x + u) / 2, (y + v) / 2 + h, (z + w) / 2), LISO, 1);
  }
}

function quitamiedos(m, via, [a, b, l]) {
  const t = Math.sign(l);
  const perfil = [[0, 0.44], [-0.07, 0.5], [0, 0.57], [0, 0.62], [-0.07, 0.69], [0, 0.75]];
  const filas = [];
  for (let s = a; s <= b + 0.01; s += 2) filas.push(perfil.map(([d, h]) => ({ p: via.junto(Math.min(s, b), l + d * t, h - 0.05), color: '#a3aaae', clase: LISO, hueco: 1 })));
  m.tira(filas);
  for (let s = a; s <= b; s += 4) { const [x, y, z] = via.junto(s, l + 0.1 * t); m.meter(caja(0.06, 1.1, 0.12), '#868d91', en(x, y + 0.15, z, { gy: via.punto(s).rumbo }), LISO, 0.8); }
}

/** El cierre verde del taller, encima de su muro: postes y malla, que de lejos son cuatro hilos. */
function valla(m, via, [a, b, l]) {
  for (let s = a; s < b; s += 2.5) {
    const [[x, , z], [u, , w]] = [via.junto(s, l), via.junto(Math.min(s + 2.5, b), l)];
    const [y, v] = [via.suelo(x, z) + 0.75, via.suelo(u, w) + 0.75];
    m.meter(caja(0.07, 1.8, 0.07), '#1f5a3c', en(x, y + 0.9, z), LISO, 0.9);
    const M = new T.Matrix4().lookAt(new T.Vector3(x, y, z), new T.Vector3(u, v, w), new T.Vector3(0, 1, 0)).setPosition((x + u) / 2, (y + v) / 2, (z + w) / 2);
    for (const h of [0.1, 0.5, 0.9, 1.3, 1.7]) m.meter(caja(0.014, 0.014, 2.5), '#2c6a49', M.clone().multiply(en(0, h, 0)), LISO, 1);
    for (let q = -1; q <= 1; q += 0.5) m.meter(caja(0.012, 1.7, 0.012), '#2c6a49', M.clone().multiply(en(0, 0.9, q)), LISO, 1);
  }
}

/** El camión del taller: cabina y caja azules. */
function camion(m, M) {
  const pon = (x, y, w, h, l, c) => m.meter(caja(w, h, l), c, M.clone().multiply(en(x, y, 0)), LISO, 0.9);
  pon(-1.2, 2.2, 5.6, 2.6, 2.3, '#1d3f9c');
  pon(-1.2, 1.75, 5.62, 0.28, 2.32, '#e5b53a');
  pon(0.4, 0.75, 8, 0.25, 1.2, '#2b2f33');
  pon(2.9, 1.7, 1.9, 1.9, 2.2, '#2148ad');
  pon(3.4, 2.05, 0.95, 0.75, 2.24, '#161b20');
  for (const x of [-2.6, 2.9]) for (const z of [-0.95, 0.95]) m.meter(new T.CylinderGeometry(0.48, 0.48, 0.3, 12).rotateX(Math.PI / 2), '#1c1e20', M.clone().multiply(en(x, 0.48, z)), LISO, 0.6);
}

const de = (puntos) => { const f = new T.Shape(); puntos.forEach(([x, y], k) => (k ? f.lineTo(x, y) : f.moveTo(x, y))); return f; };
/** Un coche cualquiera, sin marca: chapa, cristales y ruedas. talla: 1, turismo; más, furgoneta. */
function coche(m, M, color, talla = 1) {
  const alto = talla > 1.1 ? 1.35 : 1;
  const giro = new T.Matrix4().makeRotationY(-Math.PI / 2);
  const pon = (forma, ancho, x, tono, clase = LISO, hueco = 0.9) => m.meter(new T.ExtrudeGeometry(forma, { depth: ancho, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 1, steps: 1 }).translate(0, 0, -ancho / 2), tono, M.clone().multiply(en(x, 0, 0)).multiply(giro), clase, hueco);
  const cuerpo = de([[-2.0, 0.24], [2.0, 0.24], [2.1, 0.45], [2.06, 0.66], [1.8, 0.8], [1.05, 0.92], [-1.8, 0.98], [-2.02, 0.9], [-2.1, 0.6]].map(([x, y]) => [x * talla, y]));
  const cabina = de([[1.05, 0.9], [0.25, 1.36 * alto], [-0.3, 1.44 * alto], [-1.15, 1.4 * alto], [-1.8, 0.97]].map(([x, y]) => [x * talla, y]));
  const techo = de([[0.2, 1.37 * alto], [-0.3, 1.43 * alto], [-1.18, 1.39 * alto], [-1.1, 1.46 * alto], [-0.3, 1.49 * alto], [0.1, 1.44 * alto]].map(([x, y]) => [x * talla, y]));
  pon(cuerpo, 1.62, 0, color);
  pon(cabina, 1.42, 0, '#161b20');
  pon(techo, 1.44, 0, color);
  // Los marcos de las ventanillas, del color de la chapa
  for (const x of [-0.78, 0.78]) for (const z of [-0.38]) m.meter(caja(0.04, 0.5 * alto, 0.09), color, M.clone().multiply(en(x, 0.68 + 0.5 * alto, z * talla)), LISO, 0.9);
  for (const x of [-0.79, 0.79]) for (const z of [-1.3, 1.3]) m.meter(new T.CylinderGeometry(0.32, 0.32, 0.2, 12), '#17181a', M.clone().multiply(en(x, 0.32, z * talla, { gz: Math.PI / 2 })), LISO, 0.6);
  for (const x of [-0.62, 0.62]) { m.meter(caja(0.32, 0.13, 0.05), '#a51d1a', M.clone().multiply(en(x, 0.74, -2.1 * talla)), LISO, 1).meter(caja(0.36, 0.13, 0.05), '#eef1f0', M.clone().multiply(en(x, 0.68, 2.1 * talla)), LISO, 1); }
}

function palmera(m, x, y, z, alto) {
  for (let k = 0; k < 7; k += 1) m.meter(new T.CylinderGeometry(0.17, 0.21, alto / 7 + 0.02, 8), k % 2 ? '#7b6a54' : '#6b5b47', en(x + 0.05 * Math.sin(k), y + (k + 0.5) * (alto / 7), z), TRONCO, 0.85);
  const C = 26;
  for (let k = 0; k < C; k += 1) {
    const [a, sube] = [k * 2.399, 0.95 - (k / C) * 1.5];
    const [dx, dz] = [Math.sin(a), Math.cos(a)];
    const filas = Array.from({ length: 7 }, (_, i) => {
      const t = i / 6;
      const [r, h] = [2.5 * t * (1 - 0.15 * Math.abs(sube)), sube * 1.7 * t - 2.0 * t * t];
      const w = 0.34 * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.95)) + 0.02;
      const eje = [x + dx * r, y + alto + 0.1 + h, z + dz * r];
      return [-1, 0, 1].map((l) => ({ p: [eje[0] + dz * w * l, eje[1] - (l ? 0.16 * w / 0.34 : 0), eje[2] - dx * w * l], color: l ? '#3c6426' : '#557f33', clase: HOJA, hueco: 0.65 + 0.35 * t, normal: [dx * 0.3 + dz * 0.35 * l, 0.85, dz * 0.3 - dx * 0.35 * l] }));
    });
    m.tira(filas);
  }
}

/** La torre de alta tensión del prau, de celosía. */
function torre(m, x, y, z, giro) {
  const M = en(x, y, z, { gy: giro });
  const barra = (a, b, g = 0.09) => { const [p, q] = [new T.Vector3(...a), new T.Vector3(...b)]; const N = new T.Matrix4().lookAt(p, q, Math.abs(q.y - p.y) > p.distanceTo(q) * 0.98 ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 1, 0)).setPosition(p.clone().add(q).multiplyScalar(0.5)); m.meter(caja(g, g, p.distanceTo(q)), '#8e9599', M.clone().multiply(N), LISO, 1); };
  const [H, w] = [19, (h) => 1.15 - 0.045 * h];
  const e = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  for (let h = 0; h < H; h += 1.9) e.forEach(([a, b], k) => {
    const [c, d] = e[(k + 1) % 4];
    const [p, q] = [w(h), w(h + 1.9)];
    barra([a * p, h, b * p], [a * q, h + 1.9, b * q]);
    barra([a * p, h, b * p], [c * q, h + 1.9, d * q], 0.05);
  });
  for (const h of [13.5, 16, 18.6]) { barra([-2.6, h, 0], [2.6, h, 0], 0.12); for (const s of [-1, 1]) { barra([s * 2.6, h, 0], [0, h + 0.9, 0], 0.06); m.meter(new T.CylinderGeometry(0.07, 0.07, 0.8, 6), '#5d6f6c', M.clone().multiply(en(s * 2.5, h - 0.45, 0)), LISO, 1); } }
}

function marquesina(m, M) {
  const pieza = (x, y, z, w, h, l, c) => m.meter(caja(w, h, l), c, M.clone().multiply(en(x, y, z)), LISO, 0.85);
  pieza(0, 0.02, 0, 1.9, 0.16, 4, '#a9a59b');
  pieza(0.05, 2.45, 0, 2, 0.14, 4.2, '#e8e8e4');
  pieza(0.85, 1.25, 0, 0.12, 2.4, 3.9, '#dcdad2');
  for (const z of [-1.9, 1.9]) pieza(0.2, 1.25, z, 1.3, 2.4, 0.1, '#dcdad2');
  pieza(0.6, 0.5, 0, 0.42, 0.08, 3.2, '#7a5a3c');
}

/** La autovía que pasa por debajo del monte: sus calzadas y las cuatro bocas del túnel. */
function* autovia(via, mat, poner) {
  const bocas = new Malla();
  for (const p of via.ficha.autoviaDebajo) {
    const linea = [];
    for (let i = 0; i < p.length - 2; i += 2) {
      const n = Math.ceil(Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]) / 8);
      for (let k = i ? 1 : 0; k <= n; k += 1) linea.push([p[i] + ((p[i + 2] - p[i]) * k) / n, p[i + 1] + ((p[i + 3] - p[i + 1]) * k) / n]);
    }
    const de2 = (i) => { const [a, b] = [linea[Math.max(0, i - 1)], linea[Math.min(linea.length - 1, i + 1)]]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
    const alto = (x, z) => Math.max(via.suelo(x, z), via.basto(x, z), via.monte(x, z));
    for (let a = 0; a < linea.length - 1; a += 20) {
      const trozo = linea.slice(a, a + 21);
      if (trozo.length < 2) break;
      poner(new Malla().tira(trozo.map(([x, z], k) => { const [dx, dz] = de2(a + k); const y = Math.max(...[-4.6, 0, 4.6].map((l) => alto(x - dz * l, z + dx * l))) + 0.25; return [-4.6, 0, 4.6].map((l) => ({ p: [x - dz * l, y, z + dx * l], normal: [0, 1, 0], uv: [(l + 4.6) / 9.2, ((a + k) * 8) / 12] })); })).pieza(mat.calle), 'asfalto');
    }
    const [[x, z], [dx, dz]] = [linea[0], de2(1)];
    const M = en(x, alto(x + dx * 10, z + dz * 10), z, { gy: Math.atan2(dx, dz) });
    const arco = [[-4.3, -1], [-4.3, 3.4], ...Array.from({ length: 9 }, (_, k) => { const g = Math.PI * (1 - (k + 0.5) / 9); return [4.3 * Math.cos(g), 3.4 + 3 * Math.sin(g)]; }), [4.3, 3.4], [4.3, -1]];
    bocas.meter(caja(12, 11, 1.2), '#a9a59b', M.clone().multiply(en(0, 3.2, -0.6)), LISO, 0.8);
    bocas.meter(new T.ShapeGeometry(de(arco)), '#07080a', M.clone().multiply(en(0, 0, 0.06)), LISO, 0.2);
    yield;
  }
  poner(bocas.pieza(mat.solido), 'casa');
}

// Nombres inventados, que recuerden a los de verdad: [nombre, debajo, fondo, letra]
const NEGOCIOS = [['LOS PINARES', 'Parrilla · Alto de la Madera', '#17402a', '#e6dcc0'], ['CASA NARCISANDI', 'Casa de comidas', '#14452f', '#e6dcc0'], ['CALDEVIEYA MOTOR', 'Taller · Coches de rally', '#16305c', '#e8e8e4'], ['Casa Narcisandi', 'Restaurante', '#b8ab84', '#4a2a14', 'sin marco']];
function letras() {
  const [w, h] = [1024, 384];
  const lienzo = Object.assign(document.createElement('canvas'), { width: w, height: h * NEGOCIOS.length });
  const l = lienzo.getContext('2d');
  NEGOCIOS.forEach(([nombre, debajo, fondo, letra, lisa], k) => {
    Object.assign(l, { fillStyle: fondo, strokeStyle: letra, lineWidth: 8, textAlign: 'center', textBaseline: 'middle' });
    l.fillRect(0, k * h, w, h);
    if (!lisa) l.strokeRect(18, k * h + 18, w - 36, h - 36);
    l.fillStyle = letra;
    l.font = lisa ? 'italic 800 150px Georgia, serif' : '800 128px "Baloo 2", Arial, sans-serif';
    l.fillText(nombre, w / 2, k * h + 160, w - 110);
    l.font = '600 66px "Baloo 2", Arial, sans-serif';
    l.fillText(debajo, w / 2, k * h + 284, w - 140);
  });
  return Object.assign(new T.CanvasTexture(lienzo), { colorSpace: T.NoColorSpace, anisotropy: 8 });
}
/** El cartel de un negocio: en dos postes, de cara al que sube, o en el toldo de la fachada. */
function negocio(m, r, via, casas, [s, l, clase, renglon, w, h]) {
  const [x, , z] = via.junto(s, l);
  const { rumbo, y } = via.punto(s);
  const toldo = clase === 'toldo';
  // En la fachada de la casa de comidas, s y l son a lo ancho y a lo alto
  const pared = clase === 'pared' || toldo ? casas.lista.find((c) => c.tipo === 'comidas').fachada : null;
  const M = pared ? pared.clone().multiply(en(s, l, clase === 'pared' ? 0.06 : 0.02)) : en(x, toldo ? y : via.suelo(x, z), z, { gy: toldo ? rumbo - (Math.PI / 2) * -Math.sign(l) : rumbo + Math.PI + 0.15 * Math.sign(l) });
  const [bajo, alto, fuera, dentro] = pared ? [0, toldo ? h * 0.6 : h, toldo ? 1.1 : 0, 0] : [1.7, 1.7 + h, 0.06, 0.06];
  if (toldo) for (const k of [-1, 1]) m.meter(caja(0.05, 0.05, 1.1), '#d8d8d2', M.clone().multiply(en((k * w) / 2, bajo, 0.55)), LISO, 0.9);
  else if (!pared) {
    for (const k of [-1, 1]) m.meter(caja(0.1, alto + 0.4, 0.1), '#4a4f54', M.clone().multiply(en(k * w * 0.4, alto / 2 - 0.2, -0.02)), LISO, 0.85);
    m.meter(caja(w + 0.08, h + 0.08, 0.08), '#33383c', M.clone().multiply(en(0, bajo + h / 2, 0.01)), LISO, 0.85);
  }
  const normal = new T.Vector3(0, toldo ? 0.8 : 0, 0.6).normalize().transformDirection(M).toArray();
  const n = NEGOCIOS.length;
  r.tira([0, 1].map((v) => [0, 1].map((u) => ({ p: new T.Vector3((u - 0.5) * w, bajo + v * (alto - bajo), v ? dentro : fuera).applyMatrix4(M).toArray(), uv: [u, 1 - (renglon + 1 - v) / n], normal }))));
}

/** Lo pone todo. */
export function* orillas(escena, via, casas, mat, poner) {
  const { cosas } = via.ficha;
  const suelo = mat.crear('SUELO', { side: T.DoubleSide, defines: { CERCANO: 1, FOTO: 1 } });
  yield* autovia(via, mat, poner);
  yield* taludes(via, suelo, (filas, material) => { const m = new Malla().tira(filas); for (let k = 0; k < m.puntos; k += 1) m.c[k * 4 + 3] = 0; poner(m.pieza(material), 'suelo'); });
  for (const t of cosas.muro) { const m = new Malla(); muro(m, via, t); poner(m.pieza(mat.casa), 'casa'); }
  yield;
  for (const [a, b, l] of cosas.estacas) for (let s = a; s < b; s += 78) { const m = new Malla(); estacas(m, via, [s, Math.min(b, s + 78), l]); poner(m.pieza(mat.solido), 'detalle'); yield; }
  for (const q of cosas.quitamiedos) { const m = new Malla(); quitamiedos(m, via, q); poner(m.pieza(mat.solido), 'hito'); }
  for (const q of cosas.valla) { const m = new Malla(); valla(m, via, q); poner(m.pieza(mat.solido), 'detalle'); }
  const coches = new Malla();
  for (const [s, l, giro] of cosas.camiones) { const [x, , z] = via.junto(s, l); camion(coches, en(x, via.suelo(x, z) + 0.02, z, { gy: via.punto(s).rumbo + giro + Math.PI / 2 })); }
  for (const [s, l, giro, color, talla] of cosas.coches) { const [x, , z] = via.junto(s, l); coche(coches, en(x, via.suelo(x, z) + 0.02, z, { gy: via.punto(s).rumbo + giro + Math.PI / 2 }), color, talla); }
  poner(coches.pieza(mat.solido), 'casa');
  yield;
  const [carteles, rotulos] = [new Malla(), new Malla()];
  for (const n of cosas.negocios) negocio(carteles, rotulos, via, casas, n);
  poner(carteles.pieza(mat.solido), 'casa');
  poner(rotulos.pieza(mat.crear('CHAPA', { side: T.DoubleSide, defines: { LETRERO: 1 }, uniforms: { atlas: { value: letras() } } })), 'casa');
  yield;
  const verdes = new Malla();
  for (const [s, l, alto] of cosas.palmeras) { const [x, , z] = via.junto(s, l); palmera(verdes, x, via.suelo(x, z) - 0.1, z, alto); }
  for (const [s, l] of cosas.torres) { const [x, , z] = via.junto(s, l); torre(verdes, x, via.suelo(x, z) - 0.2, z, via.punto(s).rumbo + Math.PI / 2); }
  for (const [s, l] of cosas.marquesinas) { const [x, , z] = via.junto(s, l); marquesina(verdes, en(x, Math.max(via.suelo(x, z), via.punto(s).y - 0.1), z, { gy: via.punto(s).rumbo + (l > 0 ? Math.PI : 0) })); }
  poner(verdes.pieza(mat.solido), 'casa');
}
