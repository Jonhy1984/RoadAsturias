import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { leer } from '../herramientas/red.mjs';
import { Recorrido } from '../js/mundo/recorrido.js';
import { Red, SALIDAS } from '../js/mundo/red.js';
import { RUTAS } from '../js/mundo/rutas.js';
import { AVISO, CIERRE, Libre } from '../js/ruta/libre.js';
import { Guia, crucesDeRuta, situar, trazar } from '../js/ruta/minimapa.js';

const red = new Red(JSON.parse(readFileSync(new URL('../carreteras/red/red.json', import.meta.url), 'utf8')));
const vias = new Map();
const traer = (archivo) => { if (!vias.has(archivo)) vias.set(archivo, leer(archivo)); return vias.get(archivo); };
const lejos = ([a, b], [c, d]) => Math.hypot(a - c, b - d);
const tramoMasCerca = (p, linea) => Math.min(...linea.slice(1).map((b, i) => {
  const a = linea[i];
  const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
  const t = Math.min(1, Math.max(0, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz || 1)));
  return lejos(p, [a[0] + dx * t, a[1] + dz * t]);
}));
const enPares = (n) => Array.from({ length: n.length / 2 }, (_, i) => [n[2 * i], n[2 * i + 1]]);

for (const { nombre, archivo } of RUTAS) {
  test(`${nombre}: en cada rotonda se sabe por dónde se sale, y el dibujo de esa salida cae encima de la carretera`, () => {
    const recorrido = new Recorrido(traer(archivo));
    const cruces = crucesDeRuta({ archivo, recorrido }, red);
    for (let m = 0; m < recorrido.largo; m += 10) {
      const p = recorrido.punto(m);
      const encima = recorrido.via.rotondas.find((r) => Math.hypot(p.x - r.x, p.z - r.z) < r.radio + 4);
      if (encima) assert.ok(cruces.some((c) => c.sitio === encima.nombre && m >= c.entra && m <= c.fin), `falta ${encima.nombre}, en el ${m}`);
    }
    cruces.forEach((c, i) => {
      assert.ok(i === 0 || c.entra > cruces[i - 1].fin, c.sitio);
      // Las vueltas de Cangas y Ribadesella acaban en un cabo que no es de la red
      const salida = c.salidas[c.sigue];
      if (!salida) { assert.ok(i === cruces.length - 1 && ['bucle-cangas', 'vuelta-ribadesella'].includes(archivo), `${c.sitio}, en el ${Math.round(c.entra)}: sin salida`); return; }
      // Lo rodado al salir, visto desde el centro de la rotonda, tiene que ir por el dibujo de la salida
      const centro = situar(recorrido, c.fin, { ...c, entra: c.entra });
      const { queda } = trazar(recorrido, c.fin, { atras: 0, delante: 800, paso: 8 });
      const punta = enPares(salida.punta).map(([x, z]) => [x + centro[0], z + centro[1]]);
      for (const p of queda.slice(3)) assert.ok(tramoMasCerca(p, punta) < 30, `${c.sitio} hacia ${salida.nombre}: a ${tramoMasCerca(p, punta).toFixed(0)} m`);
    });
  });
}

test('sin la red, las rotondas salen igual, pero sin nombres en las salidas', () => {
  const recorrido = new Recorrido(traer('gijon-la-pola'));
  const cruces = crucesDeRuta({ archivo: 'gijon-la-pola', recorrido }, null);
  assert.equal(cruces[0].sitio, 'El Molinón');
  assert.ok(cruces.every((c) => c.salidas.length === 0 && c.sigue === -1));
});

test('el camino no tiene saltos, tampoco en los túneles en los que la carretera salta', () => {
  for (const { archivo } of RUTAS) {
    const recorrido = new Recorrido(traer(archivo));
    for (let m = 0; m < recorrido.largo; m += 1500) {
      const { hecho, queda } = trazar(recorrido, m, { atras: 800, delante: 1600, paso: 16 });
      for (const linea of [hecho, queda]) linea.slice(1).forEach((p, i) => assert.ok(lejos(p, linea[i]) < 30, `${archivo}, en el ${m}`));
    }
  }
});

test('rodando libre dice la rotonda que viene, sigue a lo que se marca y no pierde la rotonda al cruzarla', async () => {
  const respiro = () => new Promise((listo) => { setTimeout(listo); });
  for (const salida of SALIDAS) {
    const libre = new Libre(red, { cargar: async (a) => traer(a) });
    await libre.preparar(red.salida(salida));
    await respiro();
    const guia = new Guia();
    const mirar = (m) => { libre.avanzar(m); return guia.mirar({ libre }, red, m); };
    for (let n = 0; n < 4; n += 1) {
      const { sitio } = libre.oferta;
      const aviso = Math.max(libre.camino.ultima.inicio, libre.camino.largo - AVISO + 1);
      mirar(aviso);
      libre.marcar(n % libre.oferta.opciones.length);
      await respiro();
      let g = mirar(aviso);
      const { nombre } = libre.oferta.opciones[libre.oferta.marcada];
      assert.deepEqual([g.viene.sitio, g.elige, g.viene.salidas[g.viene.sigue].nombre], [sitio, true, nombre]);
      const antes = situar(g.recorrido, aviso, g.viene);
      const cruza = libre.camino.largo - CIERRE;
      g = mirar(cruza);
      assert.deepEqual([g.viene.sitio, g.elige, g.viene.salidas[g.viene.sigue].nombre], [sitio, false, nombre]);
      // La rotonda no se mueve del sitio al decidir
      const despues = situar(g.recorrido, aviso, g.viene);
      assert.ok(lejos(antes, despues) < 1, `${sitio}: ${lejos(antes, despues)}`);
      const { fin } = g.viene;
      assert.equal(mirar(fin - 1).viene.sitio, sitio);
      g = mirar(fin + 5);
      assert.equal(g.dejada.sitio, sitio);
      assert.equal(g.viene.sitio, libre.oferta.sitio);
    }
  }
});
