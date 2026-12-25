import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { anchoDe } from '../js/mundo/aficionados.js';
import { Carretera } from '../js/mundo/carretera.js';
import { pisadoEnGijon } from '../js/mundo/gijon.js';
import { aficionDelMolinon } from '../js/mundo/molinon.js';

const carpeta = new URL('../carreteras/', import.meta.url);

for (const nombre of readdirSync(carpeta).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5))) {
  const bruto = readFileSync(new URL(`${nombre}.bin`, carpeta));
  const via = new Carretera(JSON.parse(readFileSync(new URL(`${nombre}.json`, carpeta))), bruto.buffer.slice(bruto.byteOffset, bruto.byteOffset + bruto.length));
  if (!via.ficha.estadio) {
    test(`${nombre}: sin estadio no hay afición a la puerta`, () => assert.deepEqual(aficionDelMolinon(via), []));
    continue;
  }

  test(`${nombre}: la afición de El Molinón no pisa la calzada ni se pone encima de nadie`, () => {
    const gente = aficionDelMolinon(via);
    assert.ok(gente.length >= 24, `solo ${gente.length}`);
    gente.forEach((p, i) => {
      assert.ok(via.distancia(p.x, p.z, 30) - anchoDe(p.tipo) > 4.2, `${p.tipo}, a ${via.distancia(p.x, p.z, 30)} m`);
      for (const q of gente.slice(i + 1)) assert.ok(Math.hypot(p.x - q.x, p.z - q.z) > anchoDe(p.tipo) + anchoDe(q.tipo), `${p.tipo} y ${q.tipo}`);
    });
  });

  test(`${nombre}: con los árboles ya repartidos, la afición sigue ahí`, () => {
    const antes = aficionDelMolinon(via);
    const sitio = via.distancia(antes[0].x, antes[0].z, 30);
    for (const { x, z } of pisadoEnGijon(via)) via.pisado?.anadir(x, z);
    assert.ok(sitio > 0);
    assert.deepEqual(aficionDelMolinon(via), antes);
  });
}
