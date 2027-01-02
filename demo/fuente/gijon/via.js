// Gijón, de San Pedro a la salida del túnel de Roces, en sus propias medidas: metros desde el centro de la rotonda de El Molinón, x al este y z al sur.
// Aquí están las cuentas del sitio: la costa, la altura de cada cosa y cómo se pasa de cualquier ruta del juego a este trozo.
import { Carretera, CUADRO, Rejilla, suave } from '../../../js/mundo/carretera.js';
import { crucesDe, Rodeo } from './cruces.js';

const limitar = (x, a, b) => Math.min(b, Math.max(a, x));
const mezclar = (a, b, t) => a + (b - a) * t;
/** Un valor que cambia a lo largo del camino: [[metro, valor], …]. */
export const entreMetros = (tabla, s) => {
  const i = tabla.findIndex(([m]) => m > s);
  if (i === 0) return tabla[0][1];
  if (i < 0) return tabla.at(-1)[1];
  const [[a, p], [b, q]] = [tabla[i - 1], tabla[i]];
  return mezclar(p, q, (s - a) / (b - a));
};

/** A cuántos metros de la raya, hacia el mar, está la barandilla. Medido en la foto aérea del IGN. */
const MURO = [[36, -11], [60, -12.5], [140, -12.5], [190, -15], [230, -17.5], [300, -17], [400, -16.5], [450, -17.5], [1500, -17.5], [1545, -19]];
export const muro = (s) => entreMetros(MURO, s);
/** La costa fuera del paseo: por delante de San Pedro y, pasado el Muro, la boca del Piles y El Rinconín. [x, z, altura del borde]. */
const ANTES = [[-1620, -1250, 9], [-1690, -1120, 9.5], [-1711, -1051, 9.6], [-1725, -1026, 9.6], [-1739, -976, 9.7], [-1728, -957, 9.7], [-1736, -948, 9.7], [-1772, -926, 9.7], [-1811, -902.5, 9.7], [-1844, -879, 9.6], [-1857, -865, 9.5]];
const DESPUES = [[-540, -337, 7.3], [-500, -334, 7.3], [-473, -357, 7.2], [-457, -387, 7.2], [-445, -413, 7.2], [-467, -447, 7.1], [-503, -500, 7.2], [-553, -560, 7.6], [-607, -633, 8], [-637, -687, 8.4], [-640, -727, 8.6], [-627, -753, 8.8], [-560, -860, 9], [-480, -1000, 10], [-330, -1090, 11], [-150, -1130, 13], [200, -1210, 18], [900, -1500, 25], [1900, -1900, 30]];
/** Hasta dónde llega el agua, con la marea a medias. Desde el muro hasta la boca del río. */
const AGUA = [[62, -12.5], [100, -24], [150, -38], [200, -36], [300, -38], [400, -48], [500, -62], [600, -72], [800, -96], [1000, -106], [1200, -112], [1400, -116]];
const AGUA_FINAL = [[-760, -467], [-700, -490], [-640, -540], [-600, -592], [-606, -634]];
/** El Piles, de la boca para arriba: orilla izquierda y derecha. */
export const PILES = [[[-447, -353], [-387, -307], [-300, -240], [-274, -211], [-219, -166], [-139, -116], [-69, -73], [-29, -57], [11, -33], [61, -12], [116, 3], [190, 46], [276, 108], [420, 230]], [[-420, -392], [-360, -343], [-277, -270], [-252, -240], [-199, -193], [-122, -142], [-52, -99], [-14, -82], [26, -58], [72, -37], [130, -17], [206, 22], [294, 86], [438, 206]]];

const dentroDe = (p, x, z) => {
  let d = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i, i += 1) if ((p[i][1] > z) !== (p[j][1] > z) && x < ((p[j][0] - p[i][0]) * (z - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) d = !d;
  return d;
};
/** Lo cerca que queda una línea y qué altura lleva ahí. */
const aLinea = (p, x, z, lejos = Infinity) => {
  let [mejor, y] = [lejos, 0];
  for (let i = 1; i < p.length; i += 1) {
    const [a, b] = [p[i - 1], p[i]];
    if (Math.min(Math.abs(a[0] - x), Math.abs(b[0] - x)) > mejor + 90 || Math.min(Math.abs(a[1] - z), Math.abs(b[1] - z)) > mejor + 90) continue;
    const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
    const t = limitar(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1);
    const d = Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z);
    if (d < mejor) { mejor = d; y = mezclar(a[2] ?? 0, b[2] ?? 0, t); }
  }
  return { d: mejor, y };
};

export const MAR = 0;
const RIO = 2.2;

export class CarreteraGijon extends Carretera {
  #esquinas = new Map();

  constructor(ficha, bruto) {
    // Antes de la salida no se rueda: se deja llano, que es como está el Campo Valdés
    const cero = ficha.atras / 4;
    ficha.y = ficha.y.map((y, i) => (i < cero ? ficha.y[cero] : y));
    super(ficha, bruto);
    this.atras = ficha.atras;
    /** Los caminos que salen de la rotonda: [x, z, altura], cada cuatro metros. */
    const trios = (l) => Array.from({ length: l.length / 3 }, (_, i) => l.slice(i * 3, i * 3 + 3));
    this.ramas = { infanzon: trios(ficha.ramas.infanzon), aviles: trios(ficha.ramas.aviles) };
    const paseo = Array.from({ length: 101 }, (_, i) => { const s = 36 + i * 15; const [x, y, z] = this.en(s, muro(s)); return [x, z, y + 0.14]; });
    this.costa = [...ANTES, ...paseo, ...DESPUES];
    this.tierra = [...this.costa, [6000, -1900], [6000, 9000], [-9000, 9000], [-9000, -1700], [-2600, -1500], [-2000, -1300]];
    this.agua = [...Array.from({ length: 68 }, (_, i) => { const s = 62 + i * 20; const [x, , z] = this.en(s, entreMetros(AGUA, s)); return [x, z]; }), ...AGUA_FINAL];
    const [a, b] = [this.en(62, muro(62)), this.costa.findIndex(([x, z]) => x === -607 && z === -633)];
    const primero = this.costa.findIndex(([x, z]) => Math.hypot(x - a[0], z - a[2]) < 16);
    this.arena = [...this.costa.slice(primero, b + 1), ...this.agua.toReversed()];
    this.rio = [...PILES[0], ...PILES[1].toReversed()];
    // Los dos túneles: la boca, hacia dónde van y lo que miden
    const boca = (p, desde, largo) => { const q = p[desde]; const r = p[desde + 5]; const l = Math.hypot(r[0] - q[0], r[1] - q[1]); return { x: q[0], z: q[1], y: q[2], dx: (r[0] - q[0]) / l, dz: (r[1] - q[1]) / l, largo }; };
    const eje = ficha.x.map((x, i) => [x, ficha.z[i], ficha.y[i]]);
    const n = (2256 + this.atras) / 4;
    this.bocas = [boca(eje, n, 2 * ficha.tunel), boca(this.ramas.aviles, this.ramas.aviles.length - 1 - (2 * ficha.tunel + 60) / 4, 2 * ficha.tunel)];
    this.calles = [eje, ...Object.values(this.ramas)];
    const todos = this.calles.flatMap((c, k) => c.map((p, i) => [...p, k, i]));
    this.cerca = new Rejilla(todos.map((p) => p[0]), todos.map((p) => p[1]));
    this.todos = todos;
    /** Las dos rotondas, y cómo se rodea la que el camino cruzaba. */
    this.cruces = crucesDe(this);
    this.rodeos = [new Rodeo(this, this.cruces[0])];
  }

  /** Un punto en los metros de siempre: 0 es la escalera 1. */
  en(s, lado = 0, alto = 0) { return this.junto(s + this.atras, lado, alto); }
  rumboEn(s) { return this.punto(s + this.atras).rumbo; }

  /** La calzada más cercana: a cuántos metros y a qué altura. */
  calzada(x, z, radio = 60) {
    let [d, k] = [Infinity, -1];
    this.cerca.recorrer(x, z, radio, (i, q) => { if (q < d) { d = q; k = i; } });
    if (k < 0) return { d: Infinity, y: 0 };
    const [, , y, calle, i] = this.todos[k];
    const c = this.calles[calle];
    const mejor = [c[i - 1], c[i + 1]].filter(Boolean).map((o) => aLinea([c[i], o], x, z)).sort((a, b) => a.d - b.d)[0];
    return { d: mejor.d, y: mejor.d < d + 0.01 ? mejor.y : y, s: calle ? null : i * 4 - this.atras };
  }

  enTierra(x, z) { return dentroDe(this.tierra, x, z); }
  /** Metros al borde del mar. */
  alBorde(x, z, lejos) { return aLinea(this.costa, x, z, lejos); }
  /** Metros a la orilla del Piles: negativos dentro. */
  alRio(x, z) { const { d } = aLinea(this.#cauce, x, z, 400); return dentroDe(this.rio, x, z) ? -d : d; }
  get #cauce() { return (this.cauce ??= [...this.rio, this.rio[0]]); }
  /** La altura de las calzadas, sin escalones donde se juntan varias. */
  pisa(x, z) {
    let [suma, pesos, cerca] = [0, 0, Infinity];
    this.cerca.recorrer(x, z, 90, (i, q) => { const w = 1 / (q ** 4 + 1); suma += this.todos[i][2] * w; pesos += w; cerca = Math.min(cerca, q); });
    return cerca < 30 ? suma / pesos : mezclar(pesos ? suma / pesos : 0, this.base(x, z), pesos ? suave(30, 45, cerca) : 1);
  }
  /** Metros al asfalto de la rotonda más cercana: negativos, encima. */
  enRotonda(x, z) { return Math.min(...this.cruces.map((c) => (c.lejos(x, z) < 130 ? c.borde(x, z) : 99))); }
  /** Metros a la orilla del agua: positivos en la arena seca. */
  aLaOrilla(x, z) { const { d } = aLinea(this.agua, x, z); return dentroDe(this.arena, x, z) ? d : -d; }
  /** La arena y el fondo: lisa junto al agua y más alta contra el muro. */
  playa(x, z) { const o = this.aLaOrilla(x, z); return o > 0 ? Math.min(3.4, 0.02 + o * 0.022 + 1.6 * suave(25, 70, o)) : Math.max(-5, o * 0.05); }

  /** El suelo de la ciudad, sin aceras: a la altura de la calle más cercana y, lejos, el relieve del IGN. */
  base(x, z) {
    const q = this.linea.mirar(x, z, 90, this.alturas);
    const monte = Math.max(3.5, Math.min(this.monte(x, z), this.#llano(x, z)));
    const calle = this.calzada(x, z, 40);
    const y = q.d < 90 ? mezclar(calle.d < 40 ? calle.y : q.y, monte, suave(45, 88, Math.min(q.d, calle.d))) : monte;
    return y;
  }

  /** El relieve de lejos cuenta los tejados como suelo y detrás del Muro levantaba una loma que no existe: el ensanche es llano. Cimadevilla, en cambio, sí sube. */
  #llano(x, z) {
    const adentro = (z + 700) * 0.936 - (x + 1750) * 0.351; // metros tierra adentro desde la línea del Muro
    return 8.5 + 0.012 * Math.max(0, adentro) + 60 * suave(-760, -900, z) + 60 * suave(-500, -300, x);
  }

  esquina(i, j) {
    const clave = i * 100003 + j;
    let alto = this.#esquinas.get(clave);
    if (alto === undefined) {
      const [x, z] = [i * CUADRO, j * CUADRO];
      const borde = this.alBorde(x, z, 400);
      if (!this.enTierra(x, z)) alto = -9;
      // Junto al río, el terreno se queda abajo: lo de arriba lo ponen los paseos, y no asoman pinchos por delante del muro
      else if (this.alRio(x, z) < CUADRO * 1.42) alto = RIO - 2.4;
      else {
        alto = this.base(x, z) - 0.3;
        if (borde.d < 40) alto = mezclar(borde.y - 0.35, alto, suave(12, 40, borde.d));
        // Junto al muro manda el paseo, que va por encima: si la esquina quedara alta, asomaría un pincho por delante de la piedra
        if (borde.d < CUADRO * 1.42 && x < -520 && z < -240) alto = -3;
      }
      this.#esquinas.set(clave, alto);
    }
    return alto;
  }

  /** Lo que se pisa. */
  suelo(x, z) {
    if (!this.enTierra(x, z)) return Math.max(this.playa(x, z), -3);
    const c = this.calzada(x, z, 30);
    return c.d < 26 ? c.y : Math.max(super.suelo(x, z), dentroDe(this.rio, x, z) ? RIO : -9);
  }

  lagoCerca() { return { y: MAR, d: 999 }; }
  libre(x, z, radio) { return this.calzada(x, z, radio).d; }
  distancia(x, z, radio) { return Math.min(this.calzada(x, z, radio ?? 60).d, Math.hypot(x, z) < 32 ? 0 : Infinity); }
}
CarreteraGijon.RIO = RIO;

export async function cargarGijon(carpeta = 'carreteras/realista/') {
  const pedir = async (n) => { const r = await fetch(carpeta + n); if (!r.ok) throw new Error(`No se pudo descargar ${n} (${r.status})`); return r; };
  const [ficha, coches, bruto, estatua] = await Promise.all([pedir('gijon.json').then((r) => r.json()), fetch('madera/coches.json').then((r) => r.json()), fetch('madera/coches.bin').then((r) => r.arrayBuffer()), pedir('estatua.bin').then((r) => r.arrayBuffer())]);
  const via = new CarreteraGijon(ficha, await (await pedir(ficha.bruto)).arrayBuffer());
  return Object.assign(via, { estatua, coches: { coches, bruto, dibujo: 'madera/coches.jpg' } });
}
