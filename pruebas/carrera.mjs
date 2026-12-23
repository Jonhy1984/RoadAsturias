// Corre una eliminación y una puntuación enteras en Chromium con el simulador y el reloj adelantado. Necesita Playwright.
// Uso: node pruebas/carrera.mjs [carpeta para capturas]
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { parar } from './falsos.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const raiz = new URL('..', import.meta.url).pathname;
const capturas = process.argv[2];
const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const servidor = createServer(async (peticion, respuesta) => {
  const ruta = new URL(peticion.url, 'http://x').pathname;
  try {
    const cuerpo = await readFile(join(raiz, ruta === '/' ? 'index.html' : ruta));
    respuesta.writeHead(200, { 'content-type': tipos[extname(ruta) || '.html'] ?? 'text/plain' }).end(cuerpo);
  } catch { respuesta.writeHead(404).end(); }
}).listen(0);

const navegador = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const pagina = await navegador.newPage({ viewport: { width: 960, height: 540 } });
const fallos = [];
pagina.on('pageerror', (e) => fallos.push(e.message));
await pagina.clock.install();
await pagina.goto(`http://localhost:${servidor.address().port}/`);
await pagina.evaluate(() => localStorage.setItem('roadasturias.ftp', '190')); // inventado: el simulador va a unos 180 W
await pagina.reload();

const foto = (nombre) => capturas && pagina.screenshot({ path: join(capturas, `${nombre}.png`) });
const texto = (id) => pagina.textContent(`#${id}`);
const aLaVista = (id) => pagina.evaluate((n) => {
  const c = document.getElementById(n).getBoundingClientRect();
  return document.elementFromPoint(c.x + c.width / 2, c.y + c.height / 2)?.closest('button')?.id === n;
}, id);
/** Adelanta el reloj desde la pantalla de datos, donde no hay que dibujar la pista. */
const adelantar = async (segundos) => {
  await pagina.click('#salir-velodromo');
  await pagina.clock.runFor(segundos * 1000);
  await pagina.click('#ir-velodromo');
  await pagina.waitForTimeout(700);
};
const elegir = async (rivales, nivel) => {
  await pagina.click(`label:has([name=carrera-rivales][value="${rivales}"])`);
  await pagina.click(`label:has([name=carrera-nivel][value="${nivel}"])`);
};

// Sin aparatos no hay salida, y se dice por qué
await pagina.click('#ir-velodromo');
await pagina.waitForSelector('body.velodromo', { timeout: 60000 });
await pagina.click('#carrera');
await pagina.waitForSelector('#carrera-salir:not(:disabled)', { timeout: 60000 });
await pagina.click('#carrera-salir');
assert.match(await texto('carrera-pega'), /No llegan vatios/);
await pagina.click('#salir-velodromo');
await pagina.click('#simular');
await pagina.waitForSelector('#empezar:not(:disabled)');
await pagina.click('#ir-velodromo');
await elegir(7, 'globero');
await foto('carrera_elegir');

// La salida pone en marcha la sesión, cuenta atrás y nadie se mueve hasta el final
await pagina.click('#carrera-salir');
await pagina.waitForSelector('#carrera-cuenta:not([hidden])');
assert.equal(await texto('velocidad'), '0');
assert.equal(await texto('carrera-puesto'), 'Sois 8');
assert.ok(await aLaVista('parar') && await aLaVista('pausar'));
await pagina.waitForTimeout(500);
await foto('carrera_salida');
await adelantar(35);
assert.match(await texto('carrera-puesto'), /^\d\.º de 8$/);
assert.ok(Number(await texto('velocidad')) > 20);
await foto('carrera_corriendo');

// Un corte lo congela todo, y al seguir hay cuenta atrás
await pagina.evaluate(() => document.getElementById('cortar').click());
await pagina.waitForSelector('#aviso:not([hidden])', { timeout: 20000 });
await pagina.waitForTimeout(500);
const parado = [await texto('velocidad'), await texto('carrera-puesto'), await texto('carrera-falta'), await texto('distancia')];
assert.equal(await texto('carrera-numero'), 'En pausa');
assert.ok(await aLaVista('parar'));
await foto('carrera_corte');
await adelantar(12);
assert.deepEqual([await texto('velocidad'), await texto('carrera-puesto'), await texto('carrera-falta'), await texto('distancia')], parado, 'congelada');
await pagina.click('#seguir');
await pagina.waitForFunction(() => /^[1-5]$/.test(document.getElementById('carrera-numero').textContent), null, { timeout: 10000 });
assert.equal(await texto('velocidad'), parado[0]);

// Hasta el final
await adelantar(80);
assert.match(await texto('carrera-puesto'), /de [67]$/);
await foto('carrera_mitad');
await adelantar(420);
assert.ok(await pagina.isVisible('#carrera-final'));
assert.match(await texto('carrera-titulo'), /ganado|podio|Eliminado/);
assert.ok(await pagina.locator('#carrera-podio .tuyo').count() === 1);
assert.ok(await aLaVista('parar'));
await foto('carrera_final');

// Otra, con todos, y se abandona dándole a Parar
await pagina.click('#carrera-otra');
await elegir(23, 'pro');
await pagina.click('#carrera-salir');
assert.equal(await texto('carrera-puesto'), 'Sois 24');
await adelantar(30);
await foto('carrera_24');
await parar(pagina);
await pagina.waitForSelector('#carrera-marcador', { state: 'hidden' });
assert.ok(await pagina.isVisible('#carrera'));
assert.match(await pagina.textContent('#registro'), /Carrera abandonada/);

// Puntuación: se eligen las vueltas, hay clasificación en marcha y al final cuentan los puntos
await pagina.click('#carrera');
await pagina.waitForSelector('#carrera-salir:not(:disabled)');
assert.ok(await pagina.isHidden('#carrera-largo'));
await pagina.click('label:has([name=carrera-tipo][value="puntuacion"])');
assert.match(await texto('carrera-reglas'), /5, 3, 2 y 1 puntos/);
await elegir(7, 'globero');
await pagina.click('label:has([name=carrera-vueltas][value="30"])');
assert.ok(await aLaVista('carrera-salir'), 'el botón de salir se ve sin deslizar');
await foto('puntuacion_elegir');
await pagina.click('#carrera-salir');
await pagina.waitForSelector('#carrera-tabla:not([hidden])');
assert.equal(await texto('carrera-puesto'), 'Sois 8');
await adelantar(240);
assert.match(await texto('carrera-puesto'), /^\d\.º · 0 puntos$/);
assert.match(await texto('carrera-falta'), /^Esprint 1 de 3, en \d+ m/);
await foto('puntuacion_corriendo');
await adelantar(80);
assert.match(await texto('carrera-falta'), /^Esprint 2 de 3/);
assert.equal(await pagina.locator('#carrera-tabla li').count(), 4);
assert.equal(await pagina.locator('#carrera-tabla .tuyo').count(), 1);
assert.ok(await aLaVista('parar') && await aLaVista('pausar'));
await foto('puntuacion_tabla');
await adelantar(620);
assert.ok(await pagina.isVisible('#carrera-final'));
assert.ok(await pagina.isHidden('#carrera-tabla'));
assert.match(await texto('carrera-podio'), /puntos/);
await foto('puntuacion_final');
await pagina.click('#carrera-fin');
await parar(pagina);

// Con un entreno puesto no se corre: en el rodillo solo puede mandar uno
await pagina.click('#salir-velodromo');
await pagina.click('#elegir');
await pagina.click('#entrenos-posibles button');
await pagina.click('#ir-velodromo');
await pagina.click('#carrera');
await pagina.waitForSelector('#carrera-salir:not(:disabled)');
await pagina.click('#carrera-salir');
assert.match(await texto('carrera-pega'), /entreno/);

assert.deepEqual(fallos, []);
await navegador.close();
servidor.close();
console.log('Carrera: todo bien');
