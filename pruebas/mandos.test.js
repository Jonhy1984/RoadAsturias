import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cercano, vecino } from '../js/mandos/vecino.js';

const caja = (left, top, ancho = 100, alto = 50) => ({ left, top, right: left + ancho, bottom: top + alto });
// Dos anchas arriba y cuatro abajo, como el menú
const menu = [caja(0, 0, 220), caja(240, 0, 220), caja(0, 70), caja(120, 70), caja(240, 70), caja(360, 70)];
const ir = (desde, flecha) => vecino(menu[desde], menu, flecha);

test('las flechas van al de al lado, y en el borde no se mueven', () => {
  assert.equal(ir(0, 'ArrowRight'), 1);
  assert.equal(ir(1, 'ArrowLeft'), 0);
  assert.equal(ir(3, 'ArrowRight'), 4);
  assert.equal(ir(1, 'ArrowRight'), -1);
  assert.equal(ir(2, 'ArrowLeft'), -1);
  assert.equal(ir(0, 'ArrowUp'), -1);
  assert.equal(ir(5, 'ArrowDown'), -1);
});

test('arriba y abajo cambian de fila sin irse al otro lado', () => {
  assert.ok([2, 3].includes(ir(0, 'ArrowDown')));
  assert.ok([4, 5].includes(ir(1, 'ArrowDown')));
  assert.equal(ir(5, 'ArrowUp'), 1);
  assert.equal(ir(2, 'ArrowUp'), 0);
});

test('hacia los lados no salta a otra fila', () => {
  assert.equal(vecino(caja(0, 0), [caja(200, 200)], 'ArrowRight'), -1);
  assert.equal(vecino(caja(0, 0), [caja(200, 200)], 'ArrowDown'), 0);
});

test('si un botón desaparece se busca el más cercano', () => {
  assert.equal(cercano(caja(350, 75), menu), 5);
  assert.equal(cercano(caja(0, 0), []), -1);
});

test('arriba va a la fila de al lado aunque quede lejos hacia un lado', () => {
  const filas = [caja(900, 0), caja(0, 300), caja(120, 310), caja(900, 400)];
  assert.equal(vecino(filas[3], filas, 'ArrowUp'), 2);
});
