// Prueba rodar por una carretera en Chromium, con un rodillo y unos pedales falsos que obedecen órdenes.
// Uso: node pruebas/ruta.mjs [carpeta para capturas]
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { irA, parar, ponerFalsos } from './falsos.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const raiz = new URL('..', import.meta.url).pathname;
const capturas = process.argv[2];
const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
const servidor = createServer(async (peticion, respuesta) => {
  const ruta = new URL(peticion.url, 'http://x').pathname;
  try {
    respuesta.writeHead(200, { 'content-type': tipos[extname(ruta) || '.html'] ?? 'application/octet-stream' }).end(await readFile(join(raiz, ruta === '/' ? 'index.html' : ruta)));
  } catch { respuesta.writeHead(404).end(); }
}).listen(0);
const navegador = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const errores = [];
async function abrir({ falsos = true, ...opciones } = {}) {
  const p = await (await navegador.newContext({ viewport: { width: 1920, height: 950 }, ...opciones })).newPage();
  p.on('pageerror', (e) => errores.push(e.message));
  if (falsos) await p.addInitScript(ponerFalsos);
  await p.addInitScript(() => localStorage.setItem('roadasturias.ftp', '200')); // inventado, para la prueba
  await p.goto(`http://localhost:${servidor.address().port}/`);
  return p;
}
const texto = (p, id, esperado, timeout = 5000) =>
  p.waitForFunction(([i, e]) => new RegExp(e).test(document.getElementById(i).textContent), [id, esperado], { timeout })
    .catch(async () => assert.fail(`#${id}: esperaba /${esperado}/, hay «${await p.textContent(`#${id}`)}»\n${(await p.textContent('#registro')).split('\n').slice(-15).join('\n')}`));
const conectar = async (p) => {
  const antes = await p.evaluate(() => document.body.dataset.pantalla);
  await irA(p, 'conexiones');
  for (const clave of ['pedales', 'rodillo']) { await p.click(`#conectar-${clave}`); await texto(p, `estado-${clave}`, 'Conectado'); }
  if (antes === 'ruta') await irA(p, 'ruta');
};
const elegir = async (p, nombre, desde) => {
  await irA(p, 'ruta');
  await p.click(`#rutas-posibles button:has(strong:text-is("${nombre}"))`);
  await p.waitForSelector('#ruta:not([hidden])');
  if (desde) await p.selectOption('#ruta-desde', await p.evaluate((n) => [...document.querySelectorAll('#ruta-desde option')].find((o) => o.text.startsWith(n)).value, desde));
};
const foto = (p, nombre) => capturas && p.screenshot({ path: join(capturas, `${nombre}.png`) });
const paso = (nombre) => console.log(`✓ ${nombre}`);
const ordenes = (p, codigo) => p.evaluate((c) => falso.ordenes.filter((o) => o.codigo === c), codigo);

const pruebas = [
  async () => {
    const p = await abrir();
    await elegir(p, 'El Angliru', 'Cueña les Cabres');
    await texto(p, 'impedimento', 'conectado el rodillo');
    await conectar(p);
    assert.deepEqual(await p.evaluate(() => falso.ordenes), []);
    await foto(p, 'elegida');
    await p.click('#empezar');
    await p.waitForFunction(() => falso.cuesta === 16, null, { timeout: 40000 });
    await texto(p, 'ruta-pista', 'se queda en el 16 %', 20000);
    await foto(p, 'cuesta');
    const cuestas = await ordenes(p, 17);
    for (let i = 1; i < cuestas.length; i += 1) assert.ok(cuestas[i].cuesta - cuestas[i - 1].cuesta <= 1.1, `salto de ${cuestas[i - 1].cuesta} a ${cuestas[i].cuesta}`);
    assert.deepEqual(await ordenes(p, 5), []);
    paso('En el Angliru el rodillo se endurece poco a poco y se queda en el 16 %');
    await p.click('#pausar');
    await p.waitForFunction(() => falso.cuesta === 0, null, { timeout: 1000 });
    await p.click('#seguir');
    await p.waitForFunction(() => falso.cuesta > 2, null, { timeout: 8000 });
    await p.evaluate(() => { falso.rodillo.gatt.disconnect(); });
    await texto(p, 'aviso', 'Se ha perdido el rodillo.*en pausa');
    assert.equal(await p.isVisible('#parar'), true);
    await parar(p);
    await texto(p, 'aviso', 'Salida guardada');
    const [ficha] = await p.evaluate(async () => (await import('./js/salidas/almacen.js')).listar());
    assert.equal(ficha.ruta, 'El Angliru');
    const { metros, desnivel } = ficha.resumen;
    assert.ok(metros > 5 && desnivel <= metros * 0.24 + 1 && desnivel >= metros * 0.1, `${desnivel} m subidos en ${metros}`);
    assert.match(await p.textContent('#registro'), /Km \d+: cuesta del [\d,]+ % \(en el rodillo, [\d,]+ %\)/);
    assert.equal(await p.evaluate(() => falso.solapes), 0);
    paso('En pausa suelta, un corte pausa, y la salida se guarda con la ruta y el desnivel');
    await p.close();
  },
  async () => {
    const p = await abrir();
    await conectar(p);
    await elegir(p, 'El Fito', 'Subida al Fito');
    await p.click('#elegir');
    await p.click('#entrenos-posibles button');
    await p.click('#empezar');
    await texto(p, 'tiempo', '00:0[5-9]', 12000);
    assert.equal(await p.textContent('#ruta-pista'), '');
    assert.ok((await ordenes(p, 5)).length > 0);
    assert.deepEqual(await ordenes(p, 17), []);
    await foto(p, 'con_entreno');
    await parar(p);
    paso('Con un entreno manda el entreno, y no se mezclan las órdenes');
    await p.click('#quitar-entreno');
    await irA(p, 'indoor');
    assert.equal(await p.isVisible('#ruta'), false);
    assert.equal(await p.isVisible('#elegir-cuestas'), true);
    await irA(p, 'ruta');
    assert.equal(await p.isVisible('#lista-rutas'), true);
    await p.click('#cerrar-rutas');
    await p.waitForSelector('body[data-pantalla=menu]');
    paso('En indoor no queda carretera, y sin elegir una se vuelve al menú');
    await p.close();
  },
  async () => {
    const p = await abrir({ falsos: false, viewport: { width: 390, height: 844 } });
    await irA(p, 'conexiones');
    await p.click('#simular');
    await elegir(p, 'La Madera');
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    await foto(p, 'movil');
    await p.click('#ir-carretera');
    await p.waitForSelector('body.en-ruta', { timeout: 60000 });
    await p.click('#empezar');
    await texto(p, 'distancia', '0,0[1-9]', 30000);
    await foto(p, 'movil_carretera');
    await p.click('#camara-carretera');
    await parar(p);
    await p.click('#salir-carretera');
    assert.equal(await p.isVisible('#ruta'), true);
    paso('La carretera se ve y se rueda, también en el móvil');
    await p.close();
  },
  // Al acabar el entreno, solo o saltando lo que queda, se sigue rodando sin él. La segunda, viendo la carretera, rodando libre y con el cambio virtual
  ...[[false, 6], [true, 3600]].map(([saltando, ultimo]) => async () => {
    const p = await abrir();
    await p.evaluate((segundos) => localStorage.setItem('roadasturias.entrenos', JSON.stringify([{ id: 'corto', version: 1, nombre: 'Corto', carpeta: 'otros', unidad: 'w', bloques: [
      { tipo: 'constante', segundos: 10, valor: 150 }, { tipo: 'constante', segundos, valor: 110 }] }])), ultimo);
    if (saltando) {
      await irA(p, 'conexiones');
      await p.click('label:has([name=cambio][value=virtual])');
      await p.fill('#cambio-plato', '36');
      await p.click('#cambio-guardar');
    }
    const [ruta, desde, cuesta] = saltando ? ['Rodar libre', 'Pola de Lena', 2] : ['El Angliru', 'Cueña les Cabres', 8];
    await elegir(p, ruta, desde);
    await p.waitForSelector('#ruta-desde:enabled');
    await p.click('#elegir');
    await p.click('#entrenos-posibles button:has(strong:text-is("Corto"))');
    await conectar(p);
    if (saltando) {
      await p.click('#ir-carretera');
      await p.waitForSelector('body.en-ruta', { timeout: 60000 });
    }
    await p.click('#empezar');
    await p.waitForFunction(() => falso.pedido === 110, null, { timeout: 60000 });
    assert.deepEqual(await ordenes(p, 17), []);
    const antes = await p.evaluate(() => ['tiempo', 'distancia'].map((id) => document.getElementById(id).textContent));
    if (saltando) {
      await foto(p, 'entreno_ultimo');
      await p.click('#saltar');
    }
    await p.waitForFunction((n) => falso.cuesta > n, cuesta, { timeout: 40000 });
    for (const id of ['entreno', 'ahora', 'paso', 'cuenta-atras', 'entreno-pasos', 'elegir']) assert.equal(await p.isVisible(`#${id}`), false, `#${id} sigue ahí`);
    if (saltando) await foto(p, 'entreno_acabado');
    const cuestas = await ordenes(p, 17);
    for (let i = 1; i < cuestas.length; i += 1) assert.ok(cuestas[i].cuesta - cuestas[i - 1].cuesta <= (saltando ? 3 : 1.1), `salto de ${cuestas[i - 1].cuesta} a ${cuestas[i].cuesta}`);
    assert.ok(cuestas[0].cuesta <= 1.1, `entra de golpe: ${cuestas[0].cuesta}`);
    const ultimos = await p.evaluate(() => falso.ordenes.map((o) => o.codigo));
    assert.equal(ultimos.lastIndexOf(5) < ultimos.indexOf(17), true, 'se mezclan vatios y cuestas');
    assert.deepEqual(ultimos.filter((c) => [0, 1].includes(c)), [0], 'ha soltado y vuelto a coger el mando');
    const luego = await p.evaluate(() => ['tiempo', 'distancia'].map((id) => document.getElementById(id).textContent));
    assert.ok(luego[0] > antes[0] && luego[1] >= antes[1], `la salida no sigue: ${antes} y ${luego}`);
    await p.click('#pausar');
    await p.waitForFunction(() => falso.cuesta === 0, null, { timeout: 2000 });
    await p.click('#seguir');
    await p.waitForFunction(() => falso.cuesta > 1, null, { timeout: 15000 });
    await parar(p);
    await p.waitForFunction(() => falso.ordenes.at(-1).codigo === 1);
    await p.waitForFunction(async () => (await (await import('./js/salidas/almacen.js')).listar()).length === 1);
    const fichas = await p.evaluate(async () => (await import('./js/salidas/almacen.js')).listar());
    assert.deepEqual(fichas.map((f) => [f.entreno, f.ruta]), [['Corto', ruta]]);
    assert.equal(await p.evaluate(() => falso.solapes), 0);
    paso(`${saltando ? 'Saltando el último bloque' : 'Al acabar el entreno'} manda la cuesta, poco a poco, y la salida sigue y guarda el entreno`);
    await p.close();
  }),
];

try {
  await Promise.all(pruebas.filter((_, i) => !process.argv[3] || Number(process.argv[3]) === i).map((prueba) => prueba()));
  assert.deepEqual(errores, []);
} finally {
  await navegador.close();
  servidor.close();
}
