// Prueba en Chromium que se deja instalar como un programa y que el botón de pantalla completa va en todos los sitios.
// Uso: node pruebas/ventana.mjs [carpeta para capturas]
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { irA, parar, ponerFalsos } from './falsos.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const raiz = new URL('..', import.meta.url).pathname;
const capturas = process.argv[2];
const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const perdidos = [];
const servidor = createServer(async (peticion, respuesta) => {
  const ruta = decodeURIComponent(new URL(peticion.url, 'http://x').pathname).replace('/RoadAsturias', ''); // en una carpeta, como en GitHub
  try {
    const cuerpo = await readFile(join(raiz, ruta === '/' ? 'index.html' : ruta));
    respuesta.writeHead(200, { 'content-type': tipos[extname(ruta) || '.html'] ?? 'application/octet-stream' }).end(cuerpo);
  } catch {
    perdidos.push(ruta);
    respuesta.writeHead(404).end();
  }
});
await new Promise((listo) => { servidor.listen(0, listo); });
const navegador = await chromium.launch();
const errores = [];
const paso = (nombre) => console.log(`✓ ${nombre}`);

try {
  const p = await (await navegador.newContext({ viewport: { width: 1366, height: 657 }, locale: 'es-ES' })).newPage();
  p.on('pageerror', (e) => errores.push(e.message));
  await p.addInitScript(ponerFalsos);
  await p.addInitScript(() => localStorage.setItem('roadasturias.perfiles', JSON.stringify([
    { nombre: 'Uno', ftp: 200, manda: 'rodillo', peso: 70 }, { nombre: 'Dos', ftp: 150, manda: 'rodillo' }]))); // inventados
  await p.goto(`http://localhost:${servidor.address().port}/RoadAsturias/`);
  const foto = (nombre) => capturas && p.screenshot({ path: join(capturas, `${nombre}.png`) });

  const cdp = await p.context().newCDPSession(p);
  const { errors, data } = await cdp.send('Page.getAppManifest');
  assert.deepEqual(errors, []);
  const { installabilityErrors } = await cdp.send('Page.getInstallabilityErrors');
  // En una ventana de incógnito, como las de las pruebas, Chrome no deja instalar nada
  assert.deepEqual(installabilityErrors.map((e) => e.errorId).filter((e) => e !== 'in-incognito'), []);
  for (const { src, sizes } of JSON.parse(data).icons) {
    const medida = await p.evaluate(async (s) => { const i = new Image(); i.src = s; await i.decode(); return `${i.width}x${i.height}`; }, src);
    assert.equal(medida, sizes);
  }
  paso('Chrome la da por instalable, y los iconos están y miden lo que dicen');

  const puesta = () => p.evaluate(() => Boolean(document.fullscreenElement));
  /** El botón que se ve, que tiene que ser uno solo, entero y sin tapar. */
  const boton = async (sitio) => {
    const vistos = await p.locator('.completa:visible').all();
    assert.equal(vistos.length, 1, `un botón en ${sitio}`);
    const bien = await vistos[0].evaluate((b) => {
      const c = b.getBoundingClientRect();
      const pisa = [...document.querySelectorAll('button')].some((o) => {
        const d = o.getBoundingClientRect();
        return o !== b && o.checkVisibility() && d.left < c.right && d.right > c.left && d.top < c.bottom && d.bottom > c.top;
      });
      return !pisa && c.left >= 0 && c.top >= 0 && c.right <= innerWidth && c.bottom <= innerHeight
        && b.contains(document.elementFromPoint((c.left + c.right) / 2, (c.top + c.bottom) / 2));
    });
    assert.ok(bien, `el botón se ve entero y sin pisar a otro en ${sitio}`);
    return vistos[0];
  };
  const probar = async (sitio) => {
    for (const quiere of [true, false]) {
      await (await boton(sitio)).click();
      await p.waitForFunction((q) => Boolean(document.fullscreenElement) === q, quiere);
      assert.equal(await (await boton(sitio)).getAttribute('aria-label'), quiere ? 'Salir de pantalla completa' : 'Pantalla completa');
      if (quiere) await foto(`completa-${sitio}`);
    }
    await foto(`ventana-${sitio}`);
  };
  await probar('portada');
  await irA(p, 'menu', 'Uno');
  for (const sitio of ['menu', 'conexiones', 'indoor', 'entrenos', 'salidas']) { await irA(p, sitio); await probar(sitio); }
  paso('Se pone y se quita desde la portada, el menú y cada pantalla');

  await irA(p, 'conexiones');
  await (await boton('conexiones')).click();
  await p.click('#conectar-rodillo');
  await p.waitForFunction(() => /Conectado/.test(document.getElementById('estado-rodillo').textContent));
  await irA(p, 'velodromo');
  assert.equal(await puesta(), true);
  await p.click('#empezar');
  await p.waitForFunction(() => document.getElementById('tiempo').textContent >= '00:01', null, { timeout: 60000 });
  await foto('completa-velodromo');
  await (await boton('velodromo')).click();
  await p.waitForFunction(() => !document.fullscreenElement);
  assert.equal(await p.evaluate(() => falso.rodillo.gatt.connected), true);
  assert.equal(await p.isVisible('#pausar'), true, 'sigue rodando, sin pausa');
  await foto('ventana-velodromo');
  await parar(p);
  paso('Aguanta al cambiar de sitio, y quitarla rodando no corta ni pausa');

  await irA(p, 'menu');
  await p.click('#ir-ruta');
  await p.click('#rutas-posibles button');
  await p.click('#ir-carretera');
  await p.waitForSelector('body.en-ruta', { timeout: 60000 });
  await p.waitForSelector('#carretera-espera', { state: 'hidden', timeout: 60000 });
  await probar('ruta');
  paso('También en la carretera');
  assert.deepEqual(errores, []);
  assert.deepEqual(perdidos, []);
} finally {
  await navegador.close();
  servidor.close();
}
