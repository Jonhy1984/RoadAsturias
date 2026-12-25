// Que se note la velocidad: cuánto cambia lo que se ve a cada ritmo, y los hitos del arcén.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { empuje, Velocidad } from '../js/dibujo/velocidad.js';
import { Carretera, MEDIO_ANCHO } from '../js/mundo/carretera.js';
import { Casas } from '../js/mundo/casas.js';
import { hitosEntre } from '../js/mundo/paisaje.js';

test('se nota a cualquier velocidad, y de una a otra hay diferencia', () => {
  // Lo deprisa que pasa el suelo por la pantalla, contra lo que pasaba con la cámara quieta de antes
  const pasa = (kmh) => {
    const v = new Velocidad();
    v.saltar(kmh / 3.6);
    return (kmh * Math.tan((v.campo(56, false) * Math.PI) / 360) * 2.2) / (Math.tan((52 * Math.PI) / 360) * v.detras(4.95, 2.05, 56)[1]);
  };
  const [subiendo, suave, llano, bajando] = [12, 20, 32, 50].map(pasa);
  assert.ok(subiendo > 12 * 1.25 && suave > 20 * 1.4, `${subiendo} y ${suave}`);
  assert.ok(suave / subiendo > 20 / 12 && llano / suave > 32 / 20 && bajando / llano > 50 / 32, 'cada vez más');
  assert.ok(empuje(0) === 0 && empuje(90 / 3.6) === 1);
});

test('la cámara se abre poco a poco, sin pasarse, y el ciclista se ve siempre igual de grande', () => {
  const v = new Velocidad();
  v.mover(1 / 60, 50 / 3.6);
  assert.ok(v.cuanto < 0.02, 'sin saltos');
  for (let i = 0; i < 600; i += 1) v.mover(1 / 60, 90 / 3.6);
  assert.ok(v.campo(56, false) <= 71 && v.campo(86, true) < 98);
  const tamano = (lejos, campo) => 1 / (lejos * Math.tan((campo * Math.PI) / 360));
  assert.ok(Math.abs(tamano(v.detras(4.95, 2.05, 56)[0], v.campo(56, false)) / tamano(4.95, 56) - 1) < 1e-9);
});

test('los hitos van en el arcén, no en la calzada ni en una rotonda', () => {
  const carpeta = new URL('../carreteras/', import.meta.url);
  for (const f of readdirSync(carpeta).filter((n) => /^(gijon-la-pola|vuelta-ribadesella)\.json$/.test(n))) {
    const b = readFileSync(new URL(f.replace('.json', '.bin'), carpeta));
    const via = new Carretera(JSON.parse(readFileSync(new URL(f, carpeta))), b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
    const hitos = hitosEntre(via, new Casas(via.datos.casas, via.ficha.porMetro), 0, via.largo);
    assert.ok(hitos.length > via.largo / 50, `${f}: ${hitos.length}`);
    for (const { x, z, s } of hitos) {
      assert.ok(via.distancia(x, z, 30) > MEDIO_ANCHO + 0.7, `${f}: metro ${s}`);
      assert.ok(via.rotondas.every((r) => Math.hypot(r.x - x, r.z - z) > r.radio + r.fuera), `${f}: metro ${s}, en la rotonda`);
    }
  }
});
