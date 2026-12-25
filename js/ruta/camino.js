// Cuentas de un recorrido para enseñarlo: su silueta y hacia dónde se va. Sin pantalla.

const CORTES = 900;
const PASITO = 10; // metros
const ESCALON = 6; // lo que hay que subir o bajar en un pasito para que no sea cuesta, sino un túnel que lleva a otro sitio

/** Las alturas de punta a punta, repartidas. En los túneles atajo se empalma: el salto no se pedalea, así que no es una cuesta. */
function alturas(recorrido) {
  const { largo } = recorrido;
  const n = Math.max(CORTES, Math.ceil(largo / PASITO));
  const y = Array.from({ length: n + 1 }, (_, i) => recorrido.punto((i / n) * largo).y);
  let sobra = 0;
  // De atrás adelante: así las alturas del final, y las del puerto, son las de verdad
  const seguidas = [...y];
  for (let i = n - 1; i >= 0; i -= 1) {
    if (Math.abs(y[i + 1] - y[i]) > ESCALON) sobra += y[i + 1] - y[i];
    seguidas[i] = y[i] + sobra;
  }
  return Array.from({ length: CORTES + 1 }, (_, i) => seguidas[Math.round((i / CORTES) * n)]);
}

/** El perfil entero, según se rueda, como trazo de un dibujo de 1000 por 100. */
export function silueta(recorrido) {
  const y = alturas(recorrido);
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
