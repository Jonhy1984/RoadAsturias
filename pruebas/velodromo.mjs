// Prueba el velódromo en Chromium con el simulador. Necesita Playwright.
// Uso: node pruebas/velodromo.mjs [carpeta para capturas]
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { irA } from './falsos.mjs';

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
const direccion = `http://localhost:${servidor.address().port}/`;

const navegador = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const fallos = [];
const abrir = async (opciones = {}) => {
  const pagina = await navegador.newPage({ viewport: { width: 960, height: 540 }, ...opciones });
  pagina.on('pageerror', (e) => fallos.push(e.message));
  await pagina.goto(direccion);
  return pagina;
};
const numero = async (pagina, id) => Number((await pagina.textContent(`#${id}`)).replace(',', '.'));
const foto = (pagina, nombre) => capturas && pagina.screenshot({ path: join(capturas, `${nombre}.png`) });

const pagina = await abrir();
const pide3D = [];
pagina.on('request', (p) => { if (/three|dibujo|modelos/.test(p.url()) && !p.url().endsWith('/minimapa.js')) pide3D.push(p.url()); });
await pagina.reload();
await pagina.waitForTimeout(500);
assert.equal(pide3D.length, 0, 'el 3D no se carga hasta entrar');
assert.equal(await pagina.isVisible('#velocidad'), false);

// Entrar sin nada conectado
await irA(pagina, 'velodromo');
assert.ok(await pagina.isVisible('#sin-vatios'));
assert.equal(await numero(pagina, 'velocidad'), 0);
await foto(pagina, 'sin_vatios');
await pagina.click('#sin-vatios button');
assert.ok(await pagina.isVisible('#conectar-rodillo'));
await pagina.click('#volver');
assert.ok(await pagina.isVisible('#sin-vatios'), 'de Conexiones se vuelve a la pista');
await pagina.click('#salir-velodromo'); // dos pistas pintando a la vez ahogan la máquina

// Con un entreno puesto se ven el objetivo y el botón de parar, sin taparse
const conEntreno = await abrir();
await conEntreno.evaluate(() => localStorage.setItem('roadasturias.ftp', '200')); // inventado, para la prueba
await conEntreno.reload();
await irA(conEntreno, 'conexiones');
await conEntreno.click('#simular');
await irA(conEntreno, 'indoor');
await conEntreno.click('#elegir');
await conEntreno.click('#entrenos-posibles button');
await conEntreno.click('#empezar');
await conEntreno.waitForSelector('#ahora:not([hidden])');
await irA(conEntreno, 'velodromo');
await conEntreno.waitForTimeout(500);
await foto(conEntreno, 'entreno');
assert.equal(await conEntreno.textContent('#cortes'), '0', 'montar la pista con la sesión en marcha no provoca un corte');
for (const id of ['objetivo', 'menos', 'mas', 'pausar', 'parar']) {
  const aLaVista = await conEntreno.evaluate((n) => {
    const e = document.getElementById(n);
    const c = e.getBoundingClientRect();
    const arriba = document.elementFromPoint(c.x + c.width / 2, c.y + c.height / 2);
    return Boolean(arriba) && (e === arriba || e.contains(arriba));
  }, id);
  assert.ok(aLaVista, `con entreno, #${id} se ve en la pista`);
}

// La tira de datos deja ver la pista
const tira = await conEntreno.evaluate(() => document.querySelector('.numeros').getBoundingClientRect().bottom / innerHeight);
assert.ok(tira < 0.15, `la tira ocupa ${tira} del alto`);

// Con un aviso de corte encima y la ventana pequeña, el botón de parar no se sale
await conEntreno.click('text=Provocar un corte');
await conEntreno.waitForSelector('#aviso:not([hidden])');
const [bajoParar, altoVentana] = await conEntreno.evaluate(() => [document.getElementById('parar').getBoundingClientRect().bottom, innerHeight]);
assert.ok(bajoParar <= altoVentana, `el botón de parar acaba en ${bajoParar} y la ventana en ${altoVentana}`);
await foto(conEntreno, 'entreno_corte');
await conEntreno.close();

// Con el simulador, en marcha
await irA(pagina, 'conexiones');
await pagina.click('#simular');
await irA(pagina, 'velodromo');
await pagina.click('#empezar');
await pagina.waitForFunction(() => Number(document.getElementById('velocidad').textContent) > 15, null, { timeout: 60000 });
assert.ok(await pagina.isHidden('#sin-vatios'));
assert.ok(await pagina.isVisible('#parar'), 'el botón de parar siempre a la vista');
assert.ok(await pagina.isVisible('#pausar'));
await pagina.waitForFunction(() => Number(document.getElementById('distancia').textContent.replace(',', '.')) > 0.02, null, { timeout: 60000 });
await foto(pagina, 'rodando');

await pagina.click('#camara');
assert.equal(await pagina.textContent('#camara'), 'Cámara: de lado');
// La vuelta entera de cámaras, pasando por la de primera persona, y sin errores
for (const nombre of ['de frente', 'en tus ojos', 'detrás', 'de lado']) {
  await pagina.click('#camara');
  assert.equal(await pagina.textContent('#camara'), `Cámara: ${nombre}`);
}

// De día y de noche, y se acuerda para la próxima vez
assert.equal(await pagina.textContent('#ambiente'), 'Luz: de día');
await pagina.click('#ambiente');
assert.equal(await pagina.textContent('#ambiente'), 'Luz: de noche');
assert.equal(await pagina.evaluate(() => localStorage.getItem('roadasturias.ambiente')), 'noche');
await pagina.waitForTimeout(500);
await foto(pagina, 'noche');

// Un corte: avisa, pausa y el ciclista se para
await pagina.evaluate(() => document.getElementById('cortar').click());
await pagina.waitForSelector('#aviso:not([hidden])', { timeout: 20000 });
assert.match(await pagina.textContent('#aviso'), /Sesión en pausa/);
await foto(pagina, 'corte');
await pagina.waitForFunction(() => document.getElementById('velocidad').textContent === '0', null, { timeout: 30000 });
const antes = await numero(pagina, 'distancia');
await pagina.waitForFunction(() => !document.getElementById('seguir').disabled, null, { timeout: 30000 });
await pagina.waitForTimeout(1500);
assert.equal(await numero(pagina, 'distancia'), antes, 'en pausa no cuenta metros');
await pagina.click('#seguir');
await pagina.waitForFunction(() => Number(document.getElementById('velocidad').textContent) > 5, null, { timeout: 30000 });

// Fuera del velódromo sigue contando
await pagina.click('#salir-velodromo');
assert.match(await pagina.textContent('#registro'), /Velódromo cerrado: .*calidad \d de 5/);
await pagina.click('#ir-velodromo');
await pagina.waitForTimeout(3000);
assert.ok(await numero(pagina, 'distancia') > antes);
// El cuadro del final sale en una sola columna, sin que le lleguen los estilos de la pista
await pagina.waitForSelector('body.velodromo');
await pagina.click('#parar');
await pagina.waitForSelector('#final[open]');
await foto(pagina, 'final');
assert.deepEqual(await pagina.evaluate(() => {
  const cuadro = document.getElementById('final');
  return [getComputedStyle(document.getElementById('final-ficha')).gridTemplateColumns.split(' ').length, cuadro.scrollWidth <= cuadro.clientWidth];
}), [1, true]);
await pagina.close();

// Sin gráficos 3D, los datos siguen vivos
const sinGl = await abrir();
await sinGl.evaluate(() => { HTMLCanvasElement.prototype.getContext = () => null; });
await irA(sinGl, 'menu');
await sinGl.click('#ir-velodromo');
await sinGl.waitForFunction(() => /No arranca/.test(document.getElementById('ir-velodromo').textContent), null, { timeout: 30000 });
await irA(sinGl, 'conexiones');
await sinGl.click('#simular');
await sinGl.waitForFunction(() => document.getElementById('vatios').textContent !== '--');
assert.ok(await sinGl.isVisible('#conectar-rodillo') || await sinGl.isVisible('#soltar-rodillo'));

assert.deepEqual(fallos, []);
await navegador.close();
servidor.close();
console.log('Velódromo: todo bien');
