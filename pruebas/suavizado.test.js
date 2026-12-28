import test from 'node:test';
import assert from 'node:assert/strict';
import { Suavizado, ventanaDe } from '../js/suavizado.js';

/** Lee cuatro veces por segundo, desde el segundo 10. */
const SERIE = { segundos: 30 };
const leer = (vatios, segundos = 20, bloque = SERIE) => { const s = new Suavizado(); return Array.from({ length: segundos * 4 }, (_, i) => s.pasar(10000 + i * 250, vatios(i / 4), bloque)); };

test('En una serie corta, los vatios de la pantalla son la media de 3 segundos: bailan mucho menos y aciertan el valor', () => {
  const visto = leer((s) => 200 + (Math.floor(s) % 2 ? 40 : -40)).slice(16);
  assert.ok(visto.every((v) => Math.abs(v - 200) <= 14), visto.join());
});

test('Un cambio se ve entero a los 3 segundos, y empezar y parar, al momento', () => {
  const visto = leer((s) => (s < 5 ? 100 : s < 12 ? 300 : s < 15 ? 0 : 150));
  assert.equal(visto[0], 100);
  assert.ok(Math.abs(visto[4 * 6.5] - 200) < 1);
  assert.equal(visto[4 * 8], 300);
  assert.equal(visto[4 * 12], 0);
  assert.equal(visto[4 * 15], 150);
});

test('La media es más larga cuanto más largo es el bloque, y sin entreno es de 5 segundos', () => {
  assert.deepEqual([30, 60, 61, 300, 301, 1200].map((segundos) => ventanaDe({ segundos })), [3, 3, 5, 5, 10, 10]);
  assert.equal(ventanaDe(undefined), 5);
  const visto = leer((s) => (s < 12 ? 100 : 300), 30, { segundos: 1200 });
  assert.ok(Math.abs(visto[4 * 17] - 200) < 1);
  assert.equal(visto[4 * 22.5], 300);
});

test('En cada bloque la media empieza de cero', () => {
  const s = new Suavizado();
  const [largo, corto] = [{ segundos: 600 }, { segundos: 30 }];
  for (let t = 0; t < 20000; t += 250) s.pasar(t, 150, largo);
  assert.equal(s.pasar(20000, 300, corto), 300);
  assert.equal(s.pasar(20250, 300, corto), 300);
});

test('Sin dato no se inventa ninguno', () => {
  const s = new Suavizado();
  s.pasar(0, 200);
  assert.equal(s.pasar(1000, undefined), undefined);
});
