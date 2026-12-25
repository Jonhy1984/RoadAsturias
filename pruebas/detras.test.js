import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { Carretera } from '../js/mundo/carretera.js';

const carpeta = new URL('../carreteras/', import.meta.url);
const leer = (nombre) => {
  const bruto = readFileSync(new URL(`${nombre}.bin`, carpeta));
  return new Carretera(JSON.parse(readFileSync(new URL(`${nombre}.json`, carpeta))), bruto.buffer.slice(bruto.byteOffset, bruto.byteOffset + bruto.length));
};

for (const nombre of readdirSync(carpeta).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5))) {
  const via = leer(nombre);

  test(`${nombre}: detrás de la salida sigue la carretera, sin saltos ni esquinas`, () => {
    assert.ok(via.desde <= -90, `solo ${-via.desde} m`);
    let antes = via.punto(0);
    for (let s = -1; s >= via.desde; s -= 1) {
      const p = via.punto(s);
      const paso = Math.hypot(p.x - antes.x, p.z - antes.z);
      assert.ok(paso > 0.7 && paso < 1.2, `un paso de ${paso} m en el ${s}`);
      assert.ok(Math.abs(p.y - antes.y) < 0.15, `un escalón de ${p.y - antes.y} m en el ${s}`);
      const giro = Math.atan2(Math.sin(p.rumbo - antes.rumbo), Math.cos(p.rumbo - antes.rumbo));
      assert.ok(Math.abs(giro) < 0.16, `gira ${giro} en el ${s}`);
      antes = p;
    }
  });

  test(`${nombre}: lo de detrás no toca el agua`, () => {
    for (let s = 0; s >= via.desde; s -= 4) {
      const { x, z } = via.punto(s);
      assert.equal(via.orilla(x, z), null, `agua en el ${s}`);
      assert.ok(!(via.lagoCerca(x, z)?.d < 4), `agua en el ${s}`);
    }
  });

  test(`${nombre}: lo de detrás es decorado, la carretera de rodar empieza donde siempre`, () => {
    const { x, y, z } = via.ficha;
    const p = via.punto(0);
    for (const [a, b] of [[p.x, x[0]], [p.y, y[0]], [p.z, z[0]]]) assert.ok(Math.abs(a - b) < 0.01);
  });
}
