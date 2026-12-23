import assert from 'node:assert/strict';
import { test } from 'node:test';
import { iguales, juntarEntrenos, juntarPerfil, repartirSalidas } from '../js/nube/juntar.js';

const e = (id, valor = 1) => ({ id, nombre: id, valor });
const idNuevo = () => 'nuevo';

test('iguales no mira el orden de los campos', () => {
  assert.ok(iguales({ a: 1, b: [{ c: 2 }] }, { b: [{ c: 2 }], a: 1 }));
  assert.ok(!iguales({ a: 1 }, { a: 1, b: 2 }));
  assert.ok(!iguales({ a: undefined }, { b: 1 }));
  assert.ok(!iguales([1], { 0: 1 }));
  assert.ok(!iguales(null, {}));
});

test('el perfil: gana quien haya cambiado', () => {
  const base = { nombre: 'U', ftp: 200, peso: 70 };
  assert.deepEqual(juntarPerfil({ base, aqui: { ...base, ftp: 210 }, drive: { ...base, peso: 69 } }), { perfil: { nombre: 'U', ftp: 210, peso: 69 }, dudas: [] });
  assert.deepEqual(juntarPerfil({ base, aqui: { ...base, peso: null }, drive: base }).perfil.peso, null);
  assert.deepEqual(juntarPerfil({ base, aqui: { ...base, ftp: 210 }, drive: { ...base, ftp: 220 } }).dudas, ['ftp']);
});

test('el perfil la primera vez: lo vacío no pisa, y lo distinto se pregunta', () => {
  const r = juntarPerfil({ aqui: { nombre: 'U', ftp: 200, manda: 'pedales' }, drive: { nombre: 'U', ftp: null, peso: 70, manda: 'rodillo' } });
  assert.deepEqual(r, { perfil: { nombre: 'U', ftp: 200, peso: 70, manda: 'pedales' }, dudas: ['manda'] });
});

test('los entrenos: se suman, se cambian y se borran', () => {
  const base = [e('a'), e('b'), e('c')];
  // Aquí se borra a y se cambia b; en Drive se borra c y se añade d
  const r = juntarEntrenos({ base, aqui: [e('b', 2), e('c')], drive: [e('a'), e('b'), e('d')], idNuevo });
  assert.deepEqual(r, [e('b', 2), e('d')]);
});

test('los entrenos: ante la duda no se pierde ninguno', () => {
  const base = [e('a')];
  assert.deepEqual(juntarEntrenos({ base, aqui: [], drive: [e('a', 2)], idNuevo }), [e('a', 2)]);
  assert.deepEqual(juntarEntrenos({ base, aqui: [e('a', 2)], drive: [], idNuevo }), [e('a', 2)]);
  const dos = juntarEntrenos({ base, aqui: [e('a', 2)], drive: [e('a', 3)], idNuevo });
  assert.deepEqual(dos.map((x) => [x.id, x.valor]), [['a', 2], ['nuevo', 3]]);
  assert.deepEqual(juntarEntrenos({ aqui: [e('a')], drive: [e('b')], idNuevo }).map((x) => x.id), ['a', 'b']);
});

test('las salidas: cada una a su sitio', () => {
  const plan = repartirSalidas({
    base: new Map([['igual', 1], ['tocadaAqui', 1], ['tocadaAlli', 1], ['borradaAlli', 1], ['borradaAqui', 1], ['perdida', 1]]),
    aqui: new Map([['igual', 1], ['tocadaAqui', 2], ['tocadaAlli', 1], ['borradaAlli', 1], ['nueva', 1], ['copiaVieja', 1]]),
    drive: new Map([['igual', 1], ['tocadaAqui', 1], ['tocadaAlli', 2], ['borradaAqui', 1], ['otra', 1], ['perdida', 1]]),
    borradasAqui: new Set(['borradaAqui']),
    borradasDrive: new Set(['borradaAlli', 'copiaVieja']),
  });
  assert.deepEqual(plan, {
    subir: ['nueva'], bajar: ['otra', 'perdida'], cambiarAqui: ['tocadaAlli'], cambiarDrive: ['tocadaAqui'],
    borrarAqui: ['borradaAlli'], borrarDrive: ['borradaAqui'],
  });
});
