// Prueba en un navegador de verdad: cada persona rueda con el muñeco que tiene puesto en sus datos.
// Uso: node pruebas/munecos.mjs
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { irA } from './falsos.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const raiz = new URL('..', import.meta.url).pathname;
const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
const servidor = createServer(async (peticion, respuesta) => {
  try {
    const { pathname } = new URL(peticion.url, 'http://x');
    const contenido = await readFile(join(raiz, pathname === '/' ? 'index.html' : pathname));
    respuesta.writeHead(200, { 'content-type': tipos[extname(pathname) || '.html'] ?? 'application/octet-stream' }).end(contenido);
  } catch {
    respuesta.writeHead(404).end();
  }
}).listen(0);
const navegador = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await navegador.newPage({ viewport: { width: 900, height: 600 } });
const fallos = [];
p.on('pageerror', (e) => fallos.push(e.message));
await p.goto(`http://localhost:${servidor.address().port}/`);
await p.evaluate(() => localStorage.setItem('roadasturias.perfiles', JSON.stringify([
  { nombre: 'Uno', ftp: 200, peso: 70 }, { nombre: 'Dos', ftp: 150, peso: 55 }, { nombre: 'Tres', ftp: 150, muneco: 1 },
])));
await p.reload();

const muneco = (lienzo) => p.evaluate((id) => document.getElementById(id).dataset.muneco, lienzo);
async function cambiarA(nombre) {
  await irA(p, 'menu');
  await p.click('#quien');
  await irA(p, 'menu', nombre);
}

try {
  // Sin elegirlo, el primero lleva el 1 y los demás, el 2
  await irA(p, 'velodromo', 'Dos');
  assert.equal(await muneco('mundo'), '2');
  // Todas las cámaras y las dos luces, con la coleta y todo
  for (let i = 0; i < 4; i += 1) await p.click('#camara');
  await p.click('#ambiente');
  for (const [nombre, cual] of [['Uno', '1'], ['Dos', '2'], ['Tres', '1']]) {
    await cambiarA(nombre);
    await irA(p, 'velodromo');
    assert.equal(await muneco('mundo'), cual, `en la pista, ${nombre}`);
  }
  console.log('✓ En el velódromo');

  await irA(p, 'ruta');
  await p.click('#rutas-posibles button >> nth=0');
  for (const [nombre, cual] of [['Tres', '1'], ['Dos', '2'], ['Uno', '1']]) {
    await cambiarA(nombre);
    await irA(p, 'ruta');
    if (await p.isVisible('#lista-rutas')) await p.click('#rutas-posibles button >> nth=0');
    await p.click('#ir-carretera');
    await p.waitForSelector('body.en-ruta', { timeout: 90000 });
    assert.equal(await muneco('carretera'), cual, `en la carretera, ${nombre}`);
  }
  console.log('✓ En la carretera');
  assert.deepEqual(fallos, []);
} finally {
  await navegador.close();
  servidor.close();
}
