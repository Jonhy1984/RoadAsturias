// Las dos rotondas de Gijón, la del final del Muro (la del Piles) y la de El Molinón. Cada una es una sola pieza: se sabe a cuántos metros
// queda cada punto del borde de la calzada, y de ahí salen el asfalto, el bordillo, la acera y el césped, que así no se pueden pisar.
// Solo cuentas: el dibujo está en rotondas.js, y las pruebas usan esto mismo.
import { suave } from '../../../js/mundo/carretera.js';
import { enCarril, Vuelta } from '../../../js/mundo/recorrido.js';

const [DESDE, ENTRA, SALE, HASTA] = [1470, 1577, 1670, 1770]; // metros del camino entre los que se estira el rodeo, y por dónde se entra y se sale de la rotonda
const [RADIO, LADO] = [22.9, 1.9];
const mezclar = (a, b, t) => a + (b - a) * t;
/** Metros a una línea de puntos. */
export const aTrazo = (p, x, z) => {
  let mejor = Infinity;
  for (let i = 1; i < p.length; i += 1) {
    const [a, b] = [p[i - 1], p[i]];
    const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
    const t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)));
    mejor = Math.min(mejor, Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z));
  }
  return mejor;
};
/** Juntar dos formas redondeando la esquina que queda entre ellas. */
const juntar = (a, b, r) => Math.max(r, Math.min(a, b)) - Math.hypot(Math.max(r - a, 0), Math.max(r - b, 0));

/** Redondear una línea de puntos puestos a mano. */
const suavizar = (p, veces = 3) => { let q = p; for (let k = 0; k < veces; k += 1) q = [q[0], ...q.slice(1).flatMap((b, i) => [0.25, 0.75].map((t) => [mezclar(q[i][0], b[0], t), mezclar(q[i][1], b[1], t)])), q.at(-1)]; return q; };

export class Cruce {
  /**
   * @param que { x, z, isla, fuera: radios de la isleta y del borde de la calzada; brazos: [{ p, medio, calzadas?: cuántas llevan rayas, cebra?: metros de la rotonda al paso, fin?: dónde se acaba }];
   *   radio: hasta dónde llega; cortes: [[x, z, hacia dónde queda fuera]]; losa, acera: más suelo pisable, en metros a su borde }
   */
  constructor(via, que) { Object.assign(this, { esquina: 7, ancha: 3.6, losa: () => 99, acera: () => 99, largos: [] }, que); this.via = via; }

  lejos(x, z) { return Math.hypot(x - this.x, z - this.z); }

  /** Metros al borde del asfalto: negativos dentro. No descuenta la isleta. */
  borde(x, z) {
    let d = this.lejos(x, z) - this.fuera;
    for (const b of this.brazos) d = juntar(d, Math.min(...b.p.map((p) => aTrazo(p, x, z) - (p.medio ?? b.medio))), this.esquina);
    return d;
  }

  /** Metros al final de esta pieza: negativos dentro. */
  #cortes(x, z) { return Math.max(-999, ...this.cortes.map((c) => Cruce.#pasa(c, x, z))); }
  /** Un corte puede valer solo hasta unos metros a la derecha del camino: [x, z, hacia dónde queda fuera, a ras, metros]. */
  static #pasa([cx, cz, nx, nz, , ancho = 999], x, z) { return Math.min((x - cx) * nx + (z - cz) * nz, ancho - ((x - cx) * nz - (z - cz) * nx)); }
  limite(x, z) {
    let d = this.lejos(x, z) - this.radio;
    for (const { p, medio } of this.largos) d = Math.min(d, aTrazo(p, x, z) - medio);
    d = Math.max(d, this.#cortes(x, z));
    if (d > 8) return d;
    return Math.max(d, -this.aguas(x, z));
  }
  /** Metros a la playa o al río; negativos en el agua. */
  aguas(x, z) {
    const { via } = this;
    const mar = via.alBorde(x, z, 400).d;
    return Math.min(via.enTierra(x, z) ? mar - 0.4 : -mar, via.alRio(x, z) - 0.3);
  }

  /** La altura de la calzada. */
  alto(x, z) {
    const y = this.via.pisa(x, z);
    if (!this.puente) return y;
    // El puente del Piles va a la altura de la rotonda, aunque el relieve baje al río
    const [d, queda] = [aTrazo(this.puente, x, z), Math.hypot(x - this.puente.at(-1)[0], z - this.puente.at(-1)[1])];
    return d < 50 ? mezclar(y, 7.25, suave(50, 30, d) * suave(8, 55, queda)) : y;
  }
  /** Lo que sube la acera sobre la calzada: se queda a ras donde empalma con calles sin bordillo. */
  sube(x, z) { return 0.14 * suave(0, 9, this.#alRaso(x, z)); }
  #alRaso(x, z) { return -Math.max(-99, ...this.cortes.filter((c) => c[4]).map((c) => Cruce.#pasa(c, x, z))); }
  /** Metros al borde de la acera, que se va estrechando hacia las calles que no la tienen. */
  aLaAcera(x, z) { return Math.min(this.borde(x, z) - this.ancha * suave(1, 20, this.#alRaso(x, z)), this.acera(x, z)); }
  /** La altura de lo que no es calzada, a «mas» metros sobre ella: junto al agua, la del muro; en el borde suelto, se mete en el terreno. */
  altoFuera(x, z, mas) {
    const { via } = this;
    let y = this.alto(x, z) + mas;
    const mar = via.alBorde(x, z, 30);
    if (mar.d < 8) y = mezclar(mar.y + 0.05, y, suave(0.5, 8, mar.d));
    const rio = via.alRio(x, z);
    if (rio < 6) y = mezclar(Math.max(5.6, via.base(x, z)) + 0.06, y, suave(0.3, 6, rio));
    return y - this.hundir(x, z);
  }
  /** Se mete bajo el terreno en los bordes que dan al campo, no en los que empalman con una calle. */
  hundir(x, z) {
    let d = this.lejos(x, z) - this.radio;
    for (const { p, medio } of this.largos) d = Math.min(d, aTrazo(p, x, z) - medio);
    return 0.55 * suave(-3.5, 0, d) * suave(2, 6, this.borde(x, z)) + 0.5 * this.acaba(x, z);
  }
  /** Las calles por las que no se rueda acaban fundiéndose con la foto aérea. */
  acaba(x, z) { return Math.max(0, ...this.brazos.filter((b) => b.fin).map(({ fin: [fx, fz] }) => suave(16, 5, Math.hypot(x - fx, z - fz)))); }
}

/** Las dos rotondas. */
export function crucesDe(via) {
  const tramo = (a, b, l = 0, paso = 4) => Array.from({ length: Math.round((b - a) / paso) + 1 }, (_, i) => { const [x, , z] = via.en(a + i * paso, l); return [x, z]; });
  /** Un corte a lo ancho del camino: fuera queda lo de antes (-1) o lo de después (1). */
  const corte = (s, hacia, raso = false) => { const [x, , z] = via.en(s); const g = via.rumboEn(s); return [x, z, Math.sin(g) * hacia, Math.cos(g) * hacia, raso]; };
  const xz = (l) => l.map(([x, z]) => [x, z]);
  const puente = suavizar([[-473, -326], [-457, -351], [-446, -373], [-434.5, -400], [-424, -424], [-414, -446], [-405, -466], [-396, -486]]);
  const calle = suavizar([[-497, -288], [-510, -266], [-535, -222], [-546, -202]]);
  const parque = tramo(1646, 1690, 10);
  /** Lo que se pisa al salir de la rotonda hacia el Muro y al entrar desde el parque, para que el bordillo lo acompañe. */
  const aro = { x: -484, z: -305.6, y: 0, radio: RADIO };
  const regreso = new Vuelta(aro, enCarril(via, SALE + via.atras, true), enCarril(via, ENTRA + via.atras, true)).puntos.filter((_, i) => i % 4 === 0).map(({ x, z }) => [x, z]);
  const trozo = (l, medio) => Object.assign(l, { medio });
  const q = regreso.length;
  const piles = new Cruce(via, {
    nombre: 'Piles', puente: puente.slice(0, -3), x: -484, z: -305.6, isla: 16.4, fuera: 25.6, radio: 60,
    brazos: [
      { p: [tramo(1556, 1612), tramo(1556, 1612, 10.8), tramo(1589, 1609, 5.4), trozo(regreso.slice(Math.round(q * 0.7)), 2.1)], medio: 3.9, calzadas: 2 },
      { p: [puente], medio: 5.4, cebra: 21, fin: puente.at(-4) },
      { p: [calle], medio: 4.6, cebra: 15, fin: calle.at(-6) },
      { p: [tramo(1640, 1692), trozo(regreso.slice(0, Math.round(q * 0.3)), 2.1)], medio: 3.9 },
    ],
    largos: [{ p: puente.slice(0, -3), medio: 24 }, { p: calle.slice(0, -5), medio: 10 }],
    cortes: [corte(1578, -1), corte(1672, 1, true)],
    // Entre la rotonda y la playa, todo es paseo; del lado de las casas, todo acera
    losa: (x, z) => Math.min(via.alRio(x, z) - 5.6, Math.max(via.alBorde(x, z, 60).d - 19, (x + 484) * 0.55 + (z + 305.6) * 0.835 + 8)),
    acera: (x, z) => Math.min(aTrazo(parque, x, z) - 2.6, (x + 497) * 0.867 + (z + 288) * 0.498),
  });
  const aviles = xz(via.ramas.aviles).slice(-64);
  const infanzon = xz(via.ramas.infanzon).slice(0, 26);
  const senda = [...tramo(2126, 2146, 10), [-50.5, -16], [-46, -8]];
  const oeste = [...tramo(2146, 2166), [-38, -4]]; // entre el camino y la calzada no queda un pico de césped
  const boca = via.bocas[1];
  const molinon = new Cruce(via, {
    nombre: 'El Molinón', x: 0, z: 0, isla: 21, fuera: 29.2, radio: 92, esquina: 15,
    brazos: [
      { p: [tramo(2128, 2172)], medio: 3.9 },
      { p: [[[-25, -3], ...aviles]], medio: 3.9, cebra: 14 },
      { p: [tramo(2200, 2268)], medio: 3.9, cebra: 14 },
      { p: [infanzon, suavizar([[20, -18], [31, 2], [44, 7.5], [58, 7.9], [72, 10.3]])], medio: 3.9, cebra: 20 },
    ],
    cortes: [[...corte(2146, -1, true), 15], corte(2255.9, 1), [boca.x, boca.z, boca.dx, boca.dz], [80, 0, 1, 0, true], [18, -46, 0.43, -0.9]],
    losa: (x, z) => via.alRio(x, z) - 5.6,
    // La explanada del estadio
    acera: (x, z) => { const a = aTrazo(senda, x, z); return Math.min(a - 2.6, Math.max(a - 13, aTrazo(oeste, x, z) - 13), Math.max(4 - z, 8 - x)); },
  });
  return [piles, molinon];
}

// ---------- Rodar alrededor ----------
// En las carreteras del juego, el camino cruza recto la rotonda del Piles. Aquí se rodea, por su lado: los metros de más se reparten a lo largo de un trozo, sin tirón.

export class Rodeo {
  constructor(via, cruce) {
    this.via = via;
    const metro = (s) => s + via.atras;
    const aro = { x: cruce.x, z: cruce.z, y: via.en(1620)[1], radio: RADIO };
    const hacer = (vuelve) => {
      const [a, b] = vuelve ? [SALE, ENTRA] : [ENTRA, SALE];
      const v = new Vuelta(aro, enCarril(via, metro(a), vuelve), enCarril(via, metro(b), vuelve));
      return { v, mas: v.largo - (SALE - ENTRA), vuelve };
    };
    this.ida = hacer(false);
    this.vuelta = hacer(true);
  }

  /** En qué metro del camino está un punto y a cuántos de su eje. Null si no anda por aquí. */
  #donde(x, z) {
    const c = this.via.calzada(x, z, 30);
    if (c.s === null || c.s === undefined || c.d > 14 || c.s < DESDE - 8 || c.s > HASTA + 8) return null;
    let s = c.s;
    let l = 0;
    for (let i = 0; i < 6; i += 1) {
      const [px, , pz] = this.via.en(s);
      const g = this.via.rumboEn(s);
      s += (x - px) * Math.sin(g) + (z - pz) * Math.cos(g);
      l = -(x - px) * Math.cos(g) + (z - pz) * Math.sin(g);
    }
    return s > DESDE && s < HASTA ? { s, l } : null;
  }

  /** Por dónde va, en el metro «s», quien va en ese sentido. */
  #por({ v, mas, vuelve }, s) {
    const { via } = this;
    const t = vuelve ? HASTA - s : s - DESDE; // metros andados desde que se empieza a estirar
    const u = t + mas * suave(0, HASTA - DESDE, t) - (vuelve ? HASTA - SALE : ENTRA - DESDE); // y los que lleva de rotonda
    const aqui = enCarril(via, s + via.atras, vuelve);
    const sitio = u < 0 ? enCarril(via, (vuelve ? SALE - u : ENTRA + u) + via.atras, vuelve)
      : u > v.largo ? enCarril(via, (vuelve ? ENTRA - (u - v.largo) : SALE + u - v.largo) + via.atras, vuelve) : v.punto(u);
    const gira = sitio.rumbo - aqui.rumbo;
    return { ...sitio, gira: Math.atan2(Math.sin(gira), Math.cos(gira)) };
  }

  /** Lleva a su sitio alrededor de la rotonda un punto { x, z, rumbo } que la cruzaba. Null si no le toca. */
  pasar({ x, z, rumbo = 0 }) {
    const d = this.#donde(x, z);
    if (!d) return null;
    const t = suave(-0.9, 0.9, d.l); // por la derecha, la ida; por la izquierda, la vuelta. En medio solo se está al dar la vuelta
    const junto = (q, aparte) => ({ x: q.x - Math.cos(q.rumbo) * aparte, z: q.z + Math.sin(q.rumbo) * aparte, gira: q.gira, curvatura: q.curvatura });
    const [a, b] = [t < 1 ? junto(this.#por(this.vuelta, d.s), -d.l - LADO) : null, t > 0 ? junto(this.#por(this.ida, d.s), d.l - LADO) : null];
    const q = a && b ? Object.fromEntries(Object.keys(a).map((k) => [k, mezclar(a[k], b[k], t)])) : a ?? b;
    return { x: q.x, z: q.z, rumbo: rumbo + q.gira, curvatura: q.curvatura };
  }
}
