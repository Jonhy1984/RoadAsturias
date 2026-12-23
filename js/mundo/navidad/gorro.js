// El gorro colorado, con su vuelta de borra y su borla. Vale para personas y, más grande, para vacas.
import { curvo, tono } from '../../dibujo/juguete.js';
import { en } from '../../dibujo/piezas.js';
import { esfera, redondeo, torneado } from '../../dibujo/torno.js';

export const [COLORADO, NIEVE] = ['#cf2a27', '#fffdf6'].map(tono);

/** Las piezas del gorro, con el [0, 0, 0] en el medio de la vuelta: caben en una cabeza de 17 centímetros de radio. */
export const partesDeGorro = (matriz = en()) => [
  [torneado(-0.045, 0.045, (v) => 0.198 * redondeo(v, 0.3, 0.3) ** 0.25, { vueltas: 18, anillos: 6 }), NIEVE, matriz.clone()],
  // Cae hacia un lado y un poco atrás
  [curvo([[0, 0, 0], [0.01, 0.12, -0.01], [0.06, 0.24, -0.04], [0.17, 0.27, -0.09], [0.25, 0.19, -0.12]], (t) => 0.178 * (1 - 0.82 * t), 14, 14), COLORADO, matriz.clone()],
  [esfera(0.058, 0.058, 0.058, 12, 8), NIEVE, matriz.clone().multiply(en(0.265, 0.155, -0.125))],
];
