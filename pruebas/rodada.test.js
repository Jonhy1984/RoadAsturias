// Rodar por la carretera: los tiempos, parecidos a los de la calle, y al dejar de pedalear manda lo mismo, sin frenos de más.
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

test('al dejar de pedalear solo frenan el aire y el roce, los mismos que pedaleando', () => {
  for (const [kmh, pendiente] of [[10, 0], [20, 0], [30, 0], [20, -1], [20, -3], [20, 2]]) {
    const { r } = rodar(25, () => ({ vatios: 0, pendiente }), { velocidad: kmh / 3.6 });
    let v = kmh / 3.6;
    for (let i = 0; i < 250; i += 1) v = avanzar({ velocidad: v, segundos: 0.1, vatios: 0, peso: 75, pendiente, bici: EN_CARRETERA }).velocidad;
    assert.ok(Math.abs(r.velocidad - v) < 0.03, `${kmh} km/h al ${pendiente} %: ${r.velocidad} y ${v}`);
  }
});

test('en llano, soltando los pedales a 20 por hora, se para en alrededor de un minuto', () => {
  const { t, r } = rodar(300, () => ({ vatios: 0 }), { velocidad: 20 / 3.6, hasta: parado });
  assert.ok(t > 50 && t < 80, `${t.toFixed(0)} s y ${r.metros.toFixed(0)} m`);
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

test('con un tope se va a eso como mucho, y al quitarlo se vuelve a coger velocidad', () => {
  const rodada = new Rodada(0, 75);
  const pasa = (desde, hasta, tope) => { for (let t = desde; t < hasta; t += 250) rodada.avanzar(t, { vatios: 220, estado: 'en marcha', enRuta: true, tope }); };
  pasa(0, 60000);
  assert.ok(rodada.velocidad > 7);
  const antes = rodada.metros;
  pasa(60000, 64000, 3);
  assert.equal(rodada.velocidad, 3);
  assert.ok(rodada.metros - antes < 14 && rodada.metros > antes);
  pasa(64000, 90000);
  assert.ok(rodada.velocidad > 6);
});
