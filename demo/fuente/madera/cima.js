// La curva de la cima, como es: la casa blanca de marcos rosados, el callejón que baja, los espejos, la señal de 10 t, la columna roja del autobús, los paneles de curva y la conífera grande.
// Modelado a ojo mirando las fotos que pasó Jonathan (02-01-2027): aquí no hay ninguna foto.
import * as T from '../../../js/terceros/three.module.min.js';
import { en, lamina } from '../../../js/dibujo/piezas.js';
import { suerte } from '../azar.js';
import { caja, plano, TIPOS } from '../edificios.js';
import { HOJA, LADRILLO, LISO, Malla, PARED, PIEDRA, TRONCO } from '../mallas.js';

const CIMA = 10984; // metro de Gijón – La Pola
const ROSA = ['#c9919a', PARED];

TIPOS.cima = (o) => {
  const { m, d, base, a, l } = o;
  const alto = 5.8;
  o.cuerpo(alto, '#eeece6', PARED);
  const arriba = o.dosAguas(alto, { color: o.teja, pared: '#55524e', pende: 0.42, vuelo: 0.45, testero: 0.12 });
  // El costado del callejón, oscuro de tanta agua
  caja(m, base, 0, (alto - o.fondo) / 2, -l - 0.03, a * 2 + 0.04, alto + o.fondo, 0.08, '#55524e', PARED, 0.7);
  for (const [x, y] of [[-2.4, 1.6], [0.6, 1.6], [3, 1.6], [1.5, 4.2]]) plano(m, base, [[x - 0.35, y - 0.5, -l - 0.09], [x + 0.35, y - 0.5, -l - 0.09], [x + 0.35, y + 0.5, -l - 0.09], [x - 0.35, y + 0.5, -l - 0.09]], [0, 0, -1], '#a9a69c', LISO);
  const { M, ancha } = o.caras[o.frente];
  for (const s of [-1, 1]) caja(m, M, s * (ancha / 2 - 0.12), alto / 2, 0.03, 0.26, alto, 0.1, ...ROSA);
  caja(m, M, 0, alto - 0.12, 0.14, ancha + 0.3, 0.28, 0.34, ...ROSA);
  for (const u of [-3.7, 0, 3.7]) o.ventana(M, u, 4.25, 1.15, 1.35, 20 + u, { marco: '#f3f1ea', cerco: ROSA, modo: 'persiana' });
  o.puerta(M, -1.9, 1, 2.1, '#5a3b30', ROSA);
  o.ventana(M, 1.3, 1.55, 1.25, 1.3, 31, { marco: '#f3f1ea', cerco: ROSA });
  for (let k = -3; k <= 3; k += 1) caja(d, M, 1.3 + k * 0.18, 1.55, 0.16, 0.025, 1.35, 0.025, '#f4f4f0');
  o.ventana(M, 4.1, 1.55, 1, 1.2, 33, { marco: '#6b4436', cerco: ROSA });
  // Los desconchones
  for (let k = 0; k < 9; k += 1) { const u = -4.6 + 3.3 * suerte(k, 2, 5) + (k > 5 ? 4.6 : 0); caja(m, M, u, 2.75 + 0.7 * suerte(k, 3, 5), 0.015, 0.5 + 0.9 * suerte(k, 4, 5), 0.3 + 0.45 * suerte(k, 6, 5), 0.02, k % 3 ? '#b9ac93' : '#a79a84', PARED); }
  o.chimenea(a * 0.25, l * 0.35, arriba - 0.3, '#b98a5a', LADRILLO);
  o.antena(0.5, -l * 0.7, arriba - 0.6);
  return { rotulos: [], tendales: [] };
};

/** Las señales: 10 t, curva hacia un lado y hacia el otro. */
function placas() {
  return Object.assign(lamina(768, 256, (c) => {
    c.fillStyle = '#b9bcbc'; c.fillRect(0, 0, 768, 256);
    c.fillStyle = '#c0392f'; c.beginPath(); c.arc(128, 128, 126, 0, 7); c.fill();
    c.fillStyle = '#f2f1ea'; c.beginPath(); c.arc(128, 128, 94, 0, 7); c.fill();
    Object.assign(c, { fillStyle: '#17191b', textAlign: 'center', textBaseline: 'middle', font: '800 104px Arial, sans-serif' }); c.fillText('10', 112, 134);
    c.font = '800 56px Arial, sans-serif'; c.fillText('t', 186, 150);
    for (const k of [1, 2]) {
      c.fillStyle = '#1f5fb0'; c.fillRect(k * 256, 0, 256, 256);
      c.save(); c.translate(k * 256 + 128, 128); if (k === 2) c.scale(-1, 1);
      c.fillStyle = '#f2f5f7';
      for (const x of [-84, 20]) { c.beginPath(); for (const [i, j] of [[x, -128], [x + 52, -128], [x + 8, 0], [x + 52, 128], [x, 128], [x - 44, 0]]) c.lineTo(i, j); c.fill(); }
      c.restore();
    }
  }), { colorSpace: T.NoColorSpace, anisotropy: 8 });
}

export function* cima(via, mat, poner) {
  const cero = CIMA - (via.ficha.desde ?? 8700);
  if (cero + 60 > via.largo) return;
  const [m, d, chapas] = [new Malla(), new Malla(), new Malla()];
  /** Un sitio de la orilla: metros desde la cima y a la derecha. Mira hacia la carretera, girado lo que se diga. */
  const de = (q, l, giro = 0, alto = 0) => { const s = cero + q; const [x, , z] = via.junto(s, l); return en(x, via.suelo(x, z) + alto, z, { gy: via.punto(s).rumbo + Math.PI / 2 + giro }); };
  const tubo = (M, x, y, z, r, h, color, n = 8, clase = LISO) => m.meter(new T.CylinderGeometry(r, r, h, n), color, M.clone().multiply(en(x, y, z)), clase, 0.85);
  const placa = (M, k, w, h, redonda = false) => {
    const g = redonda ? new T.CircleGeometry(w / 2, 24) : new T.PlaneGeometry(w, h);
    const desde = chapas.puntos;
    chapas.meter(g, '#ffffff', M, LISO, 1);
    for (let i = 0; i < chapas.puntos - desde; i += 1) chapas.uv.push((k + 0.002 + g.attributes.uv.getX(i) * 0.996) / 3, g.attributes.uv.getY(i));
  };
  // El poste de hormigón, con sus huecos, y los cables
  const P = de(-8, 9.4, 0.5);
  for (const x of [-0.2, 0.2]) caja(m, P, x, 4.6, 0, 0.13, 9.8, 0.24, '#a9a69c', PARED);
  for (let y = 0.6; y < 9.6; y += 0.85) caja(m, P, 0, y, 0, 0.3, 0.22, 0.2, '#a09d93', PARED);
  for (const y of [5.3, 6.1]) caja(m, P, -0.42, y, 0, 0.32, 0.5, 0.3, '#33373a');
  const cable = (a, b, comba) => { let p = null; for (let k = 0; k <= 14; k += 1) { const t = k / 14; const q = a.clone().lerp(b, t); q.y -= comba * 4 * t * (1 - t); if (p) m.meter(new T.BoxGeometry(0.035, 0.035, p.distanceTo(q)), '#1d1f21', new T.Matrix4().lookAt(p, q, new T.Vector3(0, 1, 0)).setPosition(p.clone().add(q).multiplyScalar(0.5)), LISO, 1); p = q; } };
  const alto = new T.Vector3(0, 9.3, 0).applyMatrix4(P);
  for (const [q, l, y] of [[26, 15, 7], [26, 15, 6.5], [-62, 9, 8.2], [14, 34, 7]]) cable(alto, new T.Vector3(...de(q, l).elements.slice(12, 15)).setY(de(q, l).elements[13] + y), 1.1);
  for (const [q, l] of [[26, 15], [-62, 9]]) tubo(de(q, l), 0, 3.6, 0, 0.12, 8.4, '#7c6a52', 8, TRONCO);
  // Los dos espejos, uno encima de otro
  const E = de(-9.5, 7.6, 0.25);
  tubo(E, 0, 1.6, 0, 0.035, 3.3, '#8d9396');
  for (const [y, g] of [[3.25, 0.5], [2.35, -0.45]]) { const N = E.clone().multiply(en(0, y, 0.1, { gy: g })); m.meter(new T.CylinderGeometry(0.47, 0.47, 0.06, 24), '#3a3d3f', N.clone().multiply(en(0, 0, 0, { gx: Math.PI / 2 })), LISO, 1); m.meter(new T.SphereGeometry(0.9, 18, 6, 0, 6.2832, 0, 0.52), '#8fa9b8', N.clone().multiply(en(0, 0, -0.74, { gx: Math.PI / 2 })), LISO, 1); }
  // El armario verde, en su poste
  const A = de(-12, 7.9);
  tubo(A, 0, 0.8, 0, 0.05, 1.7, '#6f767a');
  caja(m, A, 0, 2, 0, 0.62, 1.05, 0.34, '#2c4038', LISO);
  caja(d, A, 0.02, 1.72, 0.18, 0.3, 0.2, 0.01, '#d9dad4');
  // Las 10 toneladas, para el que baja por el callejón, y el stop visto por detrás
  const D = de(-3.6, 7.3, 0.35);
  tubo(D, 0, 1.3, 0, 0.04, 2.7, '#9aa0a2');
  m.meter(new T.CylinderGeometry(0.47, 0.47, 0.03, 24), '#a8adaf', D.clone().multiply(en(0, 2.65, 0.045, { gx: Math.PI / 2 })), LISO, 1);
  placa(D.clone().multiply(en(0, 2.65, 0.07)), 0, 0.94, 0.94, true);
  const S = de(-0.6, 8.2, 0.9);
  tubo(S, 0, 1.3, 0, 0.045, 2.6, '#9aa0a2');
  m.meter(new T.CylinderGeometry(0.46, 0.46, 0.03, 8), '#6f7679', S.clone().multiply(en(0, 2.35, -0.05, { gx: Math.PI / 2, gz: 0 })), LISO, 1);
  // La malla verde de obra, floja, y las piedras de delante
  for (let q = -30; q < -3; q += 1.5) {
    const M = de(q, 8.4 + 0.25 * Math.sin(q * 1.7), 0.05 * Math.sin(q * 3));
    const h = 1.25 + 0.15 * Math.sin(q * 2.3);
    for (let y = 0.12; y < h; y += 0.16) caja(d, M, 0, y, 0, 1.58, 0.05, 0.02, y % 0.32 < 0.16 ? '#2f9a78' : '#3fb08c', LISO, 0.9);
    for (let x = -0.7; x <= 0.7; x += 0.2) caja(d, M, x, h / 2, 0, 0.03, h, 0.02, '#2f9a78', LISO, 0.9);
    caja(m, M, -0.75, 0.75, -0.03, 0.06, 1.6, 0.06, '#7a8083');
  }
  for (let k = 0; k < 17; k += 1) { const M = de(-15 + k * 0.95, 7.1 + 0.9 * suerte(k, 1, 3)); m.meter(new T.IcosahedronGeometry(0.2 + 0.28 * suerte(k, 2, 3), 1), ['#b9ac96', '#a58f74', '#d8d4ca', '#8f8470'][k % 4], M.multiply(en(0, 0.1, 0, { gx: k, gy: k * 2 })).multiply(new T.Matrix4().makeScale(1.3, 0.75, 1)), PIEDRA, 0.8); }
  // Los paneles de curva: uno a la derecha, antes, y dos pasada la curva, en el quitamiedos
  for (const [q, l, k, giro] of [[-27, 7.6, 2, 0.3], [30, 6.3, 1, -0.5], [42, 6.3, 1, -0.5]]) { const N = de(q, l, giro); for (const x of [-0.35, 0.35]) tubo(N, x, 0.7, -0.04, 0.035, 1.5, '#9aa0a2'); caja(m, N, 0, 1.5, -0.02, 1.3, 0.56, 0.03, '#8d9396'); placa(N.clone().multiply(en(0, 1.5, 0.01)), k, 1.26, 0.52); }
  // El contenedor
  const C = de(-31.5, 7.9, 0.12);
  caja(m, C, 0, 0.72, 0, 1.3, 0.95, 0.85, '#2f6b3c', LISO, 0.75);
  caja(m, C, 0, 1.26, 0, 1.4, 0.13, 0.95, '#3a7d49', LISO, 1);
  for (const x of [-0.5, 0.5]) for (const z of [-0.32, 0.32]) m.meter(new T.CylinderGeometry(0.1, 0.1, 0.07, 10), '#1c1e20', C.clone().multiply(en(x, 0.14, z, { gz: Math.PI / 2 })), LISO, 0.7);
  // El quitamiedos de pasada la curva
  const perfil = [[0, 0.44], [-0.07, 0.5], [0, 0.57], [0, 0.62], [-0.07, 0.69], [0, 0.75]];
  const filas = [];
  for (let q = 27; q <= 88; q += 2) filas.push(perfil.map(([e, h]) => ({ p: via.junto(cero + q, 5.9 + e, h - 0.05), color: '#a3aaae', clase: LISO, hueco: 1 })));
  m.tira(filas);
  for (let q = 27; q <= 88; q += 4) caja(m, en(...via.junto(cero + q, 6.02, 0), { gy: via.punto(cero + q).rumbo }), 0, 0.15, 0, 0.06, 1.1, 0.12, '#868d91');
  // El corral de la casa: murete de hormigón con malla blanca, la verja, el brezo de la esquina y, al lado, la tapia gris manchada
  const linea = (q0, q1, l, hacer) => { for (let q = q0; q < q1 - 0.01; q += 1) { const [a, b] = [de(q, l), de(Math.min(q1, q + 1), l)].map((M) => new T.Vector3().setFromMatrixPosition(M)); const largo = a.distanceTo(b); const M = en((a.x + b.x) / 2, Math.min(a.y, b.y), (a.z + b.z) / 2, { gy: Math.atan2(b.x - a.x, b.z - a.z) + Math.PI / 2 }); hacer(M, largo + 0.03, q); } };
  linea(5.5, 16.5, 7.1, (M, largo, q) => {
    if (q > 10.4 && q < 12.4) { for (let x = -largo / 2; x < largo / 2; x += 0.14) caja(d, M, x, 0.95, 0, 0.03, 1.5, 0.03, '#f2f3f0'); caja(m, M, 0, 1.65, 0, largo, 0.06, 0.05, '#f2f3f0'); return; }
    caja(m, M, 0, 0.15, 0, largo, 1.1, 0.2, '#a5a298', PARED, 0.75);
    for (let x = -largo / 2; x < largo / 2; x += 0.1) caja(d, M, x, 1.15, 0, 0.015, 0.9, 0.015, '#eef0ee');
    for (const y of [0.8, 1.15, 1.55]) caja(d, M, 0, y, 0, largo, 0.02, 0.02, '#eef0ee');
    if (q < 9) caja(m, M, 0, 1.15, -0.06, largo, 0.95, 0.05, '#2c5138', HOJA, 0.8);
  });
  linea(17, 26.5, 7.2, (M, largo, q) => { const h = q < 20.5 ? 2.15 : 1.45; caja(m, M, 0, h / 2 - 0.3, 0, largo, h + 0.6, 0.24, '#b5b2aa', PARED, 0.75); if (q > 20) caja(m, M, 0, 0.55, 0.13, largo, 0.75 + 0.3 * suerte(q, 3, 8), 0.02, '#77756e', PARED, 0.75); });
  // La conífera grande, de varios troncos
  const K = de(36, 12.5);
  for (const [x, z, h] of [[-1.6, 0, 10.5], [0.4, 0.8, 13.5], [2, -0.5, 11.5], [0.2, -1.8, 9.5]]) {
    m.meter(new T.CylinderGeometry(0.08, 0.28, h, 7), '#5d4a39', K.clone().multiply(en(x, h / 2 - 0.5, z)), TRONCO, 0.7);
    for (let y = 1.2; y < h; y += 0.42) for (let k = 0; k < 6; k += 1) {
      const t = y / h;
      const r = (3.4 * (1 - t) ** 0.75 + 0.25) * (0.8 + 0.4 * suerte(k, y * 7, x));
      const g = k * 1.047 + y * 2.1 + x;
      const N = K.clone().multiply(en(x, y, z, { gy: g }));
      const filas2 = [0, 0.4, 0.75, 1].map((u) => [-1, 0, 1].map((e) => ({ p: new T.Vector3(e * 0.42 * (1 - u * 0.75), u * r * 0.16 - (e ? 0.1 : 0), u * r).applyMatrix4(N).toArray(), color: u > 0.7 ? '#2f5a33' : '#1f4226', clase: HOJA, hueco: 0.4 + 0.55 * u })));
      m.tira(filas2);
    }
  }
  // El árbol medio seco con su hiedra
  const H = de(-17, 11.5);
  const ramas = (M, largo, grueso, nivel) => {
    m.meter(new T.CylinderGeometry(grueso * 0.6, grueso, largo, 5), '#8f8674', M.clone().multiply(en(0, largo / 2, 0)), TRONCO, 0.9);
    if (nivel < 4) for (let k = 0; k < 3; k += 1) ramas(M.clone().multiply(en(0, largo * 0.95, 0, { gy: k * 2.1 + nivel * 1.3 })).multiply(en(0, 0, 0, { gx: 0.34 + 0.24 * suerte(k, nivel, M.elements[12] * 3) })), largo * 0.68, grueso * 0.56, nivel + 1);
  };
  ramas(H, 2, 0.16, 0);
  for (let k = 0; k < 12; k += 1) m.meter(new T.IcosahedronGeometry(0.5, 1), k % 2 ? '#2f5527' : '#3d6a30', H.clone().multiply(en(0.5 * Math.sin(k * 2.4), 0.4 + k * 0.24, 0.5 * Math.cos(k * 2.4))), HOJA, 0.7);
  poner(m.pieza(mat.casa), 'casa');
  poner(d.pieza(mat.casa), 'detalle');
  poner(chapas.pieza(mat.crear('CHAPA', { side: T.DoubleSide, defines: { LETRERO: 1 }, uniforms: { atlas: { value: placas() } } })), 'hito');
  yield;
}
