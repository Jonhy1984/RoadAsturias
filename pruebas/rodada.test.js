// Al dejar de pedalear por la carretera: en llano se para pronto, cuesta abajo se sigue, y pedaleando no se nota. Y los tiempos, parecidos a los de la calle.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { avanzar, BICI, EN_CARRETERA } from '../js/fisica/velocidad.js';
import { Carretera } from '../js/mundo/carretera.js';
import { Rodada } from '../js/rodada.js';

/** Rueda con esos datos, que pueden depender del segundo, y devuelve la rodada. */
function rodar(segundos, datos, { velocidad = 0, hasta = () => false } = {}) {
  const r = new Rodada(0, 75);
  r.avanzar(0, { estado: 'en marcha', enRuta: true });
  r.velocidad = velocidad;
  let t = 0;
  while (t < segundos && !hasta(r)) { t += 0.1; r.avanzar(t * 1000, { estado: 'en marcha', enRuta: true, ...datos(t) }); }
  return { r, t };
}
const parado = (r) => r.velocidad < 0.1;

test('en llano, sin pedalear, se para en unos segundos', () => {
  for (const [kmh, menos] of [[10, 12], [20, 20], [30, 30]]) {
    const { t } = rodar(300, () => ({ vatios: 0 }), { velocidad: kmh / 3.6, hasta: parado });
    assert.ok(t > 5 && t < menos, `desde ${kmh}: ${t.toFixed(0)} s`);
  }
});

test('cuesta abajo se sigue rodando sin ese frenado', () => {
  for (const pendiente of [-1, -3, -7]) {
    const { r } = rodar(60, () => ({ vatios: 0, pendiente }), { velocidad: 20 / 3.6 });
    let v = 20 / 3.6;
    for (let i = 0; i < 600; i += 1) v = avanzar({ velocidad: v, segundos: 0.1, vatios: 0, peso: 75, pendiente, bici: EN_CARRETERA }).velocidad;
    assert.ok(Math.abs(r.velocidad - v) < 0.02 && r.velocidad > 4, `${pendiente} %: ${r.velocidad}`);
  }
});

test('pedaleando, la velocidad y los metros no notan ese frenado, aunque se cuele un cero', () => {
  const vatios = (t) => (t % 20 < 1 ? 0 : 16 + 150 * (1 + Math.sin(t / 9)));
  const pendiente = (t) => 6 * Math.sin(t / 40);
  const { r } = rodar(600, (t) => ({ vatios: vatios(t), pendiente: pendiente(t) }));
  let [v, m, t, antes] = [0, 0, 0, 0];
  while (t < 600) {
    t += 0.1;
    const paso = avanzar({ velocidad: v, segundos: (t * 1000 - antes) / 1000, vatios: vatios(t), peso: 75, pendiente: pendiente(t), bici: EN_CARRETERA });
    antes = t * 1000;
    v = paso.velocidad;
    m += paso.metros;
  }
  assert.equal(r.velocidad, v);
  assert.equal(r.metros, m);
});

test('en la pista y en las carreras no cambia nada', () => {
  const { r } = rodar(30, () => ({ vatios: 0, enRuta: false }), { velocidad: 20 / 3.6 });
  assert.ok(r.velocidad * 3.6 > 10, String(r.velocidad * 3.6));
});

test('en la pista, los vatios dan la misma velocidad que siempre', () => {
  const { r } = rodar(300, () => ({ vatios: 200, enRuta: false }));
  let v = 0;
  for (let i = 0; i < 3000; i += 1) v = avanzar({ velocidad: v, segundos: 0.1, vatios: 200, peso: 75, bici: BICI }).velocidad;
  assert.ok(Math.abs(r.velocidad - v) < 0.001);
  assert.deepEqual([BICI.aire, BICI.roce, BICI.peso], [0.3, 0.004, 8], 'con estos se le describe la carretera al rodillo');
});

test('La Madera, con los vatios de una salida de verdad, sale en un tiempo parecido al de la calle', () => {
  const carpeta = new URL('../carreteras/', import.meta.url);
  const ficha = JSON.parse(readFileSync(new URL('gijon-la-pola.json', carpeta), 'utf8'));
  const { buffer, byteOffset, byteLength } = readFileSync(new URL(ficha.bruto, carpeta));
  const via = new Carretera(ficha, buffer.slice(byteOffset, byteOffset + byteLength));
  // [del metro, al metro, vatios, segundos en la calle]
  for (const [desde, hasta, vatios, calle] of [[4560, 10985, 211, 21 * 60 + 7], [10985, 19985, 206, 14 * 60]]) {
    const r = new Rodada(0, 72);
    r.avanzar(0, { estado: 'en marcha', enRuta: true });
    r.velocidad = 7;
    let t = 0;
    while (r.metros < hasta - desde) { t += 0.5; r.avanzar(t * 1000, { estado: 'en marcha', enRuta: true, vatios, pendiente: via.punto(desde + r.metros).pendiente }); }
    assert.ok(Math.abs(t / calle - 1) < 0.05, `${desde}: ${t.toFixed(0)} s, y en la calle ${calle}`);
  }
});
