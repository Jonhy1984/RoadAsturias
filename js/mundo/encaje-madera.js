// La Madera realista está en las medidas de la carretera Gijón – La Pola. Las demás rutas que suben o bajan por ella llevan el mismo trazado, corrido:
// basta con saber dónde cae la rotonda de El Molinón en cada una. Dentro del túnel se pasa por las medidas de Gijón, que es quien sabe del salto. Solo cuentas, sin pantalla.
import { pasaPorGijon } from './encaje-gijon.js';

const ROTONDA = 'El Molinón';
const CIMA = 8730; // metros desde el túnel en los que, pasada la cima, se vuelve al dibujo de siempre
const CARRETERA = 14; // más lejos del eje, ya es otra carretera
const LADO = 12;
const VUELVE = 6;

const corrida = ({ ficha }, [ox, oz]) => { const { x, z } = ficha.rotondas.find((r) => r.nombre === ROTONDA); return [x - ox, z - oz]; };

/** Para saber, sin cargar nada, si una ruta pasa por ella: la rotonda y tres puntos de la subida, en sus medidas. */
const [ORIGEN, PUNTOS] = [[3748.8, -9683.6], [[-81.82, -5586.23], [-421.68, -3123.65], [668.52, 3.26]]];
/** Si una carretera pasa por La Madera. */
export function pasaPorMadera(via) {
  if (!pasaPorGijon(via)) return false;
  const [cx, cz] = corrida(via, ORIGEN);
  const { x, z } = via.ficha;
  return PUNTOS.every(([a, b]) => { for (let i = 0; i < x.length; i += 1) if (Math.abs(x[i] - a - cx) < 9 && Math.abs(z[i] - b - cz) < 9) return true; return false; });
}

export class EncajeMadera {
  #vias = new WeakMap();

  /** @param subida la carretera realista, con su metro(x, z) y su boca; gijon: el EncajeGijon, para lo de dentro del túnel */
  constructor(subida, gijon) { Object.assign(this, { subida, gijon }); }

  #de(via) {
    if (!this.#vias.has(via)) this.#vias.set(via, pasaPorGijon(via) ? corrida(via, this.subida.ficha.origen) : null);
    return this.#vias.get(via);
  }

  llevar(via, p) {
    const de = this.#de(via);
    if (!de) return null;
    const { subida } = this;
    const boca = subida.bocas[0];
    const t = this.gijon.enElTunel(via, p);
    if (t && t.m < boca.largo) {
      if (t.m < -150 || Math.abs(t.l) > LADO) return null;
      const rumbo = Math.atan2(boca.dx, boca.dz) + t.gira;
      return { ...p, x: boca.x + boca.dx * t.m - boca.dz * t.l, z: boca.z + boca.dz * t.m + boca.dx * t.l, y: boca.y + (p.alto ?? 0), rumbo, pendiente: 0, curvatura: 0, margen: t.m - t.corte, costura: true };
    }
    const [x, z] = [p.x - de[0], p.z - de[1]];
    const q = subida.metro(x, z);
    if (!q || q.fuera || q.d > 45) return null;
    const aqui = subida.punto(q.s);
    const sube = Math.cos((p.rumbo ?? aqui.rumbo) - aqui.rumbo) >= 0 ? 1 : -1;
    return { ...p, x, z, y: aqui.y + (p.alto ?? 0), pendiente: aqui.pendiente * sube, margen: q.d > CARRETERA ? CARRETERA - q.d : CIMA - q.s };
  }

  toca(sitio, ya) { return Boolean(sitio) && sitio.margen > (ya || sitio.costura ? 0 : VUELVE); }
}
