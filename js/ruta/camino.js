// Cuentas de un recorrido para enseñarlo: su silueta y hacia dónde se va. Sin pantalla.

const CORTES = 900;

/** El perfil entero, según se rueda, como trazo de un dibujo de 1000 por 100. */
export function silueta(recorrido) {
  const y = Array.from({ length: CORTES + 1 }, (_, i) => recorrido.punto((i / CORTES) * recorrido.largo).y);
  const [min, max] = [Math.min(...y) - 15, Math.max(...y) + 10];
  const puntos = y.map((alto, i) => `${((i / CORTES) * 1000).toFixed(1)},${(100 - ((alto - min) / (max - min)) * 100).toFixed(1)}`);
  return `M0,100L${puntos.join('L')}L1000,100Z`;
}

/** Lo siguiente que hay en el camino. */
export function hacia(recorrido, m) {
  const { ficha } = recorrido.via;
  const { vuelta, metas, ramal, destino, muro } = ficha;
  const p = recorrido.punto(m);
  const casa = muro ? 'Gijón' : ficha.sitios[0][0];
  if (!vuelta) return p.vuelve ? `de vuelta a ${casa}` : `hacia ${destino}`;
  // Bajando del puerto por donde se subió, lo siguiente es la rotonda de la que se salía
  if (ramal && p.vuelve && m < recorrido.mitad) return `hacia ${ramal.regreso}`;
  const [meta] = (p.vuelve ? undefined : metas.find(([, s]) => s > p.s)) ?? metas.at(-1);
  return `hacia ${meta}`;
}
