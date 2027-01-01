// Prueba la carretera realista en Chromium, dentro del juego: se elige, se rueda, salen otros ciclistas, y se cambia de gráficos sin perder la salida.
// Uso: node pruebas/realista.mjs [carpeta para capturas]
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { irA, parar, ponerFalsos } from './falsos.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const raiz = new URL('..', import.meta.url).pathname;
const capturas = process.argv[2];
const [ANCHO, ALTO] = capturas ? [1366, 768] : [640, 400]; // más pequeña si no hay fotos, que así va más ligera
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
const MONTAR = { timeout: 170000 };

try {
  const p = await (await navegador.newContext({ viewport: { width: ANCHO, height: ALTO } })).newPage();
  p.on('pageerror', (e) => errores.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error') errores.push(m.text().slice(0, 400)); });
  await p.addInitScript(ponerFalsos);
  await p.addInitScript(() => localStorage.setItem('roadasturias.perfiles', JSON.stringify([{ nombre: 'Luis', ftp: 200, manda: 'pedales' }]))); // inventado
  await p.goto(`http://localhost:${servidor.address().port}/`);
  const foto = (nombre) => capturas && p.screenshot({ path: join(capturas, `${nombre}.jpg`), type: 'jpeg', quality: 85 });
  const vista = (que) => p.evaluate(async (c) => { const { vistaDePrueba, compania } = await import('./js/en-ruta.js'); const { rodada, ruta } = await import('./js/app.js'); return new Function('v', 'compania', 'rodada', 'ruta', `return ${c}`)(vistaDePrueba(), compania, rodada, ruta); }, que);
  const registro = async () => (await p.textContent('#registro')).split('\n').slice(-12).join('\n');
  const entrar = async () => {
    await p.click('#ir-carretera');
    await p.waitForSelector('body.en-ruta', MONTAR).catch(async () => assert.fail(`no se entra en la carretera\n${await registro()}`));
  };

  await p.click('.persona-posible:has(strong:text-is("Luis"))');
  await irA(p, 'conexiones');
  for (const clave of ['pedales', 'rodillo']) { await p.click(`#conectar-${clave}`); await p.waitForFunction((c) => document.getElementById(`estado-${c}`).textContent.includes('Conectado'), clave); }
  await irA(p, 'ruta');
  await p.click('#rutas-posibles button:has(strong:text-is("Ribadesella"))');
  await p.waitForSelector('#ruta:not([hidden])');
  assert.equal(await p.isVisible('#ruta-graficos'), false);
  await p.click('#cambiar-ruta');
  await p.click('#lista-rutas button:has(strong:text-is("Arriondas – Cangas de Onís"))');
  await p.waitForSelector('#ruta-graficos:not([hidden])');
  assert.equal(await p.inputValue('#ruta-graficos select'), 'hoy');
  paso('La lista de gráficos solo sale donde los hay, y de fábrica está «como hoy»');

  await p.selectOption('#ruta-graficos select', 'media');
  await entrar();
  assert.equal(await vista('v.realista && v.acabado'), 'media');
  assert.ok(!(await p.textContent('#registro')).includes('ompañía:'), await registro());
  await p.click('#empezar');
  await p.waitForFunction(() => /00:0[3-9]/.test(document.getElementById('tiempo').textContent), null, { timeout: 60000 });
  assert.ok(await vista('rodada.metros') > 1);
  await foto('rodando');
  paso('Se monta la carretera realista y se rueda');

  // Los otros ciclistas: solo quienes se pueden dibujar así
  const papeles = await p.evaluate(async () => {
    const { compania } = await import('./js/en-ruta.js');
    const { rodada, ruta } = await import('./js/app.js');
    const datos = { velocidad: 8, enMarcha: true, recorrido: ruta.elegida.recorrido };
    const vistos = {};
    for (let i = 0; i < 400000; i += 1) {
      compania.avanzar(0.05, { ...datos, rodado: rodada.metros + ((i * 0.4) % 7000) });
      for (const u of compania.gente) vistos[u.papel] = u.quien.lleva.concat(vistos[u.papel] ?? []).filter((x, k, l) => l.indexOf(x) === k);
    }
    return vistos;
  });
  assert.ok(Object.keys(papeles).length >= 3, JSON.stringify(papeles));
  for (const [papel, lleva] of Object.entries(papeles)) {
    assert.ok(['globero', 'pro', 'gallo', 'fuga', 'peloton', 'frente'].includes(papel), papel);
    assert.ok(lleva.every((l) => ['barba', 'bigote', 'mechones', 'bidones'].includes(l)), lleva.join());
  }
  const uno = await p.evaluate(async () => {
    const { compania } = await import('./js/en-ruta.js');
    const { rodada, ruta } = await import('./js/app.js');
    for (let i = 0; i < 400000; i += 1) {
      const u = compania.gente.find((x) => x.papel !== 'frente');
      if (u && u.delante > 2 && u.delante < 9) return u.papel;
      compania.avanzar(0.05, { velocidad: rodada.velocidad, enMarcha: true, recorrido: ruta.elegida.recorrido, rodado: rodada.metros });
    }
    return null;
  });
  assert.ok(uno);
  await p.waitForFunction(async () => (await import('./js/en-ruta.js')).vistaDePrueba().escena.escena.children.filter((o) => o.isGroup && o.visible && o.scale.x < 1.2).length > 0, null, { timeout: 20000 });
  await p.waitForTimeout(1500);
  await foto('acompanado');
  paso(`Salen otros ciclistas (${Object.keys(papeles).join(', ')})`);

  await p.click('#camara-carretera');
  await p.waitForTimeout(800);
  await foto('de-lado');
  await p.evaluate(async () => { (await import('./js/en-ruta.js')).vistaDePrueba().cambiarCamara(3); });
  assert.deepEqual(await vista('[v.escena.ciclista.grupo, ...v.escena.ciclista.sombras].map((o) => o.visible)'), [false, false]);
  await p.waitForTimeout(800);
  await foto('en-tus-ojos');
  await p.evaluate(async () => { (await import('./js/en-ruta.js')).vistaDePrueba().cambiarCamara(0); });
  assert.equal(await vista('v.escena.ciclista.grupo.visible'), true);
  paso('Desde sus ojos solo se ve la carretera');
  // De media a Pro y a baja, sin volver a montar
  for (const acabado of ['pro', 'baja']) {
    await p.click('#salir-carretera');
    await p.selectOption('#ruta-graficos select', acabado);
    await entrar();
    assert.equal(await vista('v.acabado'), acabado);
    await p.waitForTimeout(1000);
    await foto(acabado);
  }
  paso('Se pasa de media a Pro y a baja rodando');

  const metros = await vista('rodada.metros');
  await p.click('#salir-carretera');
  await p.selectOption('#ruta-graficos select', 'hoy');
  await entrar();
  assert.equal(await vista('Boolean(v.realista)'), false);
  assert.ok(await vista('rodada.metros') >= metros);
  await p.waitForTimeout(1000);
  await foto('como-hoy');
  await p.evaluate(async () => { (await import('./js/en-ruta.js')).vistaDePrueba().cambiarCamara(3); });
  assert.equal(await vista('v.ciclista.grupo.visible'), false);
  await p.waitForTimeout(1000);
  await foto('como-hoy-ojos');
  await p.evaluate(async () => { (await import('./js/en-ruta.js')).vistaDePrueba().cambiarCamara(0); });
  assert.equal(await vista('v.ciclista.grupo.visible'), true);
  paso('Se vuelve a «como hoy» sin perder la salida, y desde sus ojos tampoco se le ve');

  await p.click('#salir-carretera');
  await parar(p);
  assert.deepEqual(errores, []);
  paso('Sin errores');
} finally {
  await navegador.close();
  servidor.close();
}
