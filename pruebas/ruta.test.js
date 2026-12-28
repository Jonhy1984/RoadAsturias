import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { Seguir } from '../js/cuestas/seguir.js';
import { Carretera } from '../js/mundo/carretera.js';
import { Recorrido } from '../js/mundo/recorrido.js';
import { RUTAS } from '../js/mundo/rutas.js';
import { Rodada } from '../js/rodada.js';
import { hacia, silueta } from '../js/ruta/camino.js';
import { crearFit } from '../js/salidas/fit.js';
import { desnivel, leerSalida, resumir } from '../js/salidas/modelo.js';

const carpeta = new URL('../carreteras/', import.meta.url);
const leer = (nombre) => {
  const bruto = readFileSync(new URL(`${nombre}.bin`, carpeta));
  return new Recorrido(new Carretera(JSON.parse(readFileSync(new URL(`${nombre}.json`, carpeta))), bruto.buffer.slice(bruto.byteOffset, bruto.byteOffset + bruto.length)));
};

test('cada ruta de la lista tiene sus archivos, y sus kilómetros son los que se dicen', () => {
  assert.equal(new Set(RUTAS.map((r) => r.archivo)).size, RUTAS.length);
  for (const { archivo, km, alto } of RUTAS) {
    assert.ok(existsSync(new URL(`${archivo}.json`, carpeta)), archivo);
    const { largo } = leer(archivo);
    assert.ok(Math.abs(largo / 1000 - Number(km.replace(',', '.'))) < 0.11, `${archivo}: ${largo / 1000} km y pone ${km}`);
    assert.match(alto, /^Punto más alto: [\d.]+ m$/);
  }
});

test('de cada sitio de la lista se puede salir, y dice hacia dónde se va', () => {
  const angliru = leer('vuelta-el-angliru');
  const { sitios } = angliru.via.ficha;
  for (const [nombre, s] of sitios) {
    const m = angliru.alPasar(s);
    assert.ok(m >= 0 && m < angliru.largo, nombre);
    assert.match(hacia(angliru, m), /^hacia \S/);
  }
  assert.equal(hacia(angliru, angliru.largo - 500), 'hacia Gijón');
  const lagos = leer('gijon-los-lagos');
  assert.equal(hacia(lagos, 1000), 'hacia Lago Ercina');
  assert.equal(hacia(lagos, lagos.largo - 1000), 'de vuelta a Gijón');
  assert.match(silueta(lagos).monte, /^M0,100L0\.0,[\d.]+L.*L1000,100Z$/);
});

test('el rodillo sigue la cuesta sin saltos ni atosigarlo, y sin mando no se le pide nada', () => {
  const ordenes = [];
  const rodillo = { mandando: true, pedirPendiente: (p) => ordenes.push(p) };
  const seguir = new Seguir();
  const datos = { rodillo, enMarcha: true, pendiente: 8, vatios: 200, cadencia: 85 };
  for (let t = 0; t <= 12000; t += 250) seguir.paso(t, datos);
  assert.equal(ordenes.at(-1), 8);
  assert.ok(ordenes.every((p, i) => !i || p - ordenes[i - 1] <= 0.6));
  seguir.paso(12100, { ...datos, enMarcha: false });
  assert.equal(ordenes.at(-1), 0);
  const cuantas = ordenes.length;
  rodillo.mandando = false;
  for (let t = 13000; t <= 20000; t += 250) seguir.paso(t, datos);
  assert.equal(ordenes.length, cuantas);
});

test('en una carretera no se anda hasta darle a Empezar', () => {
  const rodada = new Rodada(0, 75);
  rodada.avanzar(3000, { vatios: 200, estado: 'parada', enRuta: true });
  assert.equal(rodada.velocidad, 0);
  rodada.avanzar(6000, { vatios: 200, estado: 'en marcha', enRuta: true, pendiente: 0 });
  assert.ok(rodada.metros > 0);
});

test('el desnivel suma lo subido y no las ondulaciones', () => {
  assert.equal(desnivel([]), null);
  assert.equal(desnivel([10, 10.5, 10, 10.5, 10]), 0);
  // De una altura a otra, metro a metro: de golpe solo se cambia en los túneles atajo
  const pasando = (...alturas) => alturas.flatMap((y, i) => (i ? Array.from({ length: Math.abs(y - alturas[i - 1]) }, (_, k) => alturas[i - 1] + Math.sign(y - alturas[i - 1]) * (k + 1)) : [y]));
  assert.equal(desnivel(pasando(0, 50, 100, 99, 100, 40, 90)), 150);
  assert.equal(desnivel(pasando(100, 50, 0)), 0);
});

test('la altura y la ruta se guardan, pasan por la copia y van en el FIT', () => {
  const puntos = Array.from({ length: 30 }, (_, i) => [i, 200, 90, 130, i * 5, 5, 100 + i]);
  const trozos = [{ n: 0, tramo: 0, fuente: 'pedales', puntos }];
  const ficha = { version: 1, id: 'x', inicio: Date.UTC(2026, 0, 1), estado: 'terminada', duracion: 30000, cortes: 0, ruta: 'El Fito' };
  const { ficha: leida, trozos: vueltos } = leerSalida({ ficha, trozos });
  assert.equal(leida.ruta, 'El Fito');
  assert.deepEqual(vueltos, trozos);
  assert.equal(leida.resumen.desnivel, 29);
  // Una salida sin carretera sigue como siempre
  const llana = [{ ...trozos[0], puntos: puntos.map((p) => p.slice(0, 6)) }];
  assert.equal('desnivel' in resumir(llana), false);
  const [con, sin] = [trozos, llana].map((t) => crearFit({ ficha, trozos: t }, 0).length);
  assert.equal(con - sin, 30 * 2 + 3); // dos bytes por punto y la definición del campo
});
