import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { leer } from '../herramientas/red.mjs';
import { COGER, Recorrido, Vuelta, enCarril } from '../js/mundo/recorrido.js';
import { Red, SALIDAS } from '../js/mundo/red.js';
import { girar, giroDelSalto, seSalta, vistoDesde } from '../js/mundo/salto.js';
import { RUTAS } from '../js/mundo/rutas.js';
import { AVISO, CIERRE, Libre } from '../js/ruta/libre.js';
import { Guia, crucesDeRuta, desdeDonde, situar, trazar } from '../js/ruta/minimapa.js';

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
      const punta = enPares(salida.punta).map((q) => girar(q, centro[2])).map(([x, z]) => [x + centro[0], z + centro[1]]);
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

test('los túneles atajo son rectos en el plano y desde la bici, a la ida y a la vuelta, aunque sus dos puntas miren hacia otro lado', () => {
  const angulo = (a) => Math.abs(Math.atan2(Math.sin(a), Math.cos(a)));
  let tuneles = 0;
  for (const { archivo } of RUTAS) {
    const via = traer(archivo);
    if (via.saltoEn === null) continue;
    const recorrido = new Recorrido(via);
    const saltos = [];
    for (let m = 0; m < recorrido.largo - 1; m += 1) if (seSalta(recorrido.punto(m), recorrido.punto(m + 1), 1)) saltos.push(m);
    assert.ok(saltos.length >= 1, archivo);
    for (const m of saltos) {
      tuneles += 1;
      const [antes, despues] = [recorrido.punto(m), recorrido.punto(m + 1)];
      assert.ok(angulo(giroDelSalto(antes, despues)) > 0.2, archivo);
      // En el plano, 60 metros a cada lado: todo en la línea por la que se va, salvo lo poco que cabecea la carretera
      for (const desde of [m - 40, m - 3, m + 4, m + 40]) {
        const { rumbo } = recorrido.punto(desde);
        const { hecho, queda } = trazar(recorrido, desde, { atras: Math.max(8, desde - m + 60), delante: Math.max(8, m - desde + 60), paso: 4 });
        for (const [x, z] of [...hecho, ...queda]) assert.ok(Math.abs(x * Math.cos(rumbo) - z * Math.sin(rumbo)) < 2.5, `${archivo}, en el ${desde}: ${x}, ${z}`);
      }
      // Un poco antes y un poco después se ve lo mismo, girado con el ciclista
      const lejos1 = trazar(recorrido, m, { atras: 0, delante: 900, paso: 20 }).queda.at(-1);
      const lejos2 = trazar(recorrido, m + 1, { atras: 0, delante: 900, paso: 20 }).queda.at(-1);
      const visto = ([x, z], { rumbo }) => [x * Math.sin(rumbo) + z * Math.cos(rumbo), x * Math.cos(rumbo) - z * Math.sin(rumbo)];
      assert.ok(lejos(visto(lejos1, antes), visto(lejos2, despues)) < 25, `${archivo}: el plano cambia de golpe`);
      // Y desde la bici, lo que hay justo al otro lado queda delante
      const vista = vistoDesde(recorrido, m - 5);
      for (const mas of [2, 10, 20, 60]) {
        const q = vista.punto(m - 5 + mas);
        const p = recorrido.punto(m - 5);
        assert.ok(lejos([q.x, q.z], [p.x + Math.sin(p.rumbo) * mas, p.z + Math.cos(p.rumbo) * mas]) < 1.5, `${archivo}, a ${mas}`);
        assert.ok(angulo(q.rumbo - p.rumbo) < 0.03);
      }
    }
  }
  assert.ok(tuneles >= 30, `${tuneles}`);
});

test('en las rotondas se coge la salida que toca, sin dar vueltas de más: ni en las rutas ni rodando libre', () => {
  const TAU = Math.PI * 2;
  /** Lo que se gira alrededor de la isleta, en radianes, y lo que hay de la entrada a la salida. */
  const mirar = (vuelta) => {
    const { rotonda: r, puntos } = vuelta;
    const angulos = puntos.map((p) => Math.atan2(p.z - r.z, p.x - r.x));
    const girado = angulos.slice(1).reduce((n, a, i) => n - Math.atan2(Math.sin(a - angulos[i]), Math.cos(a - angulos[i])), 0);
    const hay = (angulos[0] - angulos.at(-1) + TAU) % TAU;
    return [girado, hay < 0.1 ? hay + TAU : hay]; // si se sale por donde se entró, la vuelta entera
  };
  for (const { archivo } of RUTAS) {
    const recorrido = new Recorrido(traer(archivo));
    for (const { rotonda, inicio, largo } of recorrido.cruces) {
      const puntos = Array.from({ length: Math.ceil(largo) + 1 }, (_, i) => recorrido.punto(Math.min(inicio + i, inicio + largo - 0.01)));
      const [girado, hay] = mirar({ rotonda, puntos });
      assert.ok(Math.abs(girado - hay) < 0.1, `${archivo}, ${rotonda.nombre}: gira ${girado.toFixed(1)} y hay ${hay.toFixed(1)}`);
    }
  }
  // Todas las entradas y salidas de cada rotonda, que rodando libre se pueden juntar de cualquier manera
  let vistas = 0;
  for (const { archivo } of RUTAS) {
    const via = traer(archivo);
    for (const r of via.rotondas) {
      const bocas = [[r.s[0] - COGER, false], [r.s[1] + COGER, true]].filter(([s]) => s > 12 && s < via.largo - 12);
      for (const [entra, vuelveAlEntrar] of bocas) for (const [sale, vuelveAlSalir] of bocas) {
        const [girado, hay] = mirar(new Vuelta(r, enCarril(via, entra, vuelveAlEntrar), enCarril(via, sale, !vuelveAlSalir), entra));
        vistas += 1;
        assert.ok(Math.abs(girado - hay) < 0.1, `${archivo}, ${r.nombre}: gira ${girado.toFixed(1)} y hay ${hay.toFixed(1)}`);
      }
    }
  }
  assert.ok(vistas > 100);
});

test('con la rotonda a menos de 2 km se dibuja como si ya se llegara, y al llegar sin saltos', () => {
  const viene = { entra: 5000, salidas: [{}] };
  assert.equal(desdeDonde({ viene, dejada: null }, 2900), 2900);
  assert.equal(desdeDonde({ viene, dejada: null }, 3000), 4900);
  assert.equal(desdeDonde({ viene, dejada: null }, 4890), 4900);
  assert.equal(desdeDonde({ viene, dejada: null }, 4950), 4950);
  // La que se acaba de dejar se sigue viendo un poco
  assert.equal(desdeDonde({ viene, dejada: { fin: 4000 } }, 4100), 4100);
  assert.equal(desdeDonde({ viene, dejada: { fin: 4000 } }, 4200), 4900);
  // Sin nada que enseñar en ella, el mapa de siempre
  assert.equal(desdeDonde({ viene: { entra: 5000, salidas: [] }, dejada: null }, 4000), 4000);
  assert.equal(desdeDonde({ viene: null, dejada: null }, 4000), 4000);
});
