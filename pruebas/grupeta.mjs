// Prueba la grupeta en Chromium, con una voz, un micrófono y un Claude de mentira: la llamada, las fichas, las series y la carretera.
// Uso: node pruebas/grupeta.mjs [carpeta para capturas] [número de prueba]
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { irA, ponerFalsos } from './falsos.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const raiz = new URL('..', import.meta.url).pathname;
const [,, capturas, cual] = process.argv;
const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
const servidor = createServer(async (peticion, respuesta) => {
  const ruta = new URL(peticion.url, 'http://x').pathname;
  try {
    respuesta.writeHead(200, { 'content-type': tipos[extname(ruta) || '.html'] ?? 'application/octet-stream' }).end(await readFile(join(raiz, ruta === '/' ? 'index.html' : ruta)));
  } catch { respuesta.writeHead(404).end(); }
}).listen(0);
const navegador = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const errores = [];
const CLAVE = `sk-ant-${'x'.repeat(40)}`; // inventada
const plano = (segundos, valor) => ({ tipo: 'constante', segundos, valor });
const ENTRENO = { id: 'corto', version: 1, nombre: 'Corto', carpeta: 'otros', unidad: 'w', bloques: [plano(14, 100), plano(10, 300), plano(600, 90)] };

/** window.boca: lo que ha sonado, lo que se está escuchando y decir(texto) para contestar. */
function ponerVoz() {
  const boca = { dicho: [], micro: null, idiomas: [], tarda: 40, sinPermiso: false };
  window.boca = boca;
  boca.decir = (texto) => boca.micro.onresult({ results: [[{ transcript: texto }]] });
  const habla = Object.assign(new EventTarget(), {
    getVoices: () => [['Google UK English Male', 'en-GB'], ['Google UK English Female', 'en-GB'], ['Google US English', 'en-US'], ['Google español', 'es-ES']].map(([name, lang]) => ({ name, lang })),
    speak: (u) => { boca.dicho.push({ texto: u.text, voz: u.voice.name, ritmo: u.rate }); habla.reloj = setTimeout(() => u.onend?.(), boca.tarda); },
    cancel: () => clearTimeout(habla.reloj),
  });
  Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: habla });
  window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
  window.SpeechRecognition = window.webkitSpeechRecognition = class {
    start() {
      if (boca.sinPermiso) { setTimeout(() => this.onerror({ error: 'not-allowed' }), 10); return; }
      boca.micro = this;
      boca.idiomas.push(this.lang);
    }
    abort() { if (boca.micro === this) boca.micro = null; }
  };
}
async function abrir(opciones = {}) {
  const contexto = await navegador.newContext({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: capturas ? 2 : 1, locale: 'es-ES', ...opciones });
  const pedidos = [];
  await contexto.route('https://api.anthropic.com/**', async (ruta) => {
    const peticion = ruta.request();
    const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
    if (peticion.method() === 'OPTIONS') return ruta.fulfill({ status: 200, headers: cors });
    const cuerpo = peticion.postDataJSON();
    pedidos.push({ cuerpo, clave: peticion.headers()['x-api-key'] });
    const usage = { input_tokens: 2000, output_tokens: 100000 }; // 0,05 $ por respuesta, para que se vea
    if (!cuerpo.stream) {
      const notas = { fallos: [{ tipo: 'natural', dijiste: 'I pass it very well', mejor: 'I had a blast', porque: 'Pasárselo bomba.' }], notas: [{ de: 'nigel', tipo: 'pendiente', texto: 'I have to buy tea.' }], hechas: [] };
      return ruta.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: JSON.stringify({ stop_reason: 'end_turn', usage: { input_tokens: 10, output_tokens: 10 }, content: [{ type: 'text', text: JSON.stringify(notas) }] }) });
    }
    const avisos = [{ type: 'message_start', message: { usage } }, { type: 'content_block_delta', delta: { type: 'text_delta', text: 'nigel: This is the real one.\nnigel: How are ' } }, { type: 'content_block_delta', delta: { type: 'text_delta', text: 'you getting on?' } }, { type: 'message_delta', delta: { stop_reason: 'end_turn' }, usage }];
    return ruta.fulfill({ status: 200, headers: cors, contentType: 'text/event-stream', body: avisos.map((a) => `event: ${a.type}\ndata: ${JSON.stringify(a)}\n\n`).join('') });
  });
  const p = await contexto.newPage();
  p.pedidos = pedidos;
  p.on('pageerror', (e) => errores.push(e.message));
  p.on('console', (m) => m.type() === 'error' && !/favicon|404/.test(m.text()) && errores.push(m.text()));
  await p.addInitScript(ponerFalsos);
  await p.addInitScript(ponerVoz);
  // Un día cualquiera de noviembre, para que las fotos salgan siempre igual
  await p.addInitScript((dia) => {
    const [Real, salto] = [Date, dia - Date.now()];
    globalThis.Date = class extends Real {
      constructor(...datos) { super(...(datos.length ? datos : [Real.now() + salto])); }
      static now() { return Real.now() + salto; }
    };
  }, Date.UTC(2026, 10, 10, 11));
  await p.addInitScript((entreno) => {
    localStorage.getItem('roadasturias.perfiles') ?? localStorage.setItem('roadasturias.perfiles', JSON.stringify([{ nombre: 'Ana', ftp: 200, manda: 'pedales' }]));
    localStorage.setItem('roadasturias.entrenos', JSON.stringify([entreno]));
  }, ENTRENO);
  await p.goto(`http://localhost:${servidor.address().port}/`);
  return p;
}
const texto = (p, id, esperado, timeout = 10000) =>
  p.waitForFunction(([i, e]) => new RegExp(e).test(document.getElementById(i).textContent), [id, esperado], { timeout })
    .catch(async () => assert.fail(`#${id}: esperaba /${esperado}/, hay «${await p.textContent(`#${id}`)}»\n${(await p.textContent('#registro')).split('\n').slice(-12).join('\n')}`));
const escucha = (p, idioma = 'en-GB', timeout = 15000) => p.waitForFunction((l) => boca.micro?.lang === l, idioma, { timeout });
const contestar = async (p, frase) => { await escucha(p); await p.evaluate((t) => boca.decir(t), frase); };
const sonado = (p, que, timeout = 15000) => p.waitForFunction((q) => boca.dicho.some((d) => new RegExp(q).test(d.texto)), que, { timeout }).catch(async () => assert.fail(`No ha sonado /${que}/: ${JSON.stringify(await p.evaluate(() => boca.dicho.map((d) => d.texto)))}`));
const conectar = async (p) => {
  await irA(p, 'conexiones');
  for (const clave of ['pedales', 'rodillo']) { await p.click(`#conectar-${clave}`); await texto(p, `estado-${clave}`, 'Conectado'); }
};
const foto = (p, nombre) => capturas && p.screenshot({ path: join(capturas, `${nombre}.png`) });
const paso = (nombre) => console.log(`✓ ${nombre}`);
const separados = async (p, a, b) => {
  const [x, y] = await Promise.all([a, b].map((s) => p.locator(s).boundingBox()));
  assert.ok(x && y && (x.x + x.width <= y.x || y.x + y.width <= x.x || x.y + x.height <= y.y || y.y + y.height <= x.y), `${a} pisa ${b}`);
};

const pruebas = [
  async () => {
    const p = await abrir();
    await irA(p, 'grupeta', 'Ana');
    assert.equal(await p.locator('.companero').count(), 7);
    assert.equal(await p.isDisabled('#grupeta-llamar'), true);
    assert.equal(await p.isVisible('#grupeta-mentira'), true);
    await p.click('.companero[data-id=nigel]');
    await p.click('.companero[data-id=danny]');
    await foto(p, 'agenda');
    await p.click('#grupeta-llamar:text-is("Llamar a Nigel y Danny")');
    await contestar(p, 'I have 30 years and I live in a small house');
    await texto(p, 'charla-texto', 'I have 30 years');
    await foto(p, 'llamada');
    await sonado(p, 'Quick one: we say "I\'m 30 years old');
    const voces = await p.evaluate(() => [...new Set(boca.dicho.map((d) => d.voz))]);
    assert.ok(voces.every((v) => v.includes('English')));
    await contestar(p, 'I want that you come to my house on Friday');
    paso('Se llama a quien se elige, te oyen, y lo gordo te lo dicen al momento');

    await escucha(p);
    await p.click('#charla-no');
    await p.waitForFunction(() => boca.dicho.at(-1).ritmo < 0.8);
    await escucha(p);
    await p.click('#charla-palabra');
    await escucha(p, 'es-ES');
    await texto(p, 'charla-estado', 'Dilo en español');
    await p.evaluate(() => boca.decir('una gotera'));
    await sonado(p, 'That\'s "a leak"');
    await sonado(p, 'Give me a sentence with it');
    paso('«No te pillé» repite despacio y «¿Cómo se dice?» entiende en español');

    await p.click('#charla-callar');
    await texto(p, 'charla-estado', 'Callados');
    await p.click('#charla-callar');
    await p.click('#charla summary');
    await p.uncheck('#charla-subtitulos');
    await p.click('#charla-colgar');
    await p.waitForSelector('#grupeta-resultado-lista li');
    assert.deepEqual(await p.locator('#grupeta-resultado-lista .mejor small').allTextContents(), ['Lo correcto', 'Un nativo diría']);
    assert.match(await p.textContent('#grupeta-resultado-lista'), /I want you to come to my house/);
    await foto(p, 'al-colgar');
    await p.reload();
    await irA(p, 'grupeta', 'Ana');
    await p.click('#companeros li:first-child .discreto');
    await p.waitForFunction(() => /Lo que tiene pendiente/.test(document.getElementById('companero-notas').textContent));
    assert.ok((await p.locator('#companero-notas textarea').evaluateAll((l) => l.map((t) => t.value))).some((t) => t.includes('small house')));
    await foto(p, 'ficha');
    await p.click('#companero-notas li:first-child button');
    await p.click('#cerrar-companero');
    await p.click('#ver-fallos');
    assert.equal(await p.locator('#fallos-lista li').count(), 2);
    await p.click('#fallos-lista li:first-child button');
    assert.equal(await p.locator('#fallos-lista li').count(), 1);
    await p.click('#cerrar-fallos');
    paso('Al colgar salen los fallos, y al volver a abrir la página todos se acuerdan');
    assert.equal(p.pedidos.length, 0);
    await p.close();
  },
  async () => {
    const p = await abrir();
    await irA(p, 'grupeta', 'Ana');
    await p.evaluate(() => { boca.sinPermiso = true; });
    await p.click('.companero[data-id=grace]');
    await texto(p, 'grupeta-elegidos', 'no se guarda');
    await p.click('#grupeta-llamar');
    await texto(p, 'charla-estado', 'candado.*escríbeles', 15000);
    await p.fill('#charla-frase', 'I live with a big secret and I am agree with you');
    await p.press('#charla-frase', 'Enter');
    await p.waitForFunction(() => boca.dicho.length > 3);
    await p.click('#charla-colgar');
    await texto(p, 'grupeta-resultado-nota', 'cuando lo cierres, se borra');
    assert.equal(await p.locator('#grupeta-resultado-lista li').count(), 1);
    assert.equal(await p.evaluate(() => JSON.stringify(localStorage).includes('secret')), false);
    assert.equal((await p.textContent('#registro')).includes('secret'), false);
    paso('Sin micro se escribe, y lo que se le cuenta a Grace no queda en ningún sitio');

    await p.click('#grupeta-cerrar-resultado');
    await p.evaluate(() => { boca.sinPermiso = false; });
    await p.click('#grupeta-claude summary');
    await p.fill('#claude-clave', 'hola');
    await p.click('#claude-conectar');
    await texto(p, 'claude-nota', 'no parece una clave');
    await p.fill('#claude-clave', CLAVE);
    await p.click('#claude-conectar');
    await texto(p, 'claude-nota', 'Hecho');
    await p.click('.companero[data-id=grace]');
    await p.click('.companero[data-id=nigel]');
    await p.click('#grupeta-llamar');
    await sonado(p, 'This is the real one');
    await contestar(p, 'I pass it very well');
    await p.waitForFunction(() => boca.dicho.filter((d) => /real one/.test(d.texto)).length === 2, null, { timeout: 15000 });
    assert.ok(p.pedidos.every((x) => x.clave === CLAVE && x.cuerpo.model === 'claude-haiku-5-5'));
    assert.equal(p.pedidos.at(-1).cuerpo.messages.at(-1).content, 'I pass it very well');
    await escucha(p);
    await p.click('#charla summary');
    await texto(p, 'charla-gasto', '0,10 \\$');
    await p.click('#charla-colgar');
    await texto(p, 'grupeta-resultado-lista', 'I had a blast');
    await texto(p, 'grupeta-claude-estado', 'Gastado en este aparato: 0,10');
    assert.equal(await p.evaluate((c) => Object.entries(localStorage).some(([k, v]) => k.startsWith('roadasturias.') && v.includes(c)), CLAVE), false);
    assert.equal((await p.textContent('#registro')).includes(CLAVE), false);
    paso('Con la clave puesta contesta Claude (aquí, uno de mentira), y se ve lo gastado');
    await p.close();
  },
  async () => {
    const p = await abrir();
    await irA(p, 'grupeta', 'Ana');
    await p.click('label:has([name=grupeta-compania][value=si])');
    await conectar(p);
    await irA(p, 'indoor');
    await p.click('#elegir');
    await p.click('#entrenos-posibles button:has(strong:text-is("Corto"))');
    await p.click('#empezar');
    // Salen a los 20 segundos: aquí se les llama antes, para que dé tiempo a la serie
    await p.evaluate(async () => (await import('./js/grupeta/grupeta.js')).grupeta.llamar(['danny', 'bruce'], { porTelefono: false }));
    await escucha(p);
    assert.equal(await p.isVisible('#charla'), true);
    assert.equal(await p.isVisible('#parar'), true);
    await foto(p, 'indoor');
    await p.waitForFunction(() => falso.pedido === 300, null, { timeout: 30000 });
    assert.equal(await p.evaluate(() => boca.micro), null);
    const [micros, dichas] = await p.evaluate(() => [boca.idiomas.length, boca.dicho.length]);
    await texto(p, 'charla-estado', 'Tú solo escucha', 12000);
    await p.waitForFunction((n) => boca.dicho.length > n, dichas, { timeout: 15000 });
    assert.equal(await p.evaluate(() => boca.idiomas.length), micros);
    await p.waitForFunction(() => falso.pedido === 90, null, { timeout: 20000 });
    await contestar(p, 'I want that you slow down please');
    // Al rodillo solo le habla el entreno: pedir el mando, empezar y los vatios
    assert.ok(await p.evaluate(() => falso.ordenes.every((o) => [0, 5, 7].includes(o.codigo) && (o.vatios ?? 0) <= 300) && falso.solapes === 0));
    paso('En la serie el micro se cierra y siguen ellos; después te vuelven a preguntar. El rodillo, ni se entera');

    // El siguiente es otro, y lo que dijiste con los de antes sale igual al parar
    await escucha(p);
    await p.click('#charla summary');
    await p.click('#charla-siguiente');
    await p.waitForFunction(() => ![...document.querySelectorAll('#charla-caras figure')].some((f) => ['danny', 'bruce'].includes(f.dataset.id)));
    await escucha(p);
    await p.click('#pausar');
    await p.waitForFunction(() => boca.micro === null);
    const callados = await p.evaluate(() => boca.dicho.length);
    await p.waitForTimeout(1500);
    assert.ok(await p.evaluate(() => boca.dicho.length) <= callados + 1);
    await p.click('#parar');
    await p.waitForSelector('#final-ingles-lista li');
    assert.match(await p.textContent('#final-ingles-lista'), /I want you to slow down please/);
    await foto(p, 'final');
    assert.equal(await p.isVisible('#charla'), false);
    paso('En pausa se callan, y al parar sale tu inglés de hoy');
    await p.close();
  },
  ...[{}, { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }].map((opciones) => async () => {
    const movil = Boolean(opciones.isMobile);
    const p = await abrir(opciones);
    await irA(p, 'menu', 'Ana');
    await conectar(p);
    await irA(p, 'ruta');
    await p.click('#rutas-posibles button:has(strong:text-is("El Infanzón"))');
    await p.click('#ir-carretera');
    await p.waitForSelector('body.en-ruta', { timeout: 60000 });
    await p.click('#empezar');
    await texto(p, 'tiempo', '00:0[3-9]', 40000);
    const cuantos = () => p.evaluate(async () => (await import('./js/en-ruta.js')).enBici.gente.length);
    assert.equal(await cuantos(), 0); // sin activarla, no sale nadie
    await p.evaluate(async () => {
      boca.tarda = 3000;
      (await import('./js/grupeta/grupeta.js')).grupeta.llamar(['madison', 'danny', 'siobhan'], { porTelefono: false });
    });
    await p.waitForFunction(async () => (await import('./js/en-ruta.js')).enBici.gente.length === 3, null, { timeout: 20000 });
    // A la velocidad de esta máquina tardarían en llegar: se les pone ya en su sitio
    await p.evaluate(async () => (await import('./js/en-ruta.js')).enBici.gente.forEach((u, i) => { [u.delante, u.lado] = [[1.5, -1.05], [3.9, 0.55], [4.6, -0.75]][i]; }));
    await p.waitForSelector('#charla figure.habla', { state: 'attached', timeout: 15000 });
    await separados(p, '#charla', '#pausar');
    await separados(p, '#charla', '#parar');
    if (!movil) await separados(p, '#charla', '#minimapa');
    await p.waitForTimeout(capturas ? 2500 : 0);
    await foto(p, movil ? 'carretera-movil' : 'carretera');
    await p.click('#charla summary');
    await p.click('#charla-colgar');
    await p.waitForSelector('#charla', { state: 'hidden' });
    paso(`Por la carretera van a tu lado y no tapan Pausar ni Parar${movil ? ', tampoco en el móvil' : ''}`);
    await p.close();
  }),
];

try {
  // Las de la carretera pesan: van después, y de dos en dos
  const elegidas = cual ? [pruebas[cual - 1]] : pruebas;
  await Promise.all(elegidas.slice(0, 3).map((prueba) => prueba()));
  await Promise.all(elegidas.slice(3).map((prueba) => prueba()));
  assert.deepEqual(errores, []);
  console.log('Todo bien');
} finally {
  await navegador.close();
  servidor.close();
}
