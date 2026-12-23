import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { VozDeCasa } from '../js/compania/familia.js';
import { EL, ELLA } from '../js/compania/frases/familia.js';
import { Memoria } from '../js/compania/memoria.js';
import { Carretera, MEDIO_ANCHO } from '../js/mundo/carretera.js';
import { casaDe, leerCasa } from '../js/mundo/casa/datos.js';
import { punto } from '../js/mundo/lugar/sitios.js';

const via = (nombre) => {
  const leer = (tipo) => readFileSync(new URL(`../carreteras/${nombre}.${tipo}`, import.meta.url));
  const bruto = leer('bin');
  return new Carretera(JSON.parse(leer('json')), bruto.buffer.slice(bruto.byteOffset, bruto.byteOffset + bruto.length));
};
// Un sitio cualquiera, a la salida de una rotonda
const DATO = { rotulo: ' Casa   Prueba ', rotonda: 'Arriondas', dx: 0, dz: 0, giro: 0, el: { nombre: 'Él', ropa: '#112233', gorro: 'boina' }, ella: { nombre: 'Ella' } };

test('los datos de la casa se limpian, y si no valen no hay casa', () => {
  const casa = leerCasa(DATO);
  assert.equal(casa.rotulo, 'Casa Prueba');
  assert.deepEqual([casa.el.ropa, casa.el.gorro, casa.el.gafas], ['#112233', 'boina', 'no']);
  assert.equal(leerCasa({ ...DATO, el: { gorro: 'constructor', ropa: 'red' } }).el.gorro, 'gorra');
  assert.match(leerCasa({ ...DATO, el: { ropa: 'red' } }).el.ropa, /^#[0-9a-f]{6}$/);
  assert.deepEqual([casa.el.barba, casa.ella.barba, casa.ella.dentro], ['bigote', 'no', null]);
  for (const malo of [undefined, null, 7, 'x', [], {}, { ...DATO, dx: '3' }, { ...DATO, giro: NaN }, { ...DATO, rotonda: 5 }]) assert.equal(leerCasa(malo), null);
});

test('solo sale en las carreteras que pasan por delante, y no cambia la calzada', () => {
  const fito = via('vuelta-el-fito');
  const r = fito.rotondas.find(({ nombre }) => nombre === 'Arriondas');
  // Un kilómetro después de la rotonda, a la izquierda
  const s = r.s[1] + 1000;
  const [x, , z] = fito.junto(s, -20.5);
  const p = fito.punto(s);
  const datos = leerCasa({ ...DATO, dx: x - r.x, dz: z - r.z, giro: Math.atan2(-Math.cos(p.rumbo), Math.sin(p.rumbo)) });
  const casa = casaDe(fito, datos);
  assert.ok(Math.abs(casa.s - s) < 12);
  for (const a of [-0.5, 0, 0.5]) for (const b of [-0.5, 0.5]) assert.ok(fito.distancia(...punto(casa, a * casa.ancho, b * casa.fondo), 40) > 8);
  fito.explanar([casa]);
  for (let q = s - 40; q < s + 40; q += 5) {
    for (const l of [-MEDIO_ANCHO, MEDIO_ANCHO]) { const [a, y, c] = fito.junto(q, l); assert.ok(fito.suelo(a, c) < y); }
  }
  assert.equal(casaDe(fito, null), null);
  assert.equal(casaDe(fito, { ...datos, dx: datos.dx + 900, dz: datos.dz + 900 }), null);
  assert.equal(casaDe(via('gijon-la-pola'), datos), null);
});

test('te llama una vez por pasada, y ella solo contesta después', () => {
  const dichos = [];
  const voz = new VozDeCasa({ memoria: new Memoria(), decir: (...d) => dichos.push(d), azar: () => 0.3 });
  const casa = { distancia: 400, hacen: { el: 'ordenador', ella: 'leer' }, datos: leerCasa(DATO), hablando: null };
  const pasar = () => { for (let m = -400; m < 400; m += 0.7) { casa.distancia = Math.hypot(m, 20); voz.avanzar(0.1, casa, 2); } };
  pasar();
  assert.deepEqual(dichos.map(([quien, nombre]) => [quien, nombre]), [['el', 'Él'], ['ella', 'Ella']]);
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
