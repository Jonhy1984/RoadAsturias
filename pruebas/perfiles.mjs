// Prueba los perfiles en Chromium con el simulador. Necesita Playwright.
// Uso: node pruebas/perfiles.mjs [carpeta para capturas]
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
  const contexto = await navegador.newContext({ viewport: { width: 1920, height: 950 }, deviceScaleFactor: capturas ? 2 : 1, locale: 'es-ES', ...opciones });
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
const foto = (p, nombre, opciones) => capturas && p.screenshot({ path: join(capturas, `${nombre}.png`), ...opciones });
const paso = (nombre) => console.log(`✓ ${nombre}`);
const personas = (p) => p.evaluate(async () => (await (await import('./js/salidas/almacen.js')).listar()).map((f) => f.persona));
const grupos = (s) => s.locator('#de-quienes button').allTextContents();
async function elegir(p, nombre) {
  if (!await p.isVisible('#portada')) await p.click('#quien');
  await irA(p, 'indoor', nombre);
  await texto(p, 'empezar', `Empezar como ${nombre}`);
}
async function rellenar(p, { nombre, ftp, manda, peso, estatura }) {
  if (nombre !== undefined) await p.fill('#ficha-nombre', nombre);
  if (ftp !== undefined) await p.fill('#ficha-ftp', ftp);
  if (peso !== undefined) await p.fill('#ficha-peso', peso);
  if (estatura !== undefined) await p.fill('#ficha-estatura', estatura);
  if (manda) await p.click(`#ficha-persona label:has([value=${manda}])`);
  await p.click('#ficha-guardar');
}
const ftp = (p) => p.evaluate(async () => (await import('./js/perfiles/almacen.js')).leerFtp());
async function rodar(p) {
  await p.click('#empezar');
  await texto(p, 'tiempo', '00:02');
  assert.equal(await p.isDisabled('#quien'), true);
  await parar(p);
  await texto(p, 'aviso', 'Salida guardada');
}
async function ponerEntreno(p, nombre) {
  await p.click(await p.isVisible('#elegir') ? '#elegir' : '#cambiar-entreno');
  await p.click(`#entrenos-posibles button:has(strong:text-is("${nombre}"))`);
}

try {
  const contexto = await contextoNuevo();
  const p = await abrir(contexto);
  // Lo que puede haber hoy en el PC: un FTP, quién manda, un entreno propio y dos salidas sin nombre
  await p.evaluate(async () => {
    localStorage.setItem('roadasturias.ftp', '222');
    localStorage.setItem('roadasturias.manda', 'pedales');
    localStorage.setItem('roadasturias.entrenos', JSON.stringify([{ version: 1, id: 'e1', nombre: 'Fijo', carpeta: 'otros', unidad: 'w', bloques: [{ tipo: 'constante', segundos: 600, valor: 150 }] }]));
    const { traer } = await import('./js/salidas/almacen.js');
    const { leerSalida } = await import('./js/salidas/modelo.js');
    await traer(['a', 'b'].map((id, i) => leerSalida({ ficha: { version: 1, id, inicio: Date.UTC(2026, 0, 15 + i, 17), duracion: 60000 },
      trozos: [{ tramo: 0, fuente: 'pedales', puntos: Array.from({ length: 60 }, (_, s) => [s, 150, 85, 120]) }] })));
  });
  await p.reload();
  assert.equal(await p.isVisible('#dialogo-quien'), false);
  assert.equal(await p.isVisible('#portada'), true);
  await foto(p, 'portada-sin');
  await irA(p, 'conexiones');
  await texto(p, 'quien-nombre', 'Crea tu perfil');
  await p.click('#simular');
  await texto(p, 'vatios', '^\\d{3}$');
  await irA(p, 'indoor');
  assert.equal(await p.isEnabled('#empezar'), true);
  await foto(p, 'sin-perfil');
  paso('Sin perfiles se rueda como siempre');

  await p.click('#quien');
  await p.waitForSelector('#ficha-huerfanas:not([hidden])');
  assert.equal(await p.inputValue('#ficha-ftp'), '222');
  assert.equal(await p.isVisible('#ficha-antes'), true);
  await p.click('#ficha-guardar');
  await texto(p, 'ficha-aviso', 'Falta el nombre');
  await p.fill('#ficha-nombre', 'Uno');
  await foto(p, 'primer-perfil');
  await p.click('#ficha-guardar');
  await texto(p, 'empezar', 'Empezar como Uno');
  assert.equal(await ftp(p), 222);
  assert.deepEqual(await personas(p), ['Uno', 'Uno']);
  assert.equal(await p.evaluate(() => localStorage.getItem('roadasturias.ftp')), '222');
  paso('El primer perfil se queda con lo que ya había, si dice que es suyo');

  await p.click('#quien');
  await p.click('#otra-persona');
  assert.equal(await p.inputValue('#ficha-ftp'), '');
  assert.equal(await p.locator('[name=ficha-manda]:checked').count(), 0);
  assert.equal(await p.isVisible('#ficha-huerfanas'), false);
  await rellenar(p, { nombre: 'uno', manda: 'rodillo' });
  await texto(p, 'ficha-aviso', 'Ya hay un perfil');
  await rellenar(p, { nombre: 'Dos', ftp: '7' });
  await texto(p, 'ficha-aviso', 'entre 50 y 600');
  await rellenar(p, { ftp: '' });
  await texto(p, 'empezar', 'Empezar como Dos');
  await irA(p, 'indoor');
  await texto(p, 'origen-vatios', 'del rodillo');
  await texto(p, 'estado-pedales', 'No hacen falta');
  await ponerEntreno(p, 'Sweet spot 3×12');
  await texto(p, 'impedimento', 'falta tu FTP');
  assert.equal(await p.isDisabled('#empezar'), true);
  await ponerEntreno(p, 'Fijo');
  await texto(p, 'entreno-datos', 'vatios fijos');
  await p.click('#quitar-entreno');
  paso('La segunda persona empieza en blanco: nada de heredar el FTP');

  await rodar(p);
  await elegir(p, 'Uno');
  await texto(p, 'origen-vatios', 'de los pedales');
  await irA(p, 'conexiones');
  await p.click('#conectar-pedales');
  await texto(p, 'estado-pedales', 'Conectado');
  await irA(p, 'indoor');
  await ponerEntreno(p, 'Sweet spot 3×12');
  await texto(p, 'entreno-datos', 'FTP de 222 W');
  await foto(p, 'con-entreno');
  await p.click('#quitar-entreno');
  await rodar(p);
  assert.deepEqual(await personas(p), ['Uno', 'Dos', 'Uno', 'Uno']);
  paso('Cada salida queda a nombre de quien rueda, y no se cambia de persona a medias');

  const e = await abrir(contexto, 'entrenos.html');
  await texto(e, 'ftp-de', 'FTP de Uno');
  await e.fill('#ftp', '230');
  await p.waitForFunction(async () => (await import('./js/perfiles/almacen.js')).leerFtp() === 230);
  await elegir(p, 'Dos');
  await texto(e, 'ftp-de', 'FTP de Dos');
  assert.equal(await e.inputValue('#ftp'), '');
  await e.fill('#ftp', '170');
  await foto(e, 'entrenos');
  await elegir(p, 'Uno');
  await p.waitForFunction(async () => (await import('./js/perfiles/almacen.js')).leerFtp() === 230);
  assert.match(await e.textContent('#lista'), /Fijo/);
  await e.close();
  paso('En Entrenos se ve de quién es el FTP, y los entrenos son de todos');

  await p.reload();
  assert.equal(await p.isVisible('#portada'), true);
  assert.equal(await p.isVisible('main'), false);
  assert.deepEqual(await p.locator('.persona-posible strong').allTextContents(), ['Uno', 'Dos']);
  await foto(p, 'quien');
  await texto(p, 'impedimento', 'quién va a rodar');
  await irA(p, 'conexiones', 'Dos');
  await p.click('#simular');
  await texto(p, 'vatios', '^\\d{3}$');
  await irA(p, 'indoor');
  assert.equal(await p.isEnabled('#empezar'), true);
  await foto(p, 'listo');
  paso('Con dos personas, al abrir sale la portada con las dos tarjetas');

  let s = await abrir(contexto, 'salidas.html');
  await s.waitForSelector('#de-quienes button');
  assert.deepEqual(await grupos(s), ['Uno3', 'Dos1', 'Todas4']);
  assert.equal(await s.locator('#lista li').count(), 1);
  await s.click('#de-quienes button:has-text("Todas")');
  await foto(s, 'salidas');
  await s.locator('#lista .abrir').last().click();
  await s.click('#personas [aria-pressed=true]');
  await s.waitForSelector('#personas:not(:has([aria-pressed=true]))');
  await s.click('#volver');
  assert.deepEqual(await grupos(s), ['Uno2', 'Dos1', 'Sin nombre1', 'Todas4']);
  await s.click('#de-quienes button:has-text("Sin nombre")');
  assert.equal(await s.locator('#lista li').count(), 1);
  paso('Las salidas se ven por persona, y las que no tienen nombre no se esconden');

  await p.bringToFront();
  await p.click('#quien');
  await p.click('[aria-label="Los datos de Uno"]');
  await rellenar(p, { nombre: 'Primero', peso: '12' });
  await texto(p, 'ficha-aviso', 'entre 30 y 200');
  await rellenar(p, { peso: '82.5', estatura: '1.75' });
  await texto(p, 'ficha-aviso', 'en centímetros');
  await p.click('#ficha-munecos label:has([value="2"])');
  await foto(p, 'datos');
  await rellenar(p, { estatura: '175' });
  await p.waitForSelector('.persona-posible:has-text("Primero")');
  assert.equal(await p.getAttribute('#personas-posibles li', 'data-muneco'), '2');
  await p.click('[aria-label="Los datos de Primero"]');
  assert.deepEqual([await p.inputValue('#ficha-peso'), await p.inputValue('#ficha-estatura')], ['82.5', '175']);
  await p.click('#cerrar-quien');
  assert.deepEqual(await personas(p), ['Primero', 'Dos', 'Primero', null]);
  await texto(p, 'quien-nombre', 'Dos');
  await p.click('[aria-label="Los datos de Dos"]');
  await p.click('#ficha-quitar');
  await foto(p, 'quitar');
  await p.click('#si-quitar');
  await texto(p, 'quien-nombre', 'Primero');
  assert.deepEqual(await personas(p), ['Primero', 'Dos', 'Primero', null]);
  await p.waitForSelector('#portada', { state: 'visible' });
  await irA(p, 'indoor');
  await p.waitForFunction(async () => (await import('./js/app.js')).rodada.peso === 82.5);
  await irA(p, 'menu');
  await p.click('#mis-datos');
  assert.equal(await p.isVisible('#ficha-quitar'), false);
  paso('Al cambiar el nombre las salidas van detrás, y al quitar un perfil se quedan');

  await s.reload();
  const [descarga] = await Promise.all([s.waitForEvent('download'), s.click('#copiar')]);
  const otro = await contextoNuevo({ viewport: { width: 390, height: 844 } });
  s = await abrir(otro, 'salidas.html');
  await s.setInputFiles('#archivo', await descarga.path());
  await texto(s, 'aviso-texto', '4 salidas nuevas y 1 entreno nuevo\\. Un perfil nuevo');
  const cabe = (x) => x.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
  assert.equal(await cabe(s), true);
  const m = await abrir(otro);
  assert.equal(await cabe(m), true);
  await foto(m, 'movil-portada');
  await irA(m, 'menu');
  await texto(m, 'quien-nombre', 'Primero');
  assert.equal(await ftp(m), 230);
  assert.equal(await cabe(m), true);
  await foto(m, 'movil-menu');
  await m.click('#mis-datos');
  assert.equal(await m.evaluate(() => { const d = document.getElementById('dialogo-quien'); return d.scrollWidth <= d.clientWidth; }), true);
  await foto(m, 'movil');
  paso('La copia se lleva los perfiles, y cabe en el móvil');

  assert.deepEqual(errores, []);
} finally {
  await navegador.close();
  servidor.close();
}
