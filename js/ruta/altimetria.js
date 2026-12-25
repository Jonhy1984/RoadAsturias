// La altimetría de un puerto: partida en rampas, cada una con su pendiente y su color. Sin pantalla.
// La usan el cuadro de la subida y el cartel del pie.

/** Hasta qué pendiente, redondeada, llega cada color, de llevadera a pared, y de qué color va su número. */
const COLORES = [[2, '#4da647', '#17324d'], [4, '#a8cf3a', '#17324d'], [6, '#ffd23f', '#17324d'], [8, '#f59a23', '#17324d'], [11, '#dc3a26', '#ffffff'], [Infinity, '#861a3c', '#ffffff']];
const MEDIDAS = [250, 500, 1000, 2000]; // metros de una rampa: la más corta con la que no pasen de MAS
const MAS = 20;
const PUNTOS = 6; // de cada rampa, para dibujarla
const BASE = 34; // lo que queda por debajo del pie, de 100: ahí van los números

const guardadas = new WeakMap();

/** El color de una pendiente: { fondo, letra }. */
export function colorDe(pendiente) {
  const [, fondo, letra] = COLORES.find(([hasta]) => Math.round(pendiente) < hasta);
  return { fondo, letra };
}

/**
 * Las rampas de un puerto, del pie a la cima: [{ desde, hasta, pendiente, fondo, letra, puntos: [[parte, alto]] }].
 * «desde», «hasta» y «parte», de 0 a 1 de la subida; «alto», de 0 en el pie a 1 en lo más alto.
 */
export function rampas(via, puerto) {
  if (guardadas.has(puerto)) return guardadas.get(puerto);
  const { pie, largo, vuelve } = puerto;
  const y = (parte) => via.punto(pie + (vuelve ? -1 : 1) * parte * largo).y;
  const n = Math.max(4, Math.round(largo / (MEDIDAS.find((m) => largo / m <= MAS) ?? largo / MAS)));
  const trozos = Array.from({ length: n }, (_, i) => Array.from({ length: PUNTOS + 1 }, (__, k) => { const parte = (i + k / PUNTOS) / n; return [parte, y(parte)]; }));
  const altos = trozos.flat().map(([, alto]) => alto);
  const [min, max] = [Math.min(...altos), Math.max(...altos)];
  const lista = trozos.map((puntos, i) => {
    const pendiente = ((puntos.at(-1)[1] - puntos[0][1]) / (largo / n)) * 100;
    return { desde: i / n, hasta: (i + 1) / n, pendiente, ...colorDe(pendiente), puntos: puntos.map(([parte, alto]) => [parte, (alto - min) / (max - min)]) };
  });
  guardadas.set(puerto, lista);
  return lista;
}

/** Una rampa como trazo de un dibujo de 1000 por 100. */
export function trazoDe({ desde, hasta, puntos }) {
  const x = (parte) => (parte * 1000).toFixed(1);
  return `M${x(desde)},100L${puntos.map(([parte, alto]) => `${x(parte)},${(100 - BASE - alto * (96 - BASE)).toFixed(1)}`).join('L')}L${x(hasta)},100Z`;
}
