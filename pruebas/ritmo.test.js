import test from 'node:test';
import assert from 'node:assert/strict';
import { A_TIRONES, CON_HUECOS, FLUIDO, Ritmo } from '../js/conexion/ritmo.js';

const llenar = (ritmo, desde, hasta, paso) => { for (let t = desde; t <= hasta; t += paso) ritmo.anotar(t); };

test('Diez datos por segundo seguidos es fluido', () => {
  const r = new Ritmo(0);
  llenar(r, 0, 20000, 100);
  assert.equal(r.nivel(20050), FLUIDO);
  assert.equal(Math.round(r.porSegundo(20050)), 10);
  assert.deepEqual(r.segundoASegundo(20050, 3), [10, 10, 10]);
});

test('Un aparato de un dato por segundo también es fluido', () => {
  const r = new Ritmo(0);
  llenar(r, 0, 20000, 1000);
  assert.equal(r.nivel(20900), FLUIDO);
});

test('Los huecos bajan el nivel y se olvidan a los 10 segundos', () => {
  const r = new Ritmo(0);
  llenar(r, 0, 10000, 100);
  assert.equal(r.nivel(11500), A_TIRONES);
  assert.equal(r.nivel(13000), CON_HUECOS);
  llenar(r, 13000, 22000, 100);
  assert.equal(r.nivel(22000), CON_HUECOS);
  llenar(r, 22100, 24000, 100);
  assert.equal(r.nivel(24000), FLUIDO);
});
