// La gente que anda por la orilla: los que pasean por la senda, los peregrinos del Camino y los guajes de los merenderos.
import * as T from '../../terceros/three.module.min.js';
import { CARBON } from '../adornos-piezas.js';
import { gorra, nuca, paja } from '../aficionados-cuerpo.js';
import { Persona } from '../../dibujo/bromas/gente.js';
import { ensamblar, palo, tono } from '../../dibujo/juguete.js';
import { en } from '../../dibujo/piezas.js';
import { esfera } from '../../dibujo/torno.js';

const [ROPAS, BAJOS, PELOS] = [
  ['#d8342b', '#1f5fa8', '#3f9b3c', '#e8742c', '#a44bb0', '#22a7a0', '#ffc83d', '#e9e4da'],
  ['#4a4f45', '#34558a', '#3c4250', '#6d5b48', '#2f3b4a'], ['#3a2618', '#8a4a22', '#1d1712', '#d9ab58', '#e9e4da'],
];
const de = (lista, i) => lista[i % lista.length];

/** Uno que sale a andar: cada número, uno distinto. */
export function paseante(i, barniz) {
  const mujer = i % 2 === 1;
  return new Persona(barniz, { mujer, saya: false, sonrie: true, gorro: mujer ? 'coleta' : i % 4 ? () => [...gorra(), ...nuca()] : 'boina', gafas: i % 3 ? null : 'sol', ropa: de(ROPAS, i * 3 + 1), bajo: de(BAJOS, i), pelo: de(PELOS, i * 2 + 1) });
}

const bordon = () => [palo([0, -0.95, 0.02], [0, 0.72, 0], 0.024, 0.02, tono('#7d5230')), [esfera(0.05, 0.085, 0.05, 10, 8), tono('#c9952f'), en(0.03, 0.55, 0.03)], [esfera(0.034, 0.05, 0.034, 8, 6), tono('#c9952f'), en(0.03, 0.66, 0.03)]];
const VIEIRA = tono('#fffaf0');
/** La mochila, con su esterilla y la vieira colgando. */
const mochila = (color) => [
  [new T.BoxGeometry(0.36, 0.5, 0.2, 2, 2, 2), tono(color), en(0, 1.17, -0.28)], [new T.BoxGeometry(0.28, 0.2, 0.08), tono('#3a3d45'), en(0, 1.06, -0.4)], [new T.CylinderGeometry(0.075, 0.075, 0.46, 12), tono('#2a86e0'), en(0, 1.48, -0.26, { gz: Math.PI / 2 })],
  ...[-1, 1].map((k) => palo([k * 0.13, 1.38, -0.2], [k * 0.14, 1.36, 0.14], 0.026, 0.026, tono(color))),
  // La concha: un abanico de gajos
  ...[-2, -1, 0, 1, 2].map((a) => [esfera(0.022, 0.085, 0.018, 8, 6), VIEIRA, en(Math.sin(a * 0.34) * 0.06, 1.2 + Math.cos(a * 0.34) * 0.055, -0.4, { gz: -a * 0.34 })]), [esfera(0.03, 0.022, 0.02, 8, 6), VIEIRA, en(0, 1.14, -0.4)],
];

/** Un peregrino: sombrero de paja, mochila con la vieira y bordón. */
export function peregrino(i, barniz) {
  const mujer = i % 2 === 0;
  const p = new Persona(barniz, { mujer, saya: false, sonrie: i % 3 !== 0, gorro: () => [...paja(), ...nuca(mujer)], ropa: de(ROPAS, i * 5 + 2), bajo: de(BAJOS, i + 1), pelo: de(PELOS, i) });
  p.coger(1, bordon(), barniz);
  const carga = new T.Mesh(ensamblar(mochila(de(['#d8342b', '#3f9b3c', '#e8742c', '#1f5fa8'], i))), barniz);
  carga.castShadow = true;
  p.grupo.add(carga);
  return p;
}

export function guaje(i, barniz) {
  const p = new Persona(barniz, { mujer: i % 2 === 1, saya: false, sonrie: true, gorro: i % 2 ? 'coleta' : 'nada', ropa: de(ROPAS, i * 3), bajo: de(BAJOS, i + 1), pelo: de(PELOS, i) });
  p.grupo.scale.setScalar(0.62);
  return p;
}

/** Unos guajes que corren en corro detrás de un balón. @returns {{ cosas, mover }} */
export function corro(cuantos, radio, barniz) {
  const guajes = Array.from({ length: cuantos }, (_, i) => guaje(i + 1, barniz));
  const balon = new T.Mesh(ensamblar([[esfera(0.16, 0.16, 0.16, 16, 12), (p) => (Math.sin(p.x * 34) * Math.sin(p.y * 34) * Math.sin(p.z * 34) > 0.22 ? CARBON : VIEIRA)]]), barniz);
  balon.castShadow = true;
  let vuelta = 0;
  return {
    cosas: [...guajes.map((g) => g.grupo), balon],
    mover(dt) {
      vuelta += (dt * 2.1) / radio;
      const r = (a) => radio * (1 + 0.22 * Math.sin(a * 2.3 + vuelta * 0.7));
      guajes.forEach((g, i) => {
        const a = vuelta - 0.75 - i * 0.8 - 0.12 * Math.sin(vuelta * 3 + i * 2);
        g.grupo.position.set(Math.sin(a) * r(a), 0, Math.cos(a) * r(a));
        g.grupo.rotation.y = a + Math.PI / 2;
        g.mover(dt, { anda: 1.7, saluda: i === 1 });
      });
      balon.position.set(Math.sin(vuelta) * r(vuelta), 0.16 + 0.35 * Math.abs(Math.sin(vuelta * 5)), Math.cos(vuelta) * r(vuelta));
      balon.rotation.x = vuelta * 9;
    },
  };
}

/** Para verlos en el estudio. */
export function muestra(que, barniz) {
  const grupo = new T.Group();
  const gente = [0, 1, 2, 3].map((i) => ({ paseante, peregrino, guaje })[que](i, barniz));
  gente.forEach((p, i) => { p.grupo.position.x = i * 1.1 - 1.6; p.grupo.rotation.y = i === 2 ? Math.PI : 0.3; grupo.add(p.grupo); });
  return { grupo, mover: (dt) => gente.forEach((p) => p.mover(dt, { anda: 1.2 })) };
}
