// Prueba los otros ciclistas en Chromium: te adelantan, hablan en su viñeta, te dejan su rueda y se van al salir.
// Uso: node pruebas/compania.mjs [carpeta para capturas]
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
/** Adelanta el reloj de los otros hasta que haya uno de ese papel a menos de esos metros. */
const esperar = (p, papel, metros) => p.evaluate(async ([cual, cerca]) => {
  const { compania } = await import('./js/en-ruta.js');
  const { rodada, ruta } = await import('./js/app.js');
  const datos = { rodado: ruta.sitio(rodada.metros), velocidad: rodada.velocidad, enMarcha: true, recorrido: ruta.elegida.recorrido };
  for (let i = 0; i < 500000; i += 1) {
    const uno = compania.gente.find((u) => u.papel === cual);
    if (uno && Math.abs(uno.delante) < cerca) return uno.quien.nombre;
    // Se va probando por dos kilómetros: en un mismo sitio podría no haber cuneta
    compania.avanzar(0.05, { ...datos, rodado: datos.rodado + ((i * 0.05 * datos.velocidad) % 2000) });
  }
  return null;
}, [papel, metros]);
const callada = (p) => p.waitForSelector('#vineta', { state: 'hidden', timeout: 90000 });

try {
  const p = await abrir();
  await p.click('.persona-posible:has(strong:text-is("Luis"))');
  await irA(p, 'conexiones');
  for (const clave of ['pedales', 'rodillo']) { await p.click(`#conectar-${clave}`); await texto(p, `estado-${clave}`, 'Conectado'); }
  await irA(p, 'ruta');
  await p.click('#rutas-posibles button:has(strong:text-is("El Infanzón"))');
  await p.waitForSelector('#ruta:not([hidden])');
  await p.selectOption('#ruta-desde', { label: 'Subida al Infanzón, km 6,1' });
  await p.click('#ir-carretera');
  await p.waitForSelector('body.en-ruta', { timeout: 60000 });
  await p.click('#empezar');
  await texto(p, 'tiempo', '00:0[5-9]', 40000);
  assert.equal(await p.isVisible('#vineta'), false);
  paso('Se entra en la carretera y al principio se va solo');

  const pro = await esperar(p, 'pro', 4);
  assert.ok(pro);
  await p.waitForFunction((nombre) => document.querySelector('#vineta:not([hidden]) b')?.textContent === nombre, pro, { timeout: 60000 });
  assert.ok((await p.textContent('#vineta p')).length > 5);
  const caja = await p.locator('#vineta').boundingBox();
  assert.ok(caja.x >= 0 && caja.y >= 0 && caja.x + caja.width <= ANCHO && caja.y + caja.height <= ALTO);
  await foto(p, 'pro');
  await callada(p);
  paso('Un profesional adelanta, suelta su frase y se calla');

  assert.ok(await esperar(p, 'grupeta', 4));
  await p.waitForFunction(async () => (await import('./js/app.js')).rodada.rebufo < 0.85, null, { timeout: 60000 });
  await foto(p, 'grupeta');
  paso('A rueda de la grupeta se nota menos aire');

  for (const [papel, metros, que] of [['parado', 30, 'Uno parado en la cuneta te habla al llegar'], ['tandem', 6, 'Los del tándem discuten a tu lado'], ['peloton', 6, 'Pasa el pelotón entero']]) {
    const quien = await esperar(p, papel, metros);
    assert.ok(quien, papel);
    await p.waitForSelector('#vineta:not([hidden])', { timeout: 60000 });
    await foto(p, papel);
    paso(que);
  }

  for (const [papel, que] of [['vecino', 'El vecino se pone al lado y no calla'], ['famoso', 'Se aparece un famoso']]) {
    await callada(p);
    const quien = await esperar(p, papel, 1.5);
    assert.ok(quien, papel);
    await p.waitForFunction((nombre) => document.querySelector('#vineta:not([hidden]) b')?.textContent === nombre, quien, { timeout: 60000 });
    await foto(p, papel);
    paso(que);
  }
  assert.ok(await p.evaluate(() => JSON.parse(localStorage.getItem('roadasturias.gallo')).Luis.veces) >= 1);

  await p.click('#salir-carretera');
  assert.equal(await p.isVisible('#vineta'), false);
  assert.equal(await p.evaluate(async () => (await import('./js/app.js')).rodada.rebufo), 1);
  assert.ok(await p.evaluate(() => JSON.parse(localStorage.getItem('roadasturias.compania')).pro.length) >= 1);
  await parar(p);
  paso('Al salir de la carretera se quedan allí, y el programa recuerda lo que ya dijeron');

  // Con un entreno, lo que pide el tramo llega a la carretera
  await p.click('#elegir');
  await p.click('#entrenos-posibles button');
  await p.click('#ir-carretera');
  await p.waitForSelector('body.en-ruta', { timeout: 60000 });
  await p.click('#empezar');
  await p.waitForFunction(async () => {
    const { esfuerzo } = await import('./js/en-ruta.js');
    return esfuerzo.conEntreno && esfuerzo.objetivo > 0 && esfuerzo.bloque && esfuerzo.zona >= 1;
  }, null, { timeout: 60000 });
  paso('Con un entreno puesto, se sabe qué pide el tramo y en qué zona');
  assert.deepEqual(errores, []);
} finally {
  await navegador.close();
  servidor.close();
}
