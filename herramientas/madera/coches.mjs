// Aligera los coches de coches.py y los deja en madera/coches.bin (tres detalles de cada uno) y madera/coches.json.
// Uso: node herramientas/madera/coches.mjs carpeta_con_node_modules carpeta_de_trabajo   (hace falta meshoptimizer)
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const [, , nm, trabajo] = process.argv;
const { MeshoptSimplifier: S } = await import(pathToFileURL(createRequire(`${nm}/`).resolve('meshoptimizer')).href);
await S.ready;
const CLASES = ['cuerpo', 'cristal', 'luz', 'rueda'];
const DETALLES = [[0.3, 0.012], [0.11, 0.05], [0.035, 0.2]];
const coches = JSON.parse(readFileSync(`${trabajo}/partes.json`));
const [bloques, indice] = [[], {}];
let desde = 0;
for (const [nombre, partes] of Object.entries(coches)) {
  indice[nombre] = DETALLES.map(([parte, error]) => {
    const [p, n, u, c, ind] = [[], [], [], [], []];
    for (const q of partes) {
      const v = q.p.length / 3;
      const pos = new Float32Array(q.p);
      const atr = new Float32Array(v * 5);
      for (let k = 0; k < v; k += 1) atr.set([q.n[k * 3], q.n[k * 3 + 1], q.n[k * 3 + 2], q.u[k * 2] * 4, q.u[k * 2 + 1] * 3], k * 5);
      const meta = Math.max(36, Math.round((q.i.length / 3) * (q.clase === 'cristal' ? Math.sqrt(parte) : parte)) * 3);
      let [caras] = S.simplifyWithAttributes(new Uint32Array(q.i), pos, 3, atr, 5, [0.25, 0.25, 0.25, 0.5, 0.5], null, meta, error, ['Prune']);
      if (parte < 0.2 && caras.length > meta * 1.4) [caras] = S.simplifySloppy(new Uint32Array(q.i), pos, 3, null, meta, 0.15);
      const nuevo = new Map();
      for (const i of caras) {
        if (!nuevo.has(i)) {
          nuevo.set(i, c.length);
          p.push(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]);
          n.push(q.n[i * 3], q.n[i * 3 + 1], q.n[i * 3 + 2]);
          u.push(q.u[i * 2], q.u[i * 2 + 1]);
          c.push(CLASES.indexOf(q.clase));
        }
        ind.push(nuevo.get(i));
      }
    }
    // Sitio en milímetros, normal en 8 bits y clase, dibujo en 16 bits, caras en 16 bits
    const b = Buffer.alloc(c.length * 14 + ind.length * 2);
    for (let k = 0; k < c.length; k += 1) {
      for (let e = 0; e < 3; e += 1) { b.writeInt16LE(Math.round(p[k * 3 + e] * 1000), k * 14 + e * 2); b.writeInt8(Math.round(n[k * 3 + e] * 127), k * 14 + 6 + e); }
      b.writeUInt8(c[k], k * 14 + 9);
      b.writeUInt16LE(Math.round(u[k * 2] * 65535), k * 14 + 10);
      b.writeUInt16LE(Math.round(u[k * 2 + 1] * 65535), k * 14 + 12);
    }
    ind.forEach((v, k) => b.writeUInt16LE(v, c.length * 14 + k * 2));
    bloques.push(b);
    const sale = [desde, c.length, ind.length];
    desde += b.length;
    return sale;
  });
  console.log(nombre, indice[nombre].map(([, v, i]) => `${v}/${i / 3}`).join('  '));
}
writeFileSync('madera/coches.bin', Buffer.concat(bloques));
writeFileSync('madera/coches.json', JSON.stringify(indice));
console.log((desde / 1024).toFixed(0), 'KB');
