import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { colocar, HUESOS, PIEZAS_BICI } from '../demo/fuente/esqueleto.js';
import { CICLISTAS, CONJUNTOS, ENTORNOS, FPS, GRAFICAS, LUCIDAS, TOP, enSombreadores } from '../demo/fuente/mejoras.js';
import { buscarMejor, clasificar, FIJAS, informe, ordenDeQuitar } from '../demo/fuente/medidor.js';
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

test('la demo lleva las dos listas, sin el descarte por oclusión, y lo nuevo de la top, sin repetir', () => {
  assert.deepEqual([FPS.length, GRAFICAS.length, TOP.length], [11, 12, 17]);
  assert.equal(new Set([...FPS, ...GRAFICAS, ...TOP].map((m) => m.id)).size, 40);
});

test('«Ligero» no lleva maquillaje ni campo lleno, y «Todo» lo lleva todo', () => {
  assert.ok([...GRAFICAS, ...TOP].every((m) => !CONJUNTOS.fps.pone[m.id] && CONJUNTOS.todo.pone[m.id]));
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

const medida = (nombre, cuesta, baile, mas = {}) => ({ id: nombre, nombre, cuesta, baile, cambia: 1, ...mas });

test('cada efecto cae en su sitio: lo que pesa, lo que baila la medida y lo que vale', () => {
  assert.equal(clasificar(medida('a', 3, 4)), 'gratis'); // baila más de lo que pesa
  assert.equal(clasificar(medida('a', 9, 1, { nota: 3 })), 'compensa');
  assert.equal(clasificar(medida('a', 9, 1, { nota: 1 })), 'sobra');
  assert.equal(clasificar(medida('a', 9, 1, { cambia: 4 })), 'compensa'); // sin nota, por lo que cambia la imagen
  assert.equal(clasificar(medida('a', 9, 1, { cambia: 4, nota: 1 })), 'sobra'); // manda la nota
});

test('primero se quita lo que pesa y no luce, y lo que no pesa no se quita', () => {
  const orden = ordenDeQuitar([medida('bonito', 8, 0.5, { nota: 3 }), medida('regalado', 0.1, 0.5), medida('soso', 3, 0.5, { nota: 1 }), medida('ahorra', -4, 0.5)]);
  assert.deepEqual(orden.map((m) => m.nombre), ['soso', 'bonito']);
});

test('el informe no da por bueno lo que baila más de lo que cambia, y dice qué ha quitado', () => {
  const vista = { ms: 20, triangulos: 5e5, llamadas: 300, porSitio: [{ nombre: 'pueblo', ms: 20 }] };
  const sale = { rapida: false, meta: 60, tiempo: 'manana', todo: vista, pelado: vista, grupos: [], ciclistas: [], quitadas: [], llega: true,
    mejoras: [medida('Relieve', -3, 4), medida('Hierba', 9, 2, { nota: 3 })], ayudas: [medida('Cámara', -8, 1)], elegida: { ms: 14, ciclista: 'media', pone: { niebla: false, genera: true } }, rodando: [{ nombre: 'río', fps: 60, escala: 0.7 }] };
  const texto = informe(sale, { nombre: 'X', larga: 'X' }, 10, 10, 'https://demo');
  assert.match(texto, /Hierba: cuesta \(\+9,0 ms[^]*nota 3[^]*Relieve: no se nota[^]*Cámara: ahorra \(-8,0 ms/);
  assert.match(texto, /Pesa, pero aporta mucho: Hierba\n/);
  assert.match(texto, /buscando 60 FPS sin quitar la hierba ni la gente: llega\nCiclista: media\nQuitado: Niebla volumétrica\n/);
  assert.match(texto, /Rodando por el río: 60 FPS, puntos al 70 %\nhttps:\/\/demo$/);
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

test('los tres acabados del entorno dicen qué hacer con todo, y ninguno toca al ciclista', () => {
  const todos = Object.keys(CONJUNTOS.todo.pone).sort();
  for (const { pone } of Object.values(ENTORNOS)) assert.deepEqual(Object.keys(pone).sort(), todos);
  assert.deepEqual(ENTORNOS.top.pone, CONJUNTOS.todo.pone);
  for (const cual of ['media', 'cutre']) assert.ok(ENTORNOS[cual].pone.genera && ENTORNOS[cual].pone.vecinos && !ENTORNOS[cual].pone.tupida); // la hierba y la gente no se quitan nunca
  assert.ok(Object.values(CICLISTAS).every((c) => !c.pone));
});

test('todo lo que da imagen se puntúa y se mide una sola vez', () => {
  assert.ok(FIJAS.every((id) => LUCIDAS.includes(id)));
  const quePinta = [...GRAFICAS, ...TOP].map((m) => m.id).concat('genera').sort();
  assert.deepEqual([...LUCIDAS].sort(), quePinta);
});

/** Un PC de mentira: lo que tarda es lo suyo más lo que pesa cada cosa puesta. */
async function buscar(suyo, pesos, meta = 30) {
  const cola = Object.entries(pesos).map(([nombre, cuesta]) => ({ nombre, cuesta }));
  const fuera = [];
  let veces = 0;
  const rodar = (q) => {
    veces += 1;
    const ms = suyo + q.mas + cola.reduce((t, m) => t + m.cuesta, 0);
    // Como el ritmo: antes de perder imágenes, baja los puntos
    const escala = Math.max(0.5, Math.min(1, Math.sqrt(1000 / meta / ms)));
    return { fps: Math.min(meta, Math.round(1000 / (ms * escala ** 2))), escala };
  };
  const rodando = await buscarMejor({ sitios: [{ mas: 0 }, { mas: 6 }], cola, meta, rodar, sacar: () => fuera.push(cola.shift().nombre) });
  return { fuera, rodando, veces };
}

test('la prueba no quita nada si rodando ya llega, aunque los efectos pesen', async () => {
  assert.deepEqual((await buscar(20, { a: 5, b: 5 })).fuera, []);
});

test('si no llega, quita lo justo, se guía por el sitio que peor va y no da por bueno lo borroso', async () => {
  const { fuera, rodando } = await buscar(40, { a: 30, b: 20, c: 10, d: 10 });
  assert.ok(fuera.length >= 1 && fuera.length < 4, fuera.join());
  assert.ok(rodando.every((r) => r.fps >= 28 && r.escala >= 0.65));
});

test('si no llega ni quitándolo todo, acaba y lo dice con lo que ha rodado', async () => {
  const { fuera, rodando } = await buscar(200, { a: 5, b: 5 });
  assert.deepEqual([fuera.length, rodando.length], [2, 2]);
  assert.ok(rodando.every((r) => r.fps < 28));
});

/** Las fichas de la gente y los animales. */
function vecinos() {
  const todo = gunzipSync(readFileSync(new URL('../demo/modelos/vecinos/vecinos.bin.gz', import.meta.url)));
  return JSON.parse(todo.subarray(4, 4 + todo.readUInt32LE(0)).toString());
}

test('cada vecino trae tres detalles, sus fotos y lo que tiene que saber hacer', () => {
  const fichas = Object.entries(vecinos());
  assert.ok(fichas.length >= 28);
  for (const [nombre, f] of fichas) {
    assert.ok(f.niveles.length === 3 && f.niveles[0][1] / 3 <= 6300 && f.niveles[2][1] / 3 <= 700, `${nombre} ${f.niveles.map((n) => n[1] / 3)}`);
    assert.ok(existsSync(new URL(`../demo/modelos/vecinos/${nombre}.webp`, import.meta.url)), nombre);
    assert.ok(f.alto > 0.2 && f.alto < 2.5 && f.clips.anda?.anda > 0.05 && f.clips.quieta, nombre);
    for (const clip of f.tipo === 'persona' ? ['charla', 'mira', 'aplaude', 'anima', 'sentada', 'paraguas', 'andaParaguas'] : ['pasta']) assert.ok(f.clips[clip], `${nombre} ${clip}`);
  }
});

test('los autores de los modelos con licencia CC BY están nombrados en la página', () => {
  for (const autor of ['Microsoft Rocketbox', 'WildMesh 3D', 'Animal Animator', 'Abrazafarolas', 'Polynudj']) assert.ok(leer('index.html').includes(autor) && leer('modelos/vecinos/LICENCIAS.txt').includes(autor.replace('Microsoft Rocketbox', 'Rocketbox')), autor);
});
