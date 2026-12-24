// La casa de la familia: dónde está, cómo se llama y cómo son los dos que viven en ella.

/**
 * rotonda: el nombre de una; dx y dz, los metros de ella a la casa, al este y al sur; giro, hacia dónde mira, en radianes.
 * Los colores, como '#aabbcc'. Con «dentro», la ropa es una chaqueta abierta sobre un jersey de ese color.
 */
export const LA_CASA = {
  rotulo: 'LA HUERTA', rotonda: 'Colunga', dx: 3121, dz: 1636.2, giro: -0.477,
  el: { nombre: 'César', ropa: '#8f2230', dentro: null, bajo: '#6f7a6c', pelo: '#a9a8a4', gorro: 'calvo', barba: 'perilla', gafas: 'caidas' },
  ella: { nombre: 'Maribel', ropa: '#9a8cc8', dentro: '#f4f1ea', bajo: '#3b3f52', pelo: '#3a302c', gorro: 'ondas', barba: 'no', gafas: 'no' },
};
/** Lo que ocupa. */
export const MEDIDAS = { ancho: 28, fondo: 15, alto: 14 };

/** La casa como un monumento más, con las medidas de esa carretera, o null si no pasa por delante. */
export function casaDe(via, datos = LA_CASA) {
  const r = via.rotondas.find(({ nombre }) => nombre === datos.rotonda);
  if (!r) return null;
  const [x, z] = [r.x + datos.dx, r.z + datos.dz];
  const { d, i } = via.linea.mirar(x, z, 60, via.alturas);
  if (d > 45 || d < MEDIDAS.fondo / 2 + 10.5 || i >= via.ficha.x.length) return null;
  return { que: 'casa', x, z, giro: datos.giro, cerca: d - MEDIDAS.fondo / 2, ...MEDIDAS, s: i * via.paso };
}
