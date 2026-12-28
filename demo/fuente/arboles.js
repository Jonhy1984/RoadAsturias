// Los árboles: de cerca, con sus hojas; a media distancia, con menos; de lejos, una foto plana. Dónde nacen lo dicen las reglas del juego.
import * as T from '../../js/terceros/three.module.min.js';
import { en } from '../../js/dibujo/piezas.js';
import { dado, suerte } from './azar.js';
import { HOJA, LISO, Lote, Malla, TRONCO } from './mallas.js';
import { FUNDIDO, TOPE } from './materiales.js';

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
export const FICHAS = { carbayu: [7.4, 7.4, 0], ocalito: [4.6, 11.8, 0], mato: [4.2, 2.4, -0.4] };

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

/** Con hojas: ramilletes repartidos por cada bola, y un corazón oscuro para que no se vea el cielo a través. */
function frondosa(clase, porMetro, tamano, hojas) {
  const m = new Malla();
  tronco(m, clase, hojas > 2 ? 8 : 5);
  const azar = dado(41 + clase.length);
  const [arriba, dir, giro, vuelta, q, nor, c] = [new T.Vector3(0, 1, 0), new T.Vector3(), new T.Quaternion(), new T.Quaternion(), new T.Vector3(), new T.Vector3(), color('#000')];
  const bolas = COPAS[clase];
  bolas.forEach(([r, x, y, z, e], b) => {
    m.meter(new T.IcosahedronGeometry(r * 0.88, hojas > 2 && !b ? 2 : 1), '#a3b596', en(x, y, z, { sy: e }), HOJA, (px, py) => 0.42 + 0.35 * suave(-r, r, py));
    const n = Math.round(r * r * e * porMetro) + 6;
    for (let i = 0; i < n; i += 1) {
      const alto = 1 - (2 * (i + 0.5)) / n;
      if (alto < -0.8) continue;
      const f = i * 2.39996 + azar() * 0.7;
      const w = Math.sqrt(1 - alto * alto);
      const fuera = 0.94 + 0.14 * azar();
      const sitio = new T.Vector3(x + Math.cos(f) * w * r * fuera, y + alto * r * e * fuera, z + Math.sin(f) * w * r * fuera);
      // La que cae dentro de otra bola no se ve
      if (bolas.some(([r2, x2, y2, z2, e2], b2) => b2 !== b && Math.hypot(sitio.x - x2, (sitio.y - y2) / e2, sitio.z - z2) < r2 * 0.86)) { azar(); azar(); azar(); continue; }
      nor.set(Math.cos(f) * w, alto / e, Math.sin(f) * w).normalize();
      dir.copy(nor).add(q.set(azar() - 0.5, azar() - 0.5, azar() - 0.5).multiplyScalar(1.15)).normalize();
      giro.setFromUnitVectors(arriba, dir).multiply(vuelta.setFromAxisAngle(arriba, azar() * 6.28));
      const t = tamano * (0.75 + 0.55 * azar()) * (clase === 'mato' ? 0.72 : 1);
      const hueco = 0.5 + 0.5 * suave(-0.75, 0.5, alto);
      const luz = 0.86 + 0.3 * azar();
      for (let h = 0; h < hojas; h += 1) {
        const a = (h * 6.2832) / hojas + 0.4 * azar();
        const [s, k, y0] = [Math.sin(a), Math.cos(a), 0.14 + 0.24 * azar()];
        const [largo, ancho] = [0.62, hojas > 2 ? 0.26 : 0.36];
        const base = m.puntos;
        [[-0.05, 0, 0, 0.84], [largo * 0.5, -ancho, y0 * 0.75, 1], [largo * 0.5, ancho, y0 * 0.75, 1], [largo, 0, y0, 1.16]].forEach(([d, l, sube, tono]) => {
          q.set(k * d - s * l, sube, s * d + k * l).multiplyScalar(t).applyQuaternion(giro).add(sitio);
          dir.copy(nor).multiplyScalar(0.75).add(arriba.clone().applyQuaternion(giro).multiplyScalar(0.45)).normalize();
          m.punto([q.x, q.y, q.z], [dir.x, dir.y, dir.z], c.setRGB(tono * luz, tono * luz, tono * luz * 0.94), HOJA, hueco);
        });
        m.i.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
      }
    }
  });
  return m;
}

/** Las formas de cada clase, de más a menos detalle. «hojas»: con la receta nueva; si no, las bolas del juego. */
export const formas = (clase) => ({ hojas: [frondosa(clase, 62, 0.5, 4), frondosa(clase, 27, 0.8, 2)], lisas: [lisa(clase, 1), lisa(clase, 1)], lejos: lisa(clase, 0) });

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

const CABIDA = [900, 1500]; // copias que caben en cada lote de cerca y a media distancia; en los de lejos, todas

/** Reparte cada árbol en la lista del detalle que le toca, según lo lejos que quede. */
export class Arboleda {
  #antes = null;
  #tronco = new T.Frustum();
  #ancha = new T.Box3();
  #m = new T.Matrix4();
  pintados = 0;

  constructor(lista, materiales, escena) {
    this.lista = lista;
    const solido = materiales.crear('SOLIDO', { defines: { LOTE: 1, FUNDE: 1 }, side: T.DoubleSide });
    this.lotes = CLASES.map((clase) => {
      const { hojas, lisas, lejos } = formas(clase);
      const lote = (m, cabida) => { const l = new Lote(m, solido, cabida); escena.add(l); return l; };
      return { hojas: hojas.map((m, i) => lote(m, CABIDA[i])), lisas: lisas.map((m, i) => lote(m, CABIDA[i])), lejos: lote(lejos, lista.cuantos) };
    });
    this.todos = this.lotes.flatMap((l) => [...l.hojas, ...l.lisas, l.lejos]);
  }

  /** Los impostores van todos en un solo lote: comparten la hoja de fotos. */
  ponerImpostores(lote) { this.impostores = lote; this.todos.push(lote); }

  /**
   * @param ojo la cámara
   * @param pone { camara, oclusion, niveles, impostores, frondosos, reserva }: qué mejoras están puestas
   */
  repartir(ojo, pone, forzar = false) {
    const { position: p, quaternion: q } = ojo;
    const a = this.#antes;
    // Si la cámara casi no se ha movido, vale el reparto de antes: por eso se mira con margen
    if (!forzar && a && a.p.distanceToSquared(p) < 1 && Math.abs(a.q.dot(q)) > 0.99997 && a.fov === ojo.fov && a.vista === this.oclusion?.vuelta) return false;
    this.#antes = pone.reserva && a ? Object.assign(a, { fov: ojo.fov, vista: this.oclusion?.vuelta }) : { p: p.clone(), q: q.clone(), fov: ojo.fov, vista: this.oclusion?.vuelta };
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
      if (pone.camara && !this.#tronco.intersectsBox(this.#ancha.copy(celda.caja).expandByScalar(2.5))) continue;
      if (pone.oclusion && celda.tapada) continue;
      for (const k of celda.arboles) {
        const d = Math.hypot(a0[k * 4] - p.x, a0[k * 4 + 1] - p.y, a0[k * 4 + 2] - p.z);
        const l = this.lotes[clase[k]];
        const cerca = pone.frondosos ? l.hojas : l.lisas;
        const lejos = pone.impostores ? this.impostores : l.lejos;
        const [c0, c1] = FUNDIDO.cerca;
        const [m0, m1] = FUNDIDO.medio;
        // En las franjas de cambio va en dos listas y se funde de una a otra. Con metro y medio de más, lo que se mueve la cámara entre repartos
        if (!pone.niveles) (d < 170 && cerca[0].cuantas < cerca[0].cabida ? cerca[0] : lejos).meter(lista, k);
        else if (d < c0 - 1.5) cerca[0].meter(lista, k);
        else if (d < c1 + 1.5) { cerca[0].meter(lista, k, 1); cerca[1].meter(lista, k, 2); }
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
