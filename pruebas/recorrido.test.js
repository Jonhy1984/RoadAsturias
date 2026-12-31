import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { Carretera } from '../js/mundo/carretera.js';
import { Recorrido } from '../js/mundo/recorrido.js';

const carpeta = new URL('../carreteras/', import.meta.url);
const leer = (nombre) => {
  const bruto = readFileSync(new URL(`${nombre}.bin`, carpeta));
  return new Carretera(JSON.parse(readFileSync(new URL(`${nombre}.json`, carpeta))), bruto.buffer.slice(bruto.byteOffset, bruto.byteOffset + bruto.length));
};

for (const nombre of ['gijon-la-pola', 'gijon-la-villa', 'gijon-los-lagos', 'gijon-san-lorenzo']) {
  const via = leer(nombre);
  const recorrido = new Recorrido(via);
  test(`${nombre}: se va y se vuelve sin saltos, sin quiebros y sin escalones`, () => {
    let antes = recorrido.punto(0);
    let cambios = 0;
    for (let m = 1; m <= recorrido.largo; m += 1) {
      const p = recorrido.punto(m);
      // A mitad del túnel se cambia de sitio, una vez a la ida y otra a la vuelta
      if (via.saltoEn && Math.abs(p.s - via.saltoEn) <= 1.5 && Math.hypot(p.x - antes.x, p.z - antes.z) > 100) {
        cambios += 1;
        antes = p;
        continue;
      }
      const paso = Math.hypot(p.x - antes.x, p.z - antes.z);
      assert.ok(paso < 1.35 && paso > 0.6, `salto de ${paso} m en ${m}`);
      assert.ok(Math.abs(p.y - antes.y) < 0.16, `escalón en ${m}`);
      const giro = Math.abs(Math.atan2(Math.sin(p.rumbo - antes.rumbo), Math.cos(p.rumbo - antes.rumbo)));
      assert.ok(giro < 0.3, `quiebro de ${giro} en ${m}`);
      antes = p;
    }
    assert.equal(cambios, via.saltoEn ? 2 : 0);
  });

  test(`${nombre}: en cada rotonda se deja la isleta a la izquierda, a la ida y a la vuelta`, () => {
    for (const r of via.rotondas) {
      let vueltas = 0;
      for (let m = 1; m <= recorrido.largo; m += 1) {
        const p = recorrido.punto(m);
        const d = Math.hypot(p.x - r.x, p.z - r.z);
        assert.ok(d > r.radio - r.dentro + 1, `por encima de la isleta en ${m}`);
        if (d > r.radio + 2.5) continue;
        const izquierda = (r.x - p.x) * Math.cos(p.rumbo) - (r.z - p.z) * Math.sin(p.rumbo);
        assert.ok(izquierda > 0, `al revés en ${m}`);
        vueltas += 1;
      }
      assert.ok(vueltas > 60);
    }
  });

  test(`${nombre}: se vuelve por el otro carril y se acaba donde se empezó`, () => {
    const [ida, vuelta] = [recorrido.punto(5000), recorrido.punto(recorrido.largo - 5000)];
    assert.equal(ida.vuelve, false);
    assert.equal(vuelta.vuelve, true);
    const cerca = recorrido.punto(vuelta.s);
    assert.ok(Math.abs(Math.hypot(cerca.x - vuelta.x, cerca.z - vuelta.z) - 3.8) < 0.1);
    assert.ok(Math.abs(cerca.pendiente + vuelta.pendiente) < 0.001);
    assert.ok(recorrido.punto(recorrido.largo).s < 13);
  });
}

for (const [ficha, tuneles, dosVeces] of [
  ['vuelta-la-campa', 1, ['El Molinón']],
  ['vuelta-las-cuencas', 2, ['El Molinón', 'El Berrón', 'Langreo']],
  ['vuelta-el-fito', 1, ['El Molinón']],
  ['vuelta-aviles', 1, ['El Molinón']],
  ['vuelta-pravia', 2, ['El Molinón', 'Avilés']],
  ['vuelta-la-colladiella', 2, ['El Molinón', 'El Berrón']],
  ['vuelta-la-cobertoria', 2, ['El Molinón', 'El Berrón', 'Langreo', 'Figaredo', 'Pola de Lena']],
  ['vuelta-la-cubilla', 2, ['El Molinón', 'El Berrón', 'Langreo', 'Figaredo', 'Pola de Lena']],
  ['vuelta-la-llama', 1, ['El Molinón']],
  ['vuelta-la-encrucijada', 1, ['El Molinón']],
  ['vuelta-la-faya', 2, ['El Molinón', 'El Berrón']],
  ['vuelta-el-escamplero', 2, ['El Molinón', 'El Berrón']],
  ['bucle-cangas', 0, ['Cangas de Onís']],
  ['vuelta-santo-emiliano', 2, ['El Molinón', 'El Berrón', 'Langreo']],
  ['vuelta-el-gamoniteiru', 2, ['El Molinón', 'El Berrón', 'La Cobertoria']],
  ['vuelta-el-angliru', 2, ['El Molinón', 'El Berrón', 'Langreo', 'Riosa']],
]) {
  // El Angliru llega de verdad al 23,5 %; en las demás, nada pasa del 16
  const rampa = ficha === 'vuelta-el-angliru' ? 0.24 : 0.16;
  const vuelta = leer(ficha);
  const redonda = new Recorrido(vuelta);

  test(`${ficha}: todo el camino sin saltos, sin quiebros y sin escalones`, () => {
    let antes = redonda.punto(0);
    let cambios = 0;
    for (let m = 1; m <= redonda.largo; m += 1) {
      const p = redonda.punto(m);
      const paso = Math.hypot(p.x - antes.x, p.z - antes.z);
      const enTunel = Math.abs(p.s - vuelta.saltoEn) < 3 && paso > 100;
      if (enTunel) cambios += 1;
      else {
        assert.ok(paso < 1.35 && paso > 0.6, `salto de ${paso} m en ${m}`);
        assert.ok(Math.abs(p.y - antes.y) < rampa, `escalón en ${m}`);
        assert.ok(Math.abs(Math.atan2(Math.sin(p.rumbo - antes.rumbo), Math.cos(p.rumbo - antes.rumbo))) < 0.3, `quiebro en ${m}`);
      }
      antes = p;
    }
    assert.equal(cambios, tuneles);
  });

  test(`${ficha}: isletas a la izquierda, y cada rotonda se pisa las veces que toca`, () => {
    for (const r of vuelta.rotondas) {
      const pasadas = [];
      for (let m = 1; m <= redonda.largo; m += 1) {
        const p = redonda.punto(m);
        const d = Math.hypot(p.x - r.x, p.z - r.z);
        assert.ok(d > r.radio - r.dentro + 1, `por encima de la isleta en ${m}`);
        // Si la salida está al lado de la entrada se ataja, sin llegar a pegarse a la isleta
        if (d > r.radio + 14) continue;
        if (d < r.radio + 2.5) assert.ok((r.x - p.x) * Math.cos(p.rumbo) - (r.z - p.z) * Math.sin(p.rumbo) > 0, `al revés en ${m}`);
        if (!pasadas.length || m - pasadas.at(-1) > 100) pasadas.push(m);
        else pasadas[pasadas.length - 1] = m;
      }
      assert.equal(pasadas.length, dosVeces.includes(r.nombre) ? 2 : 1, r.nombre);
    }
  });

  test(`${ficha}: se acaba en la salida, por el otro carril`, () => {
    // Un sitio por el que se pasa a la ida y a la vuelta, antes de la primera rotonda
    const comun = Math.min(1000, vuelta.rotondas[0].s[0] - 100);
    const [ida, llegada] = [redonda.punto(comun), redonda.punto(redonda.largo - comun + 12)];
    assert.equal(ida.vuelve, false);
    assert.equal(llegada.vuelve, true);
    assert.ok(Math.abs(Math.hypot(ida.x - llegada.x, ida.z - llegada.z) - 3.8) < 0.1);
    assert.ok(redonda.punto(redonda.largo).s < 13);
    for (const [nombre, s] of vuelta.ficha.sitios) assert.ok(Math.abs(redonda.punto(redonda.alPasar(s)).s - s) < 1, nombre);
  });
}

test('vuelta-la-cobertoria: se sube al puerto, se da la vuelta arriba y se baja por el otro carril hasta Figaredo', () => {
  const via = leer('vuelta-la-cobertoria');
  const recorrido = new Recorrido(via);
  const { ramal } = via.ficha;
  const [arriba, abajo] = [via.rotondas[ramal.arriba], via.rotondas[ramal.desde]];
  const cima = recorrido.alPasar(arriba.s[0] - 100);
  const [sube, baja] = [recorrido.punto(cima - 3000), Array.from({ length: 400 }, (_, i) => recorrido.punto(cima + 3000 + i)).find((p) => p.vuelve && Math.abs(p.s - recorrido.punto(cima - 3000).s) < 1)];
  assert.equal(sube.vuelve, false);
  assert.ok(Math.abs(Math.hypot(sube.x - baja.x, sube.z - baja.z) - 3.8) < 1.1);
  assert.ok(sube.pendiente > 4 && baja.pendiente < -4);
  // Después de bajar se sigue por la carretera nueva, sin volver a contar la vuelta como hecha
  const sigue = recorrido.alPasar((ramal.salto + 1) * via.paso + 500);
  assert.ok(sigue < recorrido.mitad);
  assert.equal(recorrido.punto(sigue).vuelve, false);
  const antes = recorrido.punto(sigue - 600);
  assert.ok(antes.vuelve && Math.hypot(antes.x - abajo.x, antes.z - abajo.z) < 200);
});

test('cada flecha de rotonda está en la hierba y al lado de una carretera', () => {
  for (const archivo of readdirSync(carpeta).filter((f) => f.endsWith('.json'))) {
    const via = leer(archivo.slice(0, -5));
    const otras = via.ficha.otras.map(([ancho, ...p]) => ({ ancho, p }));
    // Distancia al borde del asfalto de la calle más cercana
    const aCalle = (x, z) => Math.min(...otras.map(({ ancho, p }) => {
      let menor = Infinity;
      for (let i = 0; i < p.length - 2; i += 2) {
        const [dx, dz] = [p[i + 2] - p[i], p[i + 3] - p[i + 1]];
        const t = Math.min(1, Math.max(0, ((x - p[i]) * dx + (z - p[i + 1]) * dz) / (dx * dx + dz * dz || 1)));
        menor = Math.min(menor, Math.hypot(x - p[i] - dx * t, z - p[i + 1] - dz * t));
      }
      return menor - ancho / 2;
    }));
    for (const [nombre, cual, , x, z] of via.ficha.flechas) {
      const r = via.rotondas[cual];
      const donde = `${archivo}, ${r.nombre}: ${nombre}`;
      assert.ok(Math.hypot(x - r.x, z - r.z) > r.radio + r.fuera + 1, `${donde}, dentro de la rotonda`);
      const borde = Math.min(aCalle(x, z), via.distancia(x, z, 40) - 3.6);
      assert.ok(borde > 0.5, `${donde}, encima del asfalto`);
      assert.ok(borde < 8, `${donde}, a ${borde.toFixed(1)} m de cualquier carretera`);
    }
    // Y antes de cada rotonda con flechas hay un panel, también fuera del asfalto
    const { paneles, flechas, rotondas } = via.ficha;
    const conFlechas = new Recorrido(via).giros.filter((g) => rotondas.some((r, i) => flechas.some((f) => f[1] === i) && g.some((p) => Math.hypot(p.x - r.x, p.z - r.z) < r.radio + 14)));
    // En las de ida y vuelta, además, uno a la ida en cada rotonda por la que se pasa de largo
    const deIda = via.ficha.vuelta ? 0 : rotondas.filter((r, i) => r.s[1] < via.largo - 1 && flechas.some((f) => f[1] === i)).length;
    assert.equal(paneles.length, conFlechas.length + deIda, `${archivo}: paneles`);
    for (const [x, z, , destinos] of paneles) {
      assert.ok(destinos.length > 0, archivo);
      assert.ok(Math.min(aCalle(x, z), via.distancia(x, z, 40) - 3.6) > 0.5, `${archivo}: panel encima del asfalto en ${x}, ${z}`);
    }
  }
});

test('Arriondas – Cangas se puede rodar en redondo: al cerrar la vuelta no hay salto', () => {
  const recorrido = new Recorrido(leer('realista/arriondas-cangas'));
  let antes = recorrido.punto(0);
  for (let m = 1; m < recorrido.largo; m += 1) {
    const p = recorrido.punto(m);
    assert.ok(Math.hypot(p.x - antes.x, p.z - antes.z) < 1.3, `salto en el ${m}`);
    antes = p;
  }
  const [a, b] = [recorrido.punto(0), recorrido.punto(recorrido.largo - 0.01)];
  assert.ok(Math.hypot(a.x - b.x, a.z - b.z) < 0.1);
  assert.ok(Math.abs(Math.sin((a.rumbo - b.rumbo) / 2)) < 0.05);
});
