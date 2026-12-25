// Que las señales de las carreteras se lean de frente desde la bici, se llegue por donde se llegue.
import assert from 'node:assert/strict';
import test from 'node:test';
import { hacerRed, leer } from '../herramientas/red.mjs';
import { Camino } from '../js/mundo/camino.js';
import { Casas } from '../js/mundo/casas.js';
import { LEE, anchoDeFlecha, metroJunto, ponerFlecha, proximaRotonda, rumboDelLector, rumboEnCarretera, rumboEnCruce } from '../js/mundo/de-cara.js';
import { Recorrido, enCarril } from '../js/mundo/recorrido.js';
import { Red, fichaDe } from '../js/mundo/red.js';
import { RUTAS } from '../js/mundo/rutas.js';

const grados = (a) => Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) * (180 / Math.PI);
const cargadas = new Map();
const traer = (archivo) => {
  if (!cargadas.has(archivo)) {
    const via = leer(archivo);
    cargadas.set(archivo, { via, casas: new Casas(via.datos.casas, via.ficha.porMetro) });
  }
  return cargadas.get(archivo);
};

/** Mira las flechas de una rotonda según se pasa. Devuelve cuántas se leen. */
function mirar(cual, viene, { via, casas }) {
  const { rotonda, entra, pasa } = viene;
  let leidas = 0;
  for (const datos of via.ficha.flechas) {
    if (via.rotondas[datos[1]] !== rotonda) continue;
    const [nombre, , angulo] = datos;
    const { x, z, rumbo } = ponerFlecha(datos, rotonda, entra, pasa, via, casas);
    const [dx, dz] = [-Math.cos(rumbo), Math.sin(rumbo)];
    const chapa = [-0.3, 0, 0.35, 0.7].map((k) => k * anchoDeFlecha(nombre)).map((l) => Math.min(...pasa.map((p) => Math.hypot(p.x - x - dx * l, p.z - z - dz * l))));
    assert.ok(Math.min(...chapa) > 1.1, `${cual}: la flecha de ${nombre} se mete en el carril, a ${Math.min(...chapa).toFixed(1)} m`);
    assert.ok(Math.hypot(x - datos[3], z - datos[4]) < 8, `${cual}: la flecha de ${nombre} se va lejos: ${Math.hypot(x - datos[3], z - datos[4]).toFixed(1)}`);
    // Las que se leen: se tienen delante y apuntan hacia su carretera
    const lector = rumboDelLector(pasa, { x, z }, LEE.flecha);
    if (lector === null || -Math.cos(lector) * Math.cos(angulo) + Math.sin(lector) * Math.sin(angulo) < 0.2) continue;
    assert.ok(grados(lector - rumbo) < 8, `${cual}: la flecha de ${nombre} se ve girada ${grados(lector - rumbo).toFixed(0)} grados`);
    leidas += 1;
  }
  return leidas;
}

test('en todas las rutas, las flechas de cada rotonda miran a quien llega, a la ida y a la vuelta', () => {
  let [cruces, leidas] = [0, 0];
  for (const { archivo } of RUTAS) {
    const suya = traer(archivo);
    const recorrido = new Recorrido(suya.via);
    let m = 0;
    while (m < recorrido.largo) {
      const viene = proximaRotonda(recorrido, m);
      if (!viene) { m += 250; continue; }
      leidas += mirar(`${archivo}, ${viene.rotonda.nombre}, ${Math.round(viene.m)}`, viene, suya);
      cruces += 1;
      m = viene.m + viene.pasa.length + 5;
    }
  }
  assert.ok(cruces > 150 && leidas > cruces, `${cruces} rotondas y ${leidas} flechas`);
});

test('rodando libre, la flecha de la carretera que se coge se lee de frente desde cualquier entrada', () => {
  const red = new Red(hacerRed());
  let cruces = 0;
  for (const sitio of red.sitios.slice(1)) {
    for (const viene of red.opciones(sitio)) {
      const llega = { ...viene, vuelve: !viene.vuelve, destino: sitio };
      for (const sale of red.opciones(sitio, llega)) {
        if (sale.atras) continue;
        const [archivo] = fichaDe(llega);
        const camino = new Camino(llega, archivo, traer(archivo).via);
        const [otro] = fichaDe(sale, archivo);
        const fin = camino.largo;
        camino.seguir(sale, otro, traer(otro).via);
        for (const pieza of camino.piezas.filter((p) => p.giro)) {
          const visto = camino.desde(pieza);
          const cerca = proximaRotonda(visto, fin - 30);
          assert.equal(cerca?.rotonda.nombre, sitio);
          mirar(`${sitio}, de ${viene.nombre} a ${sale.nombre}, en ${pieza.archivo}`, cerca, traer(pieza.archivo));
          cruces += 1;
        }
      }
    }
  }
  assert.ok(cruces > 200, String(cruces));
});

test('los paneles de antes de las rotondas y las flechas de los cruces miran a quien llega por la carretera', () => {
  for (const { archivo } of RUTAS) {
    const { via } = traer(archivo);
    for (const [x, z, rumbo] of via.ficha.paneles) {
      const s = metroJunto(via, { x, z });
      const mira = rumboEnCarretera(via, s, { x, z }, rumbo, LEE.panel);
      assert.ok(grados(mira - rumbo) < 40, `${archivo}: panel en ${s}`);
      const p = via.punto(s);
      const vuelve = Math.cos(p.rumbo - rumbo) < 0;
      for (const d of [22, 18, 14]) {
        const m = s + (vuelve ? d : -d);
        const lector = m > 0 && m < via.largo ? enCarril(via, m, vuelve) : null;
        // Los de otras carreteras que salen de la rotonda se quedan como los trae la ficha
        if (lector && Math.hypot(lector.x - x, lector.z - z) < d + 8 && grados(lector.rumbo - rumbo) < 50) assert.ok(grados(mira - lector.rumbo) < 26, `${archivo}: el panel del metro ${s} se ve girado a ${d} metros`);
      }
    }
    const { desvios } = via.ficha;
    if (!desvios?.length) continue;
    const rumbo = rumboEnCruce(via, desvios);
    for (const [nombre, , , angulo, izquierda] of desvios) {
      const lado = Math.sin(rumbo) * Math.sin(angulo) - Math.cos(rumbo) * Math.cos(angulo);
      assert.ok(izquierda ? lado < 0.3 : lado > 0.3, `${archivo}: la flecha de ${nombre} apunta al revés`);
    }
  }
});
