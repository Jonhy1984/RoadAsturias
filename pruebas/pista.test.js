// Que las ruedas pisen la madera del velódromo: ni dentro ni por el aire, en recta, en curva y por cualquier carril.
import assert from 'node:assert/strict';
import test from 'node:test';
import { VUELTA, apoyada, enMadera, junto, punto } from '../js/mundo/pista.js';

/** A qué altura está la madera justo debajo o encima de ese punto. */
function madera([x, , z], cerca) {
  let mejor = null;
  for (let s = cerca - 1.5; s <= cerca + 1.5; s += 0.01) {
    const [a, , b] = junto(s, 0);
    const { rumbo, peralte } = punto(s);
    const delante = (x - a) * Math.sin(rumbo) + (z - b) * Math.cos(rumbo);
    if (mejor && Math.abs(delante) >= mejor.delante) continue;
    const lado = -(x - a) * Math.cos(rumbo) + (z - b) * Math.sin(rumbo);
    mejor = { delante: Math.abs(delante), alto: lado * Math.tan(peralte) };
  }
  return mejor.alto;
}

test('las dos ruedas pisan la madera en toda la pista, por abajo y por arriba', () => {
  let cuestas = 0;
  for (const u of [0.42, 1.27, 2.7, 4.5, 6.3]) {
    for (let s = 0; s < VUELTA; s += 2.5) {
      const { sitio: [x, y, z], rumbo, cuesta } = apoyada(s, u);
      for (const [cual, k] of [['trasera', -0.43], ['delantera', 0.6]]) {
        const pisa = [x + Math.sin(rumbo) * Math.cos(cuesta) * k, y + Math.sin(cuesta) * k, z + Math.cos(rumbo) * Math.cos(cuesta) * k];
        const hueco = pisa[1] - madera(pisa, s + k);
        assert.ok(hueco > -0.002 && hueco < 0.025, `la rueda ${cual}, en el metro ${s} y a ${u} de la línea: ${(hueco * 100).toFixed(1)} cm`);
      }
      const [a, , b] = enMadera(s, u);
      assert.ok(Math.hypot(a - x, b - z) < 0.05);
      cuestas = Math.max(cuestas, cuesta);
    }
  }
  assert.ok(cuestas > 0.15, 'por arriba, entrar en la curva es subir');
});
