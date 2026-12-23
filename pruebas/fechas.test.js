import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { repartirAficion } from '../js/mundo/aficion.js';
import { Carretera } from '../js/mundo/carretera.js';
import { Casas } from '../js/mundo/casas.js';
import { subidas } from '../js/mundo/cimas.js';
import { cae, fiestasDe, traerFiestas } from '../js/mundo/fechas.js';
import { LADO_REYES, LADO_TRINEO, PASEO, POSTE, TIRA, repartir } from '../js/mundo/navidad/reparto.js';

const toca = (...fecha) => [...(fiestasDe(new Date(...fecha))[0]?.toca ?? [])].sort();

test('la Navidad empieza el 8 de diciembre y se quita sola al pasar Reyes', () => {
  assert.deepEqual(toca(2026, 11, 7, 23, 59), []);
  assert.deepEqual(toca(2026, 11, 8), ['gorros', 'luces']);
  assert.deepEqual(toca(2026, 11, 24, 23, 59), ['gorros', 'luces', 'papaNoel']);
  assert.deepEqual(toca(2026, 11, 25), ['gorros', 'luces', 'papaNoel']);
  assert.deepEqual(toca(2026, 11, 26), ['gorros', 'luces']);
  assert.deepEqual(toca(2026, 11, 31), ['gorros', 'luces']);
  assert.deepEqual(toca(2027, 0, 5), ['gorros', 'luces', 'reyes']);
  assert.deepEqual(toca(2027, 0, 6, 23, 59), ['gorros', 'luces', 'reyes']);
  assert.deepEqual(toca(2027, 0, 7), []);
  assert.deepEqual(toca(2027, 6, 1), []);
});

test('un día normal no se descarga nada', async () => assert.deepEqual(await traerFiestas(new Date(2027, 2, 3)), []));

test('las fechas de una fiesta pueden caer dentro del mismo año', () => {
  assert.ok(cae(new Date(2027, 5, 23), [[6, 23], [6, 24]]));
  assert.ok(!cae(new Date(2027, 5, 25), [[6, 23], [6, 24]]));
});

const carpeta = new URL('../carreteras/', import.meta.url);
const todo = new Set(['luces', 'papaNoel', 'reyes']);
const hacer = (obra) => { for (;;) { const { done, value } = obra.next(); if (done) return value; } };
const lejos = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

for (const nombre of readdirSync(carpeta).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5))) {
  const bruto = readFileSync(new URL(`${nombre}.bin`, carpeta));
  const via = new Carretera(JSON.parse(readFileSync(new URL(`${nombre}.json`, carpeta))), bruto.buffer.slice(bruto.byteOffset, bruto.byteOffset + bruto.length));
  const casas = new Casas(via.datos.casas, via.ficha.porMetro);
  const { pueblos, trineos, cabalgatas } = hacer(repartir(via, casas, todo));
  const en = (s, lado) => { const [x, y, z] = via.junto(s, lado); return { x, y, z }; };
  const postes = pueblos.flatMap(({ arcos }) => arcos.flatMap((s) => [-POSTE, POSTE].map((lado) => en(s, lado))));
  const arboles = pueblos.flatMap(({ arbol }) => arbol ?? []);
  const andando = (sitios, lado, largo) => sitios.flatMap(({ s, sentido }) => Array.from({ length: Math.ceil(largo) }, (_, i) => en(s + sentido * i, lado(sentido))));
  const trineo = andando(trineos, (sentido) => sentido * LADO_TRINEO, TIRA + 3);
  const camellos = andando(cabalgatas, () => LADO_REYES, PASEO);

  test(`${nombre}: hay luces, trineo en algún puerto y Reyes`, () => {
    assert.ok(pueblos.length >= 10, `${pueblos.length} pueblos`);
    assert.ok(cabalgatas.length);
    if (subidas(via).length) assert.ok(trineos.length);
  });

  test(`${nombre}: la Navidad no pisa ninguna calzada ni casa`, () => {
    for (const [cosas, hueco] of [[postes, 4.8], [arboles, 6], [trineo, 4.8], [camellos, 4.8]]) {
      for (const q of cosas) {
        assert.ok(via.distancia(q.x, q.z, 30) > hueco, `a ${via.distancia(q.x, q.z, 30)} m del eje`);
        assert.ok(!casas.tocan(q.x, q.z, 0.3));
      }
    }
  });

  test(`${nombre}: no tapa señales`, () => {
    const { flechas = [], paneles = [], desvios = [], carteles, cartelesVuelta = [] } = via.ficha;
    const sueltas = [...flechas.map(([, , , x, z]) => ({ x, z })), ...paneles.map(([x, z]) => ({ x, z })), ...desvios.map(([, x, z]) => ({ x, z }))];
    for (const q of [...postes, ...arboles, ...trineo, ...camellos]) for (const s of sueltas) assert.ok(lejos(q, s) > 30);
    // Llegando a un cartel de pueblo, nada en los 30 metros de antes por su lado
    for (const [lista, va] of [[carteles, 1], [cartelesVuelta, -1]]) {
      for (const [, s] of lista) for (let m = 0; m < 30; m += 3) for (const q of [...postes, ...arboles, ...trineo, ...camellos]) assert.ok(lejos(q, en(s - va * m, 6.2 * va)) > 1, `cartel del metro ${s}`);
    }
  });

  test(`${nombre}: ni se pisan entre ellos ni a la afición`, () => {
    const gente = repartirAficion(via, casas).corros.flat();
    for (const q of [...trineo, ...camellos]) {
      assert.ok(arboles.every((a) => lejos(a, q) > 2.9));
      assert.ok(gente.every((a) => lejos(a, q) > 1.6));
    }
    assert.ok(postes.every((p) => gente.every((a) => lejos(a, p) > 0.6)));
    assert.ok(arboles.every((p) => gente.every((a) => lejos(a, p) > 2.6)));
  });
}
