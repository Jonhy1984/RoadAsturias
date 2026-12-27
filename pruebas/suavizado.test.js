import test from 'node:test';
import assert from 'node:assert/strict';
import { Suavizado } from '../js/suavizado.js';

/** Lee cuatro veces por segundo, desde el segundo 10. */
const leer = (vatios, segundos = 20) => { const s = new Suavizado(); return Array.from({ length: segundos * 4 }, (_, i) => s.pasar(10000 + i * 250, vatios(i / 4))); };

test('Los vatios de la pantalla son la media de 3 segundos: bailan mucho menos y aciertan el valor', () => {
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

test('Sin dato no se inventa ninguno', () => {
  const s = new Suavizado();
  s.pasar(0, 200);
  assert.equal(s.pasar(1000, undefined), undefined);
});
