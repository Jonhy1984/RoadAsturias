// Prueba las bromas en Chromium: salen, no tapan Parar ni los avisos, no tocan el rodillo y se van al pedalear.
// Uso: node pruebas/bromas.mjs [carpeta para capturas]
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { irA, parar, ponerFalsos } from './falsos.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const raiz = new URL('..', import.meta.url).pathname;
const capturas = process.argv[2];
const [ANCHO, ALTO] = capturas ? [1366, 768] : [1000, 600]; // más pequeña si no hay fotos, que así va más ligera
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
  const p = await (await navegador.newContext({ viewport: { width: ANCHO, height: ALTO } })).newPage();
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
const foto = (p, nombre) => capturas && p.screenshot({ path: join(capturas, `${nombre}.png`) });
const paso = (nombre) => console.log(`✓ ${nombre}`);

/** Pasa el rato de las bromas de golpe, con esos datos por encima de los de verdad. */
const pasar = (p, segundos, datos = {}) => p.evaluate(async ([cuanto, mas]) => {
  const { bromas, vistaDePrueba } = await import('./js/en-ruta.js');
  const { rodada, ruta } = await import('./js/app.js');
  for (let i = 0; i < cuanto * 10; i += 1) bromas.avanzar(0.1, { estado: 'en marcha', corte: false, rodado: ruta.sitio(rodada.metros), metros: rodada.metros, velocidad: 5, vatios: 120, cadencia: 85, pedaleado: rodada.pedaleado, ftp: 200, muneco: vistaDePrueba().muneco, recorrido: vistaDePrueba().recorrido, ...mas });
}, [segundos, datos]);
const enBroma = (p, codigo) => p.waitForFunction(async (c) => { const { bromas, vistaDePrueba } = await import('./js/en-ruta.js'); return new Function('b', 'v', `return ${c}`)(bromas, vistaDePrueba()); }, codigo, { timeout: 60000 });
/** Parar se ve entero, y nada lo tapa. */
async function pararLibre(p) {
  const caja = await p.locator('#parar').boundingBox();
  assert.ok(caja && caja.x >= 0 && caja.y >= 0 && caja.x + caja.width <= ANCHO && caja.y + caja.height <= ALTO);
  assert.equal(await p.evaluate(([x, y]) => document.elementFromPoint(x, y)?.closest('#parar') !== null, [caja.x + caja.width / 2, caja.y + caja.height / 2]), true);
  const v = await p.locator('#vineta').boundingBox();
  if (v) assert.ok(v.x + v.width <= caja.x || v.x >= caja.x + caja.width || v.y + v.height <= caja.y || v.y >= caja.y + caja.height, 'la viñeta pisa Parar');
}

try {
  const p = await abrir();
  await p.click('.persona-posible:has(strong:text-is("Luis"))');
  await irA(p, 'conexiones');
  for (const clave of ['pedales', 'rodillo']) { await p.click(`#conectar-${clave}`); await texto(p, `estado-${clave}`, 'Conectado'); }
  await irA(p, 'ruta');
  await p.click('#rutas-posibles button:has(strong:text-is("El Infanzón"))');
  await p.waitForSelector('#ruta:not([hidden])');
  await p.click('#ir-carretera');
  await p.waitForSelector('body.en-ruta', { timeout: 60000 });
  await p.click('#empezar');
  await texto(p, 'tiempo', '00:0[3-9]', 40000);
  assert.ok(!(await p.textContent('#registro')).includes('Bromas:'), await p.textContent('#registro'));
  await enBroma(p, 'v.rodando && b.parada.escena === null');
  paso('Se entra en la carretera con todo montado');

  // Parado. El rodillo de mentira deja de girar
  await p.evaluate(async () => { window.falso.cadencia = 0; (await import('./js/app.js')).rodada.velocidad = 0; });
  await p.waitForFunction(async () => { const { rodada } = await import('./js/app.js'); rodada.velocidad = 0; return window.falso.hechos === 0; });
  await enBroma(p, '(b.parada.lleva > 0) || !b.avanzar(5, { estado: "en marcha", velocidad: 0, vatios: 0, cadencia: 0, recorrido: v.recorrido, rodado: 100, metros: 100, muneco: 1 })');
  await enBroma(p, 'b.parada.escena !== null && v.parada.cuanto === 1');
  await p.waitForSelector('#vineta:not([hidden])', { timeout: 60000 });
  await pararLibre(p);
  await foto(p, 'parado');
  paso('Parado un rato, deja la bici y habla sin tapar Parar');
  // Desde sus ojos, fuera de la bici se le ve entero; y si se salta a otro sitio, vuelve a no verse
  const seVe = () => p.evaluate(async () => { const v = (await import('./js/en-ruta.js')).vistaDePrueba(); let ve = null; v.ciclista.cabeza.traverse(({ material }) => { ve ??= material?.colorWrite; }); return [ve, Math.round(v.ojo.fov)]; });
  const camara = (cual) => p.evaluate(async (c) => { (await import('./js/en-ruta.js')).vistaDePrueba().cambiarCamara(c); }, cual);
  await camara(3);
  assert.deepEqual(await seVe(), [true, 52]);
  await p.evaluate(async () => { const { bromas, vistaDePrueba } = await import('./js/en-ruta.js'); bromas.vaciar(); vistaDePrueba().saltar(); });
  assert.deepEqual(await seVe(), [false, 80]);
  await camara(0);
  await p.evaluate(() => { window.falso.cadencia = 85; });
  await enBroma(p, 'b.parada.escena === null && v.parada.cuanto === 0');
  paso('Al dar pedales vuelve a la bici');

  // Una pájara y una sirena a la vez que el rodillo sigue a lo suyo
  const antes = await p.evaluate(() => window.falso.cuesta);
  await pasar(p, 200, { vatios: 420 });
  await enBroma(p, 'b.pajara.fuerza > 0');
  const { cuesta, conMando } = await p.evaluate(() => window.falso);
  assert.ok(conMando && Math.abs(cuesta - antes) < 1, `el rodillo pasa de ${antes} a ${cuesta}`);
  await pararLibre(p);
  await foto(p, 'mareo');
  paso('Con lo suyo encima, el rodillo no se entera');

  await p.click('#sonido');
  assert.equal(await p.getAttribute('#sonido', 'aria-pressed'), 'false');
  assert.equal(await p.evaluate(() => localStorage.getItem('roadasturias.sonido')), 'no');
  await p.click('#sonido');
  assert.equal(await p.getAttribute('#sonido', 'aria-pressed'), 'true');
  paso('El sonido se calla con su botón, y se acuerda');

  // Se va la conexión: el aviso manda
  await p.evaluate(async () => { const { bromas } = await import('./js/en-ruta.js'); bromas.vaciar(); window.falso.pedales.gatt.disconnect(); });
  await p.waitForSelector('#aviso[data-tipo=corte]:not([hidden])', { timeout: 20000 });
  await p.waitForSelector('#vineta', { state: 'hidden', timeout: 60000 });
  assert.equal(await p.evaluate(async () => (await import('./js/en-ruta.js')).bromas.parada.escena), null);
  await pararLibre(p);
  paso('Con un corte se ve el aviso y no hay bromas');

  await p.click('#salir-carretera');
  assert.equal(await p.isVisible('#vineta'), false);
  assert.equal(await p.isVisible('#sonido'), false);
  await parar(p);
  assert.deepEqual(errores, []);
  paso('Al salir no queda nada, y sin errores');
} finally {
  await navegador.close();
  servidor.close();
}
