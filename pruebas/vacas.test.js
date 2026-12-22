import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as T from '../js/terceros/three.module.min.js';
import { crearRebano } from '../js/mundo/vacas.js';

const SITIOS = [[-6.5, 15.5], [-13, -9], [6, 5]];
const barniz = new T.MeshBasicMaterial();

test('Las vacas no se escapan de su sitio y todas pastan, andan y levantan la cabeza', () => {
  const { grupo, mover } = crearRebano(SITIOS, barniz, barniz);
  const vacas = grupo.children.filter((o) => o.isGroup);
  const vistas = vacas.map(() => ({ abajo: 0, arriba: 0, andado: 0 }));
  let antes = vacas.map((v) => v.position.clone());
  for (let i = 0; i < 20 * 300; i++) {
    mover(0.05, { x: 20 * Math.sin(i / 400), z: 45 * Math.cos(i / 400) });
    vacas.forEach((v, n) => {
      const lejos = Math.hypot(v.position.x - SITIOS[n][0], v.position.z - SITIOS[n][1]);
      assert.ok(lejos < 4.6, `la vaca ${n} está a ${lejos} m de su sitio`);
      const cabeza = v.children[2].position.y;
      if (cabeza < 0.75) vistas[n].abajo += 0.05;
      if (cabeza > 1.5) vistas[n].arriba += 0.05;
      vistas[n].andado += v.position.distanceTo(antes[n]);
    });
    antes = vacas.map((v) => v.position.clone());
  }
  for (const v of vistas) assert.ok(v.abajo > 40 && v.arriba > 20 && v.andado > 10, JSON.stringify(v));
});
