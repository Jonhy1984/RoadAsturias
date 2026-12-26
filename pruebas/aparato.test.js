// Los vatios que empujan la bici: hay pedales que se callan al parar las piernas, y ese último dato no puede seguir empujando.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Aparato } from '../js/conexion/aparato.js';

function conVatios(vatios, hora) {
  const aparato = new Aparato({ fuentes: [{ id: 'Power', crearLector: () => () => ({}) }] }, { cambio() {} });
  Object.assign(aparato, { estado: 'conectado', ultimoDato: hora });
  aparato.lecturas.set('Power', { vatios, hora });
  aparato.cuenta.paquetes = 1;
  return aparato;
}

test('mientras llegan datos, empujan los vatios que marca', () => {
  const pedales = conVatios(180, 10000);
  assert.equal(pedales.empuje(10000), 180);
  assert.equal(pedales.empuje(11500), 180, 'un paquete perdido no se nota');
});

test('si los pedales se callan, dejan de empujar aunque el último dato aún se vea', () => {
  const pedales = conVatios(96, 10000);
  assert.equal(pedales.empuje(12100), 0);
  assert.equal(pedales.valor('vatios', 12100), 96);
});

test('recién reconectado, lo de antes no cuenta: hasta que no llega un dato nuevo, no está recibiendo', () => {
  const pedales = conVatios(180, 10000);
  assert.equal(pedales.recibiendo(10000), true);
  pedales.empezarCuenta(); // conexión nueva
  pedales.ultimoDato = 12000;
  assert.equal(pedales.recibiendo(12000), false);
  assert.equal(pedales.valor('vatios', 12000), undefined);
});
