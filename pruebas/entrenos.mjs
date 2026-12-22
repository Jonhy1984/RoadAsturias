// Prueba la página de entrenos en Chromium. Necesita Playwright.
// Uso: node pruebas/entrenos.mjs [carpeta para capturas]
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
const raiz = new URL('..', import.meta.url).pathname;
const capturas = process.argv[2];
const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
const servidor = createServer(async (peticion, respuesta) => {
  const ruta = new URL(peticion.url, 'http://x').pathname;
  try {
    const cuerpo = await readFile(join(raiz, ruta === '/' ? 'index.html' : ruta));
    respuesta.writeHead(200, { 'content-type': tipos[extname(ruta) || '.html'] ?? 'text/plain' }).end(cuerpo);
  } catch { respuesta.writeHead(404).end(); }
}).listen(0);
const direccion = `http://localhost:${servidor.address().port}/`;

const navegador = await chromium.launch();
const errores = [];
async function abrir(opciones = {}) {
  const contexto = await navegador.newContext({ viewport: { width: 1920, height: 950 }, ...opciones });
  contexto.on('page', (p) => {
    p.on('pageerror', (e) => errores.push(e.message));
    p.on('console', (m) => m.type() === 'error' && !/favicon|404/.test(m.text()) && errores.push(m.text()));
  });
  const p = await contexto.newPage();
  await p.goto(`${direccion}entrenos.html`);
  await p.waitForFunction(() => document.querySelectorAll('#lista li').length >= 7);
  return p;
}
const foto = (p, nombre, opciones) => capturas && p.screenshot({ path: join(capturas, `${nombre}.png`), ...opciones });
const paso = (nombre) => console.log(`✓ ${nombre}`);
const guardados = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('roadasturias.entrenos') ?? '[]'));
const fila = (p, n) => p.locator('#bloques > li').nth(n);
const zonas = (p) => p.locator('#grafico .tramo').evaluateAll((t) => t.map((n) => n.classList[1]));
const aviso = (p) => p.textContent('#aviso-texto');

try {
  let p = await abrir();
  assert.equal(await p.locator('#lista li').count(), 7);
  assert.equal(await p.locator('#lista .pie').count(), 0);
  await foto(p, 'biblioteca');
  await p.click('#carpetas button:has-text("Umbral")');
  assert.equal(await p.locator('#lista li').count(), 1);
  await p.click('#carpetas button:has-text("Otros")');
  assert.equal(await p.isVisible('#vacia'), true);
  paso('La biblioteca enseña los de serie por carpetas');

  await p.click('#carpetas button:has-text("Umbral")');
  await p.click('#nuevo');
  assert.equal(await p.inputValue('#carpeta'), 'umbral');
  assert.equal(await p.textContent('#total'), '49 min');
  await p.setViewportSize({ width: 1366, height: 650 });
  for (const boton of await p.locator('#tipos button').all()) {
    const { y, height } = await boton.boundingBox();
    assert.equal(y + height <= 650, true, 'Los botones de añadir se ven sin bajar, también en un portátil');
  }
  await p.setViewportSize({ width: 1920, height: 950 });
  const antes = await p.innerHTML('#grafico svg');
  await fila(p, 1).getByLabel('Número de series').fill('5');
  await fila(p, 1).getByLabel('Potencia de la serie').fill('105');
  assert.equal(await p.textContent('#total'), '57 min');
  assert.notEqual(await p.innerHTML('#grafico svg'), antes);
  assert.equal(await p.locator('#grafico .tramo').count(), 13);
  assert.deepEqual(await zonas(p), ['z1', 'z2', 'z5', 'z1', 'z5', 'z1', 'z5', 'z1', 'z5', 'z1', 'z5', 'z2', 'z1']);
  const franja = () => fila(p, 1).evaluate((f) => f.style.getPropertyValue('--franja'));
  assert.match(await franja(), /--z5.*--z5/);
  await fila(p, 1).getByLabel('Potencia de la serie').fill('160');
  assert.match(await franja(), /--z7.*--z7/);
  await fila(p, 1).getByLabel('Potencia de la serie').fill('105');
  assert.equal(await fila(p, 1).locator('.equivale').first().textContent(), '');
  paso('El gráfico y el total cambian al escribir');

  await p.click('.manda span:has-text("Vatios")');
  assert.match(await aviso(p), /necesito tu FTP/);
  assert.equal(await p.isChecked('[name=unidad][value=ftp]'), true);
  await p.fill('#ftp', '200');
  assert.equal(await fila(p, 1).locator('.equivale').first().textContent(), '= 210 W');
  await p.click('.manda span:has-text("Vatios")');
  assert.equal(await fila(p, 1).getByLabel('Potencia de la serie').inputValue(), '210');
  assert.equal(await fila(p, 1).locator('.equivale').first().textContent(), '= 105 %');
  assert.equal(await p.isVisible('#sin-colores'), false);
  await p.fill('#ftp', '');
  assert.deepEqual([...new Set(await zonas(p))], ['sin-zona']);
  assert.equal(await p.isVisible('#sin-colores'), true);
  await p.fill('#ftp', '140');
  assert.equal((await zonas(p)).includes('z6'), true);
  await p.fill('#ftp', '200');
  await p.click('.manda span:has-text("% de FTP")');
  assert.equal(await fila(p, 1).getByLabel('Potencia de la serie').inputValue(), '105');
  paso('De % a vatios y vuelta, solo con FTP, y los colores van con él');

  const potencia = fila(p, 1).getByLabel('Potencia de la serie');
  await potencia.fill('');
  assert.equal(await potencia.getAttribute('aria-invalid'), 'true');
  await potencia.blur();
  assert.equal(await potencia.inputValue(), '105');
  await potencia.fill('999');
  await potencia.blur();
  assert.equal(await potencia.inputValue(), '300');
  await potencia.fill('105');
  const minutos = fila(p, 1).getByLabel('Duración de cada serie, minutos');
  await minutos.fill('0');
  await minutos.press('Tab');
  await fila(p, 1).getByLabel('Duración de cada serie, segundos').fill('90');
  await p.focus('#nombre');
  assert.equal(await minutos.inputValue(), '1');
  assert.equal(await fila(p, 1).getByLabel('Duración de cada serie, segundos').inputValue(), '30');
  await minutos.fill('5');
  await fila(p, 1).getByLabel('Duración de cada serie, segundos').fill('0');
  await p.focus('#nombre');
  paso('Los números imposibles no cuelan');

  const orden = () => p.locator('#bloques h3').allTextContents();
  await p.click('#tipos button:has-text("Rodaje tortura")');
  assert.equal(await fila(p, 2).getByLabel('Duración, minutos').inputValue(), '45');
  assert.deepEqual(await orden(), ['Calentamiento', 'Series', 'Rodaje tortura', 'Vuelta a la calma']);
  await fila(p, 1).getByRole('button', { name: 'Duplicar' }).click();
  await fila(p, 2).getByRole('button', { name: 'Bajar' }).click();
  assert.deepEqual(await orden(), ['Calentamiento', 'Series', 'Rodaje tortura', 'Series', 'Vuelta a la calma']);
  await fila(p, 0).getByRole('button', { name: 'Quitar' }).click();
  assert.equal(await p.locator('#bloques > li').count(), 4);
  await p.click('#deshacer');
  assert.deepEqual(await orden(), ['Calentamiento', 'Series', 'Rodaje tortura', 'Series', 'Vuelta a la calma']);
  await fila(p, 3).getByLabel('Número de series').fill('1');
  assert.equal(await fila(p, 3).getByText('de descanso a').isVisible(), false);
  await fila(p, 3).getByLabel('Número de series').fill('5');
  paso('Añadir, duplicar, mover, quitar y deshacer');

  await p.click('#guardar');
  assert.match(await aviso(p), /Ponle un nombre/);
  await p.fill('#nombre', 'Umbral <b>doble</b>');
  await p.locator('#grafico .tramo.z5').nth(3).hover();
  assert.match(await p.textContent('.nota'), /105 % \(210 W\)Serie \d de 5, 5 min/);
  await foto(p, 'editor');
  await p.click('#guardar');
  assert.match(await aviso(p), /Guardado .* en Umbral/);
  assert.equal(await p.locator('#lista li').count(), 2);
  assert.equal(await p.locator('#lista b').count(), 0);
  assert.equal((await guardados(p)).length, 1);
  await p.reload();
  await p.click('.abrir:has-text("doble")');
  assert.equal(await p.locator('#bloques > li').count(), 5);
  assert.equal(await p.inputValue('#ftp'), '200');
  paso('Se guarda y sigue ahí al recargar');

  await p.click('#volver');
  assert.equal(await p.isVisible('#biblioteca'), true);
  await p.click('.abrir:has-text("doble")');
  await p.fill('#nombre', 'Otro nombre');
  await p.click('#volver');
  assert.equal(await p.isVisible('#sin-guardar'), true);
  await p.click('#quedarse');
  assert.equal(await p.inputValue('#nombre'), 'Otro nombre');
  await p.click('#volver');
  await p.click('#descartar');
  assert.match((await guardados(p))[0].nombre, /doble/);
  paso('Salir con cambios avisa');

  await p.click('.abrir:has-text("VO2 5×3")');
  assert.match(await p.textContent('#origen'), /de serie/);
  await p.click('#guardar');
  assert.equal(await p.locator('.abrir:has-text("VO2 5×3")').count(), 2);
  paso('Guardar uno de serie crea una copia');

  const [descarga] = await Promise.all([p.waitForEvent('download'), p.click('[aria-label^="Exportar Umbral"]')]);
  assert.equal(descarga.suggestedFilename(), 'umbral-bdobleb.json');
  const archivo = await descarga.path();
  assert.doesNotMatch(await readFile(archivo, 'utf8'), /"id"|"ftp": 200/);
  await p.click('[aria-label^="Borrar Umbral"]');
  assert.equal((await guardados(p)).length, 1);
  await p.click('#deshacer');
  assert.equal((await guardados(p)).length, 2);
  await p.setInputFiles('#archivo', [archivo, join(raiz, 'package.json'), join(raiz, 'README.md')]);
  await p.waitForFunction(() => /Traído/.test(document.getElementById('aviso-texto').textContent));
  assert.match(await aviso(p), /Traído: Umbral.*package\.json: No es un entreno.*README\.md: No es un entreno/);
  assert.equal((await guardados(p)).length, 3);
  paso('Exportar, traer, borrar y deshacer');

  await p.evaluate(() => localStorage.setItem('roadasturias.entrenos', JSON.stringify([{ version: 1, id: 'a', nombre: 'De la 0.7',
    carpeta: 'fondo', unidad: 'ftp', bloques: [{ tipo: 'descanso', segundos: 2700, valor: 70 }] }])));
  await p.reload();
  await p.click('.abrir:has-text("De la 0.7")');
  assert.deepEqual([await orden(), await p.textContent('#total')], [['Rodaje tortura'], '45 min']);
  await p.click('#volver');
  paso('Un entreno guardado con la 0.7 se abre con el nombre nuevo');

  await p.evaluate(() => localStorage.setItem('roadasturias.entrenos', '[{"version":99,"bloques":[]}]'));
  await p.reload();
  assert.match(await aviso(p), /No entiendo los entrenos guardados/);
  await p.click('.abrir >> nth=0');
  await p.click('#guardar');
  assert.match(await aviso(p), /No los toco/);
  assert.equal(await p.evaluate(() => localStorage.getItem('roadasturias.entrenos')), '[{"version":99,"bloques":[]}]');
  paso('Si lo guardado no se entiende, avisa y no lo pisa');

  await p.context().close();
  p = await abrir();
  await p.goto(direccion);
  const [otra] = await Promise.all([p.waitForEvent('popup'), p.click('header a')]);
  await otra.waitForSelector('#lista li');
  await Promise.all([otra.waitForEvent('close'), otra.evaluate(() => { setTimeout(() => document.getElementById('rodar').click()); })]);
  assert.equal(await p.isVisible('#conectar-rodillo'), true);
  await foto(p, 'principal');
  paso('Se abre aparte de la pantalla de rodar y vuelve a ella');
  await p.context().close();

  p = await abrir({ viewport: { width: 390, height: 844 } });
  const cabe = () => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
  assert.equal(await cabe(), true);
  await foto(p, 'movil-biblioteca');
  await p.fill('#ftp', '200');
  await p.click('.abrir:has-text("Umbral")');
  assert.equal(await cabe(), true);
  await foto(p, 'movil-editor', { fullPage: true });
  paso('Cabe en el móvil');
  assert.deepEqual(errores, []);
} finally {
  await navegador.close();
  servidor.close();
}
