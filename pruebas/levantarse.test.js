import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Levantarse } from '../js/fisica/levantarse.js';

/** Segundos de pie en un rato con los mismos vatios. */
function rato(l, segundos, vatios, cadencia, ftp) {
  let dePie = 0;
  for (let i = 0; i < segundos * 10; i++) if (l.mirar(0.1, vatios, cadencia, ftp)) dePie += 0.1;
  return dePie;
}

test('Rodando tranquilo no se levanta nunca, ni a estirar', () => {
  assert.equal(rato(new Levantarse(), 1800, 150, 88, 250), 0);
  assert.equal(rato(new Levantarse(), 1800, 240, 88, 250), 0);
});

test('Se levanta al arrancar fuerte y se sienta cuando coge el ritmo', () => {
  const l = new Levantarse();
  rato(l, 120, 130, 88, 250);
  const dePie = rato(l, 120, 290, 88, 250);
  assert.ok(dePie > 8 && dePie < 40, `${dePie} s`);
  assert.equal(rato(l, 60, 290, 88, 250), 0);
});

test('Esprintando va de pie todo el rato, y se sienta al poco de aflojar', () => {
  const l = new Levantarse();
  assert.ok(rato(l, 60, 400, 100, 250) > 59);
  assert.ok(rato(l, 60, 150, 90, 250) < 4.5);
});

test('Atrancado se levanta, según lo que mueve cada uno', () => {
  assert.ok(rato(new Levantarse(), 10, 170, 55, 200) > 9);
  assert.equal(rato(new Levantarse(), 10, 170, 55, 300), 0);
});

test('Sin pedalear se sienta en el acto, y sin FTP también funciona', () => {
  const l = new Levantarse();
  assert.ok(rato(l, 5, 400, 90) > 4);
  assert.equal(l.mirar(0.1, 0, 0), false);
});
