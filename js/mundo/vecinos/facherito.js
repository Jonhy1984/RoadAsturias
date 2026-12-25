// La casa del Facherito: en lo alto, la bandera de la gallina y los altavoces, y a la puerta él, dirigiendo la banda. Todo de broma.
// Ejes: +z hacia la carretera, +y arriba y el suelo en y = 0.
import * as T from '../../terceros/three.module.min.js';
import { Persona } from '../../dibujo/bromas/gente.js';
import { tono } from '../../dibujo/juguete.js';
import { en, lamina } from '../../dibujo/piezas.js';
import { esfera } from '../../dibujo/torno.js';
import { PEINADOS, PELO, barba, bigote, deCabeza } from '../aficionados-cuerpo.js';
import { COLOR as C, aro, bloque, cono, deLado, huevo, malla, mover as llevar, vara, veces } from '../lugar/formas.js';
import { GRAVA, casona, conifera, lisa, patio, rotulo } from '../parajes/piezas.js';

const [ANCHO, FONDO, ALTO, ATRAS] = [9.4, 6.4, 5.4, -1.6]; // la casa y lo que se retira
const CUMBRE = ALTO + 2.4;
const MASTIL = { x: -0.4, z: ATRAS, alto: CUMBRE + 6.4 };
const TELA = [4.2, 2.8];

/** Una gallina de perfil, muy digna, en el medio de la tela. */
function gallina(l, x, y, k) {
  l.save();
  l.translate(x, y);
  l.scale(k, k);
  const mancha = (color, hacer) => { l.fillStyle = color; l.beginPath(); hacer(); l.fill(); };
  Object.assign(l, { strokeStyle: '#2a1a12', lineWidth: 5, lineCap: 'round', lineJoin: 'round' });
  // Las patas
  l.strokeStyle = '#e07b1a';
  l.lineWidth = 9;
  l.beginPath();
  for (const p of [-14, 18]) { l.moveTo(p, 58); l.lineTo(p, 96); for (const d of [-16, 0, 16]) { l.moveTo(p, 96); l.lineTo(p + d, 106); } }
  l.stroke();
  // La cola, el cuerpo, el cuello y el ala
  mancha('#7a3d1c', () => { l.moveTo(-50, 20); l.quadraticCurveTo(-112, -8, -98, -66); l.quadraticCurveTo(-78, -40, -72, -62); l.quadraticCurveTo(-56, -34, -44, -48); l.lineTo(-10, 4); });
  mancha('#a9572a', () => l.ellipse(0, 22, 66, 46, -0.08, 0, 7));
  mancha('#a9572a', () => { l.moveTo(18, 0); l.quadraticCurveTo(44, -34, 40, -72); l.lineTo(76, -66); l.quadraticCurveTo(84, 0, 52, 44); });
  mancha('#7a3d1c', () => { l.moveTo(-46, 10); l.quadraticCurveTo(0, -14, 30, 16); l.quadraticCurveTo(4, 58, -34, 42); });
  // La cabeza, con su cresta, el pico y las barbas
  mancha('#d8342b', () => { for (const [a, b, r] of [[42, -104, 12], [58, -111, 14], [74, -102, 12]]) { l.moveTo(a + r, b); l.arc(a, b, r, 0, 7); } });
  mancha('#a9572a', () => l.arc(58, -78, 26, 0, 7));
  mancha('#e8a93a', () => { l.moveTo(80, -88); l.lineTo(112, -76); l.lineTo(80, -66); });
  mancha('#d8342b', () => l.ellipse(80, -52, 8, 14, 0, 0, 7));
  mancha('#fffaf0', () => l.arc(66, -84, 8, 0, 7));
  mancha('#1f1b1a', () => l.arc(68, -84, 4.5, 0, 7));
  l.restore();
}

function crearBandera() {
  const [ancho, alto] = TELA;
  const forma = new T.PlaneGeometry(ancho, alto, 14, 5).translate(ancho / 2, 0, 0);
  const map = lamina(840, 560, (l, w, h) => {
    l.fillStyle = '#c8202f';
    l.fillRect(0, 0, w, h);
    l.fillStyle = '#ffc61e';
    l.fillRect(0, h * 0.25, w, h * 0.5);
    gallina(l, w * 0.47, h * 0.51, 1.75);
  });
  const tela = new T.Mesh(forma, new T.MeshLambertMaterial({ map, side: T.DoubleSide }));
  tela.position.set(MASTIL.x + 0.1, MASTIL.alto - alto / 2 - 0.25, MASTIL.z);
  tela.castShadow = true;
  const sitios = forma.attributes.position;
  const quietos = sitios.array.slice();
  const mover = (t) => {
    for (let i = 0; i < sitios.count; i += 1) {
      const x = quietos[i * 3];
      const suelta = x / ancho; // junto al mástil no se mueve
      sitios.setZ(i, 0.34 * suelta * Math.sin(x * 2.1 - t * 5.2));
      sitios.setY(i, quietos[i * 3 + 1] - 0.16 * suelta ** 2 + 0.05 * suelta * Math.sin(x * 1.4 - t * 4));
    }
    sitios.needsUpdate = true;
    forma.computeVertexNormals();
  };
  return { tela, mover };
}

/** Un altavoz de bocina, de los de las fiestas, que mira a +z. */
const bocina = (x, y, z, giro) => llevar([
  cono(0, 0, 0.35, 0.12, 0.62, 0.9, C.gris, 18, { gx: Math.PI / 2 }), aro(0, 0.45, 0.8, 0.62, 0.05, C.blanco, {}, 20), cono(0, 0.2, -0.2, 0.2, 0.2, 0.5, C.negro, 12, { gx: Math.PI / 2 }), vara([0, -0.7, -0.1], [0, 0.4, -0.1], 0.05, C.negro),
], en(x, y, z, { gy: giro }));

const pelo = (x, y, z, ancho, alto, fondo, giros) => deCabeza(esfera(ancho, alto, fondo, 10, 8), tono('#ffffff'), en(x, y, z, giros), PELO);
/** Melena por los hombros, barba hasta el pecho y una cinta de colores. */
const melenudo = () => [
  ...PEINADOS.melena(), ...[-1, 1].map((k) => pelo(k * 0.155, 1.47, -0.01, 0.062, 0.25, 0.085, { gz: k * 0.1 })), pelo(0, 1.42, -0.14, 0.19, 0.27, 0.075),
  ...bigote(), ...barba(), pelo(0, 1.4, 0.115, 0.1, 0.16, 0.06),
  deCabeza(new T.TorusGeometry(0.178, 0.02, 6, 22), tono('#d8342b'), en(0, 1.715, -0.02, { gx: Math.PI / 2 + 0.12 })), deCabeza(esfera(0.03, 0.03, 0.02, 8, 6), tono('#ffc83d'), en(0, 1.72, 0.165)),
];

/** Él: camisola de colorines, chaleco, un collar y la batuta. */
function crearVecino(barniz) {
  const p = new Persona(barniz, { ropa: '#e8742c', bajo: '#34558a', pelo: '#6b4a2e', gorro: melenudo });
  p.tronco.add(malla([
    ...deLado((k) => [huevo(k * 0.13, 1.14, 0.05, 0.1, 0.27, 0.16, tono('#6b3f1f'), {}, 12)]),
    ...veces(9, (i) => { const a = (i / 8 - 0.5) * 2.2; return [huevo(Math.sin(a) * 0.13, 1.37 - Math.cos(a) * 0.14, 0.17, 0.02, 0.02, 0.02, i % 2 ? C.amarillo : C.cobre, {}, 6)]; }),
  ], barniz));
  p.coger(1, [vara([0, 0, 0], [0, 0.12, 0.62], 0.016, C.blanco, 0.01), huevo(0, 0, 0, 0.035, 0.035, 0.035, C.roble, {}, 8)], barniz);
  p.grupo.scale.setScalar(1.25);
  p.grupo.position.set(3.1, 0.06, 4.3);
  return p;
}

const PASO = 60 / 112; // segundos: al compás de la marcha (compania/marcha.js)

export function* facherito(barniz) {
  const casa = lisa([
    ...llevar(casona(ANCHO, FONDO, ALTO, { pared: tono('#f3dfae'), contras: tono('#2f7d5a') }), en(0, 0, ATRAS)),
    patio(13, 4.6, GRAVA, 0, 3.4), vara([MASTIL.x, CUMBRE - 0.6, MASTIL.z], [MASTIL.x, MASTIL.alto, MASTIL.z], 0.07, C.blanco, 0.05), huevo(MASTIL.x, MASTIL.alto + 0.1, MASTIL.z, 0.16, 0.16, 0.16, C.oro, {}, 10),
    ...bocina(-3.4, CUMBRE - 0.1, ATRAS + 0.3, -0.45), ...bocina(3.2, CUMBRE - 0.1, ATRAS + 0.3, 0.45),
    ...conifera(-6, 2.6, 2.6), ...veces(4, (i) => { const x = -5 + i * 0.75; return [cono(x, 0.06, 5.2, 0.17, 0.24, 0.34, C.ladrillo, 12), huevo(x, 0.56, 5.2, 0.26, 0.2, 0.26, i % 2 ? C.rojo : C.amarillo, {}, 9)]; }),
  ]);
  yield;
  const letrero = rotulo([0, ALTO + 0.42, ATRAS + FONDO / 2 + 1.55], 6.6, 1.05, '#7a1f17', [['EL FACHERITO', 0.54, 0.7, '#ffd23f']]);
  const tabla = malla([bloque(0, ALTO - 0.14, ATRAS + FONDO / 2 + 1.49, 6.8, 1.14, 0.08, C.roble)], barniz);
  yield;
  const bandera = crearBandera();
  yield;
  const el = crearVecino(barniz);
  const sitio = { distancia: Infinity };
  let reloj = 0;
  const [izquierdo, derecho] = el.brazos;
  return {
    cosas: [casa, letrero, tabla, bandera.tela, el.grupo],
    sitio,
    mover(dt, { x, z }) {
      reloj += dt;
      sitio.distancia = Math.hypot(x, z);
      bandera.mover(reloj);
      const { position, rotation } = el.grupo;
      // Marca el paso sin moverse del sitio y lleva la banda con la batuta
      el.mover(dt, { anda: 1 });
      const compas = (reloj / PASO) * Math.PI;
      derecho.rotation.set(-1.35 + 0.45 * Math.sin(compas), 0, 0.35 * Math.cos(compas));
      izquierdo.rotation.set(-0.9 + 0.25 * Math.sin(compas), 0, 0.25);
      const mira = Math.atan2(x - position.x, z - position.z);
      rotation.y += ((sitio.distancia < 70 ? Math.max(-1.1, Math.min(1.1, mira)) : 0) - rotation.y) * (1 - Math.exp(-dt * 4));
    },
  };
}
