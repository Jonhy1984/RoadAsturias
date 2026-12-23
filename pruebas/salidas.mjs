// Prueba en Chromium que las salidas se guardan, se recuperan y se descargan. Necesita Playwright.
// Uso: node pruebas/salidas.mjs [carpeta para capturas]
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { irA, parar } from './falsos.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const raiz = new URL('..', import.meta.url).pathname;
const capturas = process.argv[2];
const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
const servidor = createServer(async (peticion, respuesta) => {
  const ruta = new URL(peticion.url, 'http://x').pathname;
  try {
    const cuerpo = await readFile(join(raiz, ruta === '/' ? 'index.html' : ruta));
    respuesta.writeHead(200, { 'content-type': tipos[extname(ruta) || '.html'] ?? 'text/plain' }).end(cuerpo);
  } catch { respuesta.writeHead(404).end(); }
}).listen(0);
const direccion = `http://localhost:${servidor.address().port}/`;

const navegador = await chromium.launch();
const errores = [];
async function contextoNuevo(opciones = {}) {
  const contexto = await navegador.newContext({ viewport: { width: 1920, height: 950 }, locale: 'es-ES', timezoneId: 'Europe/Madrid', ...opciones });
  contexto.on('page', (p) => {
    p.on('pageerror', (e) => errores.push(e.message));
    p.on('console', (m) => m.type() === 'error' && !/favicon|404/.test(m.text()) && errores.push(m.text()));
  });
  return contexto;
}
async function abrir(contexto, ruta = '') {
  const p = await contexto.newPage();
  await p.goto(direccion + ruta);
  return p;
}
const texto = (p, id, esperado, timeout = 8000) =>
  p.waitForFunction(([i, e]) => new RegExp(e).test(document.getElementById(i).textContent), [id, esperado], { timeout })
    .catch(async () => assert.fail(`#${id}: esperaba /${esperado}/, hay «${await p.textContent(`#${id}`)}»`));
const cuantas = (p, n) => p.waitForFunction((x) => document.querySelectorAll('#lista li').length === x, n, { timeout: 5000 });
const foto = (p, nombre, opciones) => capturas && p.screenshot({ path: join(capturas, `${nombre}.png`), ...opciones });
const paso = (nombre) => console.log(`✓ ${nombre}`);
const guardadas = (p) => p.evaluate(async () => {
  const almacen = await import('./js/salidas/almacen.js');
  return Promise.all((await almacen.listar()).map((f) => almacen.leer(f.id)));
});
async function bajar(p, selector) {
  const [descarga] = await Promise.all([p.waitForEvent('download'), p.click(selector)]);
  return { nombre: descarga.suggestedFilename(), ruta: await descarga.path() };
}
async function simular(p) {
  await irA(p, 'conexiones');
  await p.click('#simular');
  await irA(p, 'indoor');
  await texto(p, 'vatios', '^\\d{3}$');
  await p.click('#empezar');
}

// Mete una salida inventada de 50 minutos, con series, una pausa y un rato sin pulso
// Sin conMetros es como las de antes de la 0.15
const inventar = (p, cambios = {}, conMetros = false) => p.evaluate(async ([extra, conMetros]) => {
  const { traer } = await import('./js/salidas/almacen.js');
  const { leerSalida } = await import('./js/salidas/modelo.js');
  const trozos = [];
  let pulso = 95;
  let velocidad = 0;
  let metros = 0;
  for (let s = 0; s < 3000; s += 60) {
    const parado = s >= 1500 ? 180 : 0;
    trozos.push({ tramo: parado ? 1 : 0, fuente: 'pedales', puntos: Array.from({ length: 60 }, (_, i) => {
      const t = s + i;
      const serie = t > 600 && t < 2400 && (t - 600) % 450 < 300;
      const base = t < 600 ? 110 + t / 8 : serie ? 255 : t >= 2400 ? 130 : 140;
      const vatios = Math.round(base + 14 * Math.sin(t * 1.7) + 9 * Math.sin(t / 5));
      pulso += (85 + vatios * 0.33 - pulso) / 45;
      velocidad += (Math.cbrt(vatios / 0.21) - velocidad) / 12;
      metros += t ? velocidad : 0;
      const movimiento = conMetros ? [metros, velocidad].map((n) => Math.round(n * 100) / 100) : [];
      return [t + parado, vatios, Math.round((serie ? 92 : 84) + 3 * Math.sin(t / 13)), s === 1980 ? null : Math.round(pulso), ...movimiento];
    }) });
  }
  await traer([leerSalida({ ficha: { version: 1, id: 'inventada', inicio: Date.UTC(2026, 0, 15, 17, 30), duracion: 3000000, cortes: 1, ftp: 240, ...extra }, trozos })]);
}, [cambios, conMetros]);

try {
  let contexto = await contextoNuevo();
  let p = await abrir(contexto);
  await simular(p);
  await texto(p, 'tiempo', '00:07', 12000);
  assert.equal((await guardadas(p))[0].ficha.estado, 'abierta');
  let s = await abrir(contexto, 'salidas.html');
  await cuantas(s, 1);
  assert.match(await s.textContent('#lista'), /Rodando ahora mismo/);
  assert.equal(await s.locator('#lista button').count(), 0);
  paso('Se guarda mientras se rueda, y la página de salidas no la da por cortada');

  await p.bringToFront();
  await p.click('#pausar');
  await p.waitForTimeout(2500);
  await p.click('#seguir');
  await p.waitForTimeout(2200);
  await parar(p);
  await texto(p, 'aviso', 'Salida guardada: 00:\\d\\d rodados, 0 cortes.*en Mis salidas');
  await foto(p, 'guardada');
  let [salida] = await guardadas(p);
  assert.equal(salida.ficha.estado, 'terminada');
  assert.equal(salida.ficha.simulada, true);
  assert.equal(salida.trozos.at(-1).tramo, 1);
  const crono = (await p.textContent('#tiempo')).split(':').reduce((a, b) => a * 60 + Number(b), 0);
  assert.equal(Math.floor(salida.ficha.duracion / 1000), crono);
  const puntos = salida.trozos.flatMap((t) => t.puntos);
  assert.ok(Math.abs(puntos.length - crono) <= 2, `${puntos.length} puntos en ${crono} s`);
  // La cadencia de los pedales empieza en cero: hacen falta dos paquetes para sacarla
  assert.ok(puntos.slice(2).every((x) => x.length === 6 && x.slice(1).every((v) => v > 0)));
  assert.ok(puntos.every((x, i) => !i || x[4] >= puntos[i - 1][4]), 'los metros nunca van hacia atrás');
  // Lo guardado cuadra con lo que enseña la pista, salvo el último segundo
  const enPista = await p.evaluate(async () => (await import('./js/app.js')).rodada.metros);
  assert.ok(puntos.at(-1)[4] > 10 && enPista - puntos.at(-1)[4] < 15, `${puntos.at(-1)[4]} de ${enPista} m`);
  paso('Al parar queda guardada, con su pausa y un punto por segundo');

  await p.click('#empezar');
  await texto(p, 'tiempo', '00:07', 12000);
  const cdp = await contexto.newCDPSession(p);
  cdp.send('Page.crash').catch(() => {});
  await new Promise((listo) => { p.once('crash', listo); });
  p = await abrir(contexto);
  await irA(p, 'menu');
  await p.waitForSelector('#aviso', { state: 'visible' });
  await texto(p, 'aviso', 'se cortó sin darle a Parar. He recuperado la salida: 00:0[5-8]');
  await foto(p, 'recuperada');
  [salida] = await guardadas(p);
  assert.equal(salida.ficha.interrumpida, true);
  assert.ok(salida.trozos[0].puntos.length >= 5);
  assert.ok(salida.trozos[0].puntos[0][4] < 5, 'la segunda salida empieza de cero');
  assert.ok(salida.ficha.resumen.metros > 0);
  await p.reload();
  await irA(p, 'menu');
  await p.waitForTimeout(300);
  assert.equal(await p.isVisible('#aviso'), false);
  paso('Si la página revienta a media salida, al volver está lo rodado hasta 5 segundos antes');

  await s.bringToFront();
  await s.reload();
  await cuantas(s, 2);
  await inventar(s);
  await s.reload();
  await cuantas(s, 3);
  assert.match(await s.locator('#lista li').nth(2).textContent(), /Jueves, 15 de enero de 2026, 18:30.*50:00 rodados/);
  await foto(s, 'historial');
  await s.locator('#lista li .abrir').nth(2).click();
  await texto(s, 'cuentas', '50:00.*1 corte.*De los pedales');
  assert.doesNotMatch(await s.textContent('#detalle'), /km|Distancia|Velocidad|NaN|undefined/);
  assert.equal(await s.locator('.pausa').count(), 1);
  assert.ok(await s.locator('.vatios .tramo.z5').count() > 0);
  const caja = await s.locator('.encima').boundingBox();
  await s.mouse.move(caja.x + caja.width / 4, caja.y + 80);
  assert.match(await s.textContent('.nota'), /12:3\d.*\d+ W · \d+ ppm · \d+ rpm/);
  paso('El detalle enseña cuentas y gráfica, y el ratón lee cada momento');

  await s.fill('#nombre', 'Ciclista Uno');
  await s.press('#nombre', 'Enter');
  await s.waitForSelector('#personas [aria-pressed=true]');
  await foto(s, 'detalle');
  let bajado = await bajar(s, '#fit');
  assert.match(bajado.nombre, /^RoadAsturias_2026-01-15_18-30\.fit$/);
  assert.equal((await readFile(bajado.ruta)).subarray(8, 12).toString(), '.FIT');
  await s.click('#volver');
  await s.locator('#lista li .abrir').nth(0).click();
  await s.fill('#nombre', 'ciclista uno');
  await s.press('#nombre', 'Enter');
  await s.waitForSelector('#personas [aria-pressed=true]');
  assert.equal(await s.locator('#personas button').count(), 1);
  await s.click('#personas button');
  await s.waitForSelector('#personas [aria-pressed=false]');
  assert.match((await bajar(s, '#fit')).nombre, /_simulador\.fit$/);
  await s.click('#volver');
  assert.match(await s.locator('#lista li').nth(2).textContent(), /Ciclista Uno/);
  paso('Se apunta de quién es, y se descarga el FIT');

  await s.locator('#lista li').nth(2).getByText('Borrar').click();
  await cuantas(s, 2);
  await s.click('#deshacer');
  await cuantas(s, 3);
  paso('Borrar se puede deshacer');

  await s.evaluate(() => {
    localStorage.setItem('roadasturias.ftp', '240');
    localStorage.setItem('roadasturias.entrenos', JSON.stringify([{ version: 1, id: 'e1', nombre: 'Mío', carpeta: 'otros', unidad: 'ftp', bloques: [{ tipo: 'constante', segundos: 600, valor: 70 }] }]));
  });
  const antes = await guardadas(s);
  bajado = await bajar(s, '#copiar');
  assert.match(bajado.nombre, /^RoadAsturias_copia_.*\.json$/);
  await texto(s, 'aviso-texto', 'con 3 salidas');
  await foto(s, 'copia');
  const contexto2 = await contextoNuevo();
  const s2 = await abrir(contexto2, 'salidas.html');
  await s2.waitForSelector('#vacia:not([hidden])');
  await foto(s2, 'vacia');
  await s2.setInputFiles('#archivo', bajado.ruta);
  await texto(s2, 'aviso-texto', '3 salidas nuevas y 1 entreno nuevo');
  assert.deepEqual(await guardadas(s2), antes);
  assert.equal(await s2.evaluate(() => localStorage.getItem('roadasturias.ftp')), '240');
  await s2.evaluate(() => localStorage.setItem('roadasturias.ftp', '260'));
  await s2.setInputFiles('#archivo', bajado.ruta);
  await texto(s2, 'aviso-texto', '0 salidas nuevas y 0 entrenos nuevos.*3 salidas ya estaban');
  assert.equal(await s2.evaluate(() => localStorage.getItem('roadasturias.ftp')), '260');
  await s2.setInputFiles('#archivo', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"hola":1}') });
  await texto(s2, 'aviso-texto', 'No es una copia');
  await cuantas(s2, 3);
  await contexto2.close();
  paso('La copia se recupera entera en un Chrome vacío, y no pisa lo que ya hay');

  await p.bringToFront();
  await p.evaluate(() => {
    window.original = IDBDatabase.prototype.transaction;
    IDBDatabase.prototype.transaction = () => { throw new DOMException('lleno', 'QuotaExceededError'); };
  });
  await simular(p);
  await texto(p, 'aviso', 'no me deja guardar la salida', 9000);
  await p.click('#parar');
  await p.waitForTimeout(500);
  await p.evaluate(() => { IDBDatabase.prototype.transaction = window.original; });
  await p.waitForFunction(async () => (await (await import('./js/salidas/almacen.js')).listar()).filter((f) => f.estado === 'terminada').length === 4, null, { timeout: 9000 });
  paso('Si Chrome no deja guardar, avisa, y lo guarda en cuanto puede');
  await contexto.close();

  contexto = await contextoNuevo({ viewport: { width: 390, height: 844 } });
  s = await abrir(contexto, 'salidas.html');
  await inventar(s, { simulada: true, persona: 'Un nombre largo de los de antes' }, true);
  await s.reload();
  await cuantas(s, 1);
  const cabe = () => s.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
  assert.equal(await cabe(), true);
  await foto(s, 'movil-historial');
  await s.click('#lista .abrir');
  await texto(s, 'cuentas', '50:00.*Distancia\\d\\d,\\d\\d km.*Media \\d\\d,\\d km/h. Máxima \\d\\d,\\d km/h');
  assert.equal(await cabe(), true);
  await foto(s, 'movil-detalle', { fullPage: true });
  paso('Cabe en el móvil');
  await s.setViewportSize({ width: 1920, height: 950 });
  await s.reload();
  await cuantas(s, 1);
  assert.match(await s.textContent('#lista'), /\d\d,\d\d km/);
  await foto(s, 'historial-metros');
  await s.click('#lista .abrir');
  await s.waitForSelector('.banda.velocidad');
  const sitio = await s.locator('.encima').boundingBox();
  await s.mouse.move(sitio.x + sitio.width / 4, sitio.y + 80);
  assert.match(await s.textContent('.nota'), /W · \d+ ppm · \d+ rpm · \d+ km\/h/);
  await foto(s, 'detalle-metros', { fullPage: true });
  paso('Las salidas con metros enseñan distancia y velocidad');

  assert.deepEqual(errores, []);
} finally {
  await navegador.close();
  servidor.close();
}
