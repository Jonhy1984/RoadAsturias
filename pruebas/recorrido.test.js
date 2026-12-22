import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { Carretera } from '../js/mundo/carretera.js';
import { Recorrido } from '../js/mundo/recorrido.js';

const carpeta = new URL('../carreteras/', import.meta.url);
const bruto = readFileSync(new URL('roces-la-pola.bin', carpeta));
const via = new Carretera(JSON.parse(readFileSync(new URL('roces-la-pola.json', carpeta))), bruto.buffer.slice(bruto.byteOffset, bruto.byteOffset + bruto.length));
const recorrido = new Recorrido(via);

test('se va y se vuelve sin saltos, sin quiebros y sin escalones', () => {
  let antes = recorrido.punto(0);
  for (let m = 1; m <= recorrido.largo; m += 1) {
    const p = recorrido.punto(m);
    const paso = Math.hypot(p.x - antes.x, p.z - antes.z);
    assert.ok(paso < 1.35 && paso > 0.6, `salto de ${paso} m en ${m}`);
    assert.ok(Math.abs(p.y - antes.y) < 0.16, `escalón en ${m}`);
    const giro = Math.abs(Math.atan2(Math.sin(p.rumbo - antes.rumbo), Math.cos(p.rumbo - antes.rumbo)));
    assert.ok(giro < 0.3, `quiebro de ${giro} en ${m}`);
    antes = p;
  }
});

test('en cada rotonda se deja la isleta a la izquierda, a la ida y a la vuelta', () => {
  for (const r of via.rotondas) {
    let vueltas = 0;
    for (let m = 1; m <= recorrido.largo; m += 1) {
      const p = recorrido.punto(m);
      const d = Math.hypot(p.x - r.x, p.z - r.z);
      assert.ok(d > r.radio - r.dentro + 1, `por encima de la isleta en ${m}`);
      if (d > r.radio + 2.5) continue;
      const izquierda = (r.x - p.x) * Math.cos(p.rumbo) - (r.z - p.z) * Math.sin(p.rumbo);
      assert.ok(izquierda > 0, `al revés en ${m}`);
      vueltas += 1;
    }
    assert.ok(vueltas > 60);
  }
});

test('se vuelve por el otro carril y se acaba donde se empezó', () => {
  const [ida, vuelta] = [recorrido.punto(5000), recorrido.punto(recorrido.largo - 5000)];
  assert.equal(ida.vuelve, false);
  assert.equal(vuelta.vuelve, true);
  const cerca = recorrido.punto(vuelta.s);
  assert.ok(Math.abs(Math.hypot(cerca.x - vuelta.x, cerca.z - vuelta.z) - 3.8) < 0.1);
  assert.ok(Math.abs(cerca.pendiente + vuelta.pendiente) < 0.001);
  assert.ok(recorrido.punto(recorrido.largo).s < 13);
});
