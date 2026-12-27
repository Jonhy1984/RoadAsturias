// Prueba rodar libre en Chromium: salir, elegir en las rotondas y pasar de una carretera a otra.
// Uso: node pruebas/libre.mjs [carpeta para capturas]
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { irA, parar, ponerFalsos } from './falsos.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const raiz = new URL('..', import.meta.url).pathname;
const capturas = process.argv[2];
const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp' };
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
  await irA(p, 'conexiones');
  for (const clave of ['pedales', 'rodillo']) { await p.click(`#conectar-${clave}`); await texto(p, `estado-${clave}`, 'Conectado'); }
};
const elegir = async (p, desde) => {
  await irA(p, 'ruta');
  await p.click('#rutas-posibles button:has(strong:text-is("Rodar libre"))');
  await p.waitForSelector('#ruta:not([hidden])');
  if (desde) {
    await p.selectOption('#ruta-desde', { label: desde });
    await p.waitForSelector('#ruta-desde:not([disabled])');
  }
};
/** Pone la salida en ese metro, para no tener que rodarlos todos. */
const saltar = (p, metros) => p.evaluate(async (m) => { (await import('./js/app.js')).rodada.metros = m; }, metros);
const marcada = (p) => p.textContent('#cruce button[aria-pressed=true] strong');
/** Que el minimapa no pise nada de lo que haya en pantalla. */
const sinPisar = async (p) => assert.deepEqual(await p.evaluate(() => {
  const caja = (id) => document.getElementById(id).getBoundingClientRect();
  const mapa = caja('minimapa');
  if (!mapa.width || mapa.bottom > innerHeight || mapa.right > innerWidth) return ['fuera'];
  return ['cruce', 'ruta', 'parar', 'pausar', 'camara-carretera', 'salir-carretera', 'tiempo', 'aviso'].filter((id) => {
    const c = caja(id);
    return c.width && c.left < mapa.right && c.right > mapa.left && c.top < mapa.bottom && c.bottom > mapa.top;
  });
}), []);
/** En el móvil, que ninguna caja pise a otra ni se salga de la pantalla. */
const cadaUnaEnSuSitio = async (p, ademas = []) => assert.deepEqual(await p.evaluate((mas) => {
  const cajas = [...mas, '#ruta', '#minimapa', '#simulado', '#pausar', '#parar', '#camara-carretera', '#sonido', '#salir-carretera', '.numeros']
    .map((cual) => [cual, document.querySelector(cual).getBoundingClientRect()]);
  const fuera = cajas.filter(([, c]) => !c.width || c.left < 0 || c.right > innerWidth || c.top < 0 || c.bottom > innerHeight).map(([cual]) => `${cual} fuera`);
  const pisadas = cajas.flatMap(([una, a], i) => cajas.slice(i + 1)
    .filter(([, b]) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1).map(([otra]) => `${una} pisa ${otra}`));
  return [...fuera, ...pisadas];
}, ademas), []);
const foto = (p, nombre) => capturas && p.screenshot({ path: join(capturas, `${nombre}.png`) });
const paso = (nombre) => console.log(`✓ ${nombre}`);

const pruebas = [
  async () => {
    const p = await abrir();
    await conectar(p);
    await elegir(p, 'La Villa');
    assert.equal(await p.locator('#ruta-desde option').count(), 7);
    assert.equal(await p.isVisible('#cruce'), false);
    await p.click('#empezar');
    await texto(p, 'cruce-titulo', 'La Villa, a 1,0 km|La Villa, a \\d+ m');
    await foto(p, 'cruce');
    const nombres = await p.locator('#cruce button strong').allTextContents();
    assert.ok(nombres.includes('Gijón') && nombres.includes('La Campa') && !nombres.includes('Dar la vuelta'), nombres.join());
    for (let i = 0; i < 8; i += 1) await p.keyboard.press('ArrowLeft');
    assert.equal(await marcada(p), nombres[0]);
    await p.keyboard.press('ArrowRight');
    assert.equal(await marcada(p), nombres[1]);
    await p.click('#cruce button:has(strong:text-is("Gijón"))');
    assert.equal(await marcada(p), 'Gijón');
    paso('A un kilómetro de la rotonda se pregunta, y se elige con las flechas o con el ratón');
    await p.waitForTimeout(1500);
    await saltar(p, 860);
    await texto(p, 'cruce-titulo', 'En La Villa: Gijón');
    assert.equal(await p.locator('#cruce button').count(), 0);
    await saltar(p, 1200);
    await texto(p, 'ruta-hacia', 'hacia El Molinón');
    await p.waitForSelector('#cruce', { state: 'hidden' });
    // Subiendo al Pedroso el rodillo tiene que notar la cuesta, sin saltos
    await saltar(p, 5500);
    await p.waitForFunction(() => falso.cuesta > 2.5, null, { timeout: 15000 });
    const cuestas = (await p.evaluate(() => falso.ordenes)).filter((o) => o.codigo === 17);
    for (let i = 1; i < cuestas.length; i += 1) assert.ok(cuestas[i].cuesta - cuestas[i - 1].cuesta <= 1.1, `salto de ${cuestas[i - 1].cuesta} a ${cuestas[i].cuesta}`);
    await parar(p);
    const [ficha] = await p.evaluate(async () => (await import('./js/salidas/almacen.js')).listar());
    assert.equal(ficha.ruta, 'Rodar libre');
    paso('Se va por la carretera elegida, el rodillo nota sus cuestas y la salida se guarda');
    // Y otra vez desde el principio
    await p.click('#empezar');
    await texto(p, 'cruce-titulo', 'La Villa, a');
    await parar(p);
    await p.selectOption('#ruta-desde', { label: 'Arriondas' });
    await texto(p, 'ruta-hacia', 'hacia Arriondas');
    paso('Al volver a empezar se sale otra vez de la salida, y se puede cambiar de sitio');
    await p.close();
  },
  async () => {
    const p = await abrir({ falsos: false, viewport: { width: 1280, height: 720 } });
    await irA(p, 'conexiones');
    await p.click('#simular');
    await elegir(p);
    await p.click('#elegir');
    await p.click('#entrenos-posibles button:has(strong:text-is("Fondo de 1 hora"))');
    await p.click('#ir-carretera');
    await p.waitForSelector('body.en-ruta', { timeout: 60000 });
    await p.click('#empezar');
    await saltar(p, 1300);
    await p.click('#cruce button:has(strong:text-is("Avilés"))');
    await p.waitForTimeout(1000);
    await foto(p, 'cruce_en_la_carretera');
    await texto(p, 'minimapa', 'El Molinón, a .*Sales hacia Avilés');
    await sinPisar(p);
    assert.match(await p.textContent('#entreno-queda'), /^59:\d\d$/);
    assert.equal(await p.isVisible('#entreno #perfil'), true);
    assert.equal(await p.isVisible('#pildora-tiempo'), true);
    // Los vatios, el objetivo y lo que queda del paso, solo en el centro
    for (const cual of ['#vatios', '#objetivo', '#tramo-queda', '#luego']) assert.equal(await p.isVisible(cual), false, cual);
    const dobles = await p.evaluate(() => ['paso-vatios', 'vatios', 'paso-queda', 'tramo-queda'].map((cual) => document.getElementById(cual).textContent));
    assert.deepEqual([dobles[0], dobles[2]], [dobles[1], dobles[3]]);
    assert.match(await p.innerText('#entreno-pasos li:first-child .ahora'), /^10 min\s+\d+ a \d+ W$/);
    paso('Con un entreno se ven los pasos que vienen y lo que queda y, en el centro, el de ahora');
    for (const [width, height] of [[1920, 950], [1366, 650], [390, 844], [1280, 720]]) {
      await p.setViewportSize({ width, height });
      await p.waitForTimeout(300);
      await sinPisar(p);
      await foto(p, `minimapa_${width}`);
    }
    // Se llega sin haber dado tiempo a montarla: se avisa, y se sigue rodando
    await saltar(p, 2100);
    await texto(p, 'cruce-titulo', 'En El Molinón: Avilés');
    await saltar(p, 2230);
    await p.waitForSelector('#carretera-espera', { timeout: 20000 });
    await p.waitForSelector('#carretera-espera', { state: 'hidden', timeout: 60000 });
    assert.equal(await p.isVisible('body.en-ruta #carretera'), true);
    await foto(p, 'otra_carretera');
    // Lo que tarda en pintarse, para que no quite fluidez
    const tarda = await p.evaluate(async () => {
      const [{ Minimapa }, { ruta }] = await Promise.all([import('./js/dibujo/minimapa.js'), import('./js/app.js')]);
      const mapa = new Minimapa(document.getElementById('minimapa'));
      const antes = performance.now();
      for (let i = 0; i < 100; i += 1) mapa.pintar(40, ruta.elegida, ruta.red, 2300 + i);
      return (performance.now() - antes) / 100;
    });
    console.log(`  El minimapa tarda ${tarda.toFixed(2)} ms en pintarse`);
    assert.ok(tarda < 8, `${tarda} ms`);
    await parar(p);
    await p.click('#salir-carretera');
    paso('Se pasa de una carretera a otra sin salir del paisaje');
    await p.close();
  },
  async () => {
    const p = await abrir({ falsos: false, viewport: { width: 390, height: 844 } });
    await irA(p, 'conexiones');
    await p.click('#simular');
    await elegir(p, 'Langreo');
    await p.click('#empezar');
    await p.waitForSelector('#cruce button');
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    await foto(p, 'cruce_movil');
    // Sin internet se sigue por la que haya
    await p.context().setOffline(true);
    await p.click('#cruce button >> nth=0');
    await p.waitForTimeout(1500);
    await saltar(p, 870);
    await texto(p, 'cruce-titulo', 'En Langreo: ');
    await p.context().setOffline(false);
    paso('Cabe en el móvil, y sin internet no se queda parado');
    await p.close();
  },
  async () => {
    const p = await abrir({ falsos: false, viewport: { width: 412, height: 892 } });
    await irA(p, 'conexiones');
    await p.click('#simular');
    await elegir(p, 'La Villa');
    await p.click('#ir-carretera');
    await p.waitForSelector('body.en-ruta', { timeout: 60000 });
    for (let i = 0; i < 6 && !/ojos/.test(await p.textContent('#camara-carretera')); i += 1) await p.click('#camara-carretera'); // el nombre más largo
    await p.click('#empezar');
    const moviles = [[412, 892], [360, 740], [892, 412], [843, 412], [800, 360]];
    await p.waitForSelector('#cruce button');
    // Lo que tapan los carteles de la mitad de arriba, que es donde se ve la carretera
    const tapado = () => p.evaluate(() => ['#ruta', '#cruce', '.solo-ruta.esquina button'].flatMap((cual) => [...document.querySelectorAll(cual)]).reduce((n, e) => { const c = e.getBoundingClientRect(); return n + c.width * c.height; }, 0) / (innerWidth * innerHeight));
    for (const [width, height] of moviles) {
      await p.setViewportSize({ width, height });
      await p.waitForTimeout(300);
      await cadaUnaEnSuSitio(p, ['#cruce']);
      assert.ok(await tapado() < 0.19, `tapado ${await tapado()} en ${width} × ${height}`);
      for (const nombre of ['Colunga', 'La Campa']) {
        await p.click(`#cruce button:has(strong:text-is("${nombre}"))`);
        assert.equal(await marcada(p), nombre);
      }
      await foto(p, `movil_${width}`);
    }
    // Y sin cruce a la vista, ya en la carretera
    await saltar(p, 3000);
    await p.waitForSelector('#cruce', { state: 'hidden' });
    for (const [width, height] of moviles) {
      await p.setViewportSize({ width, height });
      await p.waitForTimeout(300);
      await cadaUnaEnSuSitio(p);
      await foto(p, `movil_sin_cruce_${width}`);
    }
    await p.click('#pausar');
    await parar(p);
    paso('En el móvil, de pie y tumbado, nada se pisa y todo se puede pulsar');
    await p.close();
  },
  async () => {
    const p = await abrir();
    await conectar(p);
    await elegir(p, 'La Villa');
    await p.click('#empezar');
    await p.click('#cruce button:has(strong:text-is("Gijón"))');
    const apretar = async (ms) => { await p.keyboard.down('ArrowDown'); await p.waitForTimeout(ms); await p.keyboard.up('ArrowDown'); };
    await p.waitForTimeout(1500);
    await saltar(p, 860);
    await texto(p, 'cruce-titulo', 'En La Villa: Gijón');
    await apretar(1500);
    assert.match(await p.textContent('#media-vuelta p'), /rotonda/);
    await saltar(p, 1200);
    await texto(p, 'ruta-hacia', 'hacia El Molinón|Pedroso');
    await apretar(1500);
    assert.match(await p.textContent('#media-vuelta p'), /acabas de salir/);
    await saltar(p, 3000);
    await texto(p, 'ruta-hacia', 'hacia El Molinón|Pedroso');
    await p.waitForTimeout(500);
    await apretar(150);
    await p.waitForTimeout(300);
    assert.equal(await p.isVisible('#media-vuelta p:text("Sigue")'), false);
    await p.waitForTimeout(2500);
    await apretar(1500);
    await texto(p, 'media-vuelta', 'Media vuelta, hacia La Villa');
    await texto(p, 'ruta-hacia', 'hacia La Villa', 15000);
    await parar(p);
    paso('Con la flecha de abajo apretada se da media vuelta; con un toque, o recién salido, no');
    await p.close();
  },
];

try {
  await Promise.all(pruebas.map((prueba) => prueba()));
  assert.deepEqual(errores, []);
} finally {
  await navegador.close();
  servidor.close();
}
