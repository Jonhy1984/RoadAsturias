// Prueba las cuestas en Chromium, con un rodillo y unos pedales falsos que obedecen órdenes.
// Uso: node pruebas/cuestas.mjs [carpeta para capturas]
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { irA, parar, ponerFalsos } from './falsos.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const raiz = new URL('..', import.meta.url).pathname;
const capturas = process.argv[2];
const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
const servidor = createServer(async (peticion, respuesta) => {
  const ruta = new URL(peticion.url, 'http://x').pathname;
  try {
    let cuerpo = await readFile(join(raiz, ruta === '/' ? 'index.html' : ruta));
    // El mismo recorrido, diez veces más corto, para no esperar diez minutos
    if (ruta.endsWith('cuestas/perfil.js')) cuerpo = String(cuerpo).replace(/metros: (\d+)0,/g, 'metros: $1,');
    respuesta.writeHead(200, { 'content-type': tipos[extname(ruta)] ?? 'text/html' }).end(cuerpo);
  } catch { respuesta.writeHead(404).end(); }
}).listen(0);
const navegador = await chromium.launch();
const errores = [];
async function abrir(opciones) {
  const p = await (await navegador.newContext({ viewport: { width: 1920, height: 950 }, deviceScaleFactor: capturas ? 2 : 1, ...opciones })).newPage();
  p.on('pageerror', (e) => errores.push(e.message));
  await p.addInitScript(ponerFalsos);
  await p.goto(`http://localhost:${servidor.address().port}/`);
  return p;
}
const texto = (p, id, esperado, timeout = 5000) =>
  p.waitForFunction(([i, e]) => new RegExp(e).test(document.getElementById(i).textContent), [id, esperado], { timeout })
    .catch(async () => assert.fail(`#${id}: esperaba /${esperado}/, hay «${await p.textContent(`#${id}`)}»\n${(await p.textContent('#registro')).split('\n').slice(-15).join('\n')}`));
const cuesta = (p, valor, timeout = 5000) =>
  p.waitForFunction((v) => falso.cuesta === v, valor, { timeout })
    .catch(async () => assert.fail(`al rodillo: esperaba ${valor} %, hay ${await p.evaluate(() => falso.cuesta)}`));
const conectar = async (p) => {
  await irA(p, 'conexiones');
  for (const clave of ['pedales', 'rodillo']) { await p.click(`#conectar-${clave}`); await texto(p, `estado-${clave}`, 'Conectado'); }
  await irA(p, 'indoor');
};
const foto = (p, nombre) => capturas && p.screenshot({ path: join(capturas, `${nombre}.png`) });
const paso = (nombre) => console.log(`✓ ${nombre}`);

const pruebas = [
  async () => {
    const p = await abrir();
    await irA(p, 'indoor');
    await p.click('#elegir-cuestas');
    await texto(p, 'impedimento', 'conectado el rodillo');
    await p.click('#quitar-cuestas');
    assert.equal(await p.isVisible('#elegir'), true);
    await p.click('#elegir-cuestas');
    await conectar(p);
    assert.deepEqual(await p.evaluate(() => falso.ordenes), []);
    await foto(p, 'elegida');
    await p.click('#empezar');
    await irA(p, 'menu');
    assert.deepEqual(await p.evaluate(() => ['ruta', 'velodromo', 'indoor'].map((x) => document.getElementById(`ir-${x}`).disabled)), [true, true, false]);
    await irA(p, 'indoor');
    await texto(p, 'cuestas-tramo', 'Subida del 4 %', 60000);
    await cuesta(p, 4, 8000);
    await foto(p, 'subiendo');
    await texto(p, 'cuestas-tramo', 'Bajada del 3 %', 40000);
    await cuesta(p, -3, 5000);
    await texto(p, 'cuestas-tramo', 'hechas', 90000);
    await cuesta(p, 0, 8000);
    await parar(p);
    await p.waitForFunction(() => falso.ordenes.at(-1).codigo === 1);
    const { ordenes, solapes, registro } = await p.evaluate(() => ({ ordenes: falso.ordenes, solapes: falso.solapes, registro: document.getElementById('registro').textContent }));
    assert.equal(solapes, 0);
    assert.ok(ordenes.every((o) => o.codigo !== 5), 'no se mezcla con pedir vatios');
    const cuestas = ordenes.filter((o) => o.codigo === 17);
    for (let i = 1; i < cuestas.length; i += 1) assert.ok(cuestas[i].cuesta - cuestas[i - 1].cuesta <= 1, `salto de ${cuestas[i - 1].cuesta} a ${cuestas[i].cuesta}`);
    assert.match(registro, /Subida del 4 %: [\d,]+ W, .* km\/h en el rodillo/);
    paso('Recorre las cuestas de principio a fin, sin saltos, y devuelve el mando');
    await p.close();
  },
  async () => {
    const p = await abrir();
    await conectar(p);
    await p.click('#elegir-cuestas');
    await p.click('#empezar');
    await cuesta(p, 2, 40000);
    await p.click('#pausar');
    await cuesta(p, 0, 1000);
    await p.click('#seguir');
    await cuesta(p, 2, 8000);
    await p.evaluate(() => { falso.cadencia = 0; });
    await cuesta(p, 0, 6000);
    await texto(p, 'cuestas-pista', 'Dale a los pedales');
    await p.evaluate(() => { falso.cadencia = 90; });
    await texto(p, 'cuestas-pista', 'El rodillo va por', 6000);
    paso('En pausa suelta al momento; sin pedalear, a los 3 segundos');
    await p.evaluate(() => { falso.ordenes = []; falso.rodillo.gatt.disconnect(); });
    await texto(p, 'aviso', 'Se ha perdido el rodillo.*en pausa');
    assert.equal(await p.isVisible('#parar'), true);
    await foto(p, 'corte');
    await p.waitForFunction(() => falso.ordenes.some((o) => o.cuesta === 0), null, { timeout: 10000 });
    await p.click('#seguir');
    await p.waitForTimeout(1500);
    await p.evaluate(() => { falso.conMando = false; falso.rodillo.avisar(0x2ada, [0xff]); });
    await texto(p, 'aviso', 'dejado de obedecerme');
    paso('Si se pierde el rodillo o el mando, avisa, pausa y vuelve sin cuesta');
    await parar(p);
    await p.close();
  },
  async () => {
    const p = await abrir({ viewport: { width: 390, height: 844 } });
    await irA(p, 'conexiones');
    await p.click('#simular');
    await irA(p, 'indoor');
    await p.click('#elegir-cuestas');
    await p.click('#empezar');
    await texto(p, 'cuestas-tramo', 'Subida del 2 %', 40000);
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    await foto(p, 'movil');
    await parar(p);
    await p.click('#quitar-cuestas');
    await p.click('#elegir');
    await p.waitForSelector('#cerrar-lista', { state: 'visible' });
    paso('El simulador también hace cuestas, cabe en el móvil, y luego se puede hacer un entreno');
    await p.close();
  },
];

try {
  await Promise.all(pruebas.map((prueba) => prueba()));
  assert.deepEqual(errores, []);
} finally {
  await navegador.close();
  servidor.close();
}
