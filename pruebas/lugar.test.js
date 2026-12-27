import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { Carretera, MEDIO_ANCHO } from '../js/mundo/carretera.js';
import { Casas } from '../js/mundo/casas.js';
import { subidas } from '../js/mundo/cimas.js';
import { DE_PASO, SITIOS, cartelesDe, monumentosDe, punto, visitasDe } from '../js/mundo/lugar/sitios.js';
import { MONUMENTOS } from '../js/mundo/lugar/monumentos.js';
import { VISITAS } from '../js/mundo/lugar/visitas.js';
import { parajesDe } from '../js/mundo/parajes/sitios.js';

const carpeta = new URL('../carreteras/', import.meta.url);
const leer = (nombre) => {
  const bruto = readFileSync(new URL(`${nombre}.bin`, carpeta));
  return new Carretera(JSON.parse(readFileSync(new URL(`${nombre}.json`, carpeta))), bruto.buffer.slice(bruto.byteOffset, bruto.byteOffset + bruto.length));
};
const casasDe = (via) => {
  const [d, k] = [via.datos.casas, via.ficha.porMetro ?? 2];
  const lista = Array.from({ length: d.length / 6 }, (_, i) => ({ x: d[i * 6] / k, z: d[i * 6 + 1] / k, medio: Math.hypot(d[i * 6 + 3], d[i * 6 + 4]) / 20 }));
  return { lista, tocan: (x, z, margen) => lista.some((c) => Math.hypot(c.x - x, c.z - z) < c.medio + margen) };
};
const dado = (n) => () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
const borde = (m) => [-0.5, -0.25, 0, 0.25, 0.5].flatMap((a) => [-0.5, 0, 0.5].map((b) => punto(m, a * m.ancho, b * m.fondo)));
const salen = new Set();

for (const nombre of readdirSync(carpeta).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5))) {
  const via = leer(nombre);
  const casas = casasDe(via);
  via.pavimentar([]);
  const monumentos = monumentosDe(via);
  for (const { que } of monumentos) salen.add(que);
  const visitas = visitasDe(via, casas, monumentos, dado(Number(process.env.DADO ?? 77)));
  const todos = [...monumentos, ...visitas];
  // Cómo estaba el borde de la carretera antes de allanar nada
  const orillas = todos.flatMap(({ s, ancho }) => Array.from({ length: 31 }, (_, i) => s + (i - 15) * (ancho / 15 + 1)).flatMap((q) => [-MEDIO_ANCHO, 0, MEDIO_ANCHO].map((l) => via.junto(q, l))));
  const antes = orillas.map(([x, , z]) => via.suelo(x, z));
  const altos = via.explanar(todos);

  test(`${nombre}: nada pisa la calzada, ni otra calle, ni una casa, y la carretera se queda como estaba`, () => {
    for (const m of todos) {
      for (const [x, z] of borde(m)) {
        assert.ok(via.distancia(x, z, 40) > 10.5, `${m.que}: a ${via.distancia(x, z, 40)} m`);
        assert.ok(!casas.tocan(x, z, 2), `${m.que}: encima de una casa`);
        assert.ok(via.distanciaAutovia(x, z) > 18, `${m.que}: en la autovía`);
      }
    }
    orillas.forEach(([x, y, z], i) => {
      assert.ok(Math.abs(via.suelo(x, z) - antes[i]) < 0.2, `el suelo cambia ${via.suelo(x, z) - antes[i]} m junto a la calzada`);
      assert.ok(via.suelo(x, z) < y, 'el prau asoma por el asfalto');
    });
  });

  test(`${nombre}: el suelo queda llano debajo`, () => {
    todos.forEach((m, i) => { for (const [x, z] of borde(m)) assert.ok(Math.abs(via.suelo(x, z) - altos[i]) < 0.35, `${m.que}: ${via.suelo(x, z) - altos[i]} m`); });
  });

  test(`${nombre}: lejos de rotondas, señales y altos con gente`, () => {
    for (const { que, s, ancho } of todos) {
      for (const r of via.rotondas) assert.ok(s < r.s[0] - 200 || s > r.s[1] + 200, `${que}, junto a ${r.nombre}`);
      for (const [n, q] of [...via.ficha.carteles, ...(via.ficha.cartelesVuelta ?? [])]) assert.ok(Math.abs(q - s) > 40 + ancho / 4, `${que}, junto al cartel de ${n}`);
      for (const a of subidas(via)) assert.ok(Math.abs(a.s - s) > 1000, `${que}, a ${Math.abs(a.s - s)} m de un alto`);
    }
  });

  test(`${nombre}: cada monumento lleva sus dos carteles, en el arcén y sin tapar a otros`, () => {
    const suyos = cartelesDe(via, monumentos);
    assert.equal(suyos.length, monumentos.length * 2);
    const otros = [...(via.ficha.flechas ?? []).map((f) => [f[3], f[4]]), ...(via.ficha.paneles ?? [])];
    for (const { x, z } of suyos) {
      const d = via.distancia(x, z, 30);
      assert.ok(d > 5.5 && d < 7.5, `a ${d} m`);
      for (const [a, b] of otros) assert.ok(Math.hypot(a - x, b - z) > 30);
    }
  });

  test(`${nombre}: no satura`, () => {
    assert.ok(monumentos.length <= 1 + via.largo / 14000, `${monumentos.length} en ${Math.round(via.largo / 1000)} km`);
    const s = todos.map((m) => m.s).sort((a, b) => a - b);
    for (let i = 1; i < s.length; i += 1) assert.ok(s[i] - s[i - 1] > 800);
    assert.ok(visitas.length <= Math.max(1, Math.round(via.largo / 38000)));
    assert.equal(new Set(visitas.map((v) => v.que)).size, visitas.length);
  });
}

test('todos los monumentos salen en alguna ruta, y todo lo apuntado tiene su forma', () => {
  assert.deepEqual([...salen].sort(), SITIOS.map((m) => m.que).sort());
  for (const { que } of SITIOS) assert.ok(MONUMENTOS[que], que);
  for (const que of Object.keys(DE_PASO)) assert.ok(VISITAS[que], que);
});

test('de La Pola a Nava: el palacio, el santuario y una sola gasolinera, y ninguna casa del mapa encima', () => {
  for (const nombre of ['vuelta-la-faya', 'gijon-los-lagos']) {
    const via = leer(nombre);
    const suyos = parajesDe(via).filter((m) => ['palacio', 'santuario', 'gasolinera'].includes(m.que));
    assert.deepEqual(suyos.map((m) => m.que).sort(), ['gasolinera', 'palacio', 'santuario']);
    const casas = new Casas(via.datos.casas, via.ficha.porMetro);
    for (const m of suyos) {
      for (const a of [-0.45, 0, 0.45]) for (const b of [-0.45, 0, 0.45]) assert.ok(!casas.tocan(...punto(m, a * m.ancho, b * m.fondo), 0), `${m.que} en ${nombre}`);
      if (!m.suelto) assert.ok(via.distancia(m.x + Math.sin(m.giro) * m.fondo / 2, m.z + Math.cos(m.giro) * m.fondo / 2, 60) > 6, m.que);
    }
  }
});
