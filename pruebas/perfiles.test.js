import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';

const guardado = new Map();
globalThis.localStorage = {
  getItem: (clave) => guardado.get(clave) ?? null,
  setItem: (clave, valor) => { guardado.set(clave, String(valor)); },
  removeItem: (clave) => { guardado.delete(clave); },
};
const p = await import('../js/perfiles/almacen.js');
const { leerCopia } = await import('../js/salidas/copia.js');

const UNO = { nombre: 'Uno', ftp: 250, manda: 'pedales' };
const DOS = { nombre: 'Dos', ftp: null, manda: 'rodillo' };
beforeEach(() => guardado.clear());

test('Sin perfiles todo sigue como antes', () => {
  assert.equal(p.leerFtp(), undefined);
  assert.equal(p.leerManda(), 'pedales');
  p.guardarFtp(240);
  p.guardarManda('rodillo');
  assert.deepEqual([...guardado], [['roadasturias.ftp', '240'], ['roadasturias.manda', 'rodillo']]);
  assert.equal(p.leerFtp(), 240);
  assert.equal(p.leerManda(), 'rodillo');
});

test('Cada persona tiene lo suyo, y lo de antes no se borra ni se le cuela a nadie', () => {
  p.guardarFtp(240);
  p.crearPerfil(UNO);
  p.crearPerfil(DOS);
  assert.equal(p.perfilActual(), undefined);
  assert.equal(p.leerFtp(), undefined);
  p.elegirPerfil('Dos');
  assert.equal(p.leerFtp(), undefined);
  assert.equal(p.leerManda(), 'rodillo');
  p.guardarFtp(180);
  p.elegirPerfil('Uno');
  assert.equal(p.leerFtp(), 250);
  assert.equal(p.leerManda(), 'pedales');
  p.elegirPerfil('Dos');
  assert.equal(p.leerFtp(), 180);
  assert.equal(guardado.get('roadasturias.ftp'), '240');
});

test('El peso va con la persona, y lo que no es un peso no se guarda', () => {
  assert.equal(p.leerPeso(), null);
  p.guardarPeso(82.5);
  assert.equal(p.leerPeso(), 82.5);
  p.crearPerfil(UNO);
  p.crearPerfil(DOS);
  p.elegirPerfil('Uno');
  assert.equal(p.leerPeso(), null);
  p.guardarPeso(70);
  p.elegirPerfil('Dos');
  assert.equal(p.leerPeso(), null);
  p.elegirPerfil('Uno');
  assert.equal(p.leerPeso(), 70);
  p.guardarPeso(Number.NaN);
  assert.equal(p.leerPeso(), null);
});

test('Cambiar el nombre no cambia quién está elegido, y quitar deja a los demás', () => {
  p.crearPerfil({ ...UNO, peso: 70 });
  p.crearPerfil(DOS);
  p.elegirPerfil('Uno');
  p.cambiarPerfil('Uno', { nombre: 'Primero' });
  assert.deepEqual(p.perfilActual(), { ...UNO, nombre: 'Primero', peso: 70 });
  p.quitarPerfil('Primero');
  assert.deepEqual(p.perfiles(), [DOS]);
  assert.deepEqual(p.perfilActual(), DOS);
});

test('No deja guardar datos que no valen', () => {
  p.crearPerfil(UNO);
  assert.equal(p.pegaPerfil(DOS), null);
  assert.equal(p.pegaPerfil(UNO, 'Uno'), null);
  assert.match(p.pegaPerfil({ ...DOS, nombre: ' ' }), /nombre/);
  assert.match(p.pegaPerfil({ ...DOS, nombre: 'uno' }), /Ya hay/);
  assert.match(p.pegaPerfil({ ...DOS, manda: undefined }), /qué manda/);
  for (const ftp of [0, 49, 601, 200.5, NaN]) assert.match(p.pegaPerfil({ ...DOS, ftp }), /FTP/);
});

test('Si lo guardado no se entiende, no lo pisa', () => {
  guardado.set('roadasturias.perfiles', '[{');
  assert.deepEqual(p.perfiles(), []);
  assert.throws(() => p.crearPerfil(UNO), /No los toco/);
  assert.equal(guardado.get('roadasturias.perfiles'), '[{');
});

test('La copia lleva los perfiles, y al traerlos no se pisa a nadie', () => {
  const copia = JSON.stringify({ formato: 'copia de RoadAsturias', version: 1, salidas: [],
    ajustes: { 'roadasturias.perfiles': JSON.stringify([{ ...UNO, ftp: 300 }, DOS]), 'roadasturias.perfil': 'Dos' } });
  const { perfiles, ajustes } = leerCopia(copia);
  assert.deepEqual(ajustes, [['roadasturias.perfil', 'Dos']]);
  p.crearPerfil(UNO);
  assert.equal(p.traerPerfiles(perfiles), 1);
  assert.deepEqual(p.perfiles(), [UNO, DOS]);
});

test('El peso y la estatura del perfil se quedan guardados, y se avisa si son raros', () => {
  const datos = { ...UNO, peso: 72.5, estatura: 178, muneco: 2 };
  assert.equal(p.pegaPerfil(datos), null);
  assert.match(p.pegaPerfil({ ...UNO, peso: 7 }), /peso/);
  assert.match(p.pegaPerfil({ ...UNO, estatura: 1.78 }), /centímetros/);
  p.crearPerfil(datos);
  p.elegirPerfil('Uno');
  assert.deepEqual(p.perfilActual(), datos);
  p.cambiarPerfil('Uno', { ftp: 260 });
  assert.equal(p.perfilActual().estatura, 178);
  assert.equal(p.leerPeso(), 72.5);
});

test('Cada perfil tiene su muñeco, elegido o por orden de llegada', () => {
  p.crearPerfil(UNO);
  p.crearPerfil(DOS);
  assert.deepEqual(['Uno', 'Dos'].map(p.munecoDe), [1, 2]);
  p.cambiarPerfil('Uno', { muneco: 2 });
  p.cambiarPerfil('Dos', { muneco: 1 });
  assert.deepEqual(['Uno', 'Dos'].map(p.munecoDe), [2, 1]);
});
