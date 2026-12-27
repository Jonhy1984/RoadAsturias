// Los sitios de verdad de la carretera, en juguete: se tienen que reconocer, no medir. Las marcas y los dichos son inventados.
// Cada uno es una función con descansos que recibe (barniz, sitio, via) y devuelve { cosas, mover }.
import * as T from '../../terceros/three.module.min.js';
import { ensamblar, tono, unaVez } from '../../dibujo/juguete.js';
import { en, LETRA } from '../../dibujo/piezas.js';
import { gente } from '../adornos-piezas.js';
import { crearHorreo } from '../horreo.js';
import { crearPaisanaje } from '../paisanaje.js';
import { COLOR as C, HONDO, aro, bloque, cono, deLado, huevo, malla, mover as llevar, muro, tejado, vara, veces, ventana } from '../lugar/formas.js';
import { punto } from '../lugar/sitios.js';
import { canoaVacia } from './sella.js';
import { ASFALTO, CAL, CHAPA, GRAVA, HIERRO, PIEDRA, TEJA, casona, coche, conIndice, conifera, cuadro, lisa, mesa, patio, peñasco, renglon, rotulo, sombrilla } from './piezas.js';

const quieto = () => {};
const TINTA = '#2a1a12';
export const COCHES = ['#2f7fd0', '#f4f1ea', '#d23a2f', '#8b9097', '#24232a', '#e8b53a'].map(tono);
const sentada = -0.4; // la gente de los bancos: las piernas quedan debajo

// ---------- Caravia: el hórreo y Casa Carlos ----------

function* horreo() {
  const h = crearHorreo(false);
  h.scale.set(1.35, 1.12, 1.2);
  h.position.set(-1, 0, -1);
  yield;
  const cosas = [h, lisa([
    muro(5.4, 5.2, 0.14, 2.6, 0.14, C.roble), muro(7.6, 5.2, 0.14, 2.6, 0.14, C.roble), bloque(6.5, 1.1, 5.15, 2.5, 1.7, 0.08, C.roble),
    ...veces(9, (i) => [muro(-8 + i * 1.3, -6, 1.32, 0.9 + (i % 3) * 0.08, 0.5, PIEDRA)]), ...mesa(5.6, -2.4, 0.4), ...conifera(-7, 1.5, 4.6), ...conifera(7.6, -4, 5.4),
  ]), cuadro([6.5, 1.95, 5.21], 2.3, 1.5, 200, (l, w, h2) => {
    l.fillStyle = '#ffc21f';
    l.fillRect(0, 0, w, h2);
    renglon(l, 'RUTA DE LOS', w / 2, h2 * 0.2, w * 0.9, 58, TINTA);
    renglon(l, 'HÓRREOS', w / 2, h2 * 0.42, w * 0.9, 92, TINTA);
    // El hórreo, en cuatro trazos
    l.fillStyle = '#7a4320';
    l.beginPath();
    for (const [x, y] of [[0.3, 0.72], [0.5, 0.58], [0.7, 0.72]]) l.lineTo(w * x, h2 * y);
    l.fill();
    l.fillRect(w * 0.35, h2 * 0.72, w * 0.3, h2 * 0.12);
    for (const x of [0.36, 0.61]) l.fillRect(w * x, h2 * 0.84, w * 0.03, h2 * 0.1);
  })];
  yield;
  return { cosas, mover: quieto };
}

export const mesasDeBar = (sitios) => sitios.flatMap(([x, z, g = 0]) => mesa(x, z, g));
/** Quien se sienta en cada mesa: dos por banco, mirándose. */
export const comensales = (sitios) => sitios.flatMap(([x, z, g = 0]) => [[-0.5, 0.78, Math.PI], [0.45, 0.78, Math.PI], [-0.3, -0.78, 0], [0.6, -0.78, 0]].map(([a, b, r]) => [x + a * Math.cos(g) + b * Math.sin(g), sentada, z - a * Math.sin(g) + b * Math.cos(g), r + g]));

function* casaCarlos(barniz) {
  const mesas = [[-7, 3.8, 0.2], [-2.4, 4, -0.1], [6.4, 3.9, 0.1]];
  const casa = lisa([
    ...llevar(casona(15, 7.4, 6, { contras: C.rojo }), en(0, 0, -2.2)), ...llevar(casona(6, 6, 3.2, { plantas: 1, corredor: false, sube: 1.6 }), en(-10, 0, -2.6)),
    patio(21, 5.6, PIEDRA, 0, 3.6), ...mesasDeBar(mesas), ...mesas.flatMap(([x, z], i) => sombrilla(x, z, [C.rojo, C.crema, C.rojo][i])), ...coche(10.4, 2.6, 1.4, COCHES[0]),
    bloque(0, 5.1, 2.8, 8.4, 1.15, 0.12, C.roble),
  ]);
  yield;
  const personas = gente([...comensales(mesas), [1.8, 0, 3.4, 0.4], [2.7, 0, 3.9, -1.9]], barniz);
  return { cosas: [casa, rotulo([0, 5.68, 2.88], 8.1, 1, '#7a1f17', [['CASA CARLOS', 0.52, 0.72, '#fff4df']]), ...personas.mallas], mover: quieto };
}

// ---------- La gasolinera ----------

/** Cada marca, con sus dos colores. Todas inventadas. */
const MARCAS = [['LA ENLLENA', '#ffcc00', '#1f4fa0'], ['EL CHORRU', '#e8e4da', '#c0392b'], ['TRAGASOL', '#2f8f4e', '#fff4c2'], ['GASOFÍU', '#e8742c', '#fffdf6']];

function* gasolinera(barniz, { cual = -1 }) {
  const [NOMBRE, fondo, tinta] = MARCAS[(cual + 1) % MARCAS.length];
  const [ORO, AZUL] = [fondo, tinta].map(tono);
  const surtidor = (x, z) => [bloque(x, 0, z, 1.6, 0.25, 0.9, C.gris), bloque(x, 0.25, z, 0.9, 1.6, 0.5, ORO), ...deLado((k) => [bloque(x, 1.1, z + k * 0.26, 0.6, 0.45, 0.04, C.noche), vara([x + 0.5, 1.4, z + k * 0.2], [x + 0.62, 0.5, z + k * 0.34], 0.04, C.negro)])];
  const partes = [
    patio(36, 20, ASFALTO), bloque(-13, 0, 6.6, 7, 0.16, 3, C.gris), bloque(-13, 0.1, 6.6, 6.6, 0.12, 2.6, C.verde),
    // La marquesina, sus postes y los surtidores
    bloque(2, 4.9, 1.5, 19, 0.9, 9, ORO), bloque(2, 4.85, 1.5, 18.6, 0.1, 8.6, C.blanco), ...[-4.5, 8.5].flatMap((x) => [bloque(x, 0, 1.5, 0.5, 4.9, 0.5, C.blanco), ...surtidor(x - 1.8, 1.5), ...surtidor(x + 1.8, 1.5)]),
    // La tienda
    muro(3, -6.8, 15, 3.6, 5, CHAPA), bloque(3, 3.4, -6.7, 15.6, 0.7, 5.6, ORO), ...veces(5, (i) => [ventana(-2.6 + i * 2.8, 0.35, -4.26, 2.3, 2.4, C.cristal, true)]),
    // El poste de los precios y las farolas
    bloque(-13.6, 0, 6.6, 0.3, 6.6, 0.3, AZUL), bloque(-11.4, 0, 6.6, 0.3, 6.6, 0.3, AZUL), bloque(-12.5, 1.5, 6.6, 2.6, 5.4, 0.36, ORO), ...[-17, 16].flatMap((x) => [vara([x, -1, -7], [x, 8, -7], 0.09, AZUL), bloque(x, 8, -6.6, 0.3, 0.14, 1.1, AZUL)]),
    ...coche(-2, 4, 0.05, COCHES[0]), ...coche(12.4, -0.9, 3.1, COCHES[1]), ...coche(14.6, -6.6, 1.57, COCHES[2]),
  ];
  const letrero = (ancho, alto, sitio, giro = 0) => rotulo(sitio, ancho, alto, fondo, [[NOMBRE, 0.54, 0.78, tinta]], giro);
  yield;
  const personas = gente([[-3.4, 0, 2.7, 2.6], [6.4, 0, -0.2, 0.3], [2, 0, -3.4, 0.2]], barniz);
  return {
    cosas: [lisa(partes), letrero(8, 0.86, [2, 5.36, 6.03]), letrero(6, 0.86, [-7.53, 5.36, 1.5], -Math.PI / 2), letrero(6, 0.86, [11.53, 5.36, 1.5], Math.PI / 2), letrero(5, 0.62, [3, 3.75, -3.88]),
      ...[1, -1].map((k) => cuadro([-12.5, 4.2, 6.6 + k * 0.2], 2.5, 5.2, 100, (l, w, h) => {
        l.fillStyle = fondo;
        l.fillRect(0, 0, w, h);
        renglon(l, NOMBRE, w / 2, h * 0.1, w * 0.92, 60, tinta);
        [['Gasolina', '1,59'], ['Gasoil', '1,49'], ['Sidra', '3,50'], ['Plátanos', '0,30'], ['Vatios', 'GRATIS']].forEach(([que, cuanto], i) => {
          const y = h * (0.22 + i * 0.155);
          l.fillStyle = tinta;
          l.fillRect(w * 0.06, y, w * 0.88, h * 0.13);
          renglon(l, que, w * 0.3, y + h * 0.065, w * 0.42, 34, fondo, LETRA);
          renglon(l, cuanto, w * 0.72, y + h * 0.068, w * 0.38, 46, fondo);
        });
      }, k > 0 ? 0 : Math.PI)), ...personas.mallas],
    mover: quieto,
  };
}

// ---------- Arriondas: la explanada de las canoas y la quesería ----------

const AZULES = ['#d8342b', '#ffc83d', '#2a6fb8', '#3f9b3c', '#e8742c'].map(tono);
function* explanada(barniz, m, via) {
  const agua = (via.lagoCerca(...punto(m, 0, -24))?.y ?? m.y - 3.4) - m.y;
  // La orilla baja como quiera el terreno: lo que va allí se apoya en él
  const pisa = (x, z) => Math.max(agua, via.suelo(...punto(m, x, z)) - m.y);
  const mesas = [[-24, 3, 0.3], [-19, -2, -0.2], [-13.5, 3.4, 0.1]];
  const orilla = -28; // por donde se baja al agua
  const partes = [
    patio(60, 20, GRAVA), ...mesasDeBar(mesas), ...mesas.flatMap(([x, z], i) => sombrilla(x, z, [C.verde, C.amarillo, C.rojo][i])),
    // La caseta de las canoas, los bidones estancos y las palas
    ...llevar([muro(0, 0, 7, 2.7, 3.6, C.madera), bloque(0, 2.7, 0.3, 7.8, 0.2, 4.8, C.verde), bloque(0, 0.9, 1.82, 4, 1.3, 0.06, C.noche), bloque(0, 0.8, 2, 4.4, 0.12, 0.6, C.roble)], en(20, 0, 5)),
    ...veces(8, (i) => [cono(14 + (i % 4) * 0.55, 0, 3 + (i >> 2) * 0.6, 0.24, 0.24, 0.6, AZULES[i % 2], 10)]), ...veces(7, (i) => [vara([25.4 + i * 0.22, 0, 6.2], [25.2 + i * 0.22, 1.9, 5.6], 0.03, C.madera), bloque(25.2 + i * 0.22, 1.7, 5.56, 0.16, 0.45, 0.04, C.amarillo)]),
    // La rampa de madera, el embarcadero y el trampolín
    ...veces(11, (i) => { const z = -10.8 - i * 1.65; return [bloque(8, Math.max(pisa(5, z), pisa(8, z), pisa(11, z)) - 0.5, z, 7, 0.75, 1.68, i % 2 ? C.madera : C.roble)]; }), bloque(8, agua - 1.5, orilla - 1, 9, 1.8, 4, C.roble),
    ...deLado((k) => [vara([8 + k * 3.6, -0.5, -10], [8 + k * 3.6, 1.1, -10], 0.07, C.roble)]),
    bloque(-8, agua - 3, orilla, 2.6, 4.9, 2.6, C.roble), bloque(-8, agua + 1.9, orilla - 1.2, 1.1, 0.12, 5, C.madera),
    ...veces(12, (i) => [vara([-29 + i * 5.2, -0.6, -9.4], [-29 + i * 5.2, 1.5, -9.4], 0.05, C.blanco)]), ...coche(-3, 6.4, 0.1, COCHES[1]), ...coche(3.2, 6.6, 3.2, COCHES[5]),
  ];
  yield;
  // Las canoas: en fila en la grava, y dos camino del agua con quien las lleva
  const canoas = new T.InstancedMesh(canoaVacia(), barniz, 14);
  const sitiosCanoa = [...veces(10, (i) => [en(-7 + i * 2, 0.32, -4.6 + (i % 2) * 0.5, { gy: 0.08 * (i % 3) })]), en(6.4, pisa(6.4, -20) + 1.15, -20, { gx: -0.2 }), en(9.6, agua + 0.75, -29, {}), en(16, agua + 0.12, -35, { gy: 1.4 }), en(24, agua + 0.12, -36, { gy: 1.8 })];
  sitiosCanoa.forEach((s, i) => { canoas.setMatrixAt(i, s); canoas.setColorAt(i, AZULES[i % 5]); });
  canoas.castShadow = true;
  canoas.computeBoundingSphere();
  const personas = gente([...comensales(mesas), [5.6, pisa(5.6, -18) + 0.25, -18, Math.PI], [7.2, pisa(7.2, -22) + 0.25, -22, Math.PI], [11.2, agua + 0.3, -28.6, 2], [17.4, 0, 1.8, 2.9], [21, 0, 1.4, 3.4], [22, 0, 1.9, -2.6], [-6, 0, -2.6, 2.4], [-1.8, 0, -2.8, 3]], barniz);
  const jaleo = gente([[-8.4, agua + 1.9, orilla + 0.7, Math.PI], [-10.4, pisa(-10.4, -25), -25, Math.PI], [-6.4, 0, -8.4, 2.8]], barniz, true);
  yield;
  // Los que saltan al agua y los que ya están a remojo
  const salto = gente([[0, 0, 0, 0]], barniz);
  const saltador = new T.Group();
  saltador.add(...salto.mallas);
  const bano = gente([[-14, 0, -39, 0.6], [-11.5, 0, -41, -0.7], [-18, 0, -37, 1.4], [-3, 0, -39, -0.3], [0.5, 0, -36, 0.4]], barniz, true);
  const nadadores = new T.Group();
  nadadores.position.y = agua - 1.28;
  nadadores.add(...bano.mallas);
  const chapuzon = new T.Mesh(new T.ConeGeometry(0.9, 1.5, 9, 1, true), new T.MeshLambertMaterial({ color: '#f4fbff', transparent: true, opacity: 0.8, side: T.DoubleSide }));
  let reloj = 0;
  const mover = (dt) => {
    reloj += dt;
    jaleo.mover(dt);
    bano.mover(dt * 0.5);
    const t = reloj % 5.5;
    const v = Math.min(1, t / 1.5);
    saltador.visible = t < 1.55;
    saltador.position.set(-8, agua + 2 + 5.4 * v - 8.6 * v * v, orilla - 3.4 - 4.2 * v);
    saltador.rotation.set(-v * Math.PI * 1.7, Math.PI, 0);
    const s = (t - 1.45) / 0.9;
    chapuzon.visible = s > 0 && s < 1;
    if (chapuzon.visible) {
      chapuzon.position.set(-8, agua + 0.3, orilla - 7.6);
      chapuzon.scale.set(0.5 + s, Math.sin(s * Math.PI) * 1.3 + 0.01, 0.5 + s);
    }
  };
  mover(0);
  return {
    cosas: [lisa(partes), canoas, ...personas.mallas, ...jaleo.mallas, saltador, nadadores, chapuzon, rotulo([20, 3.55, 6.9], 7.4, 1.3, '#2a6fb8', [['CANOAS EL REMOYÓN', 0.36, 0.44, '#ffd23f'], ['Al mar, too p’abaxo', 0.76, 0.28, '#fffdf6', LETRA]])],
    mover,
  };
}

function* queseria(barniz) {
  const silo = (x, z, alto) => [cono(x, -HONDO, z, 1.55, 1.55, alto + HONDO, CHAPA, 18), cono(x, alto, z, 1.55, 0.35, 0.7, C.blanco, 18), aro(x, alto + 0.7, z, 1.35, 0.05, HIERRO, { gx: Math.PI / 2 }, 14), ...[0.33, 0.66].map((t) => aro(x, alto * t, z, 1.57, 0.05, C.gris, { gx: Math.PI / 2 }, 18)), bloque(x, 0.6, z + 1.5, 0.7, 1.2, 0.2, HIERRO)];
  const partes = [
    patio(44, 25, ASFALTO), ...veces(4, (i) => [...silo(-19.6 + i * 3.6, 0.5, 10.4), ...silo(-18 + i * 3.6, -4.4, 10.9)]),
    // El muelle de carga, con su marquesina de la raya roja, y las naves
    bloque(-1.4, 4.1, 1.4, 12.6, 1.3, 7, C.blanco), bloque(-1.4, 4.42, 1.4, 12.7, 0.6, 7.1, C.rojo), ...[-7, -1.4, 4.2].map((x) => bloque(x, 0, 4.4, 0.24, 4.1, 0.24, C.gris)), muro(-1.4, -6, 12, 6, 9, CHAPA),
    muro(11, -4, 13, 9.4, 14, tono('#eef0ee')), ...veces(12, (i) => [bloque(5.1 + i * 1.08, 0, 3.02, 0.08, 9.3, 0.06, C.gris)]), muro(19.6, -6, 4.6, 7, 11, C.azul), bloque(9, 0, 3.05, 3.4, 4, 0.1, HIERRO),
    // El muro de piedra de la carretera y la cisterna
    ...veces(9, (i) => [muro(-20 + i * 2.7, 11.6, 2.72, 1.25 + (i % 2) * 0.08, 0.5, PIEDRA)]),
    ...llevar([bloque(0, 0.7, 0, 7, 0.25, 2.1, HIERRO), [new T.CapsuleGeometry(1.15, 5, 5, 14).rotateZ(Math.PI / 2), CHAPA, en(-0.4, 2, 0)], bloque(4.2, 0.6, 0, 1.9, 2.4, 2.2, C.rojo), bloque(5.12, 1.7, 0, 0.1, 0.9, 1.9, C.noche), ...[-2.8, -1.7, 1.6, 4.2].flatMap((x) => deLado((k) => [[new T.CylinderGeometry(0.5, 0.5, 0.35, 14), C.negro, en(x, 0.5, k * 0.95, { gx: Math.PI / 2 })]]))], en(-1.5, 0, 7.4)),
  ];
  yield;
  const marca = (ancho, alto, sitio) => rotulo(sitio, ancho, alto, '#fffdf6', [['LA VACA AFOGADA', 0.38, 0.5, '#d23a2f'], ['Queso de puerto: de subirlu', 0.78, 0.26, TINTA, LETRA]]);
  const personas = gente([[-4, 0, 4.6, 0.4], [3, 0, 5.2, -0.9], [8.6, 0, 4.4, 0.2]], barniz);
  return { cosas: [lisa(conIndice(partes)), marca(9.4, 2.6, [11, 7, 3.08]), rotulo([-1.4, 4.72, 5], 6, 0.52, '#fffdf6', [['LA VACA AFOGADA', 0.54, 0.8, '#d23a2f']]), ...personas.mallas], mover: quieto };
}

// ---------- Lo alto del Fito ----------

const PEGATINAS = ['CLUB GLOBEROS UNIDOS', 'YO SUBÍ', 'WATIOS PA QUÉ', 'PUXA', 'EL FITO 1 – YO 0', 'SIN CORAZÓN', 'MOTEROS DEL PAN', '1996', 'QUÉ FRÍO', 'AÚPA', 'TOY MUERTU', 'KM 9'];
function* mirador(barniz) {
  const roca = ['#a8a294', '#8f897b', '#bdb7a8', '#7f7b70'].map(tono);
  const peña = veces(26, (i) => {
    const a = i * 2.399;
    const r = 7.6 * Math.sqrt(i / 26);
    return [peñasco(9 + Math.cos(a) * r * 1.25, Math.max(0, 5.4 - r * 0.62), -9 + Math.sin(a) * r * 0.72, 2.1 + (i % 4) * 0.4, 2.3 + (i % 3) * 0.7, 2 + (i % 5) * 0.3, roca[i % 4], i * 1.3)];
  });
  // El camino que sube a la peña, con su valla de madera
  const paso = (t) => [-15 + 21 * t, 0.2 + 7.6 * t ** 1.2, -3.4 - 4.6 * t];
  const camino = veces(26, (i) => { const [x, y, z] = paso(i / 25); return [bloque(x, y - 2.2, z, 1.05, 2.3, 1.9, i % 2 ? GRAVA : PIEDRA)]; });
  const valla = deLado((k) => veces(13, (i) => {
    const [a, b] = [paso(i / 13), paso((i + 1) / 13)].map(([x, y, z]) => [x, y, z + k * 0.95]);
    return [vara(a, [a[0], a[1] + 1.05, a[2]], 0.07, C.roble), ...[0.55, 1].map((h) => vara([a[0], a[1] + h, a[2]], [b[0], b[1] + h, b[2]], 0.05, C.madera))];
  }));
  const [px, , pz] = [9.4, 0, -8.6];
  const partes = [
    patio(46, 12, ASFALTO, 0, 8.4), patio(46, 18, C.hoja, 0, -6, 0.02), ...veces(9, (i) => [bloque(-20 + i * 4.4, 0.05, 6.4, 0.12, 0.03, 4.6, C.blanco)]), ...[0, 1, 3, 4, 6, 7].flatMap((i) => coche(-17.8 + i * 4.4, 6.3, Math.PI / 2 + (i % 2 ? Math.PI : 0), COCHES[i % 6])),
    ...conIndice(peña), ...camino, ...valla,
    // La plataforma de arriba, con el pretil
    cono(px, 6.2, pz, 2.7, 2.7, 1.9, PIEDRA, 16), aro(px, 9.1, pz, 2.6, 0.07, C.roble, { gx: Math.PI / 2 }), ...veces(10, (i) => { const a = i * 0.628; return [vara([px + Math.cos(a) * 2.6, 8, pz + Math.sin(a) * 2.6], [px + Math.cos(a) * 2.6, 9.1, pz + Math.sin(a) * 2.6], 0.05, C.roble)]; }),
    // El cartel de las pegatinas, en sus dos postes, y el quiosco
    ...deLado((k) => [muro(-13 + k * 1.35, 13.2, 0.16, 3.6, 0.16, C.blanco), ...veces(7, (i) => [bloque(-13 + k * 1.35, 0.3 + i * 0.36, 13.2, 0.18, 0.2, 0.18, COCHES[(i * 2 + (k > 0 ? 1 : 0)) % 6])])]), bloque(-13, 1.95, 13.2, 3.5, 1.7, 0.08, C.gris),
    ...llevar([muro(0, 0, 4, 2.5, 2.6, C.madera), cono(0, 2.5, 0, 3.1, 0.2, 1.2, C.teja, 4, { gy: Math.PI / 4 }), bloque(0, 1, 1.32, 2.6, 1, 0.06, C.noche)], en(19.6, 0, 0.6, { gy: -0.5 })), ...mesa(15, 1.2, 0.3),
  ];
  yield;
  const pegatinas = (sitio, giro) => cuadro(sitio, 3.4, 1.6, 230, (l, w, h) => {
    l.fillStyle = '#c9ccd0';
    l.fillRect(0, 0, w, h);
    renglon(l, 'MIRADOR DEL FITO', w / 2, h * 0.5, w * 0.9, 90, '#3a3d45');
    for (let i = 0; i < 95; i += 1) {
      const [x, y] = [((i * 0.618) % 1) * w, ((i * 0.377 + 0.13) % 1) * h];
      if (Math.abs(y - h / 2) < 42 && i % 3) continue;
      const [a, b] = [70 + ((i * 37) % 70), 34 + ((i * 23) % 34)];
      l.save();
      l.translate(x, y);
      l.rotate((((i * 0.71) % 1) - 0.5) * 0.7);
      l.fillStyle = ['#d23a2f', '#fffdf6', '#2a6fb8', '#ffc83d', '#24232a', '#4f9f45', '#e8742c'][i % 7];
      if (i % 5) l.fillRect(-a / 2, -b / 2, a, b); else { l.beginPath(); l.arc(0, 0, b * 0.7, 0, 7); l.fill(); }
      renglon(l, PEGATINAS[i % PEGATINAS.length], 0, 0, a * 0.9, 24, i % 7 === 1 || i % 7 === 3 ? '#24232a' : '#fffdf6');
      l.restore();
    }
  }, giro);
  yield;
  const personas = gente([[px - 1, 8.1, pz + 1.4, 0.3], [px + 0.9, 8.1, pz + 1.5, -0.2], [px + 1.6, 8.1, pz - 0.6, 1.8], [-9, 1.4, -4.9, 1.3], [-3, 3.3, -6.2, -1.7], [-11.4, 0, 12.6, -1.2], [17.8, 0, 2.6, 2.6], [16.6, 0, 3.4, 2.2]], barniz);
  const felices = gente([[px + 0.1, 8.1, pz + 1.9, 0]], barniz, true);
  return { cosas: [lisa(partes), pegatinas([-13, 2.8, 13.26], 0), pegatinas([-13, 2.8, 13.14], Math.PI), ...personas.mallas, ...felices.mallas], mover: felices.mover };
}

// ---------- La antena y la cantera ----------

function* antena() {
  const [ALTO, TRAMOS] = [58, 12];
  const ancho = (y) => 2.3 - (1.75 * y) / ALTO;
  const partes = [muro(0, 0, 7, 0.4, 7, C.gris), muro(-6.4, 0, 4, 2.8, 3.4, CAL), bloque(-6.4, 2.8, 0, 4.4, 0.25, 3.8, C.gris)];
  for (let i = 0; i < TRAMOS; i += 1) {
    const [a, b] = [i, i + 1].map((k) => (k / TRAMOS) * ALTO);
    const color = i % 2 ? C.blanco : C.rojo;
    const esquina = (y, k) => [ancho(y) * [1, 1, -1, -1][k % 4], y, ancho(y) * [1, -1, -1, 1][k % 4]];
    for (let k = 0; k < 4; k += 1) partes.push(vara(esquina(a, k), esquina(b, k), 0.16, color, 0.16, 5), vara(esquina(a, k), esquina(b, k + 1), 0.08, color, 0.08, 4), vara(esquina(a, k + 1), esquina(b, k), 0.08, color, 0.08, 4), vara(esquina(b, k), esquina(b, k + 1), 0.08, color, 0.08, 4));
  }
  for (const [y, a, r] of [[30, 0.4, 1.5], [34, 2.3, 1.2], [38, 4.1, 1.5], [43, 1.2, 1.1], [26, 5, 1.2]]) partes.push([new T.CylinderGeometry(r, r * 0.7, 0.6, 14), C.blanco, en(Math.sin(a) * (ancho(y) + 0.6), y, Math.cos(a) * (ancho(y) + 0.6), { gy: a }).multiply(en(0, 0, 0, { gx: Math.PI / 2 }))]);
  partes.push(...veces(8, (i) => { const a = i * 0.785; return [bloque(Math.sin(a) * 1.4, 49, Math.cos(a) * 1.4, 0.3, 4.6, 0.3, C.blanco)]; }), vara([0, ALTO, 0], [0, ALTO + 7, 0], 0.13, C.rojo, 0.05));
  yield;
  const luz = new T.Mesh(new T.SphereGeometry(0.55, 10, 8), new T.MeshBasicMaterial({ color: '#ff3b2f' }));
  luz.position.y = ALTO + 7;
  let reloj = 0;
  return { cosas: [lisa(partes), luz], mover: (dt) => { reloj += dt; luz.scale.setScalar(reloj % 2 < 1 ? 1 : 0.35); } };
}

const camion = unaVez(() => ensamblar([
  bloque(0, 0.7, 0, 6, 0.4, 2.3, HIERRO), bloque(2.3, 1.1, 0, 1.6, 1.9, 2.3, C.amarillo), bloque(3.12, 2, 0, 0.06, 0.8, 1.9, C.noche), [new T.BoxGeometry(4.4, 1.5, 2.6), C.amarillo, en(-0.9, 2.1, 0, { gz: -0.06 })], huevo(-0.9, 2.8, 0, 1.9, 0.7, 1.05, C.piedra, {}, 8),
  ...[-2, 2].flatMap((x) => deLado((k) => [[new T.CylinderGeometry(0.75, 0.75, 0.6, 14), C.negro, en(x, 0.75, k * 1.05, { gx: Math.PI / 2 })]])),
]));

function* cantera(barniz, m, via) {
  // El monte comido en bancales. Se hace una rejilla: donde no hay cantera, sigue el monte
  const [ANCHO, FONDO, PASO, SUBE, BANCALES] = [116, 74, 2, 6.2, 4];
  const [nx, nz] = [ANCHO / PASO, FONDO / PASO];
  const alto = (x, z) => {
    const natural = via.suelo(...punto(m, x, z)) - m.y;
    const dentro = -11 - z - 0.012 * x * x * 0.5 + 1.6 * Math.sin(x * 0.35) + Math.sin(x * 0.9 + z);
    const orilla = Math.min(1, Math.max(0, (52 - Math.abs(x)) / 16));
    if (dentro < 0 || orilla <= 0) return [natural - (Math.abs(x) < 31 && z > -13 ? 0.3 : 0), 0];
    const k = Math.min(BANCALES, dentro / 7);
    const escalon = Math.min(BANCALES, Math.floor(k) + Math.min(1, (k % 1) * 4.5)) * SUBE + (k >= BANCALES ? 1.5 * Math.sin(x * 0.13) : 0);
    const caida = Math.max(0, (dentro - 44) / 16);
    const y = Math.max(natural, natural + (escalon - natural) * orilla * (1 - Math.min(1, caida) ** 2));
    return [y, y - natural < 0.4 ? 0 : k >= BANCALES - 0.15 ? 2 : 1];
  };
  const [puntos, colores, caras] = [[], [], []];
  const tonos = [C.verde, tono('#a79a84'), tono('#6f9a45'), tono('#84786a'), tono('#c2ab87'), tono('#7d8a56')];
  const malla3 = [];
  for (let j = 0; j <= nz; j += 1) {
    for (let i = 0; i <= nx; i += 1) malla3.push([(i - nx / 2) * PASO, -9 - j * PASO, ...alto((i - nx / 2) * PASO, -9 - j * PASO)]);
    if (j % 8 === 0) yield;
  }
  for (let j = 0; j < nz; j += 1) {
    for (let i = 0; i < nx; i += 1) {
      const [a, b, c, d] = [j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i, (j + 1) * (nx + 1) + i + 1].map((q) => malla3[q]);
      if (![a, b, c, d].some((p) => p[3])) continue; // ahí ya está el prau
      const pared = Math.max(a[2], b[2], c[2], d[2]) - Math.min(a[2], b[2], c[2], d[2]) > 2.2;
      const arriba = [a, b, c, d].every((p) => p[3] !== 1);
      const azar = Math.abs(Math.sin(i * 12.9898 + j * 78.233) * 43758.5) % 1;
      const color = arriba ? tonos[2] : pared ? tonos[azar < 0.4 ? 1 : azar < 0.75 ? 3 : 4] : azar < 0.3 ? tonos[5] : GRAVA;
      for (const p of [a, b, c, b, d, c]) {
        puntos.push(p[0], p[2], p[1]);
        colores.push(color.r, color.g, color.b);
        caras.push(caras.length);
      }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(puntos, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(colores, 3));
  g.setIndex(caras);
  g.computeVertexNormals();
  const monte = new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }));
  monte.receiveShadow = true;
  yield;
  const partes = [
    patio(62, 25, GRAVA), ...veces(6, (i) => conifera(7 + i * 4.4, 9.6 - (i % 2) * 0.4, 6.2 + (i % 3) * 0.7)), ...conIndice([
      ...veces(9, (i) => [peñasco(-2 - (i % 3) * 1.3 + (i > 5 ? -15 : 0), 0.4, 10 - (i % 4) * 0.8, 0.8 + (i % 3) * 0.35, 0.8 + (i % 2) * 0.3, 0.9, i % 2 ? PIEDRA : C.gris, i)]),
      ...veces(16, (i) => { const a = i * 2.4; const r = 3.4 * Math.sqrt(i / 16); return [peñasco(-16 + Math.cos(a) * r, Math.max(0.2, 2.4 - r * 0.7), -5 + Math.sin(a) * r, 1, 0.9, 1, i % 3 ? PIEDRA : C.gris, a)]; }),
    ]),
    bloque(24, 0, -5, 5, 2.6, 2.6, C.amarillo), ventana(24, 1, -3.66, 1.6, 1, C.noche, true),
  ];
  // La pala: gira de la montonera al camión
  const pala = new T.Group();
  pala.position.set(-8.6, 0, -4);
  const torre = malla([bloque(0, 1.15, 0, 2.6, 1.7, 2.4, C.amarillo), bloque(0.5, 2, 0.7, 1.1, 1.2, 1, C.noche), bloque(-1.5, 1.3, 0, 0.8, 1.2, 2.2, HIERRO), vara([1, 2, -0.4], [4.2, 4.6, -0.4], 0.26, C.amarillo), vara([4.2, 4.6, -0.4], [6.2, 2, -0.4], 0.2, C.amarillo), [new T.CylinderGeometry(0.75, 0.75, 1.3, 10, 1, false, 0, Math.PI), HIERRO, en(6.2, 1.5, -0.4, { gx: Math.PI / 2 })]], barniz);
  pala.add(torre, malla(deLado((k) => [bloque(0, 0, k * 1.1, 3.6, 0.95, 0.65, C.negro)]), barniz));
  const camiones = [0, 1].map(() => { const c = new T.Mesh(camion(), barniz); c.castShadow = true; return c; });
  camiones[0].position.set(-3, 0.06, 1.6);
  camiones[0].rotation.y = 0.5;
  yield;
  const obreros = gente([[-12, 0, 1, 2.4], [-4.8, 0, 5, -2.6], [16, 0, 2, -1], [17.2, 0, 2.6, -2.2], [21, 0, -2.6, 0.2], [-20, 0, 2, 1.8]], barniz);
  let reloj = 0;
  const mover = (dt) => {
    reloj += dt;
    torre.rotation.y = 1.5 - 1.9 * (0.5 - 0.5 * Math.cos(reloj * 0.55)) + Math.PI * 0.5;
    // El otro camión va y viene por el patio
    const v = Math.sin(reloj * 0.16);
    camiones[1].position.set(12 + v * 13, 0.06, 4.6);
    camiones[1].rotation.y = Math.cos(reloj * 0.16) > 0 ? 0 : Math.PI;
  };
  mover(0);
  return { cosas: [lisa(partes), monte, pala, ...camiones, ...obreros.mallas, rotulo([24, 3.1, -3.6], 4.6, 0.8, '#fffdf6', [['CANTERA «LA PIEDRONA»', 0.5, 0.5, TINTA]])], mover };
}

// ---------- Casa Pancho ----------

function* casaPancho(barniz) {
  const mesas = [[-9.5, 4.6, 0.1], [-5.4, 3.6, -0.2], [-9, 0.6, 0.3], [6.6, 4.4, 0], [10.4, 3.4, 0.25]];
  const partes = [
    patio(26, 13.6, GRAVA), ...llevar(casona(12, 7, 5.8, { contras: C.verde, pared: tono('#f3e2bd') }), en(1.5, 0, -3)), ...llevar(casona(6.4, 5.4, 3, { plantas: 1, corredor: false, sube: 1.5, contras: C.verde }), en(-8.6, 0, -4)),
    ...mesasDeBar(mesas), ...mesas.slice(0, 4).flatMap(([x, z], i) => sombrilla(x, z, [C.verde, C.crema][i % 2])), ...coche(11.2, -3.4, 1.5, COCHES[2]), bloque(1.5, 4.95, 1.9, 7.4, 1.1, 0.12, C.roble),
    // El emparrado
    ...[-3.6, 3.4].flatMap((x) => [vara([x + 1.5, 0, 3.4], [x + 1.5, 2.6, 3.4], 0.08, C.roble)]), ...veces(8, (i) => [huevo(-2 + i, 2.65, 2.6 + (i % 2) * 0.4, 0.7, 0.25, 0.8, i % 2 ? C.hoja : C.verde, {}, 8)]),
  ];
  yield;
  const personas = gente([...comensales(mesas), [3.4, 0, 5.4, -0.6], [4.3, 0, 5, -1.6], [-1.8, 0, 5.6, 0.9]], barniz);
  // Y el que echa la sidra, sin sus vacas
  const p = crearPaisanaje([], [0.6, 5.6, 0.5]);
  p.grupo.traverse((o) => { if (o.isMesh && o.material.isMeshBasicMaterial && o.material.transparent) o.visible = false; });
  return { cosas: [lisa(partes), rotulo([1.5, 5.5, 1.98], 7.1, 0.96, '#1f5a35', [['CASA PANCHO', 0.52, 0.72, '#fff4df']]), ...personas.mallas, p.grupo], mover: (dt, ciclista) => p.mover(dt, ciclista) };
}

// ---------- De La Pola a Nava: el palacio de Lieres y el santuario del Remediu ----------

const SILLAR = tono('#d8c7a3');
/** Un tejado a cuatro aguas, cortado arriba si «corte» no es 0. */
const cuatroAguas = (x, y, z, ancho, alto, fondo, corte = 0.02) => [new T.CylinderGeometry(corte * Math.SQRT1_2, Math.SQRT1_2, 1, 4), TEJA, en(x, y + alto / 2, z, { sx: ancho, sy: alto, sz: fondo }).multiply(en(0, 0, 0, { gy: Math.PI / 4 }))];
/** Una ventana con su marco de piedra; con reja, si se pide. */
const conMarco = (x, y, z, ancho, alto, reja = false) => [
  bloque(x, y - 0.25, z, ancho + 0.6, alto + 0.6, 0.16, SILLAR), ventana(x, y, z + 0.1, ancho, alto, C.noche, true),
  ...(reja ? [...veces(4, (i) => [bloque(x + (i / 3 - 0.5) * ancho, y, z + 0.2, 0.06, alto, 0.06, HIERRO)]), bloque(x, y + alto / 2, z + 0.2, ancho, 0.06, 0.06, HIERRO)] : []),
];
/** Un balcón de hierro. */
const balcon = (x, y, z, ancho) => [bloque(x, y - 0.18, z + 0.45, ancho, 0.18, 0.9, SILLAR), bloque(x, y + 0.95, z + 0.86, ancho, 0.07, 0.07, HIERRO), ...veces(Math.round(ancho * 3), (i, n = Math.round(ancho * 3)) => [bloque(x + ((i + 0.5) / n - 0.5) * ancho, y, z + 0.86, 0.05, 0.95, 0.05, HIERRO)])];

function* palacio() {
  const [ANCHO, FONDO, ALTO, Z] = [27, 23, 7.8, -8.6];
  const frente = Z + FONDO / 2;
  const caras = [[FONDO, ANCHO / 2, Math.PI / 2], [FONDO, ANCHO / 2, -Math.PI / 2], [ANCHO, FONDO / 2, Math.PI]];
  yield;
  return { cosas: [lisa([
    patio(24, 14, GRAVA, 0, 10), muro(0, Z, ANCHO, ALTO, FONDO, CAL), muro(0, Z, ANCHO + 0.24, 0.9, FONDO + 0.24, SILLAR), bloque(0, 3.85, Z, ANCHO + 0.2, 0.24, FONDO + 0.2, SILLAR), bloque(0, ALTO - 0.1, Z, ANCHO + 1, 0.4, FONDO + 1, SILLAR),
    ...deLado((k) => deLado((l) => veces(12, (i) => [bloque(k * (ANCHO / 2 - 0.4), i * 0.64, Z + l * (FONDO / 2 - 0.4), i % 2 ? 1 : 1.5, 0.6, i % 2 ? 1.5 : 1, SILLAR)]))),
    // El tejado y las buhardillas
    cuatroAguas(0, ALTO + 0.3, Z, ANCHO + 2, 4.6, FONDO + 2, 0.3), ...[-7.4, 0, 7.4].flatMap((x) => [bloque(x, ALTO + 0.9, frente - 2.6, 1.9, 1.7, 3, CAL), ventana(x, ALTO + 1.2, frente - 1.08, 1, 1.1, C.noche, true), tejado(x, ALTO + 2.6, frente - 2.6, 2.5, 0.8, 3.4, TEJA)]),
    ...deLado((k) => [bloque(k * 8, ALTO + 2, Z - 4, 1.1, 3.6, 1.1, SILLAR)]),
    // La portada: dos arcos y, a los lados, ventanas con reja
    bloque(0, 0, frente, 7.4, 3.85, 0.4, SILLAR), ...deLado((k) => [ventana(k * 1.65, 0.05, frente + 0.24, 2.5, 3.1)]), ...[-11, -6.6, 6.6, 11].flatMap((x) => conMarco(x, 1.4, frente, 1.1, 1.5, true)),
    // Arriba, los tres balcones y el escudo encima del de en medio
    ...[-3.6, 0, 3.6].flatMap((x) => conMarco(x, 4.3, frente, 1.2, 2.2)), ...balcon(0, 4.1, frente, 9.6), ...deLado((k) => conMarco(k * 9.4, 4.3, frente, 1.2, 2.2)), ...deLado((k) => balcon(k * 9.4, 4.1, frente, 2.2)),
    bloque(0, 6.95, frente + 0.16, 1.5, 1.5, 0.2, SILLAR), bloque(0, 7.1, frente + 0.28, 0.9, 1, 0.12, C.arena),
    // Las otras tres caras, con sus dos filas de ventanas
    ...caras.flatMap(([largo, lejos, gy]) => llevar(veces(4, (i) => [1.4, 4.7].flatMap((y) => conMarco(((i + 0.5) / 4 - 0.5) * (largo - 2), y, lejos, 1.1, 1.6))), en(0, 0, Z, { gy }))),
    // La capilla, con su pórtico
    ...llevar([muro(0, -0.8, 6.4, 3.4, 5.4, CAL), tejado(0, 3.4, 0, 7.6, 1.9, 7.8, TEJA), ventana(0, 0, 1.94, 1.4, 2.3, C.roble), muro(0, 3.3, 6.4, 0.55, 0.4, SILLAR), ...[-2.9, -1, 1, 2.9].map((x) => cono(x, 0.55, 3.3, 0.17, 0.14, 2.75, SILLAR, 10)), bloque(0, 3.25, 3.3, 6.6, 0.24, 0.5, C.roble), bloque(0, 5.2, 3.6, 0.12, 1, 0.12, HIERRO), bloque(0, 5.75, 3.6, 0.55, 0.12, 0.12, HIERRO)], en(2.5, 0, 17.2)),
  ])], mover: quieto };
}

/** En lo alto, a medio kilómetro: solo cuenta la silueta. La torre va a poniente, que es donde tiene la entrada. */
function* santuario() {
  const portico = (largo) => [muro(0, 0, largo, 0.8, 0.4, PIEDRA), ...veces(Math.round(largo / 3) + 1, (i, n = Math.round(largo / 3)) => [bloque((i / n - 0.5) * (largo - 0.6), 0.8, 0, 0.55, 2.3, 0.55, PIEDRA)]), bloque(0, 3.1, 0, largo + 0.4, 0.3, 0.6, C.roble), bloque(0, 3.5, -1.7, largo + 0.8, 0.2, 4.4, TEJA, { gx: 0.2 })];
  yield;
  return { cosas: [lisa([
    muro(1, -1.5, 25, 8, 11, CAL), tejado(1, 8, -1.5, 12.6, 3.4, 26, TEJA, { gy: Math.PI / 2 }), ...veces(4, (i) => conMarco(-7 + i * 5, 4.6, 4.05, 1, 2)),
    // La cabecera, más alta
    muro(12.4, -1.5, 9, 10, 12.4, CAL), cuatroAguas(12.4, 10, -1.5, 10.4, 3, 13.8), ...conMarco(12.4, 6, 4.75, 1.1, 2.2),
    // La torre
    muro(-14.4, -1.5, 5.6, 14, 5.6, CAL), ...deLado((k) => deLado((l) => [muro(-14.4 + k * 2.6, -1.5 + l * 2.6, 0.7, 14, 0.7, PIEDRA)])), bloque(-14.4, 9.6, -1.5, 6, 0.4, 6, PIEDRA), bloque(-14.4, 14, -1.5, 6.4, 0.5, 6.4, PIEDRA), cuatroAguas(-14.4, 14.5, -1.5, 6.6, 3.2, 6.6),
    ...veces(4, (i) => llevar([ventana(0, 10.4, 2.83, 1.7, 2.8)], en(-14.4, 0, -1.5, { gy: (i * Math.PI) / 2 }))), vara([-14.4, 17.4, -1.5], [-14.4, 19, -1.5], 0.08, HIERRO), bloque(-14.4, 18.3, -1.5, 0.8, 0.12, 0.12, HIERRO),
    ...llevar(portico(24), en(-0.5, 0, 7.4)), ...llevar(portico(12), en(-20.4, 0, -1.5, { gy: -Math.PI / 2 })),
  ])], mover: quieto };
}

export const LUGARES = { horreo, casaCarlos, gasolinera, surtidores: gasolinera, explanada, queseria, mirador, antena, cantera, casaPancho, palacio, santuario };
