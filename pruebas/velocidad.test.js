import assert from 'node:assert/strict';
import test from 'node:test';
import { avanzar, BICI, resistencia } from '../js/fisica/velocidad.js';
import { enMadera, junto, punto, RADIO_CURVA, VUELTA } from '../js/mundo/pista.js';

const rodar = (vatios, segundos, velocidad = 0, extra = {}) => avanzar({ velocidad, segundos, vatios, peso: 75, ...extra });

test('a vatios constantes, la velocidad se queda donde empuje y resistencia se igualan', () => {
  const { velocidad } = rodar(200, 600);
  assert.ok(Math.abs(resistencia(velocidad, 75) * velocidad - 200 * BICI.transmision) < 0.5);
  assert.ok(velocidad * 3.6 > 32 && velocidad * 3.6 < 40, `${velocidad * 3.6} km/h`);
});

test('más vatios, más velocidad; más peso o cuesta arriba, menos', () => {
  const base = rodar(200, 600).velocidad;
  assert.ok(rodar(250, 600).velocidad > base);
  assert.ok(rodar(200, 600, 0, { peso: 95 }).velocidad < base);
  assert.ok(rodar(200, 600, 0, { pendiente: 6 }).velocidad < base / 2);
});

test('arranca sin tirones y sin pedalear acaba parado, nunca hacia atrás', () => {
  assert.ok(rodar(1000, 1).velocidad < 3);
  assert.deepEqual(rodar(0, 60).velocidad, 0);
  assert.equal(rodar(0, 1200, 12).velocidad, 0);
});

test('al frenar se para en pocos segundos', () => {
  assert.ok(rodar(200, 2, 10, { frenar: true }).velocidad > 4);
  assert.equal(rodar(200, 6, 10, { frenar: true }).velocidad, 0);
});

test('da igual cada cuánto se calcule', () => {
  let estado = { velocidad: 0 };
  let metros = 0;
  for (let i = 0; i < 600; i += 1) { estado = rodar(200, 0.1, estado.velocidad); metros += estado.metros; }
  const deUnaVez = rodar(200, 60);
  assert.ok(Math.abs(metros - deUnaVez.metros) < 0.5);
});

test('la pista mide 250 metros y cierra', () => {
  let largo = 0;
  for (let s = 0; s < VUELTA; s += 0.25) {
    const a = punto(s);
    const b = punto(s + 0.25);
    largo += Math.hypot(b.x - a.x, b.z - a.z);
  }
  assert.ok(Math.abs(largo - VUELTA) < 0.05, `${largo}`);
  const fin = punto(VUELTA - 1e-6);
  const meta = punto(0);
  assert.ok(Math.hypot(fin.x - meta.x, fin.z - meta.z) < 0.01);
  assert.ok(RADIO_CURVA > 18 && RADIO_CURVA < 25);
});

test('hacia fuera es hacia fuera, y la madera sube', () => {
  for (const s of [0, 40, 62.5, 100, 187.5]) {
    const [x, , z] = junto(s, 1);
    const p = punto(s);
    assert.ok(Math.hypot(x, z) > Math.hypot(p.x, p.z));
    assert.ok(enMadera(s, 7)[1] > enMadera(s, 1)[1]);
  }
  assert.ok(punto(62.5).peralte > punto(0).peralte);
});
