// La tela: ropa tendida y banderas. Cada paño es una rejilla de puntos unidos por hilos que no estiran; el viento empuja y el peso tira.
// Solo se mueven los que quedan cerca. Con la simulación apagada, cuelgan quietos.
import * as T from '../../js/terceros/three.module.min.js';
import { suerte } from './azar.js';
import { TOPE } from './materiales.js';

const VIVOS = 75; // metros a los que se simula
const SE_VE = 170;
const PASO = 1 / 60;
const ROPA = ['#f2f0ea', '#dfe8f0', '#b8403a', '#3d6ea5', '#f0d9a0', '#6f9a76', '#d98a94', '#e9e6dc'];

/** Un paño de nx por ny puntos. */
class Pano {
  constructor({ nx, ny, ancho, alto, sitio, color, sujeto, peso, holgura = 1 }) {
    Object.assign(this, { nx, ny, sujeto, peso });
    const n = nx * ny;
    [this.p, this.q, this.nor, this.casa] = [new Float32Array(n * 3), new Float32Array(n * 3), new Float32Array(n * 4), new Float32Array(n * 3)];
    const tinte = new Uint8Array(n * 4);
    const v = new T.Vector3();
    const c = new T.Color();
    for (let j = 0; j < ny; j += 1) for (let i = 0; i < nx; i += 1) {
      const k = j * nx + i;
      v.set((i / (nx - 1) - 0.5) * ancho * holgura, -(j / (ny - 1)) * alto, 0).applyMatrix4(sitio);
      this.p.set(v.toArray(), k * 3);
      c.set(color(i / (nx - 1), j / (ny - 1)));
      tinte.set([c.r, c.g, c.b].map((x) => Math.round(Math.sqrt(Math.min(1, x / TOPE)) * 255)), k * 4);
    }
    this.q.set(this.p);
    this.casa.set(this.p);
    this.hilos = [];
    const hilo = (a, b) => this.hilos.push(a, b, Math.hypot(this.p[a * 3] - this.p[b * 3], this.p[a * 3 + 1] - this.p[b * 3 + 1], this.p[a * 3 + 2] - this.p[b * 3 + 2]) / holgura);
    const indice = [];
    for (let j = 0; j < ny; j += 1) for (let i = 0; i < nx; i += 1) {
      const k = j * nx + i;
      if (i < nx - 1) hilo(k, k + 1);
      if (j < ny - 1) hilo(k, k + nx);
      if (i < nx - 1 && j < ny - 1) { hilo(k, k + nx + 1); hilo(k + 1, k + nx); indice.push(k, k + nx, k + 1, k + 1, k + nx, k + nx + 1); }
      if (i < nx - 2) hilo(k, k + 2);
      if (j < ny - 2) hilo(k, k + 2 * nx);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(this.p, 3).setUsage(T.DynamicDrawUsage));
    g.setAttribute('nor', new T.BufferAttribute(this.nor, 4).setUsage(T.DynamicDrawUsage));
    g.setAttribute('tinte', new T.BufferAttribute(tinte, 4, true));
    g.setIndex(indice);
    this.g = g;
    this.centro = new T.Vector3().fromArray(this.p, Math.floor(n / 2) * 3);
    this.normales();
  }

  /** Un sexagésimo de segundo. viento: [x, z] en metros por segundo */
  paso(viento, t) {
    const { p, q, nx, ny, nor, hilos, sujeto, casa, peso } = this;
    const n = nx * ny;
    for (let k = 0; k < n; k += 1) {
      const e = k * 3;
      const racha = 0.75 + 0.5 * Math.sin(t * 2.3 + p[e] * 0.9 + p[e + 2] * 0.7) + 0.35 * Math.sin(t * 7.1 + p[e + 1] * 5 + p[e] * 2);
      // El viento empuja según lo de cara que le pille cada trozo
      const cara = nor[k * 4] * viento[0] * racha + nor[k * 4 + 2] * viento[1] * racha;
      const a = [nor[k * 4] * cara * 3.2 + viento[0] * 0.5, nor[k * 4 + 1] * cara * 3.2 - 9.8 * peso, nor[k * 4 + 2] * cara * 3.2 + viento[1] * 0.5];
      for (let m = 0; m < 3; m += 1) { const antes = p[e + m]; p[e + m] += (p[e + m] - q[e + m]) * 0.975 + a[m] * PASO * PASO; q[e + m] = antes; }
    }
    for (let vez = 0; vez < 5; vez += 1) {
      for (let h = 0; h < hilos.length; h += 3) {
        const [a, b] = [hilos[h] * 3, hilos[h + 1] * 3];
        const [x, y, z] = [p[b] - p[a], p[b + 1] - p[a + 1], p[b + 2] - p[a + 2]];
        const d = Math.sqrt(x * x + y * y + z * z) || 1e-6;
        const f = ((d - hilos[h + 2]) / d) * 0.5;
        p[a] += x * f; p[a + 1] += y * f; p[a + 2] += z * f;
        p[b] -= x * f; p[b + 1] -= y * f; p[b + 2] -= z * f;
      }
      for (const k of sujeto) for (let m = 0; m < 3; m += 1) p[k * 3 + m] = casa[k * 3 + m];
    }
  }

  normales() {
    const { p, nor, nx, ny } = this;
    for (let j = 0; j < ny; j += 1) for (let i = 0; i < nx; i += 1) {
      const [l, r, u, d] = [j * nx + Math.max(0, i - 1), j * nx + Math.min(nx - 1, i + 1), Math.max(0, j - 1) * nx + i, Math.min(ny - 1, j + 1) * nx + i].map((k) => k * 3);
      const [ax, ay, az, bx, by, bz] = [p[r] - p[l], p[r + 1] - p[l + 1], p[r + 2] - p[l + 2], p[u] - p[d], p[u + 1] - p[d + 1], p[u + 2] - p[d + 2]];
      const [x, y, z] = [ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx];
      const k = (j * nx + i) * 4;
      const s = 1 / (Math.sqrt(x * x + y * y + z * z) || 1);
      nor[k] = x * s; nor[k + 1] = y * s; nor[k + 2] = z * s; nor[k + 3] = 1;
    }
    this.g.attributes.position.needsUpdate = true;
    this.g.attributes.nor.needsUpdate = true;
  }
}

/** La bandera de Asturias: la cruz amarilla sobre azul. */
const asturias = (u, v) => (Math.abs(u - 0.42) < 0.05 || (Math.abs(v - 0.42) < 0.07 && u > 0.14 && u < 0.72) ? (v > 0.08 && v < 0.92 ? '#f3c21b' : '#1f6fc0') : '#1f6fc0');

export class Telas {
  grupo = new T.Group();
  #t = 0;
  #resto = 0;

  /**
   * @param tendales { M, ancha, suelo }: la fachada de la que cuelgan; mastiles: [x, y, z] del pie de cada bandera
   * @param malla recibe postes y cuerdas: function (M, ancho, alto, largo, color)
   */
  constructor(materiales, tendales, mastiles, caja) {
    const material = materiales.crear('SOLIDO', { side: T.DoubleSide, defines: { PANO: 1 } });
    this.panos = [];
    const colgar = (pano) => {
      const m = new T.Mesh(pano.g, material);
      Object.assign(m, { frustumCulled: false, matrixAutoUpdate: false });
      m.layers.set(1);
      this.grupo.add(m);
      this.panos.push(Object.assign(pano, { m }));
    };
    tendales.forEach(({ M, ancha }, i) => {
      const largo = Math.min(5, ancha - 1);
      const de = (x, y, z) => M.clone().multiply(new T.Matrix4().makeTranslation(x, y, z));
      for (const s of [-1, 1]) caja(de((s * largo) / 2, 0.75, 2.6), 0.07, 2.4, 0.07, '#8b8f91');
      caja(de(0, 1.9, 2.6), largo, 0.015, 0.015, '#d5d5d0');
      let x = -largo / 2 + 0.3;
      for (let k = 0; x < largo / 2 - 0.5; k += 1) {
        const r = suerte(i, k, 71);
        const [ancho, alto] = r < 0.3 ? [1.15, 1.25] : r < 0.7 ? [0.55, 0.7] : [0.42, 0.95];
        const [nx, ny] = [Math.max(5, Math.round(ancho / 0.11)), Math.max(6, Math.round(alto / 0.12))];
        const tono = ROPA[Math.floor(suerte(i, k, 72) * ROPA.length)];
        colgar(new Pano({ nx, ny, ancho, alto, sitio: de(x + ancho / 2, 1.89, 2.6), color: (u, v) => (r < 0.3 && v > 0.82 && v < 0.9 ? '#3d6ea5' : tono), peso: 1, holgura: 0.94, sujeto: [0, 1, Math.floor(nx / 2), nx - 2, nx - 1] }));
        x += ancho + 0.14;
      }
    });
    mastiles.forEach(([x, y, z], i) => {
      const alto = 6.5;
      caja(new T.Matrix4().makeTranslation(x, y + alto / 2 - 0.5, z), 0.09, alto + 1, 0.09, '#d9dcdd');
      const [nx, ny] = [22, 14];
      const sitio = new T.Matrix4().makeRotationY(0.5 + i).setPosition(x, y + alto - 0.1, z).multiply(new T.Matrix4().makeTranslation(0.95, 0, 0));
      colgar(new Pano({ nx, ny, ancho: 1.8, alto: 1.2, sitio, color: asturias, peso: 0.32, sujeto: Array.from({ length: ny }, (_, j) => j * nx) }));
    });
  }

  /** @param viento cuánto sopla, en metros por segundo; mueve: si la simulación está puesta */
  mover(dt, ojo, viento, mueve) {
    this.#t += dt;
    this.#resto = Math.min(this.#resto + dt, 3 * PASO);
    let pasos = 0;
    while (this.#resto >= PASO) { this.#resto -= PASO; pasos += 1; }
    const v = [viento * 0.87, viento * 0.49];
    for (const pano of this.panos) {
      const d = pano.centro.distanceTo(ojo);
      pano.m.visible = d < SE_VE;
      if (!mueve || !pasos || d > VIVOS) continue;
      for (let k = 0; k < pasos; k += 1) pano.paso(v, this.#t);
      pano.normales();
    }
  }
}
