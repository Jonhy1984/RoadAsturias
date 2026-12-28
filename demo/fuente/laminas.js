// Las texturas de la demo, hechas por cuentas al cargar: ni un archivo de imagen.
// Cada lámina lleva el relieve (rojo y verde), la rugosidad (azul) y el tono (alfa). Van apiladas en una sola textura.
import * as T from '../../js/terceros/three.module.min.js';

const N = 512;
const az = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
const lisa = (t) => t * t * (3 - 2 * t);

/** Ruido que casa por los bordes, con nx por ny manchas. */
function ruido(nx, ny, k, n = N) {
  const g = Float32Array.from({ length: nx * ny }, (_, i) => az(i + 1, k));
  const salida = new Float32Array(n * n);
  for (let y = 0; y < n; y += 1) {
    const b = (y / n) * ny;
    const [j, v] = [Math.floor(b), lisa(b % 1)];
    const [f0, f1] = [(j % ny) * nx, ((j + 1) % ny) * nx];
    for (let x = 0; x < n; x += 1) {
      const a = (x / n) * nx;
      const [i, u] = [Math.floor(a), lisa(a % 1)];
      const i1 = (i + 1) % nx;
      salida[y * n + x] = (g[f0 + i] * (1 - u) + g[f0 + i1] * u) * (1 - v) + (g[f1 + i] * (1 - u) + g[f1 + i1] * u) * v;
    }
  }
  return salida;
}

/** Piedrinas redondas: alto y tono de cada punto. */
function chinas(cuantas, r0, r1, k) {
  const [h, c] = [new Float32Array(N * N), new Float32Array(N * N).fill(-1)];
  for (let n = 0; n < cuantas; n += 1) {
    const [x, y, r, e, f, t] = [az(n, k) * N, az(n, k + 1) * N, r0 + (r1 - r0) * az(n, k + 2) ** 2, 0.6 + 0.4 * az(n, k + 3), az(n, k + 4) * 3.1, az(n, k + 5)];
    const [s, co] = [Math.sin(f), Math.cos(f)];
    for (let j = -Math.ceil(r); j <= r; j += 1) {
      for (let i = -Math.ceil(r); i <= r; i += 1) {
        const d = Math.hypot((i * co + j * s) / r, (j * co - i * s) / (r * e));
        if (d >= 1) continue;
        const q = ((Math.floor(y + j) + N) % N) * N + ((Math.floor(x + i) + N) % N);
        const alto = Math.sqrt(1 - d ** 3) * (0.5 + (0.5 * r) / r1);
        if (alto > h[q]) { h[q] = alto; c[q] = t; }
      }
    }
  }
  return { h, c };
}

/** @param hacer (punto, x, y) → [alto, rugosidad, tono], de 0 a 1 */
function pintar(datos, capa, fuerza, hacer) {
  const h = new Float32Array(N * N);
  const d = datos.subarray(capa * N * N * 4, (capa + 1) * N * N * 4);
  for (let q = 0; q < N * N; q += 1) {
    const [a, r, t] = hacer(q, q % N, Math.floor(q / N));
    h[q] = a;
    d[q * 4 + 2] = r * 255;
    d[q * 4 + 3] = Math.min(1, t) * 255;
  }
  const canto = (v) => Math.max(0, Math.min(255, 127.5 + v * fuerza * 127.5));
  for (let y = 0; y < N; y += 1) {
    const [arriba, abajo] = [((y + N - 1) % N) * N, ((y + 1) % N) * N];
    for (let x = 0; x < N; x += 1) {
      const q = y * N + x;
      d[q * 4] = canto(h[y * N + ((x + N - 1) % N)] - h[y * N + ((x + 1) % N)]);
      d[q * 4 + 1] = canto(h[arriba + x] - h[abajo + x]);
    }
  }
}

/** Asfalto, grava, tierra, corteza, revoco y teja, en ese orden. */
export function* hacerLaminas() {
  const datos = new Uint8Array(N * N * 4 * 6);
  const [a, b, c, e] = [ruido(8, 8, 1), ruido(32, 32, 2), ruido(128, 128, 3), ruido(256, 256, 4)];
  yield;
  const grano = chinas(9000, 2, 6.5, 10);
  yield;
  pintar(datos, 0, 1.1, (q) => [grano.h[q] * 0.85 + e[q] * 0.15, 0.95 - 0.28 * grano.h[q], 0.26 + 0.34 * grano.h[q] + 0.4 * Math.max(0, grano.c[q]) ** 3]);
  const canto = chinas(1500, 4, 19, 20);
  yield;
  pintar(datos, 1, 2.6, (q) => [canto.h[q] * 0.8 + c[q] * 0.12, 0.95 - 0.2 * canto.h[q], canto.c[q] < 0 ? 0.25 + 0.15 * c[q] : 0.42 + 0.55 * canto.c[q]]);
  yield;
  pintar(datos, 2, 3, (q) => { const h = a[q] * 0.45 + b[q] * 0.35 + c[q] * 0.2; return [h, 0.95, 0.25 + 0.5 * h + 0.1 * e[q]]; });
  const [v1, v2, v3] = [ruido(14, 3, 5), ruido(30, 6, 6), ruido(90, 20, 7)];
  pintar(datos, 3, 3.4, (q) => { const h = Math.min(1, Math.abs(v1[q] * 0.55 + v2[q] * 0.3 + v3[q] * 0.15 - 0.5) * 6.4); return [h * 0.85 + c[q] * 0.15, 0.95 - 0.15 * h, 0.12 + 0.6 * h + 0.15 * c[q]]; });
  yield;
  pintar(datos, 4, 1.5, (q) => { const h = b[q] * 0.3 + c[q] * 0.45 + e[q] * 0.25; return [h, 0.9, 0.36 + 0.2 * a[q] + 0.12 * h]; });
  // Teja árabe: cuatro canales por cuatro hileras
  pintar(datos, 5, 5, (q, x, y) => {
    const [u, v] = [((x / N) * 4) % 1, ((y / N) * 4) % 1];
    const loma = Math.sqrt(Math.max(0, 1 - ((u - 0.5) * 2.05) ** 2));
    const cual = az(Math.floor((x / N) * 4) + Math.floor((y / N) * 4) * 7, 8);
    return [loma * 0.75 + (1 - v) * 0.2, 0.72 + 0.2 * c[q], 0.08 + 0.42 * loma * (0.55 + 0.45 * Math.min(1, (1 - v) * 7)) + 0.22 * cual + 0.08 * b[q]];
  });
  yield;
  const laminas = new T.DataArrayTexture(datos, N, N, 6);
  Object.assign(laminas, { wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, magFilter: T.LinearFilter, minFilter: T.LinearMipmapLinearFilter, generateMipmaps: true, anisotropy: 8, needsUpdate: true });
  // El ruido para el campo: 32 manchas por lado, en tres tamaños
  const M = 256;
  const [m1, m2, m3] = [ruido(32, 32, 30, M), ruido(64, 64, 31, M), ruido(128, 128, 32, M)];
  const manchas = new T.DataTexture(Uint8Array.from(m1, (v, q) => Math.max(0, Math.min(1, (v * 0.6 + m2[q] * 0.27 + m3[q] * 0.13 - 0.5) * 1.5 + 0.5)) * 255), M, M, T.RedFormat);
  Object.assign(manchas, { wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, magFilter: T.LinearFilter, minFilter: T.LinearMipmapLinearFilter, generateMipmaps: true, needsUpdate: true });
  return { laminas, manchas };
}
