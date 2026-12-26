import test from 'node:test';
import assert from 'node:assert/strict';
import { desnivel } from '../js/salidas/modelo.js';
import { Medias, mediasDe } from '../js/salidas/medias.js';

const punto = (segundo, vatios, resto = {}) => [segundo, vatios, resto.cadencia ?? 90, resto.pulso ?? 140, 0, 30, resto.altura ?? null];
const con = (vatios) => { const m = new Medias(); vatios.forEach((w, i) => m.apuntar(punto(i, w))); return m; };

test('a ritmo constante, la normalizada es la media', () => {
  const m = con(Array(120).fill(200));
  assert.equal(m.vatios, 200);
  assert.equal(m.normalizada, 200);
});

test('la normalizada pesa más los ratos fuertes', () => {
  // Diez minutos a 100 y diez a 300: la media es 200 y la raíz cuarta de la media de las cuartas, unos 253
  const m = con([...Array(600).fill(100), ...Array(600).fill(300)]);
  assert.equal(m.vatios, 200);
  assert.ok(Math.abs(m.normalizada - 253) <= 2, `${m.normalizada}`);
});

test('no hay normalizada hasta los 30 segundos', () => {
  assert.equal(con(Array(29).fill(200)).normalizada, null);
  assert.equal(con(Array(30).fill(200)).normalizada, 200);
  assert.equal(new Medias().vatios, null);
});

test('dejar de pedalear baja los vatios medios, pero no la cadencia media', () => {
  const m = new Medias();
  for (let i = 0; i < 60; i += 1) m.apuntar(punto(i, i < 30 ? 200 : 0, { cadencia: i < 30 ? 90 : 0 }));
  assert.equal(m.vatios, 100);
  assert.equal(m.cadencia, 90);
});

test('sin banda ni carretera, ni pulso ni desnivel', () => {
  const m = new Medias();
  m.apuntar([0, 200, 90, null, 0, 30]);
  assert.equal(m.pulso, null);
  assert.equal(m.desnivel, null);
});

test('las de una salida ya guardada, con todos sus trozos', () => {
  const trozo = (desde, vatios) => ({ puntos: Array.from({ length: 60 }, (_, i) => punto(desde + i, vatios)) });
  assert.equal(mediasDe([trozo(0, 150), trozo(60, 250)]).vatios, 200);
});

test('el desnivel no cuenta el salto de los túneles atajo', () => {
  const cuesta = (desde, cuanto) => Array.from({ length: 101 }, (_, i) => desde + (cuanto * i) / 100);
  assert.equal(desnivel([...cuesta(10, 30), ...cuesta(97, 20)]), 50); // de 40 a 97 se pasa por el túnel
  assert.equal(desnivel([...cuesta(100, -30), ...cuesta(13, 0)]), 0);
  assert.equal(desnivel(cuesta(0, 100)), 100);
});
