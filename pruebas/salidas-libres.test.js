// El último kilómetro de cada salida: se encuentra en las carreteras de las que tira rodar libre, y su agua no toca el asfalto.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { Carretera } from '../js/mundo/carretera.js';
import { Red, SALIDAS, fichaDe } from '../js/mundo/red.js';
import { tramoDeSalida } from '../js/mundo/salidas.js';

const carpeta = new URL('../carreteras/', import.meta.url);
const red = new Red(JSON.parse(readFileSync(new URL('red/red.json', carpeta))));
const vias = new Map();
function abrir(nombre) {
  if (!vias.has(nombre)) {
    const bruto = readFileSync(new URL(`${nombre}.bin`, carpeta));
    vias.set(nombre, new Carretera(JSON.parse(readFileSync(new URL(`${nombre}.json`, carpeta))), bruto.buffer.slice(bruto.byteOffset, bruto.byteOffset + bruto.length)));
  }
  return vias.get(nombre);
}

for (const salida of SALIDAS) {
  const [nombre] = salida;
  if (nombre === 'Gijón') continue;
  test(`${nombre}: el tramo de salida lleva a la rotonda, y sale en la carretera de la que se arranca`, () => {
    const [archivo] = fichaDe(red.salida(salida));
    const via = abrir(archivo);
    const tramo = tramoDeSalida(via, nombre);
    assert.ok(tramo, `no está en ${archivo}`);
    const [x, , z] = tramo.junto(1000, 0);
    assert.ok(via.rotondas.some((r) => r.nombre === nombre && Math.hypot(r.x - x, r.z - z) < 160));
  });
}

for (const [archivo, agua, sitio = agua === 'El Sella' ? 'Arriondas' : 'Avilés', hasta = 740, dentro = 34] of [['vuelta-la-campa', 'Ría de Villaviciosa', 'La Villa', 430, 100], ['vuelta-pravia', 'Ría de Avilés'], ['vuelta-aviles', 'Ría de Avilés'], ['vuelta-el-fito', 'El Sella'], ['gijon-los-lagos', 'El Sella']]) {
  test(`${agua} en ${archivo}: por debajo de la carretera, sin tocarla y con el fondo hundido`, () => {
    const via = abrir(archivo);
    const lago = via.lagos.find((l) => l.nombre === agua);
    for (const [x, z] of lago.lamina) {
      const { d } = via.linea.mirar(x, z, 60, via.alturas);
      assert.ok(d > 12, `el agua se queda a ${d.toFixed(1)} m del centro`);
    }
    const tramo = tramoDeSalida(via, sitio);
    for (let m = 100; m < hasta; m += 20) {
      const [x, y, z] = tramo.junto(m, dentro);
      assert.ok(y > lago.y + 1.5, `la carretera se moja en ${m}`);
      assert.ok(via.suelo(x, z) < lago.y, `asoma tierra en ${m}`);
      assert.equal(via.libre(x, z), 0);
    }
  });
}
