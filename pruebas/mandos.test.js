import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cercano, vecino } from '../js/mandos/vecino.js';

const caja = (left, top, ancho = 100, alto = 50) => ({ left, top, right: left + ancho, bottom: top + alto });
// Como el menú de verdad: los botones de la cabecera, dos puertas anchas y cuatro estrechas
const NOMBRES = ['quien', 'nube', 'datos', 'ruta', 'velodromo', 'indoor', 'entrenos', 'conexiones', 'salidas'];
const menu = [caja(850, 27, 280, 70), caja(1150, 27, 335, 70), caja(1507, 27, 240, 70), caja(52, 121, 896, 446), caja(972, 121, 896, 446),
  caja(52, 582, 437, 340), caja(512, 582, 437, 340), caja(972, 582, 437, 340), caja(1431, 582, 437, 340)];
const ir = (desde, flecha) => NOMBRES[vecino(menu[NOMBRES.indexOf(desde)], menu, flecha)] ?? null;

test('en el menú, a los lados se sigue la fila y en el borde no se mueve', () => {
  assert.equal(ir('ruta', 'ArrowRight'), 'velodromo');
  assert.equal(ir('velodromo', 'ArrowRight'), null);
  assert.equal(ir('velodromo', 'ArrowLeft'), 'ruta');
  assert.equal(ir('ruta', 'ArrowLeft'), null);
  for (const fila of [['quien', 'nube', 'datos'], ['indoor', 'entrenos', 'conexiones', 'salidas']]) {
    fila.forEach((uno, i) => {
      assert.equal(ir(uno, 'ArrowRight'), fila[i + 1] ?? null);
      assert.equal(ir(uno, 'ArrowLeft'), fila[i - 1] ?? null);
    });
  }
});

test('en el menú, arriba y abajo van a lo que queda enfrente, y de lo ancho a lo primero', () => {
  assert.equal(ir('ruta', 'ArrowDown'), 'indoor');
  assert.equal(ir('velodromo', 'ArrowDown'), 'conexiones');
  for (const uno of ['indoor', 'entrenos']) assert.equal(ir(uno, 'ArrowUp'), 'ruta');
  for (const uno of ['conexiones', 'salidas']) assert.equal(ir(uno, 'ArrowUp'), 'velodromo');
  assert.equal(ir('ruta', 'ArrowUp'), 'quien');
  assert.equal(ir('indoor', 'ArrowDown'), null);
});

test('hacia los lados no salta a otra fila', () => {
  assert.equal(vecino(caja(0, 0), [caja(200, 200)], 'ArrowRight'), -1);
  assert.equal(vecino(caja(0, 0), [caja(200, 200)], 'ArrowDown'), 0);
});

test('si un botón desaparece se busca el más cercano', () => {
  assert.equal(cercano(caja(1000, 700), menu), 7);
  assert.equal(cercano(caja(0, 0), []), -1);
});

test('arriba va a la fila de al lado aunque quede lejos hacia un lado', () => {
  const filas = [caja(900, 0), caja(0, 300), caja(120, 310), caja(900, 400)];
  assert.equal(vecino(filas[3], filas, 'ArrowUp'), 2);
});
