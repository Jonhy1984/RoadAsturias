// Las cuentas de las bromas: cuándo pasa cada cosa, que no se pisen y que no toquen nada de la salida.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { Bromas, paraQuien } from '../js/bromas/bromas.js';
import * as frases from '../js/bromas/frases.js';
import { comarca } from '../js/bromas/sorpresas.js';
import { Memoria } from '../js/compania/memoria.js';
import { Carretera } from '../js/mundo/carretera.js';
import { subidas } from '../js/mundo/cimas.js';
import { Recorrido } from '../js/mundo/recorrido.js';
import { Rodada } from '../js/rodada.js';

const carpeta = new URL('../carreteras/', import.meta.url);
const leer = (nombre) => {
  const bruto = readFileSync(new URL(`${nombre}.bin`, carpeta));
  return new Carretera(JSON.parse(readFileSync(new URL(`${nombre}.json`, carpeta))), bruto.buffer.slice(bruto.byteOffset, bruto.byteOffset + bruto.length));
};
const via = leer('vuelta-las-cuencas');
const recorrido = new Recorrido(via);
/** Siempre el mismo azar. */
function dado(semilla) {
  let s = semilla;
  return () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
}

function montar(semilla = 7) {
  const dichas = [];
  const azar = dado(semilla);
  const bromas = new Bromas({ memoria: new Memoria({ azar }), azar, decir: (quien, nombre, frase) => dichas.push({ quien, nombre, frase, a: estado.t }) });
  const estado = { t: 0, rodado: 5000, metros: 0, pedaleado: 0 };
  /** Rueda esos segundos con esos datos. */
  const rodar = (segundos, datos = {}, cada = () => {}) => {
    const dt = 0.1;
    for (let i = 0; i < segundos / dt; i += 1) {
      const d = { estado: 'en marcha', corte: false, velocidad: 7, vatios: 150, cadencia: 85, ftp: 250, muneco: 1, recorrido, ...datos };
      estado.t += dt;
      estado.rodado += d.velocidad * dt;
      estado.metros += d.velocidad * dt;
      if (d.vatios > 15) estado.pedaleado += dt;
      bromas.avanzar(dt, { rodado: estado.rodado, metros: estado.metros, pedaleado: estado.pedaleado, ...d });
      cada(d);
    }
  };
  return { bromas, dichas, rodar, estado };
}
const PARADO = { velocidad: 0, vatios: 0, cadencia: 0 };

test('parado va pasando de una cosa a otra, y al dar pedales vuelve a la bici en el acto', () => {
  const { bromas, dichas, rodar } = montar();
  rodar(19, PARADO);
  assert.equal(bromas.parada.escena, null);
  rodar(3, PARADO);
  assert.equal(bromas.parada.escena, 'mear');
  rodar(56, PARADO);
  assert.equal(bromas.parada.escena, 'sidra');
  rodar(100, PARADO);
  assert.equal(bromas.parada.escena, 'charla');
  assert.equal(bromas.parada.tiene('cartel'), 0);
  rodar(400, PARADO);
  for (const cosa of ['silla', 'perro', 'setas', 'cartel']) assert.ok(bromas.parada.tiene(cosa) > 0, cosa);
  assert.ok(dichas.some((d) => d.quien === 'vecino') && dichas.some((d) => d.quien === 'yo'));
  rodar(0.1, { velocidad: 0, vatios: 60, cadencia: 40 });
  assert.equal(bromas.parada.escena, null);
});

test('la muñeca 2 hace otra cosa al parar', () => {
  for (const semilla of [1, 2, 3, 4]) {
    const { bromas, rodar } = montar(semilla);
    rodar(25, { ...PARADO, muneco: 2 });
    assert.ok(['foto', 'yoga'].includes(bromas.parada.escena), bromas.parada.escena);
  }
});

test('con un corte de conexión no hay bromas, y sin haber empezado tampoco', () => {
  const { bromas, dichas, rodar } = montar();
  rodar(30, PARADO);
  rodar(0.1, { ...PARADO, estado: 'pausada', corte: true });
  assert.equal(bromas.parada.escena, null);
  dichas.length = 0;
  rodar(900, { ...PARADO, estado: 'pausada', corte: true });
  rodar(900, { ...PARADO, estado: 'parada' });
  assert.deepEqual(dichas, []);
});

test('la pájara es por pasarse mucho y de seguido, y se pasa sola', () => {
  const aguanta = (vatios, segundos, mas = {}) => { const { bromas, rodar } = montar(); let hubo = false; rodar(segundos, { vatios, ...mas }, () => { hubo ||= bromas.pajara.fuerza > 0; }); return hubo; };
  assert.equal(aguanta(250, 1800), false); // al FTP, media hora
  assert.equal(aguanta(375, 100), false); // 150 %, minuto y pico
  assert.equal(aguanta(375, 130), true);
  assert.equal(aguanta(300, 310), true); // 120 %, cinco minutos
  assert.equal(aguanta(300, 900, { objetivo: 300, conEntreno: true, fuerte: true }), false); // lo manda el entreno
  assert.equal(aguanta(400, 1800, { ftp: undefined }), false); // sin FTP no se sabe
  const { bromas, rodar } = montar();
  rodar(130, { vatios: 375 });
  rodar(70);
  assert.equal(bromas.pajara.fuerza, 0);
  assert.ok(Math.abs(bromas.bandazo) < 1e-9);
});

test('un entreno de series cumplido no da pájara ni burlas por ir despacio', () => {
  const { bromas, rodar } = montar();
  let mal = false;
  for (let serie = 0; serie < 6; serie += 1) {
    rodar(240, { vatios: 295, velocidad: 1.6, conEntreno: true, objetivo: 295, fuerte: true }, () => { mal ||= bromas.pajara.fuerza > 0 || bromas.excesos.activo; });
    rodar(180, { vatios: 120, velocidad: 1.2, conEntreno: true, objetivo: 120 }, () => { mal ||= bromas.pajara.fuerza > 0 || bromas.excesos.activo; });
  }
  assert.equal(mal, false);
});

test('en tres horas pasan cosas distintas, espaciadas y sin juntarse; en lo fuerte, ninguna larga', () => {
  for (const semilla of [3, 11, 29]) {
    const { bromas, dichas, rodar } = montar(semilla);
    const vistas = {};
    let antes = new Set();
    const juntas = new Set();
    rodar(3 * 3600, { velocidad: 8 }, () => {
      const hay = Object.keys(bromas.sorpresas.hay);
      for (const h of hay) if (!antes.has(h)) vistas[h] = (vistas[h] ?? 0) + 1;
      antes = new Set(hay);
      // Solo van a la vez las que salen una de otra. Lo de coronar no espera por nadie
      const demas = hay.filter((h) => h !== 'cima');
      if (demas.length > 1 && !demas.every((h) => ['guela', 'bocadillo', 'guajes', 'golpe'].includes(h))) juntas.add(hay.join('+'));
    });
    assert.ok(Object.keys(vistas).length >= 8, JSON.stringify(vistas));
    assert.ok(vistas.bocadillo >= 7, 'come');
    assert.ok(vistas.ambulancia >= 1 && vistas.ambulancia <= 3);
    assert.deepEqual([...juntas], []);
    // Entre 4 y 40 frases por hora
    assert.ok(dichas.length > 12 && dichas.length < 120, String(dichas.length));
    for (const { frase } of dichas) assert.ok(!/[{}|]/.test(frase), frase);
  }
  const { bromas, rodar } = montar(5);
  const largas = new Set();
  rodar(3600, { velocidad: 8, fuerte: true, vatios: 240 }, () => { for (const h of Object.keys(bromas.sorpresas.hay)) if (['nube', 'guela', 'trasgu', 'piragua', 'bocadillo', 'ambulancia'].includes(h)) largas.add(h); });
  assert.deepEqual([...largas], []);
});

test('la comida va a más con lo pedaleado, y parado no cuenta', () => {
  const { bromas, rodar } = montar();
  const comidas = [];
  let antes = null;
  const mirar = () => { const h = bromas.sorpresas.hay.bocadillo; if (h && h !== antes && h.que !== 'bocadillo') comidas.push(h.que); antes = h ?? null; };
  rodar(3600, PARADO, mirar);
  assert.deepEqual(comidas, []);
  rodar(140 * 60, { velocidad: 8 }, mirar);
  assert.deepEqual(comidas, frases.COMIDAS.map(([, que]) => que));
});

const cuesta = (signo) => { for (let m = 3000; m < recorrido.largo - 4000; m += 50) if ([0, 200, 400, 600].every((d) => recorrido.punto(m + d).pendiente * signo > 4.5)) return m; throw new Error('no hay'); };

test('muy despacio cuesta arriba va a más, y al apretar se acaba', () => {
  const { bromas, rodar, estado } = montar();
  estado.rodado = cuesta(1);
  const vistos = new Set();
  rodar(61, { velocidad: 0, vatios: 20 }); // el descanso del principio
  rodar(90, { velocidad: 1.6, vatios: 90 }, () => Object.keys(bromas.excesos.hay).forEach((c) => vistos.add(c)));
  assert.equal(vistos.size, 3, [...vistos].join());
  rodar(40, { velocidad: 1.6, vatios: 90, conEntreno: true });
  assert.equal(bromas.excesos.activo, false);
});

test('muy deprisa cuesta abajo va a más, la sirena entra poco a poco y al aflojar se van', () => {
  const { bromas, dichas, rodar, estado } = montar();
  estado.rodado = cuesta(-1);
  rodar(61, { velocidad: 0, vatios: 20 });
  let [salto, sirena] = [0, 0];
  const mirar = () => { salto = Math.max(salto, Math.abs(bromas.excesos.sirena - sirena)); sirena = bromas.excesos.sirena; };
  const antes = estado.rodado;
  for (let i = 0; i < 35; i += 1) { estado.rodado = antes; rodar(1, { velocidad: 20, vatios: 0 }, mirar); }
  assert.ok(Object.keys(bromas.excesos.hay).length >= 1);
  estado.rodado = antes;
  rodar(12, { velocidad: 8 }, mirar);
  assert.equal(bromas.excesos.activo, false);
  assert.ok(salto < 0.05, `la sirena salta ${salto}`);
  assert.ok(dichas.length >= 2);
});

test('batir la marca de un puerto trae lo suyo una vez, y repetir el mismo resultado no', () => {
  const { bromas, rodar } = montar();
  const resultado = { puerto: 'X', marca: true };
  const vistas = [];
  let antes = '';
  const mirar = () => { const hay = Object.keys(bromas.sorpresas.hay).join(); if (hay && hay !== antes) vistas.push(hay); antes = hay; };
  rodar(80, { resultado }, mirar);
  assert.ok(['jeringa', 'medico'].includes(vistas[0]), vistas.join());
  assert.equal(vistas[1], 'control');
  const sin = montar();
  sin.rodar(80, { resultado: { puerto: 'X', marca: false } });
  assert.deepEqual(Object.keys(sin.bromas.sorpresas.hay), []);
});

test('coronar un puerto se celebra', () => {
  const { bromas, rodar, estado } = montar();
  const alto = subidas(via).find((a) => a.sentido > 0 && a.sube > 250);
  estado.rodado = alto.s - 100;
  estado.metros = 9000;
  let cima = false;
  rodar(30, { velocidad: 5 }, () => { cima ||= Boolean(bromas.sorpresas.hay.cima); });
  assert.ok(cima && bromas.sorpresas.coronado);
  rodar(25, PARADO);
  assert.ok(['suelo', 'mojon'].includes(bromas.parada.escena));
});

test('no cambian nada de lo que reciben: ni velocidad, ni vatios, ni metros', () => {
  const { bromas } = montar();
  const datos = Object.freeze({ estado: 'en marcha', corte: false, rodado: 6000, metros: 5000, pedaleado: 5000, velocidad: 20, vatios: 900, cadencia: 90, ftp: 200, muneco: 1, recorrido });
  for (let i = 0; i < 3000; i += 1) bromas.avanzar(0.1, datos);
  assert.ok(bromas.pajara);
});

test('solo hacen cuentas: ninguna conoce el rodillo, la velocidad ni lo que se guarda', () => {
  const suya = new URL('../js/bromas/', import.meta.url);
  for (const archivo of readdirSync(suya)) assert.doesNotMatch(readFileSync(new URL(archivo, suya), 'utf8'), /from '.*(conexion|rodada|salidas|cuestas|entrenos|app)/, archivo);
});

test('cada comarca, donde toca', () => {
  assert.equal(comarca(leer('vuelta-aviles'), 60), 'costa');
  const suyas = new Set(Array.from({ length: 60 }, (_, i) => comarca(via, (i / 60) * via.largo)));
  assert.ok(suyas.has('cuencas'));
  const lagos = leer('gijon-los-lagos');
  assert.ok(Array.from({ length: 60 }, (_, i) => comarca(lagos, (i / 60) * lagos.largo)).includes('sella'));
});

test('los segundos pedaleados cuentan solo en marcha y dando pedales, y empiezan de cero en cada salida', () => {
  const r = new Rodada(0, 75);
  r.avanzar(1000, { vatios: 150, estado: 'parada' });
  assert.equal(r.pedaleado, 0);
  r.avanzar(2000, { vatios: 150, estado: 'en marcha' });
  r.avanzar(3000, { vatios: 150, estado: 'en marcha' });
  r.avanzar(4000, { vatios: 0, estado: 'en marcha' });
  r.avanzar(5000, { vatios: 150, estado: 'pausada' });
  assert.equal(r.pedaleado, 2);
  r.avanzar(6000, { estado: 'parada' });
  r.avanzar(7000, { vatios: 0, estado: 'en marcha' });
  assert.equal(r.pedaleado, 0);
});

test('las frases: para cada muñeco la suya, y todas caben en la viñeta', () => {
  assert.equal(paraQuien('Iba sol{u|a}, a {v}.', 1), 'Iba solu, a {v}.');
  assert.equal(paraQuien('Iba sol{u|a}, a {v}.', 2), 'Iba sola, a {v}.');
  const todas = [];
  const recoger = (x) => { if (typeof x === 'string') todas.push(x); else if (x && typeof x === 'object') Object.values(x).forEach(recoger); };
  recoger({ ...frases });
  assert.ok(todas.length > 250);
  for (const f of todas) assert.ok(f.length <= 75, `${f.length}: ${f}`);
});
