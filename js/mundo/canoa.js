// La canoa gigante de la rotonda de Arriondas, de donde salen las del Sella. De madera pintada, como los demás juguetes.
// Va atravesada, a lo largo de X, con la proa algo levantada. Medidas en metros.
import * as T from '../terceros/three.module.min.js';
import { bola, curvo, ensamblar, palo, pintura, tono } from '../dibujo/juguete.js';
import { en } from '../dibujo/piezas.js';
import { esfera, mezclar, superficie, torneado } from '../dibujo/torno.js';

const ROJO = tono('#d8342b');
const CREMA = tono('#fff3d6');
const AMARILLO = tono('#ffc83d');
const MADERA = tono('#c08a4a');
const CLARA = tono('#e0b878');
const PIEDRA = tono('#c9c2b2');
const LARGO = 10;

// Media manga, borda y quilla según lo lejos que se esté del centro: 0 en medio y 1 en las puntas
const manga = (t) => 0.95 * (1 - Math.abs(t) ** 2.6) + 0.02;
const borda = (t) => 0.95 + 0.75 * Math.abs(t) ** 3.2;
const quilla = (t) => 0.95 * Math.abs(t) ** 7;

/** El casco, por fuera o por dentro. «mengua» lo encoge para que tenga grueso. */
const casco = (mengua, porDentro) => superficie((u, v) => {
  const t = mezclar(-1, 1, v);
  const a = (porDentro ? u : 1 - u) * Math.PI;
  const alto = borda(t);
  const fondo = Math.min(alto - 0.02, quilla(t) + mengua);
  return [t * (LARGO / 2 - mengua), alto - (alto - fondo) * Math.sin(a) ** 0.75, Math.cos(a) * Math.max(0.01, manga(t) - mengua)];
}, 28, 48);

function pala([x, z], giro) {
  const m = new T.Matrix4().makeRotationZ(giro).setPosition(x, 0, z);
  const pieza = ([forma, color, matriz]) => [forma, color, matriz ? m.clone().multiply(matriz) : m];
  return [
    pieza(palo([0, 0, 0], [0, 5.6, 0], 0.07, 0.07, CLARA)),
    ...[0.1, 5.5].map((y) => pieza([esfera(0.3, 0.75, 0.07), AMARILLO, en(0, y, 0)])),
  ];
}

function forma() {
  const pintada = (p) => (borda(p.x / (LARGO / 2)) - p.y < 0.24 ? CREMA : ROJO);
  const cantos = [-1, 1].map((lado) => [curvo(Array.from({ length: 17 }, (_, i) => {
    const t = mezclar(-1, 1, i / 16);
    return [t * (LARGO / 2), borda(t), lado * manga(t)];
  }), () => 0.065, 60, 8), MADERA]);
  const asientos = [-0.42, 0, 0.42].map((t) => palo([t * (LARGO / 2), 0.72, -manga(t) * 0.95], [t * (LARGO / 2), 0.72, manga(t) * 0.95], 0.13, 0.13, CLARA));
  return ensamblar([
    [casco(0, false), pintada],
    [casco(0.07, true), CLARA],
    ...cantos,
    ...asientos,
    ...[-1, 1].map((x) => bola(0.12, AMARILLO, en(x * (LARGO / 2), borda(1), 0))),
  ]);
}

const pies = () => ensamblar([
  // Dos apoyos de piedra y dos palas cruzadas detrás
  ...[-2.3, 2.3].map((x) => [torneado(-2.2, x > 0 ? 2.35 : 1.5, (v) => mezclar(0.62, 0.34, v), { vueltas: 28, anillos: 16 }), PIEDRA, en(x, 0, 0)]),
  ...pala([-1.9, -1.35], -0.62),
  ...pala([1.9, -1.55], 0.62),
]);

/** @param largo metros de punta a punta */
export function crearCanoa(largo = LARGO) {
  const material = pintura(0.3);
  const barca = new T.Mesh(forma(), material);
  barca.position.y = 1.75;
  barca.rotation.z = 0.19;
  const conjunto = new T.Group();
  conjunto.add(barca, new T.Mesh(pies(), material));
  conjunto.children.forEach((o) => { o.castShadow = true; });
  conjunto.scale.setScalar(largo / LARGO);
  return conjunto;
}
