// El calendario de las fiestas: qué días se adornan las carreteras y con qué. Se mira la fecha del ordenador.
// Una fiesta nueva es una línea en FIESTAS y su módulo, con dos funciones que trabajan a ratos (con «yield»):
//   repartir(via, casas, toca) → { pisado, … }: dónde va cada cosa, solo con números. En «pisado», [{ x, z }], no nace nada.
//   crear(via, casas, reparto) → [{ grupo, mover, centro, lejos }]: lo que se dibuja.
// Y, si quiere, gorro(): lo que llevan las vacas en vez del casco.

/** De cada cosa, el primer día y el último, [mes, día], los dos incluidos. Pueden ir de un año a otro. */
export const FIESTAS = [
  {
    nombre: 'navidad',
    cosas: { luces: [[12, 8], [1, 6]], gorros: [[12, 8], [1, 6]], papaNoel: [[12, 20], [12, 25]], reyes: [[1, 2], [1, 6]] },
    traer: () => import('./navidad/navidad.js'),
  },
];

const enOrden = ([mes, dia]) => mes * 100 + dia;

/** Si ese día cae entre los dos. */
export function cae(fecha, [desde, hasta]) {
  const [hoy, a, b] = [[fecha.getMonth() + 1, fecha.getDate()], desde, hasta].map(enOrden);
  return a <= b ? hoy >= a && hoy <= b : hoy >= a || hoy <= b;
}

/** Las fiestas de ese día: [{ nombre, toca, traer }], con lo que toca de cada una en «toca». */
export function fiestasDe(fecha) {
  return FIESTAS
    .map(({ nombre, cosas, traer }) => ({ nombre, traer, toca: new Set(Object.keys(cosas).filter((c) => cae(fecha, cosas[c]))) }))
    .filter(({ toca }) => toca.size);
}

/** Carga lo de hoy. Los días normales no se descarga nada; y si algo no llega, se rueda sin ello. */
export async function traerFiestas(fecha = new Date()) {
  const traidas = await Promise.all(fiestasDe(fecha).map(async ({ toca, traer }) => {
    try { return { toca, ...await traer() }; } catch { return null; }
  }));
  return traidas.filter(Boolean);
}
