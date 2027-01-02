// El tramo realista de Gijón está en sus propias medidas: metros desde el centro de la rotonda de El Molinón. Todas las rutas que pasan
// por allí comparten ese trozo, así que basta con saber dónde cae la rotonda en cada una. Lo que queda al otro lado del salto del túnel
// se lleva a la segunda mitad del túnel de aquí, que es recto. Solo cuentas, sin pantalla.
import { girar } from './salto.js';

const ROTONDA = 'El Molinón';
const SALIDA = 9; // metros antes de la boca en los que se cambia de dibujo: de ahí afuera ya es otra parte de Asturias
const [CARRETERA, LADO] = [14, 9]; // hasta dónde se está en la calle, y en el túnel
const CORRO = 34; // metros del centro al borde de la rotonda de El Molinón
const INFANZON = 190; // metros desde la rotonda, por la carretera del Infanzón, que no tiene túnel
/** Con La Madera al otro lado, el cambio es dentro: nada más entrar, con la salida bien lejos. Metros desde la boca de Gijón, yendo para allá y viniendo. */
const CORTE = { va: 38, viene: 106 };
const VUELVE = 6; // para no andar cambiando si se para justo en el límite

/** Si una carretera pasa por Gijón. */
export const pasaPorGijon = (via) => Boolean(via?.ficha?.rotondas?.some((r) => r.nombre === ROTONDA));

export class EncajeGijon {
  #vias = new WeakMap();
  /** si al otro lado del túnel también hay dibujo realista */
  sigue = false;

  /** @param calles { calzada(x, z, radio) → { d, y }, bocas: [{ x, z, dx, dz, largo }], rodeos?: [{ pasar }], pisa? }, en las medidas de Gijón */
  constructor(calles) { this.calles = calles; }

  /** Dónde cae Gijón en una carretera del juego, y cómo se pasa de una punta a otra del salto. */
  #de(via) {
    if (this.#vias.has(via)) return this.#vias.get(via);
    let sitio = null;
    if (pasaPorGijon(via)) {
      const { ficha } = via;
      const { x: cx, z: cz } = ficha.rotondas.find((r) => r.nombre === ROTONDA);
      sitio = { cx, cz, salto: null };
      const i = ficha.salto;
      if (i !== undefined && i !== null) {
        const p = (k) => [ficha.x[k] - cx, ficha.z[k] - cz];
        const lejos = (k) => Math.hypot(...p(k));
        const sale = lejos(i) < lejos(i + 1); // de Gijón para fuera, o al revés
        const [cerca, dentro, otra, sigue] = sale ? [i, i - 1, i + 1, i + 2] : [i + 1, i + 2, i, i - 1];
        const rumbo = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]);
        const [A, B, ra, rb] = [p(cerca), p(otra), rumbo(p(dentro), p(cerca)), rumbo(p(otra), p(sigue))];
        sitio.salto = { A, B, ra, rb, giro: ra - rb, paso: via.paso ?? 4 };
      }
    }
    this.#vias.set(via, sitio);
    return sitio;
  }

  /** A las medidas de Gijón, también lo que está al otro lado del salto. */
  #pasado(s, p) {
    let [x, z, rumbo] = [p.x - s.cx, p.z - s.cz, p.rumbo ?? 0];
    if (s.salto) {
      const { A, B, ra, rb, giro, paso } = s.salto;
      const [vx, vz] = [x - B[0], z - B[1]];
      const u = vx * Math.sin(rb) + vz * Math.cos(rb);
      if (u > -90 && u < 250 && Math.abs(vx * Math.cos(rb) - vz * Math.sin(rb)) < LADO * 3) {
        const [gx, gz] = girar([vx, vz], giro);
        [x, z, rumbo] = [A[0] + Math.sin(ra) * paso + gx, A[1] + Math.cos(ra) * paso + gz, rumbo + giro];
      }
    }
    return [x, z, rumbo];
  }

  /** Dónde cae un punto en la línea del túnel de Roces: m, metros desde la boca de Gijón; l, a la derecha; gira, lo que se desvía de ella; corte, el metro del cambio. Null si queda lejos o no hay túnel. */
  enElTunel(via, p) {
    const s = this.#de(via);
    if (!s?.salto) return null;
    return this.#alTunel(...this.#pasado(s, p));
  }

  #alTunel(x, z, rumbo) {
    const b = this.calles.bocas[0];
    const [rx, rz] = [x - b.x, z - b.z];
    const [m, l, gira] = [rx * b.dx + rz * b.dz, rz * b.dx - rx * b.dz, rumbo - Math.atan2(b.dx, b.dz)];
    return m < -200 || m > b.largo + 100 || Math.abs(l) > 60 ? null : { m, l, gira, corte: Math.cos(gira) >= 0 ? CORTE.va : CORTE.viene };
  }

  /** Un punto { x, y, z, rumbo… } de una carretera del juego, en Gijón. Con «margen», los metros que faltan para que cambie el dibujo. Null si cae lejos. */
  llevar(via, p) {
    const s = this.#de(via);
    if (!s) return null;
    const [x, z, rumbo] = this.#pasado(s, p);
    const t = this.sigue && s.salto && this.#alTunel(x, z, rumbo);
    const costura = Boolean(t && t.m > 0 && Math.abs(t.l) < LADO);
    const c = this.calles.calzada(x, z, 60);
    if (c.d > 45) return null;
    const margen = costura ? t.corte - t.m : this.#margen(x, z, c.d);
    // Donde el camino del juego cruza recto una rotonda que aquí está de verdad, se rodea
    for (const r of this.calles.rodeos ?? []) { const q = r.pasar({ x, z, rumbo }); if (q) return { ...p, ...q, y: this.calles.pisa(q.x, q.z) + (p.alto ?? 0), margen }; }
    return { ...p, x, z, rumbo, y: c.y + (p.alto ?? 0), margen, costura };
  }

  #margen(x, z, d) {
    for (const b of this.calles.bocas) {
      const [rx, rz] = [x - b.x, z - b.z];
      const m = rx * b.dx + rz * b.dz;
      if (m > 0 && Math.abs(rz * b.dx - rx * b.dz) < LADO) return b.largo - SALIDA - m;
    }
    if (Math.hypot(x, z) < CORRO) return 999;
    if (d > CARRETERA) return CARRETERA - d;
    return x > 20 ? INFANZON - Math.hypot(x, z) : 999;
  }

  /** Si toca ver Gijón. @param ya si ya se estaba viendo */
  toca(sitio, ya) { return Boolean(sitio) && sitio.margen > (ya || sitio.costura ? 0 : VUELVE); }
}
