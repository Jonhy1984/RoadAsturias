import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { anchoDe } from '../js/mundo/aficionados.js';
import { repartirAficion } from '../js/mundo/aficion.js';
import { Carretera } from '../js/mundo/carretera.js';
import { subidas } from '../js/mundo/cimas.js';
import { largoDe } from '../js/mundo/pintadas.js';

const carpeta = new URL('../carreteras/', import.meta.url);
const leer = (nombre) => {
  const bruto = readFileSync(new URL(`${nombre}.bin`, carpeta));
  return new Carretera(JSON.parse(readFileSync(new URL(`${nombre}.json`, carpeta))), bruto.buffer.slice(bruto.byteOffset, bruto.byteOffset + bruto.length));
};
const SIN_CASAS = { tocan: () => false };

for (const nombre of readdirSync(carpeta).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5))) {
  const via = leer(nombre);
  const { corros, pintadas } = repartirAficion(via, SIN_CASAS);

  test(`${nombre}: nadie pisa la calzada, ni la suya ni otra que pase cerca, ni flota`, () => {
    for (const { x, y, z } of corros.flat()) {
      assert.ok(via.distancia(x, z, 30) > 4.2, `a ${via.distancia(x, z, 30)} m`);
      // Están en el prau o, si el monte cae a pico, en la cuneta, que va colgada de la calzada
      const cerca = via.linea.mirar(x, z, 30, via.alturas).i;
      assert.ok(y >= via.suelo(x, z) - 0.01 && Math.abs(y - via.alturas[cerca]) < 1.3, `a ${y - via.alturas[cerca]} m de la calzada`);
    }
  });

  test(`${nombre}: ni las bicis ni las pancartas asoman a la calzada`, () => {
    for (const { tipo, x, z, giro } of corros.flat()) {
      for (const k of [-1, 1]) {
        const punta = via.distancia(x + k * anchoDe(tipo) * Math.cos(giro), z - k * anchoDe(tipo) * Math.sin(giro), 30);
        assert.ok(punta > 3.6, `${tipo}, a ${punta} m`);
      }
    }
  });

  test(`${nombre}: las pintadas caen en carretera seguida, sin rotondas ni saltos`, () => {
    for (const [cual, s, sentido] of pintadas.flat()) {
      const punta = s + sentido * largoDe(cual);
      for (const r of via.rotondas) assert.ok(Math.max(s, punta) < r.s[0] || Math.min(s, punta) > r.s[1]);
      const [a, b] = [via.punto(s), via.punto(punta)];
      assert.ok(Math.hypot(a.x - b.x, a.z - b.z) < largoDe(cual) + 1);
    }
  });

  test(`${nombre}: siempre sale lo mismo`, () => assert.deepEqual(repartirAficion(via, SIN_CASAS), { corros, pintadas }));
}

test('los puertos grandes salen en lo más alto, y el último kilómetro se pinta a su distancia', () => {
  for (const [nombre, sitio, sube] of [['vuelta-el-angliru', 'Alto del Angliru', 1100], ['gijon-los-lagos', 'Lago Ercina', 800], ['vuelta-el-gamoniteiru', 'Alto del Gamoniteiru', 900], ['vuelta-la-cubilla', 'Alto de la Cubilla', 700], ['gijon-san-lorenzo', 'Puerto de San Lorenzo', 800], ['vuelta-el-fito', 'Mirador del Fito', 500]]) {
    const via = leer(nombre);
    const [, cartel] = via.ficha.sitios.find(([n]) => n === sitio);
    const suya = subidas(via).find((q) => q.sentido > 0 && Math.abs(q.s - cartel) < 800);
    assert.ok(suya?.sube > sube, `${sitio}: ${suya?.sube}`);
    const kilometro = repartirAficion(via, SIN_CASAS).pintadas.flat().find(([cual, s, sentido]) => cual === 'kilometro' && sentido > 0 && s < suya.s && s > suya.s - 1100);
    assert.equal(Math.round(suya.s - kilometro[1]), 1000);
  }
});

test('arriba del Angliru hay de todo: paisanas y paisanos, bicis, pancartas y banderas', () => {
  const tipos = new Set(repartirAficion(leer('vuelta-el-angliru'), SIN_CASAS).corros.flat().map(({ tipo }) => tipo));
  for (const tipo of ['ciclista', 'ciclistaElla', 'pancarta', 'cartoneroElla', 'abanderado', 'abanderadoElla', 'guela', 'guaje']) assert.ok(tipos.has(tipo), tipo);
});

test('un llano no tiene afición', () => {
  const y = Array.from({ length: 2000 }, (_, i) => 20 + 15 * Math.sin(i / 90));
  assert.deepEqual(subidas({ ficha: { y }, saltos: [], paso: 4 }), []);
});

test('arriba, la calzada va pintada de seguido, sin repetir ni pisarse, y acaba en la cima', () => {
  for (const nombre of ['vuelta-el-angliru', 'gijon-los-lagos', 'vuelta-la-cubilla']) {
    const via = leer(nombre);
    const alto = subidas(via).filter((q) => q.sentido > 0).sort((a, b) => b.sube - a.sube)[0];
    const suyas = repartirAficion(via, SIN_CASAS).pintadas.flat().filter(([, s, sentido]) => sentido > 0 && s < alto.s && s > alto.s - 205).sort((a, b) => a[1] - b[1]);
    assert.ok(suyas.length >= 9, `${nombre}: ${suyas.length}`);
    suyas.slice(1).forEach(([cual, s], i) => assert.ok(s >= suyas[i][1] + largoDe(suyas[i][0]), `${nombre}: ${cual} pisa a ${suyas[i][0]}`));
    assert.equal(new Set(suyas.map(([cual]) => cual)).size, suyas.length);
  }
});
