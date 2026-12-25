// Que las señales de las rotondas se lean de frente: cada flecha y cada panel miran a quien llega por el camino que lleva.
// Las flechas se leen desde varias entradas, y desde cada una de un lado: se giran hacia la que toca antes de que se vean. Solo números.
import { MEDIO_ANCHO } from './carretera.js';
import { CARRIL, COGER, Vuelta, apartar, enCarril } from './recorrido.js';

const derecho = (a) => Math.atan2(Math.sin(a), Math.cos(a));
/** Metros que hay de la señal a la bici mientras se lee: la flecha, ya en la rotonda; el panel, llegando; el del pueblo, desde más lejos. */
export const LEE = { flecha: [5, 12], panel: [10, 24], pueblo: [12, 35] };
const LIBRE = 1.5; // metros que se dejan del centro del carril al borde de la chapa
const ANTES = 300; // metros antes de la rotonda en los que se giran: desde ahí aún no se distinguen
const PALO = 0.2; // el poste no va en medio de la flecha, sino a esta parte de su largo hacia atrás

/** Lo ancha que es la chapa de una flecha. */
export const anchoDeFlecha = (nombre) => nombre.length * 0.2 + 1;

/**
 * Hacia dónde va mirando quien lee lo que hay en ese sitio, o null si por ahí no se lee.
 * @param puntos por donde pasa la bici, en orden: { x, z, rumbo }
 */
export function rumboDelLector(puntos, { x, z }, [cerca, lejos]) {
  let primero = null;
  let [menos, mas] = [0, 0];
  for (const p of puntos) {
    const [dx, dz] = [x - p.x, z - p.z];
    const d = Math.hypot(dx, dz);
    // Solo mientras se tiene delante
    if (d < cerca || d > lejos || dx * Math.sin(p.rumbo) + dz * Math.cos(p.rumbo) < d * 0.5) continue;
    primero ??= p.rumbo;
    const gira = derecho(p.rumbo - primero);
    [menos, mas] = [Math.min(menos, gira), Math.max(mas, gira)];
  }
  return primero === null ? null : derecho(primero + (menos + mas) / 2);
}

/** Cómo sale de una rotonda quien coge la carretera que se va por «angulo». */
function salidaPor({ x, y, z, radio }, angulo) {
  const [c, s] = [Math.cos(angulo), Math.sin(angulo)];
  const lejos = radio + COGER;
  return { x: x + c * lejos - s * CARRIL, z: z + s * lejos + c * CARRIL, y, rumbo: Math.atan2(c, s) };
}

/** De esas flechas, si alguien que lleva ese rumbo ve que apunta más o menos hacia su carretera. */
const apuntaBien = (rumbo, angulo) => -Math.cos(rumbo) * Math.cos(angulo) + Math.sin(rumbo) * Math.sin(angulo) > 0.15;

/**
 * Cómo se pone una flecha para quien entra en la rotonda por «entra»: girada hacia él y corrida a su derecha lo justo para que la chapa no invada el carril.
 * @param pasa por donde va de verdad la bici, si se sabe: si la lee al pasar, manda eso; si no, se pone para quien cogiera esa salida
 * @param abiertos los puntos de otras maneras de pasar que ya estén asfaltadas
 * @returns {{ x, z, rumbo }}, con el rumbo de quien la lee
 */
export function ponerFlecha([nombre, , angulo, x, z], rotonda, entra, pasa, via, casas, abiertos = []) {
  const lee = new Vuelta(rotonda, entra, salidaPor(rotonda, angulo), 0).puntos;
  const todos = [...lee, ...pasa, ...abiertos];
  const mira = (sitio) => {
    const suyo = rumboDelLector(pasa, sitio, LEE.flecha);
    return suyo !== null && apuntaBien(suyo, angulo) ? suyo : rumboDelLector(lee, sitio, LEE.flecha);
  };
  const [atras, delante] = [anchoDeFlecha(nombre) * (0.5 - PALO), anchoDeFlecha(nombre) * (0.5 + PALO)];
  let sitio = apartar({ x, z }, todos) ?? { x, z };
  let rumbo = mira(sitio) ?? salidaPor(rotonda, angulo).rumbo;
  const estorba = (a, b) => todos.some((p) => Math.hypot(p.x - a, p.z - b) < LIBRE) || via.distancia(a, b, 12) < MEDIO_ANCHO - 0.4;
  for (let i = 0; i < 25; i += 1) {
    const [dx, dz] = [-Math.cos(rumbo), Math.sin(rumbo)]; // a la derecha de quien lee, hacia donde apunta
    if (!estorba(sitio.x - dx * atras, sitio.z - dz * atras)) break;
    const nuevo = { x: sitio.x + dx * 0.2, z: sitio.z + dz * 0.2 };
    if (casas.tocan(nuevo.x + dx * delante, nuevo.z + dz * delante, 0.3)) break;
    sitio = nuevo;
    rumbo = mira(sitio) ?? rumbo;
  }
  return { ...sitio, rumbo };
}

/**
 * La rotonda a la que se va a llegar, o en la que se está: { rotonda, m, entra, pasa }, con el metro en el que se entra, cómo se entra y por dónde se pasa.
 * @param recorrido el de Recorrido o el de Camino.desde
 */
export function proximaRotonda(recorrido, rodado) {
  const { via } = recorrido;
  const cerca = (p) => via.rotondas.find((r) => Math.hypot(p.x - r.x, p.z - r.z) < r.radio + COGER + 5);
  // Si ya se está dentro, desde donde se entró
  let desde = Math.max(0, rodado);
  while (desde > 0 && cerca(recorrido.punto(desde))) desde = Math.max(0, desde - 2);
  for (let m = desde; m <= Math.min(recorrido.largo, rodado + ANTES); m += 2) {
    const entra = recorrido.punto(m);
    const rotonda = cerca(entra);
    if (!rotonda) continue;
    const pasa = [];
    for (let k = m; k <= recorrido.largo; k += 1) {
      const p = recorrido.punto(k);
      if (cerca(p) !== rotonda) break;
      pasa.push(p);
    }
    return { rotonda, m, entra, pasa };
  }
  return null;
}

/**
 * El rumbo de quien llega por la carretera leyendo lo que hay junto al metro «s». «rumbo» dice, más o menos, hacia dónde va.
 * Si por ahí no llega nadie así, es que está en otra carretera, y vale el que trae.
 */
export function rumboEnCarretera(via, s, sitio, rumbo, distancias) {
  const vuelve = Math.cos(via.punto(s).rumbo - rumbo) < 0;
  const puntos = [];
  for (let d = 44; d >= 0; d -= 2) {
    const m = s + (vuelve ? d : -d);
    if (m < 0 || m > via.largo) continue;
    const p = enCarril(via, m, vuelve);
    if (Math.cos(p.rumbo - rumbo) > 0.6) puntos.push(p);
  }
  return rumboDelLector(puntos, sitio, distancias) ?? rumbo;
}

/**
 * El rumbo de quien lee las flechas de un cruce sin rotonda, que van todas en el mismo poste.
 * De los dos sentidos de la carretera, aquel desde el que las de la derecha quedan a la derecha.
 * @param desvios los de la ficha: [nombre, x, z, ángulo, izquierda]
 */
export function rumboEnCruce(via, desvios) {
  const [, x, z] = desvios[0];
  let [mejor, metro] = [Infinity, 0];
  for (let s = 0; s <= via.largo; s += 4) {
    const p = via.punto(s);
    const d = Math.hypot(p.x - x, p.z - z);
    if (d < mejor) [mejor, metro] = [d, s];
  }
  // Lo que tira cada carretera hacia la derecha de quien llega: las de la izquierda no pueden tirar, y las de la derecha tienen que hacerlo
  const cuadra = (rumbo) => Math.min(...desvios.map(([, , , angulo, izquierda]) => (Math.sin(rumbo) * Math.sin(angulo) - Math.cos(rumbo) * Math.cos(angulo)) * (izquierda ? -1 : 1) + (izquierda ? 0.3 : -0.3)));
  const { rumbo } = via.punto(metro);
  const deFrente = mejor > 30 ? [] : [0, Math.PI].map((k) => rumboEnCarretera(via, metro, { x, z }, rumbo + k, LEE.panel)).filter((r) => cuadra(r) > 0);
  if (deFrente.length) return deFrente.sort((a, b) => cuadra(b) - cuadra(a))[0];
  // La carretera no viene por ahí: de cara al medio de las dos
  const [c, s] = desvios.reduce(([a, b], [, , , angulo]) => [a + Math.cos(angulo), b + Math.sin(angulo)], [0, 0]);
  return Math.atan2(c, s);
}

/** El metro de la carretera, cerca de una rotonda, que pasa más cerca de ese sitio. */
export function metroJunto(via, { x, z }) {
  let [mejor, metro] = [Infinity, 0];
  for (const { s: [a, b] } of via.rotondas) {
    for (let s = Math.max(0, a - 130); s <= Math.min(via.largo, b + 130); s += 2) {
      const p = via.punto(s);
      const d = Math.hypot(p.x - x, p.z - z);
      if (d < mejor) [mejor, metro] = [d, s];
    }
  }
  return metro;
}
