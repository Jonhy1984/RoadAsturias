// Prueba la conexión con Intervals en Chromium, con un Intervals y unos aparatos de mentira. No sale a internet.
// Uso: node pruebas/intervals.mjs [carpeta para capturas]
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { irA, ponerFalsos } from './falsos.mjs';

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

// ---------- El Intervals de mentira ----------

const CLAVES = { 'clave-inventada-uno': { id: 'i1', name: 'Uno de Prueba', ftp: 210 }, 'clave-inventada-dos': { id: 'i2', name: 'Dos de Prueba', ftp: 150 } };
const falso = { peticiones: [], subidas: [], sensaciones: [], puestos: [], actividades: { i1: [], i2: [] }, roto: false };
const local = (dias) => { const d = new Date(); d.setDate(d.getDate() + dias); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}T00:00:00`; };
const w = (value) => ({ value });
const CALENDARIO = {
  i1: [
    { id: 11, type: 'Ride', name: 'Esprints de prueba', start_date_local: local(0), description: '- 8s 140w\n\n2x\n- 4s freeride\n\nOBJETIVO: probar.\nCORTE: si te caes.', workout_doc: { ftp: 210, steps: [
      { duration: 8, _power: w(140) }, { reps: 2, steps: [{ duration: 4, freeride: true, text: 'A tope' }, { duration: 5, _power: w(100) }] }, { duration: 60, _power: w(90) }] } },
    { id: 12, type: 'Run', name: 'Correr', start_date_local: local(0), workout_doc: { steps: [{ duration: 60, _power: w(300) }] } },
    { id: 13, type: 'VirtualRide', name: 'Umbral de mañana', start_date_local: local(1), workout_doc: { ftp: 210, steps: [
      { duration: 900, ramp: true, _power: { start: 95, end: 136 } }, { reps: 3, steps: [{ duration: 600, _power: { value: 208, start: 205, end: 211 } }, { duration: 300, _power: w(95) }] }, { duration: 600, _power: w(95) }] } },
    { id: 14, type: 'Ride', name: 'Salida libre', start_date_local: local(2), workout_doc: {} },
  ],
  i2: [],
};
async function intervals(ruta) {
  const peticion = ruta.request();
  const url = new URL(peticion.url());
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'authorization, content-type', 'access-control-allow-methods': 'GET, POST, PUT' };
  if (peticion.method() === 'OPTIONS') return ruta.fulfill({ status: 204, headers: cors });
  falso.peticiones.push(`${peticion.method()} ${url.pathname}`);
  if (falso.roto) return ruta.abort('internetdisconnected');
  const responder = (dato, status = 200) => ruta.fulfill({ status, headers: cors, contentType: 'application/json', body: JSON.stringify(dato) });
  const [usuario, clave] = atob((await peticion.headerValue('authorization')).replace('Basic ', '')).split(':');
  const quien = usuario === 'API_KEY' && CLAVES[clave];
  if (!quien) return responder({ status: 401, error: 'Unauthorized' }, 401);
  if (url.pathname === '/api/v1/athlete/0') return responder({ id: quien.id, name: quien.name, sportSettings: [{ types: ['Run'], ftp: 300 }, { types: ['Ride', 'VirtualRide'], ftp: quien.ftp }] });
  if (url.pathname.startsWith('/api/v1/activity/')) {
    assert.equal(peticion.method(), 'PUT');
    if (falso.sinSensaciones) return responder({}, 500);
    const dato = { id: url.pathname.split('/').at(-1), ...peticion.postDataJSON() };
    falso.sensaciones.push(dato);
    return responder(dato);
  }
  if (url.pathname === '/api/v1/athlete/0/events' && peticion.method() === 'POST') {
    const dato = peticion.postDataJSON();
    falso.puestos.push(dato);
    CALENDARIO[quien.id].push({ id: 50 + falso.puestos.length, ...dato, workout_doc: { ftp: quien.ftp, steps: [{ duration: 1800, _power: w(100) }] } });
    return responder({ id: 50 + falso.puestos.length, ...dato, moving_time: falso.segundos });
  }
  if (url.pathname === '/api/v1/athlete/0/events' && url.searchParams.get('oldest') === url.searchParams.get('newest')) {
    return responder(CALENDARIO[quien.id].filter((e) => e.start_date_local.startsWith(url.searchParams.get('oldest'))));
  }
  if (url.pathname === '/api/v1/athlete/0/events') {
    assert.equal(url.searchParams.get('oldest'), local(0).slice(0, 10));
    assert.equal(url.searchParams.get('newest'), local(6).slice(0, 10));
    assert.equal(url.searchParams.get('resolve'), 'true');
    return responder(CALENDARIO[quien.id]);
  }
  assert.equal(url.pathname, '/api/v1/athlete/0/activities');
  if (peticion.method() === 'GET') return responder(falso.actividades[quien.id]);
  const cuerpo = peticion.postDataBuffer();
  assert.match(peticion.headers()['content-type'], /^multipart\/form-data; boundary=/);
  assert.ok(cuerpo.includes('name="file"; filename="') && cuerpo.includes('.FIT'));
  const id = `i${900 + falso.subidas.length}`;
  const emparejado = CALENDARIO[quien.id].find((e) => String(e.id) === url.searchParams.get('paired_event_id'));
  if (emparejado) emparejado.paired_activity_id = id;
  falso.subidas.push({ de: quien.id, ...Object.fromEntries(url.searchParams) });
  falso.actividades[quien.id].push({ id, name: url.searchParams.get('name'), external_id: url.searchParams.get('external_id'), start_date: new Date().toISOString(), elapsed_time: 1 });
  return responder({ icu_athlete_id: quien.id, id, activities: [{ icu_athlete_id: quien.id, id }] });
}

// ---------- Ayudas ----------

const navegador = await chromium.launch();
const errores = [];
async function contextoNuevo(opciones = {}) {
  const contexto = await navegador.newContext({ viewport: { width: 1920, height: 950 }, locale: 'es-ES', timezoneId: 'Europe/Madrid', ...opciones });
  await contexto.route('https://intervals.icu/**', intervals);
  await contexto.addInitScript(ponerFalsos);
  contexto.on('page', (p) => {
    p.on('pageerror', (e) => errores.push(e.message));
    p.on('console', (m) => m.type() === 'error' && !/favicon|40[14]|500|ERR_INTERNET/.test(m.text()) && errores.push(m.text()));
  });
  return contexto;
}
async function abrir(contexto, ruta = '') {
  const p = await contexto.newPage();
  await p.goto(direccion + ruta);
  return p;
}
const texto = (p, id, esperado, timeout = 8000) =>
  p.waitForFunction(([i, e]) => new RegExp(e).test(document.getElementById(i).textContent), [id, esperado], { timeout })
    .catch(async () => assert.fail(`#${id}: esperaba /${esperado}/, hay «${await p.textContent(`#${id}`)}»`));
const visible = (p, id, timeout = 5000) => p.waitForSelector(`#${id}:not([hidden])`, { timeout });
const foto = (p, nombre, opciones) => capturas && p.screenshot({ path: join(capturas, `${nombre}.png`), ...opciones });
const paso = (nombre) => console.log(`✓ ${nombre}`);
async function elegir(p, nombre) {
  if (!await p.isVisible('#portada')) await p.click('#quien');
  await irA(p, 'indoor', nombre);
}
async function rodar(p, segundos) {
  await p.click('#empezar');
  await texto(p, 'tiempo', `00:0${segundos}`, 15000);
  await p.click('#parar');
  await p.waitForSelector('#final[open]');
}

try {
  const contexto = await contextoNuevo();
  const p = await abrir(contexto);
  await p.evaluate(() => {
    localStorage.setItem('roadasturias.perfiles', JSON.stringify([{ nombre: 'Uno', ftp: 200, manda: 'rodillo' }, { nombre: 'Dos', ftp: 150, manda: 'rodillo' }]));
  });
  await p.reload();
  await elegir(p, 'Uno');
  assert.equal(await p.isVisible('#hoy'), false);
  assert.deepEqual(falso.peticiones, []);
  await visible(p, 'conectar-intervals');
  await foto(p, 'sin-conectar');
  await p.click('#conectar-intervals');
  await visible(p, 'intervals-sin');
  await p.fill('#intervals-clave', 'esto no es');
  await p.click('#intervals-conectar');
  await texto(p, 'intervals-nota', 'no parece una clave');
  await p.fill('#intervals-clave', 'clave-equivocada');
  await p.press('#intervals-clave', 'Enter');
  await texto(p, 'intervals-nota', 'no acepta la clave');
  assert.equal(await p.isVisible('#ficha-persona'), true);
  await p.fill('#intervals-clave', '  clave-inventada-uno ');
  await foto(p, 'clave');
  await p.click('#intervals-conectar');
  await texto(p, 'intervals-quien', 'cuenta de Uno de Prueba');
  await texto(p, 'intervals-ftp', '210 W');
  await foto(p, 'conectado');
  await p.click('#intervals-ftp');
  await p.click('#ficha-guardar');
  await p.waitForFunction(async () => (await import('./js/perfiles/almacen.js')).leerFtp() === 210);
  paso('Se conecta con la clave de cada uno, y una mala se explica');

  await p.click('#quien');
  await p.click('[aria-label="Los datos de Dos"]');
  await p.fill('#intervals-clave', 'clave-inventada-uno');
  await p.click('#ficha-guardar');
  await texto(p, 'intervals-nota', 'ya es la de Uno');
  assert.equal(await p.isVisible('#ficha-persona'), true);
  await p.fill('#intervals-clave', '');
  await p.click('#cerrar-quien');
  await elegir(p, 'Uno');
  paso('La cuenta de uno no se puede poner en el perfil del otro');

  await texto(p, 'hoy-entreno', '^Esprints de prueba · 1 min 26 s$');
  await irA(p, 'menu');
  await foto(p, 'hoy');
  await irA(p, 'indoor');
  await p.click('#elegir');
  assert.deepEqual(await p.locator('#entrenos-intervals strong').allTextContents(), ['Esprints de prueba', 'Umbral de mañana', 'Salida libre']);
  assert.equal(await p.locator('#entrenos-intervals button').nth(2).isDisabled(), true);
  assert.match(await p.locator('#entrenos-intervals button').nth(2).textContent(), /solo el título/);
  await foto(p, 'lista');
  await p.click('#entrenos-intervals button:has-text("Umbral")');
  await texto(p, 'entreno-datos', '1 h 10 min · de Intervals, con los vatios de un FTP de 210 W');
  await foto(p, 'umbral');
  paso('Lo de hoy aparece solo, y en la lista está la semana, sin lo que no es bici');

  await elegir(p, 'Dos');
  assert.equal(await p.isVisible('#entreno'), false);
  await visible(p, 'conectar-intervals');
  await irA(p, 'menu');
  assert.equal(await p.isVisible('#hoy'), false);
  await elegir(p, 'Uno');
  await irA(p, 'menu');
  await visible(p, 'hoy');
  paso('Al cambiar de persona, el entreno y el calendario del otro desaparecen');

  await irA(p, 'conexiones');
  await p.click('#conectar-rodillo');
  await texto(p, 'estado-rodillo', 'Conectado');
  await irA(p, 'menu');
  await p.click('#hoy');
  await p.click('#entreno-explica summary');
  assert.equal(await p.textContent('#entreno-notas'), 'OBJETIVO: probar.\nCORTE: si te caes.');
  await p.click('#entreno-explica summary');
  await p.click('#empezar');
  await p.waitForFunction(() => window.falso.pedido >= 100, null, { timeout: 9000 });
  await texto(p, 'objetivo', 'Libre', 15000);
  await texto(p, 'tramo-nombre', 'Serie 1 de 2');
  await texto(p, 'pista', 'carretera llana.*A tope');
  await foto(p, 'libre');
  await p.waitForFunction(() => window.falso.ordenes.at(-1).cuesta === 0, null, { timeout: 2000 });
  await texto(p, 'tramo-nombre', 'Descanso');
  await p.waitForFunction(() => window.falso.ordenes.at(-1).codigo === 5, null, { timeout: 2000 });
  await texto(p, 'tramo-nombre', 'Serie 2 de 2', 9000);
  await texto(p, 'tramo-nombre', 'Vuelta a la calma', 15000);
  const ordenes = await p.evaluate(() => window.falso.ordenes.filter((o) => [5, 17].includes(o.codigo)));
  assert.equal(ordenes.filter((o) => o.codigo === 17).length, 2);
  for (let i = 1; i < ordenes.length; i += 1) {
    if (ordenes[i - 1].codigo === 17) assert.ok(ordenes[i].vatios <= 60, `tras el tramo libre pide ${ordenes[i].vatios} W de golpe`);
  }
  assert.equal(await p.evaluate(() => window.falso.solapes), 0);
  await p.click('#parar');
  await p.waitForSelector('#final[open]');
  assert.match(await p.textContent('#registro'), /Serie 1 de 2, libre: hechos \d+ W/);
  paso('Se hace el entreno, y en los esprints el rodillo pasa a llano y vuelve a subir poco a poco');

  await foto(p, 'final');
  assert.deepEqual([await p.isChecked('#final-intervals'), await p.isChecked('#final-descargar')], [false, false]);
  await texto(p, 'final-hacer', '^Solo guardarla$');
  await p.click('#final-animo button:has-text("Bien")');
  await p.click('#final-esfuerzo button:text-is("3")');
  await p.click('#final-esfuerzo button:text-is("8")');
  await p.check('#final-intervals');
  await texto(p, 'final-hacer', '^Subir$');
  await p.check('#final-descargar');
  await foto(p, 'final-marcado');
  falso.roto = true;
  const [descarga] = await Promise.all([p.waitForEvent('download'), p.click('#final-hacer:text-is("Subir y descargar")')]);
  assert.match(descarga.suggestedFilename(), /^RoadAsturias_.*\.fit$/);
  await texto(p, 'final-nota', '^Descargado .*No ha subido: No consigo hablar con Intervals.*sigue guardada');
  falso.roto = false;
  p.on('download', () => errores.push('ha descargado dos veces'));
  await p.click('#final-hacer:text-is("Subir")');
  await texto(p, 'final-nota', '^Subida a Intervals\\. Si llevas el FIT a Garmin');
  assert.equal(await p.getAttribute('#final-enlace', 'href'), 'https://intervals.icu/activities/i900');
  assert.equal(await p.isVisible('#final-descartar'), false);
  await foto(p, 'subida');
  await p.click('#final-hacer:text-is("Cerrar")');
  assert.equal(falso.subidas.length, 1);
  assert.deepEqual(falso.sensaciones, [{ id: 'i900', feel: 2, icu_rpe: 8 }]);
  assert.deepEqual([falso.subidas[0].de, falso.subidas[0].name, falso.subidas[0].paired_event_id], ['i1', 'Esprints de prueba', '11']);
  await p.waitForFunction(() => document.getElementById('hoy').hidden);
  await p.click('#cambiar-entreno');
  await p.waitForSelector('#entrenos-intervals button:has-text("Esprints"):has-text("ya hecho")');
  await p.click('#cerrar-lista');
  paso('Al terminar se sube a su cuenta, emparejada con lo que tocaba. Sin internet se explica y se puede repetir');

  // Como si la primera vez hubiera llegado y se hubiera perdido la respuesta
  await p.evaluate(async () => {
    const almacen = await import('./js/salidas/almacen.js');
    const [ficha] = await almacen.listar();
    delete ficha.intervals;
    await almacen.guardar(ficha);
  });
  const s = await abrir(contexto, 'salidas.html');
  await s.click('#lista button:has-text("Subir a Intervals")');
  await texto(s, 'aviso-texto', 'Ya estaba en Intervals');
  await s.waitForSelector('#lista a:has-text("En Intervals")');
  assert.equal(falso.subidas.length, 1);
  paso('Si ya estaba allí, no la sube otra vez');

  await p.bringToFront();
  await p.click('#quitar-entreno');
  const cuantas = () => p.evaluate(async () => (await (await import('./js/salidas/almacen.js')).listar()).length);
  const antes = await cuantas();
  await rodar(p, 2);
  await p.click('#final-animo button:has-text("Bien")');
  await p.click('#final-descartar');
  await foto(p, 'descartar');
  await p.click('#no-descartar');
  assert.equal(await cuantas(), antes + 1);
  await p.click('#final-descartar');
  await p.click('#si-descartar');
  await texto(p, 'aviso', 'Salida descartada');
  assert.equal(await p.isVisible('#final'), false);
  assert.equal(await cuantas(), antes);
  assert.equal(falso.subidas.length, 1);
  paso('Una prueba se puede descartar al terminar, y no queda en ningún sitio');

  falso.actividades.i1.push({ id: 'i500', name: 'Rodillo del Garmin', start_date: new Date().toISOString(), elapsed_time: 3600 });
  await rodar(p, 3);
  assert.equal(await p.isVisible('#final-enlace'), false);
  assert.equal(await p.locator('#final [aria-pressed=true]').count(), 0);
  await p.click('#final-animo button:has-text("Fundido")');
  await p.check('#final-intervals');
  await p.click('#final-hacer');
  await texto(p, 'final-nota', 'ya hay «Rodillo del Garmin».*dos veces');
  assert.equal(falso.subidas.length, 1);
  await foto(p, 'duda');
  falso.sinSensaciones = true;
  await p.click('#final-hacer:text-is("Subirla igualmente")');
  await texto(p, 'final-nota', '^Subida a Intervals\\. Lo que no ha llegado es cómo te has sentido');
  falso.sinSensaciones = false;
  await p.click('#final-hacer');
  assert.equal(falso.subidas[1].name, 'RoadAsturias');
  assert.equal(falso.subidas[1].paired_event_id, undefined);
  paso('Si hay otra a la misma hora pregunta antes, para no contar el entreno dos veces');

  await elegir(p, 'Dos');
  await rodar(p, 3);
  assert.equal(await p.isDisabled('#final-intervals'), true);
  await texto(p, 'final-pega', 'Dos no tiene Intervals conectado');
  await p.click('#final-esfuerzo button:text-is("4")');
  await p.keyboard.press('Escape');
  await p.click('#conectar-intervals');
  await p.fill('#intervals-clave', 'clave-inventada-dos');
  await p.click('#intervals-conectar');
  await texto(p, 'intervals-quien', 'Dos de Prueba');
  await p.click('#cerrar-quien');
  await s.bringToFront();
  await s.reload();
  await s.click('#lista button:has-text("Subir a Intervals")');
  await texto(s, 'aviso-texto', '^Subida a Intervals\\.$');
  assert.deepEqual(falso.sensaciones.at(-1), { id: 'i902', icu_rpe: 4 });
  await p.bringToFront();
  assert.equal(falso.subidas[2].de, 'i2');
  await p.click('#elegir');
  await texto(p, 'intervals-aviso', 'Nada de bici');
  await p.click('#cerrar-lista');
  paso('Lo del otro va a la cuenta del otro');

  const e = await abrir(contexto, 'entrenos.html');
  await e.click('#lista li:has(strong:text-is("Soltar piernas")) button:has-text("A Intervals")');
  await texto(e, 'mandar-a', 'calendario de Dos');
  await foto(e, 'mandar');
  falso.segundos = 1800;
  await e.click('#mandar-hacer');
  await texto(e, 'aviso-texto', '^«Soltar piernas» está en tu Intervals, el [^.]*\\.$');
  assert.deepEqual(Object.keys(falso.puestos[0]).sort(), ['category', 'description', 'indoor', 'name', 'start_date_local', 'type']);
  assert.equal(falso.puestos[0].start_date_local, local(0));
  assert.match(falso.puestos[0].description, /^- Calentamiento \d+m ramp \d+-\d+%\n\n- Rodaje/);
  await p.bringToFront();
  await texto(p, 'hoy-entreno', '^Soltar piernas');
  await e.bringToFront();
  await e.click('#lista li:has(strong:text-is("Soltar piernas")) button:has-text("A Intervals")');
  await e.click('#mandar-hacer');
  await texto(e, 'mandar-nota', 'ya tienes uno con ese nombre');
  assert.equal(falso.puestos.length, 1);
  await e.fill('#mandar-dia', local(1).slice(0, 10));
  falso.segundos = 60;
  await e.click('#mandar-hacer:text-is("Mandar")');
  await texto(e, 'aviso-texto', 'allí dice que dura 1 min y aquí 30 min');
  await e.click('#nuevo');
  await e.fill('#nombre', 'Inventado');
  await e.click('#guardar');
  await e.click('#deshacer:text-is("Mandar a Intervals")');
  falso.roto = true;
  await e.click('#mandar-hacer');
  await texto(e, 'mandar-nota', 'No lo he mandado: No consigo hablar');
  falso.roto = false;
  await foto(e, 'mandar-fallo');
  await e.click('#mandar-volver');
  await foto(e, 'biblioteca');
  await e.close();
  paso('Un entreno de la biblioteca va al calendario de quien rueda, y aparece solo en «Hoy toca»');

  await s.bringToFront();
  await s.reload();
  await s.click('#de-quienes button:has-text("Todas")');
  await s.waitForFunction(() => document.querySelectorAll('#lista a').length === 3);
  await foto(s, 'salidas');
  await s.click('#lista .abrir');
  await visible(s, 'ya-subida');
  assert.match(await s.textContent('#cuentas'), /SensacionesEsfuerzo: 4 de 10/);
  assert.equal(await s.isVisible('#subir'), false);
  await s.click('#personas button:has-text("Uno")');
  await visible(s, 'subir');
  await foto(s, 'detalle');
  await s.click('#personas button:has-text("Dos")');
  await visible(s, 'ya-subida');
  await s.click('#volver');
  const [copia] = await Promise.all([s.waitForEvent('download'), s.click('#copiar')]);
  const dentro = await readFile(await copia.path(), 'utf8');
  assert.doesNotMatch(dentro, /clave-inventada|de Prueba"/);
  assert.match(dentro, /"intervals":\{"id":"i900"/);
  assert.doesNotMatch(await p.textContent('#registro'), /clave-inventada/);
  paso('En Salidas se ve lo que ya está subido, y la clave no sale ni en la copia ni en el informe');

  await p.bringToFront();
  await p.click('#quien');
  await p.click('[aria-label="Los datos de Dos"]');
  await p.fill('#ficha-nombre', 'Segundo');
  await p.click('#ficha-guardar');
  await p.click('[aria-label="Los datos de Segundo"]');
  await texto(p, 'intervals-quien', 'Dos de Prueba');
  await p.click('#intervals-quitar');
  await visible(p, 'intervals-sin');
  await p.click('#cerrar-quien');
  await p.click('[aria-label="Los datos de Uno"]');
  await p.click('#ficha-quitar');
  await p.click('#si-quitar');
  await p.waitForSelector('#dialogo-quien', { state: 'hidden' });
  assert.equal(await p.evaluate(() => localStorage.getItem('intervals-roadasturias')), null);
  paso('Al cambiar el nombre la cuenta va detrás, y al desconectar o quitar el perfil se borra la clave');

  const movil = await contextoNuevo({ viewport: { width: 390, height: 844 } });
  CALENDARIO.i1[0].paired_activity_id = null;
  const m = await abrir(movil);
  await m.evaluate(() => {
    localStorage.setItem('roadasturias.perfiles', JSON.stringify([{ nombre: 'Uno', ftp: 200, manda: 'rodillo' }]));
    localStorage.setItem('intervals-roadasturias', JSON.stringify({ Uno: { clave: 'clave-inventada-uno', atleta: 'i1', nombre: 'Uno de Prueba' } }));
  });
  await m.reload();
  await irA(m, 'menu');
  await visible(m, 'hoy');
  const cabe = () => m.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
  assert.equal(await cabe(), true);
  await irA(m, 'conexiones');
  await m.click('#simular');
  await texto(m, 'vatios', '^\\d{2,3}$');
  await irA(m, 'indoor');
  await rodar(m, 2);
  await texto(m, 'final-pega', 'Es del simulador');
  assert.equal(await m.isDisabled('#final-intervals'), true);
  assert.equal(await cabe(), true);
  assert.equal(await m.evaluate(() => { const d = document.getElementById('final'); return d.scrollWidth <= d.clientWidth; }), true);
  await foto(m, 'movil');
  await m.click('#final-hacer');
  await irA(m, 'menu');
  await m.click('#mis-datos');
  assert.equal(await m.evaluate(() => { const d = document.getElementById('dialogo-quien'); return d.scrollWidth <= d.clientWidth; }), true);
  await foto(m, 'movil-ficha');
  assert.equal(falso.subidas.length, 3);
  paso('Lo del simulador no se sube, y todo cabe en el móvil');

  assert.deepEqual(errores, []);
} finally {
  await navegador.close();
  servidor.close();
}
