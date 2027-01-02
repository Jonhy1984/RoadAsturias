// Por dónde anda el sol en un sitio y a una hora. Solo cuentas: se equivoca en menos de medio grado, de sobra para pintar.
const RAD = Math.PI / 180;

/** @param fecha Date; @returns { alto, giro } en radianes: lo que levanta del horizonte (negativo, ya se ha puesto) y el rumbo del juego, 0 al sur y positivo al este */
export function dondeSol(fecha, lat = 43.5, lon = -5.65) {
  const d = fecha.getTime() / 86400000 - 10957.5; // días desde el mediodía del 1 de enero de 2000
  const g = (357.529 + 0.98560028 * d) * RAD;
  const q = 280.459 + 0.98564736 * d;
  const l = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD;
  const e = (23.439 - 0.00000036 * d) * RAD;
  const ascension = Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l));
  const declina = Math.asin(Math.sin(e) * Math.sin(l));
  const hora = ((280.46061837 + 360.98564736629 * d + lon) % 360) * RAD - ascension;
  const f = lat * RAD;
  const alto = Math.asin(Math.sin(f) * Math.sin(declina) + Math.cos(f) * Math.cos(declina) * Math.cos(hora));
  const este = -Math.cos(declina) * Math.sin(hora);
  const norte = Math.sin(declina) * Math.cos(f) - Math.cos(declina) * Math.sin(f) * Math.cos(hora);
  return { alto, giro: Math.atan2(este, -norte) };
}
