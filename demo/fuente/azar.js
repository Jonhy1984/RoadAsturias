// Azar siempre igual, para que el sitio salga idéntico todos los días. Las cuentas son las del juego (js/mundo/paisaje.js).
export function dado(semilla) {
  let n = semilla | 0;
  return () => {
    n = (n + 0x6d2b79f5) | 0;
    let t = Math.imul(n ^ (n >>> 15), 1 | n);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const suerte = (i, j, k = 0) => dado(Math.imul(i, 73856093) ^ Math.imul(j, 19349663) ^ Math.imul(k, 83492791))();
