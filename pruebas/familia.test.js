import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { VozDeCasa } from '../js/compania/familia.js';
import { EL, ELLA } from '../js/compania/frases/familia.js';
import { Memoria } from '../js/compania/memoria.js';
import { Carretera, MEDIO_ANCHO } from '../js/mundo/carretera.js';
import { LA_CASA, casaDe } from '../js/mundo/casa/datos.js';
import { punto } from '../js/mundo/lugar/sitios.js';

const via = (nombre) => {
  const leer = (tipo) => readFileSync(new URL(`../carreteras/${nombre}.${tipo}`, import.meta.url));
  const bruto = leer('bin');
  return new Carretera(JSON.parse(leer('json')), bruto.buffer.slice(bruto.byteOffset, bruto.byteOffset + bruto.length));
};

test('solo sale en las carreteras que pasan por delante, y no cambia la calzada', () => {
  const fito = via('vuelta-el-fito');
  const casa = casaDe(fito);
  const { s } = casa;
  for (const a of [-0.5, 0, 0.5]) for (const b of [-0.5, 0.5]) assert.ok(fito.distancia(...punto(casa, a * casa.ancho, b * casa.fondo), 40) > 8);
  fito.explanar([casa]);
  for (let q = s - 40; q < s + 40; q += 5) {
    for (const l of [-MEDIO_ANCHO, MEDIO_ANCHO]) { const [a, y, c] = fito.junto(q, l); assert.ok(fito.suelo(a, c) < y); }
  }
  assert.equal(casaDe(fito, { ...LA_CASA, dx: LA_CASA.dx + 900, dz: LA_CASA.dz + 900 }), null);
  assert.equal(casaDe(via('gijon-la-pola')), null);
});

test('te llama una vez por pasada, y ella solo contesta después', () => {
  const dichos = [];
  const voz = new VozDeCasa({ memoria: new Memoria(), decir: (...d) => dichos.push(d), azar: () => 0.3 });
  const casa = { distancia: 400, hacen: { el: 'ordenador', ella: 'leer' }, datos: LA_CASA, hablando: null };
  const pasar = () => { for (let m = -400; m < 400; m += 0.7) { casa.distancia = Math.hypot(m, 20); voz.avanzar(0.1, casa, 2); } };
  pasar();
  assert.deepEqual(dichos.map(([quien, nombre]) => [quien, nombre]), [['el', LA_CASA.el.nombre], ['ella', LA_CASA.ella.nombre]]);
  assert.ok(!dichos.some(([, , frase]) => /[{|}]/.test(frase)));
  assert.equal(casa.hablando, null);
  pasar();
  assert.equal(dichos.filter(([quien]) => quien === 'el').length, 2);
  voz.avanzar(0.1, undefined, 1);
});

test('hay algo que decir para cada faena, y cabe en la viñeta', () => {
  const faenas = [...readFileSync(new URL('../js/mundo/casa/gente.js', import.meta.url), 'utf8').split('export function crearElla')[0].matchAll(/^ {4}(\w+): \{$/gm)].map(([, que]) => que);
  assert.equal(faenas.length, 6);
  for (const que of [...faenas, 'siempre']) assert.ok(EL[que]?.length > 2, que);
  for (const frase of [...Object.values(EL).flat(), ...ELLA]) assert.ok(frase.replace(/\{([^|]*)\|[^}]*\}/, '$1').length <= 62, frase);
});
