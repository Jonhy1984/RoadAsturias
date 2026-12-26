// Dónde cae en el mapa de verdad un punto de una carretera del juego. Solo cuentas, sin pantalla.
// En las fichas, x son metros hacia el este y z, hacia el sur. Cada una cuenta desde su propio origen, así que se mide
// desde una rotonda que se sabe dónde está: todas pasan por una de estas, y es la misma en todas.
const CONOCIDAS = { 'El Molinón': { lat: 43.5372, lon: -5.6386 }, Arriondas: { lat: 43.39005, lon: -5.18578 } };
// Metros por grado con los que se hicieron las fichas
const [POR_LATITUD, POR_LONGITUD] = [111000, Math.cos((43.45 * Math.PI) / 180) * 111320];

const referencias = new WeakMap(); // de cada ficha, la rotonda desde la que se mide

function referencia(ficha) {
  if (!referencias.has(ficha)) referencias.set(ficha, Object.keys(CONOCIDAS).map((nombre) => ficha.rotondas?.find((r) => r.nombre === nombre)).find(Boolean) ?? null);
  return referencias.get(ficha);
}

/** { lat, lon } en grados del punto { x, z } de esa ficha, o null si no se puede saber. */
export function enElMapa(ficha, { x, z }) {
  const rotonda = referencia(ficha);
  if (!rotonda) return null;
  const { lat, lon } = CONOCIDAS[rotonda.nombre];
  return { lat: lat - (z - rotonda.z) / POR_LATITUD, lon: lon + (x - rotonda.x) / POR_LONGITUD };
}
