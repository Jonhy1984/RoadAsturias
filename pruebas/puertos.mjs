// Prueba las subidas en Chromium: el perfil sin escalones, el cuadro del puerto, su pie, la viñeta desde los ojos y los vecinos de La Madera.
// Uso: node pruebas/puertos.mjs [carpeta para capturas]
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { irA, parar } from './falsos.mjs';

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
const navegador = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
const errores = [];
const paso = (nombre) => console.log(`✓ ${nombre}`);

try {
  const p = await (await navegador.newContext({ viewport: { width: ANCHO, height: ALTO } })).newPage();
  p.setDefaultTimeout(90000);
  p.on('pageerror', (e) => errores.push(e.message));
  p.on('console', (m) => m.type() === 'error' && !/favicon|404/.test(m.text()) && errores.push(m.text()));
  await p.addInitScript(() => localStorage.setItem('roadasturias.perfiles', JSON.stringify([{ nombre: 'Ana', ftp: 200, manda: 'pedales', muneco: 1 }, { nombre: 'Luis', ftp: 200, manda: 'pedales', muneco: 2 }])));
  await p.goto(`http://localhost:${servidor.address().port}/`);
  if (await p.isVisible('.persona-posible')) await p.click('.persona-posible:has(strong:text-is("Ana"))');
  const foto = (nombre) => capturas && p.screenshot({ path: join(capturas, `${nombre}.png`) });
  const espera = (id, re) => p.waitForFunction(([i, r]) => new RegExp(r).test(document.getElementById(i).textContent), [id, re]);
  /** De un salto, a ese metro de la carretera. */
  const saltar = (metro) => p.evaluate(async (m) => {
    const { rodada, ruta } = await import('./js/app.js');
    rodada.metros += ruta.elegida.recorrido.alPasar(m) - ruta.sitio(rodada.metros);
  }, metro);

  await irA(p, 'conexiones');
  await p.click('#simular');
  await irA(p, 'ruta');
  await p.click('#rutas-posibles button:has(strong:text-is("La Madera"))');
  await p.waitForSelector('#ruta:not([hidden])');
  const trazo = await p.getAttribute('#ruta-monte', 'd');
  const altos = trazo.split('L').slice(1, -1).map((q) => Number(q.split(',')[1]));
  assert.ok(altos.every((y, i) => !i || Math.abs(y - altos[i - 1]) < 3), 'el perfil da un salto');
  paso('El perfil de la etapa sube y baja sin escalones');

  /** Qué se ve en la columna de la derecha, y qué cajas se pisan o se salen de la pantalla. */
  const cuadros = () => p.evaluate(() => {
    const cajas = ['.numeros', '#entreno', '#cruce', '#lado-pista', '#pildora', '#aviso', '#minimapa', '#camara-carretera', '#salir-carretera', '#simulado', '#pausar', '#parar']
      .map((cual) => [cual, document.querySelector(cual)]).filter(([, e]) => e.checkVisibility()).map(([cual, e]) => [cual, e.getBoundingClientRect()]);
    return {
      ficha: document.getElementById('ruta').checkVisibility(), perfil: document.getElementById('mapa-perfil').checkVisibility(),
      fuera: cajas.filter(([, c]) => c.left < 0 || c.top < 0 || c.right > innerWidth || c.bottom > innerHeight).map(([cual]) => cual),
      pisadas: cajas.flatMap(([una, a], k) => cajas.slice(k + 1).filter(([, b]) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom).map(([otra]) => `${una} pisa ${otra}`)),
    };
  });
  const EN_SU_SITIO = { ficha: false, perfil: true, fuera: [], pisadas: [] };
  await p.click('#ir-carretera');
  await p.waitForSelector('body.en-ruta');
  await p.click('#empezar');
  await espera('tiempo', '00:0[1-9]');
  await foto('perfil');
  assert.equal(await p.locator('#ruta.subida').count(), 0);
  assert.deepEqual(await cuadros(), EN_SU_SITIO);
  assert.match(await p.textContent('#mapa-datos'), /^km 0,\d de 47,5$/);
  await saltar(4520);
  await p.waitForTimeout(2500);
  await foto('pie');
  await saltar(6000);
  await p.waitForSelector('#minimapa.subida');
  assert.equal(await p.textContent('#ruta-hacia'), 'Alto de la Madera');
  assert.match(await p.textContent('#ruta-datos'), /^km 1,\d de 6,4$/);
  assert.match(await p.textContent('#ruta-queda'), /^quedan (5,0|4,9) km, \+\d\d\d m$/);
  assert.match(await p.textContent('#mapa-datos'), /^km 1,\d de 6,4 · altura \d+ m$/);
  for (const donde of ['ruta', 'mapa']) assert.equal(await p.locator(`#${donde}-rampas path`).count(), await p.locator(`#${donde}-porcentajes span`).count());
  assert.match(await p.innerText('#mapa-puerto'), /^La Madera\s+(5,0|4,9) km · \+\d\d\d m$/);
  for (const [width, height] of [[1345, 675], [1920, 950], [960, 540], [ANCHO, ALTO]]) {
    await p.setViewportSize({ width, height });
    await p.waitForTimeout(300);
    assert.deepEqual(await cuadros(), EN_SU_SITIO, `${width} × ${height}`);
  }
  await p.waitForTimeout(1500);
  await foto('subida');
  if (capturas) {
    for (const [nombre, width, height] of [['movil', 412, 892], ['movil_tumbado', 843, 412]]) {
      await p.setViewportSize({ width, height });
      await p.waitForTimeout(700);
      await foto(`subida_${nombre}`);
    }
    await p.setViewportSize({ width: 1366, height: 768 });
  }
  paso('Subiendo un puerto, el cuadro es el suyo: por dónde vas, lo que queda y cada rampa con su color');

  // Alguien a la izquierda, visto desde los ojos
  for (let i = 0; i < 3; i += 1) await p.click('#camara-carretera');
  await espera('camara-carretera', 'en tus ojos');
  assert.deepEqual(await cuadros(), EN_SU_SITIO);
  paso('El perfil va dentro del mapa, con las dos cámaras, y nada se pisa ni se sale');
  const lados = await p.evaluate(async () => {
    const { vistaDePrueba } = await import('./js/en-ruta.js');
    const { rodada, ruta } = await import('./js/app.js');
    const vista = vistaDePrueba();
    const en = (delante, lado) => { const [x, y, z] = vista.recorrido.junto(ruta.sitio(rodada.metros) + delante, lado); return { x, y, z }; };
    return { ancho: innerWidth, izquierda: vista.porDondeQueda(en(-1, -1.6)), derecha: vista.porDondeQueda(en(-1, 1.6)), lejos: vista.porDondeQueda(en(-40, -1.6)) };
  });
  assert.ok(lados.izquierda.x < 100 && lados.derecha.x > lados.ancho - 100);
  assert.equal(lados.lejos, null);
  paso('Desde sus ojos, lo que dice quien va al lado sale por ese borde de la pantalla');

  // Desde el manillar se lee a quien espera en la cuneta
  await saltar(2390); // cerca, para que llegue a tiempo aunque el ordenador dibuje despacio
  await p.waitForFunction(() => document.querySelector('#vineta:not([hidden])')?.textContent.startsWith('Luis'));
  await p.waitForTimeout(300);
  await foto('cita');
  const vineta = await p.locator('#vineta').boundingBox();
  assert.ok(vineta.x >= 0 && vineta.y >= 0 && vineta.x + vineta.width <= ANCHO && vineta.y + vineta.height <= ALTO);
  paso('En la cita espera el otro perfil, y desde el manillar se lee lo que dice');

  // Y con el mapa delante de quien habla, la viñeta busca otro hueco
  await p.evaluate(async () => {
    const { compania, vistaDePrueba } = await import('./js/en-ruta.js');
    const { left, top, width, height } = document.getElementById('minimapa').getBoundingClientRect();
    vistaDePrueba().enPantalla = () => ({ x: left + width / 2, y: top + height / 2 });
    compania.vaciar();
  });
  await saltar(2390); // cerca, para que llegue a tiempo aunque el ordenador dibuje despacio
  await p.waitForFunction(() => {
    const [v, mapa] = ['vineta', 'minimapa'].map((id) => document.getElementById(id).getBoundingClientRect());
    return v.width > 50 && (v.left >= mapa.right || v.right <= mapa.left || v.top >= mapa.bottom || v.bottom <= mapa.top);
  });
  await p.evaluate(async () => { delete (await import('./js/en-ruta.js')).vistaDePrueba().enPantalla; });
  paso('El mapa no tapa lo que dicen');

  await saltar(11500);
  await espera('ruta-datos', '^km 11,\\d de 47,5$');
  await p.waitForSelector('#minimapa:not(.subida)');
  assert.equal(await p.isVisible('#mapa-puerto'), false);
  paso('Pasada la cima, vuelve el perfil de la etapa');

  await p.click('#salir-carretera');
  await parar(p);
  assert.deepEqual(errores, []);
  paso('Sin errores');
} finally {
  await navegador.close();
  servidor.close();
}
