// Prueba Drive en Chromium: dos ordenadores, dos cuentas y un Google de mentira. Necesita Playwright.
// Uso: node pruebas/nube.mjs [carpeta para capturas]
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { irA, parar } from './falsos.mjs';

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

// ---------- Google de mentira ----------
const google = { cuentas: { uno: new Map(), dos: new Map() }, n: 0, caducado: false, romperEn: null, escrituras: 0 };
const deMentira = `window.google = { accounts: { oauth2: { initTokenClient: (o) => ({ requestAccessToken() {
  window.pedido = o;
  if (window.cierra) { setTimeout(() => o.error_callback({ type: 'popup_closed' }), 20); return; }
  setTimeout(() => o.callback({ access_token: window.cuentaGoogle, expires_in: 3599, scope: o.scope }), 20);
} }) } } };`;
async function contestar(ruta) {
  const peticion = ruta.request();
  const url = new URL(peticion.url());
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
  const dar = (dato, status = 200) => ruta.fulfill({ status, headers: cors, contentType: 'application/json', body: status === 204 ? '' : JSON.stringify(dato) });
  if (peticion.method() === 'OPTIONS') return dar({});
  const quien = peticion.headers().authorization?.replace('Bearer ', '');
  const archivos = google.cuentas[quien];
  if (google.caducado || !archivos) return dar({ error: { errors: [{ reason: 'authError' }] } }, 401);
  if (url.pathname === '/drive/v3/about') return dar({ user: { permissionId: `p-${quien}`, emailAddress: `${quien}@example.com` } });
  const ficha = ({ id, name, appProperties }) => ({ id, name, appProperties });
  if (url.pathname === '/drive/v3/files') {
    assert.equal(url.searchParams.get('spaces'), 'appDataFolder');
    // De dos en dos, para probar las páginas
    const desde = Number(url.searchParams.get('pageToken') ?? 0);
    const todos = [...archivos.values()];
    return dar({ files: todos.slice(desde, desde + 2).map(ficha), ...(desde + 2 < todos.length && { nextPageToken: String(desde + 2) }) });
  }
  const id = url.pathname.split('/').at(-1);
  if (url.pathname.startsWith('/upload/')) {
    google.escrituras += 1;
    if (google.romperEn === google.escrituras) return ruta.abort();
    const raya = /boundary=(.+)$/.exec(peticion.headers()['content-type'])[1];
    const [meta, dato] = peticion.postData().split(`--${raya}`).slice(1, 3).map((p) => JSON.parse(p.split('\r\n\r\n')[1]));
    const viejo = archivos.get(id);
    assert.equal(peticion.method(), viejo ? 'PATCH' : 'POST');
    if (!viejo) assert.deepEqual(meta.parents, ['appDataFolder']);
    const nuevo = { ...viejo, ...meta, id: viejo?.id ?? `f${google.n += 1}`, dato };
    archivos.set(nuevo.id, nuevo);
    return dar(ficha(nuevo));
  }
  if (!archivos.has(id)) return dar({ error: { errors: [{ reason: 'notFound' }] } }, 404);
  if (peticion.method() === 'DELETE') { archivos.delete(id); return dar(null, 204); }
  return dar(archivos.get(id).dato);
}
const enDrive = (cuenta) => Object.fromEntries([...google.cuentas[cuenta].values()].map((a) => [a.name, a.dato]));

const navegador = await chromium.launch();
const errores = [];
async function ordenador({ cuenta = 'uno', cliente = 'prueba' } = {}) {
  const contexto = await navegador.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: capturas ? 2 : 1, locale: 'es-ES' });
  await contexto.route('**/js/nube/ajustes.js', (r) => r.fulfill({ contentType: 'text/javascript', body: `export const CLIENTE = '${cliente}';` }));
  await contexto.route('https://accounts.google.com/gsi/client', (r) => r.fulfill({ contentType: 'text/javascript', body: deMentira }));
  await contexto.route('https://www.googleapis.com/**', contestar);
  await contexto.addInitScript((c) => { window.cuentaGoogle = c; }, cuenta);
  contexto.on('page', (p) => {
    p.on('pageerror', (e) => errores.push(e.message));
    p.on('console', (m) => m.type() === 'error' && !/favicon|404|401|ERR_FAILED/.test(m.text()) && errores.push(m.text()));
  });
  const p = await contexto.newPage();
  await p.goto(direccion);
  return p;
}
const texto = (p, id, esperado, timeout = 8000) =>
  p.waitForFunction(([i, e]) => new RegExp(e).test(document.getElementById(i).textContent), [id, esperado], { timeout })
    .catch(async () => assert.fail(`#${id}: esperaba /${esperado}/, hay «${await p.textContent(`#${id}`)}»`));
const foto = (p, nombre) => capturas && p.screenshot({ path: join(capturas, `${nombre}.png`) });
const paso = (nombre) => console.log(`✓ ${nombre}`);
const boton = (p, t) => p.click(`#nube-opciones button:has-text("${t}")`);
const entreno = (id, valor = 70) => ({ version: 1, id, nombre: `Entreno ${id}`, carpeta: 'otros', unidad: 'ftp', bloques: [{ tipo: 'constante', segundos: 600, valor }] });
const poner = (p, { perfiles, entrenos }) => p.evaluate(([a, b]) => {
  if (a) localStorage.setItem('roadasturias.perfiles', JSON.stringify(a));
  if (b) localStorage.setItem('roadasturias.entrenos', JSON.stringify(b));
}, [perfiles, entrenos]);
const rodadas = (p, lista) => p.evaluate(async (l) => {
  const { traer } = await import('./js/salidas/almacen.js');
  const { leerSalida } = await import('./js/salidas/modelo.js');
  await traer(l.map(({ id, persona = null, simulada = false }, i) => leerSalida({ ficha: { version: 1, id, persona, simulada, inicio: Date.UTC(2026, 11, 1 + i, 17), duracion: 60000 },
    trozos: [{ tramo: 0, fuente: 'pedales', puntos: Array.from({ length: 60 }, (_, s) => [s, 150 + s, 85, 120, s * 9, 9]) }] })));
}, lista);
const estado = (p) => p.evaluate(async () => {
  const almacen = await import('./js/salidas/almacen.js');
  const { perfiles } = await import('./js/perfiles/almacen.js');
  const { propios } = await import('./js/entrenos/almacen.js');
  const fichas = await almacen.listar();
  return {
    perfiles: perfiles(), entrenos: Object.fromEntries(propios().map((e) => [e.id, e.bloques[0].valor])),
    salidas: Object.fromEntries(fichas.map((f) => [f.id, f.persona])), sensaciones: Object.fromEntries(fichas.filter((f) => f.sensacion).map((f) => [f.id, f.sensacion.animo])),
  };
});
async function alDia(p, { esperado = 'Todo al día', quien } = {}) {
  await irA(p, 'menu', quien);
  await p.click('#nube');
  await boton(p, 'Entrar con Google');
  await texto(p, 'nube-nota', esperado);
}
const cerrar = (p) => p.click('#nube-opciones button:last-child');

try {
  const sin = await ordenador({ cliente: '' });
  await poner(sin, { perfiles: [{ nombre: 'Uno', ftp: 200, manda: 'pedales' }] });
  await sin.reload();
  assert.equal(await sin.isVisible('#otra-persona'), true);
  assert.equal(await sin.isVisible('#traer-de-drive'), false);
  await irA(sin, 'menu', 'Uno');
  assert.equal(await sin.isVisible('#nube'), false);
  await sin.context().close();
  paso('Sin el alta de Google, no se enseña nada');

  // El gimnasio: dos personas, salidas de cada una, una del simulador y una sin nombre
  const gym = await ordenador();
  await poner(gym, {
    perfiles: [{ nombre: 'Uno', ftp: 240, manda: 'pedales', peso: 72, estatura: 176, muneco: 1 }, { nombre: 'Dos', ftp: 180, manda: 'rodillo' }],
    entrenos: [entreno('a'), entreno('b')],
  });
  await gym.evaluate(() => localStorage.setItem('intervals-roadasturias', JSON.stringify({ Uno: { clave: 'SECRETO123', atleta: 'i1', nombre: 'x' } })));
  await rodadas(gym, [{ id: 'g1', persona: 'Uno' }, { id: 'g2', persona: 'Uno' }, { id: 'g3', persona: 'Dos' }, { id: 'g4', persona: 'Uno', simulada: true }, { id: 'g5' }]);
  await gym.reload();
  await irA(gym, 'menu', 'Uno');
  await texto(gym, 'nube-texto', 'Guardar en Drive');
  await gym.waitForTimeout(capturas ? 500 : 0);
  await foto(gym, 'boton');
  await gym.click('#nube');
  await foto(gym, 'entrar');
  await cerrar(gym);
  await alDia(gym, { esperado: 'Todo al día.*2 salidas subidas.*1 salida sin nombre se queda' });
  await foto(gym, 'subido');
  await cerrar(gym);
  await texto(gym, 'nube-texto', 'al día ✓');
  assert.deepEqual(Object.keys(enDrive('uno')).sort(), ['perfil.json', 'salida-g1.json', 'salida-g2.json']);
  assert.equal(JSON.stringify(enDrive('uno')).includes('SECRETO'), false);
  assert.equal(JSON.stringify(enDrive('uno')).includes('"Dos"'), false);
  paso('Sube el perfil, los entrenos y solo sus salidas. Ni la clave de Intervals ni nada de la otra persona');

  let antes = google.escrituras;
  await alDia(gym);
  await cerrar(gym);
  assert.equal(google.escrituras, antes);
  paso('Sin cambios no escribe nada');

  // Un ordenador recién estrenado
  const nuevo = await ordenador();
  await nuevo.waitForSelector('#traer-de-drive', { state: 'visible', timeout: 3000 });
  await foto(nuevo, 'traer');
  await nuevo.click('#traer-de-drive');
  await boton(nuevo, 'Entrar con Google');
  await texto(nuevo, 'nube-nota', 'Hola, Uno.*2 salidas traídas');
  await cerrar(nuevo);
  await texto(nuevo, 'quien-nombre', '^Uno$');
  assert.equal(await nuevo.evaluate(() => document.body.dataset.pantalla), 'menu');
  await nuevo.click('#mis-datos');
  assert.deepEqual(await nuevo.evaluate(() => ['ftp', 'peso', 'estatura'].map((d) => document.getElementById(`ficha-${d}`).value)), ['240', '72', '176']);
  await nuevo.click('#cerrar-quien');
  assert.deepEqual(await estado(nuevo), {
    perfiles: [{ nombre: 'Uno', ftp: 240, manda: 'pedales', peso: 72, estatura: 176, muneco: 1 }], entrenos: { a: 70, b: 70 }, salidas: { g1: 'Uno', g2: 'Uno' }, sensaciones: {},
  });
  assert.deepEqual(await nuevo.evaluate(async () => (await import('./js/salidas/almacen.js')).leer('g1')), await gym.evaluate(async () => (await import('./js/salidas/almacen.js')).leer('g1')));
  paso('En un ordenador vacío trae todo, y la salida es idéntica');

  // El portátil: ya tenía su propio perfil, con otro nombre y otro FTP, y sus cosas
  const portatil = await ordenador();
  await poner(portatil, { perfiles: [{ nombre: 'Unito', ftp: 230, manda: 'pedales' }], entrenos: [entreno('p')] });
  await rodadas(portatil, [{ id: 'p1', persona: 'Unito' }]);
  await portatil.reload();
  await alDia(portatil, { esperado: 'está el perfil de Uno, y aquí tienes puesto el de Unito' });
  await foto(portatil, 'misma');
  await boton(portatil, 'Sí, júntalos');
  await texto(portatil, 'nube-nota', '¿Cuál vale\\?');
  assert.match(await portatil.textContent('#nube-opciones'), /este ordenador. FTP: 230 W.*Drive. FTP: 240 W/);
  await foto(portatil, 'dudas');
  await boton(portatil, 'Dejarlo como está');
  await texto(portatil, 'nube-nota', 'no he tocado nada');
  assert.deepEqual((await estado(portatil)).perfiles, [{ nombre: 'Unito', ftp: 230, manda: 'pedales' }]);
  await boton(portatil, 'Probar otra vez');
  await boton(portatil, 'Sí, júntalos');
  await boton(portatil, 'Lo de Drive');
  await texto(portatil, 'nube-nota', 'Todo al día.*1 salida subida.*2 salidas traídas');
  await cerrar(portatil);
  assert.deepEqual(await estado(portatil), {
    perfiles: [{ nombre: 'Uno', ftp: 240, manda: 'pedales', peso: 72, estatura: 176, muneco: 1 }], entrenos: { a: 70, b: 70, p: 70 }, salidas: { g1: 'Uno', g2: 'Uno', p1: 'Uno' }, sensaciones: {},
  });
  assert.equal(enDrive('uno')['salida-p1.json'].ficha.persona, 'Uno');
  paso('Junta dos ordenadores que ya tenían cosas, preguntando lo que no coincide');

  // Cambios en los dos: sensaciones, FTP, un entreno borrado y otro cambiado, y una salida borrada
  await portatil.evaluate(async () => {
    const almacen = await import('./js/salidas/almacen.js');
    const { apuntarBorrada } = await import('./js/nube/enlaces.js');
    const { cambiarPerfil } = await import('./js/perfiles/almacen.js');
    const entrenos = await import('./js/entrenos/almacen.js');
    await almacen.apuntarSensacion('g1', { animo: 2 });
    await almacen.borrar('g2'); apuntarBorrada('g2');
    cambiarPerfil('Uno', { ftp: 250 });
    entrenos.borrar('a');
  });
  await gym.evaluate(async () => {
    const { cambiarPerfil } = await import('./js/perfiles/almacen.js');
    const entrenos = await import('./js/entrenos/almacen.js');
    cambiarPerfil('Uno', { peso: 71 });
    const b = entrenos.propios().find((x) => x.id === 'b');
    entrenos.guardar({ ...b, bloques: [{ ...b.bloques[0], valor: 80 }] });
  });
  await alDia(portatil); await cerrar(portatil);
  await alDia(gym); await cerrar(gym);
  await alDia(portatil); await cerrar(portatil);
  const [a, b] = [await estado(gym), await estado(portatil)];
  assert.deepEqual(b, {
    perfiles: [{ nombre: 'Uno', ftp: 250, manda: 'pedales', peso: 71, estatura: 176, muneco: 1 }], entrenos: { b: 80, p: 70 }, salidas: { g1: 'Uno', p1: 'Uno' }, sensaciones: { g1: 2 },
  });
  assert.deepEqual(a, { ...b, perfiles: [b.perfiles[0], { nombre: 'Dos', ftp: 180, manda: 'rodillo' }], salidas: { ...b.salidas, g3: 'Dos', g4: 'Uno', g5: null } });
  assert.equal('salida-g2.json' in enDrive('uno'), false);
  paso('Los cambios van y vienen, también lo borrado, y lo de la otra persona ni se toca');

  // La grupeta: cada ordenador ha hablado con ellos por su cuenta, y en uno se borra algo
  assert.equal('grupeta.json' in enDrive('uno'), false);
  const cuaderno = (p, hacer) => p.evaluate(async (h) => {
    const m = await import('./js/grupeta/cuaderno.js');
    m.cambiarCuaderno('Uno', (c) => { Object.assign(c.notas, h.notas); c.clase = h.clase ?? c.clase; });
    localStorage.setItem('claude-roadasturias', JSON.stringify({ clave: 'SECRETO456', gastado: 0 }));
  }, hacer);
  const leerCuaderno = (p) => p.evaluate(async () => (await import('./js/grupeta/cuaderno.js')).cuadernoDe('Uno'));
  const nota = (de, texto) => ({ de, tipo: 'vida', texto, dia: '2026-12-01' });
  await cuaderno(gym, { notas: { x: nota('nigel', 'Fact one.'), y: nota('bruce', 'Fact two.') }, clase: 'travelling' });
  await cuaderno(portatil, { notas: { z: nota('danny', 'Fact three.') } });
  await alDia(gym); await cerrar(gym);
  await alDia(portatil); await cerrar(portatil);
  await cuaderno(portatil, { notas: { x: null } });
  await alDia(portatil); await cerrar(portatil);
  await alDia(gym); await cerrar(gym);
  const juntos = { notas: { x: null, y: nota('bruce', 'Fact two.'), z: nota('danny', 'Fact three.') }, fallos: {}, clase: 'travelling' };
  assert.deepEqual([await leerCuaderno(gym), await leerCuaderno(portatil), enDrive('uno')['grupeta.json'].cuaderno], [juntos, juntos, juntos]);
  assert.equal(JSON.stringify(enDrive('uno')).includes('SECRETO'), false);
  antes = google.escrituras;
  await alDia(gym); await cerrar(gym);
  assert.equal(google.escrituras, antes);
  paso('Las fichas de la grupeta se juntan solas, lo borrado no vuelve y la clave de Claude no viaja');

  // La otra persona, en el gimnasio, con la cuenta equivocada y luego con la suya
  await gym.click('#quien');
  await irA(gym, 'menu', 'Dos');
  await alDia(gym, { esperado: 'Esa cuenta de Google es la de Uno' });
  await gym.evaluate(() => { window.cuentaGoogle = 'dos'; });
  await boton(gym, 'Probar otra vez');
  await texto(gym, 'nube-nota', 'Todo al día.*1 salida subida');
  await cerrar(gym);
  assert.deepEqual(Object.keys(enDrive('dos')).sort(), ['perfil.json', 'salida-g3.json']);
  assert.equal(enDrive('uno')['perfil.json'].perfil.nombre, 'Uno');
  paso('Cada persona, con su cuenta: con la de otro no deja');

  // Se corta internet a medias, y luego caduca el permiso
  await rodadas(nuevo, [{ id: 'n1', persona: 'Uno' }, { id: 'n2', persona: 'Uno' }]);
  google.romperEn = google.escrituras + 2;
  await alDia(nuevo, { esperado: 'No consigo hablar con Drive' });
  google.romperEn = null;
  await boton(nuevo, 'Probar otra vez');
  await texto(nuevo, 'nube-nota', 'Todo al día');
  await cerrar(nuevo);
  assert.deepEqual((await estado(nuevo)).salidas, { g1: 'Uno', p1: 'Uno', n1: 'Uno', n2: 'Uno' });
  assert.equal([...google.cuentas.uno.values()].filter((x) => x.name === 'salida-n1.json').length, 1);
  google.caducado = true;
  await alDia(nuevo, { esperado: 'ha caducado' });
  google.caducado = false;
  await boton(nuevo, 'Probar otra vez');
  await texto(nuevo, 'nube-nota', 'Todo al día');
  await cerrar(nuevo);
  await nuevo.evaluate(() => { window.cierra = true; });
  await nuevo.reload();
  await nuevo.evaluate(() => { window.cierra = true; });
  await alDia(nuevo, { esperado: 'cerrado la ventana de Google' });
  assert.equal(await nuevo.evaluate(() => window.pedido.login_hint), 'uno@example.com');
  await cerrar(nuevo);
  paso('Si se corta, caduca o se cierra la ventana, avisa y al repetir queda bien');

  // Si le vacían el Drive no se borra nada de aquí
  google.cuentas.uno.clear();
  await nuevo.evaluate(() => { window.cierra = false; });
  const teniaNuevo = await estado(nuevo);
  await alDia(nuevo); await cerrar(nuevo);
  assert.deepEqual(await estado(nuevo), teniaNuevo);
  assert.equal(Object.keys(enDrive('uno')).length, 6); // el perfil, la grupeta y cuatro salidas
  paso('Con el Drive vaciado, no borra nada y lo vuelve a subir');

  // Rodar y que suba sola al cerrar el cuadro del final
  antes = google.escrituras;
  await irA(nuevo, 'conexiones');
  await nuevo.click('#simular');
  await irA(nuevo, 'indoor');
  await texto(nuevo, 'vatios', '^\\d{3}$');
  await nuevo.click('#empezar');
  await texto(nuevo, 'tiempo', '00:02');
  assert.equal(await nuevo.isDisabled('#nube'), true);
  await parar(nuevo);
  await irA(nuevo, 'menu');
  await texto(nuevo, 'nube-texto', 'al día ✓');
  assert.equal(google.escrituras, antes);
  paso('Rodando no se puede tocar, y lo del simulador no sube');

  // Una salida de verdad acabada sube sola, con cómo ha ido
  await rodadas(nuevo, [{ id: 'z1', persona: 'Uno' }]);
  await irA(nuevo, 'indoor');
  await nuevo.click('#empezar');
  await texto(nuevo, 'tiempo', '00:01');
  await parar(nuevo);
  await nuevo.waitForTimeout(800);
  assert.ok('salida-z1.json' in enDrive('uno'));
  paso('Al acabar, si se había entrado, se pone al día sola');

  // En un ordenador recién estrenado, en su Drive no hay nada
  google.cuentas.uno.clear();
  const vacio = await ordenador();
  await vacio.click('#traer-de-drive');
  await boton(vacio, 'Entrar con Google');
  await texto(vacio, 'nube-nota', 'no hay ningún perfil');
  await cerrar(vacio);
  await vacio.goto(`${direccion}privacidad.html`);
  await foto(vacio, 'privacidad');
  paso('Con el Drive sin estrenar, lo explica');
  assert.deepEqual(errores, []);
} finally {
  await navegador.close();
  servidor.close();
}
