// Prueba la portada y el menú en Chromium: a qué pantalla se va, qué se ve en cada una y que Parar no se pierde.
// Uso: node pruebas/menu.mjs [carpeta para capturas]
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { irA, parar, ponerFalsos } from './falsos.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const raiz = new URL('..', import.meta.url).pathname;
const capturas = process.argv[2];
const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const perdidos = [];
const servidor = createServer(async (peticion, respuesta) => {
  const ruta = decodeURIComponent(new URL(peticion.url, 'http://x').pathname);
  try {
    const cuerpo = await readFile(join(raiz, ruta === '/' ? 'index.html' : ruta));
    respuesta.writeHead(200, { 'content-type': tipos[extname(ruta) || '.html'] ?? 'application/octet-stream' }).end(cuerpo);
  } catch {
    if (!ruta.includes('favicon')) perdidos.push(ruta);
    respuesta.writeHead(404).end();
  }
});
await new Promise((listo) => { servidor.listen(0, listo); });
const navegador = await chromium.launch();
const errores = [];
async function abrir(ancho, alto) {
  const p = await (await navegador.newContext({ viewport: { width: ancho, height: alto }, locale: 'es-ES' })).newPage();
  p.on('pageerror', (e) => errores.push(e.message));
  await p.addInitScript(ponerFalsos);
  await p.addInitScript(() => localStorage.setItem('roadasturias.perfiles', JSON.stringify([
    { nombre: 'Uno', ftp: 200, manda: 'rodillo', peso: 70 }, { nombre: 'Dos', ftp: 150, manda: 'rodillo' }]))); // inventados
  await p.goto(`http://localhost:${servidor.address().port}/`);
  return p;
}
const donde = (p) => p.evaluate(() => document.body.dataset.pantalla);
const foto = (p, nombre) => capturas && p.screenshot({ path: join(capturas, `${nombre}.png`) });
const paso = (nombre) => console.log(`✓ ${nombre}`);
const SITIOS = ['conexiones', 'indoor', 'entrenos', 'salidas'];
/** Que se vea entero sin bajar por la página. */
const entero = (p, selector) => p.evaluate((s) => {
  const caja = document.querySelector(s).getBoundingClientRect();
  return caja.width > 0 && caja.top >= 0 && caja.bottom <= innerHeight && caja.right <= innerWidth;
}, selector);

try {
  let p = await abrir(1366, 657); // un portátil con la barra de Chrome
  assert.equal(await p.isVisible('main'), false);
  for (const tarjeta of ['Uno', 'Dos']) assert.ok(await entero(p, `[aria-label="Los datos de ${tarjeta}"]`), `la tarjeta de ${tarjeta} cabe`);
  await foto(p, 'portada');
  await irA(p, 'menu', 'Uno');
  assert.equal(await p.isVisible('#portada'), false);
  for (const sitio of ['ruta', 'velodromo', ...SITIOS]) assert.ok(await entero(p, `#ir-${sitio}`), `la puerta de ${sitio} cabe`);
  await foto(p, 'menu');
  for (const sitio of SITIOS) {
    await p.click(`#ir-${sitio}`);
    assert.equal(await donde(p), sitio);
    assert.equal(await p.isVisible('#menu'), false);
    assert.equal(await p.isVisible('.numeros'), sitio === 'indoor');
    assert.equal(await p.isVisible('.aparatos'), sitio === 'conexiones');
    await foto(p, sitio);
    await p.click('#volver');
    assert.equal(await donde(p), 'menu');
  }
  paso('De la portada al menú y a cada sitio, y cada cosa sale solo en el suyo');

  await irA(p, 'indoor');
  assert.match(await p.textContent('#impedimento'), /No llegan vatios/);
  await p.click('#falta-conectar');
  await p.click('#conectar-rodillo');
  await p.waitForFunction(() => /Conectado/.test(document.getElementById('estado-rodillo').textContent));
  await p.click('#volver');
  assert.equal(await donde(p), 'indoor');
  await p.click('#elegir');
  await p.click('#entrenos-posibles button');
  assert.ok(await entero(p, '#empezar'));
  await p.click('#empezar');
  await p.waitForFunction(() => document.getElementById('tiempo').textContent >= '00:01');
  await foto(p, 'rodando');
  for (const sitio of ['menu', ...SITIOS]) {
    await irA(p, sitio);
    assert.ok(await entero(p, '#parar'), `Parar se ve en ${sitio}`);
    assert.ok(await entero(p, '#pausar'), `Pausar se ve en ${sitio}`);
  }
  await irA(p, 'menu');
  assert.deepEqual([await p.isDisabled('#ir-ruta'), await p.isDisabled('#quien'), await p.isDisabled('#mis-datos')], [true, true, true]);
  await foto(p, 'menu-rodando');
  paso('Rodando, Pausar y Parar se ven en todas, y no se cambia de persona ni de recorrido');

  await p.evaluate(() => { history.go(-(history.length - 2)); }); // Atrás hasta la portada; antes hay una página en blanco
  await p.waitForTimeout(500);
  assert.equal(await donde(p), 'menu');
  assert.equal(await p.evaluate(() => falso.rodillo.gatt.connected), true);
  await irA(p, 'entrenos');
  await p.evaluate(() => falso.rodillo.gatt.disconnect());
  await p.waitForFunction(() => /Se ha perdido el rodillo.*en pausa/.test(document.getElementById('aviso').textContent));
  assert.ok(await entero(p, '#aviso'), 'el corte se ve también en el creador');
  await parar(p);
  assert.equal(await p.isVisible('.crono'), false);
  paso('Atrás no saca a nadie rodando, y un corte se avisa en cualquier pantalla');

  await irA(p, 'indoor');
  await p.goBack();
  assert.equal(await donde(p), 'menu');
  await p.click('#quien');
  assert.equal(await donde(p), 'portada');
  await irA(p, 'menu', 'Dos');
  assert.equal(await p.textContent('#quien-nombre'), 'Dos');
  assert.match(await p.getAttribute('#quien-foto', 'src'), /muneco-2/);
  await p.context().close();
  paso('Parado, Atrás va a la pantalla de antes, y en la portada se cambia de persona');

  p = await abrir(390, 844);
  const cabe = () => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
  assert.equal(await cabe(), true);
  for (const sitio of ['menu', ...SITIOS]) {
    await irA(p, sitio, 'Uno');
    assert.equal(await cabe(), true, `${sitio} cabe en el móvil`);
  }
  paso('Cabe en el móvil');
  assert.deepEqual(errores, []);
  assert.deepEqual(perdidos, []);
} finally {
  await navegador.close();
  servidor.close();
}
