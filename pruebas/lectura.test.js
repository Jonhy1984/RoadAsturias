import test from 'node:test';
import assert from 'node:assert/strict';
import { crearLectorPotencia, leerIndoorBike, leerPulso } from '../js/conexion/lectura.js';
import { Sesion, formatoTiempo } from '../js/sesion.js';

const vista = (...bytes) => new DataView(Uint8Array.from(bytes).buffer);

test('FTMS: velocidad, cadencia y potencia', () => {
  assert.deepEqual(leerIndoorBike(vista(0x44, 0, 0x4e, 0x0c, 0xb4, 0, 0xfa, 0)), { velocidad: 31.5, cadencia: 90, vatios: 250 });
});

test('FTMS: con todos los campos anteriores a la potencia', () => {
  const v = vista(0x7e, 0, 1, 0, 2, 0, 0xaa, 0, 9, 9, 5, 5, 5, 7, 0, 0x2c, 0x01);
  assert.deepEqual(leerIndoorBike(v), { velocidad: 0.01, cadencia: 85, vatios: 300 });
});

test('FTMS: sin velocidad y con potencia negativa', () => {
  assert.deepEqual(leerIndoorBike(vista(0x41, 0, 0xfb, 0xff)), { vatios: -5 });
});

test('Potencia: cadencia a partir de las pedaladas, también al dar la vuelta el contador', () => {
  const leer = crearLectorPotencia();
  const paquete = (vueltas, hora) => {
    const v = new DataView(new ArrayBuffer(14));
    v.setUint16(0, 0b110000, true);
    v.setInt16(2, 200, true);
    v.setUint16(10, vueltas, true);
    v.setUint16(12, hora, true);
    return v;
  };
  assert.deepEqual(leer(paquete(65535, 65024), 0), { vatios: 200, cadencia: 0 });
  assert.equal(leer(paquete(0, 512), 1000).cadencia, 60);
  assert.equal(leer(paquete(0, 512), 2000).cadencia, 60);
  assert.equal(leer(paquete(0, 512), 5000).cadencia, 0);
});

test('Pulso: 8 bits, 16 bits y sin contacto', () => {
  assert.deepEqual(leerPulso(vista(0x00, 142)), { pulso: 142, contacto: true });
  assert.deepEqual(leerPulso(vista(0x17, 150, 0, 1, 2)), { pulso: 150, contacto: true });
  assert.deepEqual(leerPulso(vista(0x04, 80)), { pulso: 80, contacto: false });
  assert.deepEqual(leerPulso(vista(0x00, 0)), { pulso: 0, contacto: false });
});

test('Sesión: un corte pausa, y el tiempo parado no cuenta', () => {
  const s = new Sesion();
  s.empezar(0);
  for (let t = 1000; t <= 10000; t += 1000) s.avanzar(t);
  assert.equal(s.corte(10000), true);
  s.avanzar(60000);
  assert.equal(s.milisegundos, 10000);
  assert.equal(s.corte(60000), false);
  assert.equal(s.cortes, 1);
  s.seguir(60000);
  s.avanzar(61000);
  assert.equal(s.milisegundos, 11000);
  assert.equal(formatoTiempo(3725000), '1:02:05');
});
