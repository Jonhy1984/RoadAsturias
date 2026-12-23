// La bici: de tubos aerodinámicos y llantas altas. Si no se dice otra cosa, negra y con letras tornasoladas. Los ejes, como en el ciclista.
import * as T from '../terceros/three.module.min.js';
import { bola, caja, en, lamina, LETRA, perfil, pieza, tubo } from './piezas.js';

export const RUEDA = 0.34;
export const EJE_TRASERO = [0, RUEDA, -0.43];
export const EJE_DELANTERO = [0, RUEDA, 0.6];
export const PEDALIER = [0, 0.29, 0];

const CARBONO = '#2b303a';
const NEGRO_CLARO = '#3c434f';
const GOMA = '#15181d';
const PLATA = '#c3ccd6';
const BLANCO = '#fffdf6';

export const PIPA_ALTA = [0, 0.9, 0.43];
export const PIPA_BAJA = [0, 0.73, 0.49];
export const NUDO_SILLIN = [0, 0.8, -0.155];

// ---------- Letras que cambian de color con la luz ----------

const tornasol = new T.MeshBasicMaterial({ alphaTest: 0.5 });
tornasol.onBeforeCompile = (programa) => {
  programa.fragmentShader = programa.fragmentShader.replace(
    '#include <map_fragment>',
    `#include <map_fragment>
    diffuseColor.rgb = 0.74 + 0.3 * cos(6.283 * (vMapUv.x * 0.9 + gl_FragCoord.x * 0.0011 + gl_FragCoord.y * 0.0017 + vec3(0.0, 0.33, 0.67)));`,
  );
};

/** Letras pegadas en los dos lados de un tubo, de «a» a «b» leído por el lado de los platos. Sin color, cambian con la luz. */
export function rotular(texto, a, b, separacion, alto, alReves, color = null) {
  const de = new T.Vector3(...a);
  const hasta = new T.Vector3(...b);
  const largo = de.distanceTo(hasta);
  const material = color ? new T.MeshBasicMaterial({ alphaTest: 0.5, color }) : tornasol.clone();
  if (!color) material.onBeforeCompile = tornasol.onBeforeCompile;
  material.map = lamina(512, 96, (l, w, h) => {
    l.clearRect(0, 0, w, h);
    l.fillStyle = '#fff';
    l.font = `900 98px ${LETRA}`;
    l.textAlign = 'center';
    l.textBaseline = 'middle';
    // Se estira a lo que mida el tubo
    const mide = l.measureText(texto).width;
    l.setTransform(w / mide, 0, 0, 1.2, w / 2, h / 2 + 6);
    l.fillText(texto, 0, 0);
  });
  const grupo = new T.Group();
  for (const lado of [-1, 1]) {
    const cara = new T.Vector3(lado, 0, 0);
    const avance = hasta.clone().sub(de).normalize();
    if (lado > 0 && !alReves) avance.negate();
    const letras = new T.Mesh(new T.PlaneGeometry(largo, alto), material);
    letras.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(avance, cara.clone().cross(avance), cara));
    letras.position.copy(de).add(hasta).multiplyScalar(0.5);
    letras.position.x = separacion * lado;
    grupo.add(letras);
  }
  return grupo;
}

/** Punto a esa parte del camino entre «a» y «b». */
export const enmedio = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

// ---------- Las piezas ----------

const letrasNegra = () => [
  rotular('FACTOR', enmedio(PEDALIER, PIPA_BAJA, 0.16), enmedio(PEDALIER, PIPA_BAJA, 0.86), 0.0265, 0.07),
  rotular('OSTRO', enmedio(NUDO_SILLIN, PEDALIER, 0.32), enmedio(NUDO_SILLIN, PEDALIER, 0.6), 0.0235, 0.036, true),
];
// La botella de sidra, en el sitio del bidón
const sidra = () => [
  tubo([0, 0.41, 0.042], [0, 0.545, 0.001], 0.036, '#2f8f4e'), tubo([0, 0.565, -0.005], [0, 0.63, -0.025], 0.017, '#2f8f4e'),
  tubo([0, 0.64, -0.028], [0, 0.655, -0.033], 0.019, '#c98a4b'),
];

/**
 * @param pintura cómo va pintada, o nada para la negra. tubos, manillar, tija y sillin son colores; bidon y adornos dan
 *   formas sueltas (los adornos, sin contorno) y letras, lo que se pega encima.
 */
export function crearCuadro(tinta, { tubos: NEGRO = CARBONO, manillar = NEGRO, tija = NEGRO_CLARO, sillin = GOMA, bidon = sidra, adornos, letras } = { letras: letrasNegra }) {
  const partes = [
    perfil(PIPA_BAJA, PEDALIER, 0.024, 0.046, NEGRO), perfil(PIPA_ALTA, NUDO_SILLIN, 0.02, 0.025, NEGRO),
    perfil(NUDO_SILLIN, PEDALIER, 0.021, 0.034, NEGRO), perfil(PIPA_ALTA, PIPA_BAJA, 0.026, 0.042, NEGRO),
    // Tija y sillín
    perfil(NUDO_SILLIN, [0, 0.87, -0.19], 0.015, 0.028, tija),
    bola(0.1, sillin, en(0, 0.893, -0.265, { sx: 0.82, sy: 0.3, sz: 0.85 })), tubo([0, 0.9, -0.22], [0, 0.893, -0.04], 0.026, sillin),
    // Manillar de una pieza, con el ciclocomputador
    perfil(PIPA_ALTA, [0, 0.985, 0.445], 0.022, 0.03, manillar), perfil([0, 0.99, 0.44], [0, 0.995, 0.54], 0.024, 0.018, manillar),
    [new T.CapsuleGeometry(0.02, 0.34, 3, 10), manillar, en(0, 0.995, 0.545, { gz: Math.PI / 2, sx: 0.75, sz: 1.3 })],
    caja(0.055, 0.018, 0.085, GOMA, en(0, 1.012, 0.625, { gx: 0.25 })), caja(0.042, 0.006, 0.06, '#bfe6f5', en(0, 1.024, 0.627, { gx: 0.25 })),
    ...bidon(),
    // Cadena, piñones y cambio, por la derecha
    tubo([-0.06, PEDALIER[1] + 0.082, 0.0], [-0.055, RUEDA + 0.042, EJE_TRASERO[2]], 0.006, PLATA, 5),
    tubo([-0.06, PEDALIER[1] - 0.082, 0.0], [-0.055, 0.225, -0.4], 0.006, PLATA, 5),
    tubo([-0.055, 0.225, -0.4], [-0.055, 0.3, -0.385], 0.006, PLATA, 5),
    perfil([-0.062, 0.31, -0.43], [-0.062, 0.23, -0.4], 0.014, 0.02, NEGRO_CLARO), bola(0.024, PLATA, en(-0.058, 0.225, -0.4, { sx: 0.4 })),
  ];
  for (const lado of [-1, 1]) {
    partes.push(
      // Vainas bajas y tirantes, que en esta bici nacen a media altura
      perfil([0.055 * lado, RUEDA, EJE_TRASERO[2]], [0.035 * lado, PEDALIER[1] + 0.005, -0.05], 0.012, 0.018, NEGRO),
      perfil([0.055 * lado, RUEDA, EJE_TRASERO[2]], [0.03 * lado, 0.645, -0.13], 0.01, 0.015, NEGRO),
      perfil([0.04 * lado, 0.72, 0.495], [0.05 * lado, RUEDA, EJE_DELANTERO[2]], 0.015, 0.03, NEGRO),
      // Curva del manillar, goma y maneta
      tubo([0.17 * lado, 0.995, 0.545], [0.2 * lado, 0.995, 0.585], 0.018, GOMA), tubo([0.2 * lado, 0.995, 0.585], [0.2 * lado, 0.96, 0.645], 0.018, GOMA),
      tubo([0.2 * lado, 0.96, 0.645], [0.2 * lado, 0.895, 0.645], 0.018, GOMA), tubo([0.2 * lado, 0.895, 0.645], [0.2 * lado, 0.855, 0.595], 0.018, GOMA),
      tubo([0.2 * lado, 0.855, 0.595], [0.2 * lado, 0.85, 0.52], 0.018, GOMA),
      tubo([0.2 * lado, 0.995, 0.6], [0.2 * lado, 1.015, 0.7], 0.0185, GOMA), tubo([0.2 * lado, 1.018, 0.7], [0.2 * lado, 1.06, 0.722], 0.017, GOMA),
      perfil([0.2 * lado, 1.02, 0.722], [0.212 * lado, 0.9, 0.7], 0.006, 0.01, NEGRO_CLARO),
    );
  }
  const cuadro = pieza(partes, tinta, adornos?.());
  if (letras) cuadro.add(...letras());
  return cuadro;
}

/** @param letras lo que va pegado en la llanta, en vez de los dos vinilos */
export function crearRueda(tinta, trasera, letras = null) {
  const tumbada = (escala = 1) => en(0, 0, 0, { gy: Math.PI / 2, sz: escala });
  const partes = [
    [new T.TorusGeometry(RUEDA - 0.018, 0.018, 8, 40), GOMA, tumbada()],
    // Llanta alta de carbono
    [new T.TorusGeometry(0.277, 0.043, 8, 40), NEGRO_CLARO, tumbada(0.4)],
    tubo([-0.05, 0, 0], [0.05, 0, 0], 0.02, CARBONO),
    // El disco de freno, a la izquierda
    [new T.TorusGeometry(0.066, 0.009, 5, 24), PLATA, en(0.036, 0, 0, { gy: Math.PI / 2, sz: 0.4 })],
  ];
  for (let i = 0; i < 20; i += 1) {
    const a = (i * Math.PI) / 10;
    partes.push([new T.CylinderGeometry(0.0022, 0.0022, 0.23, 4), PLATA, en(0, Math.cos(a) * 0.125, Math.sin(a) * 0.125, { gx: a })]);
  }
  // Dos vinilos claros en la llanta, para que se vea girar
  for (const giro of letras ? [] : [0.3, 0.3 + Math.PI]) {
    partes.push([new T.TorusGeometry(0.28, 0.012, 5, 10, 0.55), BLANCO, tumbada(1.62).multiply(en(0, 0, 0, { gz: giro }))]);
  }
  if (trasera) partes.push([new T.CylinderGeometry(0.03, 0.052, 0.035, 16), PLATA, en(-0.04, 0, 0, { gz: -Math.PI / 2 })]);
  const rueda = pieza(partes, tinta);
  if (letras) rueda.add(...letras());
  return rueda;
}

export function crearBielas(tinta) {
  const BIELA = 0.17;
  const plato = (radio, grosor, color, x) => [new T.CylinderGeometry(radio, radio, grosor, 24), color, en(x, 0, 0, { gz: Math.PI / 2 })];
  const partes = [plato(0.09, 0.012, PLATA, -0.06), plato(0.062, 0.016, GOMA, -0.06), plato(0.03, 0.03, NEGRO_CLARO, -0.066)];
  for (const lado of [-1, 1]) {
    const y = -BIELA * lado; // la biela derecha (x negativa) apunta arriba con ángulo 0
    partes.push(
      perfil([0.078 * lado, 0, 0], [0.084 * lado, y, 0], 0.012, 0.02, CARBONO),
      tubo([0.09 * lado, y, 0], [0.15 * lado, y, 0], 0.018, NEGRO_CLARO),
    );
  }
  return pieza(partes, tinta);
}
