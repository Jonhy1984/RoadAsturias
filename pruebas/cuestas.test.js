import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { ordenPendiente } from '../js/conexion/mando.js';
import { Dureza, LIMITE } from '../js/cuestas/dureza.js';
import { LARGO, TRAMOS, siluetaDe, tramoEn } from '../js/cuestas/perfil.js';
import { avanzar } from '../js/fisica/velocidad.js';
import { Carretera } from '../js/mundo/carretera.js';
import { Recorrido } from '../js/mundo/recorrido.js';

/** Va pidiendo cuatro veces por segundo. `en(s)` dice qué pasa en cada momento. */
function rodar(dureza, segundos, en, desde = 0) {
  return Array.from({ length: segundos * 4 + 1 }, (_, i) => {
    const s = i / 4;
    return { s, pide: dureza.paso((desde + s) * 1000, { enMarcha: true, vatios: 180, cadencia: 85, ...en(s) }) };
  });
}
const a = (historia, s) => historia.find((h) => h.s === s).pide;

test('La orden de pendiente lleva los bytes que dice la norma', () => {
  assert.deepEqual([...ordenPendiente(5)], [0x11, 0, 0, 0xf4, 0x01, 40, 18]);
  assert.deepEqual([...ordenPendiente(-3)], [0x11, 0, 0, 0xd4, 0xfe, 40, 18]);
});

test('Sin pedalear no hay cuesta, y al arrancar entra poco a poco', () => {
  const h = rodar(new Dureza(), 20, (s) => ({ pendiente: 8, ...(s < 5 && { vatios: 0, cadencia: 0 }) }));
  assert.equal(a(h, 5), 0);
  assert.ok(a(h, 10) >= 3 && a(h, 10) <= 5);
  assert.equal(a(h, 15), 8);
});

test('Un escalón de la carretera sube a 1 punto por segundo y baja a 2', () => {
  const h = rodar(new Dureza(), 40, (s) => ({ pendiente: s < 10 ? 0 : s < 25 ? 10 : 0 }));
  for (let i = 4; i < h.length; i += 1) {
    const cambio = h[i].pide - h[i - 4].pide;
    assert.ok(cambio <= 1.11 && cambio >= -2.11, `cambia ${cambio} en ${h[i].s} s`);
  }
  assert.equal(a(h, 21), 10);
  assert.equal(a(h, 31), 0);
});

test('En un tramo libre la dureza entra en 6 segundos, repartida, y tras pararse vuelve a ir despacio', () => {
  for (const pendiente of [3, 11, LIMITE.max]) {
    const h = rodar(new Dureza({ plazo: 6 }), 60, (s) => ({ pendiente, ...(s > 20 && s < 30 && { vatios: 0, cadencia: 0 }) }));
    assert.equal(a(h, 0), 0);
    assert.equal(a(h, 6), pendiente);
    assert.ok(Math.abs(a(h, 3) - Math.max(3, pendiente / 2)) < 0.6, `a la mitad lleva ${a(h, 3)} de ${pendiente}`);
    for (let i = 4; i < h.length; i += 1) assert.ok(h[i].pide - h[i - 4].pide <= Math.max(1, pendiente / 6) + 0.15);
    assert.equal(a(h, 24), 0);
    assert.ok(a(h, 33) <= 2.5);
  }
});

test('No se pasa de lo que admite el rodillo', () => {
  assert.equal(rodar(new Dureza(), 40, () => ({ pendiente: 23 })).at(-1).pide, LIMITE.max);
  assert.equal(rodar(new Dureza(), 40, () => ({ pendiente: -18 })).at(-1).pide, LIMITE.min);
});

test('Al dejar de pedalear 3 segundos quita la cuesta, y al volver la pone poco a poco', () => {
  const h = rodar(new Dureza(), 60, (s) => ({ pendiente: 7, ...(s > 20 && s < 30 && { vatios: 0, cadencia: 0 }) }));
  assert.equal(a(h, 22), 7);
  assert.equal(a(h, 24), 0);
  assert.equal(a(h, 30), 0);
  assert.ok(a(h, 33) < 4);
  assert.equal(a(h, 40), 7);
});

test('La pausa quita la cuesta en el acto', () => {
  const h = rodar(new Dureza(), 20, (s) => ({ pendiente: 6, enMarcha: s < 15 }));
  assert.equal(a(h, 14.75), 6);
  assert.equal(a(h, 15), 0);
});

test('Parar en una bajada no la endurece', () => {
  const h = rodar(new Dureza(), 20, (s) => ({ pendiente: -4, enMarcha: s < 15 }));
  assert.equal(a(h, 20), -4);
});

test('Sin sensor de cadencia también funciona', () => {
  const h = rodar(new Dureza(), 30, (s) => ({ pendiente: 5, cadencia: undefined, vatios: s < 15 ? 180 : 0 }));
  assert.equal(a(h, 14), 5);
  assert.equal(a(h, 20), 0);
});

test('Un parón del PC no hace pegar un salto a la dureza', () => {
  const dureza = new Dureza();
  rodar(dureza, 10, () => ({ pendiente: 0 }));
  assert.ok(dureza.paso(60000, { enMarcha: true, pendiente: 12, vatios: 180, cadencia: 85 }) <= 1);
});

test('El recorrido de prueba va seguido y acaba', () => {
  assert.equal(tramoEn(0), TRAMOS[0]);
  assert.equal(tramoEn(LARGO), undefined);
  assert.equal(siluetaDe(TRAMOS).at(-1)[0], LARGO);
  for (const m of [450, 1500, 2100]) assert.ok(m >= tramoEn(m).inicio && m < tramoEn(m).inicio + tramoEn(m).metros);
});

const carpeta = new URL('../carreteras/', import.meta.url);
for (const archivo of readdirSync(carpeta).filter((n) => n.endsWith('.json'))) {
  test(`${archivo}: rodada entera a 200 W, el rodillo sigue la carretera sin tirones`, () => {
    const ficha = JSON.parse(readFileSync(new URL(archivo, carpeta)));
    const bruto = readFileSync(new URL(ficha.bruto, carpeta));
    const recorrido = new Recorrido(new Carretera(ficha, bruto.buffer.slice(bruto.byteOffset, bruto.byteOffset + bruto.length)));
    const dureza = new Dureza();
    const [ultimas, lejos] = [[], []];
    let [m, velocidad, maxima] = [0, 0, 0];
    for (let s = 0; m < recorrido.largo - 1; s += 0.5) {
      const { pendiente } = recorrido.punto(m);
      ({ velocidad, metros: m } = ((r) => ({ velocidad: r.velocidad, metros: m + r.metros }))(avanzar({ velocidad, segundos: 0.5, vatios: 200, peso: 75, pendiente })));
      const pide = dureza.paso(s * 1000, { enMarcha: true, pendiente, vatios: 200, cadencia: 85 });
      if (ultimas.length === 2) assert.ok(pide - ultimas.shift() <= 1.11, `tirón en el metro ${Math.round(m)}`);
      ultimas.push(pide);
      // En las bajadas de más del 10 % el rodillo no da para más: ahí lo suyo es quedarse en su límite
      if (s > 20) lejos.push(Math.abs(pide - Math.min(LIMITE.max, Math.max(LIMITE.min, pendiente))));
      maxima = Math.max(maxima, pide);
    }
    lejos.sort((x, y) => x - y);
    assert.ok(lejos[Math.floor(lejos.length * 0.99)] < 0.5, `se separa ${lejos[Math.floor(lejos.length * 0.99)]}`);
    assert.ok(maxima > 4);
  });
}
