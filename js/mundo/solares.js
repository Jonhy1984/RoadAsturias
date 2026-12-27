// Casas del mapa que se quitan porque en su sitio va otra cosa. Solo números.

/** El medio de cada una, en metros desde El Molinón: al este y al sur. */
const SOLARES = [
  [-4656.6, 7503.8], // la de la curva del Facherito (vecinos/sitios.js)
  [5121.2, 17623.6], [5114.2, 17648.6], // el palacio de Lieres y su capilla (parajes/sitios.js)
];

/** Deja esas casas sin medidas, y así nadie las levanta. No se borran de la lista, que cada una se pinta según su número. */
export function vaciarSolares(casas, porMetro = 2, rotondas = []) {
  const r = rotondas.find(({ nombre }) => nombre === 'El Molinón');
  if (!r) return;
  for (const [x, z] of SOLARES) {
    for (let i = 0; i < casas.length; i += 6) {
      if (Math.hypot(casas[i] / porMetro - r.x - x, casas[i + 1] / porMetro - r.z - z) < 3) casas.fill(0, i + 3, i + 6);
    }
  }
}
