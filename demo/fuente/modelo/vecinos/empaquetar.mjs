// Junta a todos los vecinos en un archivo: formas encogidas en tres detalles y movimientos en números cortos.
import { readFileSync, readdirSync, writeFileSync, copyFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { gzipSync } from 'node:zlib';
import { MeshoptSimplifier as S, MeshoptEncoder as En } from '/tmp/cons/node_modules/meshoptimizer/index.js';
await S.ready; await En.ready;
const [ORIGEN, DESTINO] = process.argv.slice(2);
execFileSync('python3', ['-I', '-c', `
import numpy as np,glob,sys
for f in glob.glob('${ORIGEN}*.npz'):
    d=np.load(f);b=b'';import json;m={}
    for k in d.files:
        a=d[k].astype(np.int32 if k in('H','I') else np.float32);m[k]=[len(b),list(a.shape)];b+=a.tobytes()
    open(f[:-4]+'.crudo','wb').write(b);json.dump(m,open(f[:-4]+'.mapa','w'))
`]);
const trozos = []; let sitio = 0;
const meter = (a) => { const b = Buffer.from(a.buffer, a.byteOffset, a.byteLength); const s = sitio; trozos.push(b); sitio += b.length; const r = (4 - (sitio % 4)) % 4; if (r) { trozos.push(Buffer.alloc(r)); sitio += r; } return s; };
const fichas = {};
for (const f of readdirSync(ORIGEN).filter((x) => x.endsWith('.mapa')).sort()) {
  const n = f.slice(0, -5);
  const mapa = JSON.parse(readFileSync(`${ORIGEN}${f}`)); const crudo = readFileSync(`${ORIGEN}${n}.crudo`); const ficha = JSON.parse(readFileSync(`${ORIGEN}${n}.json`));
  const de = (k, T = Float32Array) => { const [o, forma] = mapa[k]; return new T(crudo.buffer.slice(crudo.byteOffset + o, crudo.byteOffset + o + 4 * forma.reduce((a, b) => a * b, 1))); };
  const [P, N, U, H, w, corte] = [de('P'), de('N'), de('U'), de('H', Int32Array), de('w'), de('corte')]; const I = Uint32Array.from(de('I', Int32Array)); const cuantos = P.length / 3;
  // Niveles: cada uno, con los mismos puntos y menos caras
  const at = new Float32Array(cuantos * 5); for (let k = 0; k < cuantos; k += 1) { at.set(N.subarray(k * 3, k * 3 + 3), k * 5); at.set(U.subarray(k * 2, k * 2 + 2), k * 5 + 3); }
  const persona = ficha.tipo === 'persona'; const metas = persona ? [4600, 1500, 420] : ficha.metas ?? [Math.min(I.length / 3, 3200), 1000, 300];
  const niveles = metas.map((m, e) => {
    if (I.length / 3 <= m) return I;
    let [r] = S.simplifyWithAttributes(I, P, 3, at, 5, [0.25, 0.25, 0.25, 0.6, 0.6], null, m * 3, e ? 0.2 : 0.05, []);
    if (e && r.length / 3 > m * 1.35) [r] = S.simplifySloppy(r, P, 3, null, m * 3, 0.3);
    return r;
  });
  // Los puntos que ya no usa nadie, fuera, y el resto en el orden en que se piden
  const junto = Uint32Array.from(niveles.flatMap((x) => [...En.reorderMesh(Uint32Array.from(x), true, false) && x])); // los puntos, en el orden en que se piden
  const orden = new Uint32Array(cuantos).fill(0xffffffff); let usados = 0;
  for (let k = 0; k < junto.length; k += 1) { if (orden[junto[k]] === 0xffffffff) { orden[junto[k]] = usados; usados += 1; } junto[k] = orden[junto[k]]; }
  const lo = [0, 1, 2].map((e) => { let m = Infinity; for (let k = e; k < P.length; k += 3) m = Math.min(m, P[k]); return m; }); const hi = [0, 1, 2].map((e) => { let m = -Infinity; for (let k = e; k < P.length; k += 3) m = Math.max(m, P[k]); return m; });
  const [c, r] = [lo.map((v, e) => (v + hi[e]) / 2), lo.map((v, e) => Math.max(1e-3, (hi[e] - v) / 2))];
  const dato = new ArrayBuffer(usados * 24); const [i16, i8, u8, u16] = [new Int16Array(dato), new Int8Array(dato), new Uint8Array(dato), new Uint16Array(dato)];
  for (let v = 0; v < cuantos; v += 1) {
    const d = orden[v]; if (d === 0xffffffff || d >= usados) continue;
    const l = Math.hypot(N[v * 3], N[v * 3 + 1], N[v * 3 + 2]) || 1;
    for (let e = 0; e < 3; e += 1) { i16[d * 12 + e] = Math.round(((P[v * 3 + e] - c[e]) / r[e]) * 32767); i8[d * 24 + 8 + e] = Math.round((N[v * 3 + e] / l) * 127); u8[d * 24 + 16 + e] = H[v * 3 + e]; u8[d * 24 + 20 + e] = Math.round(w[v * 3 + e] * 255); }
    i16[d * 12 + 3] = 0; i8[d * 24 + 11] = corte[v] ? 127 : 0;
    for (let e = 0; e < 2; e += 1) u16[d * 12 + 6 + e] = Math.round(Math.min(1, Math.max(0, U[v * 2 + e])) * 65535);
  }
  const puntos = meter(new Uint8Array(dato)); let q = 0; const indices = niveles.map((x) => { const a = Uint16Array.from(junto.subarray(q, q + x.length)); q += x.length; return [meter(a), x.length]; });
  for (const [k, clip] of Object.entries(ficha.clips)) { const A = de(`c_${k}`); const a = new Int16Array(A.length); let t = 0; for (let v = 0; v < A.length; v += 1) { const x = v % 4 === 3 ? A[v] * 6000 : A[v] * 16000; t = Math.max(t, Math.abs(x)); a[v] = Math.round(x); } if (t > 32767) console.log('SE SALE', n, k, t); clip.en = meter(a); }
  fichas[n] = { ...ficha, nombre: undefined, metas: undefined, puntos, cuantos: usados, centro: c, medio: r, niveles: indices };
  copyFileSync(`${ORIGEN}${n}.webp`, `${DESTINO}${n}.webp`); if (existsSync(`${ORIGEN}${n}_m.webp`)) { copyFileSync(`${ORIGEN}${n}_m.webp`, `${DESTINO}${n}_m.webp`); fichas[n].mascara = 1; }
  console.log(n, usados, indices.map(([, l]) => l / 3).join(' '));
}
const texto = Buffer.from(JSON.stringify(fichas)); const largo = Buffer.alloc(4); const pad = Buffer.alloc((4 - (texto.length % 4)) % 4, 32); largo.writeUInt32LE(texto.length + pad.length);
const todo = gzipSync(Buffer.concat([largo, texto, pad, ...trozos]), { level: 9 }); writeFileSync(`${DESTINO}vecinos.bin.gz`, todo); console.log('total', (todo.length / 1e6).toFixed(2), 'MB, crudo', (sitio / 1e6).toFixed(2));
