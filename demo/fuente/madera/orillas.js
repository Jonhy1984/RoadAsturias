// Lo que hay al borde de la carretera y se ve en la foto aérea: muros, cierres, quitamiedos, coches aparcados, palmeras, la torre de la luz y la marquesina.
import * as T from '../../../js/terceros/three.module.min.js';
import { en } from '../../../js/dibujo/piezas.js';
import { HOJA, LISO, Malla, PIEDRA, ROTULO, TRONCO } from '../mallas.js';
import './negocios.js';
import { autovia, derechas } from './autovia.js';
import { aparcados, trafico } from './coches.js';
import { cima } from './cima.js';
import { farolaAlta, parada, semaforo, sitios } from './sitios.js';
import { taludes } from './via.js';

const caja = (x, y, z) => new T.BoxGeometry(x, y, z);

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

// Nombres inventados, que recuerden a los de verdad: [nombre, debajo, fondo, letra]
const NEGOCIOS = [['LOS PINARES', 'Parrilla · Alto de la Madera', '#17402a', '#e6dcc0'], ['CASA NARCISANDI', 'Casa de comidas', '#14452f', '#e6dcc0'], ['CALDEVIEYA MOTOR', 'Taller · Coches de rally', '#16305c', '#e8e8e4'], ['Casa Narcisandi', 'Restaurante', '#b8ab84', '#4a2a14', 'sin marco'],
  ['BAZAR ROCES', 'Hogar · Juguete · De todo', '#b3221f', '#fbe9b0', 'sin marco', 'bazar'], ['Balenoil', '24 horas', '#1d5fae', '#f4f6f4', 'sin marco', 'ballena'], ['BePé', 'Estación de servicio', '#16301f', '#e6d23f', 'sin marco', 'bepe'], ['CEPAS', '', '#a5685d', '#d8c9bd', 'sin marco', 'cepas'],
  ['FUNDACIÓN DEL METALERO', 'Centro de formación', '#2460a8', '#f4f6f4', 'sin marco', 'fundacion'], ['LA COOPERADORA', 'Piensos · Huerta · Jardín', '#2f6b47', '#f2f1e6', 0, 'coopera'], ['NORTEGÁS', 'Oficinas', '#f2f3ef', '#1c7d8c', 0, 'surgas'], ['NACES', 'Mensajería urgente', '#e36a1f', '#ffffff', 0, 'naces'], ['LEJÍAS LA CARACOLA', 'Fábrica', '#f0e04a', '#17387c', 0, 'caracola'],
  ['CAMPOS DE FÚTBOL', 'La Federación', '#1b4f93', '#ffffff', 0, 'fede'], ['EL TEXÓN DE ROCES', 'Sidrería · Parrilla', '#5c2a20', '#f0dfb6', 0, 'texon'], ['EL BUCANERO', 'del Estanco de Mareo', '#1e3a2c', '#f0dfb6', 0, 'pirata'], ['MESÓN DE MAREÍN', 'Comidas', '#9c8f78', '#7a5a48', 0, 'meson'], ['BAR BELLAVISTA', 'Mareo de Arriba', '#8d2f28', '#f6ecd2', 0, 'vista'],
  ['RESIDENCIA SAN ANTÓN', 'Personas mayores', '#f0eadb', '#7c3426', 0, 'santon'], ['CENTRO CANINO', 'Guardería y adiestramiento', '#f2f3ef', '#2c5a3c', 0, 'guau'], ['CASERÍA LA MADERINA', '', '#4d3323', '#ead9ae', 0, 'caseria']];
/** El renglón de un cartel: los de antes van por número; los demás, por su clave. */
const renglonDe = (r) => (typeof r === 'number' ? r : NEGOCIOS.findIndex((n) => n[5] === r));
function letras() {
  const [w, h] = [1024, 192];
  const lienzo = Object.assign(document.createElement('canvas'), { width: w, height: h * NEGOCIOS.length });
  const l = lienzo.getContext('2d');
  NEGOCIOS.forEach(([nombre, debajo, fondo, letra, lisa], k) => {
    Object.assign(l, { fillStyle: fondo, strokeStyle: letra, lineWidth: 5, textAlign: 'center', textBaseline: 'middle' });
    l.fillRect(0, k * h, w, h);
    if (!lisa) l.strokeRect(10, k * h + 10, w - 20, h - 20);
    l.fillStyle = letra;
    l.font = nombre === 'Casa Narcisandi' ? 'italic 800 76px Georgia, serif' : `800 ${debajo ? 76 : 104}px "Baloo 2", Arial, sans-serif`;
    l.fillText(nombre, w / 2, k * h + (debajo ? 78 : 100), w - 90);
    l.font = '600 42px "Baloo 2", Arial, sans-serif';
    l.fillText(debajo, w / 2, k * h + 146, w - 140);
  });
  return Object.assign(new T.CanvasTexture(lienzo), { colorSpace: T.NoColorSpace, anisotropy: 8 });
}
/** El cartel de un negocio: en dos postes, de cara al que sube, o en el toldo de la fachada. */
function negocio(m, r, via, casas, [s, l, clase, cual, w, h]) {
  const renglon = renglonDe(cual);
  const [x, , z] = via.junto(s, l);
  const { rumbo, y } = via.punto(s);
  const toldo = clase === 'toldo';
  // En la fachada de la casa de comidas, s y l son a lo ancho y a lo alto
  const deQuien = clase.startsWith('@') ? clase.slice(1) : clase === 'pared' || toldo ? 'comidas' : null;
  const pared = deQuien && casas.lista.find((c) => c.tipo === deQuien)?.fachada;
  if (deQuien && !pared) return;
  const M = pared ? pared.clone().multiply(en(s, l, toldo ? 0.02 : 0.24)) : en(x, toldo ? y : via.suelo(x, z), z, { gy: toldo ? rumbo - (Math.PI / 2) * -Math.sign(l) : rumbo + Math.PI + 0.15 * Math.sign(l) });
  const [bajo, alto, fuera, dentro] = pared ? [0, toldo ? h * 0.6 : h, toldo ? 1.1 : 0, 0] : clase === 'totem' ? [4.2 - 1, 4.2, 0.2, 0.2] : [1.7, 1.7 + h, 0.06, 0.06];
  if (toldo) for (const k of [-1, 1]) m.meter(caja(0.05, 0.05, 1.1), '#d8d8d2', M.clone().multiply(en((k * w) / 2, bajo, 0.55)), LISO, 0.9);
  else if (clase === 'totem') {
    // El poste de la gasolinera: la marca arriba y los precios debajo
    const claro = cual === 'cepas' ? '#8a5a50' : cual === 'bepe' ? '#1c2a22' : '#f2f3f2';
    m.meter(caja(w, 5, 0.32), claro, M.clone().multiply(en(0, 2.1, 0.02)), LISO, 0.9);
    if (cual !== 'cepas') for (let k = 0; k < 4; k += 1) { m.meter(caja(w * 0.5, 0.2, 0.02), cual === 'bepe' ? '#e6d23f' : '#1d5fae', M.clone().multiply(en(-w * 0.18, 2.75 - k * 0.42, 0.2)), LISO, 1); m.meter(caja(w * 0.28, 0.24, 0.02), '#f0b43a', M.clone().multiply(en(w * 0.27, 2.75 - k * 0.42, 0.2)), ROTULO, 1); }
  } else if (!pared) {
    for (const k of [-1, 1]) m.meter(caja(0.1, alto + 0.4, 0.1), '#4a4f54', M.clone().multiply(en(k * w * 0.4, alto / 2 - 0.2, -0.02)), LISO, 0.85);
    m.meter(caja(w + 0.08, h + 0.08, 0.08), '#33383c', M.clone().multiply(en(0, bajo + h / 2, 0.01)), LISO, 0.85);
  }
  const normal = new T.Vector3(0, toldo ? 0.8 : 0, 0.6).normalize().transformDirection(M).toArray();
  const n = NEGOCIOS.length;
  r.tira([0, 1].map((v) => [0, 1].map((u) => ({ p: new T.Vector3((u - 0.5) * w, bajo + v * (alto - bajo), v ? dentro : fuera).applyMatrix4(M).toArray(), uv: [u, 1 - (renglon + 1 - v) / n], normal, clase: ['cepas', 'meson'].includes(cual) ? 1 : 0 }))));
}

/** Lo pone todo. */
export function* orillas(escena, via, casas, mat, poner) {
  const { cosas } = via.ficha;
  const suelo = mat.crear('SUELO', { side: T.DoubleSide, defines: { CERCANO: 1, FOTO: 1 } });
  yield* autovia(via, mat, suelo, poner);
  yield* taludes(via, suelo, (filas, material) => { const m = new Malla().tira(filas); for (let k = 0; k < m.puntos; k += 1) m.c[k * 4 + 3] = 0; poner(m.pieza(material), 'suelo'); });
  for (const t of cosas.muro) { const m = new Malla(); muro(m, via, t); poner(m.pieza(mat.casa), 'casa'); }
  yield;
  for (const [a, b, l] of cosas.estacas) for (let s = a; s < b; s += 78) { const m = new Malla(); estacas(m, via, [s, Math.min(b, s + 78), l]); poner(m.pieza(mat.solido), 'detalle'); yield; }
  for (const q of cosas.quitamiedos) { const m = new Malla(); quitamiedos(m, via, q); poner(m.pieza(mat.solido), 'hito'); }
  for (const q of cosas.valla) { const m = new Malla(); valla(m, via, q); poner(m.pieza(mat.solido), 'detalle'); }
  yield* sitios(via, mat, poner);
  yield* cima(via, mat, poner);
  yield* aparcados(via, mat, poner);
  yield* trafico(via, mat, poner);
  const [carteles, rotulos] = [new Malla(), new Malla()];
  for (const n of cosas.negocios) negocio(carteles, rotulos, via, casas, n);
  poner(carteles.pieza(mat.solido), 'casa');
  poner(rotulos.pieza(mat.crear('CHAPA', { side: T.DoubleSide, defines: { LETRERO: 1 }, uniforms: { atlas: { value: letras() } } })), 'casa');
  yield;
  const verdes = new Malla();
  for (const [s, l, alto] of cosas.palmeras) { const [x, , z] = via.junto(s, l); palmera(verdes, x, via.suelo(x, z) - 0.1, z, alto); }
  for (const [s, l] of cosas.torres) { const [x, , z] = via.junto(s, l); torre(verdes, x, via.suelo(x, z) - 0.2, z, via.punto(s).rumbo + Math.PI / 2); }
  for (const [s, l] of cosas.marquesinas) { const [x, , z] = via.junto(s, l); marquesina(verdes, en(x, Math.max(via.suelo(x, z), via.punto(s).y - 0.1), z, { gy: via.punto(s).rumbo + (l > 0 ? Math.PI : 0) })); }
  const de = (s, l, giro) => { const [x, , z] = via.junto(s, l); return en(x, Math.max(via.suelo(x, z), via.punto(s).y - 0.25), z, { gy: via.punto(s).rumbo + giro }); };
  if (verdes.puntos) poner(verdes.pieza(mat.solido), 'casa');
  const luces = new Map();
  const enSuTramo = (s) => { const k = Math.floor(s / 240); if (!luces.has(k)) luces.set(k, new Malla()); return luces.get(k); };
  for (const [s, l] of cosas.paradas ?? []) parada(enSuTramo(s), de(s, l, 0.12));
  for (const [s, l] of cosas.semaforos ?? []) semaforo(enSuTramo(s), de(s, l, l > 0 ? Math.PI : 0)); // cada uno, de cara al que le toca
  escena.faroles ??= [];
  for (const [a, b, cada, l] of cosas.farolas ?? []) for (let s = a; s < b; s += cada) {
    const M = de(s, l, l > 0 ? Math.PI / 2 : -Math.PI / 2);
    if (casas.tocan(M.elements[12], M.elements[14], 1)) continue;
    farolaAlta(enSuTramo(s), M);
    escena.faroles.push([...via.junto(s, l - Math.sign(l) * 1.75), 8.3]);
  }
  for (const m of luces.values()) poner(m.pieza(mat.casa), 'hito');
  // Los pasos de cebra
  if (cosas.pasos?.length) {
    const blanco = mat.crear('SOLIDO', { side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
    for (const s of cosas.pasos) {
      const m = new Malla();
      for (let l = -3.1; l <= 3.2; l += 1) m.tira([0, 1.9, 3.8].map((q) => [l - 0.25, l + 0.25].map((e) => ({ p: via.junto(s + q, e, 0.012), normal: [0, 1, 0], color: '#e9e8e0', clase: LISO }))));
      poner(m.pieza(blanco), 'raya');
    }
  }
}
