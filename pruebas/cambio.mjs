// Prueba el cambio virtual y la dureza en Chromium, con un rodillo y unos pedales falsos que obedecen órdenes.
// Uso: node pruebas/cambio.mjs [carpeta para capturas] [número de prueba]
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { irA, parar, ponerFalsos } from './falsos.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const raiz = new URL('..', import.meta.url).pathname;
const capturas = process.argv[2];
const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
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
  const antes = await p.evaluate(() => document.body.dataset.pantalla);
  await irA(p, 'conexiones');
  for (const clave of ['pedales', 'rodillo']) { await p.click(`#conectar-${clave}`); await texto(p, `estado-${clave}`, 'Conectado'); }
  if (antes === 'ruta') await irA(p, 'ruta');
};
const elegir = async (p, nombre, desde) => {
  await irA(p, 'ruta');
  await p.click(`#rutas-posibles button:has(strong:text-is("${nombre}"))`);
  await p.waitForSelector('#ruta:not([hidden])');
  if (desde) await p.selectOption('#ruta-desde', await p.evaluate((n) => [...document.querySelectorAll('#ruta-desde option')].find((o) => o.text.startsWith(n)).value, desde));
};
const foto = (p, nombre) => capturas && p.screenshot({ path: join(capturas, `${nombre}.png`) });
const paso = (nombre) => console.log(`✓ ${nombre}`);
const ordenes = (p, codigo) => p.evaluate((c) => falso.ordenes.filter((o) => o.codigo === c), codigo);

const cuesta = (p, min, max, timeout = 15000) => p.waitForFunction(([a, b]) => falso.cuesta !== null && falso.cuesta >= a && falso.cuesta <= b, [min, max], { timeout })
  .catch(async () => assert.fail(`al rodillo: esperaba de ${min} a ${max} %, hay ${await p.evaluate(() => falso.cuesta)}`));
/** La cuesta que lleva el rodillo cuando deja de moverse. */
const asentada = async (p) => {
  let antes;
  for (;;) {
    const ahora = await p.evaluate(() => falso.cuesta);
    if (ahora === antes) return ahora;
    antes = ahora;
    await p.waitForTimeout(1500);
  }
};
const ponerVirtual = async (p, ficha = {}) => {
  await irA(p, 'conexiones');
  await p.click('label:has([name=cambio][value=virtual])');
  if (ficha.propio) {
    await p.click('label:has([name=cambio-tipo][value=propio])');
    await p.fill('#cambio-platos', ficha.propio[0]);
    await p.fill('#cambio-pinones', ficha.propio[1]);
  }
  await p.fill('#cambio-plato', '50');
};

/** Los botones de los lados no tapan nada de lo que se ve ni se salen. */
const sinPisar = async (p, donde) => assert.deepEqual(await p.evaluate(() => {
  // Con una rotonda de seis salidas, que es lo que más ocupa
  const cruce = document.getElementById('cruce');
  const estaba = [cruce.hidden, cruce.innerHTML];
  cruce.hidden = false;
  document.getElementById('cruce-opciones').innerHTML = '<button><i></i><strong>La Madera</strong><small>a 12 km</small></button>'.repeat(6);
  const cajas = '#ruta, #cruce, #minimapa, #fantasma, .esquina button, .mandos button, #simulado, .intensidad, .numeros, #tiempo, .recorrido';
  const ver = (e) => e.checkVisibility() && e.getBoundingClientRect().width > 1;
  const pisados = [...document.querySelectorAll('#marchas-lado button')].flatMap((boton) => {
    const a = boton.getBoundingClientRect();
    if (a.width < 48 || a.left < 0 || a.right > innerWidth || a.bottom > innerHeight) return ['fuera de su sitio'];
    return [...document.querySelectorAll(cajas)].filter((e) => {
      const b = e.getBoundingClientRect();
      return ver(e) && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
    }).map((e) => `${boton.textContent} pisa ${e.id || e.textContent}`);
  });
  [cruce.hidden, cruce.innerHTML] = estaba;
  return pisados;
}), [], donde);
/** También con las barras del navegador, que quitan alto. */
const sinPisarNunca = async (p, donde) => {
  const { width, height } = p.viewportSize();
  for (const alto of [height, height - (width < height ? 150 : 82)]) {
    await p.setViewportSize({ width, height: alto });
    await sinPisar(p, `${donde}, ${alto} de alto`);
  }
  await p.setViewportSize({ width, height });
};

const pruebas = [
  async () => {
    const p = await abrir();
    await irA(p, 'conexiones');
    assert.equal(await p.isChecked('[name=cambio][value=normal]'), true);
    await texto(p, 'dureza-cuanta', '^100 %$');
    await foto(p, 'conexiones');
    await p.click('label:has([name=cambio][value=virtual])');
    await texto(p, 'cambio-resumen', '^24 marchas: la más blanda, 0,75; la más dura, 5,49');
    await p.click('#cambio-guardar');
    await texto(p, 'cambio-pega', 'Falta el plato');
    await foto(p, 'ficha');
    await p.click('#cerrar-cambio');
    // El navegador avisa de que el cuadro se ha cerrado un instante después
    await p.waitForFunction(() => document.querySelector('[name=cambio][value=normal]').checked, null, { timeout: 5000 });
    await ponerVirtual(p, { propio: ['52, 36', '11-34'] });
    await texto(p, 'cambio-resumen', 'uno a uno');
    await p.fill('#cambio-pinones', '11, 13, 15, 17, 19, 21, 24, 28');
    await texto(p, 'cambio-resumen', '36×28; la más dura, 52×11');
    await foto(p, 'ficha_propio');
    await p.click('#cambio-guardar');
    await foto(p, 'conexiones_virtual');
    await p.reload();
    await irA(p, 'conexiones');
    assert.equal(await p.isChecked('[name=cambio][value=virtual]'), true);
    // Ni la copia de seguridad ni Drive se lo llevan
    assert.equal(await p.evaluate(() => Object.keys(localStorage).some((k) => k.startsWith('roadasturias.') && /cambio|dureza/.test(k + localStorage[k]))), false);
    await p.click('label:has([name=cambio][value=normal])');
    await irA(p, 'indoor');
    assert.equal(await p.isVisible('#marcha'), false);
    await irA(p, 'conexiones');
    await p.click('label:has([name=cambio][value=virtual])');
    assert.equal(await p.isVisible('#dialogo-cambio'), false);
    paso('Se elige normal o virtual, se ponen las marchas, se guarda en este ordenador y se vuelve de uno a otro sin repetirlas');
    await p.close();
  },
  async () => {
    const p = await abrir();
    await conectar(p);
    await ponerVirtual(p);
    await p.click('#cambio-guardar');
    await elegir(p, 'La Madera', 'Zona de curvas');
    await p.click('#empezar');
    await cuesta(p, 0.1, 16);
    const blanda = await asentada(p);
    await foto(p, 'datos_virtual');
    for (let i = 0; i < 3; i += 1) await p.keyboard.press('ArrowUp');
    await texto(p, 'marcha-cual', '^15$');
    await cuesta(p, blanda + 1, 16, 3000);
    await p.click('#marcha-menos');
    await p.keyboard.press('-');
    await p.keyboard.press('ArrowDown');
    await texto(p, 'marcha-cual', '^12$');
    await cuesta(p, -10, blanda + 0.6, 3000);
    await p.keyboard.press('ArrowLeft');
    await texto(p, 'marcha-cual', '^12$');
    paso('En una carretera las flechas y los botones cambian la dureza en menos de 3 segundos, y las de los lados no');
    await irA(p, 'conexiones');
    assert.equal(await p.isDisabled('[name=cambio][value=normal]'), true);
    await p.fill('#dureza', '0');
    await texto(p, 'dureza-ejemplo', 'como si fuera llano');
    await cuesta(p, -10, blanda - 1, 8000);
    await irA(p, 'ruta');
    await texto(p, 'marcha-cual', '^12$');
    await p.click('#pausar');
    await p.waitForFunction(() => falso.cuesta <= 0, null, { timeout: 1000 });
    await parar(p);
    await p.waitForFunction(() => falso.ordenes.at(-1).codigo === 1);
    assert.match(await p.textContent('#registro'), /Cambio virtual: 6 cambios, acaba en la 12 de 24/);
    assert.equal(await p.evaluate(() => falso.solapes), 0);
    paso('La dureza se cambia rodando sin perder la marcha, la pausa suelta y al parar devuelve el mando');
    await p.close();
  },
  async () => {
    const p = await abrir();
    await conectar(p);
    await p.fill('#dureza', '50');
    await texto(p, 'dureza-ejemplo', 'del 10 % se nota como una del 5 %');
    await elegir(p, 'La Madera', 'Zona de curvas');
    await p.click('#empezar');
    await cuesta(p, 1.8, 1.9);
    await p.waitForTimeout(2000);
    await cuesta(p, 1.8, 1.9, 1000);
    await texto(p, 'ruta-pendiente', '^3,[67]$');
    await parar(p);
    assert.match(await p.textContent('#registro'), /Dureza del rodillo al 50 %/);
    paso('Con el cambio normal, la dureza al 50 % deja la cuesta en la mitad y en pantalla sigue la de verdad');
    await p.close();
  },
  async () => {
    const p = await abrir();
    await conectar(p);
    await ponerVirtual(p);
    await p.click('#cambio-guardar');
    await irA(p, 'indoor');
    await p.click('#empezar');
    await cuesta(p, -5, -0.1);
    for (let i = 0; i < 8; i += 1) await p.keyboard.press('+');
    await cuesta(p, 1, 16, 5000);
    await parar(p);
    assert.deepEqual(await ordenes(p, 5), []);
    paso('Sin ruta ni entreno las marchas también pesan, en llano');
    await p.evaluate(() => { falso.ordenes.length = 0; });
    await p.click('#elegir');
    await p.click('#entrenos-posibles button');
    await p.click('#empezar');
    await texto(p, 'marcha-desarrollo', 'manda el entreno');
    await p.keyboard.press('ArrowUp');
    await p.waitForTimeout(3000);
    assert.deepEqual(await ordenes(p, 17), []);
    assert.ok((await ordenes(p, 5)).length > 0);
    await parar(p);
    paso('En un entreno por vatios la marcha no manda nada');
    await p.close();
  },
  async () => {
    const p = await abrir();
    await conectar(p);
    await ponerVirtual(p);
    await p.click('#cambio-guardar');
    await irA(p, 'velodromo');
    await p.click('#carrera');
    await p.waitForFunction(() => !document.getElementById('carrera-salir').disabled, null, { timeout: 60000 });
    await p.click('#carrera-salir');
    await p.waitForSelector('#carrera-marcador:not([hidden])');
    await texto(p, 'tiempo', '00:0[3-9]', 30000);
    assert.equal(await p.isVisible('#carrera-marcador'), true);
    assert.doesNotMatch(await p.textContent('#registro'), /abandonada/);
    assert.ok((await ordenes(p, 17)).length > 0);
    await foto(p, 'velodromo');
    paso('En el velódromo se corre con el cambio virtual');
    await p.close();
  },
  async () => {
    for (const [nombre, viewport] of [['pc', { width: 1920, height: 950 }], ['movil', { width: 412, height: 892 }], ['tumbado', { width: 843, height: 412 }]]) {
      const p = await abrir({ falsos: false, viewport, hasTouch: nombre !== 'pc' });
      await irA(p, 'conexiones');
      await p.click('#simular');
      await ponerVirtual(p);
      await p.click('#cambio-guardar');
      if (nombre === 'movil') await foto(p, 'conexiones_movil');
      await elegir(p, 'La Madera');
      await p.click('#ir-carretera');
      await p.waitForSelector('body.en-ruta', { timeout: 90000 });
      await p.click('#empezar');
      await texto(p, 'distancia', '0,0[1-9]', 40000);
      const fuera = await p.evaluate(() => [...document.querySelectorAll('.numero')].filter((e) => e.offsetParent).some((e, i, l) => {
        const [a, b] = [e.getBoundingClientRect(), l[i + 1]?.getBoundingClientRect()];
        return a.left < 0 || a.right > innerWidth || (b && a.right > b.left + 1 && a.left < b.right && a.bottom > b.top + 1 && a.top < b.bottom);
      }));
      await foto(p, `carretera_${nombre}`);
      assert.equal(fuera, false, `en ${nombre} se pisan los números`);
      const deLado = p.locator('#marchas-lado button');
      assert.equal(await deLado.first().isVisible(), nombre !== 'pc', nombre);
      if (nombre !== 'pc') {
        await sinPisarNunca(p, `carretera, ${nombre}`);
        const antes = Number(await p.textContent('#marcha-cual'));
        await deLado.last().tap();
        await deLado.last().tap();
        await texto(p, 'marcha-cual', `^${antes + 2}$`);
        await deLado.first().tap();
        await texto(p, 'marcha-cual', `^${antes + 1}$`);
      }
      await p.close();
    }
    paso('La marcha cabe con los demás datos, y en el móvil se cambia con el dedo, a los lados, sin pisar nada');
  },
  async () => {
    for (const [nombre, viewport] of [['movil', { width: 412, height: 892 }], ['tumbado', { width: 843, height: 412 }]]) {
      const p = await abrir({ viewport, hasTouch: true });
      await conectar(p);
      await ponerVirtual(p);
      await p.click('#cambio-guardar');
      await irA(p, 'velodromo');
      await p.click('#empezar');
      await texto(p, 'tiempo', '00:0[2-9]', 30000);
      await sinPisarNunca(p, `velódromo, ${nombre}`);
      await foto(p, `velodromo_${nombre}`);
      await p.locator('#marchas-lado button').last().tap();
      await texto(p, 'marcha-cual', '^13$');
      await cuesta(p, -5, 16);
      await parar(p);
      await p.close();
    }
    paso('En el velódromo, también con el móvil');
  },
  async () => {
    const p = await abrir();
    await p.evaluate(() => {
      globalThis.pedidas = [];
      Object.defineProperty(navigator, 'wakeLock', { value: { request: async (que) => { const luz = { que, released: false }; pedidas.push(luz); return luz; } } });
    });
    await conectar(p);
    assert.equal(await p.evaluate(() => pedidas.length), 1);
    // El móvil la suelta por su cuenta, y al empezar se vuelve a pedir
    await p.evaluate(() => { pedidas[0].released = true; });
    await ponerVirtual(p);
    await p.click('#cambio-guardar');
    await irA(p, 'indoor');
    await p.click('#empezar');
    await texto(p, 'tiempo', '00:0[1-9]');
    assert.deepEqual(await p.evaluate(() => pedidas.map((l) => l.que)), ['screen', 'screen']);
    await parar(p);
    paso('Con los aparatos conectados se pide que la pantalla no se apague, y otra vez si el móvil la suelta');
    await p.close();
  },
  async () => {
    const p = await abrir();
    await conectar(p);
    await ponerVirtual(p);
    await p.click('#cambio-guardar');
    await irA(p, 'indoor');
    await p.click('#empezar');
    await texto(p, 'marcha-cual', '^12$');
    // Los Zwift Play con BikeControl: el derecho manda K y el izquierdo I, en mayúscula o no según el teclado
    for (const [tecla, marcha] of [['K', 13], ['k', 14], ['I', 13], ['i', 12]]) {
      await p.keyboard.press(tecla);
      await texto(p, 'marcha-cual', `^${marcha}$`);
    }
    await p.keyboard.down('k');
    for (let i = 0; i < 5; i += 1) await p.keyboard.down('k');
    await p.keyboard.up('k');
    await texto(p, 'marcha-cual', '^13$');
    await p.keyboard.press('Control+k');
    await p.keyboard.press('h');
    // Escribiendo son letras, no marchas
    await p.evaluate(() => { const campo = document.createElement('input'); campo.id = 'campo-prueba'; document.body.append(campo); campo.focus(); });
    await p.keyboard.type('KIKIkk');
    assert.equal(await p.inputValue('#campo-prueba'), 'KIKIkk');
    await p.evaluate(() => document.getElementById('campo-prueba').remove());
    await texto(p, 'marcha-cual', '^13$');
    // Antes de dar pedales, las flechas son de los menús
    await texto(p, 'tiempo', '00:0[1-9]');
    await p.keyboard.press('ArrowUp');
    await texto(p, 'marcha-cual', '^14$');
    await parar(p);
    paso('La K y la I de los Zwift Play cambian de marcha, una por pulsación, y escribiendo no');
    await p.close();
  },
];

try {
  const una = Number(process.argv[3]);
  await Promise.all((una ? [pruebas[una - 1]] : pruebas).map((prueba) => prueba()));
  assert.deepEqual(errores, []);
} finally {
  await navegador.close();
  servidor.close();
}
