// Los monumentos de otros sitios, en madera pintada y a tamaño de juguete grande. Diseño propio, contado de memoria: se tienen que reconocer, no medir.
// Cada uno es una función con descansos que recibe el barniz y devuelve { cosas: [lo que se ve], mover(dt, ciclista) }.
import * as T from '../../terceros/three.module.min.js';
import { ensamblar, tono, unaVez } from '../../dibujo/juguete.js';
import { en, lamina } from '../../dibujo/piezas.js';
import { mezclar, torneado } from '../../dibujo/torno.js';
import { gente } from '../adornos-piezas.js';
import { COLOR as C, HONDO, almenas, arco, aro, bloque, cipres, cono, deLado, enCuatro, huevo, malla, mover as llevar, muro, palmera, piramide, silueta, tejado, vara, veces, ventana } from './formas.js';

const quieto = () => {};
const montar = (forma, barniz) => { const m = new T.Mesh(forma, barniz); m.castShadow = true; m.receiveShadow = true; return m; };
/** Un dibujo colgado, de cara a +z. */
const cuadro = (ancho, alto, puntos, dibujar) => new T.Mesh(new T.PlaneGeometry(ancho, alto), new T.MeshLambertMaterial({ map: lamina(Math.round(ancho * puntos), Math.round(alto * puntos), dibujar) }));

// ---------- Los molinos, y quien va a por ellos ----------

const torreMolino = unaVez(() => ensamblar([
  cono(0, -HONDO, 0, 3.7, 2.7, 9 + HONDO, (p) => (p.y < 0.9 ? C.azul : C.blanco), 26), cono(0, 9, 0, 3.15, 0.15, 3, C.roble, 26), huevo(0, 12, 0, 0.25, 0.25, 0.25, C.roble, {}, 8),
  ventana(0, 0.1, 3.72, 1.3, 2.6, C.azul, false, { gx: -0.09 }), ...veces(6, (i) => llevar([ventana(0, 7.6, 2.95, 0.5, 0.8, C.noche, true)], en(0, 0, 0, { gy: 0.5 + i * 1.05 }))),
  vara([0, 9.6, 1.5], [0, 9.6, 4.2], 0.28, C.roble), vara([0, 9.4, -2.6], [0, 0.4, -7.5], 0.16, C.roble),
]));
const aspas = unaVez(() => ensamblar([
  huevo(0, 0, 0, 0.45, 0.45, 0.35, C.roble, {}, 12),
  ...veces(4, (i) => llevar([
    bloque(0, 0, 0, 0.2, 7.2, 0.14, C.roble), bloque(0.62, 1.3, -0.02, 1.15, 5.8, 0.05, C.crema), ...veces(9, (k) => [bloque(0.6, 1.3 + k * 0.72, 0.03, 1.35, 0.09, 0.08, C.madera)]), ...[0.3, 0.75, 1.2].map((x) => bloque(x, 1.3, 0.04, 0.07, 5.8, 0.07, C.madera)),
  ], en(0, 0, 0, { gz: (i * Math.PI) / 2 }))),
]));
/** Un hidalgo flaco, con su lanza, que ha cambiado el caballo por una bici. Mira a +z. */
const hidalgo = unaVez(() => ensamblar([
  ...deLado((z) => [aro(0, 0.35, z * 0.52, 0.33, 0.035, C.negro, { gy: Math.PI / 2 }), ...veces(4, (i) => { const a = i * 0.785; return [vara([0, 0.35 + Math.sin(a) * 0.32, z * 0.52 + Math.cos(a) * 0.32], [0, 0.35 - Math.sin(a) * 0.32, z * 0.52 - Math.cos(a) * 0.32], 0.008, C.gris, 0.008, 4)]; })]),
  ...[[[0, 0.35, -0.52], [0, 0.3, 0]], [[0, 0.3, 0], [0, 0.86, -0.2]], [[0, 0.35, -0.52], [0, 0.8, -0.18]], [[0, 0.8, -0.18], [0, 0.84, 0.36]], [[0, 0.3, 0], [0, 0.76, 0.38]], [[0, 0.95, 0.34], [0, 0.35, 0.52]]].map(([a, b]) => vara(a, b, 0.03, C.rojo)),
  bloque(0, 0.86, -0.24, 0.1, 0.05, 0.26, C.negro), vara([-0.22, 0.97, 0.36], [0.22, 0.97, 0.36], 0.02, C.negro),
  // Piernas, coraza, cabeza con perilla y la bacía por casco
  ...deLado((k) => [vara([k * 0.08, 0.93, -0.2], [k * 0.1, 0.62, 0.14], 0.05, C.gris), vara([k * 0.1, 0.62, 0.14], [k * 0.09, k > 0 ? 0.18 : 0.38, -0.02], 0.04, C.gris), huevo(k * 0.09, k > 0 ? 0.16 : 0.36, 0.05, 0.045, 0.035, 0.1, C.negro, {}, 8)]),
  vara([0, 0.9, -0.22], [0, 1.45, -0.04], 0.12, C.gris, 0.15, 12), huevo(0, 1.7, 0.02, 0.085, 0.13, 0.095, C.piel), cono(0, 1.5, 0.09, 0.005, 0.045, 0.13, C.blanco, 8, { gx: 0.3 }), deLado((k) => [vara([0, 1.66, 0.12], [k * 0.12, 1.69, 0.1], 0.012, C.blanco, 0.004, 5)]).flat(),
  cono(0, 1.77, 0.01, 0.2, 0.16, 0.03, C.oro, 18), huevo(0, 1.8, 0.01, 0.12, 0.09, 0.12, C.oro),
  vara([-0.15, 1.38, -0.05], [-0.3, 1.1, 0.12], 0.04, C.gris), vara([-0.3, 1.1, 0.12], [-0.25, 1.12, 0.36], 0.035, C.piel), vara([0.15, 1.38, -0.05], [0.26, 1.15, 0.1], 0.04, C.gris), vara([0.26, 1.15, 0.1], [0.2, 0.99, 0.35], 0.035, C.piel),
  vara([-0.25, 1.05, -0.9], [-0.25, 1.35, 2.4], 0.025, C.madera, 0.018), cono(-0.25, 1.3, 2.45, 0.05, 0.002, 0.24, C.gris, 8, { gx: Math.PI / 2 - 0.09 }), huevo(0.34, 1.12, 0.14, 0.03, 0.26, 0.26, C.oro),
]));
function* molinos(barniz) {
  const [torre, aspa] = [torreMolino(), aspas()];
  yield;
  const cosas = [];
  const girando = [];
  for (const [x, z, giro] of [[-19, -1, 0.25], [1, -4, -0.1], [20, 0, -0.3]]) {
    const molino = new T.Group();
    const a = montar(aspa, barniz);
    a.position.set(0, 9.6, 4.3);
    a.rotation.z = x;
    molino.add(montar(torre, barniz), a);
    molino.position.set(x, 0, z);
    molino.rotation.y = giro;
    cosas.push(molino);
    girando.push([a, 0.55 + 0.06 * Math.abs(x % 3)]);
  }
  const don = montar(hidalgo(), barniz);
  don.scale.setScalar(2.1);
  don.position.set(-8.5, 0, 5);
  don.rotation.y = 2.1;
  cosas.push(don);
  return { cosas, mover: (dt) => { for (const [a, v] of girando) a.rotation.z -= v * dt; } };
}

// ---------- La vaca de la valla ----------

const VACA = [[-6.3, 6.6], [-6.9, 6], [-6.8, 5.1], [-6, 4.8], [-5.3, 5.3], [-4.7, 5.2], [-4.4, 4.2], [-3.9, 3.3], [-3.85, 1.6], [-3.8, 0.2], [-2.8, 0.2], [-2.75, 1.6], [-2.6, 2.9], [-1, 2.7], [1.5, 2.6], [2.2, 2.1], [2.6, 1.6], [3.1, 1.6], [3.4, 2.4], [3.85, 2.8], [4, 1.5], [4, 0.2], [5, 0.2], [5.05, 1.8], [5.1, 3.4], [5.5, 5], [5.75, 6.5], [6.2, 6], [6.3, 4.4], [6.2, 2.6], [6.5, 1.9], [6.8, 2.8], [6.9, 5], [6.8, 6.7], [6, 7.5], [4.8, 7.6], [1, 7.4], [-2, 7.6], [-3.6, 7.9], [-4.6, 8.3], [-5.3, 8.6], [-6, 8.3], [-6.4, 7.5]];
const vallaDeVaca = unaVez(() => {
  // El borde, redondeado; las orejas y los cuernos, aparte
  const borde = new T.SplineCurve([...VACA, VACA[0]].map(([x, y]) => new T.Vector2(x, y))).getPoints(VACA.length * 3).slice(0, -1).map(({ x, y }) => [x, y]);
  const cuerno = (x, k) => silueta([[-0.28, 0], [0.28, 0], [0.42, 0.7], [0.2, 1.5], [0.05, 0.8]].map(([a, y]) => [a * k, y]), 0.3, C.crema, en(x, 9.7, 0, { gz: -0.3 * k }));
  return ensamblar([
    silueta(borde, 0.35, C.negro, en(0, 1.4, 0)), cuerno(-4.95, 1), cuerno(-5.75, -1),
    huevo(-4.1, 9.2, 0, 0.75, 0.3, 0.17, C.negro, { gz: -0.35 }), vara([-4.9, 6.5, 0.3], [-3.9, 5.6, 0.3], 0.2, C.rojo), cono(-4.5, 4.5, 0.35, 0.62, 0.34, 1.1, C.oro, 14), huevo(-4.5, 4.45, 0.35, 0.18, 0.18, 0.18, C.roble, {}, 8), huevo(-5.75, 9.05, 0.2, 0.2, 0.2, 0.06, C.blanco, {}, 10),
    ...[-3.3, 0, 4.5].flatMap((x) => [vara([x, -HONDO, -0.6], [x, 8, -0.4], 0.16, C.roble), vara([x, -HONDO, -5.6], [x, 7, -0.6], 0.14, C.roble)]), vara([-3.3, 4.6, -0.6], [4.5, 4.6, -0.6], 0.11, C.roble), vara([-3.3, 2, -4.2], [4.5, 2, -4.2], 0.11, C.roble),
  ]);
});
function* vaca(barniz) { return { cosas: [montar(vallaDeVaca(), barniz)], mover: quieto }; }

// ---------- El reloj de Londres, con la hora de aquí ----------

const relojDeLondres = unaVez(() => {
  const ORO = C.oro;
  return ensamblar([
    muro(0, 0, 8.4, 1.4, 8.4, C.piedra), muro(0, 0, 7, 23, 7, C.arena), bloque(0, 23, 0, 8.2, 8.4, 8.2, C.arena), bloque(0, 22.6, 0, 8.6, 0.6, 8.6, ORO), bloque(0, 31.2, 0, 8.8, 0.6, 8.8, ORO),
    ...enCuatro(() => [
      ...[-3.2, 3.2].map((x) => bloque(x, 1.4, 3.5, 0.7, 21.3, 0.5, C.crema)), ...[-1.9, -0.65, 0.65, 1.9].flatMap((x) => [3, 9.4, 15.8].map((y) => ventana(x, y, 3.53, 0.7, 5.2, C.roble))), ...[8.6, 15, 21.4].map((y) => bloque(0, y, 3.5, 7, 0.35, 0.3, C.crema)),
      ...veces(7, (i) => [ventana(-3 + i, 31.9, 3.72, 0.62, 2, C.noche)]), bloque(0, 31.8, 3.5, 7.4, 2.4, 0.4, C.arena), ...[-3.9, 3.9].map((x) => piramide(x, 31.8, 3.9, 0.9, 3.4, ORO)),
    ]),
    piramide(0, 34.2, 0, 7.8, 5.4, C.cristal), bloque(0, 38, 0, 2.6, 1.6, 2.6, ORO), piramide(0, 39.6, 0, 2.8, 5, C.cristal), vara([0, 44, 0], [0, 46, 0], 0.09, ORO), huevo(0, 45, 0, 0.3, 0.3, 0.3, ORO, {}, 8),
  ]);
});
const cabina = unaVez(() => ensamblar([
  muro(0, 0, 1.15, 0.14, 1.15, C.gris), bloque(0, 0.14, 0, 1, 2.3, 1, C.rojo), bloque(0, 2.44, 0, 1.1, 0.12, 1.1, C.rojo), huevo(0, 2.56, 0, 0.5, 0.18, 0.5, C.rojo),
  ...enCuatro(() => [ventana(0, 0.5, 0.505, 0.74, 1.58, C.cristal, true), ...[-0.12, 0.12].map((x) => bloque(x, 0.5, 0.505, 0.035, 1.58, 0.02, C.rojo)), ...veces(5, (i) => [bloque(0, 0.76 + i * 0.26, 0.505, 0.74, 0.03, 0.02, C.rojo)]), bloque(0, 2.17, 0.505, 0.72, 0.18, 0.02, C.blanco)]),
]));
const agujas = unaVez(() => [2.1, 3].map((largo, i) => ensamblar([bloque(0, -0.5, 0, i ? 0.24 : 0.36, largo + 0.5, 0.08, C.negro), huevo(0, 0, 0.05, 0.25, 0.25, 0.08, C.oro, {}, 10)])));
function* londres(barniz) {
  const torre = montar(relojDeLondres(), barniz);
  yield;
  const esfera = lamina(256, 256, (l, w) => {
    const c = w / 2;
    const disco = (r, color) => { l.fillStyle = color; l.beginPath(); l.arc(c, c, r, 0, 7); l.fill(); };
    disco(c, '#e8b53a'); disco(c * 0.92, '#24232a'); disco(c * 0.88, '#fffaf0');
    Object.assign(l, { fillStyle: '#24232a', textAlign: 'center', textBaseline: 'middle', font: '800 27px Georgia, serif' });
    ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((n, i) => {
      l.save(); l.translate(c, c); l.rotate((i * Math.PI) / 6); l.fillText(n, 0, -c * 0.72); l.restore();
    });
  });
  const papel = new T.MeshLambertMaterial({ map: esfera });
  const forma = new T.CircleGeometry(3.4, 36);
  const manos = [];
  for (let i = 0; i < 4; i += 1) {
    const cara = new T.Group();
    cara.rotation.y = (i * Math.PI) / 2;
    const disco = new T.Mesh(forma, papel);
    disco.position.set(0, 27.2, 4.13);
    const [hora, minuto] = agujas().map((a) => montar(a, barniz));
    hora.position.set(0, 27.2, 4.2);
    minuto.position.set(0, 27.2, 4.3);
    cara.add(disco, hora, minuto);
    torre.add(cara);
    manos.push([hora, minuto]);
  }
  const roja = montar(cabina(), barniz);
  roja.position.set(7, 0, 3);
  roja.rotation.y = -0.3;
  roja.scale.setScalar(1.25);
  let falta = 0;
  const mover = (dt) => {
    falta -= dt;
    if (falta > 0) return;
    falta = 5;
    const ahora = new Date();
    const m = ahora.getMinutes() + ahora.getSeconds() / 60;
    for (const [hora, minuto] of manos) { hora.rotation.z = -((ahora.getHours() % 12) + m / 60) * (Math.PI / 6); minuto.rotation.z = -m * (Math.PI / 30); }
  };
  mover(0);
  return { cosas: [torre, roja], mover };
}
function* telefono(barniz) { const m = montar(cabina(), barniz); m.scale.setScalar(1.35); return { cosas: [m], mover: quieto }; }

// ---------- El museo ----------

const museoDelPrau = unaVez(() => {
  const [LADRILLO, PIEDRA] = [C.ladrillo, C.crema];
  return ensamblar([
    muro(0, -6, 54, 0.8, 16, PIEDRA), bloque(0, 0.8, -7, 44, 7.6, 10, LADRILLO), bloque(0, 8.4, -7, 45, 0.7, 11, PIEDRA), bloque(0, 9.1, -8, 43, 2.6, 7, LADRILLO), bloque(0, 11.7, -8, 44, 0.45, 8, C.piedra),
    // Los dos pabellones de las puntas
    ...deLado((k) => [bloque(k * 23, 0.8, -6, 9, 10.4, 14, LADRILLO), bloque(k * 23, 11.2, -6, 9.8, 0.8, 14.8, PIEDRA), piramide(k * 23, 12, -6, 9.4, 2.6, C.teja), ...[-2.6, 0, 2.6].flatMap((d) => [ventana(k * 23 + d, 1.6, 1.03, 1.3, 3.2, C.noche), ventana(k * 23 + d, 6.6, 1.03, 1.3, 2.4, C.noche, true)])]),
    // La galería: abajo nichos en arco y arriba columnas
    ...deLado((k) => veces(5, (i) => { const x = k * (6.4 + i * 2.7); return [ventana(x, 1.2, -1.97, 1.5, 3.6, C.noche), cono(x + k * 1.35, 9.1, -4.1, 0.24, 0.2, 2.6, PIEDRA, 8), ventana(x, 5.9, -1.97, 1.3, 1.6, C.noche, true)]; })),
    // El pórtico
    bloque(0, 0.8, -2.5, 13, 0.5, 6, PIEDRA), ...veces(6, (i) => { const x = -5.5 + i * 2.2; return [cono(x, 1.3, -0.4, 0.62, 0.5, 7.2, PIEDRA, 14), bloque(x, 8.5, -0.4, 1.35, 0.35, 1.35, PIEDRA)]; }), bloque(0, 8.85, -2.3, 13.4, 1.6, 5.4, PIEDRA), bloque(0, 10.45, -2.6, 13.4, 2.3, 5, LADRILLO), bloque(0, 12.75, -2.6, 14, 0.5, 5.8, PIEDRA),
    ...[4, 3, 2].map((n) => bloque(0, n * 0.27 - 0.54, 1.2 - n * 0.3 + 1, 12 - n * 0.2, 0.27, 5 - n, PIEDRA)), ventana(0, 1.3, -1.9, 2.4, 5, C.roble),
  ]);
});
/** Una señora de corte, con su vestido ancho, que resulta que es una vaca. */
const menina = unaVez(() => {
  const [SEDA, PELO, MORRO] = [tono('#3d7f8f'), tono('#a9592a'), tono('#f3dcc0')];
  return ensamblar([
    [torneado(0, 1.5, (v) => { const f = Math.sin(Math.PI * mezclar(0.32, 0.93, v)) ** 0.7; return [1.35 * f, 0.72 * f]; }, { vueltas: 30, anillos: 14 }), (p) => (Math.abs(p.y - 0.35) < 0.07 || Math.abs(p.y - 0.75) < 0.05 ? C.oro : SEDA)],
    [torneado(1.35, 2.15, (v) => 0.36 * Math.sin(Math.PI * mezclar(0.35, 0.85, v)) ** 0.8, { vueltas: 18, anillos: 8 }), SEDA], huevo(0, 1.95, 0.1, 0.42, 0.1, 0.34, C.blanco), huevo(0, 1.85, 0.36, 0.09, 0.09, 0.05, C.rojo),
    ...deLado((k) => [vara([k * 0.34, 1.9, 0], [k * 0.72, 1.45, 0.15], 0.15, SEDA, 0.12), huevo(k * 0.76, 1.36, 0.18, 0.12, 0.1, 0.12, C.blanco), vara([k * 0.76, 1.36, 0.18], [k * 0.95, 1.2, 0.25], 0.06, PELO, 0.05), huevo(k * 0.42, 2.72, 0.02, 0.2, 0.09, 0.05, PELO, { gz: k * -0.25 }), vara([k * 0.16, 2.8, 0], [k * 0.34, 3.05, 0.03], 0.05, C.crema, 0.02), huevo(k * 0.12, 2.62, 0.27, 0.06, 0.07, 0.04, C.blanco), huevo(k * 0.12, 2.61, 0.3, 0.03, 0.04, 0.03, C.negro), huevo(k * 0.55, 2.35, 0, 0.16, 0.24, 0.14, tono('#6f3518')), huevo(k * 0.07, 2.32, 0.52, 0.03, 0.025, 0.02, C.negro, {}, 8)]),
    huevo(0, 2.55, 0.05, 0.27, 0.3, 0.28, PELO), huevo(0, 2.36, 0.32, 0.19, 0.15, 0.22, MORRO), huevo(0, 2.83, 0, 0.42, 0.1, 0.2, tono('#6f3518')), huevo(0.4, 2.7, 0.1, 0.12, 0.09, 0.09, C.rojo),
  ]);
});
function* prau(barniz) {
  const edificio = montar(museoDelPrau(), barniz);
  yield;
  const señora = montar(menina(), barniz);
  señora.scale.setScalar(1.7);
  señora.position.set(-13, 0.3, 6.5);
  señora.rotation.y = 0.25;
  const marco = malla([bloque(0, 0, 0, 7.4, 5, 0.3, C.oro), ...deLado((k) => [vara([k * 2.6, 2.5, -0.2], [k * 3, -4.5, -1.6], 0.12, C.roble), vara([k * 2.6, -4, 0], [k * 2.6, 0.1, 0], 0.12, C.roble)])], barniz);
  // Un retrato muy serio de una vaca que no es para tanto
  const tela = cuadro(6.4, 4, 80, (l, w, h) => {
    const cielo = l.createLinearGradient(0, 0, 0, h);
    cielo.addColorStop(0, '#4a3a2a'); cielo.addColorStop(0.62, '#a5793f'); cielo.addColorStop(0.63, '#3f5a2c'); cielo.addColorStop(1, '#26361c');
    l.fillStyle = cielo;
    l.fillRect(0, 0, w, h);
    const mancha = (x, y, a, b, c) => { l.fillStyle = c; l.beginPath(); l.ellipse(x * w, y * h, a * w, b * h, 0, 0, 7); l.fill(); };
    for (const x of [0.36, 0.43, 0.62, 0.69]) { l.fillStyle = '#6f3518'; l.fillRect(x * w, 0.6 * h, 0.035 * w, 0.26 * h); }
    mancha(0.53, 0.52, 0.21, 0.18, '#a9592a'); mancha(0.31, 0.4, 0.08, 0.13, '#a9592a'); mancha(0.27, 0.5, 0.06, 0.07, '#f3dcc0');
    for (const x of [0.28, 0.34]) { mancha(x, 0.37, 0.014, 0.025, '#fffaf0'); mancha(x, 0.375, 0.007, 0.014, '#24232a'); }
    mancha(0.31, 0.585, 0.09, 0.05, '#fffaf0');
    l.strokeStyle = '#f2dfb8'; l.lineWidth = 7; l.beginPath(); l.moveTo(0.25 * w, 0.3 * h); l.quadraticCurveTo(0.21 * w, 0.22 * h, 0.24 * w, 0.14 * h); l.moveTo(0.37 * w, 0.3 * h); l.quadraticCurveTo(0.41 * w, 0.22 * h, 0.38 * w, 0.14 * h); l.stroke();
  });
  tela.position.set(0, 2.5, 0.17);
  marco.add(tela);
  marco.position.set(12.5, 1.1, 7);
  marco.rotation.y = -0.2;
  yield;
  // La cola para entrar
  const cola = gente(Array.from({ length: 9 }, (_, i) => [-1.2 - (i % 2) * 0.3 - i * 0.1, 0, 5.4 + i * 0.95 - (i > 5 ? 0.4 : 0), Math.PI + 0.1 * (i % 3)]), barniz);
  return { cosas: [edificio, señora, marco, ...cola.mallas], mover: quieto };
}

// ---------- La torre de Sevilla ----------

const giraldaDeMadera = unaVez(() => {
  const L = tono('#d98a5c');
  return ensamblar([
    muro(0, -1, 9, 1.4, 9, C.piedra), bloque(0, 1.4, -1, 8, 20, 8, L), bloque(0, 21.4, -1, 8.6, 0.6, 8.6, C.crema), bloque(0, 22, -1, 7.4, 5, 7.4, L), bloque(0, 27, -1, 8, 0.7, 8, C.crema),
    ...enCuatro(() => [
      ...[3, 9, 15].flatMap((y) => [ventana(0, y, 4.03, 1.5, 4, C.crema), ventana(0, y + 0.3, 4.05, 1, 3.2, C.noche)]), ...deLado((k) => [bloque(k * 2.4, 7.4, 4, 2, 12.6, 0.16, C.crema), ...veces(18, (i) => [bloque(k * 2.4 + ((i % 3) - 1) * 0.6, 7.9 + Math.floor(i / 3) * 2.05 + (i % 3 === 1 ? 1 : 0), 4.05, 0.42, 0.75, 0.14, L, { gz: 0.785 })])]),
      ...[-2.3, 0, 2.3].flatMap((x) => [ventana(x, 22.4, 3.73, 1.7, 4.2, C.crema), ventana(x, 22.4, 3.75, 1.3, 3.8, C.noche), huevo(x, 24.4, 3.72, 0.4, 0.45, 0.4, C.oro, {}, 10)]), ...[-3.7, 3.7].map((x) => cono(x, 27.7, 3.7, 0.35, 0.05, 1.5, C.crema, 8)),
    ], 0, -1),
    bloque(0, 27.7, -1, 5, 3.4, 5, L), bloque(0, 31.1, -1, 5.5, 0.5, 5.5, C.crema), cono(0, 31.6, -1, 1.9, 1.8, 2.8, L, 16), cono(0, 34.4, -1, 2.1, 2.1, 0.4, C.crema, 16), huevo(0, 34.8, -1, 1.6, 1.7, 1.6, C.oro), ...enCuatro(() => [ventana(-1.1, 28.2, 2.53, 1, 2.2, C.noche), ventana(1.1, 28.2, 2.53, 1, 2.2, C.noche)], 0, -1),
    // Naranjos en su alcorque
    ...[[-8, 4], [8.6, 3], [-9.5, -3]].flatMap(([x, z]) => [muro(x, z, 1.7, 0.5, 1.7, C.ladrillo), vara([x, 0, z], [x, 2.4, z], 0.16, C.roble), huevo(x, 3.3, z, 1.35, 1.25, 1.35, C.hoja), ...veces(11, (i) => [huevo(x + Math.sin(i * 2.4) * 1.25 * Math.cos(i * 0.5 - 0.6), 3.3 + Math.sin(i * 0.5 - 0.6) * -1.1, z + Math.cos(i * 2.4) * 1.25 * Math.cos(i * 0.5 - 0.6), 0.17, 0.17, 0.17, tono('#f28c1e'), {}, 7)])]),
  ]);
});
/** La veleta de arriba, que en vez de escudo lleva un plato de fabada. */
const veleta = unaVez(() => ensamblar([vara([0, 0, 0], [0, 1.2, 0], 0.08, C.oro), cono(0, 1.1, 0, 0.55, 0.22, 1.5, C.oro, 12), huevo(0, 2.95, 0, 0.24, 0.28, 0.24, C.oro), vara([0, 2.4, 0], [0.9, 2.7, 0], 0.1, C.oro), vara([0, 2.4, 0], [-0.7, 1.9, 0], 0.1, C.oro), huevo(1.05, 2.75, 0, 0.12, 0.62, 0.62, C.blanco), huevo(1.13, 2.75, 0, 0.08, 0.45, 0.45, tono('#d9793a')), vara([-0.7, 1.4, 0], [-0.7, 3.6, 0], 0.05, C.oro)]));
function* giralda(barniz) {
  const cosas = [montar(giraldaDeMadera(), barniz)];
  yield;
  const v = montar(veleta(), barniz);
  v.position.set(0, 36.4, -1);
  let reloj = 0;
  return { cosas: [...cosas, v], mover: (dt) => { reloj += dt; v.rotation.y = 0.7 * Math.sin(reloj * 0.31) + 0.25 * Math.sin(reloj * 1.3); } };
}

// ---------- El círculo de piedras que iba para hórreo ----------

const horruPrehistoricu = unaVez(() => {
  const PIEDRAS = ['#a9a59b', '#b7b2a5', '#9b978c'].map(tono);
  const liquen = (i) => (p) => (Math.sin(p.x * 3 + i) * Math.sin(p.z * 3.7) > 0.55 && p.y > 3 ? tono('#a8ad6a') : PIEDRAS[i % 3]);
  const partes = [];
  for (let i = 0; i < 9; i += 1) {
    const [a, b] = [i, i + 0.62].map((k) => (k / 9) * Math.PI * 2);
    if (i === 6) { partes.push(huevo(Math.sin(a) * 10.5, 0.6, Math.cos(a) * 10.5, 0.8, 0.7, 2.9, liquen(i), { gy: a + 1 }, 10)); continue; }
    for (const [k, t] of [a, b].entries()) partes.push(muro(Math.sin(t) * 10, Math.cos(t) * 10, 1.9, 5.6 + ((i * 7 + k * 3) % 4) * 0.08, 1.15, liquen(i + k), { gy: t, gz: 0.03 * ((i % 3) - 1) }));
    const m = (a + b) / 2;
    if (i !== 4) partes.push(bloque(Math.sin(m) * 9.7, 5.75, Math.cos(m) * 9.7, 6.1, 1.05, 1.4, liquen(i + 1), { gy: m, gz: 0.02 }));
  }
  // En medio, los cuatro pegoyos con su muela y medio hórreo ya subido
  for (const x of [-2, 2]) for (const z of [-2, 2]) partes.push(cono(x, -HONDO, z, 0.62, 0.36, 3 + HONDO, C.gris, 4, { gy: Math.PI / 4 }), cono(x, 3, z, 0.95, 0.95, 0.24, C.piedra, 14));
  partes.push(...[-2, 2].flatMap((z) => [bloque(0, 3.24, z, 5.4, 0.45, 0.45, C.roble)]), bloque(0, 3.69, 0, 5.4, 0.2, 5.4, C.madera), ...veces(9, (i) => [bloque(-2.2 + i * 0.55, 3.89, 2.2, 0.5, i > 6 ? 1.1 : 2.3, 0.14, i % 2 ? C.madera : C.roble)]), ...veces(6, (i) => [bloque(-2.2, 3.89, 1.6 - i * 0.55, 0.14, 2.3 - i * 0.28, 0.5, i % 2 ? C.roble : C.madera)]));
  partes.push(vara([3.6, -1, 4.2], [2.6, 4.2, 2.9], 0.06, C.madera), vara([4.2, -1, 3.8], [3.1, 4.2, 2.5], 0.06, C.madera), ...veces(6, (i) => { const t = 0.25 + i * 0.12; return [vara([mezclar(3.6, 2.6, t), mezclar(-1, 4.2, t), mezclar(4.2, 2.9, t)], [mezclar(4.2, 3.1, t), mezclar(-1, 4.2, t), mezclar(3.8, 2.5, t)], 0.04, C.madera, 0.04, 6)]; }));
  return ensamblar(partes);
});
function* piedras(barniz) {
  const cosas = [montar(horruPrehistoricu(), barniz)];
  yield;
  return { cosas: [...cosas, ...gente([[3.9, 0, 5.4, -2.6], [5.2, 0, 4.4, -2.2], [-4.5, 0, 6.5, 0.4]], barniz).mallas], mover: quieto };
}

// ---------- Los cabezones de la isla ----------

const cabezon = unaVez(() => {
  const [R, S] = [tono('#8f8a80'), tono('#5f5b54')];
  return ensamblar([
    [torneado(-1, 6, (v) => { const [ancho, fondo] = v < 0.42 ? [1.35 - v * 0.5, 0.95] : [mezclar(1.12, 0.95, (v - 0.42) / 0.58), 1.0]; const cierra = Math.sqrt(Math.max(0, 1 - Math.max(0, (v - 0.9) / 0.1) ** 2)); return [ancho * cierra, fondo * cierra]; }, { vueltas: 18, anillos: 20 }), R],
    bloque(0, 4.75, 0.85, 1.85, 0.42, 0.65, R, { gx: 0.15 }), bloque(0, 3.2, 1.05, 0.5, 1.7, 0.6, R, { gx: -0.16 }), huevo(0, 3.2, 1.4, 0.42, 0.24, 0.26, R, {}, 10), bloque(0, 2.35, 0.95, 1.05, 0.16, 0.35, R), bloque(0, 2.1, 0.93, 0.95, 0.14, 0.32, R), bloque(0, 2.27, 1.02, 0.95, 0.09, 0.2, S), huevo(0, 1.55, 0.75, 0.75, 0.42, 0.55, R, {}, 12),
    ...deLado((k) => [huevo(k * 0.5, 4.45, 1.0, 0.3, 0.24, 0.1, S, {}, 10), bloque(k * 1.05, 2.9, 0, 0.26, 2, 0.5, R)]),
  ]);
});
/** Montera picona, casco de ciclista y boina: lo que llevan puesto. La cabeza acaba a 6 metros. */
const tocados = unaVez(() => [
  ensamblar([cono(0, 5.35, 0, 1.12, 1.0, 0.75, C.negro, 18), silueta([[-1.05, 0], [1.05, 0], [0.2, 1.9], [-0.35, 1.3]], 0.9, C.negro, en(0, 6.05, 0))]),
  ensamblar([huevo(0, 5.65, -0.05, 1.18, 0.75, 1.3, C.rojo, {}, 18), ...[-0.55, 0, 0.55].map((x) => huevo(x, 6.05, 0, 0.12, 0.38, 1.05, C.negro, {}, 10)), ...deLado((k) => [vara([k * 1.12, 5.5, 0.3], [k * 0.75, 1.5, 0.75], 0.06, C.negro)])]),
  ensamblar([huevo(0, 5.85, 0, 1.6, 0.36, 1.45, C.negro, { gz: 0.12 }, 18), vara([0, 6.1, 0], [0.05, 6.5, 0], 0.06, C.negro)]),
]);
function* cabezones(barniz) {
  const [cabeza, puestos] = [cabezon(), tocados()];
  yield;
  const cosas = [malla([muro(0, 0, 27, 0.7, 4.6, C.piedra), muro(0, 0, 25.5, 1.1, 3.6, C.gris)], barniz)];
  [[-10.4, 1.02, 0.12], [-5.2, 1.18, 0], [0, 0.92, -0.1], [5.1, 1.25, 0.05], [10.2, 0.85, -0.2]].forEach(([x, tam, giro], i) => {
    const m = montar(cabeza, barniz);
    m.position.set(x, 1.2, 0);
    m.scale.setScalar(tam);
    m.rotation.set(0, giro, (i % 3 - 1) * 0.03);
    const cual = [null, 0, 1, null, 2][i];
    if (cual !== null) m.add(montar(puestos[cual], barniz));
    cosas.push(m);
  });
  return { cosas, mover: quieto };
}

// ---------- Las pirámides ----------

const egipto = unaVez(() => {
  const escalonada = (x, z, lado, pisos, alto) => veces(pisos, (i) => { const l = lado * (1 - i / (pisos + 0.4)); return [bloque(x, i ? i * alto : -HONDO, z, l, i ? alto : alto + HONDO, l, i % 2 ? C.arena : tono('#dcbf80'))]; });
  return ensamblar([
    ...escalonada(12, -4, 26, 15, 1.35), ...escalonada(-14, -8, 17, 11, 1.2), piramide(12, 20.2, -4, 2.4, 2.2, C.oro), ventana(12, 0.2, 9.03, 2.4, 3.6, C.noche),
    // La esfinge, con su montera
    ...llevar([
      muro(0, 0, 4.4, 0.6, 12, C.piedra), huevo(0, 2.3, -1.2, 1.9, 1.7, 4.4, C.arena, {}, 20), ...deLado((k) => [huevo(k * 1.35, 1.1, 4, 0.55, 0.5, 2.3, C.arena), huevo(k * 1.5, 1.5, -3.8, 0.8, 1.1, 1.7, C.arena)]), vara([0, 2.4, 2.2], [0, 4.6, 2.8], 1.3, C.arena, 0.95, 14),
      ...veces(9, (i) => [[torneado(3.1 + i * 0.32, 3.42 + i * 0.32, () => [mezclar(1.75, 1.2, i / 8), 1.05], { vueltas: 16, anillos: 2 }), i % 2 ? C.azul : C.oro, en(0, 0, 2.4)]]), huevo(0, 4.95, 2.95, 1.02, 1.2, 0.95, C.piel, {}, 18),
      ...deLado((k) => [huevo(k * 0.38, 5.15, 3.8, 0.2, 0.13, 0.08, C.blanco, {}, 10), huevo(k * 0.38, 5.14, 3.86, 0.1, 0.1, 0.06, C.negro, {}, 8)]), huevo(0, 4.85, 3.92, 0.13, 0.2, 0.12, C.piel, {}, 8), vara([-0.3, 4.42, 3.78], [0.35, 4.5, 3.78], 0.05, C.rojo), vara([0, 3.95, 3.5], [0, 3.2, 3.9], 0.13, C.negro),
      cono(0, 5.75, 2.8, 1.12, 1.0, 0.6, C.negro, 18), silueta([[-1, 0], [1, 0], [0.25, 1.7], [-0.3, 1.1]], 0.9, C.negro, en(0, 6.3, 2.8)),
    ], en(-9, 0, 7.5, { gy: 0.35 })),
    ...palmera(-21, 5, 6.5), ...palmera(-23, 8.5, 5, -0.9), ...palmera(1.5, 11.5, 5.6, 0.7),
  ]);
});
function* piramides(barniz) { yield; return { cosas: [montar(egipto(), barniz)], mover: quieto }; }

// ---------- La señora de la isla, escanciando ----------

const llibertad = unaVez(() => {
  const [V, S] = [C.cobre, tono('#5a9c86')];
  const pliegue = (p) => (Math.sin(Math.atan2(p.x, p.z) * 11 + p.y * 0.4) > 0.45 ? S : V);
  const [mano, vaso] = [[-3.3, 24.2, 1.2], [3.1, 13.2, 2.6]];
  return ensamblar([
    muro(0, 0, 10.5, 1.2, 10.5, C.piedra), bloque(0, 1.2, 0, 8, 1.2, 8, C.crema), cono(0, 2.4, 0, 4.4, 3.5, 5.2, C.crema, 4, { gy: Math.PI / 4 }), bloque(0, 7.6, 0, 6, 0.6, 6, C.piedra), ...enCuatro(() => [ventana(0, 3.2, 2.85, 1.5, 3, C.roble, false, { gx: -0.12 })]),
    [torneado(8.2, 18.6, (v) => { const r = mezclar(2.25, 1.35, v ** 0.8) * (v > 0.9 ? Math.sqrt(1 - ((v - 0.9) / 0.1) ** 2 * 0.75) : 1); return [r, r * 0.8]; }, { vueltas: 40, anillos: 26 }), pliegue], vara([-1.2, 17.8, 0.6], [1.4, 11.5, 1.7], 0.32, S), vara([0, 18.2, 0], [0, 19.5, 0.05], 0.55, V, 0.5, 12),
    huevo(0, 20.5, 0.1, 0.95, 1.2, 0.98, V, {}, 20), huevo(0, 20.7, -0.25, 1.08, 1.15, 0.95, S, {}, 16), huevo(0, 20.35, 1.06, 0.14, 0.3, 0.16, V, {}, 8), ...deLado((k) => [huevo(k * 0.36, 20.7, 0.94, 0.16, 0.1, 0.07, C.blanco, {}, 8), huevo(k * 0.36, 20.68, 1.0, 0.07, 0.08, 0.04, C.negro, {}, 8)]), vara([-0.28, 19.9, 0.98], [0.3, 19.98, 0.98], 0.05, S),
    cono(0, 21.1, 0, 1.12, 1.18, 0.45, V, 20), ...veces(7, (i) => { const a = -1.2 + i * 0.4; return [vara([Math.sin(a) * 1.1, 21.5, 0.2], [Math.sin(a) * 2.5, 21.4 + Math.cos(a) * 1.9, 0.35], 0.16, V, 0.02, 6)]; }),
    // Botella arriba y vaso abajo, como manda
    vara([-1.25, 17.6, 0], [-2.6, 20.6, 0.5], 0.62, V, 0.45, 12), vara([-2.6, 20.6, 0.5], mano, 0.4, V, 0.3, 12), huevo(...mano, 0.42, 0.42, 0.42, V, {}, 10), vara([1.25, 17.4, 0], [2.7, 15, 0.9], 0.62, V, 0.42, 12), vara([2.7, 15, 0.9], [3.1, 13.6, 2.4], 0.36, V, 0.28, 12), huevo(3.1, 13.6, 2.5, 0.36, 0.36, 0.36, V, {}, 10),
    vara([-4.5, 24.8, 1.4], [-2.4, 24.5, 1.6], 0.42, tono('#2f6b3a'), 0.4, 14), vara([-2.4, 24.5, 1.6], [-1.3, 24.2, 1.7], 0.36, tono('#2f6b3a'), 0.15, 14), cono(vaso[0], 13.3, 3.1, 0.42, 0.62, 1.1, tono('#bfe0dc'), 16), cono(vaso[0], 13.36, 3.1, 0.38, 0.45, 0.3, C.oro, 14),
    // El chorro
    ...veces(8, (i) => { const f = (t) => [mezclar(-1.3, vaso[0], 1 - (1 - t) ** 1.7), mezclar(24.1, 13.6, t ** 1.6), mezclar(1.75, 3.1, t)]; return [vara(f(i / 8), f((i + 1) / 8), 0.075, C.amarillo, 0.075, 6)]; }),
  ]);
});
function* sidrera(barniz) { yield; return { cosas: [montar(llibertad(), barniz)], mover: quieto }; }

// ---------- La puerta de Madrid ----------

const puertaDeAlcala = unaVez(() => {
  const [G, B] = [tono('#d9d2c3'), C.blanco];
  const partes = [];
  // Cinco huecos: tres arcos y, en las puntas, dos puertas rectas
  for (const [x, ancho] of [[-6.6, 6], [0, 7.2], [6.6, 6]]) partes.push(arco(x, 5.6, -2, ancho, 5.2, 1.95, 5, G));
  for (const x of [-9.2, -4.1, 4.1, 9.2]) partes.push(muro(x, -2, x ** 2 > 40 ? 2.1 : 3.1, 5.6, 5, G));
  for (const k of [-1, 1]) partes.push(bloque(k * 13.2, 5, -2, 6.8, 5.8, 5, G), muro(k * 15.3, -2, 2.6, 5, 5, G), muro(k * 11.1, -2, 2, 5, 5, G), tejado(k * 13.1, 6, 0.6, 3.6, 1, 0.4, B));
  for (const x of [-15.6, -10.6, -9.6, -4.7, -3.4, 3.4, 4.7, 9.6, 10.6, 15.6]) partes.push(cono(x, 0, 0.85, 0.44, 0.38, 9.3, B, 12), bloque(x, 9.3, 0.8, 1.15, 0.7, 1, B), muro(x, 0.85, 1.2, 0.9, 1.2, B));
  partes.push(bloque(0, 10.6, -1.8, 33.6, 1.1, 6, B), bloque(0, 11.7, -2, 10.4, 3, 4.4, G), tejado(0, 14.7, -2, 11, 1.7, 5, B), bloque(0, 12.3, 0.22, 7.6, 1.6, 0.1, B));
  for (const x of [-15.5, -10.4, -7, 7, 10.4, 15.5]) partes.push(bloque(x, 11.7, 0, 0.9, 0.5, 0.9, B), huevo(x, 12.8, 0, 0.42, 0.65, 0.38, B, {}, 10), huevo(x, 13.65, 0, 0.27, 0.3, 0.27, B, {}, 10));
  // El timbre, bien grande, y macetas
  partes.push(bloque(4.1, 1.9, 0.52, 0.9, 1.4, 0.12, C.roble), huevo(4.1, 2.6, 0.62, 0.26, 0.26, 0.14, C.rojo, {}, 12), ...deLado((k) => [cono(k * 2.9, 0, 3.2, 0.55, 0.8, 1.1, C.teja, 14), huevo(k * 2.9, 1.7, 3.2, 0.85, 0.8, 0.85, C.hoja), ...veces(6, (i) => [huevo(k * 2.9 + Math.sin(i * 1.05) * 0.75, 1.9 + (i % 2) * 0.35, 3.2 + Math.cos(i * 1.05) * 0.75, 0.14, 0.14, 0.14, C.rojo, {}, 7)])]));
  return ensamblar(partes);
});
function* puerta(barniz) {
  const m = montar(puertaDeAlcala(), barniz);
  yield;
  const felpudo = cuadro(5, 2.4, 80, (l, w, h) => {
    l.fillStyle = '#7a5230'; l.fillRect(0, 0, w, h);
    l.strokeStyle = '#3a2616'; l.lineWidth = 14; l.strokeRect(14, 14, w - 28, h - 28);
    Object.assign(l, { fillStyle: '#24180f', textAlign: 'center', textBaseline: 'middle', font: '900 50px "Trebuchet MS", sans-serif' });
    l.fillText('LIMPIA LES', w / 2, h * 0.35); l.fillText('CALES', w / 2, h * 0.66);
  });
  felpudo.rotation.x = -Math.PI / 2 + 0.16;
  felpudo.position.set(0, 0.42, 3.4);
  return { cosas: [m, malla([muro(0, 3.4, 5.3, 0.1, 2.7, C.piedra)], barniz), felpudo], mover: quieto };
}

// ---------- La Alhambra ----------

const palacioRojo = unaVez(() => {
  const [R, T2, B] = [tono('#cf7f55'), tono('#b9683f'), C.crema];
  const torre = (x, z, lado, alto) => [muro(x, z, lado, alto, lado, R), ...enCuatro(() => [...almenas(alto, lado / 2, lado, T2), ventana(-lado * 0.22, alto * 0.62, lado / 2 + 0.03, 0.9, 2, C.noche), ventana(lado * 0.22, alto * 0.62, lado / 2 + 0.03, 0.9, 2, C.noche)], x, z)];
  const lienzo = (x, z, ancho, alto) => [muro(x, z, ancho, alto, 2, R), ...llevar(almenas(alto, 1, ancho, T2), en(x, 0, z))];
  const columnas = veces(9, (i) => [cono(-8 + i * 2, 0.5, -1.5, 0.16, 0.14, 3, C.blanco, 8), bloque(-8 + i * 2, 3.5, -1.5, 0.5, 0.35, 0.5, C.blanco)]);
  return ensamblar([
    ...torre(0, -11, 11, 18), ...torre(-20, -8, 7, 12), ...torre(18, -9, 7.5, 14), ...lienzo(-11, -10, 13, 8), ...lienzo(10, -10, 11, 8.5), piramide(0, 18, -11, 8, 2.8, C.teja),
    // La galería de arcos, con su tejado y el estanque delante
    ...columnas, ...veces(8, (i) => [arco(-7 + i * 2, 3.8, -1.5, 2, 1.7, 0.86, 0.5, B, {}, 8)]), bloque(0, 5.5, -1.5, 16.6, 0.8, 0.7, B), ...veces(24, (i) => [bloque(-7.9 + i * 0.69, 5.7, -1.1, 0.3, 0.3, 0.1, i % 2 ? C.azul : C.teja, { gz: 0.785 })]),
    [new T.BoxGeometry(17.4, 0.3, 4.6), C.teja, en(0, 6.9, -3.2, { gx: 0.22 })], muro(0, -3, 17, 0.5, 5, C.piedra), bloque(0, 0.5, -5.3, 16.4, 6, 0.6, B), ...[-5, 0, 5].map((x) => ventana(x, 0.6, -4.97, 1.6, 4, C.roble)),
    muro(0, 5.4, 9, 0.35, 11, C.piedra), bloque(0, 0.36, 5.4, 7.6, 0.04, 9.6, C.azul), ...deLado((k) => [muro(k * 5.6, 5.4, 1.3, 1.1, 10.4, C.hoja)]),
    // La fuente, con ocho leones que no asustan a nadie
    ...llevar([
      cono(0, -HONDO, 0, 2.9, 2.9, 0.2 + HONDO, C.piedra, 20), cono(0, 1.35, 0, 1.2, 1.6, 0.5, C.blanco, 20), cono(0, 1.8, 0, 1.4, 1.4, 0.07, C.azul, 20), vara([0, 1.8, 0], [0, 3, 0], 0.05, C.blanco, 0.12),
      ...veces(8, (i) => llevar([huevo(0, 0.75, 1.5, 0.3, 0.33, 0.62, C.blanco, {}, 10), huevo(0, 1.12, 2.0, 0.34, 0.34, 0.24, C.crema, {}, 10), huevo(0, 1.1, 2.17, 0.2, 0.2, 0.2, C.blanco, {}, 8), ...deLado((k) => [vara([k * 0.17, 0.1, 1.9], [k * 0.17, 0.7, 1.8], 0.09, C.blanco, 0.09, 6), huevo(k * 0.08, 1.17, 2.35, 0.03, 0.035, 0.02, C.negro, {}, 6)])], en(0, 0, 0, { gy: i * 0.785 }))),
    ], en(-14.5, 0, 7)),
    ...[[-8.5, 11], [8.5, 11], [12, 4], [15, 9], [-21, 3], [20, 1]].flatMap(([x, z], i) => cipres(x, z, 7 + (i % 3) * 1.4)),
  ]);
});
function* alhambra(barniz) { yield; const m = montar(palacioRojo(), barniz); yield; return { cosas: [m], mover: quieto }; }

// ---------- El templo de Barcelona, en obras ----------

const templo = unaVez(() => {
  const [P, O] = [tono('#d8bd8e'), tono('#b9986a')];
  const TAPAS = [C.rojo, C.amarillo, C.verde, C.azul];
  const aguja = (x, z, radio, alto, i) => [
    [torneado(-HONDO, alto, (v) => radio * Math.max(0.16, 1 - Math.max(0, (v * (alto + HONDO) - HONDO) / alto) ** 2.1 * 0.86), { vueltas: 14, anillos: 26 }), (p) => (Math.floor(p.y / 0.9) % 2 && p.y > alto * 0.35 ? O : P), en(x, 0, z)],
    // Las troneras, en espiral
    ...veces(26, (k) => { const v = 0.4 + (k / 26) * 0.52; const a = k * 0.94; const r = radio * (1 - v ** 2.1 * 0.86) + 0.03; return [bloque(x + Math.sin(a) * r, v * alto, z + Math.cos(a) * r, 0.26, 0.95, 0.14, C.noche, { gy: a })]; }),
    cono(x, alto, z, 0.34, 0.2, 0.9, C.crema, 10), huevo(x, alto + 1.2, z, 0.62, 0.62, 0.3, TAPAS[i % 4], {}, 10), bloque(x, alto + 0.75, z, 0.26, 1.7, 0.4, C.blanco), bloque(x, alto + 1.45, z, 1.3, 0.26, 0.4, C.blanco),
  ];
  const portal = (x, ancho, alto) => [
    silueta([[-ancho / 2, -HONDO], [ancho / 2, -HONDO], [ancho / 2, alto * 0.5], [0, alto], [-ancho / 2, alto * 0.5]], 2.6, P, en(x, 0, 6.6)), ...veces(5, (i) => [huevo(x + (((i * 7) % 5) - 2) * ancho * 0.13, alto * (0.55 + 0.07 * i), 8, 0.35, 0.4, 0.25, O, {}, 7)]),
    silueta([[-ancho * 0.3, -1], [ancho * 0.3, -1], [ancho * 0.3, alto * 0.3], [0, alto * 0.56], [-ancho * 0.3, alto * 0.3]], 0.1, C.noche, en(x, 0, 7.92)), vara([x, 0, 7.95], [x, alto * 0.42, 7.95], 0.16, P), aro(x, alto * 0.7, 7.93, ancho * 0.1, 0.12, C.azul, {}, 16),
  ];
  return ensamblar([
    muro(0, -3, 20, 14, 17, P), tejado(0, 14, -3, 20.6, 5, 17, O), ...enCuatro((i) => (i % 2 ? veces(4, (k) => [ventana(-5.4 + k * 3.6, 4, 10.03, 1.6, 7, [C.rojo, C.amarillo, C.azul, C.verde][k])]) : []), 0, -3),
    ...aguja(-8.2, 4, 2, 24, 0), ...aguja(-3, 4.6, 2.2, 29, 1), ...aguja(3, 4.6, 2.2, 29, 2), ...aguja(8.2, 4, 2, 24, 3), ...aguja(-5, -8, 2, 25, 2), ...aguja(5, -8, 2, 25, 1),
    ...portal(-6.2, 5.6, 10), ...portal(0, 7.4, 14.5), ...portal(6.2, 5.6, 10),
    // La del medio, la más alta, con andamio y sin acabar
    cono(0, 10, -3, 3.4, 1.7, 23, P, 12), ...veces(5, (i) => [aro(0, 16 + i * 3.4, -3, 3 - i * 0.27, 0.18, O, { gx: Math.PI / 2 }, 14)]), ...veces(8, (i) => { const a = i * 0.785 + 0.4; return [vara([Math.sin(a) * 2.9, 24, -3 + Math.cos(a) * 2.9], [Math.sin(a) * 2.9, 36, -3 + Math.cos(a) * 2.9], 0.08, C.madera, 0.08, 5)]; }), ...[26, 29.5, 33].map((y) => cono(0, y, -3, 3.2, 3.2, 0.14, C.madera, 8)),
    // La obra: montones, ladrillos y la valla
    cono(-13, -0.6, 4, 2.2, 0.2, 1.9, C.arena, 14), ...veces(12, (i) => [bloque(13 + (i % 3) * 0.95, Math.floor(i / 6) * 0.5, 4.2 + (Math.floor(i / 3) % 2) * 0.6, 0.88, 0.46, 0.52, C.ladrillo)]), ...veces(9, (i) => [muro(-16 + i * 4, 11.3, 0.16, 1.2, 0.16, C.madera), i < 8 ? bloque(-14 + i * 4, 0.75, 11.3, 3.9, 0.34, 0.1, i % 2 ? C.blanco : C.rojo) : muro(16, 11.3, 0.16, 1.2, 0.16, C.madera)]),
  ]);
});
const gruaDeObra = unaVez(() => {
  const A = C.amarillo;
  const torre = [...[-0.7, 0.7].flatMap((x) => [-0.7, 0.7].map((z) => bloque(x, -HONDO, z, 0.2, 41 + HONDO, 0.2, A))), ...veces(20, (i) => enCuatro(() => [vara([-0.7, i * 2.05, 0.7], [0.7, (i + 1) * 2.05, 0.7], 0.06, A, 0.06, 4)])), muro(0, 0, 3.4, 0.7, 3.4, C.gris)];
  const brazo = [bloque(0, 0, 0, 1.7, 1.9, 1.7, C.blanco), ventana(0, 0.7, 0.87, 1.2, 0.9, C.cristal, true), bloque(0, 1.9, 9.6, 0.2, 0.2, 20, A), ...deLado((k) => [bloque(k * 0.55, 0.9, 9.6, 0.18, 0.18, 20, A)]), ...veces(13, (i) => [vara([-0.55, 1, i * 1.5 + 0.8], [0, 2, i * 1.5 + 1.55], 0.05, A, 0.05, 4), vara([0.55, 1, i * 1.5 + 0.8], [0, 2, i * 1.5 + 1.55], 0.05, A, 0.05, 4)]), bloque(0, 1, -4, 1.1, 0.3, 7, A), bloque(0, -0.8, -6.3, 1.3, 2, 1.8, C.gris), vara([0, 1.9, 0], [0, 5.4, 0], 0.16, A), vara([0, 5.4, 0], [0, 2, 14], 0.04, C.negro, 0.04, 4), vara([0, 5.4, 0], [0, 1.2, -7], 0.04, C.negro, 0.04, 4),
    // Del gancho cuelga una cesta gigante de manzanas
    vara([0, 1, 13], [0, -6.6, 13], 0.04, C.negro, 0.04, 4), cono(0, -9, 13, 0.9, 1.4, 1.5, C.madera, 14), ...veces(10, (i) => [huevo(Math.sin(i * 2.4) * (0.35 + (i % 3) * 0.32), -7.45, 13 + Math.cos(i * 2.4) * (0.35 + (i % 3) * 0.32), 0.34, 0.32, 0.34, i % 3 ? C.rojo : C.verde, {}, 8)]), aro(0, -7.4, 13, 1.1, 0.07, C.roble)];
  return [ensamblar(torre), ensamblar(brazo)];
});
function* sagrada(barniz) {
  yield;
  const cosas = [montar(templo(), barniz)];
  yield;
  const [torre, brazo] = gruaDeObra().map((f) => montar(f, barniz));
  torre.position.set(14, 0, -7);
  brazo.position.y = 41;
  torre.add(brazo);
  yield;
  const obreros = [[-12, 8.8, 0.6], [-10.6, 9.2, -1.2], [11.5, 8.6, 0.2], [13.5, 7.4, 2.8]].map(([x, z, g]) => [x, 0, z, g]);
  const cascos = malla(obreros.map(([x, y, z]) => huevo(x, y + 1.72, z, 0.2, 0.14, 0.2, C.amarillo, {}, 10)), barniz);
  let reloj = 0;
  return { cosas: [...cosas, torre, ...gente(obreros, barniz).mallas, cascos], mover: (dt) => { reloj += dt; brazo.rotation.y = -0.9 + 1.1 * Math.sin(reloj * 0.09); } };
}

// ---------- El castillete más alto ----------

const castilleteDeParis = unaVez(() => {
  const H = tono('#8a6a4a');
  const N = 12;
  // Media anchura de la torre a cada altura, de las patas a la punta
  const ancho = (y) => 0.7 + 9.8 * Math.exp(-y / 9.5);
  const partes = [];
  for (let i = 0; i < N; i += 1) {
    const [y0, y1] = [i, i + 1].map((k) => 36 * (k / N) ** 1.15);
    const [a, b] = [ancho(y0), ancho(y1)];
    const g = mezclar(0.42, 0.16, i / N);
    partes.push(...enCuatro(() => {
      const dentro = y1 < 13 ? 0.52 : 0; // abajo son cuatro patas sueltas
      const cara = [vara([-a, y0, a], [-b, y1, b], g, H, g * 0.9, 6)];
      if (dentro) for (const k of [-1, 1]) cara.push(vara([k * a, y0, a], [k * b * dentro, y1, b], g * 0.45, H, g * 0.45, 5), vara([k * a * dentro, y0, a], [k * b, y1, b], g * 0.45, H, g * 0.45, 5), vara([k * a * dentro, y0, a], [k * b * dentro, y1, b], g * 0.8, H, g * 0.8, 6), vara([k * b, y1, b], [k * b * dentro, y1, b], g * 0.45, H, g * 0.45, 5));
      else cara.push(vara([-a, y0, a], [b, y1, b], g * 0.5, H, g * 0.5, 5), vara([a, y0, a], [-b, y1, b], g * 0.5, H, g * 0.5, 5), vara([-b, y1, b], [b, y1, b], g * 0.5, H, g * 0.5, 5));
      return cara;
    }));
  }
  const [p1, p2] = [ancho(8.6), ancho(16)];
  partes.push(...enCuatro(() => [muro(-ancho(0) * 0.78, ancho(0) * 0.78, 5.4, 0.6, 5.4, C.piedra), ...veces(12, (i) => { const [a, b] = [i, i + 1].map((k) => (k / 12) * Math.PI); return [vara([Math.cos(a) * 5.2, 2.6 + Math.sin(a) * 5, 6.4 - Math.sin(a) * 1.4], [Math.cos(b) * 5.2, 2.6 + Math.sin(b) * 5, 6.4 - Math.sin(b) * 1.4], 0.2, H, 0.2, 6)]; })]));
  partes.push(bloque(0, 8.3, 0, p1 * 2 + 2, 0.9, p1 * 2 + 2, H), ...enCuatro(() => [bloque(0, 9.2, p1 + 0.9, p1 * 2 + 2, 0.5, 0.1, C.madera)]), bloque(0, 15.8, 0, p2 * 2 + 1.5, 0.8, p2 * 2 + 1.5, H), bloque(0, 36, 0, 3.2, 1.6, 3.2, H));
  // Arriba, la polea, como cualquier pozo que se precie
  partes.push(...deLado((k) => [vara([k * 0.7, 37.4, 1.3], [k * 0.7, 40.4, 0], 0.16, C.rojo), vara([k * 0.7, 37.4, -1.3], [k * 0.7, 40.4, 0], 0.16, C.rojo)]), vara([-0.9, 40.4, 0], [0.9, 40.4, 0], 0.12, C.negro));
  return ensamblar(partes);
});
const polea = unaVez(() => ensamblar([aro(0, 0, 0, 1.9, 0.17, C.rojo, { gy: Math.PI / 2 }, 28), ...veces(4, (i) => { const a = i * 0.785; return [vara([0, Math.sin(a) * 1.9, Math.cos(a) * 1.9], [0, -Math.sin(a) * 1.9, -Math.cos(a) * 1.9], 0.07, C.rojo, 0.07, 5)]; })]));
const vagonetas = unaVez(() => ensamblar([
  ...deLado((k) => [bloque(0, 0, k * 0.45, 13, 0.14, 0.1, C.negro)]), ...veces(13, (i) => [bloque(-6 + i, -0.3, 0, 0.3, 0.35, 1.5, C.roble)]),
  ...[-3.8, -1.2, 1.4].flatMap((x) => [bloque(x, 0.45, 0, 2, 0.95, 1.3, C.amarillo), bloque(x, 1.38, 0, 2.15, 0.1, 1.45, C.negro), ...deLado((k) => [-0.6, 0.6].map((d) => vara([x + d, 0.35, k * 0.5], [x + d, 0.35, k * 0.66], 0.24, C.negro, 0.24, 10))), ...veces(7, (i) => [huevo(x - 0.7 + (i % 4) * 0.46, 1.5, -0.35 + (i % 2) * 0.6, 0.34, 0.28, 0.32, C.negro, {}, 6)])]),
]));
function* eiffel(barniz) {
  yield;
  const torre = montar(castilleteDeParis(), barniz);
  yield;
  const rueda = montar(polea(), barniz);
  rueda.position.y = 40.4;
  const tren = montar(vagonetas(), barniz);
  tren.position.set(1, 0.05, 11.2);
  return { cosas: [torre, rueda, tren], mover: (dt) => { rueda.rotation.x += dt * 1.1; } };
}

// ---------- El acueducto, con sidra ----------

const acueductoDeSidra = unaVez(() => {
  const [P, O] = [tono('#cdb898'), tono('#b7a07d')];
  const [VANO, N, FONDO] = [5.6, 11, 2.4];
  const x0 = (-VANO * N) / 2;
  const partes = veces(N + 1, (i) => { const x = x0 + i * VANO; return [muro(x, 0, 1.9, 9.6, FONDO, i % 2 ? P : O), bloque(x, 9.2, 0, 2.3, 0.45, FONDO + 0.4, O), bloque(x, 12.3, 0, 1.3, 3.2, 1.9, P), bloque(x, 15.3, 0, 1.6, 0.3, 2.2, O)]; });
  for (let i = 0; i < N; i += 1) {
    const x = x0 + (i + 0.5) * VANO;
    partes.push(arco(x, 9.65, 0, VANO, 2.65, 1.85, FONDO, P), arco(x, 15.6, 0, VANO, 2.9, 2.15, 1.9, O));
  }
  const fin = -x0 + 1;
  partes.push(bloque(0, 18.5, 0, VANO * N + 2.6, 0.4, 2.3, P), ...deLado((k) => [bloque(0, 18.9, k * 0.95, VANO * N + 2.6, 0.7, 0.35, O)]), bloque(0, 18.95, 0, VANO * N + 2.6, 0.35, 1.5, C.oro));
  // Al final cae en un vaso de sidra del tamaño de un depósito
  partes.push(...veces(8, (i) => { const f = (t) => [fin + 3.4 * t ** 0.6, 19 - 14.6 * t ** 1.7, 0]; return [vara(f(i / 8), f((i + 1) / 8), 0.42, C.amarillo, 0.36, 8)]; }), cono(fin + 3.4, 0.1, 0, 2, 2.15, 1.7, C.oro, 24), huevo(fin + 3.4, 1.85, 0, 1.5, 0.3, 1.5, C.blanco, {}, 12));
  return ensamblar(partes);
});
function* acueducto(barniz) {
  yield;
  const obra = montar(acueductoDeSidra(), barniz);
  yield;
  const vidrio = new T.Mesh(new T.CylinderGeometry(2.75, 2.2, 6.6, 28, 1, true), new T.MeshStandardMaterial({ color: '#d9f2ee', transparent: true, opacity: 0.34, roughness: 0.1, side: T.DoubleSide, depthWrite: false }));
  vidrio.position.set(35.2, 3.3, 0);
  return { cosas: [obra, vidrio], mover: quieto };
}

// ---------- La torre que se cae ----------

const torreDePisa = unaVez(() => {
  const [M, S] = [C.blanco, tono('#d8d3c6')];
  const partes = [cono(0, -HONDO, 0, 4.4, 4.4, 4.6 + HONDO, M, 28), cono(0, 4.6, 0, 4.7, 4.7, 0.4, S, 28), ...veces(12, (i) => llevar([ventana(0, 0.5, 4.42, 1.5, 3.4, S), vara([1.14, 0, 4.36], [1.14, 4.6, 4.36], 0.18, M, 0.16, 6)], en(0, 0, 0, { gy: i * 0.5236 })))];
  for (let p = 0; p < 6; p += 1) {
    const y = 5 + p * 2.9;
    partes.push(cono(0, y, 0, 3.5, 3.5, 2.6, S, 24), cono(0, y + 2.5, 0, 4.6, 4.6, 0.4, M, 28), ...veces(18, (i) => { const a = i * 0.349; return [cono(Math.sin(a) * 4.2, y, Math.cos(a) * 4.2, 0.17, 0.15, 2.5, M, 6)]; }), ...veces(8, (i) => llevar([ventana(0, y + 0.1, 3.53, 0.9, 1.9, C.noche)], en(0, 0, 0, { gy: i * 0.785 }))));
  }
  partes.push(cono(0, 22.4, 0, 3, 3, 3.2, M, 24), cono(0, 25.6, 0, 3.3, 3.3, 0.4, S, 24), ...veces(8, (i) => llevar([ventana(0, 22.7, 3.02, 1.2, 2.5, C.noche)], en(0, 0, 0, { gy: i * 0.785 }))), vara([0, 26, 0], [0, 28.6, 0], 0.08, C.roble), silueta([[0, 0], [2, 0.45], [0, 0.9]], 0.06, C.rojo, en(0, 27.6, 0)));
  return ensamblar(partes);
});
/** Los puntales: cuatro palos, una cuña y una escalera, que aguantan lo que aguanten. */
const puntales = unaVez(() => ensamblar([
  vara([9, -1, 2.2], [5.6, 11.5, 0.8], 0.26, C.madera), vara([10.5, -1, -1.6], [6.3, 16, -0.4], 0.26, C.madera), vara([8, -1, 0.6], [5, 7, 0.4], 0.22, C.madera), vara([8.9, 3, 2], [9.3, 3.2, -1.2], 0.13, C.madera), vara([7.4, 7, 1.6], [8.4, 7.6, -0.9], 0.13, C.madera),
  ...deLado((k) => [bloque(9.6, -0.2, k * 1.9, 1.6, 0.5, 1.2, C.roble)]), bloque(5.2, -0.3, 2.8, 1.8, 0.8, 1.2, C.rojo, { gz: 0.25 }),
]));
function* pisa(barniz) {
  yield;
  const torre = montar(torreDePisa(), barniz);
  torre.rotation.z = -0.12;
  yield;
  // Dos que hacen la foto de siempre y otro que se lo ha creído
  return { cosas: [torre, montar(puntales(), barniz), ...gente([[-7.5, 0, 5, 1.2], [-6.4, 0, 6, 1], [8.2, 0, 4.4, -1.3]], barniz).mallas], mover: quieto };
}

// ---------- La playa de la montaña ----------

const playaDeMontana = unaVez(() => {
  const toallas = [[-9, 2, 0.3, C.rojo], [-4, 4.4, -0.4, C.azul], [3.4, 1.5, 0.2, C.amarillo], [10.4, 4, 0.5, C.verde]];
  return ensamblar([
    cono(0, -HONDO, 0, 1, 1, 0.12 + HONDO, C.arena, 40).map((q, i) => (i === 2 ? en(0, (0.12 - HONDO) / 2, 0, { sx: 16, sz: 9.4 }) : q)), cono(5, 0, -3, 1, 1, 0.16, C.azul, 32).map((q, i) => (i === 2 ? en(5.5, 0.1, -4, { sx: 7.4, sz: 3.6 }) : q)), aro(5.5, 0.16, -4, 1, 0.045, C.blanco, { gx: Math.PI / 2, sx: 7.2, sy: 3.5 }, 40),
    ...toallas.flatMap(([x, z, g, c], i) => [
      bloque(x, 0.12, z, 1.3, 0.05, 2.5, c, { gy: g }), ...[-0.7, 0, 0.7].map((d) => [new T.BoxGeometry(1.3, 0.06, 0.22), C.blanco, en(x, 0.15, z, { gy: g }).multiply(en(0, 0, d))]),
      vara([x + 1.3, 0, z], [x + 1.4, 2.7, z], 0.05, C.blanco), ...veces(8, (k) => { const t = new T.ConeGeometry(1.75, 0.8, 1, 1, true, (k * Math.PI) / 4, Math.PI / 4); return [[t, k % 2 ? C.blanco : c, en(x + 1.4, 2.6, z, { gz: 0.08 })]]; }),
      // Uno tomando el sol, en alguna
      ...(i % 2 ? [] : llevar([huevo(0, 0.32, 0.1, 0.27, 0.17, 0.42, tono('#e8896a')), huevo(0, 0.36, 0.72, 0.17, 0.16, 0.18, tono('#e8896a')), bloque(0, 0.44, 0.78, 0.34, 0.09, 0.1, C.negro), ...deLado((k) => [vara([k * 0.12, 0.26, -0.2], [k * 0.15, 0.24, -1.05], 0.1, tono('#e8896a'), 0.07), vara([k * 0.26, 0.28, 0.35], [k * 0.42, 0.24, -0.2], 0.07, tono('#e8896a'), 0.05)]), huevo(0, 0.3, -0.18, 0.28, 0.17, 0.2, C.azul)], en(x, 0, z, { gy: g }))),
    ]),
    // Chiringuito de paja, silla del socorrista, castillo y un pato
    ...veces(4, (i) => [vara([-13 + (i % 2) * 3.6, -1, -4.6 + Math.floor(i / 2) * 2.6], [-13 + (i % 2) * 3.6, 2.6, -4.6 + Math.floor(i / 2) * 2.6], 0.1, C.madera)]), bloque(-11.2, 0, -2.1, 3.8, 1.1, 0.5, C.madera), bloque(-11.2, 1.1, -2.1, 4.1, 0.1, 0.8, C.roble), cono(-11.2, 2.5, -3.3, 3.3, 0.2, 1.7, tono('#d9b45a'), 10), bloque(-11.2, 2.05, -1.86, 3, 0.6, 0.08, C.azul), ...veces(5, (i) => [cono(-12.6 + i * 0.6, 1.2, -2.1, 0.08, 0.05, 0.42, tono('#2f6b3a'), 8)]),
    ...deLado((k) => [vara([14 + k * 0.7, -1, 0.7], [14 + k * 0.5, 2.6, 0.2], 0.07, C.blanco), vara([14 + k * 0.7, -1, -1], [14 + k * 0.5, 2.6, -0.5], 0.07, C.blanco)]), bloque(14, 1.9, -0.15, 1.2, 0.1, 0.9, C.rojo), bloque(14, 1.9, -0.6, 1.2, 1.1, 0.1, C.rojo), aro(14, 1.2, 0.5, 0.36, 0.1, C.rojo),
    bloque(-1, 0.1, 6, 1.5, 0.5, 1.2, tono('#dcbf80')), ...[-1.7, -1, -0.3].map((x, i) => cono(x, 0.1, 6, 0.32, 0.25, i % 2 ? 1.3 : 0.95, tono('#dcbf80'), 10)), vara([-1, 1.4, 6], [-1, 1.9, 6], 0.02, C.roble), silueta([[0, 0], [0.4, 0.13], [0, 0.26]], 0.02, C.rojo, en(-1, 1.62, 6)),
    ...llevar([huevo(0, 0.35, 0, 0.6, 0.36, 0.85, C.amarillo), huevo(0, 0.98, 0.6, 0.36, 0.36, 0.36, C.amarillo), huevo(0, 0.93, 0.98, 0.17, 0.07, 0.2, tono('#f28c1e'), {}, 8), ...deLado((k) => [huevo(k * 0.2, 1.08, 0.88, 0.05, 0.06, 0.04, C.negro, {}, 7)])], en(7, 0.1, -3.6, { gy: 0.9, sx: 1.5, sy: 1.5, sz: 1.5 })),
    ...palmera(-15, 2.4, 6.2), ...palmera(12.4, -5.6, 5.2, -0.8),
  ]);
});
function* playa(barniz) { yield; return { cosas: [montar(playaDeMontana(), barniz)], mover: quieto }; }

export const MONUMENTOS = { molinos, vaca, londres, telefono, prau, giralda, piedras, cabezones, piramides, sidrera, puerta, alhambra, sagrada, eiffel, acueducto, pisa, playa };
