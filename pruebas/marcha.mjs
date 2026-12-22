// Prueba a hacer un entreno en Chromium, con un rodillo y unos pedales falsos que obedecen órdenes.
// Uso: node pruebas/marcha.mjs [carpeta para capturas] [número de prueba]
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

// window.falso: el rodillo obedece como dice la norma FTMS, y se queja si se le habla sin mando
// o con dos operaciones a la vez. Los pedales marcan un 6 % más que él.
function ponerFalsos() {
  const falso = { ordenes: [], cadencia: 90, hechos: 0, pedido: null, conMando: false, contesta: true, niega: false, solapes: 0 };
  window.falso = falso;
  const esperar = (ms) => new Promise((listo) => setTimeout(listo, ms));
  const crearAparato = (name, canales) => {
    const aparato = Object.assign(new EventTarget(), { name, mudo: false });
    let ocupado = false;
    const operacion = async (hacer) => {
      if (ocupado) { falso.solapes += 1; throw new DOMException('GATT operation already in progress.', 'NetworkError'); }
      if (!aparato.gatt.connected) throw new DOMException('GATT Server is disconnected.', 'NetworkError');
      ocupado = true;
      await esperar(10);
      ocupado = false;
      return hacer?.();
    };
    aparato.avisar = (id, bytes) => {
      const canal = canales[id];
      if (!canal.oye || !aparato.gatt.connected) return;
      canal.value = new DataView(Uint8Array.from(bytes).buffer);
      canal.dispatchEvent(new Event('characteristicvaluechanged'));
    };
    for (const [id, extra] of Object.entries(canales)) {
      canales[id] = Object.assign(new EventTarget(), {
        startNotifications: () => operacion(() => { canales[id].oye = true; }),
        readValue: () => operacion(() => new DataView(Uint8Array.from(extra.bytes).buffer)),
        writeValueWithResponse: (bytes) => operacion(() => extra.escribir([...bytes])),
      });
    }
    aparato.gatt = {
      connected: false,
      connect: async () => {
        aparato.gatt.connected = true;
        return { getPrimaryService: async () => ({ getCharacteristic: async (id) => canales[id] ?? Promise.reject(new DOMException('no está', 'NotFoundError')) }) };
      },
      disconnect: () => {
        if (!aparato.gatt.connected) return;
        aparato.gatt.connected = false;
        falso.conMando = false;
        for (const canal of Object.values(canales)) canal.oye = false;
        aparato.dispatchEvent(new Event('gattserverdisconnected'));
      },
    };
    return aparato;
  };
  const obedecer = (bytes) => {
    const [codigo, bajo, alto] = bytes;
    falso.ordenes.push({ hora: performance.now(), codigo, vatios: codigo === 5 ? bajo + alto * 256 : undefined });
    if (!falso.contesta) return;
    let resultado = 1;
    if (falso.niega) resultado = 5;
    else if (codigo === 0) falso.conMando = true;
    else if (!falso.conMando) resultado = 5;
    else if (codigo === 5) falso.pedido = bajo + alto * 256;
    else if (codigo === 1) { falso.conMando = false; falso.pedido = null; }
    setTimeout(() => falso.rodillo.avisar(0x2ad9, [0x80, codigo, resultado]), 20);
  };
  falso.rodillo = crearAparato('KICKR FALSO', {
    indoor_bike_data: {}, 0x2ad9: { escribir: obedecer }, 0x2ada: {}, 0x2ad8: { bytes: [0, 0, 0xd0, 7, 1, 0] },
  });
  falso.pedales = crearAparato('ASSIOMA FALSO', { cycling_power_measurement: {} });
  const par = (n) => [Math.round(n) & 255, Math.round(n) >> 8];
  setInterval(() => {
    const meta = falso.cadencia ? falso.pedido ?? 120 : 0;
    falso.hechos = falso.cadencia ? falso.hechos + (meta - falso.hechos) * 0.12 : 0;
    if (!falso.rodillo.mudo) falso.rodillo.avisar('indoor_bike_data', [0x44, 0, 0, 0, ...par(falso.cadencia * 2), ...par(falso.hechos)]);
  }, 100);
  setInterval(() => { if (!falso.pedales.mudo) falso.pedales.avisar('cycling_power_measurement', [0, 0, ...par(falso.hechos * 1.06)]); }, 1000);
  Object.defineProperty(navigator, 'bluetooth', { configurable: true, value: {
    getAvailability: async () => true,
    requestDevice: async (o) => (o.optionalServices.includes('fitness_machine') ? falso.rodillo : falso.pedales),
  } });
}

const plano = (segundos, valor) => ({ tipo: 'constante', segundos, valor });
const ENTRENOS = [
  { id: 'corto', version: 1, nombre: 'Corto', carpeta: 'otros', unidad: 'w', bloques: [
    plano(20, 150), { tipo: 'series', repeticiones: 2, segundos: 12, valor: 300, descanso: { segundos: 8, valor: 100 } }] },
  { id: 'largo', version: 1, nombre: 'Largo', carpeta: 'otros', unidad: 'ftp', bloques: [plano(3600, 100), plano(60, 300)] },
];
const navegador = await chromium.launch();
const errores = [];
async function abrir({ manda = 'pedales', ftp = 200, ...opciones } = {}) {
  const p = await (await navegador.newContext({ viewport: { width: 1920, height: 950 }, deviceScaleFactor: capturas ? 2 : 1, ...opciones })).newPage();
  p.on('pageerror', (e) => errores.push(e.message));
  p.on('console', (m) => m.type() === 'error' && !/favicon|404/.test(m.text()) && errores.push(m.text()));
  await p.addInitScript(ponerFalsos);
  await p.addInitScript(([lista, quien, vatios]) => {
    localStorage.setItem('roadasturias.entrenos', lista);
    localStorage.setItem('roadasturias.manda', quien);
    if (vatios) localStorage.setItem('roadasturias.ftp', vatios);
  }, [JSON.stringify(ENTRENOS), manda, ftp]);
  await p.goto(`http://localhost:${servidor.address().port}/`);
  return p;
}
const texto = (p, id, esperado, timeout = 5000) =>
  p.waitForFunction(([i, e]) => new RegExp(e).test(document.getElementById(i).textContent), [id, esperado], { timeout })
    .catch(async () => assert.fail(`#${id}: esperaba /${esperado}/, hay «${await p.textContent(`#${id}`)}»\n${(await p.textContent('#registro')).split('\n').slice(-15).join('\n')}`));
const pedido = (p, min, max = min, timeout = 5000) =>
  p.waitForFunction(([a, b]) => falso.pedido >= a && falso.pedido <= b, [min, max], { timeout })
    .catch(async () => assert.fail(`al rodillo: esperaba de ${min} a ${max} W, hay ${await p.evaluate(() => falso.pedido)}`));
async function elegir(p, nombre) {
  await p.click('#elegir');
  if (nombre === 'Corto') await foto(p, 'lista');
  await p.click(`#entrenos-posibles button:has(strong:text-is("${nombre}"))`);
}
const conectar = async (p, ...claves) => {
  for (const clave of claves) { await p.click(`#conectar-${clave}`); await texto(p, `estado-${clave}`, 'Conectado'); }
};
const foto = (p, nombre) => capturas && p.screenshot({ path: join(capturas, `${nombre}.png`) });
const paso = (nombre) => console.log(`✓ ${nombre}`);

// Cada prueba va en su propia ventana, así que se hacen todas a la vez
const pruebas = [
  async () => {
    const p = await abrir({ ftp: null });
    await elegir(p, 'Largo');
    await texto(p, 'impedimento', 'falta tu FTP');
    assert.equal(await p.isDisabled('#empezar'), true);
    await p.click('#quitar-entreno');
    await conectar(p, 'pedales', 'rodillo');
    await p.click('#empezar');
    await texto(p, 'tiempo', '00:02');
    assert.deepEqual(await p.evaluate(() => falso.ordenes), []);
    paso('Sin FTP no deja empezar uno en %, y sin entreno el rodillo solo se lee');
    await p.close();
  },
  async () => {
    const p = await abrir();
    await elegir(p, 'Corto');
    await foto(p, 'elegido');
    await texto(p, 'impedimento', 'conectado el rodillo');
    await conectar(p, 'pedales', 'rodillo');
    await p.evaluate(() => { falso.cadencia = 0; });
    await p.click('#empezar');
    await texto(p, 'pista', 'Dale a los pedales');
    await pedido(p, 50);
    assert.deepEqual(await p.evaluate(() => falso.ordenes.slice(0, 2).map((o) => o.codigo)), [0, 7]);
    await p.waitForTimeout(1500);
    assert.equal(await p.textContent('#tramo-queda'), '00:20');
    await p.evaluate(() => { falso.cadencia = 90; });
    await pedido(p, 150, 150, 12000);
    await foto(p, 'en-marcha');
    paso('Pide el mando, espera a que se pedalee y sube hasta el objetivo');

    await texto(p, 'tramo-nombre', 'Serie 1 de 2', 25000);
    await pedido(p, 280, 300, 7000);
    await foto(p, 'serie');
    await texto(p, 'tramo-nombre', 'Descanso', 15000);
    await pedido(p, 90, 100, 4000);
    await p.click('#saltar');
    await texto(p, 'tramo-nombre', 'Serie 2 de 2');
    await p.click('#menos');
    await texto(p, 'intensidad', '^99 %$');
    await texto(p, 'objetivo', '^297$');
    await texto(p, 'tramo-nombre', 'Entreno hecho', 15000);
    await pedido(p, 50);
    await foto(p, 'hecho');
    await p.click('#parar');
    await p.waitForFunction(() => falso.ordenes.at(-1).codigo === 1);
    assert.match(await p.textContent('#registro'), /Rodaje tortura: pedidos \d+ W, hechos \d+ W en \d+ s/);
    paso('Series, descanso, saltar, intensidad y final. Al parar devuelve el mando');

    const { ordenes, solapes } = await p.evaluate(() => ({ ordenes: falso.ordenes.filter((o) => o.codigo === 5), solapes: falso.solapes }));
    assert.equal(solapes, 0);
    for (let i = 1; i < ordenes.length; i += 1) {
      const [a, b] = [ordenes[i - 1], ordenes[i]];
      assert.ok(b.vatios - a.vatios <= 60, `salto de ${a.vatios} a ${b.vatios} W`);
      if (b.vatios > a.vatios) assert.ok(b.hora - a.hora >= 450, `órdenes a ${b.hora - a.hora} ms`);
    }
    paso('Sin saltos bruscos hacia arriba, sin agobiar al rodillo y de una en una');
    await p.close();
  },
  async () => {
    const p = await abrir();
    await elegir(p, 'Largo');
    await conectar(p, 'pedales', 'rodillo');
    await p.click('#empezar');
    await pedido(p, 200, 200, 15000);
    await p.evaluate(() => { falso.cadencia = 40; });
    await texto(p, 'pista', 'Vas atrancado');
    await pedido(p, 94, 106);
    await foto(p, 'atrancado');
    await p.evaluate(() => { falso.cadencia = 0; });
    await pedido(p, 50);
    await texto(p, 'pista', 'Dale a los pedales');
    await p.evaluate(() => { falso.cadencia = 90; });
    await pedido(p, 180, 200, 15000);
    paso('Atrancado quita dureza, parado suelta, y al volver sube solo');

    await p.click('#pausar');
    await pedido(p, 50, 50, 1000);
    const quieto = await p.textContent('#tramo-queda');
    await p.waitForTimeout(1500);
    assert.equal(await p.textContent('#tramo-queda'), quieto);
    await p.click('#seguir');
    await pedido(p, 180, 200, 15000);
    paso('La pausa suelta al momento y el entreno no corre');
    await p.close();
  },
  async () => {
    const p = await abrir();
    await elegir(p, 'Largo');
    await conectar(p, 'pedales', 'rodillo');
    await p.click('#empezar');
    await pedido(p, 180, 200, 15000);
    await p.evaluate(() => { falso.pedales.mudo = true; });
    await texto(p, 'aviso', 'Se han perdido los pedales.*en pausa', 9000);
    await pedido(p, 50, 50, 1000);
    for (const id of ['aviso', 'parar']) {
      const { y, height } = await p.locator(`#${id}`).boundingBox();
      assert.ok(y >= 0 && y + height <= 950, `#${id} se sale de la pantalla`);
    }
    await foto(p, 'sin-pedales');
    await p.evaluate(() => { falso.pedales.mudo = false; });
    await texto(p, 'aviso', 'Han vuelto', 5000);
    await p.click('#seguir');
    await pedido(p, 180, 200, 15000);
    await p.evaluate(() => { falso.ordenes = []; falso.rodillo.gatt.disconnect(); });
    await texto(p, 'aviso', 'Se ha perdido el rodillo.*en pausa');
    assert.equal(await p.isVisible('#parar'), true);
    await p.waitForFunction(() => falso.ordenes.some((o) => o.vatios === 50), null, { timeout: 10000 });
    assert.deepEqual(await p.evaluate(() => falso.ordenes.map((o) => o.vatios ?? o.codigo)), [0, 7, 50]);
    await p.waitForTimeout(1500);
    assert.equal(await p.evaluate(() => falso.pedido), 50);
    await p.click('#seguir');
    await pedido(p, 180, 200, 15000);
    paso('Si se pierden los pedales o el rodillo, pausa, suelta y espera a Seguir');
    await p.close();
  },
  async () => {
    const p = await abrir();
    await elegir(p, 'Largo');
    await conectar(p, 'pedales', 'rodillo');
    await p.click('#empezar');
    await pedido(p, 180, 200, 15000);
    await p.evaluate(() => { falso.conMando = false; falso.pedido = 0; falso.rodillo.avisar(0x2ada, [0xff]); });
    await texto(p, 'aviso', 'dejado de obedecerme');
    await p.evaluate(() => { falso.niega = true; });
    await p.click('#seguir');
    await texto(p, 'aviso', 'no me deja mandar');
    assert.equal(await p.isVisible('#seguir'), true);
    await p.evaluate(() => { falso.niega = false; });
    await p.click('#seguir');
    await pedido(p, 180, 200, 15000);
    await p.evaluate(() => { falso.contesta = false; });
    await p.click('#mas', { clickCount: 5 });
    await texto(p, 'intensidad', '^105 %$');
    await texto(p, 'aviso', 'dejado de obedecerme', 14000);
    await p.evaluate(() => { falso.contesta = true; });
    await p.click('#seguir');
    await pedido(p, 190, 210, 15000);
    paso('Si otra aplicación coge el mando o el rodillo no contesta, avisa y pausa');

    await p.click('#saltar');
    await texto(p, 'objetivo', '^400$');
    await pedido(p, 370, 400, 15000);
    await p.click('#soltar-rodillo');
    await texto(p, 'estado-rodillo', 'Sin conectar');
    assert.deepEqual(await p.evaluate(() => falso.ordenes.slice(-2).map((o) => o.vatios ?? o.codigo)), [50, 1]);
    assert.equal(await p.isDisabled('#seguir'), true);
    assert.equal(await p.evaluate(() => falso.solapes), 0);
    paso('No pasa del tope, y al desconectar a mano antes suelta');
    await p.close();
  },
  async () => {
    const p = await abrir({ manda: 'rodillo' });
    await elegir(p, 'Largo');
    await conectar(p, 'rodillo');
    await p.click('#empezar');
    await pedido(p, 200, 200, 15000);
    await p.waitForTimeout(20000);
    assert.equal(await p.evaluate(() => falso.pedido), 200);
    paso('Si manda el rodillo, se le pide el objetivo tal cual');
    await p.close();
  },
  async () => {
    const p = await abrir({ viewport: { width: 390, height: 844 } });
    await p.click('#simular');
    await elegir(p, 'Corto');
    await p.click('#empezar');
    await texto(p, 'tramo-queda', '00:1\\d', 8000);
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    await foto(p, 'movil');
    await p.click('#piernas');
    await texto(p, 'pista', 'Dale a los pedales', 9000);
    paso('El simulador también hace entrenos, y cabe en el móvil');
    await p.close();
  },
  async () => {
    const p = await abrir();
    await elegir(p, 'Largo');
    await conectar(p, 'pedales', 'rodillo');
    await p.click('#empezar');
    await p.waitForFunction(() => Math.abs(Number(document.getElementById('vatios').textContent) - 200) <= 3 && falso.pedido < 194, null, { timeout: 45000 });
    paso('Corrige al rodillo para que sean los pedales los que marcan lo pedido');
    await p.close();
  },
];

try {
  // Con un número al final (0 a 7) se hace solo esa
  await Promise.all(pruebas.filter((_, i) => !process.argv[3] || Number(process.argv[3]) === i).map((prueba) => prueba()));
  assert.deepEqual(errores, []);
} finally {
  await navegador.close();
  servidor.close();
}
