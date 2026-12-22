import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Zonas } from '../js/mundo/zonas.js';

function montaje() {
  const puestas = new Set();
  const obra = {
    compartido: new Set(),
    * montar() { yield; yield; return []; },
    alPoner(zona, puesta) { if (puesta) puestas.add(zona); else puestas.delete(zona); },
  };
  const zonas = Array.from({ length: 80 }, (_, i) => ({ x: i * 250, z: 0 }));
  return { puestas, zonas: new Zonas(zonas, obra) };
}

test('zonas: al salir solo se espera por lo que hay alrededor', async () => {
  const { puestas, zonas } = montaje();
  const partes = [];
  await zonas.preparar({ x: 0, z: 0 }, (p) => partes.push(p));
  assert.equal(zonas.faltan({ x: 0, z: 0 }), 0);
  assert.ok(puestas.size < 10);
  assert.ok(partes.every((p) => p >= 0 && p <= 1));
});

test('zonas: rodando siempre está puesto lo de delante, y lo de atrás se quita', () => {
  const { puestas, zonas } = montaje();
  zonas.trabajar(20, [{ x: 0, z: 0 }]);
  for (let x = 0; x < 18000; x += 100) {
    zonas.trabajar(5, [{ x, z: 0 }, { x: x + 700, z: 0 }]);
    assert.equal(zonas.faltan({ x, z: 0 }), 0, `falta mundo en ${x}`);
  }
  assert.ok([...puestas].every((z) => z.x > 11000));
});
