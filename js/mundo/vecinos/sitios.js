// Los vecinos de broma de la carretera y sus rincones: dónde está cada cosa o por dónde andan. Solo números. Personajes y casas, inventados.
import { puertosDe } from '../puertos.js';
import { REFERENCIAS } from '../lugar/sitios.js';

/** Como los monumentos: «x» y «z», en metros desde El Molinón; el giro, hacia dónde mira; «cerca», del eje de la carretera a su frente. */
export const VECINOS = [
  { que: 'facherito', x: -4664.5, z: 7583.2, giro: 1.656, cerca: 13, ancho: 14, fondo: 11, alto: 14 },
  { que: 'biciDorada', x: -3724.1, z: 11830.1, giro: 0.312, cerca: 6.8, ancho: 7, fondo: 4.4, alto: 8 },
];

/** Los que caen junto a esa carretera, con las medidas de su ficha. */
export function vecinosDe(via) {
  const rotonda = via.rotondas.find((r) => REFERENCIAS[r.nombre]);
  if (!rotonda) return [];
  const [ox, oz] = REFERENCIAS[rotonda.nombre];
  return VECINOS.flatMap((v) => {
    const suyo = { ...v, x: v.x - ox + rotonda.x, z: v.z - oz + rotonda.z };
    const { d, i } = via.linea.mirar(suyo.x, suyo.z, 60, via.alturas);
    return d > v.cerca + v.fondo / 2 + 4 || i >= via.ficha.x.length ? [] : [{ ...suyo, s: i * via.paso }];
  });
}

const CIMA = 90; // metros que se dejan hasta lo alto, que ahí está la afición
/** Por dónde pasea el andarín: [desde, hasta], en metros de la carretera, o null si no pasa por ella. */
export function paseoDe(via) {
  const casa = vecinosDe(via).find((v) => v.que === 'facherito');
  const puerto = casa && puertosDe(via).find((p) => p.nombre === 'Alto de la Madera');
  if (!puerto) return null;
  const { cima } = puerto;
  return casa.s < cima ? [casa.s + 60, cima - CIMA] : [cima + CIMA, casa.s - 60];
}
