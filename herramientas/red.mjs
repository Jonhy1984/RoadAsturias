// Escribe carreteras/red/red.json, la red que deja elegir en las rotondas, a partir de todas las fichas de carreteras/.
// Hay que pasarlo cada vez que se añade o se cambia una carretera. Uso: npm run red
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { Carretera } from '../js/mundo/carretera.js';
import { tramosDe } from '../js/mundo/red.js';
import { desnivel } from '../js/salidas/modelo.js';

const carpeta = new URL('../carreteras/', import.meta.url);
const derecho = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const redondo = (n, d = 0) => Math.round(n * 10 ** d) / 10 ** d;

export function leer(archivo) {
  const ficha = JSON.parse(readFileSync(new URL(`${archivo}.json`, carpeta)));
  const bruto = readFileSync(new URL(ficha.bruto, carpeta));
  return new Carretera(ficha, bruto.buffer.slice(bruto.byteOffset, bruto.byteOffset + bruto.length));
}

/** Por dónde sale el camino de su rotonda y qué pone la flecha de esa salida. */
function salida(via, { s, rotonda }) {
  if (!rotonda) return { angulo: null, rotulo: null };
  const p = via.punto(s);
  const angulo = Math.atan2(p.z - rotonda.z, p.x - rotonda.x);
  const cual = via.rotondas.indexOf(rotonda);
  const [cerca] = (via.ficha.flechas ?? []).filter((f) => f[1] === cual)
    .map(([nombre, , a]) => ({ nombre, lejos: Math.abs(derecho(a - angulo)) })).sort((a, b) => a.lejos - b.lejos);
  return { angulo, rotulo: cerca?.lejos < 0.25 ? cerca.nombre : null };
}

export function hacerRed() {
  const caminos = [];
  const vias = readdirSync(carpeta).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5))
    .map((archivo) => ({ archivo, via: leer(archivo) })).sort((a, b) => a.via.largo - b.via.largo);
  for (const { archivo, via } of vias) {
    for (const puntas of tramosDe(via)) {
      const metros = puntas[1].s - puntas[0].s;
      const medio = via.punto((puntas[0].s + puntas[1].s) / 2);
      // Cada ficha tiene su propio cero: se compara por dónde cae la mitad vista desde la rotonda de una punta
      const desde = puntas.map(({ rotonda }) => rotonda && [medio.x - rotonda.x, medio.z - rotonda.z]);
      const igual = (a, b) => Boolean(a && b) && Math.hypot(a[0] - b[0], a[1] - b[1]) < 150;
      const mismo = (c) => Math.abs(c.metros - metros) < 250;
      const [de, a] = puntas.map((p) => p.nombre);
      const recto = caminos.find((c) => c.de === de && c.a === a && mismo(c) && (igual(c.medio[0], desde[0]) || igual(c.medio[1], desde[1])));
      const alReves = de !== a && caminos.find((c) => c.de === a && c.a === de && mismo(c) && (igual(c.medio[0], desde[1]) || igual(c.medio[1], desde[0])));
      const [s0, s1] = puntas.map((p) => redondo(p.s, 1));
      if (recto || alReves) {
        const c = recto || alReves;
        c.fichas.push(recto ? [archivo, s0, s1] : [archivo, s1, s0]);
        const rotulos = puntas.map((p) => salida(via, p).rotulo);
        if (!recto) rotulos.reverse();
        c.rotulos = c.rotulos.map((r, i) => r ?? rotulos[i]);
        continue;
      }
      const [x, y] = puntas.map((p) => salida(via, p));
      const alturas = [];
      for (let s = puntas[0].s; s <= puntas[1].s; s += 10) alturas.push(via.punto(s).y);
      caminos.push({
        de, a, metros: Math.round(metros), sube: desnivel(alturas), baja: desnivel(alturas.reverse()),
        rotulos: [x.rotulo, y.rotulo], angulos: [x.angulo, y.angulo].map((n) => (n === null ? null : redondo(n, 3))),
        pasa: via.ficha.sitios.filter(([n, s]) => s > puntas[0].s + 300 && s < puntas[1].s - 300 && !puntas.some((p) => p.nombre === n)).map(([n]) => n),
        fichas: [[archivo, s0, s1]], medio: desde,
      });
    }
  }
  return { caminos: caminos.map(({ medio, ...c }) => c) };
}

/** Una línea por camino, para que en GitHub se vea qué cambia. */
export const enTexto = ({ caminos }) => `{"caminos":[\n${caminos.map((c) => JSON.stringify(c)).join(',\n')}\n]}\n`;

if (process.argv[1] === new URL(import.meta.url).pathname) {
  const red = hacerRed();
  writeFileSync(new URL('red/red.json', carpeta), enTexto(red));
  console.log(`${red.caminos.length} caminos entre ${new Set(red.caminos.flatMap((c) => [c.de, c.a])).size} sitios`);
}
