// Cuál es el siguiente al moverse con las flechas. Solo cuentas, sin pantalla.
const FILA = 30; // píxeles que puede variar la altura dentro de una fila

/** Lo que falta para que dos tramos se toquen; 0 si ya se pisan. */
const hueco = (a1, a2, b1, b2) => Math.max(0, b1 - a2, a1 - b2);
const medio = (a, b) => (a + b) / 2;
/** Si dos cajas están una al lado de la otra: comparten al menos un tercio de la altura de la más baja. */
const mismaFila = (a, b) => Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > Math.min(a.bottom - a.top, b.bottom - b.top) / 3;

/**
 * El sitio, de la lista, al que se va desde una caja en esa dirección, o -1 si no hay.
 * Las cajas, como las de getBoundingClientRect.
 */
export function vecino(desde, cajas, flecha) {
  const sentido = flecha === 'ArrowRight' || flecha === 'ArrowDown' ? 1 : -1;
  const tumbado = flecha === 'ArrowLeft' || flecha === 'ArrowRight';
  const [ini, fin] = tumbado ? ['left', 'right'] : ['top', 'bottom'];
  const sitios = cajas.map((caja, i) => ({ caja, i, lejos: Math.max(0, sentido > 0 ? caja[ini] - desde[fin] : desde[ini] - caja[fin]) }))
    .filter(({ caja }) => mismaFila(desde, caja) === tumbado && sentido * (medio(caja[ini], caja[fin]) - medio(desde[ini], desde[fin])) > 1);
  if (!sitios.length) return -1;
  // A los lados, al siguiente de la misma fila. Arriba y abajo, a la fila de al lado: al que quede enfrente, y si hay varios, al primero
  const coste = ({ caja, lejos }) => (tumbado ? lejos : hueco(desde.left, desde.right, caja.left, caja.right) + Math.abs(caja.left - desde.left) / 10);
  const primera = Math.min(...sitios.map((s) => s.lejos)) + FILA;
  return sitios.filter((s) => tumbado || s.lejos <= primera).reduce((a, b) => (coste(b) < coste(a) ? b : a)).i;
}

/** El más cercano a una caja, en cualquier dirección, o -1. */
export function cercano(desde, cajas) {
  let mejor = -1;
  let menos = Infinity;
  cajas.forEach((caja, i) => {
    const cuesta = Math.hypot(medio(caja.left, caja.right) - medio(desde.left, desde.right), medio(caja.top, caja.bottom) - medio(desde.top, desde.bottom));
    if (cuesta < menos) { menos = cuesta; mejor = i; }
  });
  return mejor;
}
