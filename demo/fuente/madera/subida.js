// La Madera entera dentro del juego: de la salida del túnel de Roces a pasada la cima. El mismo mundo de la página de prueba, con su punta de túnel.
// Las medidas son las de la carretera Gijón – La Pola: x al este, z al sur.
import { VistaRealista } from '../ruta/vista-realista.js';
import { Andar, mirarEnElTunel } from '../gijon/vista.js';
import { pinturasDelTunel } from '../gijon/pinturas.js';
import { tuneles } from '../gijon/tunel.js';
import { orillas } from './orillas.js';
import { arreglarCasas, CarreteraReal, plantarReal } from './via.js';

const suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const [ANCHO, AFUERA] = [26, 52]; // metros a cada lado del túnel con el suelo hundido, y donde ya es el de verdad

export class CarreteraSubida extends CarreteraReal {
  /** Son nueve kilómetros y se ve muy lejos: el terreno distante, con menos triángulos. */
  aligera = true;

  constructor(ficha, bruto) {
    super(ficha, bruto);
    const [x, y, z] = ['x', 'y', 'z'].map((c) => ficha[c][0]);
    const [dx, dz] = [ficha.x[4] - x, ficha.z[4] - z];
    const l = Math.hypot(dx, dz);
    const largo = 2 * ficha.tunel;
    const boca = { dx: dx / l, dz: dz / l, y, largo, alReves: true, estrecho: 0.45 };
    /** La misma boca que en Gijón: se entra por allí y se sale aquí. La segunda, de relleno, que las pinturas esperan dos. */
    this.bocas = [{ ...boca, x: x - boca.dx * largo, z: z - boca.dz * largo }, { ...boca, x: 1e6, z: 1e6 }];
  }

  /** Dónde cae un punto respecto al túnel: metros desde la boca de Gijón y a la derecha. */
  enBoca(x, z) {
    const b = this.bocas[0];
    const [rx, rz] = [x - b.x, z - b.z];
    return { m: rx * b.dx + rz * b.dz, l: rz * b.dx - rx * b.dz };
  }

  /** El polígono está llano, al nivel de la carretera: el relieve medido trae jorobas donde hubo naves y coches. */
  #poligono(x, z, real) {
    const { x: xs, y: ys, z: zs } = this.ficha;
    const s = (z - zs[0]) * 1.001;
    if (s < 0 || s > 370) return real;
    const k = Math.min(xs.length - 2, Math.floor(s / 4));
    const t = Math.min(1, s / 4 - k);
    const l = Math.abs(x - xs[k] - (xs[k + 1] - xs[k]) * t);
    if (l > 95) return real;
    return real + (ys[k] + (ys[k + 1] - ys[k]) * t - 0.35 - real) * (1 - suave(45, 95, l)) * (1 - suave(290, 370, s));
  }

  monte(x, z) {
    const real = this.#poligono(x, z, super.monte(x, z));
    if (!this.bocas) return real;
    const { m, l } = this.enBoca(x, z);
    const b = this.bocas[0];
    if (m < -60 || m > b.largo + 6 || Math.abs(l) > AFUERA) return real;
    const peso = (1 - suave(ANCHO, AFUERA, Math.abs(l))) * suave(-60, -12, m) * (1 - suave(b.largo, b.largo + 6, m));
    return real + (b.y - 1.3 - real) * peso;
  }

  suelo(x, z) {
    const { m, l } = this.enBoca(x, z);
    return Math.abs(l) < 6 && m > -10 && m < this.bocas[0].largo ? this.bocas[0].y : super.suelo(x, z);
  }

  #sitio = { i: 0 };
  /** El punto de la carretera más cercano: su metro, lo que queda a la derecha y a cuántos metros cae. Null si queda a más de «radio». */
  metro(x, z, radio = 60) {
    const { x: xs, z: zs } = this.ficha;
    let [d2, i] = [radio * radio, -1];
    const mirar = (a, b) => { for (let k = Math.max(0, a); k < Math.min(xs.length, b); k += 1) { const q = (xs[k] - x) ** 2 + (zs[k] - z) ** 2; if (q < d2) { d2 = q; i = k; } } };
    // Casi siempre se está al lado de donde se estaba
    mirar(this.#sitio.i - 12, this.#sitio.i + 13);
    if (i < 0 || d2 > 400) mirar(0, xs.length);
    if (i < 0) return null;
    this.#sitio.i = i;
    let mejor = null;
    for (const k of [i - 1, i]) {
      if (k < 0 || k + 1 >= xs.length) continue;
      const [ax, az, bx, bz] = [xs[k], zs[k], xs[k + 1] - xs[k], zs[k + 1] - zs[k]];
      const n = Math.hypot(bx, bz);
      const t = ((x - ax) * bx + (z - az) * bz) / (n * n);
      const u = Math.min(1, Math.max(0, t));
      const d = Math.hypot(ax + bx * u - x, az + bz * u - z);
      if (!mejor || d < mejor.d) mejor = { s: (k + u) * this.paso, l: ((z - az) * bx - (x - ax) * bz) / n, d, fuera: (k === 0 && t < 0) || (k + 2 === xs.length && t > 1) };
    }
    return mejor;
  }
}

export async function cargarSubida(carpeta = 'carreteras/realista/') {
  const pedir = async (n, de = carpeta) => { const r = await fetch(de + n); if (!r.ok) throw new Error(`No se pudo descargar ${n} (${r.status})`); return r; };
  const [ficha, bruto, coches, deCoches] = await Promise.all([pedir('madera.json').then((r) => r.json()), pedir('madera.bin').then((r) => r.arrayBuffer()), pedir('coches.json', 'madera/').then((r) => r.json()), pedir('coches.bin', 'madera/').then((r) => r.arrayBuffer())]);
  return Object.assign(new CarreteraSubida(ficha, bruto), { coches: { coches, bruto: deCoches, dibujo: 'madera/coches.jpg' } });
}

export async function crearVistaMadera(lienzo, avisar, { recorrido = null, inicio = 0, muneco = 1, acabado = 'media', carpeta, trozo = null, tiempo = null } = {}) {
  let andar = null;
  let pintura = null;
  const vista = await VistaRealista.crear(lienzo, { largo: 9160 }, avisar, {
    recorrido, inicio, muneco, acabado, tiempo, archivo: 'madera',
    cargar: () => cargarSubida(carpeta),
    andar: (via) => (andar = new Andar(via)),
    lugar: {
      ...(trozo && { desde: trozo[0], hasta: trozo[1] }), // solo para probar deprisa: se hornea un trozo
      calles: [], tinte: 'carreteras/realista/', plantar: plantarReal, arreglar: arreglarCasas, monte: [['corzo', 'corzo'], ['corzo'], ['corzo', 'corzo']],
      pinta: { TUNEL: 1 }, punto: (_, m) => andar.punto(m),
      orillas: function* bordes(e, via, casas, mat, poner) {
        pintura = pinturasDelTunel(mat, via);
        yield* tuneles({ bocas: via.bocas.slice(0, 1) }, pintura, poner);
        yield* orillas(e, via, casas, mat, poner);
      },
    },
  });
  mirarEnElTunel(vista.escena);
  return Object.assign(vista, { andar, madera: true, pintura, senales: { mover() {} } });
}
