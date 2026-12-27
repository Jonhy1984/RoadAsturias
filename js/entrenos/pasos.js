// El entreno paso a paso, para la pantalla de rodar: las series juntas, por cuál se va y qué queda por delante. Sin pantalla.

const iguales = (a, b) => Boolean(a && b) && a.segundos === b.segundos && a.desde === b.desde && a.hasta === b.hasta && Boolean(a.libre) === Boolean(b.libre);

/** Las series que empiezan en ese tramo, si todas las vueltas son iguales. El descanso de detrás de la última entra si es como los demás. */
function tanda(fila, inicio) {
  const { serie, series: veces } = fila[inicio];
  if (serie !== 1 || !(veces > 1)) return null;
  const cada = fila.findIndex((t, i) => i > inicio && t.serie === 2) - inicio;
  if (cada < 1) return null;
  const pasos = fila.slice(inicio, inicio + cada);
  let fin = inicio + cada;
  while (fin < inicio + veces * cada && iguales(fila[fin], pasos[(fin - inicio) % cada])) fin += 1;
  // Si se tuerce antes de acabar la última serie, no son iguales
  const ultima = fila.findLastIndex((t, i) => i >= inicio && i < inicio + veces * cada && t.serie === veces);
  return ultima >= 0 && fin > ultima ? { inicio, fin, veces, pasos } : null;
}

/** El entreno en grupos: { inicio, fin, veces, pasos }. Lo suelto va de uno en uno, con veces 1; fin es el primero que ya no es suyo. */
export function agrupar(fila) {
  const grupos = [];
  for (let i = 0; i < fila.length; i = grupos.at(-1).fin) grupos.push(tanda(fila, i) ?? { inicio: i, fin: i + 1, veces: 1, pasos: [fila[i]] });
  return grupos;
}

/** Dónde se está: el grupo, cuál de sus pasos y por qué vuelta va. */
export function donde(grupos, indice) {
  const cual = grupos.findIndex((g) => indice < g.fin);
  const { inicio, pasos } = grupos[cual];
  return { cual, paso: (indice - inicio) % pasos.length, vuelta: Math.floor((indice - inicio) / pasos.length) + 1 };
}

/** Desde el grupo de ahora, los que quepan en esos renglones, y cuántos se quedan fuera. */
export function porDelante(grupos, cual, renglones) {
  let fin = cual;
  let ocupa = 0;
  while (fin < grupos.length && (fin === cual || ocupa + grupos[fin].pasos.length <= renglones)) {
    ocupa += grupos[fin].pasos.length;
    fin += 1;
  }
  return { grupos: grupos.slice(cual, fin), mas: grupos.length - fin };
}
