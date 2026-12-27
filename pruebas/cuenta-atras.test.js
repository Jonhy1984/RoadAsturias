import test from 'node:test';
import assert from 'node:assert/strict';
import { Cuenta, queViene } from '../js/entrenos/cuenta-atras.js';

const igual = (v) => v;
const suave = { tipo: 'descanso', inicio: 0, segundos: 15, desde: 100, hasta: 100 };
const libre = { tipo: 'series', inicio: 15, segundos: 30, desde: 250, hasta: 250, libre: true, serie: 1, series: 13 };

test('Dice qué viene: fuerte o suave, cuánto dura y a qué vatios', () => {
  assert.deepEqual(queViene(suave, libre, igual), { texto: 'Fuerte, 30 s, libre', fuerte: true });
  assert.deepEqual(queViene(libre, suave, igual), { texto: 'Suave, 15 s, 100 W', fuerte: false });
  assert.equal(queViene(suave, { ...suave, segundos: 600, tipo: 'constante', libre: true }, igual).texto, '10 min, libre');
  assert.equal(queViene(suave, { ...suave, segundos: 600, desde: 200, hasta: 250 }, (v) => v / 2).texto, 'Fuerte, 10 min, de 100 a 125 W');
  assert.equal(queViene(suave, undefined, igual).texto, 'Fin del entreno');
});

/** Un bloque detrás de otro, con el entreno avisando cada segundo y la cuenta mirándose cada 50 ms. */
function hacer(fila, { parar = () => false, desfase = 370 } = {}) {
  const visto = [];
  let ahora = 0;
  const cuenta = new Cuenta((aviso) => visto.push([ahora / 1000, aviso && (aviso.numero || 'ya')]));
  const total = fila.at(-1).inicio + fila.at(-1).segundos;
  const seguir = () => {
    const s = ahora / 1000;
    const tramo = fila.findLast((t) => t.inicio <= s);
    cuenta.seguir(ahora, s >= total || parar(s) ? null : { tramo, queda: (tramo.inicio + tramo.segundos - s) * 1000, viene: {} });
  };
  for (; ahora <= total * 1000 + 2000; ahora += 10) {
    if (ahora % 1000 === desfase) seguir();
    if (ahora % 50 === 0 && cuenta.activa && cuenta.tic(ahora)) seguir();
  }
  return visto;
}

test('Canta los cinco últimos segundos, cada uno a su hora, y el cambio una sola vez', () => {
  const visto = hacer([suave, libre]);
  assert.deepEqual(visto.slice(0, 7).map(([, n]) => n), [5, 4, 3, 2, 1, 'ya', null]);
  visto.slice(0, 6).forEach(([s], i) => assert.ok(Math.abs(s - 10 - i) <= 0.051, `${visto[i][1]} a los ${s} s`));
  assert.deepEqual(visto.slice(7).map(([, n]) => n), [5, 4, 3, 2, 1, 'ya', null]);
});

test('En pausa se quita, y en bloques muy cortos no pisa el cambio anterior', () => {
  assert.deepEqual(hacer([suave], { parar: (s) => s > 12 }).map(([, n]) => n), [5, 4, 3, null]);
  const corto = [{ ...suave, segundos: 4 }, { ...suave, inicio: 4, segundos: 4 }];
  assert.deepEqual(hacer(corto).map(([, n]) => n).slice(0, 5), [2, 1, 'ya', null, 2]);
});
