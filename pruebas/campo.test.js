import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { BICHOS, GRANDES, repartirCampo } from '../js/mundo/campo/reparto.js';
import { Carretera, MEDIO_ANCHO } from '../js/mundo/carretera.js';
import { Casas, seLevanta } from '../js/mundo/casas.js';
import { crearLugar } from '../js/mundo/lugar/lugar.js';
import { punto } from '../js/mundo/lugar/sitios.js';
import { puertosDe } from '../js/mundo/puertos.js';

const carpeta = new URL('../carreteras/', import.meta.url);
const leer = (nombre) => {
  const bruto = readFileSync(new URL(`${nombre}.bin`, carpeta));
  return new Carretera(JSON.parse(readFileSync(new URL(`${nombre}.json`, carpeta))), bruto.buffer.slice(bruto.byteOffset, bruto.byteOffset + bruto.length));
};
function repartir(via, casas) {
  via.pavimentar([]);
  const obra = repartirCampo(via, casas);
  let paso = obra.next();
  while (!paso.done) paso = obra.next();
  return paso.value;
}
const alPueblo = (via, s) => Math.min(...via.ficha.carteles.map(([, q]) => Math.abs(q - s)));

const salen = new Set();
// Con unas cuantas basta: cada una es de un tipo, y todas comparten el mismo reparto
for (const nombre of (process.env.TODAS ? readdirSync(carpeta).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5)) : ['vuelta-ribadesella', 'vuelta-el-fito', 'vuelta-pravia', 'vuelta-la-cubilla', 'gijon-la-villa'])) {
  const via = leer(nombre);
  const casas = new Casas(via.datos.casas, via.ficha.porMetro);
  const campo = repartir(via, casas);
  for (const { que } of [...campo.fijos, ...campo.animales]) salen.add(que);

  test(`${nombre}: ni un animal ni nadie pisa el asfalto, una casa o el agua`, () => {
    assert.ok(campo.animales.length > via.largo / 4500);
    for (const { que, x, z } of campo.animales) {
      assert.ok(via.distancia(x, z, 60) > 7, `${que} a ${via.distancia(x, z, 60)} m`);
      assert.ok(!casas.tocan(x, z, 1) && via.orilla(x, z) === null, que);
    }
    for (const { puntos } of campo.sendas) for (const [x, , z] of puntos) assert.ok(via.distancia(x, z, 40) > MEDIO_ANCHO + 1.8 && !casas.tocan(x, z, 2));
    for (const p of campo.peregrinos) {
      for (let m = 0; m <= p.largo; m += 6) {
        const [x, , z] = via.junto(p.s + p.sentido * m, p.lado);
        assert.ok(via.distancia(x, z, 30) > MEDIO_ANCHO + 0.5 && !casas.tocan(x, z, 0.5));
      }
      // De cara al tráfico: a la izquierda de por donde andan
      assert.equal(Math.sign(p.lado), -p.sentido);
    }
  });

  test(`${nombre}: cada cosa, donde pega`, () => {
    for (const { que, s, x, z } of campo.animales) {
      if (!BICHOS[que].fiera) continue;
      assert.ok(alPueblo(via, s) > 850 && !casas.tocan(x, z, 45) && [1, 3].includes(via.uso(x, z)), `${que} en el metro ${s}`);
      assert.ok(via.punto(s).y > 150, `${que} a ${via.punto(s).y} m de altitud`);
    }
    assert.ok(campo.animales.filter((a) => BICHOS[a.que].fiera).length <= via.largo / 12000);
    for (const m of campo.fijos) {
      const { usos, pueblo, tope } = GRANDES[m.que];
      assert.ok(usos.includes(via.uso(m.x, m.z)) && alPueblo(via, m.s) >= pueblo[0] && alPueblo(via, m.s) <= pueblo[1], `${m.que} en el metro ${m.s}`);
      assert.ok(campo.fijos.filter((o) => o.que === m.que).length <= tope);
      for (const [a, b] of [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5], [0, 0]]) {
        const [px, pz] = punto(m, a * m.ancho, b * m.fondo);
        assert.ok(via.distancia(px, pz, 60) > 11 && !casas.tocan(px, pz, 5), `${m.que} en el metro ${m.s}`);
      }
    }
  });

  test(`${nombre}: siempre sale igual y no cambia la carretera`, () => {
    const otra = leer(nombre);
    assert.deepEqual(repartir(otra, casas).animales, campo.animales);
    const orilla = campo.fijos.flatMap(({ s }) => [-40, 0, 40].map((d) => via.junto(s + d, 0)));
    const antes = orilla.map(([x, , z]) => via.suelo(x, z));
    crearLugar(via, casas, () => 0.99, campo.fijos);
    orilla.forEach(([x, , z], i) => assert.ok(Math.abs(via.suelo(x, z) - antes[i]) < 0.2));
  });
}

test('sale de todo, y subiendo al Fito hay vacas y mastines de sobra', () => {
  assert.deepEqual([...salen].sort(), [...Object.keys(BICHOS), ...Object.keys(GRANDES)].sort());
  const via = leer('vuelta-ribadesella');
  const { animales } = repartir(via, new Casas(via.datos.casas, via.ficha.porMetro));
  const fito = puertosDe(via).find((p) => /Fito/.test(p.nombre) && !p.vuelve);
  const suyos = (que) => animales.filter((a) => a.que === que && a.s > fito.pie - 500 && a.s < fito.cima + 9000).length;
  assert.ok(suyos('vaca') >= 6 && suyos('mastin') >= 4, `${suyos('vaca')} y ${suyos('mastin')}`);
});

test('ninguna casa llega al asfalto, ni con una punta', () => {
  for (const nombre of ['vuelta-el-angliru', 'vuelta-la-campa', 'realista/arriondas-cangas']) {
    const via = leer(nombre);
    for (const c of new Casas(via.datos.casas, via.ficha.porMetro).lista.filter((casa) => seLevanta(casa, via))) {
      for (let k = 0; k <= 40; k += 1) {
        for (const [u, v] of [[k / 40 - 0.5, -0.5], [k / 40 - 0.5, 0.5], [-0.5, k / 40 - 0.5], [0.5, k / 40 - 0.5]]) {
          const [l, a] = [u * c.largo, v * c.ancho];
          const d = via.linea.mirar(c.x + l * Math.sin(c.giro) + a * Math.cos(c.giro), c.z + l * Math.cos(c.giro) - a * Math.sin(c.giro), 12, via.alturas).d;
          assert.ok(d > 3.3, `${nombre}: una de ${c.largo} x ${c.ancho} m, a ${d.toFixed(1)} m del eje`);
        }
      }
    }
  }
});
