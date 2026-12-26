import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { leer } from '../herramientas/red.mjs';
import { Red, SALIDAS } from '../js/mundo/red.js';
import { AVISO, CIERRE, Libre } from '../js/ruta/libre.js';
import { Compania } from '../js/compania/compania.js';
import { Memoria } from '../js/compania/memoria.js';
import { hastaElCruce, margenHasta } from '../js/ruta/tranquilo.js';

const red = new Red(JSON.parse(readFileSync(new URL('../carreteras/red/red.json', import.meta.url), 'utf8')));
const vias = new Map();
const cargar = async (archivo) => {
  if (!vias.has(archivo)) vias.set(archivo, leer(archivo));
  return vias.get(archivo);
};
const respiro = () => new Promise((listo) => { setTimeout(listo); });
const salir = async (nombre, opciones = {}) => {
  const apuntes = [];
  const libre = new Libre(red, { cargar, registrar: (t) => apuntes.push(t), ...opciones });
  await libre.preparar(red.salida(SALIDAS.find(([n]) => n === nombre)));
  await respiro();
  return { libre, apuntes };
};
/** Rueda hasta que se pregunte en la rotonda siguiente. */
const hastaElAviso = (libre) => { const m = libre.camino.largo - AVISO + 1; libre.avanzar(m); return m; };
const cruzar = (libre) => { const m = libre.camino.largo - CIERRE; libre.avanzar(m); return m; };
const marcar = async (libre, nombre) => { libre.marcar(libre.oferta.opciones.findIndex((o) => o.nombre === nombre)); await respiro(); };

test('de las siete salidas se llega a la rotonda en un rato, y allí se puede ir por todas las carreteras', async () => {
  assert.deepEqual(SALIDAS.map(([n]) => n), ['Gijón', 'La Villa', 'Avilés', 'La Pola', 'Langreo', 'Arriondas', 'Pola de Lena']);
  for (const [nombre, sitio] of SALIDAS) {
    const { libre } = await salir(nombre);
    assert.equal(libre.camino.destino, sitio);
    assert.ok(libre.camino.largo >= 1000 && libre.camino.largo < 2200, `${nombre}: ${libre.camino.largo}`);
    assert.equal(libre.oferta.opciones.length, red.opciones(sitio).length);
    assert.ok(libre.oferta.opciones.every((o) => o.nombre !== 'Dar la vuelta'));
    // Sin saltos en la cuesta. En Lena la última calle sube de verdad, casi al 10 %
    for (let m = 0; m < libre.camino.largo; m += 10) assert.ok(Math.abs(libre.camino.punto(m).pendiente) < 10, `${nombre}: ${libre.camino.punto(m).pendiente} % a ${m}`);
  }
});

test('se pregunta a 2 km, se puede cambiar hasta 150 m y se va por lo marcado', async () => {
  const { libre } = await salir('Gijón');
  libre.avanzar(50);
  assert.equal(libre.oferta.aLaVista, false);
  libre.mover(1);
  hastaElAviso(libre);
  assert.equal(libre.oferta.aLaVista, true);
  assert.deepEqual(libre.oferta.opciones.map((o) => o.nombre), ['El Infanzón', 'La Madera', 'Avilés', 'Escalera 1']);
  await marcar(libre, 'La Madera');
  cruzar(libre);
  assert.equal(libre.camino.destino, 'El Berrón');
  assert.equal(libre.oferta.sitio, 'El Berrón');
  assert.equal(libre.oferta.aLaVista, false);
  hastaElAviso(libre);
  await marcar(libre, 'Langreo');
  libre.mover(1);
  libre.mover(-1);
  cruzar(libre);
  assert.equal(libre.camino.destino, 'Langreo');
});

test('en Granda no hay nada que elegir: no se pregunta y se sigue', async () => {
  const { libre } = await salir('La Pola');
  for (const [sitio, nombre] of [['La Pola', 'El Berrón'], ['El Berrón', 'Granda']]) {
    assert.equal(libre.oferta.sitio, sitio);
    assert.equal(libre.oferta.pregunta, true);
    hastaElAviso(libre);
    await marcar(libre, nombre);
    cruzar(libre);
  }
  assert.equal(libre.oferta.sitio, 'Granda');
  hastaElAviso(libre);
  assert.equal(libre.oferta.pregunta, false);
  libre.mover(1);
  await respiro();
  cruzar(libre);
  assert.equal(libre.camino.destino, 'Posada de Llanera');
});

test('la carretera de después se encarga solo si es otra y se ha elegido', async () => {
  const { libre } = await salir('Gijón');
  hastaElAviso(libre);
  for (const [i, o] of libre.oferta.opciones.entries()) {
    libre.marcar(i);
    await respiro();
    const otra = libre.archivoDe(o) !== libre.camino.ultima.archivo;
    assert.equal(Boolean(libre.siguiente), otra, o.nombre);
    if (otra) assert.ok(Math.hypot(libre.siguiente.sitio.x - libre.siguiente.via.rotondas[0].x, libre.siguiente.sitio.z - libre.siguiente.via.rotondas[0].z) < 80);
  }
});

test('si la elegida no llega a tiempo se sigue por otra, y nunca se queda parado', async () => {
  let red4g = true;
  const { libre, apuntes } = await salir('Gijón', { cargar: async (a) => { if (!red4g) throw new Error('sin internet'); return cargar(a); } });
  red4g = false;
  for (let i = 0; i < 12; i += 1) {
    hastaElAviso(libre);
    const lejos = libre.oferta.opciones.findIndex((o) => libre.archivoDe(o) !== libre.camino.ultima.archivo);
    if (lejos >= 0) libre.marcar(lejos);
    await respiro();
    cruzar(libre);
  }
  assert.ok(apuntes.some((t) => t.includes('no ha llegado a tiempo')));
});

test('cien rotondas al azar: siempre se avanza seguido, y no se guardan carreteras de más', async () => {
  const { libre } = await salir('Arriondas');
  let semilla = 7;
  const azar = (n) => { semilla = (semilla * 1103515245 + 12345) % 2 ** 31; return semilla % n; };
  for (let i = 0; i < 100; i += 1) {
    hastaElAviso(libre);
    libre.marcar(azar(libre.oferta.opciones.length));
    await respiro();
    const m = cruzar(libre);
    assert.ok(libre.camino.piezas.length <= 7);
    const visto = libre.camino.desde(libre.camino.pieza(m));
    let antes = visto.punto(m);
    for (let k = 1; k < 420; k += 1) {
      const p = visto.punto(m + k);
      // El túnel de El Molinón a Roces salta de un sitio a otro a propósito
      const paso = Math.hypot(p.x - antes.x, p.z - antes.z);
      assert.ok(paso < 1.5 || libre.camino.ultima.via.saltoEn, `salto de ${paso} m`);
      antes = p;
    }
  }
});

test('al volver a la salida se empieza de cero', async () => {
  const { libre } = await salir('La Villa');
  cruzar(libre);
  libre.volver();
  assert.equal(libre.camino.destino, 'La Villa');
  assert.equal(libre.camino.pieza(0).inicio, 0);
});

test('saliendo de Gijón hacia La Madera, quien espera en la cuneta sale y habla aunque se acabe de dejar un cruce', async () => {
  for (const velocidad of [4, 9]) {
    const { libre } = await salir('Gijón');
    let habla = null;
    let marcada = false;
    const compania = new Compania({ memoria: new Memoria({}), enCasa: () => ({ nombre: 'Ana', muneco: 2 }), decir: (uno) => { if (uno.papel === 'casa') habla ??= uno.delante; } });
    for (let m = 0; m < 2600; m += velocidad * 0.1) {
      libre.avanzar(m);
      if (!marcada && libre.oferta.aLaVista) { await marcar(libre, 'La Madera'); marcada = true; }
      const recorrido = libre.camino.desde(libre.camino.pieza(m));
      compania.avanzar(0.1, { rodado: m, velocidad, enMarcha: true, recorrido, margen: margenHasta(hastaElCruce(recorrido, m, libre), velocidad) });
    }
    assert.ok(habla > 5, `a ${velocidad} m/s: ${habla}`);
  }
});
