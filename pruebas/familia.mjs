// Prueba la casa de la familia en Chromium: se trae de un archivo en «Mis datos», sale en su carretera y te llaman al pasar.
// Uso: node pruebas/familia.mjs [carpeta para capturas]
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { Carretera } from '../js/mundo/carretera.js';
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

// Una casa inventada, un kilómetro después de una rotonda
const [ficha, bruto] = await Promise.all(['json', 'bin'].map((tipo) => readFile(join(raiz, `carreteras/vuelta-el-fito.${tipo}`))));
const via = new Carretera(JSON.parse(ficha), bruto.buffer.slice(bruto.byteOffset, bruto.byteOffset + bruto.length));
const rotonda = via.rotondas.find(({ nombre }) => nombre === 'Arriondas');
const s = rotonda.s[1] + 1000;
const [x, , z] = via.junto(s, -20.5);
const { rumbo } = via.punto(s);
const casa = { rotulo: 'Casa Prueba', rotonda: rotonda.nombre, dx: x - rotonda.x, dz: z - rotonda.z, giro: Math.atan2(-Math.cos(rumbo), Math.sin(rumbo)), el: { nombre: 'Fulano' }, ella: { nombre: 'Mengana' } };
const paso = (nombre) => console.log(`✓ ${nombre}`);

try {
  const p = await (await navegador.newContext({ viewport: { width: ANCHO, height: ALTO } })).newPage();
  p.on('pageerror', (e) => errores.push(e.message));
  p.on('console', (m) => m.type() === 'error' && !/favicon|404/.test(m.text()) && errores.push(m.text()));
  await p.addInitScript(ponerFalsos);
  await p.addInitScript(() => localStorage.getItem('roadasturias.perfiles') ?? localStorage.setItem('roadasturias.perfiles', JSON.stringify([{ nombre: 'Ana', ftp: 200, manda: 'pedales', muneco: 2 }])));
  await p.goto(`http://localhost:${servidor.address().port}/`);

  // Traerla
  await p.click('.persona-posible + .discreto');
  assert.equal(await p.isVisible('#casa-quitar'), false);
  const traer = (contenido) => p.setInputFiles('#casa-archivo', { name: 'casa.json', mimeType: 'application/json', buffer: Buffer.from(contenido) });
  const nota = (texto) => p.waitForFunction((t) => document.getElementById('casa-nota').textContent.includes(t), texto, { timeout: 5000 });
  await traer('esto no es');
  await nota('no es el de la casa');
  await traer(JSON.stringify(casa));
  await nota('Casa puesta');
  assert.equal(await p.isVisible('#casa-quitar'), true);
  if (capturas) await p.screenshot({ path: join(capturas, 'mis-datos.png') });
  await p.click('#ficha-guardar');
  const guardada = await p.evaluate(() => JSON.parse(localStorage.getItem('roadasturias.perfiles'))[0].casa);
  assert.deepEqual(guardada, casa);
  paso('La casa se trae de un archivo y se queda en el perfil al guardar');

  // Rodar hasta ella
  if (await p.isVisible('.persona-posible')) await p.click('.persona-posible');
  await irA(p, 'conexiones');
  for (const clave of ['pedales', 'rodillo']) {
    await p.click(`#conectar-${clave}`);
    await p.waitForFunction((c) => /Conectado/.test(document.getElementById(`estado-${c}`).textContent), clave, { timeout: 5000 });
  }
  await irA(p, 'ruta');
  await p.click('#rutas-posibles button:has(strong:text-is("El Fito"))');
  await p.waitForSelector('#ruta:not([hidden])');
  await p.selectOption('#ruta-desde', await p.evaluate(() => [...document.querySelectorAll('#ruta-desde option')].find((o) => o.text.startsWith('Arriondas')).value));
  await p.click('#ir-carretera');
  await p.waitForSelector('body.en-ruta', { timeout: 60000 });
  await p.click('#empezar');
  await p.waitForFunction(() => /00:0[2-9]/.test(document.getElementById('tiempo').textContent), null, { timeout: 40000 });
  // De un salto, hasta poco antes
  await p.evaluate(async (m) => {
    const { rodada, ruta } = await import('./js/app.js');
    rodada.metros += ruta.elegida.recorrido.alPasar(m) - ruta.sitio(rodada.metros);
  }, s - 60);
  await p.waitForSelector('#vineta:not([hidden])', { timeout: 60000 });
  assert.equal(await p.textContent('#vineta b'), 'Fulano');
  if (capturas) await p.screenshot({ path: join(capturas, 'llama.png') });
  assert.ok(await p.isVisible('#parar'));
  paso('Al pasar cerca, te llama por la viñeta');

  await p.click('#salir-carretera');
  await parar(p);
  assert.deepEqual(errores, []);
  paso('Sin errores');
} finally {
  await navegador.close();
  servidor.close();
}
