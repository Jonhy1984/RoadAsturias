// Prueba los Zwift Play en Chromium: solo con las teclas que manda BikeControl, sin tocar el ratón.
// Uso: node pruebas/mandos.mjs [carpeta para capturas] [número de prueba]
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { ponerFalsos } from './falsos.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const raiz = new URL('..', import.meta.url).pathname;
const capturas = process.argv[2];
const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const servidor = createServer(async (peticion, respuesta) => {
  const ruta = decodeURIComponent(new URL(peticion.url, 'http://x').pathname);
  try {
    respuesta.writeHead(200, { 'content-type': tipos[extname(ruta) || '.html'] ?? 'application/octet-stream' }).end(await readFile(join(raiz, ruta === '/' ? 'index.html' : ruta)));
  } catch { respuesta.writeHead(404).end(); }
}).listen(0);
const navegador = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const errores = [];
const abrir = async () => {
  const p = await (await navegador.newContext({ viewport: { width: 1920, height: 950 }, locale: 'es-ES' })).newPage();
  p.on('pageerror', (e) => errores.push(e.message));
  await p.addInitScript(ponerFalsos);
  await p.addInitScript(() => {
    if (!localStorage.getItem('roadasturias.perfiles')) localStorage.setItem('roadasturias.perfiles', JSON.stringify([{ nombre: 'Uno', ftp: 200, manda: 'rodillo', peso: 70 }, { nombre: 'Dos', ftp: 150, manda: 'rodillo' }])); // inventados
  });
  await p.goto(`http://localhost:${servidor.address().port}/`);
  await p.waitForSelector('.persona-posible');
  return p;
};
const foto = (p, nombre) => capturas && p.screenshot({ path: join(capturas, `${nombre}.png`) });
const paso = (nombre) => console.log(`✓ ${nombre}`);
const donde = (p) => p.evaluate(() => document.body.dataset.pantalla);

/** Lo que tiene el marco: su id, o lo que pone. */
const marco = (p) => p.evaluate(() => {
  const paginas = [document, ...[...document.querySelectorAll('iframe')].map((f) => f.contentDocument)];
  const todos = paginas.flatMap((d) => [...d.querySelectorAll('[data-mando]')]);
  if (todos.length > 1) return `¡${todos.length} marcos!`;
  if (!todos.length) return null;
  const [e] = todos;
  const control = e.matches('label') ? e.querySelector('input, select') : e;
  return control.id || (control.name ? `${control.name}=${control.value}` : e.textContent.trim().replace(/\s+/g, ' '));
});
const espera = async (p, cual, timeout = 5000) => {
  const fin = Date.now() + timeout;
  for (;;) {
    const hay = await marco(p);
    if (cual instanceof RegExp ? cual.test(hay ?? '') : hay === cual) return;
    if (Date.now() > fin) assert.fail(`el marco está en «${hay}», y tenía que estar en ${cual}`);
    await p.waitForTimeout(50);
  }
};
const TECLAS = { arriba: 'ArrowUp', abajo: 'ArrowDown', izquierda: 'ArrowLeft', derecha: 'ArrowRight', A: 'Enter', B: 'b', Y: 'Y', mas: 'K', menos: 'i' };
const dar = async (p, ...botones) => { for (const b of botones) { await p.keyboard.press(TECLAS[b]); await p.waitForTimeout(60); } };
/** De la pantalla que se ve, no se queda ningún botón fuera del alcance de la cruceta. */
const seLlegaATodo = async (p, sitio) => assert.deepEqual(await p.evaluate(async () => (await import('./js/mandos/mandos.js')).sinCamino()), [], sitio);
/** Lleva el marco a un sitio con la cruceta, como lo haría cualquiera: hacia donde esté. */
const llevar = async (p, id) => {
  for (let i = 0; i < 40; i += 1) {
    if (await marco(p) === id) return;
    const hacia = await p.evaluate((cual) => {
      const caja = (e) => e.getBoundingClientRect();
      const meta = document.getElementById(cual) ?? document.querySelector(`[name="${cual.split('=')[0]}"][value="${cual.split('=')[1]}"]`);
      const [a, b] = [caja(document.querySelector('[data-mando]')), caja(meta.closest('label') ?? meta)];
      if (Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 4) return b.left > a.left ? 'derecha' : 'izquierda';
      return b.top > a.top ? 'abajo' : 'arriba';
    }, id);
    await dar(p, hacia);
  }
  assert.fail(`no se llega a ${id}: el marco se queda en «${await marco(p)}»`);
};
const numero = (p, id) => p.evaluate((i) => Number(document.getElementById(i).textContent.replace(/\D/g, '')), id);
const entrarYConectar = async (p) => {
  await dar(p, 'derecha');
  await espera(p, /Uno/);
  await dar(p, 'A');
  await espera(p, 'ir-ruta');
  await llevar(p, 'ir-conexiones');
  await dar(p, 'A');
  await espera(p, 'conectar-rodillo');
  await dar(p, 'A');
  await p.waitForFunction(() => /Conectado/.test(document.getElementById('estado-rodillo').textContent));
  assert.notEqual(await marco(p), 'soltar-rodillo');
};
const ponerVirtual = async (p) => {
  await llevar(p, 'cambio=virtual');
  await dar(p, 'A');
  await espera(p, 'cambio-guardar');
  await seLlegaATodo(p, 'cambio');
  await llevar(p, 'cambio-plato');
  await dar(p, 'A');
  await p.keyboard.type('50');
  await dar(p, 'A');
  await espera(p, 'cambio-plato');
  await llevar(p, 'cambio-guardar');
  await dar(p, 'A');
  await p.waitForSelector('#dialogo-cambio', { state: 'hidden' });
};

const pruebas = [
  async () => {
    const p = await abrir();
    assert.equal(await marco(p), null);
    await dar(p, 'derecha');
    await espera(p, /Uno/);
    await foto(p, 'mandos_portada');
    await seLlegaATodo(p, 'portada');
    await dar(p, 'A');
    assert.equal(await donde(p), 'menu');
    await espera(p, 'ir-ruta');
    await foto(p, 'mandos_menu');
    await seLlegaATodo(p, 'menú');
    // Correlativo: cada flecha, a lo de al lado, y con la contraria se vuelve a donde se estaba
    for (const [boton, cual] of [['derecha', 'ir-velodromo'], ['derecha', 'ir-velodromo'], ['izquierda', 'ir-ruta'], ['abajo', 'ir-indoor'], ['derecha', 'ir-entrenos'],
      ['arriba', 'ir-ruta'], ['abajo', 'ir-entrenos'], ['derecha', 'ir-conexiones'], ['derecha', 'ir-salidas'], ['arriba', 'ir-velodromo'], ['abajo', 'ir-salidas'],
      ['izquierda', 'ir-conexiones'], ['arriba', 'ir-velodromo'], ['izquierda', 'ir-ruta']]) {
      await dar(p, boton);
      assert.equal(await marco(p), cual, boton);
    }
    // Todas las puertas, de ida y de vuelta con B, y al volver se está en la misma
    for (const sitio of ['indoor', 'entrenos', 'conexiones', 'salidas']) {
      await llevar(p, `ir-${sitio}`);
      await dar(p, 'A');
      assert.equal(await donde(p), sitio);
      await p.waitForTimeout(400);
      assert.ok(await marco(p), `en ${sitio} hay marco`);
      await seLlegaATodo(p, sitio);
      await foto(p, `mandos_${sitio}`);
      await dar(p, 'B');
      assert.equal(await donde(p), 'menu', sitio);
      await espera(p, `ir-${sitio}`);
    }
    await dar(p, 'B');
    assert.equal(await donde(p), 'portada');
    paso('Con la cruceta, A y B se va a todas las pantallas del menú y se vuelve');
    await espera(p, /Uno/);
    await dar(p, 'A');
    await llevar(p, 'ir-ruta');
    await dar(p, 'A');
    await p.waitForSelector('#lista-rutas[open]');
    await espera(p, /./);
    const primera = await marco(p);
    assert.notEqual(primera, 'cerrar-rutas');
    await dar(p, 'abajo', 'abajo');
    assert.notEqual(await marco(p), primera);
    await foto(p, 'mandos_rutas');
    await seLlegaATodo(p, 'rutas');
    await dar(p, 'B');
    await p.waitForFunction(() => document.body.dataset.pantalla === 'menu');
    paso('En la lista de rutas se elige con la cruceta y B la cierra');
    // Con el ratón, el marco se va, e Intro y las letras siguen valiendo para escribir
    await p.click('#mis-datos');
    assert.equal(await marco(p), null);
    await p.fill('#ficha-nombre', '');
    await p.keyboard.type('Bikky');
    assert.equal(await p.inputValue('#ficha-nombre'), 'Bikky');
    await dar(p, 'abajo');
    await espera(p, /./);
    await seLlegaATodo(p, 'mis datos');
    await dar(p, 'B');
    await p.waitForSelector('#dialogo-quien', { state: 'hidden' });
    paso('En un campo de texto las letras se escriben, y con el ratón no hay marco');
    await p.close();
  },
  async () => {
    const p = await abrir();
    await entrarYConectar(p);
    await ponerVirtual(p);
    await llevar(p, 'dureza');
    await dar(p, 'A', 'izquierda', 'izquierda');
    assert.equal(await p.inputValue('#dureza'), '90');
    await foto(p, 'mandos_conexiones_dureza');
    await dar(p, 'derecha', 'arriba', 'B');
    assert.equal(await p.inputValue('#dureza'), '100');
    assert.equal(await donde(p), 'conexiones');
    await dar(p, 'B');
    await llevar(p, 'ir-indoor');
    await dar(p, 'A');
    await espera(p, 'empezar');
    paso('Conectar, poner el cambio virtual y la dureza, sin ratón');
    await dar(p, 'A');
    await p.waitForSelector('#pausar:visible');
    await espera(p, null);
    const marcha = await numero(p, 'marcha-cual');
    await dar(p, 'mas', 'mas', 'menos');
    assert.equal(await numero(p, 'marcha-cual'), marcha + 1);
    await p.keyboard.down('k');
    for (let i = 0; i < 5; i += 1) await p.keyboard.down('k');
    await p.keyboard.up('k');
    assert.equal(await numero(p, 'marcha-cual'), marcha + 2);
    await dar(p, 'arriba');
    assert.equal(await numero(p, 'marcha-cual'), marcha + 3);
    assert.equal(await marco(p), null);
    paso('Rodando libre las palas cambian de marcha, una por pulsación, y las flechas siguen como antes');
    await dar(p, 'B', 'B', 'B');
    assert.equal(await donde(p), 'indoor');
    assert.equal(await p.isVisible('#pausar'), true);
    await dar(p, 'A');
    await espera(p, 'pausar');
    await foto(p, 'mandos_rodando');
    await seLlegaATodo(p, 'rodando');
    await dar(p, 'B');
    await espera(p, null);
    assert.equal(await p.isVisible('#pausar'), true);
    await dar(p, 'A', 'A');
    await espera(p, 'seguir');
    await dar(p, 'B', 'B');
    assert.equal(await donde(p), 'indoor');
    assert.equal(await p.isVisible('#seguir'), true);
    await dar(p, 'A');
    await p.waitForSelector('#pausar:visible');
    await espera(p, null);
    paso('Atrás no saca de la rodada, ni en pausa, y con A se pausa y se sigue');
    await dar(p, 'A');
    await espera(p, 'pausar');
    await p.waitForTimeout(8500);
    assert.equal(await marco(p), null);
    await dar(p, 'A', 'derecha');
    await espera(p, 'parar');
    await dar(p, 'A');
    await p.waitForSelector('#final[open]');
    await espera(p, 'final-hacer');
    await foto(p, 'mandos_final');
    await seLlegaATodo(p, 'final');
    await llevar(p, 'final-descartar');
    await dar(p, 'A');
    await espera(p, 'no-descartar');
    await dar(p, 'B');
    await p.waitForSelector('#seguro-descartar', { state: 'hidden' });
    await dar(p, 'B');
    await p.waitForSelector('#final', { state: 'hidden' });
    assert.equal(await p.evaluate(async () => (await (await import('./js/salidas/almacen.js')).listar()).length), 1);
    paso('Parar y guardar con los mandos; el marco se quita solo y borrar pide dos veces');
    await p.close();
  },
  async () => {
    const p = await abrir();
    await entrarYConectar(p);
    await ponerVirtual(p);
    await dar(p, 'B');
    await llevar(p, 'ir-indoor');
    await dar(p, 'A');
    await llevar(p, 'elegir');
    await dar(p, 'A');
    await p.waitForSelector('#lista-entrenos[open]');
    await p.waitForFunction(() => document.querySelector('.posibles [data-mando]'));
    await dar(p, 'A');
    await p.waitForSelector('#entreno:visible');
    await llevar(p, 'empezar');
    await dar(p, 'A');
    await p.waitForSelector('#ahora:visible');
    await p.waitForFunction(() => document.getElementById('marcha').classList.contains('sin-efecto'));
    const marcha = await numero(p, 'marcha-cual');
    await dar(p, 'mas', 'mas', 'mas', 'menos');
    assert.equal(await numero(p, 'intensidad'), 102);
    assert.equal(await numero(p, 'marcha-cual'), marcha);
    paso('En un entreno las palas suben y bajan la intensidad y no tocan la marcha');
    await dar(p, 'A', 'A');
    await espera(p, 'seguir');
    await p.evaluate(() => { falso.rodillo.mudo = true; });
    await p.waitForFunction(() => document.getElementById('seguir').disabled, null, { timeout: 15000 });
    await p.waitForTimeout(500);
    assert.equal(await marco(p), 'seguir');
    paso('Si se corta el rodillo, el marco no se va solo a Parar');
    await p.close();
  },
  async () => {
    const p = await abrir();
    await entrarYConectar(p);
    await dar(p, 'B');
    await llevar(p, 'ir-velodromo');
    await dar(p, 'A');
    await p.waitForSelector('body.velodromo', { timeout: 60000 });
    await espera(p, 'empezar');
    const antes = await p.textContent('#camara');
    await dar(p, 'Y');
    assert.notEqual(await p.textContent('#camara'), antes);
    await foto(p, 'mandos_velodromo');
    await seLlegaATodo(p, 'velódromo');
    await llevar(p, 'carrera');
    await dar(p, 'A');
    await p.waitForSelector('#carrera-elegir:visible');
    await llevar(p, 'carrera-tipo=puntuacion');
    await dar(p, 'A');
    assert.equal(await p.isChecked('[value=puntuacion]'), true);
    await foto(p, 'mandos_carrera');
    await seLlegaATodo(p, 'carrera');
    await dar(p, 'B');
    await p.waitForSelector('#carrera-elegir', { state: 'hidden' });
    assert.equal(await donde(p), 'velodromo');
    await dar(p, 'B');
    assert.equal(await donde(p), 'menu');
    paso('En el velódromo la Y cambia de cámara, y se elige carrera');
    await p.close();
  },
  async () => {
    const p = await abrir();
    await entrarYConectar(p);
    await dar(p, 'B');
    await llevar(p, 'ir-ruta');
    await dar(p, 'A');
    await p.waitForFunction(() => document.querySelector('.posibles [data-mando]'));
    for (let i = 0; i < 40 && !/^Rodar libre/.test(await marco(p)); i += 1) await dar(p, 'arriba');
    if (!/^Rodar libre/.test(await marco(p))) for (let i = 0; i < 4 && !/^Rodar libre/.test(await marco(p)); i += 1) await dar(p, 'izquierda');
    await espera(p, /^Rodar libre/);
    await dar(p, 'A');
    await p.waitForSelector('#ruta:not([hidden])');
    await p.waitForTimeout(300);
    if (!await marco(p)) await dar(p, 'abajo');
    await espera(p, 'ir-carretera');
    await seLlegaATodo(p, 'ruta');
    await llevar(p, 'ruta-desde');
    await dar(p, 'A', 'abajo', 'A');
    await p.waitForFunction(() => document.getElementById('ruta-desde').selectedIndex === 1 && !document.getElementById('ruta-desde').disabled);
    await foto(p, 'mandos_ruta');
    await llevar(p, 'ir-carretera');
    await dar(p, 'A');
    await p.waitForSelector('body.en-ruta', { timeout: 120000 });
    await espera(p, 'empezar');
    await dar(p, 'A');
    await p.waitForSelector('#cruce button', { timeout: 60000 });
    // El dibujo en 3D va tan despacio aquí que el programa lo toma por un corte y pausa: se le da a Seguir
    const rodando = async () => {
      for (let i = 0; i < 10; i += 1) {
        await p.waitForTimeout(500);
        if (await p.isVisible('#pausar')) return;
        if (!await marco(p)) await dar(p, 'abajo');
        await llevar(p, 'seguir');
        await dar(p, 'A');
      }
      assert.fail('no hay forma de seguir rodando');
    };
    await rodando();
    const marcada = () => p.evaluate(() => [...document.querySelectorAll('#cruce button')].findIndex((b) => b.getAttribute('aria-pressed') === 'true'));
    const elegirSalida = async (boton, cual) => {
      for (let i = 0; i < 8 && await marcada() !== cual; i += 1) { await rodando(); await dar(p, boton); }
      assert.equal(await marcada(), cual, `${boton}: ${await p.innerText('#cruce')}`);
    };
    await rodando();
    await dar(p, 'derecha', 'derecha');
    await elegirSalida('izquierda', 0);
    await elegirSalida('derecha', 1);
    await rodando();
    assert.equal(await marco(p), null);
    const antes = await p.textContent('#camara-carretera');
    await dar(p, 'Y');
    assert.notEqual(await p.textContent('#camara-carretera'), antes);
    await dar(p, 'Y');
    await rodando();
    await dar(p, 'B');
    assert.equal(await p.evaluate(() => document.body.classList.contains('en-ruta')), true);
    await dar(p, 'A');
    await espera(p, 'pausar');
    await foto(p, 'mandos_carretera');
    await seLlegaATodo(p, 'carretera');
    paso('En la carretera, los lados eligen en la rotonda, la Y cambia de vista y B no saca de ella');
    await p.close();
  },
];

try {
  const una = Number(process.argv[3]);
  for (const prueba of una ? [pruebas[una - 1]] : pruebas) await prueba();
  assert.deepEqual(errores, []);
} finally {
  await navegador.close();
  servidor.close();
}
