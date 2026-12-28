import test from 'node:test';
import assert from 'node:assert/strict';
import { Fluidez } from '../js/dibujo/fluidez.js';

const MINUTO = 60000;

/** Dibuja ese rato. `aguanta(escalon, t)` dice cuántas imágenes por segundo da el ordenador. Devuelve los cambios: [milisegundos, escalón]. */
function dibujar(fluidez, rato, aguanta) {
  const cambios = [];
  for (let t = 0; t < rato;) {
    const ms = 1000 / aguanta(fluidez.escalon, t);
    t += ms;
    if (fluidez.imagen(ms)) cambios.push([t, fluidez.escalon]);
  }
  return cambios;
}

test('Si va sobrado no se toca, y si va a tirones se aligera hasta que va bien', () => {
  assert.deepEqual(dibujar(new Fluidez(6), 5 * MINUTO, () => 60), []);
  const justo = new Fluidez(6);
  dibujar(justo, 20000, (escalon) => (escalon < 2 ? 30 : 60));
  assert.equal(justo.escalon, 2);
});

test('Tras un mal rato seguido vuelve a subir solo hasta el mejor', () => {
  const fluidez = new Fluidez(6);
  dibujar(fluidez, 5 * MINUTO, () => 25);
  assert.equal(fluidez.escalon, 5);
  dibujar(fluidez, 10 * MINUTO, () => 60);
  assert.equal(fluidez.escalon, 0);
});

test('Encuentra lo que aguanta el ordenador y se queda ahí toda la salida', () => {
  const fluidez = new Fluidez(6);
  // Como el PC del gimnasio: en lo despejado puede con todo, y en los pueblos, solo del tercero para abajo
  const cambios = dibujar(fluidez, 120 * MINUTO, (escalon, t) => (t % (5 * MINUTO) < 2 * MINUTO && escalon < 2 ? 30 : 60));
  assert.equal(fluidez.escalon, 2);
  assert.ok(cambios.length <= 8, `${cambios.length} cambios`);
  assert.ok(cambios.at(-1)[0] < 25 * MINUTO, `el último, a los ${Math.round(cambios.at(-1)[0] / MINUTO)} minutos`);
});

test('Un tropiezo de un par de segundos no baja el dibujo', () => {
  assert.deepEqual(dibujar(new Fluidez(6), 10 * MINUTO, (_, t) => (t % MINUTO < 2000 ? 30 : 60)), []);
});

test('Una parada de cargar algo no cuenta', () => {
  const fluidez = new Fluidez(6);
  for (let i = 0; i < 1000; i += 1) assert.equal(fluidez.imagen(900), false);
  assert.equal(fluidez.escalon, 0);
});
