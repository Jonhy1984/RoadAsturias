// Prueba Gijón en realista dentro del juego, en Chromium: se sale del Muro, se cambia de dibujo al final del túnel, se vuelve, y en modo libre.
// Uso: node pruebas/gijon.mjs [carpeta para capturas]
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { irA, parar, ponerFalsos } from './falsos.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const raiz = new URL('..', import.meta.url).pathname;
const capturas = process.argv[2];
const [ANCHO, ALTO] = capturas ? [1366, 740] : [640, 400];
const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg' };
const servidor = createServer(async (peticion, respuesta) => {
  const ruta = new URL(peticion.url, 'http://x').pathname;
  try {
    respuesta.writeHead(200, { 'content-type': tipos[extname(ruta) || '.html'] ?? 'application/octet-stream' }).end(await readFile(join(raiz, ruta === '/' ? 'index.html' : ruta)));
  } catch { respuesta.writeHead(404).end(); }
}).listen(0);
const navegador = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const errores = [];
const paso = (nombre) => console.log(`✓ ${nombre}`);
const MONTAR = { timeout: 170000 };

try {
  const p = await (await navegador.newContext({ viewport: { width: ANCHO, height: ALTO } })).newPage();
  p.on('pageerror', (e) => errores.push(e.stack ?? e.message));
  p.on('console', (m) => { if (m.type() === 'error') errores.push(m.text().slice(0, 400)); });
  await p.addInitScript(ponerFalsos);
  await p.addInitScript(() => localStorage.setItem('roadasturias.perfiles', JSON.stringify([{ nombre: 'Luis', ftp: 200, manda: 'pedales' }]))); // inventado
  await p.goto(`http://localhost:${servidor.address().port}/`);
  const foto = (nombre) => capturas && p.screenshot({ path: join(capturas, `${nombre}.jpg`), type: 'jpeg', quality: 88 });
  const vista = (que) => p.evaluate(async (c) => { const { vistaDePrueba, compania } = await import('./js/en-ruta.js'); const { rodada, ruta } = await import('./js/app.js'); return new Function('v', 'compania', 'rodada', 'ruta', `return ${c}`)(vistaDePrueba(), compania, rodada, ruta); }, que);
  const registro = async () => (await p.textContent('#registro')).split('\n').slice(-12).join('\n');
  const entrar = async () => {
    await p.click('#ir-carretera');
    await p.waitForSelector('body.en-ruta', MONTAR).catch(async () => assert.fail(`no se entra en la carretera\n${await registro()}`));
  };
  const hasta = async (que, ms = 90000) => { const fin = Date.now() + ms; while (!(await vista(que))) { assert.ok(Date.now() < fin, `no llega: ${que}\n${await registro()}`); await p.waitForTimeout(100); } };
  const irAlMetro = (m) => vista(`(ruta.inicio = ${m} - rodada.metros, 1)`);

  await p.click('.persona-posible:has(strong:text-is("Luis"))');
  await irA(p, 'conexiones');
  for (const clave of ['pedales', 'rodillo']) { await p.click(`#conectar-${clave}`); await p.waitForFunction((c) => document.getElementById(`estado-${c}`).textContent.includes('Conectado'), clave); }
  await irA(p, 'ruta');
  await p.click('#rutas-posibles button:has(strong:text-is("Ribadesella"))');
  await p.waitForSelector('#ruta:not([hidden])');
  assert.equal(await p.isVisible('#ruta-graficos'), false);
  await p.click('#cambiar-ruta');
  await p.click('#lista-rutas button:has(strong:text-is("La Madera"))');
  await p.waitForSelector('#ruta-graficos:not([hidden])');
  assert.equal(await p.isVisible('#graficos-donde'), true);
  assert.equal(await p.inputValue('#ruta-graficos select'), 'hoy');
  paso('Los gráficos se eligen en las rutas que pasan por Gijón, y de fábrica está «como hoy»');

  await p.selectOption('#ruta-graficos select', 'media');
  const t = Date.now();
  await entrar();
  assert.ok(await vista('v.mixta && v.enGijon && v.realista && v.acabado === "media"'), await registro());
  await p.click('#empezar');
  await hasta('rodada.metros > 1');
  await foto('salida');
  paso(`Se sale del Muro en realista (${Math.round((Date.now() - t) / 1000)} s en montarse aquí, sin tarjeta gráfica)`);

  await irAlMetro(2340);
  await hasta('ruta.sitio(rodada.metros) > 2385');
  await foto('antes-de-salir');
  await hasta('!v.enGijon');
  for (let k = 0; k < (capturas ? 4 : 0); k += 1) { await p.waitForTimeout(150); await foto(`cambio-${k}`); }
  await p.waitForTimeout(1200);
  assert.equal(await p.evaluate(() => document.getElementById('carretera-gijon').hidden), true);
  assert.equal(await vista('compania.solos'), false);
  await foto('fuera');
  paso('Al final del túnel pasa al dibujo de siempre');

  await irAlMetro(await vista('ruta.elegida.recorrido.largo - 2486'));
  await hasta('!v.enGijon && ruta.sitio(rodada.metros) > 40000');
  await foto('antes-de-entrar');
  await hasta('v.enGijon');
  await p.waitForTimeout(1200);
  assert.equal(await p.evaluate(() => document.getElementById('carretera-gijon').hidden), false);
  assert.equal(await vista('compania.solos'), true);
  await foto('dentro');
  paso('De vuelta, en el túnel pasa a realista');

  await p.click('#camara-carretera');
  assert.equal(await vista('v.hoy.camara === 1 && v.gijon.camara === 1'), true);
  await p.click('#salir-carretera');
  assert.equal(await p.isVisible('#carretera-gijon'), false);
  await p.selectOption('#ruta-graficos select', 'hoy');
  await entrar();
  assert.equal(await vista('Boolean(v.mixta || v.realista)'), false);
  assert.equal(await p.evaluate(() => document.getElementById('carretera-gijon')), null);
  paso('Se vuelve a «como hoy» a media salida');
  await p.click('#salir-carretera');
  await parar(p);

  await irA(p, 'ruta');
  if (await p.isVisible('#cambiar-ruta')) await p.click('#cambiar-ruta');
  await p.click('#lista-rutas button:has(strong:text-is("Rodar libre"))');
  await p.waitForSelector('#ruta-graficos:not([hidden])');
  await p.selectOption('#ruta-graficos select', 'baja');
  await entrar();
  assert.ok(await vista('v.mixta && v.enGijon && v.acabado === "baja"'), await registro());
  await p.click('#empezar');
  await p.waitForTimeout(1500);
  await foto('libre');
  paso('Rodando libre también se sale en realista');
  await p.click('#salir-carretera');
  await parar(p);
  assert.deepEqual(errores, []);
  paso('Sin errores');
} finally {
  if (errores.length) console.log(errores.slice(0, 5).join('\n'));
  await navegador.close();
  servidor.close();
}
