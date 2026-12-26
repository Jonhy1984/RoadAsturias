import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { enTexto, hacerRed, leer, panelesDe } from '../herramientas/red.mjs';
import { Camino } from '../js/mundo/camino.js';
import { apartar } from '../js/mundo/recorrido.js';
import { Red, fichaDe } from '../js/mundo/red.js';
import { rumbosDe } from '../js/mundo/rumbos.js';
import { seguido } from '../js/ruta/cruce.js';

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

test('en cada rotonda, cada carretera sale por su lado: no hay dos flechas hacia el mismo sitio', () => {
  for (const sitio of red.sitios) {
    const salen = red.opciones(sitio).map((o) => [o.nombre, o.camino.angulos[o.vuelve ? 1 : 0]]).filter(([, a]) => a !== null);
    for (const [i, [uno, a]] of salen.entries()) {
      for (const [otro, b] of salen.slice(i + 1)) assert.ok(Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))) > 0.45, `${sitio}: ${uno} y ${otro}`);
    }
  }
});

const GRADOS = 180 / Math.PI;
const grados = (flecha) => Math.round(flecha * GRADOS);

test('las flechas van de 45 en 45 grados, sin dos iguales y en el orden de las salidas, se entre por donde se entre', () => {
  for (const sitio of red.sitios) {
    for (const viene of red.opciones(sitio)) {
      const salidas = red.opciones(sitio, { ...viene, vuelve: !viene.vuelve }).filter((o) => !o.atras).sort((a, b) => a.giro - b.giro);
      const flechas = salidas.map((o) => o.flecha * GRADOS);
      const donde = `${sitio}: ${salidas.map((o, i) => `${o.nombre} ${flechas[i]}`)}`;
      flechas.forEach((f, i) => {
        assert.ok(Math.abs(f / 45 - Math.round(f / 45)) < 1e-9 && Math.abs(f) < 136, donde);
        assert.ok(i === 0 || f > flechas[i - 1] + 44, donde);
      });
    }
  }
});

test('en El Molinón, viniendo del Muro: El Infanzón de frente, La Madera a la derecha y Avilés hacia atrás a la derecha', () => {
  const [viene] = red.opciones(red.sitios.find((s) => s.startsWith('Escalera 1')));
  const flechas = Object.fromEntries(red.opciones('El Molinón', viene).map((o) => [o.nombre, grados(o.flecha)]));
  assert.deepEqual(flechas, { 'El Infanzón': 0, 'La Madera': 90, Avilés: 135, 'Dar la vuelta': -180 });
});

test('el reparto de flechas se arrima al ángulo de verdad y separa las que casi coinciden', () => {
  const de = (...giros) => rumbosDe(giros.map((g) => g / GRADOS)).map(grados);
  assert.deepEqual(de(-88, 3, 95), [-90, 0, 90]);
  assert.deepEqual(de(80, 95), [45, 90]);
  assert.deepEqual(de(178), [135]);
  assert.deepEqual(de(), []);
});

test('los paneles de la carretera llevan las mismas flechas que el cuadro (si falla: npm run red)', () => {
  const archivos = new Set(red.sitios.flatMap((sitio) => red.opciones(sitio).map((o) => fichaDe(o)[0])));
  assert.ok(archivos.size > 15);
  for (const archivo of archivos) {
    const via = traer(archivo);
    assert.deepEqual(via.ficha.paneles, panelesDe(via, red), archivo);
  }
});

test('en cada rotonda están señaladas todas las salidas que se pueden elegir, en su boca y en el panel de antes', () => {
  const separa = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
  for (const archivo of new Set(red.caminos.flatMap((c) => c.fichas.map(([a]) => a)))) {
    const { ficha, rotondas } = traer(archivo);
    for (const [i, rotonda] of rotondas.entries()) {
      const flechas = ficha.flechas.filter((f) => f[1] === i);
      if (!flechas.length) continue; // arriba de un puerto solo se puede volver
      for (const o of red.opciones(rotonda.nombre)) {
        const [rotulo, angulo] = [o.camino.rotulos, o.camino.angulos].map((x) => x[o.vuelve ? 1 : 0]);
        if (!rotulo) continue;
        assert.ok(flechas.some(([nombre, , a]) => nombre === rotulo || separa(a, angulo) < 0.25), `${archivo}, ${rotonda.nombre}: falta ${rotulo}`);
      }
      for (const [x, z, , destinos] of ficha.paneles) {
        if (Math.hypot(x - rotonda.x, z - rotonda.z) > 130) continue;
        // En el panel va todo menos la carretera por la que se llega
        assert.ok(destinos.length >= flechas.length - 1, `${archivo}, panel de ${rotonda.nombre}: ${destinos.map(([d]) => d)}`);
      }
    }
  }
});

test('en grande va lo más cercano, y lo que pone la flecha de la carretera no se pierde', () => {
  const nombres = (sitio) => red.opciones(sitio).map((o) => o.nombre).sort();
  assert.deepEqual(nombres('La Pola'), ['El Berrón', 'La Camperona', 'La Campa', 'Nava'].sort());
  assert.deepEqual(nombres('Langreo'), ['El Berrón', 'El Entrego', 'Mieres', 'Santo Emiliano']);
  const gijon = red.opciones('Langreo').find((o) => o.nombre === 'El Berrón');
  assert.equal(red.masAlla(gijon)[0], 'Gijón');
  // Villaviciosa es la Villa, y Gijón, El Molinón
  assert.ok(nombres('Colunga').includes('Villaviciosa') && nombres('La Villa').includes('Gijón'));
});

test('en Avilés, las dos salidas hacia el sur se llaman por su puerto', () => {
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

// Una red pequeña, como la de verdad por La Pola: B, C y D están una detrás de otra, y en B hay un desvío a E
const tramo = (de, a, metros, sale, llega) => ({ de, a, metros, sube: 0, baja: 0, rotulos: [null, null], angulos: [sale, llega], pasa: [], fichas: [['x', 0, metros]] });
const chica = new Red({ caminos: [
  tramo('A', 'Cruce de B', 5000, 0, Math.PI), tramo('Cruce de B', 'C', 6000, 0, Math.PI), tramo('Cruce de B', 'E', 9000, Math.PI / 2, 0),
  tramo('C', 'D', 7000, 0, Math.PI), tramo('A', 'F', 3000, Math.PI, 0),
] });

test('la letra pequeña dice adónde se llega después, primero lo de frente, sin repetir ni volver', () => {
  const [haciaB] = chica.opciones('A').filter((o) => o.destino === 'Cruce de B');
  assert.deepEqual(chica.masAlla(haciaB), ['C', 'E', 'D']);
  assert.deepEqual(chica.masAlla(haciaB, ['E']), ['C', 'D']);
  assert.deepEqual(chica.masAlla(haciaB, [], 1), ['C']);
  const [haciaF] = chica.opciones('A').filter((o) => o.destino === 'F');
  assert.deepEqual(chica.masAlla(haciaF), []);
  const [vuelve] = chica.opciones('C').filter((o) => o.destino === 'Cruce de B');
  assert.deepEqual(chica.masAlla(vuelve), ['A', 'E', 'F']);
  for (const sitio of red.sitios) {
    for (const o of red.opciones(sitio)) {
      const luego = red.masAlla(o);
      assert.ok(luego.length <= 3 && new Set(luego).size === luego.length && !luego.includes(o.nombre) && !luego.includes('Dar la vuelta'), `${sitio}, ${o.nombre}: ${luego}`);
    }
  }
});

test('en el cuadro, debajo del nombre van tres sitios como mucho: el puerto, la rotonda y lo de después', () => {
  assert.equal(seguido({ nombre: 'Gijón', destino: 'El Berrón', pasa: ['Subida a Gargantada', 'Alto de Gargantada'], despues: ['La Madera', 'La Pola'] }), 'Gargantada, El Berrón, La Madera');
  assert.equal(seguido({ nombre: 'Nava', destino: 'Nava', pasa: [], despues: ['Infiesto', 'Bimenes'] }), 'Infiesto, Bimenes');
  assert.equal(seguido({ nombre: 'Infiesto', destino: 'Cruce de Infiesto', pasa: [] }), '');
});
