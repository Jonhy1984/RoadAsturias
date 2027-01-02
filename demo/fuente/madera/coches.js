// Los coches: modelos de verdad, sin marca, de Comrade1280 (CC BY 4.0), aligerados en herramientas/madera/coches.py y coches.mjs.
import * as T from '../../../js/terceros/three.module.min.js';
import { suerte } from '../azar.js';
import { CRISTAL, Malla } from '../mallas.js';
import { crearCalzada, FUERA } from './autovia.js';

const TURISMOS = ['pequeno', 'compacto', 'berlina', 'familiar', 'monovolumen', 'todocamino'];
/** Lo que dice el material de cada clase de pieza: carrocería, cristal, faros y ruedas. */
const CLASE = [0, CRISTAL, 1, 2];
/** De más cerca que esto, con todo su detalle. */
const [CERCA, MEDIO] = [32, 75];
/** Más allá ya no se dibujan: son un puntito. */
const FIN = 330;

/** Una caja que dice estar más lejos: lo menudo se apaga a 130 metros, y cada detalle de un coche tiene su distancia. */
class CajaDeCerca extends T.Box3 { hasta = CERCA; distanceToPoint(p) { return super.distanceToPoint(p) + 130 - this.hasta; } }

/** Lee un modelo y lo mete en una malla, ya en su sitio y pintado. */
function meter(m, { coches, bruto }, nombre, detalle, M, pintura) {
  const [desde, puntos, indices] = coches[nombre][detalle];
  const d = new DataView(bruto, desde, puntos * 14 + indices * 2);
  const [p, n, color, giro, primero] = [new T.Vector3(), new T.Vector3(), new T.Color(pintura), new T.Matrix3().setFromMatrix4(M), m.puntos];
  for (let k = 0; k < puntos; k += 1) {
    const o = k * 14;
    p.set(d.getInt16(o, true), d.getInt16(o + 2, true), d.getInt16(o + 4, true)).divideScalar(1000);
    n.set(d.getInt8(o + 6), d.getInt8(o + 7), d.getInt8(o + 8)).normalize();
    const hueco = Math.min(1, 0.35 + p.y * 0.9);
    p.applyMatrix4(M);
    n.applyMatrix3(giro).normalize();
    m.punto(p.toArray(), n.toArray(), color, CLASE[d.getUint8(o + 9)], hueco, [d.getUint16(o + 10, true) / 65535, d.getUint16(o + 12, true) / 65535]);
  }
  for (let k = 0; k < indices; k += 1) m.i.push(primero + d.getUint16(puntos * 14 + k * 2, true));
}

let pintado = null;
function material(via, mat) {
  if (pintado?.via === via) return pintado.m;
  const dibujo = Object.assign(new T.TextureLoader().load(via.coches.dibujo), { flipY: false, anisotropy: 4, colorSpace: T.NoColorSpace });
  pintado = { via, m: mat.crear('COCHE', { side: T.DoubleSide, uniforms: { atlas: { value: dibujo } } }) };
  return pintado.m;
}

/** Apoyado en las cuatro ruedas, con la cuesta que haya. El morro, hacia el rumbo que se dice. */
function apoyado(via, x, z, rumbo) {
  const [s, c] = [Math.sin(rumbo), Math.cos(rumbo)];
  const alto = (a, b) => via.suelo(x + s * a - c * b, z + c * a + s * b);
  const [delante, detras, dcha, izda] = [alto(1.3, 0), alto(-1.3, 0), alto(0, 0.75), alto(0, -0.75)];
  const poco = (v, tope) => Math.max(-tope, Math.min(tope, v));
  const ex = new T.Vector3(s * 2.6, poco(delante - detras, 0.3), c * 2.6).normalize();
  const ez = new T.Vector3(-c * 1.5, poco(dcha - izda, 0.1), s * 1.5).normalize();
  const ey = ez.clone().cross(ex).normalize();
  ez.crossVectors(ex, ey);
  return new T.Matrix4().makeBasis(ex, ey, ez).setPosition(x, (delante + detras + dcha + izda) / 4 + 0.02, z);
}

/** Los aparcados que se ven en la foto. De lejos se dibujan ligeros; de cerca, enteros. */
export function* aparcados(via, mat, poner) {
  const { cosas } = via.ficha;
  const grupos = new Map();
  const apuntar = (s, l, giro, color, nombre) => { const g = `${Math.round(s / 11)},${Math.sign(l)}`; if (!grupos.has(g)) grupos.set(g, []); grupos.get(g).push([s, l, giro, color, nombre]); };
  for (const [s, l, giro] of cosas.camiones) apuntar(s, l, giro + Math.PI / 2, '#1d3f9c', 'camion');
  cosas.coches.forEach(([s, l, giro, color, talla = 1], k) => apuntar(s, l, giro, color, talla > 1.1 ? 'furgoneta' : TURISMOS[Math.floor(suerte(k, 5, 3) * TURISMOS.length)]));
  for (const grupo of grupos.values()) {
    const [lejos, medio, cerca] = [2, 1, 0].map((detalle) => {
      const m = new Malla();
      for (const [s, l, giro, color, nombre] of grupo) { const [x, , z] = via.junto(s, l); meter(m, via.coches, nombre, detalle, apoyado(via, x, z, via.punto(s).rumbo + giro + Math.PI / 2), color); }
      return m.pieza(material(via, mat));
    });
    for (const [p, hasta] of [[cerca, CERCA], [medio, MEDIO], [lejos, FIN]]) { p.userData.caja = Object.assign(new CajaDeCerca(p.userData.caja.min, p.userData.caja.max), { hasta }); poner(p, 'detalle'); }
    // La sombra en el suelo la dan aunque estén lejos: esta copia se hornea y no se pinta
    const sombra = Object.assign(new T.Mesh(lejos.geometry, lejos.material), { matrixAutoUpdate: false });
    Object.assign(sombra.userData, { caja: new T.Box3().copy(lejos.userData.caja) });
    Object.defineProperty(sombra, 'visible', { get: () => false, set() {} });
    poner(sombra, 'casa');
    // Cada uno, solo si no está ya el que tiene más detalle
    const tapado = (p, otro) => { let si = false; Object.defineProperty(p, 'visible', { get: () => si && !otro.toca, set(v) { si = v; } }); Object.defineProperty(p, 'toca', { get: () => si || Boolean(otro.toca) }); };
    Object.defineProperty(cerca, 'toca', { get: () => cerca.visible });
    tapado(medio, cerca);
    tapado(lejos, medio);
    yield;
  }
}

const COLORES = ['#e4e6e6', '#23262b', '#9aa0a5', '#8d1f1c', '#23406f', '#d8dadb', '#5b6167', '#e4e6e6'];
/** Los que van por la autovía: cada uno en su carril y por su derecha. */
export function* trafico(via, mat, poner) {
  const calzadas = via.calzadas.map((c, i) => crearCalzada(c, FUERA[i]));
  const todos = [];
  const [M, a, b] = [new T.Matrix4(), new T.Vector3(), new T.Vector3()];
  calzadas.forEach((c, i) => {
    // Por la derecha: hacia el norte se va por la calzada de levante
    const sentido = i === 1 || i === 2 ? 1 : -1;
    for (let k = 0; k < 4; k += 1) {
      const pesado = k === 1;
      const nombre = pesado ? (i % 2 ? 'furgoneta' : 'camion') : TURISMOS[(k * 2 + i) % TURISMOS.length];
      const m = new Malla();
      meter(m, via.coches, nombre, 2, new T.Matrix4(), COLORES[(k * 3 + i) % COLORES.length]);
      const pieza = m.pieza(material(via, mat));
      pieza.userData.caja = new T.Box3(new T.Vector3(-1e4, -1e4, -1e4), new T.Vector3(1e4, 1e4, 1e4));
      poner(pieza, 'trafico');
      todos.push({ pieza, propia: pieza.matrix.clone(), c, sentido, carril: k === 2 ? -2.5 : 1, ritmo: (pesado ? 24 : 30 + 2 * suerte(k, i, 9)) / 10, sale: (k + 0.7 * suerte(k, i, 4)) * (c.n / 4) });
    }
  });
  const { reloj } = mat.solido.uniforms;
  const mover = () => {
    for (const { pieza, propia, c, sentido, carril, ritmo, sale } of todos) {
      const hecho = (sale + reloj.value * ritmo) % c.n;
      const k = sentido > 0 ? hecho : c.n - hecho;
      a.set(...c.sitio(k, carril));
      b.set(...c.sitio(Math.min(c.n, k + 0.2), carril)).sub(a.set(...c.sitio(Math.max(0, Math.min(c.n, k + 0.2) - 0.4), carril))).multiplyScalar(sentido).normalize();
      a.set(...c.sitio(k, carril));
      M.makeBasis(b, new T.Vector3(0, 1, 0), new T.Vector3(-b.z, 0, b.x)).setPosition(a);
      pieza.matrix.multiplyMatrices(M, propia);
      pieza.matrixWorld.copy(pieza.matrix);
    }
  };
  mover();
  todos[0].pieza.parent.onBeforeRender = mover;
  yield;
}
