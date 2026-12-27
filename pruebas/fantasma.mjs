// Prueba el fantasma de los puertos en Chromium: subir dos veces el mismo y correr contra la primera.
// Uso: node pruebas/fantasma.mjs [carpeta para capturas]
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
    respuesta.writeHead(200, { 'content-type': tipos[extname(ruta) || '.html'] ?? 'application/octet-stream' }).end(await readFile(join(raiz, ruta === '/' ? 'index.html' : ruta)));
  } catch { respuesta.writeHead(404).end(); }
}).listen(0);
const navegador = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const errores = [];
async function abrir() {
  const p = await (await navegador.newContext({ viewport: { width: 1366, height: 768 } })).newPage();
  p.on('pageerror', (e) => errores.push(e.message));
  await p.addInitScript(ponerFalsos);
  // Inventados, para la prueba
  await p.addInitScript(() => localStorage.getItem('roadasturias.perfiles') ?? localStorage.setItem('roadasturias.perfiles', JSON.stringify([
    { nombre: 'Ana', ftp: 200, manda: 'pedales', muneco: 2 }, { nombre: 'Luis', ftp: 200, manda: 'pedales' },
  ])));
  await p.goto(`http://localhost:${servidor.address().port}/`);
  return p;
}
const texto = (p, id, esperado, timeout = 5000) =>
  p.waitForFunction(([i, e]) => new RegExp(e).test(document.getElementById(i).textContent), [id, esperado], { timeout })
    .catch(async () => assert.fail(`#${id}: esperaba /${esperado}/, hay «${await p.textContent(`#${id}`)}»\n${(await p.textContent('#registro')).split('\n').slice(-15).join('\n')}`));
/** Pone la salida en ese metro, para no tener que rodarlos todos. */
const saltar = (p, metros) => p.evaluate(async (m) => { (await import('./js/app.js')).rodada.metros = m; }, metros);
const leerSalidas = (p) => p.evaluate(async () => (await import('./js/salidas/almacen.js')).listar());
const foto = (p, nombre) => capturas && p.screenshot({ path: join(capturas, `${nombre}.png`) });
const paso = (nombre) => console.log(`✓ ${nombre}`);
/** Del pie del Infanzón a la cima, saltándose lo de en medio. */
async function subir(p, espera) {
  await p.click('#empezar');
  await texto(p, 'tiempo', '00:0[3-9]', 20000);
  await espera?.();
  await saltar(p, 2060);
  const coronado = () => p.evaluate(async () => (await import('./js/app.js')).ruta.fantasma.resultado?.puerto);
  for (let i = 0; i < 100 && !await coronado(); i += 1) await p.waitForTimeout(300);
  assert.equal(await coronado(), 'El Infanzón');
}
async function guardar(p) {
  await parar(p);
  await texto(p, 'aviso', 'Salida guardada');
}
const elegir = async (p) => {
  await irA(p, 'ruta');
  await p.click('#rutas-posibles button:has(strong:text-is("El Infanzón"))');
  await p.waitForSelector('#ruta:not([hidden])');
  await p.selectOption('#ruta-desde', { label: 'Subida al Infanzón, km 6,1' });
};

try {
  const p = await abrir();
  await p.click('.persona-posible:has(strong:text-is("Ana"))');
  await irA(p, 'conexiones');
  for (const clave of ['pedales', 'rodillo']) { await p.click(`#conectar-${clave}`); await texto(p, `estado-${clave}`, 'Conectado'); }
  await elegir(p);
  assert.equal(await p.inputValue('#fantasma-cual select'), 'mejor');
  await subir(p, async () => assert.equal(await p.locator('.fantasma:visible').count(), 0));
  assert.equal(await p.locator('.fantasma:visible').count(), 0);
  await guardar(p);
  const [primera] = await leerSalidas(p);
  assert.equal(primera.subidas.length, 1);
  assert.equal(primera.subidas[0].puerto, 'El Infanzón');
  paso('La primera vez se cronometra el puerto y queda en la salida');

  await p.click('#ir-carretera');
  await p.waitForSelector('body.en-ruta', { timeout: 60000 });
  await subir(p, async () => {
    await texto(p, 'mapa-fantasma', '^(a la par|0:\\d\\d por (delante|detrás))$', 30000);
    assert.equal(await p.locator('.fantasma:visible').count(), 1);
    await foto(p, 'fantasma');
  });
  assert.match(await p.innerText('#mapa-fantasma'), /^(a la par|0:\d\d por (delante|detrás))$/);
  await foto(p, 'coronado');
  await guardar(p);
  await p.click('#salir-carretera');
  paso('La segunda se corre contra ella, viéndola en la carretera');

  await p.selectOption('#fantasma-cual select', 'no');
  await p.click('#empezar');
  await texto(p, 'tiempo', '00:0[3-9]', 20000);
  assert.equal(await p.locator('.fantasma:visible').count(), 0);
  await guardar(p);
  assert.equal(await p.evaluate(() => JSON.parse(localStorage.getItem('roadasturias.perfiles')).find((q) => q.nombre === 'Ana').fantasma), 'no');
  paso('Se puede quitar, y queda en el perfil');

  await p.evaluate(() => document.querySelectorAll('dialog[open]').forEach((d) => d.close()));
  await irA(p, 'menu');
  await p.click('#quien');
  await p.click('.persona-posible:has(strong:text-is("Luis"))');
  await irA(p, 'ruta');
  assert.equal(await p.inputValue('#fantasma-cual select'), 'mejor');
  await p.click('#empezar');
  await texto(p, 'tiempo', '00:0[3-9]', 20000);
  assert.equal(await p.locator('.fantasma:visible').count(), 0);
  await parar(p);
  paso('Otra persona no corre contra las de la primera');
  assert.deepEqual(errores, []);
} finally {
  await navegador.close();
  servidor.close();
}
