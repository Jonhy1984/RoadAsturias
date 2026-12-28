// Prueba la extensión de Chrome tal como se descarga: los datos encima de otra página, también a pantalla completa, y subir a una Garmin de mentira.
// Uso: node pruebas/tele.mjs [carpeta para capturas]
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { extname, join } from 'node:path';
import { irA, ponerFalsos } from './falsos.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const raiz = new URL('..', import.meta.url).pathname;
const capturas = process.argv[2];
const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp' };
const carpeta = mkdtempSync(join(tmpdir(), 'tele-'));
execFileSync('unzip', ['-q', join(raiz, 'extension/roadasturias-tele.zip'), '-d', carpeta]);
const extension = join(carpeta, 'RoadAsturias en la tele');
const JUEGO = 'https://jonhy1984.github.io/RoadAsturias/';

// Se arranca aparte y sin los retoques de Playwright, para que Chrome frene lo que no se ve, como en un PC de verdad
const chrome = spawn(process.env.CHROME ?? chromium.executablePath().replace(/chromium_headless_shell/, 'chromium'), [
  // La pantalla, del tamaño de la página: si es menor, en un recuadro a pantalla completa los clics se van fuera
  '--headless=new', '--no-sandbox', '--no-first-run', '--disable-background-networking', '--disable-component-update', '--screen-info={1366x900}', '--window-size=1366,900', '--remote-debugging-port=0', `--user-data-dir=${join(carpeta, 'perfil')}`,
  `--disable-extensions-except=${extension}`, `--load-extension=${extension}`, '--autoplay-policy=no-user-gesture-required', 'about:blank',
], { stdio: ['ignore', 'ignore', 'pipe'] });
const puerta = await new Promise((listo, mal) => {
  let dicho = '';
  chrome.stderr.on('data', (d) => { dicho += d; const hay = dicho.match(/ws:\/\/\S+/); if (hay) listo(hay[0]); });
  chrome.on('exit', () => mal(new Error(dicho)));
});
const navegador = await chromium.connectOverCDP(puerta, { noDefaults: true });
const [contexto] = navegador.contexts();
const errores = [];
contexto.on('page', (p) => p.on('pageerror', (e) => errores.push(e.message)));
await contexto.route(`${JUEGO}**`, async (ruta) => {
  const camino = new URL(ruta.request().url()).pathname.replace('/RoadAsturias/', '') || 'index.html';
  try { await ruta.fulfill({ contentType: tipos[extname(camino)] ?? 'application/octet-stream', body: await readFile(join(raiz, camino)) }); } catch { await ruta.fulfill({ status: 404 }); }
});
await contexto.route('https://otra.prueba/**', (ruta) => ruta.fulfill({ contentType: 'text/html', body: '<link rel="icon" href="data:,"><body style="margin:0;height:100vh;background:#345"><script>ondblclick=()=>document.body.requestFullscreen()</script>' }));
// Una tele con las puertas bien cerradas, y con estilos que lo descolocarían todo
await contexto.route('https://tele.prueba/**', (ruta) => ruta.fulfill({
  contentType: 'text/html', headers: { 'content-security-policy': "default-src 'none'; frame-src https:; script-src 'unsafe-inline'; style-src 'unsafe-inline'" },
  body: `<link rel="icon" href="data:,"><style>*{margin:0}div{position:static!important;display:block;width:50px;transform:scale(.5);opacity:.3}main{height:100vh;background:linear-gradient(#6db3f2 0 45%,#7db868 45% 60%,#575b66 60%)}</style>
    <main></main><script>window.clics=0;addEventListener('click',()=>{window.clics+=1})</script>`,
}));
let contestaGarmin = 201;
const recibidos = [];
await contexto.route('https://connect.garmin.com/**', (ruta) => {
  const { pathname } = new URL(ruta.request().url());
  if (/upload/.test(pathname)) { recibidos.push(ruta.request().postDataBuffer()); return ruta.fulfill({ status: contestaGarmin, body: '{}' }); }
  return ruta.fulfill({ contentType: 'text/html', body: `<header><button>Importar datos</button></header><div id="caja">Arrastra aquí</div><button id="ya" disabled>Importar datos</button><input type="file" id="hueco" style="display:none">
    <script>let f;hueco.onchange=()=>{f=hueco.files[0];caja.textContent=f.name;ya.disabled=false};ya.onclick=()=>fetch('/gc-api/upload-service/upload/.fit',{method:'POST',body:f})</script>` });
});

const paso = (nombre) => console.log(`✓ ${nombre}`);
const foto = (p, nombre) => capturas && p.screenshot({ path: join(capturas, `${nombre}.png`) });
const esperar = async (que, mirar, ms = 8000) => { for (const fin = Date.now() + ms; Date.now() < fin; await new Promise((r) => { setTimeout(r, 100); })) if (await mirar()) return; assert.fail(`no llega: ${que}\n${await globalThis.queHay?.()}`); };

const esperarMarco = async (p) => { let marco; await esperar('el recuadro', async () => { marco = p.frames().find((f) => /otra/.test(f.url())); return marco && await marco.evaluate(() => document.readyState === 'complete').catch(() => false); }); return marco; };
// Lo de dentro de los cuadros está cerrado para la página, así que se mira por la puerta de las herramientas de Chrome
async function abrirOjos(p) {
  const cdp = await contexto.newCDPSession(p);
  const buscar = async (clase) => {
    const { root } = await cdp.send('DOM.getDocument', { depth: -1, pierce: true });
    const mirar = (n) => {
      const atributos = n.attributes ?? [];
      const suyas = atributos[atributos.indexOf('class') + 1] ?? '';
      if (atributos.includes('class') && clase.split(' ').every((c) => suyas.split(' ').includes(c))) return n;
      const orden = atributos.indexOf('data-orden');
      if (orden >= 0 && atributos[orden + 1] === clase) return n;
      for (const h of [...n.shadowRoots ?? [], ...n.children ?? []]) { const hay = mirar(h); if (hay) return hay; }
      return null;
    };
    return mirar(root);
  };
  const texto = (n) => (n.nodeValue ?? '') + (n.children ?? []).map(texto).join(' ');
  const caja = async (clase) => { const n = await buscar(clase); if (!n) return null; try { return (await cdp.send('DOM.getBoxModel', { nodeId: n.nodeId })).model.border; } catch { return null; } };
  return {
    cdp, caja,
    texto: async (clase) => { const n = await buscar(clase); return n && await caja(clase) ? texto(n).replace(/\s+/g, ' ').trim() : null; },
    pulsar: async (clase) => { const c = await caja(clase); assert.ok(c, `no se ve ${clase}`); await p.mouse.click((c[0] + c[4]) / 2, (c[1] + c[5]) / 2); },
  };
}

try {
  const juego = await contexto.newPage();
  await juego.addInitScript(ponerFalsos);
  await juego.addInitScript(() => {
    // Lo que hace Chrome con los relojes de una página tapada pasados unos minutos: una vuelta de cada muchas. A los hilos aparte no los toca
    const reloj = window.setInterval;
    window.setInterval = (hacer, cada, ...mas) => { let n = 0; return reloj(() => { n += 1; if (!document.hidden || n % 40 === 0) hacer(...mas); }, cada); };
    const plano = (segundos, valor) => ({ tipo: 'constante', segundos, valor });
    localStorage.setItem('roadasturias.entrenos', JSON.stringify([{ id: 'tele', version: 1, nombre: 'De tele', carpeta: 'otros', unidad: 'w', bloques: [plano(28, 150), plano(25, 220), { tipo: 'series', repeticiones: 3, segundos: 60, valor: 250, descanso: { segundos: 30, valor: 100 } }, plano(600, 130)] }]));
    localStorage.setItem('roadasturias.ftp', '200');
    localStorage.setItem('roadasturias.manda', 'pedales');
  });
  await juego.setViewportSize({ width: 1366, height: 768 });
  await juego.goto(JUEGO);
  await irA(juego, 'conexiones');
  assert.match(await juego.textContent('#tele-estado'), /Extensión puesta/);
  for (const clave of ['pedales', 'rodillo']) { await juego.click(`#conectar-${clave}`); await juego.waitForSelector(`#caja-${clave}[data-estado=conectado]`); }
  await juego.evaluate(() => {
    // Al Bluetooth de verdad tampoco lo frena: los avisos de los aparatos, desde otro hilo
    const hilo = new Worker(URL.createObjectURL(new Blob(['setInterval(() => postMessage(0), 250)'])));
    const par = (n) => [Math.round(n) & 255, Math.round(n) >> 8];
    hilo.onmessage = () => {
      const f = window.falso;
      if (f.callado) return;
      const meta = f.pedido ?? 120;
      f.hechos += (meta - f.hechos) * 0.3;
      f.rodillo.avisar('indoor_bike_data', [0x44, 0, 0, 0, ...par(f.cadencia * 2), ...par(f.hechos)]);
      f.pedales.avisar('cycling_power_measurement', [3, 0, ...par(f.hechos * 1.02), 104]);
    };
  });
  const tele = await contexto.newPage();
  await tele.setViewportSize({ width: 1366, height: 768 });
  await tele.goto('https://tele.prueba/');
  const ojos = await abrirOjos(tele);
  globalThis.queHay = async () => [await ojos.texto('todo'), await juego.evaluate(() => document.getElementById('registro').textContent.split('\n').slice(-6).join('\n'))].join('\n');
  await tele.waitForTimeout(500);
  assert.equal(await ojos.caja('centro'), null);
  paso('Sin salida en marcha no se ve nada en las demás páginas');

  await juego.bringToFront();
  await irA(juego, 'indoor');
  await juego.click('#elegir');
  await juego.click('#entrenos-posibles button:has(strong:text-is("De tele"))');
  await juego.click('#empezar');
  await juego.waitForSelector('#parar:not([hidden])');
  await tele.bringToFront();
  await esperar('los cuadros', () => ojos.caja('centro'));
  assert.equal(await juego.evaluate(() => document.visibilityState), 'hidden');
  await esperar('los vatios', async () => /Objetivo 150 W 1[45]\d/.test(await ojos.texto('centro')), 20000);
  assert.match(await ojos.texto('pasos'), /Termina en 1\d:\d\d 28 s 150 W 25 s 220 W 3 × 1 min 250 W 30 s 100 W 10 min 130 W/);
  assert.match(await ojos.texto('datos'), /90 rpm .* 52\/48 izq\/der Tiempo 00:\d\d Pausar .*Parar/);
  assert.equal(await tele.evaluate(() => document.querySelector('[popover]').shadowRoot), null);
  assert.equal(await tele.evaluate(() => document.fonts.size), 1);
  await foto(tele, 'encima');
  paso('Con el entreno en marcha salen los datos, aunque la página tenga las puertas cerradas');

  await tele.evaluate(() => document.querySelector('main').addEventListener('dblclick', (e) => e.currentTarget.requestFullscreen()));
  await tele.mouse.dblclick(600, 300);
  await esperar('pantalla completa', () => tele.evaluate(() => Boolean(document.fullscreenElement)));
  await tele.waitForTimeout(500);
  await foto(tele, 'pantalla_completa');
  assert.ok(await ojos.caja('datos'));
  paso('A pantalla completa siguen encima');

  const antes = await juego.evaluate(() => { const f = window.falso; f.marca = f.ordenes.length; window.apuntes = []; new MutationObserver(() => window.apuntes.push(performance.now())).observe(document.getElementById('tiempo'), { childList: true, characterData: true, subtree: true }); return performance.now(); });
  await tele.evaluate(() => { window.relojito = 0; });
  await juego.evaluate(() => { window.relojito = 0; setInterval(() => { window.relojito += 1; }, 1000); });
  await esperar('el cronómetro', () => ojos.caja('cuenta'), 60000);
  await foto(tele, 'cuenta');
  await esperar('el bloque de 220', async () => /Objetivo 220 W/.test(await ojos.texto('centro')), 9000);
  await tele.waitForTimeout(5000);
  const { hueco, reloj, ordenes } = await juego.evaluate((desde) => {
    const horas = [desde, ...window.apuntes, performance.now()];
    return { hueco: Math.max(...horas.slice(1).map((h, i) => h - horas[i])), reloj: [window.relojito, (performance.now() - desde) / 1000], ordenes: window.falso.ordenes.slice(window.falso.marca).filter((o) => o.vatios).map((o) => o.vatios) };
  }, antes);
  console.log(`  En ${reloj[1].toFixed(0)} s tapada, un reloj normal ha dado ${reloj[0]} vueltas; el mayor hueco de RoadAsturias, ${(hueco / 1000).toFixed(1)} s`);
  assert.ok(reloj[0] < reloj[1] / 2, 'la prueba tiene que ser con los relojes frenados');
  assert.ok(hueco < 2500, `${hueco} ms`);
  assert.ok(ordenes.some((v) => v > 200), `órdenes: ${ordenes}`);
  paso('Con otra página delante y los relojes frenados, sigue mandando en el rodillo a su hora');

  const clics = await tele.evaluate(() => window.clics);
  await ojos.pulsar('pausar');
  await esperar('la pausa', async () => /En pausa/.test(await ojos.texto('recado') ?? ''));
  assert.equal(await juego.evaluate(() => window.falso.ordenes.at(-1).vatios), 50);
  await ojos.pulsar('seguir');
  await esperar('seguir', async () => !/En pausa/.test(await ojos.texto('recado') ?? ''));
  await ojos.pulsar('cristal');
  assert.equal(await tele.evaluate(() => window.clics), clics);
  assert.equal(await tele.evaluate(() => Boolean(document.fullscreenElement)), true);
  paso('Pausar, Seguir y la transparencia se pulsan desde allí, y el vídeo no se entera');

  await juego.evaluate(() => { window.falso.callado = true; window.falso.pedales.mudo = window.falso.rodillo.mudo = true; });
  await esperar('el corte', async () => /Se (ha|han) perdido/.test(await ojos.texto('recado') ?? ''), 15000);
  await foto(tele, 'corte');
  assert.ok(await ojos.caja('parar'));
  await juego.evaluate(() => { window.falso.callado = false; window.falso.pedales.mudo = window.falso.rodillo.mudo = false; });
  paso('Si se pierde la conexión se avisa encima de la tele, con Parar a la vista');

  // Con un corte a la vista, RoadAsturias no abre el cuadro del final: primero, que vuelvan los aparatos
  await esperar('que vuelvan', async () => !/perdido|obedecerme/.test(await ojos.texto('recado') ?? ''), 20000);
  await ojos.pulsar('parar');
  await esperar('el final', async () => /(Sesión|Salida) parada/.test(await ojos.texto('recado') ?? ''));
  assert.equal(await ojos.caja('datos'), null);
  await foto(tele, 'final');
  await ojos.pulsar('ir');
  await esperar('volver', () => juego.evaluate(() => document.visibilityState === 'visible'));
  paso('Parar para la salida, y de ahí se vuelve a RoadAsturias');

  await juego.waitForSelector('#final[open]');
  assert.equal(await juego.isChecked('#final-garmin'), false);
  await juego.check('#final-garmin');
  await foto(juego, 'garmin_casilla');
  await juego.click('#final-hacer');
  await juego.waitForFunction(() => /Subida a Garmin\.|No he podido/.test(document.getElementById('final-nota').textContent), null, { timeout: 60000 });
  assert.match(await juego.textContent('#final-nota'), /Subida a Garmin\./);
  assert.equal(recibidos.length, 1);
  assert.equal(recibidos[0].subarray(8, 12).toString(), '.FIT');
  await foto(juego, 'garmin_hecha');
  paso('Subir a Garmin pone el archivo en su página y espera a que conteste');

  await juego.click('#final-hacer');
  const subir = (salida) => juego.evaluate(async () => { const { listar, leer } = await import('./js/salidas/almacen.js'); const { subirAGarmin } = await import('./js/garmin.js'); return subirAGarmin(await leer((await listar())[0].id)); }, salida);
  contestaGarmin = 409;
  assert.deepEqual(await subir(), { estado: 'estaba' });
  contestaGarmin = 500;
  assert.equal((await subir()).estado, 'no');
  paso('Si ya estaba, o si Garmin da un error, se dice');

  // Un reproductor de otra casa metido en la página, y un vídeo a secas
  await juego.bringToFront();
  await juego.evaluate(() => document.querySelectorAll('dialog[open]').forEach((d) => d.close()));
  await juego.click('#empezar');
  await juego.waitForSelector('#parar:not([hidden])');
  await tele.bringToFront();
  await tele.evaluate(() => { if (document.fullscreenElement) return document.exitFullscreen(); });
  await esperar('los cuadros', () => ojos.caja('datos'));
  await tele.evaluate(() => { document.querySelector('main').innerHTML = '<iframe src="https://otra.prueba/" allowfullscreen style="position:absolute;left:300px;top:150px;width:600px;height:300px"></iframe>'; });
  const dentro = await esperarMarco(tele);
  await tele.mouse.dblclick(600, 300);
  await esperar('pantalla completa', () => dentro.evaluate(() => Boolean(document.fullscreenElement)));
  await esperar('que se quiten los de fuera', async () => !await ojos.caja('datos'));
  await tele.waitForTimeout(800);
  await foto(tele, 'recuadro');
  const donde = await dentro.evaluate(() => [innerWidth, innerHeight]);
  await tele.mouse.click(donde[0] - 227, donde[1] - 117); // Pausar
  await esperar('la pausa desde el recuadro', () => juego.evaluate(() => !document.getElementById('seguir').hidden));
  await dentro.evaluate(() => document.exitFullscreen());
  await esperar('vuelven los de fuera', () => ojos.caja('datos'));
  await tele.evaluate(() => { document.querySelector('main').innerHTML = '<video style="position:absolute;left:300px;top:150px;width:600px;height:300px;background:#000"></video>'; document.querySelector('video').ondblclick = (e) => { e.stopPropagation(); e.target.requestFullscreen(); }; });
  await tele.mouse.dblclick(600, 300);
  await esperar('el vídeo', () => tele.evaluate(() => document.fullscreenElement?.tagName === 'VIDEO'));
  await tele.waitForTimeout(500);
  await ojos.pulsar('seguir');
  await esperar('seguir desde el vídeo', () => juego.evaluate(() => !document.getElementById('pausar').hidden));
  await tele.evaluate(() => document.exitFullscreen());
  await ojos.pulsar('parar');
  await esperar('parar', () => juego.evaluate(() => !document.getElementById('empezar').hidden));
  paso('También con reproductores en un recuadro y con vídeos a secas');

  // Cerrar RoadAsturias a media salida
  await juego.bringToFront();
  await juego.evaluate(() => document.querySelectorAll('dialog[open]').forEach((d) => d.close()));
  await juego.click('#empezar');
  await juego.waitForSelector('#parar:not([hidden])');
  await tele.bringToFront();
  await esperar('los cuadros otra vez', () => ojos.caja('datos'));
  await juego.close();
  await esperar('el aviso', async () => /Se ha perdido la página de RoadAsturias/.test(await ojos.texto('recado') ?? ''), 10000);
  paso('Si se cierra RoadAsturias, se avisa');
  assert.deepEqual(errores, []);
} finally {
  await navegador.close();
  chrome.kill();
  await new Promise((r) => { setTimeout(r, 500); });
  rmSync(carpeta, { recursive: true, force: true });
}
