import test from 'node:test';
import assert from 'node:assert/strict';
import { Informes } from '../js/informes.js';

/** Como localStorage: las claves son propiedades suyas. */
function almacenDe(tope = Infinity) {
  const metodos = {
    getItem(clave) { return this[clave] ?? null; },
    removeItem(clave) { delete this[clave]; },
    setItem(clave, valor) {
      const suma = Object.entries(this).reduce((n, [c, v]) => n + (c === clave ? 0 : v.length), valor.length);
      if (suma > tope) throw new Error('lleno');
      this[clave] = valor;
    },
  };
  return Object.create(metodos);
}
const abrir = (almacen, abierta) => new Informes({ almacen, abierta, version: 'Versión de prueba', navegador: 'Chrome' });
const rodar = (almacen, abierta, lineas) => {
  const uno = abrir(almacen, abierta);
  uno.empezar();
  uno.poner(lineas);
  uno.repasar(abierta + 60000);
  return uno;
};

test('al volver a abrir la página está el informe de la vez anterior, entero', () => {
  const almacen = almacenDe();
  rodar(almacen, 1000, ['10:00:00  Pedales: conectado']);
  const [anterior, ...mas] = abrir(almacen, 2000).anteriores();
  assert.equal(mas.length, 0);
  assert.equal(anterior.desde, 1000);
  assert.equal(anterior.hasta, 61000);
  assert.equal(anterior.texto, 'RoadAsturias Versión de prueba\nChrome\n10:00:00  Pedales: conectado');
});

test('sin conectar nada no se guarda, y el de ahora no sale entre los anteriores', () => {
  const almacen = almacenDe();
  const uno = abrir(almacen, 1000);
  uno.poner(['nada']);
  uno.repasar(99999, { ya: true });
  assert.equal(Object.keys(almacen).length, 0);
  assert.deepEqual(rodar(almacen, 2000, ['algo']).anteriores(), []);
});

test('no se escribe más de una vez cada 5 segundos, salvo al irse', () => {
  const almacen = almacenDe();
  const uno = rodar(almacen, 0, ['a']);
  const guardado = () => abrir(almacen, 5).anteriores()[0].lineas.length;
  uno.poner(['a', 'b']);
  uno.repasar(62000);
  assert.equal(guardado(), 1);
  uno.repasar(62000, { ya: true });
  assert.equal(guardado(), 2);
});

test('solo quedan los últimos, también cuando la hora tiene una cifra más', () => {
  const almacen = almacenDe();
  for (const abierta of [800, 900, 1000, 1100, 1200, 1300, 1400, 1500]) rodar(almacen, abierta, ['x']);
  assert.deepEqual(abrir(almacen, 9999).anteriores().map((i) => i.desde), [1500, 1400, 1300, 1200, 1100, 1000]);
});

test('si no queda sitio se van los más viejos, y si aun así no cabe no se rompe nada', () => {
  const almacen = almacenDe(500);
  for (const abierta of [1000, 2000, 3000]) rodar(almacen, abierta, ['x'.repeat(150)]);
  const quedan = abrir(almacen, 9999).anteriores().map((i) => i.desde);
  assert.equal(quedan[0], 3000);
  assert.ok(quedan.length < 3);
  assert.doesNotThrow(() => rodar(almacen, 4000, ['x'.repeat(900)]));
});
