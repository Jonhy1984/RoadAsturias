import assert from 'node:assert/strict';
import test from 'node:test';
import { Apretar } from '../js/ruta/apretar.js';

/** Mira cada 16 ms hasta «fin» y devuelve cuándo llega a 1, o null. */
const cuando = (a, desde, fin, teclas = []) => {
  let hecho = null;
  for (let t = desde; t < fin; t += 16) {
    for (const [cual, hora] of teclas) if (hora >= t && hora < t + 16) a[cual](hora);
    if (a.parte(t + 16) === 1) { assert.equal(hecho, null, 'dos veces'); hecho = t + 16; }
  }
  return hecho;
};

test('apretada de verdad vale a los 1,2 segundos, y una sola vez aunque se siga apretando', () => {
  const a = new Apretar();
  const hecho = cuando(a, 0, 6000, [['apretar', 0]]);
  assert.ok(hecho >= 1200 && hecho < 1240, `${hecho}`);
  a.soltar(6000);
  assert.ok(cuando(a, 7000, 9000, [['apretar', 7000]]));
});

test('soltarla antes o darle toques sueltos no hace nada, ni saca el letrero', () => {
  const a = new Apretar();
  for (const [cada, veces] of [[400, 12], [900, 4]]) {
    const teclas = Array.from({ length: veces }, (_, i) => [['apretar', 10000 * cada + i * cada], ['soltar', 10000 * cada + i * cada + 80]]).flat();
    for (let t = 10000 * cada; t < 10000 * cada + 6000; t += 16) {
      for (const [cual, hora] of teclas) if (hora >= t && hora < t + 16) a[cual](hora);
      assert.equal(a.parte(t + 16), 0);
    }
  }
  a.apretar(9e6);
  assert.ok(a.parte(9e6 + 900) > 0.5);
  a.soltar(9e6 + 950);
  assert.equal(a.parte(9e6 + 960), 0);
});

test('los golpecitos seguidos de BikeControl, uno cada cuarto de segundo, valen lo mismo', () => {
  const a = new Apretar();
  const teclas = Array.from({ length: 14 }, (_, i) => [['apretar', 550 + i * 250], ['soltar', 600 + i * 250]]).flat();
  const hecho = cuando(a, 0, 5000, teclas);
  assert.ok(hecho > 1700 && hecho < 1900, `${hecho}`);
});
