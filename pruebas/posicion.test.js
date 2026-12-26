// Que cada carretera caiga en su sitio del mapa de verdad.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { enElMapa } from '../js/mundo/posicion.js';

const CARPETA = new URL('../carreteras/', import.meta.url);
const fichas = readdirSync(CARPETA).filter((f) => f.endsWith('.json')).map((f) => [f, JSON.parse(readFileSync(new URL(f, CARPETA)))]);
const metros = (a, b) => Math.hypot((a.lat - b.lat) * 111000, (a.lon - b.lon) * 80800);

test('Todas las fichas saben dónde están, y la misma rotonda cae en el mismo sitio en todas', () => {
  const vistas = new Map();
  for (const [archivo, ficha] of fichas) {
    for (const r of ficha.rotondas) {
      const sitio = enElMapa(ficha, r);
      assert.ok(sitio, archivo);
      const antes = vistas.get(r.nombre) ?? sitio;
      assert.ok(metros(antes, sitio) < 30, `${r.nombre} en ${archivo}, a ${Math.round(metros(antes, sitio))} m`);
      vistas.set(r.nombre, antes);
    }
  }
  assert.ok(vistas.size > 10);
});

test('Los altos caen donde están de verdad', () => {
  // Latitud y longitud de mapas públicos; con un kilómetro de manga, que cada mapa pone el alto donde quiere
  for (const [archivo, lat, lon] of [['vuelta-el-angliru.json', 43.2217, -5.9425], ['gijon-san-lorenzo.json', 43.1447, -6.1941], ['vuelta-el-fito.json', 43.4419, -5.1925]]) {
    const ficha = fichas.find(([f]) => f === archivo)[1];
    const cerca = Math.min(...ficha.x.map((x, i) => metros(enElMapa(ficha, { x, z: ficha.z[i] }), { lat, lon })));
    assert.ok(cerca < 1000, `${archivo}: a ${Math.round(cerca)} m`);
  }
});

test('Sin una rotonda conocida no se inventa el sitio', () => assert.equal(enElMapa({ rotondas: [] }, { x: 0, z: 0 }), null));
