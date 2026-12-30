import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { colocar, HUESOS, PIEZAS_BICI } from '../demo/fuente/esqueleto.js';
import { CALIDADES, CONJUNTOS, FPS, GRAFICAS, enSombreadores } from '../demo/fuente/mejoras.js';
import { informe } from '../demo/fuente/medidor.js';
import { Ritmo } from '../demo/fuente/ritmo.js';

const leer = (ruta) => readFileSync(new URL(`../demo/${ruta}`, import.meta.url), 'utf8');
/** Rueda unos segundos a tantos milisegundos por imagen, según la escala y el tope que haya en cada momento. */
function rodar(ritmo, segundos, cuesta, conTarjeta = false) {
  for (let t = 0; t < segundos * 1000;) {
    const trabajo = cuesta(ritmo.escala);
    const ms = Math.max(trabajo, 1000 / ritmo.tope);
    ritmo.imagen(ms, conTarjeta ? trabajo : null);
    t += ms;
  }
}

test('la demo lleva las dos listas enteras, de doce cada una', () => {
  assert.equal(FPS.length, 12);
  assert.equal(GRAFICAS.length, 12);
  assert.equal(new Set([...FPS, ...GRAFICAS].map((m) => m.id)).size, 24);
});

test('«Ligero» no lleva maquillaje ni campo lleno, y «Todo» lo lleva todo', () => {
  assert.ok(GRAFICAS.every((m) => !CONJUNTOS.fps.pone[m.id] && CONJUNTOS.todo.pone[m.id]));
  assert.equal(CONJUNTOS.fps.pone.genera, false);
  assert.deepEqual(enSombreadores(CONJUNTOS.fps.pone), { HORNEADA: 1 });
});

test('la demo no toca lo guardado por el juego ni pide nada fuera de su sitio', () => {
  const programa = leer('demo.js');
  assert.doesNotMatch(programa, /localStorage|sessionStorage|indexedDB|serviceWorker|navigator\.bluetooth/);
  assert.doesNotMatch(leer('index.html') + leer('demo.css'), /https?:/);
});

test('un PC sobrado se queda a 60 con todos los puntos', () => {
  const ritmo = new Ritmo();
  rodar(ritmo, 20, () => 8);
  assert.deepEqual([ritmo.tope, ritmo.escala], [60, 1]);
});

test('uno justo baja puntos hasta llegar a 60', () => {
  const ritmo = new Ritmo();
  rodar(ritmo, 30, (escala) => 4 + 20 * escala ** 2, true);
  assert.equal(ritmo.tope, 60);
  assert.ok(ritmo.escala < 1 && ritmo.escala >= 0.5);
});

test('uno que no llega a 60 ni con la mitad de puntos se queda en 30 clavados', () => {
  const ritmo = new Ritmo();
  rodar(ritmo, 40, (escala) => 20 + 12 * escala ** 2, true);
  assert.equal(ritmo.tope, 30);
  assert.ok(ritmo.imagenes >= 29);
});

test('con el tope a mano en 60 no se pasa a 30', () => {
  const ritmo = new Ritmo(60);
  rodar(ritmo, 20, () => 40);
  assert.deepEqual([ritmo.tope, ritmo.escala], [60, 0.5]);
});

test('una parada suelta no baja la calidad; ir a dos por segundo, sí', () => {
  const ritmo = new Ritmo();
  rodar(ritmo, 5, () => 8);
  ritmo.imagen(3000);
  rodar(ritmo, 2, () => 8);
  assert.equal(ritmo.escala, 1);
  rodar(ritmo, 20, () => 500);
  assert.deepEqual([ritmo.tope, ritmo.imagenes], [30, 2]);
});

test('el informe no da por bueno lo que baila más de lo que cambia', () => {
  const mejora = (nombre, cuesta, baile) => ({ nombre, cuesta, baile });
  const texto = informe({ conjuntos: [{ nombre: 'Todo', ms: 20, triangulos: 5e5, llamadas: 300 }], mejoras: [mejora('Relieve', -3, 4), mejora('Hierba', 9, 2), mejora('Cámara', -8, 1)] }, { nombre: 'X', larga: 'X' }, 10, 10);
  assert.match(texto, /Relieve: no se nota[^]*Hierba: cuesta \(\+9,0 ms[^]*Cámara: ahorra \(-8,0 ms/);
});

/** La ficha del archivo del ciclista nuevo. */
function fichaDelCiclista() {
  const glb = gunzipSync(readFileSync(new URL('../demo/modelos/ciclista.glb.gz', import.meta.url)));
  return JSON.parse(glb.subarray(20, 20 + glb.readUInt32LE(12)).toString());
}

test('el ciclista nuevo no suelta los pies de los pedales ni las manos del manillar, vaya como vaya', () => {
  const { reposo } = fichaDelCiclista().scenes[0].extras;
  /** Dónde queda algo visto desde otra pieza: si van juntas, sale siempre lo mismo. */
  const visto = ({ R, Q }, p) => { const d = p.map((v, i) => v - Q[i]); return [0, 1, 2].map((i) => R[i] * d[0] + R[i + 3] * d[1] + R[i + 6] * d[2]); };
  const posturas = [{}, { alzado: 1 }, { bajo: 1 }, { alzado: 0.5 }];
  for (const l of ['L', 'R']) {
    for (const postura of posturas) {
      const pies = [];
      const manos = [];
      for (let k = 0; k < 12; k += 1) {
        const s = colocar(reposo, { fase: (k / 6) * Math.PI, dando: 1, alzado: 0, bajo: 0, esfuerzo: 0.6, respira: 0, giro: 0, volante: 0, rodado: 0, ...postura });
        for (const n of [...HUESOS, ...PIEZAS_BICI]) assert.ok([...s[n].R, ...s[n].Q].every(Number.isFinite), n);
        pies.push(visto(s[l === 'L' ? 'pedalI' : 'pedalD'], s[`foot.${l}`].Q));
        manos.push(visto(s.direccion, s[`wrist.${l}`].Q));
      }
      for (const lista of [pies, manos]) for (const p of lista) assert.ok(Math.hypot(...p.map((v, i) => v - lista[0][i])) < 0.02, `${l} ${JSON.stringify(postura)} ${p} ${lista[0]}`);
    }
  }
});

test('el ciclista nuevo trae tres detalles, cada uno mucho más ligero que el anterior', () => {
  const { meshes, accessors, nodes } = fichaDelCiclista();
  const triangulos = (cual) => nodes.filter((n) => n.mesh !== undefined && n.name.split(/[_.]/)[0] === cual).flatMap((n) => meshes[n.mesh].primitives).reduce((s, p) => s + accessors[p.indices].count / 3, 0);
  assert.ok(triangulos('cerca') < 130000 && triangulos('medio') < 30000 && triangulos('lejos') < 7000 && triangulos('lejos') > 1000);
});

test('la calidad baja conserva la hierba, y la alta es «Todo»', () => {
  assert.equal(CALIDADES.baja.pone.genera, true);
  assert.deepEqual(CALIDADES.alta.pone, CONJUNTOS.todo.pone);
});
