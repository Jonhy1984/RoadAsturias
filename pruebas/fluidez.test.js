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

test('Tras un mal rato largo vuelve a subir solo hasta el mejor', () => {
  const fluidez = new Fluidez(6);
  // Diez minutos con el ordenador ahogado, con algún respiro que le hace probar y volver a caer
  dibujar(fluidez, 10 * MINUTO, (escalon, t) => (t % MINUTO < 25000 ? 60 : 25));
  assert.ok(fluidez.escalon >= 3, `se queda en ${fluidez.escalon}`);
  dibujar(fluidez, 20 * MINUTO, () => 60);
  assert.equal(fluidez.escalon, 0);
});

test('Lo que el ordenador no puede con ello se prueba cada vez menos', () => {
  const fluidez = new Fluidez(6);
  const cambios = dibujar(fluidez, 60 * MINUTO, (escalon) => (escalon < 1 ? 30 : 60));
  const caidas = cambios.filter(([, escalon]) => escalon === 1).map(([t]) => t);
  assert.ok(caidas.length >= 4 && caidas.length <= 8, `${caidas.length} pruebas en una hora`);
  const esperas = caidas.slice(2).map((t, i) => t - caidas[i + 1]);
  assert.ok(esperas.every((e, i) => !i || e > esperas[i - 1] * 0.95), esperas.map(Math.round).join(' '));
  assert.equal(fluidez.escalon, 1);
});

test('Una parada de cargar algo no cuenta', () => {
  const fluidez = new Fluidez(6);
  for (let i = 0; i < 1000; i += 1) assert.equal(fluidez.imagen(900), false);
  assert.equal(fluidez.escalon, 0);
});
