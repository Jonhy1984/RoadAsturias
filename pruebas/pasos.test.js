import assert from 'node:assert/strict';
import test from 'node:test';
import { tramos } from '../js/entrenos/modelo.js';
import { agrupar, donde, porDelante } from '../js/entrenos/pasos.js';

const fila = tramos({ bloques: [
  { tipo: 'calentamiento', segundos: 600, desde: 50, hasta: 75 },
  { tipo: 'series', repeticiones: 3, segundos: 30, valor: 150, descanso: { segundos: 15, valor: 50 } },
  { tipo: 'constante', segundos: 15, valor: 50 },
  { tipo: 'constante', segundos: 180, valor: 60 },
  { tipo: 'series', repeticiones: 2, segundos: 600, valor: 95, descanso: { segundos: 300, valor: 50 } },
  { tipo: 'calma', segundos: 300, desde: 60, hasta: 40 },
] });
const enCorto = (grupos) => grupos.map((g) => `${g.veces}x${g.pasos.map((t) => t.segundos).join('/')}`);

test('Las series van juntas, con el descanso de detrás de la última si es igual', () => {
  const grupos = agrupar(fila);
  assert.deepEqual(enCorto(grupos), ['1x600', '3x30/15', '1x180', '2x600/300', '1x300']);
  assert.deepEqual(grupos.map((g) => [g.inicio, g.fin]), [[0, 1], [1, 7], [7, 8], [8, 11], [11, 12]]);
});

test('Se sabe en qué paso y en qué vuelta se está', () => {
  const grupos = agrupar(fila);
  const cual = (i) => { const d = donde(grupos, i); return [d.cual, d.paso, d.vuelta]; };
  assert.deepEqual([0, 1, 2, 5, 6, 7, 10, 11].map(cual), [[0, 0, 1], [1, 0, 1], [1, 1, 1], [1, 0, 3], [1, 1, 3], [2, 0, 1], [3, 0, 2], [4, 0, 1]]);
});

test('Series sin descanso, y series que no son iguales', () => {
  const serie = (n, segundos) => ({ tipo: 'series', serie: n, series: 3, segundos, desde: 200, hasta: 200 });
  assert.deepEqual(enCorto(agrupar([serie(1, 60), serie(2, 60), serie(3, 60)])), ['3x60']);
  assert.deepEqual(enCorto(agrupar([serie(1, 60), serie(2, 60), serie(3, 90)])), ['1x60', '1x60', '1x90']);
});

test('La lista empieza por el grupo de ahora y dice cuántos no caben', () => {
  const grupos = agrupar(fila);
  const ver = (cual, renglones) => { const l = porDelante(grupos, cual, renglones); return [enCorto(l.grupos).length, l.mas]; };
  assert.deepEqual([ver(0, 20), ver(0, 4), ver(0, 5), ver(3, 1)], [[5, 0], [3, 2], [3, 2], [1, 1]]);
});
