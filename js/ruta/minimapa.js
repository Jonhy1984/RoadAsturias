// Lo que enseña el minimapa: el camino de alrededor, la rotonda que viene y adónde lleva cada salida. Solo cuentas, sin pantalla.
// Todo en metros desde donde se está, con x al este y z al sur.
import { rotondaEn } from '../mundo/camino.js';
import { girar, giroDelSalto, seSalta } from '../mundo/salto.js';
import { AVISO } from './libre.js';

/** Desde aquí se enseñan las salidas: a la vez que se pregunta rodando libre. */
export const CERCA = AVISO;

const LLEGANDO = 100; // metros antes de la rotonda desde los que se dibuja mientras aún está lejos
const SALIENDO = 150; // y los que se sigue viendo la que se acaba de dejar

/**
 * Desde qué metro se dibuja. Con una rotonda a menos de CERCA, como si ya se estuviera llegando: de lejos, las carreteras que van por el
 * mismo valle salen pegadas y no se sabe cuál es cuál. Lo que falta de verdad lo dice el letrero.
 */
export function desdeDonde({ viene, dejada }, m) {
  if (!viene?.salidas.length || viene.entra - m > CERCA || (dejada && m - dejada.fin < SALIENDO)) return m;
  return Math.max(m, viene.entra - LLEGANDO);
}

const alOrigen = { corrida: { x: 0, y: 0, z: 0 } };

/**
 * Los puntos del camino en esos metros, que van en orden desde «m»: [x, z, giro]. En los túneles la carretera salta a otro sitio y mira hacia
 * otro lado: ahí se cose recta, y lo que viene detrás sale girado. «giro» es lo girado en ese punto.
 */
function andar(recorrido, m, metros) {
  let antes = recorrido.punto(m);
  let [x, z, ultimo, giro] = [0, 0, m, 0];
  return metros.map((cual) => {
    const p = recorrido.punto(cual);
    const tramo = cual - ultimo;
    const salta = seSalta(antes, p, tramo);
    const [dx, dz] = girar(salta ? [Math.sin(antes.rumbo) * tramo, Math.cos(antes.rumbo) * tramo] : [p.x - antes.x, p.z - antes.z], giro);
    x += dx;
    z += dz;
    if (salta) giro -= giroDelSalto(antes, p);
    antes = p;
    ultimo = cual;
    return [x, z, giro];
  });
}

/** El camino desde «atras» metros antes de «m» hasta «delante» metros después: { hecho, queda }, los dos empezando en «m». */
export function trazar(recorrido, m, { atras, delante, paso }) {
  // Siempre los mismos puntos de la carretera: si se movieran con el ciclista, la línea temblaría
  const [a, b] = [[], []];
  for (let k = Math.ceil(m / paso) * paso - paso; k > Math.max(0, m - atras); k -= paso) a.push(k);
  for (let k = Math.floor(m / paso) * paso + paso; k < Math.min(recorrido.largo, m + delante); k += paso) b.push(k);
  if (m + delante >= recorrido.largo) b.push(recorrido.largo);
  return { hecho: [[0, 0], ...andar(recorrido, m, a)], queda: [[0, 0], ...andar(recorrido, m, b)] };
}

/** Dónde cae la rotonda, vista desde el ciclista, y lo girado que se ve todo allí: [x, z, giro]. */
export function situar(recorrido, m, { entra, centro }) {
  const pasos = Math.max(1, Math.ceil(Math.abs(entra - m) / 20));
  const [x, z, giro] = andar(recorrido, m, Array.from({ length: pasos }, (_, i) => m + ((entra - m) * (i + 1)) / pasos)).at(-1);
  const [dx, dz] = girar(centro, giro);
  return [x + dx, z + dz, giro];
}

const salidaDe = ({ camino, vuelve }) => ({ angulo: camino.angulos[vuelve ? 1 : 0], punta: camino.puntas?.[vuelve ? 1 : 0] });

/**
 * Una rotonda del camino: { sitio, entra, fin, centro, radio, salidas, sigue }.
 * «entra» y «fin» son los metros del camino en los que se coge y se deja; «centro», desde el punto en el que se coge.
 * Cada salida: { nombre, atras, angulo, punta }. «sigue» es por la que se va a salir, o -1 si no es una carretera de la red.
 */
function cruce({ sitio, entra, fin, punto, rotonda, opciones, sigue }) {
  return {
    sitio, entra, fin,
    centro: rotonda ? [rotonda.x - punto.x, rotonda.z - punto.z] : [0, 0],
    radio: rotonda?.radio ?? 0,
    salidas: rotonda ? opciones.map((o) => ({ nombre: o.nombre, atras: o.atras, ...salidaDe(o) })) : [],
    sigue,
  };
}

const mismo = (a) => (b) => b.camino === a?.camino && b.vuelve === a.vuelve;

/** Todas las rotondas de una ruta de la lista, en el orden en que se pasan. Sin red salen sin salidas. */
export function crucesDeRuta({ archivo, recorrido }, red) {
  return recorrido.cruces.map(({ rotonda, inicio, largo }) => {
    const [entra, fin] = [inicio, inicio + largo];
    // Un tramo suelto dice de qué carretera de la red sale y desde qué metro va hacia atrás
    const { red: suya, bucle } = recorrido.via.ficha;
    const [nombre, desde] = suya ?? [];
    const por = (m) => { const { s, vuelve } = recorrido.punto(bucle ? m % recorrido.largo : m); return (nombre ? red?.enFicha(nombre, desde - s, !vuelve) : red?.enFicha(archivo, s, vuelve)) ?? null; };
    const opciones = red?.opciones(rotonda.nombre, por(entra - 3)) ?? [];
    return cruce({ sitio: rotonda.nombre, entra, fin, punto: recorrido.punto(entra), rotonda, opciones, sigue: opciones.findIndex(mismo(por(fin + 3))) });
  });
}

/** Rodando libre: la que se está pasando o se acaba de dejar, si queda alguna a mano, y la siguiente. */
export function crucesLibres(libre, red) {
  const { camino, oferta, decidido } = libre;
  const lista = [];
  camino.piezas.forEach((llega, i) => {
    if (llega.tipo !== 'tramo' || camino.piezas[i + 1]?.tipo === 'media') return; // si se da la vuelta antes, a esa rotonda no se llega
    const sale = camino.piezas.slice(i + 1).find((p) => p.tipo === 'tramo');
    const ultima = !sale;
    const sitio = llega.opcion.destino;
    const opciones = ultima ? oferta.opciones : decidido?.opcion === sale.opcion ? decidido.opciones : red.opciones(sitio, llega.opcion);
    const entra = llega.inicio + llega.largo;
    lista.push(cruce({
      sitio, entra, fin: sale?.inicio ?? entra, punto: camino.punto(entra),
      rotonda: rotondaEn(llega.via, sitio, llega.vuelve ? llega.sale - llega.largo : llega.sale + llega.largo),
      opciones, sigue: ultima ? oferta.marcada : opciones.findIndex(mismo(sale.opcion)),
    }));
  });
  return lista;
}

export class Guia {
  #elegida = null;
  #red = null;
  #fijos = [];

  /**
   * Lo que hay alrededor de ese metro: { recorrido, viene, falta, dejada, elige }. «viene» es la rotonda siguiente, o en la que se está, y «dejada»
   * la anterior; null si no hay. «falta» son los metros que se
   * dicen hasta la que viene, los mismos que en el cuadro de elegir. «elige»: rodando libre, aún se puede cambiar de salida.
   */
  mirar(elegida, red, m) {
    const { libre } = elegida;
    if (!libre && (elegida !== this.#elegida || red !== this.#red)) this.#fijos = crucesDeRuta(elegida, red);
    this.#elegida = elegida;
    this.#red = red;
    const cruces = libre ? crucesLibres(libre, red) : this.#fijos;
    const viene = cruces.find((c) => c.fin >= m) ?? null;
    const elige = Boolean(libre) && viene === cruces.at(-1);
    return {
      recorrido: libre ? libre.camino.desde(alOrigen) : elegida.recorrido,
      viene,
      falta: elige ? libre.oferta.metros : viene && Math.max(0, viene.entra - m),
      dejada: cruces.findLast((c) => c.fin < m) ?? null,
      elige,
    };
  }
}
