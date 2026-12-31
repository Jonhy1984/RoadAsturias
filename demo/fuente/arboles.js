// Los árboles: de cerca, con todas sus ramas; a media distancia, con menos; de lejos, una foto plana. Dónde nacen lo dicen las reglas del juego.
import * as T from '../../js/terceros/three.module.min.js';
import { en } from '../../js/dibujo/piezas.js';
import { dado, suerte } from './azar.js';
import { HOJA, HOJA_EXTRA, LISO, Lote, Malla, TRONCO } from './mallas.js';
import { FUNDIDO, TOPE } from './materiales.js';
import { cuartoDe } from './ramas.js';

const color = (c) => new T.Color(c);
const HOJAS = ['#5fa838', '#4f9a35', '#77b540', '#8fbf45', '#3f8a3a', '#b8b03c'].map(color);
const OCALITOS = ['#6f9f5f', '#7fae68', '#5f9156'].map(color);
export const CLASES = ['carbayu', 'ocalito', 'mato'];
// Las bolas de cada copa: radio, sitio y estirón. Las mismas del juego
const COPAS = {
  carbayu: [[2.3, 0, 4.4, 0, 0.9], [1.6, 1.5, 3.7, 0.5, 0.9], [1.5, -1.3, 3.9, -0.7, 0.9]],
  ocalito: [[1.35, 0, 8.6, 0, 1.9], [0.95, 0.75, 6.9, 0.3, 1.3], [0.8, -0.65, 7.7, -0.3, 1.4]],
  mato: [[1.05, 0, 0.6, 0, 0.9], [0.8, 0.9, 0.45, 0.2, 0.9]],
};
const PIES = { carbayu: [2.6, 0.32, '#8a6242'], ocalito: [8, 0.2, '#cdbfa6'] };
/** Ancho, alto y pie de la foto de cada clase, en metros. */
export const FICHAS = { carbayu: [9.4, 8.6, -0.2], ocalito: [6, 12.8, -0.2], mato: [5.4, 3, -0.5] };

const suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const blanco = color('#ffffff');

function tronco(m, clase, lados) {
  if (!PIES[clase]) return;
  const [alto, grueso, corteza] = PIES[clase];
  m.meter(new T.CylinderGeometry(grueso * 0.7, grueso, alto, lados, 1, true), corteza, en(0, alto / 2, 0), TRONCO, (x, y) => 0.45 + 0.5 * suave(alto / 2, -alto / 2 + 0.4, y));
}

/** Como en el juego: bolas lisas. */
function lisa(clase, detalle) {
  const m = new Malla();
  tronco(m, clase, 6);
  const [claro, oscuro, mezcla] = [blanco, color('#9fb39a'), color('#000')];
  COPAS[clase].slice(0, detalle ? 3 : 1).forEach(([r, x, y, z, e], b) => m.meter(new T.IcosahedronGeometry(detalle ? r : r * 1.15, detalle && !b ? 2 : 1), (px, py) => mezcla.copy(oscuro).lerp(claro, suave(-r * 0.8, r * 0.9, py)), en(x, y, z, { sy: e }), LISO, (px, py) => 0.55 + 0.45 * suave(-r, r * 0.6, py)));
  return m;
}

const V = (x, y, z) => new T.Vector3(x, y, z);
const ARRIBA = V(0, 1, 0);

/** Un palo que sigue unos puntos, cada vez más fino. */
function palo(m, puntos, gruesos, lados, corteza) {
  const [tan, lado, otro, nor] = [V(), V(1, 0, 0), V(), V()];
  const base = m.puntos;
  puntos.forEach((p, k) => {
    tan.subVectors(puntos[Math.min(k + 1, puntos.length - 1)], puntos[Math.max(k - 1, 0)]).normalize();
    lado.addScaledVector(tan, -lado.dot(tan)).normalize();
    otro.crossVectors(tan, lado);
    for (let q = 0; q <= lados; q += 1) {
      const a = (q / lados) * Math.PI * 2;
      nor.copy(lado).multiplyScalar(Math.cos(a)).addScaledVector(otro, Math.sin(a));
      m.punto([p.x + nor.x * gruesos[k], p.y + nor.y * gruesos[k], p.z + nor.z * gruesos[k]], nor.toArray(), corteza, TRONCO, 0.45 + 0.4 * suave(0, 1.2, p.y) - 0.3 * suave(2.2, 5, p.y), [0, 0]);
      m.ejes.push(p.x, p.y, p.z);
      if (q < lados && k < puntos.length - 1) { const b = base + k * (lados + 1) + q; m.i.push(b, b + lados + 1, b + 1, b + 1, b + lados + 1, b + lados + 2); }
    }
  });
}

/** Cómo crece cada clase. palos: ramas gordas; de: a qué altura empiezan; sube: lo tiesas que van; copa: centro y medidas; tamano: lado de cada rama con hojas. */
const PORTES = {
  carbayu: { alto: 4.3, grueso: 0.3, tuerce: 0.32, corteza: '#7d6a55', palos: 9, de: 0.36, largo: [2.9, 1.7], sube: [0.42, 1.25], copa: [V(0, 4.35, 0), V(3.15, 2.55, 3.15)], tamano: 1.55, principales: 62, extras: 120 },
  ocalito: { alto: 9.3, grueso: 0.2, tuerce: 0.22, corteza: '#cfc4b2', palos: 9, de: 0.52, largo: [1.9, 0.9], sube: [0.75, 1.3], copa: [V(0, 8.2, 0), V(1.65, 3.1, 1.65)], tamano: 1.5, principales: 40, extras: 70 },
  mato: { alto: 0.7, grueso: 0.05, tuerce: 0.2, corteza: '#6d5b49', palos: 5, de: 0.05, largo: [1, 0.7], sube: [0.5, 1.2], copa: [V(0.3, 0.75, 0.05), V(1.65, 1.0, 1.35)], tamano: 1.05, principales: 26, extras: 40 },
};

/**
 * Un árbol de verdad: tronco con sus ramas y, en las puntas, ramas con hojas de lámina transparente.
 * Las principales están siempre; las extras solo se ven de cerca, y crecen poco a poco al llegar (ver HOJAS en materiales.js).
 */
function frondosa(clase, deCerca) {
  const m = new Malla();
  m.ejes = [];
  const f = PORTES[clase];
  const azar = dado(57 + clase.length * 3);
  const corteza = color(f.corteza);
  const eje = Array.from({ length: 6 }, (_, k) => V((azar() - 0.5) * f.tuerce * k * 0.55, (f.alto * k) / 5, (azar() - 0.5) * f.tuerce * k * 0.55));
  eje[0].y = -0.25;
  if (clase !== 'mato') palo(m, eje, [1.55, 0.92, 0.8, 0.62, 0.42, 0.16].map((g) => g * f.grueso), deCerca ? 8 : 5, corteza);
  const curva = new T.CatmullRomCurve3(eje);
  const puntas = [];
  for (let k = 0; k < f.palos; k += 1) {
    const t = f.de + ((1 - f.de) * k) / f.palos;
    const a = k * 2.4 + azar() * 0.7;
    const largo = f.largo[0] + (f.largo[1] - f.largo[0]) * (k / f.palos);
    const sube = f.sube[0] + (f.sube[1] - f.sube[0]) * (k / f.palos);
    const p0 = curva.getPoint(t);
    const dir = V(Math.cos(a), sube * 0.7, Math.sin(a)).normalize();
    const p1 = p0.clone().addScaledVector(dir, largo * 0.5).add(V(0, 0.04, 0));
    const p2 = p1.clone().addScaledVector(dir.clone().add(V(0, 0.35, 0)).normalize(), largo * 0.5);
    const g = f.grueso * (0.42 - 0.2 * (k / f.palos));
    if (deCerca || k % 2 === 0) palo(m, [p0, p1, p2], [g, g * 0.62, g * 0.2], deCerca ? 5 : 3, corteza);
    puntas.push(p1, p2, p2);
  }
  puntas.push(eje[5], eje[5]);
  const [centro, medio] = f.copa;
  const cual = CLASES.indexOf(clase);
  const [u0, v0] = cuartoDe(cual);
  const [x, y, n, q, c] = [V(), V(), V(), V(), color('#000')];
  const meter = (sitio, tam, extra) => {
    // Hacia fuera de la copa y algo hacia arriba; en el ocalito, colgando
    const fuera = q.copy(sitio).sub(centro).divide(medio);
    const hondo = Math.min(1, fuera.length());
    n.copy(fuera).normalize();
    y.copy(n).multiplyScalar(clase === 'ocalito' ? 0.55 : 0.8).add(V((azar() - 0.5) * 1.1, clase === 'ocalito' ? 0.55 : 0.5, (azar() - 0.5) * 1.1)).normalize();
    x.crossVectors(y, V(azar() - 0.5, azar() - 0.5, azar() - 0.5)).normalize();
    const cara = V().crossVectors(x, y);
    if (cara.dot(n) < 0) { x.negate(); cara.negate(); }
    const luz = (0.82 + 0.32 * azar()) * (0.72 + 0.34 * hondo);
    const hueco = 0.34 + 0.66 * suave(0.25, 1, hondo) * (0.62 + 0.38 * suave(-0.9, 0.5, fuera.y));
    const base = m.puntos;
    // Un poco abombada, para que de canto no sea una línea
    for (const [a, b, d] of [[-0.5, -0.18, -0.10], [0.5, -0.18, -0.10], [-0.5, 0.82, -0.12], [0.5, 0.82, -0.12], [0, 0.34, 0.12]]) {
      const p = sitio.clone().addScaledVector(x, a * tam).addScaledVector(y, b * tam).addScaledVector(cara, d * tam);
      const o = p.clone().sub(centro).divide(medio).normalize().addScaledVector(cara, 0.35).addScaledVector(ARRIBA, 0.15).normalize();
      m.punto(p.toArray(), o.toArray(), c.setRGB(luz, luz, luz * 0.95), extra ? HOJA_EXTRA : HOJA, hueco, [u0 + 0.5 * (a + 0.5), v0 + 0.5 * (b + 0.18)]);
      m.ejes.push(sitio.x, sitio.y, sitio.z);
    }
    m.i.push(base, base + 1, base + 4, base + 1, base + 3, base + 4, base + 3, base + 2, base + 4, base + 2, base, base + 4);
  };
  const nacer = (cuantas, extra) => {
    for (let k = 0; k < cuantas; k += 1) {
      // Repartidas por la copa, tirando hacia la rama más cercana, para que hagan matas y no una bola
      const alto = 1 - (2 * (k + 0.5)) / cuantas;
      const a = k * 2.39996 + (extra ? 1.1 : 0);
      const r = (0.62 + 0.38 * Math.sqrt(azar())) * (extra ? 0.98 : 0.88);
      const w = Math.sqrt(1 - alto * alto);
      const p = V(Math.cos(a) * w * r, alto * r, Math.sin(a) * w * r).multiply(medio).add(centro);
      if (clase === 'mato') p.y = Math.max(p.y, 0.12);
      const rama = puntas.reduce((mejor, o) => (o.distanceToSquared(p) < mejor.distanceToSquared(p) ? o : mejor));
      p.lerp(rama, 0.16 + 0.22 * azar());
      meter(p, f.tamano * (extra ? 0.62 + 0.3 * azar() : 0.8 + 0.35 * azar()), extra);
    }
  };
  nacer(f.principales, false);
  if (deCerca) nacer(f.extras, true);
  return m;
}

/** Las formas de cada clase, de más a menos detalle. «hojas»: con la receta nueva; si no, las bolas del juego. */
export const formas = (clase) => ({ hojas: [frondosa(clase, true), frondosa(clase, false)], lisas: [lisa(clase, 1), lisa(clase, 1)], lejos: lisa(clase, 0) });

const PASO = 9;
export const CELDA = 32;

/** Dónde nace cada árbol, con las reglas del juego: bosque, setos en las lindes y alguno suelto. */
export function plantar(via, casas, finca) {
  const a0 = [], a1 = [], a2 = [], clase = [];
  const { x, z } = via.ficha;
  const [x0, x1, z0, z1] = [Math.min(...x) - 210, Math.max(...x) + 210, Math.min(...z) - 210, Math.max(...z) + 210];
  const poner = (c, px, pz, tam, giro, tono) => {
    const alto = tam * (0.85 + 0.3 * suerte(Math.round(px), Math.round(pz), 9));
    a0.push(px, via.suelo(px, pz) - 0.15, pz, giro);
    a1.push(tam, alto, c, 0);
    a2.push(...[tono.r, tono.g, tono.b].map((v) => Math.round(Math.sqrt(Math.min(1, v / TOPE)) * 255)), 255);
    clase.push(c);
  };
  for (let i = Math.ceil(x0 / PASO); i < x1 / PASO; i += 1) {
    for (let j = Math.ceil(z0 / PASO); j < z1 / PASO; j += 1) {
      const [px, pz] = [(i + suerte(i, j, 4)) * PASO, (j + suerte(i, j, 5)) * PASO];
      if (!via.enCorredor(px, pz)) continue;
      const uso = via.uso(px, pz);
      const { linde } = finca(px, pz);
      const tira = suerte(i, j, 6);
      const bosque = uso === 1;
      const seto = !bosque && uso !== 2 && linde < 5;
      if (tira > (bosque || seto ? 0.62 : uso === 2 ? 0.07 : uso === 3 ? 0.05 : 0.018)) continue;
      const d = via.libre(px, pz, 90);
      if (d < (bosque ? 8.5 : 9.5) || casas.tocan(px, pz, 4) || (bosque && d > 120 && tira > 0.34)) continue;
      const [giro, azar] = [suerte(i, j, 7) * 6.28, suerte(i, j, 8)];
      if (seto && azar < 0.72) { poner(2, px, pz, 0.8 + azar * 1.1, giro, HOJAS[Math.floor(azar * 60) % 5]); continue; }
      const tam = 0.85 + 0.75 * suerte(i, j, 10);
      const ocalito = bosque && suerte(Math.floor(px / 90), Math.floor(pz / 90), 11) > 0.62;
      if (ocalito) poner(1, px, pz, tam * 1.15, giro, OCALITOS[Math.floor(azar * 3)]);
      else poner(0, px, pz, tam, giro, HOJAS[Math.floor(azar * HOJAS.length)]);
    }
  }
  return enCeldas(a0, a1, a2, clase);
}

/** La lista de árboles, repartida por celdas. */
export function enCeldas(a0, a1, a2, clase) {
  const lista = { a0: new Float32Array(a0), a1: new Float32Array(a1), a2: new Uint8Array(a2), clase: new Uint8Array(clase), cuantos: clase.length };
  // Por celdas de 32 metros, para descartar de golpe las que no se ven
  const celdas = new Map();
  for (let k = 0; k < clase.length; k += 1) {
    const [px, py, pz] = [a0[k * 4], a0[k * 4 + 1], a0[k * 4 + 2]];
    const clave = `${Math.floor(px / CELDA)},${Math.floor(pz / CELDA)}`;
    if (!celdas.has(clave)) celdas.set(clave, { caja: new T.Box3(), arboles: [] });
    const celda = celdas.get(clave);
    const [ancho, alto] = [FICHAS[CLASES[clase[k]]][0] * 0.5 * a1[k * 4], FICHAS[CLASES[clase[k]]][1] * a1[k * 4 + 1]];
    celda.caja.expandByPoint(new T.Vector3(px - ancho, py - 0.5, pz - ancho)).expandByPoint(new T.Vector3(px + ancho, py + alto, pz + ancho));
    celda.arboles.push(k);
  }
  return { ...lista, celdas: [...celdas.values()] };
}

const CABIDA = [900, 3000]; // copias que caben en cada lote de cerca y a media distancia; en los de lejos, todas

/** Reparte cada árbol en la lista del detalle que le toca, según lo lejos que quede. */
export class Arboleda {
  #antes = null;
  #tronco = new T.Frustum();
  #ancha = new T.Box3();
  #m = new T.Matrix4();
  pintados = 0;

  constructor(lista, materiales, escena) {
    this.lista = lista;
    const solido = materiales.crear('SOLIDO', { defines: { LOTE: 1, FUNDE: 1, HOJAS: 1 }, side: T.DoubleSide, alphaToCoverage: true });
    const liso = materiales.crear('SOLIDO', { defines: { LOTE: 1, FUNDE: 1 }, side: T.DoubleSide, alphaToCoverage: true });
    this.lotes = CLASES.map((clase) => {
      const { hojas, lisas, lejos } = formas(clase);
      const lote = (m, cabida) => { const l = new Lote(m, m.ejes ? solido : liso, cabida); escena.add(l); return l; };
      return { hojas: hojas.map((m, i) => lote(m, CABIDA[i])), lisas: lisas.map((m, i) => lote(m, CABIDA[i])), lejos: lote(lejos, lista.cuantos) };
    });
    this.todos = this.lotes.flatMap((l) => [...l.hojas, ...l.lisas, l.lejos]);
  }

  /** Los impostores van todos en un solo lote: comparten la hoja de fotos. */
  ponerImpostores(lote) { this.impostores = lote; this.todos.push(lote); }

  /**
   * @param ojo la cámara
   * @param pone { camara, niveles, impostores, frondosos, reserva }: qué mejoras están puestas
   */
  repartir(ojo, pone, forzar = false) {
    const { position: p, quaternion: q } = ojo;
    const a = this.#antes;
    // Si la cámara casi no se ha movido, vale el reparto de antes: por eso se mira con margen
    if (!forzar && a && a.p.distanceToSquared(p) < 1 && Math.abs(a.q.dot(q)) > 0.99997 && a.fov === ojo.fov) return false;
    this.#antes = pone.reserva && a ? Object.assign(a, { fov: ojo.fov }) : { p: p.clone(), q: q.clone(), fov: ojo.fov };
    this.#antes.p.copy(p);
    this.#antes.q.copy(q);
    this.#tronco.setFromProjectionMatrix(this.#m.multiplyMatrices(ojo.projectionMatrix, ojo.matrixWorldInverse));
    // Sin reserva se tira todo y se pide sitio nuevo cada vez, como haría un programa descuidado
    if (!pone.reserva) for (const l of this.todos) if (l.cuantas) { l.geometry.dispose(); l.reservar(l.cabida); }
    for (const l of this.todos) l.vaciar();
    const { lista } = this;
    const { a0, clase } = lista;
    this.pintados = 0;
    for (const celda of lista.celdas) {
      if (pone.camara && !this.#tronco.intersectsBox(this.#ancha.copy(celda.caja).expandByScalar(2.5 + celda.caja.distanceToPoint(p) * 0.012))) continue;
      for (const k of celda.arboles) {
        const d = Math.hypot(a0[k * 4] - p.x, a0[k * 4 + 1] - p.y, a0[k * 4 + 2] - p.z);
        const l = this.lotes[clase[k]];
        const cerca = pone.frondosos ? l.hojas : l.lisas;
        const lejos = pone.impostores ? this.impostores : l.lejos;
        const c1 = FUNDIDO.cerca[1];
        const [m0, m1] = FUNDIDO.medio;
        // De cerca a media distancia no hay cambio que se vea: las ramas de más ya han encogido. A lo lejos va en dos listas: primero aparece la foto y luego se va el árbol
        if (!pone.niveles) (d < 170 && cerca[0].cuantas < cerca[0].cabida ? cerca[0] : lejos).meter(lista, k);
        else if (d < c1 + 1.5) cerca[0].meter(lista, k);
        else if (d < m0 - 1.5) cerca[1].meter(lista, k);
        else if (d < m1 + 1.5) { cerca[1].meter(lista, k, 3); lejos.meter(lista, k, 4); }
        else lejos.meter(lista, k);
        this.pintados += 1;
      }
    }
    for (const l of this.todos) l.subir();
    return true;
  }
}
