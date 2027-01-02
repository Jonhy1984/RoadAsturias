// Las rotondas realistas de Gijón: por cualquier ruta y en los dos sentidos se va por el asfalto, sin pisar isletas ni aceras y sin tirones.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Carretera } from '../js/mundo/carretera.js';
import { EncajeGijon, pasaPorGijon } from '../js/mundo/encaje-gijon.js';
import { Recorrido } from '../js/mundo/recorrido.js';
import { RUTAS } from '../js/mundo/rutas.js';
import { CarreteraGijon } from '../demo/fuente/gijon/via.js';

const leer = (f) => { const b = readFileSync(new URL(`../carreteras/${f}`, import.meta.url)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); };
const ficha = (f) => JSON.parse(readFileSync(new URL(`../carreteras/${f}.json`, import.meta.url)));
const gijon = new CarreteraGijon(ficha('realista/gijon'), leer('realista/gijon.bin'));
const encaje = new EncajeGijon(gijon);

for (const { nombre, archivo } of RUTAS) {
  const f = ficha(archivo);
  const via = new Carretera(f, leer(f.bruto));
  if (!pasaPorGijon(via)) continue;
  test(`${nombre}: se rodean las dos rotondas por el asfalto`, () => {
    const recorrido = new Recorrido(via);
    const pasos = { Piles: 0, 'El Molinón': 0 };
    let antes = null;
    for (let m = 3; m < recorrido.largo; m += 1) {
      if (m === 3000 && recorrido.largo > 7000) { m = Math.floor(recorrido.largo) - 3000; antes = null; }
      const p = encaje.llevar(via, recorrido.punto(m));
      if (!p || p.margen <= 0) { antes = null; continue; }
      if (antes) {
        const anda = Math.hypot(p.x - antes.x, p.z - antes.z);
        assert.ok(anda > 0.5 && anda < 1.3, `tirón en el metro ${m}: ${anda.toFixed(2)}`);
        const gira = p.rumbo - antes.rumbo;
        assert.ok(Math.abs(Math.atan2(Math.sin(gira), Math.cos(gira))) < 0.2, `volantazo en el metro ${m}`);
      }
      antes = p;
      for (const c of gijon.cruces) {
        if (c.limite(p.x, p.z) > 0) continue;
        pasos[c.nombre] += 1;
        assert.ok(c.borde(p.x, p.z) < -0.7, `${c.nombre}: fuera del asfalto en el metro ${m}`);
        assert.ok(c.lejos(p.x, p.z) > c.isla + 1, `${c.nombre}: por encima de la isleta en el metro ${m}`);
      }
    }
    assert.ok(pasos.Piles > 150 && pasos['El Molinón'] > 50, JSON.stringify(pasos));
  });
}

test('La media vuelta junto a la rotonda no se sale del mapa, y lejos de ella no cambia nada', () => {
  const [rodeo] = gijon.rodeos;
  for (let l = -2.8; l <= 2.8; l += 0.2) { const [x, , z] = gijon.en(1500, l); const q = rodeo.pasar({ x, z, rumbo: gijon.rumboEn(1500) }); assert.ok(Math.hypot(q.x - x, q.z - z) < 6); }
  for (const s of [1300, 1460, 1790, 2000]) { const [x, , z] = gijon.en(s, 1.9); assert.equal(rodeo.pasar({ x, z, rumbo: 0 }), null); }
});
