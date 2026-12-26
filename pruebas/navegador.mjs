// Prueba la página entera en Chromium con un Bluetooth falso. Necesita Playwright.
// Uso: node pruebas/navegador.mjs [carpeta para capturas]
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { irA, parar } from './falsos.mjs';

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

// Un navigator.bluetooth de mentira: window.falso permite cortar, callar y rechazar conexiones
function ponerBluetoothFalso() {
  const falso = { aparatos: {}, peticiones: [] };
  window.falso = falso;
  const crear = (nombre, servicios) => {
    const aparato = new EventTarget();
    const canales = {};
    Object.assign(aparato, { name: nombre, servicios, rechazar: 0, conexiones: 0, canales, mudo: false, sordo: false });
    aparato.gatt = {
      connected: false,
      async connect() {
        aparato.conexiones += 1;
        if (aparato.lento) await new Promise((listo) => setTimeout(listo, aparato.lento));
        if (aparato.rechazar > 0) { aparato.rechazar -= 1; throw new DOMException('Connection failed', 'NetworkError'); }
        aparato.gatt.connected = true;
        return {
          async getPrimaryService(s) {
            if (!servicios[s]) throw new DOMException(`No Services matching ${s}`, 'NotFoundError');
            return { async getCharacteristic(c) {
              const canal = new EventTarget();
              canal.startNotifications = async () => { canales[c] = canal; };
              return canal;
            } };
          },
        };
      },
      disconnect() { aparato.caer(); },
    };
    aparato.caer = () => {
      if (!aparato.gatt.connected) return;
      aparato.sordo = false; // solo se le pasa cortando de verdad
      aparato.gatt.connected = false;
      for (const c of Object.keys(canales)) delete canales[c];
      aparato.dispatchEvent(new Event('gattserverdisconnected'));
    };
    setInterval(() => {
      if (aparato.mudo || aparato.sordo) return;
      for (const [c, canal] of Object.entries(canales)) {
        canal.value = new DataView(Uint8Array.from(Object.values(servicios).find((s) => s[c])[c]).buffer);
        canal.dispatchEvent(new Event('characteristicvaluechanged'));
      }
    }, 250);
    return aparato;
  };
  falso.aparatos.rodillo = crear('KICKR CORE FALSO', {
    fitness_machine: { indoor_bike_data: [0x44, 0, 0x4e, 0x0c, 0xb4, 0, 0xfa, 0] }, // 250 W, 90 rpm
    cycling_power: { cycling_power_measurement: [0, 0, 0x0a, 0] }, // 10 W: no debe ganar a la anterior
  });
  falso.aparatos.pedales = crear('ASSIOMA FALSO', {
    cycling_power: { cycling_power_measurement: [0, 0, 0x04, 0x01] }, // 260 W, sin cadencia
  });
  falso.aparatos.pulso = crear('BANDA FALSA', { heart_rate: { heart_rate_measurement: [0x06, 141] } });
  Object.defineProperty(navigator, 'bluetooth', { configurable: true, value: {
    getAvailability: async () => true,
    async requestDevice(opciones) {
      falso.peticiones.push(opciones);
      if (falso.cancelar) throw new DOMException('User cancelled the requestDevice() chooser.', 'NotFoundError');
      const pide = (s) => opciones.optionalServices.includes(s);
      return falso.aparatos[pide('heart_rate') ? 'pulso' : pide('fitness_machine') ? 'rodillo' : 'pedales'];
    },
  } });
}

const navegador = await chromium.launch();
async function abrir({ falso = true, ...opciones } = {}) {
  const pagina = await navegador.newPage({ viewport: { width: 1920, height: 950 }, ...opciones });
  pagina.errores = [];
  pagina.on('pageerror', (e) => pagina.errores.push(e.message));
  pagina.on('console', (m) => m.type() === 'error' && !/favicon|404/.test(m.text()) && pagina.errores.push(m.text()));
  await pagina.addInitScript(falso ? ponerBluetoothFalso : () => Object.defineProperty(navigator, 'bluetooth', { value: undefined }));
  await pagina.goto(direccion);
  return pagina;
}
const texto = (pagina, id, esperado, timeout = 5000) =>
  pagina.waitForFunction(([i, e]) => new RegExp(e).test(document.getElementById(i).textContent), [id, esperado], { timeout })
    .catch(async () => assert.fail(`#${id}: esperaba /${esperado}/, hay «${await pagina.textContent(`#${id}`)}»`));
const foto = (pagina, nombre) => capturas && pagina.screenshot({ path: join(capturas, `${nombre}.png`) });
const paso = (nombre) => console.log(`✓ ${nombre}`);

try {
  let p = await abrir();
  await irA(p, 'conexiones');
  assert.equal(await p.isDisabled('#empezar'), true);
  await foto(p, 'inicio');
  await p.evaluate(() => { falso.cancelar = true; });
  await p.click('#conectar-rodillo');
  await texto(p, 'estado-rodillo', 'Sin conectar');
  assert.equal(await p.isVisible('#aviso'), false);
  await p.evaluate(() => { falso.cancelar = false; });
  paso('Cerrar la ventana sin elegir no da error');

  await p.check('[name=manda][value=rodillo]', { force: true });
  assert.equal(await p.isVisible('#conectar-pedales'), false);
  await p.click('#conectar-rodillo');
  await p.click('#conectar-pulso');
  await texto(p, 'vatios', '^250$');
  await texto(p, 'cadencia', '^90$');
  await texto(p, 'pulso', '^141$');
  paso('Se ven los tres datos');

  await irA(p, 'indoor');
  await p.click('#empezar');
  await texto(p, 'tiempo', '00:0[2-9]');
  await foto(p, 'en-marcha');
  await p.evaluate(() => { falso.aparatos.rodillo.rechazar = 1; falso.aparatos.rodillo.caer(); });
  await texto(p, 'aviso', 'Se ha perdido el rodillo.*en pausa');
  await texto(p, 'vatios', '^--$');
  assert.equal(await p.isVisible('#parar'), true);
  assert.equal(await p.isDisabled('#seguir'), true);
  await foto(p, 'corte');
  const parado = await p.textContent('#tiempo');
  await texto(p, 'aviso', 'Ha vuelto el rodillo', 8000);
  assert.equal(await p.textContent('#tiempo'), parado);
  await texto(p, 'vatios', '^250$');
  assert.equal(await p.textContent('#cortes'), '1');
  paso('Un corte avisa, pausa y se reconecta solo tras un intento fallido');

  await p.click('#seguir');
  await p.evaluate(() => { falso.aparatos.pulso.sordo = true; });
  await texto(p, 'aviso', 'Se ha perdido la banda.*en pausa', 9000);
  assert.equal(await p.textContent('#vatios'), '250');
  await p.click('#seguir');
  await texto(p, 'tiempo', '00:(0[5-9]|1)', 9000);
  await p.waitForFunction(() => falso.aparatos.pulso.conexiones === 2, null, { timeout: 20000 });
  await texto(p, 'pulso', '^141$');
  assert.equal(await p.textContent('#cortes'), '2');
  paso('Una banda muda cuenta como corte, deja seguir sin ella y se corta y se conecta sola, como a mano');

  await irA(p, 'conexiones');
  assert.equal(await p.isVisible('#parar'), true);
  await p.check('[name=manda][value=pedales]', { force: true });
  await texto(p, 'vatios', '^--$'); // aún sin conectar: no se cuelan los del rodillo
  assert.equal(await p.isVisible('#seguir'), true);
  assert.equal(await p.isDisabled('#seguir'), true);
  await p.click('#conectar-pedales');
  await texto(p, 'vatios', '^260$');
  await p.click('#seguir');
  await texto(p, 'origen-vatios', 'de los pedales');
  await texto(p, 'comparar', 'el rodillo marca 250');
  await texto(p, 'cadencia', '^90$');
  await texto(p, 'origen-cadencia', 'del rodillo');
  assert.equal(await p.evaluate(() => falso.peticiones.at(-1).exclusionFilters[0].namePrefix), 'KICKR');
  await foto(p, 'pedales');
  paso('Con pedales mandan sus vatios, y se ve de dónde sale cada dato');

  await p.evaluate(() => { falso.aparatos.pedales.rechazar = 1; falso.aparatos.pedales.caer(); });
  await texto(p, 'aviso', 'Se han perdido los pedales.*en pausa');
  assert.equal(await p.textContent('#vatios'), '--');
  assert.equal(await p.isDisabled('#seguir'), true);
  await foto(p, 'corte-pedales');
  await texto(p, 'vatios', '^260$', 8000);
  await p.click('#seguir');
  assert.equal(await p.textContent('#cortes'), '3');
  await p.click('#soltar-pedales');
  await texto(p, 'vatios', '^--$');
  await p.click('#conectar-pedales');
  await texto(p, 'vatios', '^260$');
  await p.check('[name=manda][value=rodillo]', { force: true });
  await texto(p, 'vatios', '^250$');
  assert.equal(await p.evaluate(() => falso.aparatos.pedales.gatt.connected), false);
  await texto(p, 'origen-vatios', 'del rodillo');
  paso('Si se cortan los pedales no se cuelan los vatios del rodillo, salvo que se elija el rodillo');

  await p.click('#soltar-rodillo');
  await texto(p, 'estado-rodillo', 'Sin conectar');
  assert.equal(await p.textContent('#cortes'), '3');
  await p.waitForTimeout(1500);
  assert.equal(await p.evaluate(() => falso.aparatos.rodillo.gatt.connected), false);
  await parar(p);
  await texto(p, 'aviso', 'Salida guardada: 00:\\d\\d rodados, 3 cortes');
  paso('Desconectar a mano no cuenta como corte ni se reconecta');

  assert.match(await p.textContent('#registro'), /CORTE de los pedales.*\(con vatios desde hacía \d+\.\d s, \d+\.\d s de enlace, \d+ datos, último hace \d+\.\d s, mayor hueco anterior \d+\.\d s\)/);
  paso('El informe cuenta cómo iba la señal antes de cada corte');

  await p.evaluate(() => { falso.aparatos.rodillo.lento = 1500; });
  await p.click('#conectar-rodillo');
  await texto(p, 'estado-rodillo', 'Conectando');
  await p.click('#soltar-rodillo');
  await p.waitForTimeout(2200);
  assert.equal(await p.evaluate(() => falso.aparatos.rodillo.gatt.connected), false);
  assert.match(await p.textContent('#estado-rodillo'), /Sin conectar/);
  await p.evaluate(() => { falso.aparatos.rodillo.lento = 0; });
  paso('Desconectar a media conexión no deja el rodillo enganchado');

  await p.evaluate(() => { falso.aparatos.rodillo.rechazar = 3; });
  await p.click('#todos-rodillo');
  await texto(p, 'aviso', 'No he podido conectar el rodillo', 9000);
  assert.equal(await p.evaluate(() => falso.peticiones.at(-1).acceptAllDevices), true);
  await p.click('#conectar-rodillo');
  await texto(p, 'vatios', '^250$');
  await p.reload();
  assert.equal(await p.isChecked('[name=manda][value=rodillo]'), true);
  assert.deepEqual(p.errores, []);
  paso('Tras tres intentos fallidos se explica, y se puede volver a probar');

  // La página se ha vuelto a abrir: el informe de antes sigue ahí
  await irA(p, 'conexiones');
  await p.click('summary:text-is("Detalles técnicos")');
  assert.equal(await p.locator('#que-informe option').count(), 2);
  assert.doesNotMatch(await p.textContent('#registro'), /CORTE/);
  await p.selectOption('#que-informe', '0');
  await texto(p, 'registro', 'CORTE de los pedales');
  await foto(p, 'informe');
  await p.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await p.click('#copiar');
  await texto(p, 'copiar', 'Copiado');
  assert.match(await p.evaluate(() => navigator.clipboard.readText()), /^RoadAsturias Versión [\d.]+\nMozilla.*\n\d+:\d\d:\d\d  [^]*CORTE de los pedales/);
  await p.selectOption('#que-informe', '');
  assert.doesNotMatch(await p.textContent('#registro'), /CORTE/);
  paso('El informe se guarda solo, y tras cerrar la página se puede copiar el de la vez anterior');
  await p.close();

  p = await abrir({ falso: false });
  await irA(p, 'conexiones');
  await p.click('#conectar-rodillo');
  await texto(p, 'aviso', 'Abre la página en Chrome');
  await p.click('#simular');
  await texto(p, 'vatios', '^\\d{3}$');
  await texto(p, 'pulso', '^\\d{2,3}$');
  await irA(p, 'indoor');
  await p.click('#empezar');
  await p.click('#cortar');
  await texto(p, 'aviso', 'Se han perdido los pedales');
  await foto(p, 'simulador');
  await texto(p, 'aviso', 'Han vuelto', 10000);
  await p.click('#salir-simulado');
  await texto(p, 'vatios', '^--$');
  assert.deepEqual(p.errores, []);
  paso('Sin Bluetooth se explica, y el simulador funciona');
  await p.close();

  p = await abrir({ viewport: { width: 390, height: 844 } });
  await irA(p, 'conexiones');
  assert.equal(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  await p.click('#conectar-rodillo');
  await texto(p, 'comparar', '250');
  assert.deepEqual(await p.evaluate(() => Object.keys(falso.aparatos.rodillo.canales)), ['indoor_bike_data']);
  assert.equal(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  await foto(p, 'movil');
  paso('Cabe en el móvil');
  await p.close();

  p = await abrir();
  await irA(p, 'conexiones');
  await p.evaluate(() => { falso.aparatos.rodillo.servicios.fitness_machine.indoor_bike_data[4] = 0; });
  await p.click('#conectar-rodillo');
  await texto(p, 'registro', 'hay vatios sin cadencia', 9000);
  await p.waitForFunction(() => Object.keys(falso.aparatos.rodillo.canales).length === 2);
  await p.evaluate(() => { falso.aparatos.rodillo.servicios.fitness_machine.indoor_bike_data.fill(0, 6); falso.aparatos.rodillo.servicios.cycling_power.cycling_power_measurement[2] = 0; });
  await texto(p, 'registro', 'deja de marcar vatios');
  await p.evaluate(() => falso.aparatos.rodillo.caer());
  await texto(p, 'registro', 'CORTE de el rodillo.*sin vatios desde hacía');
  await p.waitForFunction(() => Object.keys(falso.aparatos.rodillo.canales).length === 2);
  assert.deepEqual(p.errores, []);
  paso('Al rodillo se le pide una sola fuente, y la de reserva solo si falta la cadencia');
  await p.close();

  p = await abrir();
  await irA(p, 'conexiones');
  assert.equal(await p.isVisible('#ritmo'), false);
  await p.click('#conectar-rodillo');
  await texto(p, 'ritmo-texto', 'rodillo fluido');
  await foto(p, 'fluido');
  for (const [pausa, espera] of [[1600, 'a tirones'], [3200, 'con huecos']]) {
    await p.evaluate(() => { falso.aparatos.rodillo.mudo = true; });
    await texto(p, 'ritmo-texto', espera, pausa + 1500);
    await p.evaluate(() => { falso.aparatos.rodillo.mudo = false; });
  }
  await foto(p, 'huecos');
  assert.match(await p.textContent('#registro'), /Ritmo: rodillo con huecos \(hueco de \d\.\d s\)/);
  await p.evaluate(() => { falso.aparatos.rodillo.mudo = true; });
  await texto(p, 'ritmo-texto', 'sin datos', 8000);
  assert.match(await p.textContent('#registro'), /últimos 20 s: (\d+ ){15}0 0 0 0 0/);
  assert.deepEqual(p.errores, []);
  paso('El icono y el informe dicen si los datos del rodillo llegan seguidos');
} finally {
  await navegador.close();
  servidor.close();
}
