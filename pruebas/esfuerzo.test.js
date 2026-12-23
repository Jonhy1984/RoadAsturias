import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Esfuerzo } from '../js/esfuerzo.js';

const FTP = 200; // inventado
/** Tantos segundos igual, de imagen en imagen. */
const rato = (e, segundos, datos) => { for (let t = 0; t < segundos; t += 0.05) e.actualizar(0.05, { ftp: FTP, ...datos }); };

test('sin entreno, la zona sale de los vatios suavizados, sin saltar por un pico', () => {
  const e = new Esfuerzo();
  rato(e, 10, { vatios: 100 });
  assert.deepEqual([e.zona, e.suave, e.fuerte, e.bloque, e.conEntreno], [1, true, false, null, false]);
  rato(e, 1, { vatios: 500 });
  rato(e, 5, { vatios: 100 });
  assert.ok(e.suave && !e.fuerte);
  rato(e, 40, { vatios: 220 });
  assert.deepEqual([e.zona, e.fuerte, e.aTope], [5, true, true]);
});

test('sin FTP o sin vatios no se rompe', () => {
  const e = new Esfuerzo();
  rato(e, 10, { vatios: 250, ftp: undefined });
  assert.deepEqual([e.zona, e.suave, e.fuerte, e.aTope, e.recupera], [null, false, false, false, false]);
  rato(e, 10, { vatios: undefined });
  assert.ok(Number.isFinite(e.vatios));
});

test('con entreno manda lo que pide el tramo, y avisa antes de lo fuerte', () => {
  const e = new Esfuerzo();
  rato(e, 5, { vatios: 100, plan: { vatios: 100, queda: 60, luego: 230 } });
  assert.deepEqual([e.bloque, e.objetivo, e.cambia, e.yaViene], ['suave', 100, false, false]);
  rato(e, 1, { vatios: 100, plan: { vatios: 100, queda: 8, luego: 230 } });
  assert.deepEqual([e.cambia, e.yaViene], [true, true]);
  // Nada más empezar la serie ya es fuerte, aunque los vatios aún estén subiendo. La de verdad va en «real»
  rato(e, 0.5, { vatios: 110, plan: { vatios: 230, queda: 60, luego: 100 } });
  assert.deepEqual([e.bloque, e.zona, e.real, e.yaViene], ['fuerte', 5, 1, false]);
  rato(e, 60, { vatios: 230, plan: { vatios: 230, queda: 5, luego: 100 } });
  assert.deepEqual([e.cambia, e.yaViene], [true, false]);
  rato(e, 1, { vatios: 230, plan: { vatios: 100, queda: 60, luego: 230 } });
  assert.deepEqual([e.bloque, e.recupera], ['recuperacion', true]);
  // Un tramo libre no pide nada: cuenta lo que lleves
  rato(e, 30, { vatios: 150, plan: { vatios: null, queda: 60, luego: null } });
  assert.deepEqual([e.bloque, e.objetivo, e.zona, e.conEntreno], [null, null, 2, true]);
});

test('recuperarse se acaba, y un arreón corto no cuenta', () => {
  const e = new Esfuerzo();
  rato(e, 60, { vatios: 260 });
  rato(e, 30, { vatios: 80 });
  assert.ok(e.recupera);
  rato(e, 200, { vatios: 80 });
  assert.ok(!e.recupera && e.suave);
});
