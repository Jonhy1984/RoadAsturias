import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { enTexto, hacerRed, leer } from '../herramientas/red.mjs';
import { Camino } from '../js/mundo/camino.js';
import { apartar } from '../js/mundo/recorrido.js';
import { Red, fichaDe } from '../js/mundo/red.js';

const texto = readFileSync(new URL('../carreteras/red/red.json', import.meta.url), 'utf8');
const red = new Red(JSON.parse(texto));
const vias = new Map();
const traer = (archivo) => {
  if (!vias.has(archivo)) vias.set(archivo, leer(archivo));
  return vias.get(archivo);
};
const salir = (opcion) => {
  const [archivo] = fichaDe(opcion);
  return new Camino(opcion, archivo, traer(archivo));
};
const seguir = (camino, opcion) => {
  const [archivo] = fichaDe(opcion, camino.ultima.archivo);
  camino.seguir(opcion, archivo, traer(archivo));
};

test('la red está al día con las carreteras (si falla: npm run red)', () => {
  assert.equal(texto, enTexto(hacerRed()));
});

test('desde cualquier sitio se llega a todos los demás', () => {
  const vistos = new Set([red.sitios[0]]);
  for (const sitio of vistos) for (const o of red.opciones(sitio)) vistos.add(o.destino);
  assert.equal(vistos.size, red.sitios.length);
  assert.match(red.sitios[0], /^Escalera 1$/);
});

test('en cada rotonda las opciones tienen nombres distintos, y dar la vuelta es siempre la última', () => {
  for (const sitio of red.sitios) {
    for (const viene of red.opciones(sitio)) {
      const llega = { ...viene, vuelve: !viene.vuelve };
      const opciones = red.opciones(sitio, llega);
      assert.equal(new Set(opciones.map((o) => o.nombre.replace(/^(El|La|Los|Las) /, ''))).size, opciones.length, `${sitio}: ${opciones.map((o) => o.nombre)}`);
      assert.equal(opciones.filter((o) => o.atras).length, 1);
      assert.equal(opciones.at(-1).nombre, 'Dar la vuelta');
    }
  }
});

test('en Avilés, las dos salidas hacia Oviedo se llaman por su puerto', () => {
  const llega = red.salida(['Avilés', 'Avilés', 'Gijón', 1000]);
  assert.deepEqual(red.opciones('Avilés', llega).map((o) => o.nombre).sort(), ['Dar la vuelta', 'La Granda', 'La Miranda', 'Salinas']);
});

// Todas las maneras de cruzar todas las rotondas, cambiando de ficha si hace falta
for (const sitio of red.sitios.slice(1)) {
  test(`${sitio}: se cruza de cualquier carretera a cualquier otra sin saltos, con la isleta a la izquierda`, () => {
    for (const viene of red.opciones(sitio)) {
      const llega = { ...viene, vuelve: !viene.vuelve, destino: sitio };
      for (const sale of red.opciones(sitio, llega)) {
        const cual = `${viene.nombre} → ${sale.nombre}`;
        const camino = salir(llega);
        const fin = camino.largo;
        seguir(camino, sale);
        const giros = camino.piezas.filter((p) => p.tipo === 'giro');
        const hasta = giros.reduce((n, p) => n + p.largo, fin);
        // Se mira desde las dos fichas: cada una dibuja su media rotonda
        for (const pieza of new Set([giros[0], giros.at(-1)])) {
          const visto = camino.desde(pieza);
          const r = pieza.via.rotondas.find((o) => o.nombre === sitio);
          let antes = visto.punto(fin - 40);
          for (let m = fin - 39; m < hasta + 40; m += 1) {
            const p = visto.punto(m);
            const paso = Math.hypot(p.x - antes.x, p.z - antes.z);
            assert.ok(paso > 0.6 && paso < 1.4, `${cual}: salto de ${paso.toFixed(2)} m a ${m - fin}`);
            assert.ok(Math.abs(p.y - antes.y) < 0.25, `${cual}: escalón de ${(p.y - antes.y).toFixed(2)} m a ${m - fin}`);
            assert.ok(Math.abs(Math.atan2(Math.sin(p.rumbo - antes.rumbo), Math.cos(p.rumbo - antes.rumbo))) < 0.35, `${cual}: quiebro a ${m - fin}`);
            const d = Math.hypot(p.x - r.x, p.z - r.z);
            assert.ok(d > r.radio - r.dentro + 1, `${cual}: por encima de la isleta`);
            if (d < r.radio + 2) assert.ok((r.x - p.x) * Math.cos(p.rumbo) - (r.z - p.z) * Math.sin(p.rumbo) > 0, `${cual}: al revés`);
            antes = p;
          }
          // Las flechas que estorben se apartan al arcén, y quedan cerca de donde estaban
          const { puntos } = pieza.giro;
          for (const [nombre, , , x, z] of pieza.via.ficha.flechas ?? []) {
            const nuevo = apartar({ x, z }, puntos);
            const { x: fx, z: fz } = nuevo ?? { x, z };
            assert.ok(puntos.every((p) => Math.hypot(p.x - fx, p.z - fz) > 1.9), `${cual}: la flecha de ${nombre} estorba en ${pieza.archivo}`);
            assert.ok(Math.hypot(fx - x, fz - z) < 6, `${cual}: la flecha de ${nombre} se va lejos`);
          }
          for (const [x, z] of pieza.via.ficha.paneles ?? []) assert.ok(puntos.every((p) => Math.hypot(p.x - x, p.z - z) > 1.9), `${cual}: choca con un panel`);
        }
      }
    }
  });
}

test('si no se dice nada se sigue la ruta de la ficha, y si no hay, lo más recto', () => {
  const angliru = 'vuelta-el-angliru';
  const [mieres] = red.opciones('Mieres').filter((o) => o.destino === 'Riosa');
  const [, sale, llega] = fichaDe(mieres, angliru);
  assert.ok(llega > sale);
  const opciones = red.opciones('Riosa', mieres);
  assert.equal(red.porDefecto(opciones, { archivo: angliru, s: llega, vuelve: false }).nombre, 'El Angliru');
  assert.equal(red.porDefecto(red.opciones('El Angliru', opciones.find((o) => o.nombre === 'El Angliru')), { archivo: angliru, s: 0, vuelve: false }).nombre, 'Dar la vuelta');
  for (const sitio of red.sitios) {
    for (const viene of red.opciones(sitio)) {
      const todas = red.opciones(sitio, { ...viene, vuelve: !viene.vuelve });
      assert.equal(red.porDefecto(todas, { archivo: 'ninguna', s: 0, vuelve: false }).atras, todas.length === 1);
    }
  }
});
