// Los sitios de verdad que hay junto a la carretera, puestos donde están. Solo números. Los modelos, en modelos.js.
import { REFERENCIAS } from '../lugar/sitios.js';

/**
 * «x» y «z», en metros desde El Molinón; el giro, hacia dónde mira; «cerca», del eje de la carretera a su frente; «s», el metro más cercano.
 * «baja», lo que se hunde la explanada respecto al prau; «suelto», que se queda en el monte tal como está y se ve de lejos; «hasta», a cuántos metros de la carretera aún se pone.
 */
const sitio = (que, x, z, giro, cerca, [ancho, fondo, alto], mas = {}) => ({ que, x, z, giro, cerca, ancho, fondo, alto, ...mas });
export const PARAJES = [
  sitio('horreo', 36495.0, 8201.4, 1.341, 12, [16, 12, 8]),
  sitio('casaCarlos', 36521.8, 8135.9, 1.059, 12, [22, 12, 9]),
  sitio('gasolinera', 44305.4, 8072.0, 0.593, 13, [36, 20, 8]),
  sitio('gasolinera', 7504.2, 18236.9, 2.597, 13, [36, 20, 8], { cual: 2 }), // la de pasado Lieres, a la derecha según se va a Nava
  sitio('palacio', 5118.2, 17631.2, -0.370, 8.5, [32, 43, 13]), // el de Lieres, con su capilla delante, donde el mapa pone los dos (../solares.js)
  sitio('santuario', 7349.7, 17452.8, -0.210, 560, [38, 20, 19], { suelto: true, hasta: 1500 }), // el del Remediu, en su alto
  sitio('explanada', 37049.3, 16210.5, 1.177, 28, [60, 20, 8], { baja: 4.6 }),
  sitio('queseria', 36027.1, 15515.7, 1.910, 12, [44, 26, 14]),
  sitio('mirador', 35924.5, 10961.3, -2.553, 11, [46, 30, 14]),
  sitio('antena', 36371.3, 10418.4, 2.4, 150, [10, 10, 64], { suelto: true }),
  sitio('cantera', 35361.2, 9681.3, -0.746, 12, [62, 26, 28]),
  sitio('casaPancho', 33360.7, 7780.7, 2.323, 12, [26, 14, 9]),
];

/** Los que caen junto a esa carretera, con las medidas de su ficha. */
export function parajesDe(via) {
  const rotonda = via.rotondas.find((r) => REFERENCIAS[r.nombre]);
  if (!rotonda) return [];
  const [ox, oz] = REFERENCIAS[rotonda.nombre];
  const { x: xs, z: zs } = via.ficha;
  return PARAJES.flatMap((m) => {
    const suyo = { ...m, x: m.x - ox + rotonda.x, z: m.z - oz + rotonda.z };
    let [d, i] = [Infinity, 0];
    for (let k = 0; k < xs.length; k += 2) {
      const dist = Math.hypot(xs[k] - suyo.x, zs[k] - suyo.z);
      if (dist < d) [d, i] = [dist, k];
    }
    return d > m.cerca + m.fondo / 2 + (m.suelto ? m.hasta ?? 5000 : 5) ? [] : [{ ...suyo, s: i * via.paso }];
  });
}
