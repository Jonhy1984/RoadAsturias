// Prueba Gijón y La Madera en realista dentro del juego, en Chromium: se sale del Muro, por el túnel se pasa a La Madera, pasada la cima
// al dibujo de siempre, se vuelve, y en modo libre. Y el tiempo: el de la calle, con una respuesta inventada, y el elegido a mano.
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
const MONTAR = { timeout: 400000 };
/** Lo que contestaría el servicio del tiempo: abajo llueve y en la cima nieva. */
const preguntas = [];
const respuesta = (url) => new URL(url).searchParams.get('elevation').split(',').map(Number).map((alto) => ({ current: { interval: 900, temperature_2m: alto > 300 ? -1 : 6, apparent_temperature: 3, precipitation: 0.4, weather_code: alto > 300 ? 73 : 61, cloud_cover: 100, wind_speed_10m: 4 }, hourly: { snow_depth: [alto > 300 ? 0.1 : 0, alto > 300 ? 0.1 : 0], visibility: [9000, 9000], precipitation: [0.4, 0.4], weather_code: [61, 61] } }));

try {
  const p = await (await navegador.newContext({ viewport: { width: ANCHO, height: ALTO } })).newPage();
  p.on('pageerror', (e) => errores.push(e.stack ?? e.message));
  p.on('console', (m) => { if (m.type() === 'error') errores.push(m.text().slice(0, 400)); });
  await p.route('https://api.open-meteo.com/**', (r) => { preguntas.push(r.request().url()); return r.fulfill({ json: respuesta(r.request().url()), headers: { 'access-control-allow-origin': '*' } }); });
  await p.addInitScript(ponerFalsos);
  await p.addInitScript(() => localStorage.setItem('roadasturias.perfiles', JSON.stringify([{ nombre: 'Luis', ftp: 200, manda: 'pedales' }]))); // inventado
  await p.goto(`http://localhost:${servidor.address().port}/`);
  const foto = (nombre) => capturas && p.screenshot({ path: join(capturas, `${nombre}.jpg`), type: 'jpeg', quality: 88 });
  const vista = (que) => p.evaluate(async (c) => { const { vistaDePrueba, compania } = await import('./js/en-ruta.js'); const { rodada, ruta } = await import('./js/app.js'); const { tiempo } = await import('./js/ruta/tiempo.js'); return new Function('v', 'compania', 'rodada', 'ruta', 'tiempo', `return ${c}`)(vistaDePrueba(), compania, rodada, ruta, tiempo); }, que);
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
  assert.equal(await p.isVisible('#ruta-tiempo'), false);
  await p.click('#cambiar-ruta');
  await p.click('#lista-rutas button:has(strong:text-is("La Madera"))');
  await p.waitForSelector('#ruta-graficos:not([hidden])');
  assert.equal(await p.isVisible('#graficos-donde'), true);
  assert.equal(await p.inputValue('#ruta-graficos select'), 'hoy');
  assert.match(await p.textContent('#graficos-donde'), /La Madera/);
  assert.ok(await p.isVisible('#ruta-tiempo') && await p.isDisabled('#ruta-tiempo [name=modo]'));
  assert.equal(await p.inputValue('#ruta-tiempo [name=modo]'), 'calle');
  paso('Los gráficos y el tiempo se eligen en las rutas que pasan por Gijón; de fábrica, «como hoy» y «Como en la calle»');

  await p.selectOption('#ruta-graficos select', 'media');
  const t = Date.now();
  await entrar();
  assert.ok(await vista('v.mixta && v.enGijon && v.realista && v.acabado === "media"'), await registro());
  await p.click('#empezar');
  await hasta('rodada.metros > 1');
  await foto('salida');
  paso(`Se sale del Muro en realista (${Math.round((Date.now() - t) / 1000)} s en montarse aquí, sin tarjeta gráfica)`);

  assert.equal(preguntas.length, 1);
  assert.ok(await vista('v.montadaCon.moja && v.gijon.escena.tiempo === tiempo.estado && v.zonas[1].vista.escena.tiempo === tiempo.estado && tiempo.estado.lluvia > 0.3 && tiempo.estado.nevado === 0'));
  paso('Llueve como en la calle, y solo se ha preguntado una vez');

  await irAlMetro(2215);
  await hasta('ruta.sitio(rodada.metros) > 2240');
  await foto('antes-del-tunel');
  await irAlMetro(2275);
  await hasta('v.enMadera');
  assert.equal(await vista('v.zonas[1].estrenada'), 'cerca');
  for (let k = 0; k < (capturas ? 4 : 0); k += 1) { await p.waitForTimeout(250); await foto(`cambio-${k}`); }
  await p.waitForTimeout(600);
  assert.deepEqual(await p.evaluate(() => ['gijon', 'madera'].map((c) => document.getElementById(`carretera-${c}`).hidden)), [true, false]);
  assert.equal(await vista('compania.solos'), true);
  await irAlMetro(2370);
  await hasta('ruta.sitio(rodada.metros) > 2372');
  await foto('boca-de-la-madera');
  paso('Por dentro del túnel se pasa de Gijón a La Madera, sin salir de lo realista');

  await irAlMetro(10850);
  await hasta('tiempo.estado.nevado > 0.6 && tiempo.estado.lluvia < 0.2');
  assert.ok(await vista('v.enMadera'));
  await foto('cima');
  paso('Arriba nieva aunque abajo llueva, y se pasa de una cosa a otra poco a poco');

  await irAlMetro(11125);
  await hasta('!v.realista');
  await p.waitForTimeout(1200);
  assert.deepEqual(await p.evaluate(() => ['gijon', 'madera'].map((c) => document.getElementById(`carretera-${c}`).hidden)), [true, true]);
  assert.equal(await vista('compania.solos'), false);
  await foto('fuera');
  paso('Pasada la cima, vuelve el dibujo de siempre');

  await irAlMetro(await vista('ruta.elegida.recorrido.largo - 9000'));
  await hasta('v.enMadera && ruta.sitio(rodada.metros) > 40000');
  await foto('bajando');
  await irAlMetro(await vista('ruta.elegida.recorrido.largo - 2420'));
  await hasta('v.enGijon');
  await p.waitForTimeout(600);
  assert.equal(await p.evaluate(() => document.getElementById('carretera-gijon').hidden), false);
  assert.equal(await vista('compania.solos'), true);
  await foto('dentro');
  paso('De vuelta se baja La Madera y por el túnel se entra en Gijón');

  await p.click('#camara-carretera');
  assert.equal(await vista('v.hoy.camara === 1 && v.gijon.camara === 1 && v.zonas[1].vista.camara === 1'), true);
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
  await p.selectOption('#ruta-tiempo [name=modo]', 'yo');
  await p.selectOption('#ruta-tiempo [name=hora]', 'noche');
  await p.selectOption('#ruta-tiempo [name=cielo]', 'niebla');
  await foto('menu');
  await entrar();
  assert.ok(await vista('v.montadaCon.noche && tiempo.estado.alto < 0 && tiempo.estado.niebla > 0.5'));
  assert.deepEqual(JSON.parse(await p.evaluate(() => localStorage.getItem('roadasturias.tiempo'))), { modo: 'yo', hora: 'noche', cielo: 'niebla' });
  assert.ok(await vista('v.mixta && v.enGijon && v.acabado === "baja"'), await registro());
  await p.click('#empezar');
  await p.waitForTimeout(1500);
  await foto('libre');
  paso('Rodando libre también se sale en realista, de noche y con niebla si se pide');
  await p.click('#salir-carretera');
  await parar(p);
  assert.deepEqual(errores, []);
  paso('Sin errores');
} finally {
  if (errores.length) console.log(errores.slice(0, 5).join('\n'));
  await navegador.close();
  servidor.close();
}
