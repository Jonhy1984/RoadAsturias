import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { Carretera } from '../js/mundo/carretera.js';
import { puertosDe } from '../js/mundo/puertos.js';
import { Recorrido } from '../js/mundo/recorrido.js';
import { Red, SALIDAS } from '../js/mundo/red.js';
import { RUTAS } from '../js/mundo/rutas.js';
import { Rodada } from '../js/rodada.js';
import { Fantasma } from '../js/ruta/fantasma.js';
import { Libre } from '../js/ruta/libre.js';
import { Grabadora } from '../js/salidas/grabadora.js';
import { leerSalida } from '../js/salidas/modelo.js';
import { CUENTAS, elegirSubida, mismaSubida } from '../js/salidas/subidas.js';
import { Sesion } from '../js/sesion.js';

const carpeta = new URL('../carreteras/', import.meta.url);
const vias = new Map();
function via(nombre) {
  if (!vias.has(nombre)) {
    const bruto = readFileSync(new URL(`${nombre}.bin`, carpeta));
    vias.set(nombre, new Carretera(JSON.parse(readFileSync(new URL(`${nombre}.json`, carpeta))), bruto.buffer.slice(bruto.byteOffset, bruto.byteOffset + bruto.length)));
  }
  return vias.get(nombre);
}
const puerto = (nombre, cual, vuelve = false) => puertosDe(via(nombre)).find((p) => p.nombre === cual && p.vuelve === vuelve);

function almacenDePrueba() {
  const salidas = new Map();
  return {
    salidas,
    cerrojo: (id) => id,
    listar: async () => [...salidas.values()].map((s) => s.ficha),
    leer: async (id) => salidas.get(id),
    guardar: async (ficha, trozos) => {
      const salida = salidas.get(ficha.id) ?? { trozos: [] };
      salida.ficha = ficha;
      for (const trozo of trozos) salida.trozos[trozo.n] = trozo;
      salidas.set(ficha.id, salida);
    },
  };
}

let fecha = 1.7e12;
/**
 * Rueda de verdad, con el cronómetro, la velocidad y la grabadora del programa, de un metro del recorrido a otro.
 * Con «libre», por donde vaya eligiendo él. mirar(carrera, { fantasma, metros, segundos }) se llama en cada dato.
 */
async function rodar(almacen, { ruta, libre = null, desde, hasta, vatios, persona = 'Ana', simulada = false, cual = 'mejor', paso = 330, pausa = null, mirar = () => {} }) {
  const recorrido = libre ? libre.camino : new Recorrido(via(ruta));
  const sesion = new Sesion();
  const rodada = new Rodada(0, 75);
  const fantasma = new Fantasma({ almacen });
  let guardada;
  const lista = new Promise((listo) => { guardada = listo; });
  fecha += 864e5;
  const grabadora = new Grabadora({ almacen, cerrar: async () => () => {}, reloj: () => fecha, alGuardar: guardada, alFallar: assert.fail });
  fantasma.empezar({ persona, simulada, cual });
  sesion.empezar(0);
  let ahora = 0;
  const dato = () => {
    libre?.avanzar(rodada.metros);
    const punto = recorrido.punto(desde + rodada.metros);
    sesion.avanzar(ahora);
    rodada.avanzar(ahora, { vatios, estado: sesion.estado, pendiente: punto.pendiente, enRuta: true });
    const { metros, velocidad } = rodada;
    fantasma.actualizar(ahora, libre ? recorrido.pieza(metros).via : recorrido.via, recorrido.punto(desde + metros), { enMarcha: sesion.estado === 'en marcha', metros, velocidad, tiempo: sesion.milisegundos });
    grabadora.seguir(ahora, sesion, { vatios, cadencia: 85, fuente: 'pedales', simulada, ftp: 200, persona, ruta, metros, velocidad, altura: punto.y, subidas: fantasma.subidas });
    mirar(fantasma.carrera(ahora, metros), { fantasma, metros, segundos: sesion.milisegundos / 1000 });
  };
  while (rodada.metros < hasta - desde) {
    dato();
    if (pausa && rodada.metros > pausa.en) {
      sesion.pausar(ahora);
      for (let i = 0; i < pausa.segundos * 2; i += 1) { ahora += 500; dato(); }
      sesion.seguir(ahora);
      pausa = null;
    }
    ahora += paso + (ahora % 7) * 20;
    if (Math.round(rodada.metros) % 50 === 0) await null; // que llegue lo que se lee del almacén
    if (ahora < 5000) await new Promise(setImmediate);
  }
  sesion.parar(ahora);
  fantasma.acabar();
  grabadora.seguir(ahora, sesion, { vatios, fuente: 'pedales', simulada, ftp: 200, persona });
  return { ficha: await lista, fantasma };
}

test('cada puerto tiene su pie abajo y su cima arriba, y es el mismo en todas las carreteras que pasan por él', () => {
  const todos = RUTAS.flatMap(({ archivo }) => puertosDe(via(archivo)).map((p) => ({ archivo, ...p })));
  for (const p of todos) {
    const { y } = via(p.archivo).ficha;
    const alto = (s) => y[Math.round(s / via(p.archivo).paso)];
    assert.ok(p.largo > 800 && p.desnivel >= 80, `${p.archivo} ${p.nombre}`);
    assert.ok(alto(p.cima) - alto(p.pie) > 0.9 * p.desnivel, `${p.archivo} ${p.nombre}`);
    assert.equal(p.vuelve, p.pie > p.cima);
  }
  for (const nombre of ['Alto del Angliru', 'Los Lagos', 'Alto del Gamoniteiru', 'Alto de la Cubilla', 'Mirador del Fito', 'Puerto de San Lorenzo']) assert.ok(todos.some((p) => p.nombre === nombre), nombre);
  // La Madera: por Gijón y por El Berrón, y nunca se confunden
  const subida = (p) => ({ puerto: p.nombre, lado: p.lado, largo: p.largo });
  const madera = todos.filter((p) => p.nombre === 'Alto de la Madera').map(subida);
  const porGijon = subida(puerto('gijon-la-pola', 'Alto de la Madera'));
  assert.equal(madera.length, 2 * todos.filter((p) => p.nombre === 'Alto de la Madera' && !p.vuelve).length);
  assert.equal(madera.filter((p) => mismaSubida(p, porGijon)).length, madera.length / 2);
  // Moandi mide casi lo mismo por los dos lados
  assert.equal(mismaSubida(subida(puerto('bucle-cangas', 'Collada Moandi')), subida(puerto('bucle-cangas', 'Collada Moandi', true))), false);
});

test('la primera vez solo se cronometra, y la segunda se corre contra ella', async () => {
  const almacen = almacenDePrueba();
  const { pie, cima, largo } = puerto('gijon-la-pola', 'Alto de la Madera', true);
  const recorrido = new Recorrido(via('gijon-la-pola'));
  // A la vuelta se sube por El Berrón: dónde empieza, en metros del recorrido
  let desde = recorrido.mitad;
  while (recorrido.punto(desde).s > pie + 400) desde += 10;
  const datos = { ruta: 'gijon-la-pola', desde, hasta: desde + largo + 440 };
  const primera = await rodar(almacen, { ...datos, vatios: 200, mirar: (c) => assert.equal(c, null) });
  assert.equal(primera.ficha.subidas.length, 1);
  const [subida] = primera.ficha.subidas;
  assert.equal(subida.puerto, 'Alto de la Madera');
  assert.ok(Math.abs(subida.cima - subida.pie - largo) < 15, `${subida.cima - subida.pie} de ${largo}`);
  assert.equal(primera.fantasma.resultado.diferencia, null);

  // A los mismos vatios, clavado a su fantasma todo el rato, aunque los datos lleguen a otro compás
  let veces = 0;
  const igual = await rodar(almacen, { ...datos, vatios: 200, paso: 470, mirar: (c) => {
    if (!c) return;
    veces += 1;
    assert.ok(Math.abs(c.diferencia) < 1500 && Math.abs(c.delante) < 12, `${c.diferencia} ms, ${c.delante} m`);
  } });
  assert.ok(veces > 500, `${veces}`);
  assert.ok(Math.abs(igual.fantasma.resultado.diferencia) < 1000);

  // Con más vatios se le va sacando, y lo que se dice al final es lo que dicen los dos cronómetros
  let ultima;
  const mejor = await rodar(almacen, { ...datos, vatios: 240, mirar: (c) => { ultima = c ?? ultima; } });
  const { tiempo, diferencia } = mejor.fantasma.resultado;
  assert.ok(diferencia > 20000 && Math.abs(diferencia - (Math.min(subida.tiempo, igual.ficha.subidas[0].tiempo) - tiempo)) < 1500, `${diferencia}`);
  assert.ok(ultima.delante < 0 && Math.abs(ultima.diferencia - diferencia) < 2500);

  // Y con menos, el fantasma, que ahora es el mejor, corona antes y espera arriba
  let espera = false;
  const peor = await rodar(almacen, { ...datos, vatios: 170, mirar: (c) => { if (c?.arriba) { espera = true; assert.ok(c.delante > -5 && c.vatios === 0); } } });
  assert.ok(espera && peor.fantasma.resultado.diferencia < -30000);
  assert.equal(cima < pie, true);
});

test('lo cronometrado con las cuentas de velocidad de antes no vale ni de marca ni de fantasma, y la salida guardada no se toca', async () => {
  const almacen = almacenDePrueba();
  const p = puerto('gijon-la-pola', 'Alto de la Madera');
  const desde = new Recorrido(via('gijon-la-pola')).alPasar(p.pie) - 100;
  const datos = { ruta: 'gijon-la-pola', desde, hasta: desde + p.largo + 160 };
  const { ficha: { id } } = await rodar(almacen, { ...datos, vatios: 260 });
  const { ficha } = almacen.salidas.get(id);
  assert.equal(ficha.subidas[0].cuentas, CUENTAS);
  // Como la guardaba la 0.41
  const { cuentas, ...vieja } = ficha.subidas[0];
  ficha.subidas = [vieja];
  const { fantasma } = await rodar(almacen, { ...datos, vatios: 200, mirar: (c) => assert.equal(c, null) });
  assert.equal(fantasma.resultado.diferencia, null);
  assert.equal(fantasma.resultado.marca, false);
  assert.deepEqual(ficha.subidas, [vieja]);
  // La siguiente ya corre contra la nueva
  let veces = 0;
  await rodar(almacen, { ...datos, vatios: 200, mirar: (c) => { if (c) veces += 1; } });
  assert.ok(veces > 500);
});

test('en otra carretera que pasa por el mismo puerto sale el mismo fantasma', async () => {
  const almacen = almacenDePrueba();
  const [a, b] = [puerto('vuelta-la-faya', 'Alto de Gargantada'), puerto('vuelta-el-angliru', 'Alto de Gargantada')];
  const metro = (ruta, s) => new Recorrido(via(ruta)).alPasar(s);
  await rodar(almacen, { ruta: 'vuelta-la-faya', desde: metro('vuelta-la-faya', a.pie), hasta: metro('vuelta-la-faya', a.cima) + 60, vatios: 220 });
  let peor = 0;
  const { fantasma } = await rodar(almacen, { ruta: 'vuelta-el-angliru', desde: metro('vuelta-el-angliru', b.pie - 300), hasta: metro('vuelta-el-angliru', b.cima) + 60, vatios: 220, mirar: (c) => { if (c) peor = Math.max(peor, Math.abs(c.diferencia)); } });
  // Uno salió parado del pie y el otro llegaba lanzado
  assert.ok(fantasma.resultado.diferencia !== null && peor < 25000, `${peor}`);
});

test('rodando libre también: de la Villa a Gijón, por el Pedroso', async () => {
  const almacen = almacenDePrueba();
  const red = new Red(JSON.parse(readFileSync(new URL('red/red.json', carpeta))));
  const salir = async () => {
    const libre = new Libre(red, { cargar: async (archivo) => via(archivo) });
    await libre.preparar(red.salida(SALIDAS.find(([sitio]) => sitio === 'La Villa')));
    libre.oferta.marcada = libre.oferta.opciones.findIndex((o) => o.nombre === 'Gijón');
    return libre;
  };
  const { ficha } = await rodar(almacen, { libre: await salir(), ruta: 'Rodar libre', desde: 0, hasta: 8500, vatios: 220 });
  assert.deepEqual(ficha.subidas.map((s) => s.puerto), ['El Pedroso']);
  const { fantasma, ficha: segunda } = await rodar(almacen, { libre: await salir(), ruta: 'Rodar libre', desde: 0, hasta: 8300, vatios: 200, mirar: (c) => assert.ok(!c || c.diferencia < 1500) });
  assert.equal(segunda.subidas.length, 1);
  assert.ok(fantasma.subidas[0].tiempo > ficha.subidas[0].tiempo + 30000);
});

test('una pausa a media subida no cuenta, y el fantasma espera', async () => {
  const almacen = almacenDePrueba();
  const { pie, cima } = puerto('gijon-la-villa', 'El Infanzón');
  const recorrido = new Recorrido(via('gijon-la-villa'));
  const datos = { ruta: 'gijon-la-villa', desde: recorrido.alPasar(pie), hasta: recorrido.alPasar(cima) + 100, vatios: 200 };
  await rodar(almacen, datos);
  const quietos = new Set();
  const { fantasma } = await rodar(almacen, { ...datos, pausa: { en: 900, segundos: 120 }, mirar: (c) => { if (c && !c.arriba && c.velocidad === 0) quietos.add(Math.round(c.delante * 10)); } });
  assert.equal(quietos.size, 1);
  // Al volver hay que coger velocidad otra vez
  assert.ok(Math.abs(fantasma.resultado.diferencia) < 12000, `${fantasma.resultado.diferencia}`);
});

test('una subida dejada a medias no se apunta', async () => {
  const almacen = almacenDePrueba();
  const { pie, cima } = puerto('gijon-la-villa', 'El Infanzón');
  const recorrido = new Recorrido(via('gijon-la-villa'));
  const [abajo, arriba] = [recorrido.alPasar(pie), recorrido.alPasar(cima)];
  const mitad = await rodar(almacen, { ruta: 'gijon-la-villa', desde: abajo, hasta: arriba - 500, vatios: 200 });
  assert.equal(mitad.ficha.subidas, undefined);
  const tarde = await rodar(almacen, { ruta: 'gijon-la-villa', desde: abajo + 400, hasta: arriba + 200, vatios: 200 });
  assert.equal(tarde.ficha.subidas, undefined);
});

test('cada uno corre contra lo suyo: su nombre, lo de verdad con lo de verdad, y la mejor o la última', () => {
  const puertoX = { puerto: 'X', lado: [0, 900], largo: 5000 };
  const ficha = (id, inicio, tiempo, mas = {}) => ({ id, inicio, estado: 'terminada', simulada: false, persona: 'Ana', subidas: [{ ...puertoX, pie: 0, cima: 5000, tiempo, cuentas: CUENTAS }], ...mas });
  const fichas = [
    ficha('buena', 1, 1000), ficha('ultima', 3, 1500), ficha('de otro', 4, 500, { persona: 'Luis' }), ficha('de mentira', 5, 400, { simulada: true }),
    ficha('a medias', 6, 300, { estado: 'abierta' }), { ...ficha('de antes', 7, 1), subidas: undefined },
  ];
  const elegir = (quien) => elegirSubida(fichas, puertoX, { persona: 'Ana', ...quien })?.ficha.id;
  assert.equal(elegir({}), 'buena');
  assert.equal(elegir({ cual: 'ultima' }), 'ultima');
  assert.equal(elegir({ persona: 'ána' }), 'buena');
  assert.equal(elegir({ persona: 'Luis' }), 'de otro');
  assert.equal(elegir({ simulada: true }), 'de mentira');
  assert.equal(elegir({ persona: null }), undefined);
});

test('las subidas van en la copia y en Drive, las de antes siguen valiendo y una estropeada no tumba la salida', () => {
  const trozos = [{ n: 0, tramo: 0, fuente: 'pedales', puntos: [[0, 200, 85, 140, 0, 5, 10], [1, 200, 85, 140, 5, 5, 11]] }];
  const ficha = { version: 1, id: 'a', inicio: 1e12, duracion: 2000, cortes: 0 };
  const subida = { puerto: 'X', lado: [3, -900], largo: 5000, pie: 0.5, cima: 5002.1, tiempo: 900000 };
  const nueva = { ...subida, cuentas: CUENTAS };
  assert.deepEqual(leerSalida({ ficha: { ...ficha, subidas: [nueva] }, trozos }).ficha.subidas, [nueva]);
  assert.deepEqual(leerSalida(JSON.parse(JSON.stringify({ ficha: { ...ficha, subidas: [subida] }, trozos }))).ficha.subidas, [subida]);
  assert.equal('subidas' in leerSalida({ ficha, trozos }).ficha, false);
  const mala = leerSalida({ ficha: { ...ficha, subidas: [{ ...subida, cima: -1 }, null, 'x', { ...subida, lado: [1] }] }, trozos });
  assert.equal('subidas' in mala.ficha, false);
});

test('dar la vuelta a medio puerto, o a dos pasos de la cima, no cuenta como subida, y bajando no se empieza otra', () => {
  const madera = puerto('gijon-la-pola', 'Alto de la Madera');
  const suya = via('gijon-la-pola');
  for (const falta of [1500, 3]) {
    const fantasma = new Fantasma({ almacen: almacenDePrueba() });
    fantasma.empezar({ persona: 'Ana', simulada: false, cual: 'no' });
    const sentido = madera.vuelve ? -1 : 1;
    const gira = madera.largo - falta;
    const dato = (metros, s, vuelve) => fantasma.actualizar(metros * 200, suya, { s, vuelve }, { enMarcha: true, metros, velocidad: 5, tiempo: metros * 200 });
    for (let m = 0; m < gira; m += 4) dato(1000 + m, madera.pie + m * sentido, madera.vuelve);
    assert.ok(fantasma.curso);
    fantasma.darLaVuelta(1000 + gira, suya, { s: madera.pie + gira * sentido, vuelve: madera.vuelve });
    assert.equal(fantasma.curso, null);
    // Abajo se pasa del pie, y 40 metros antes de llegar a él se gira otra vez hacia arriba: tampoco vale, que falta el pie
    for (let m = 0; m < gira - 40; m += 4) dato(1000 + gira + m, madera.pie + (gira - m) * sentido, !madera.vuelve);
    const abajo = 1000 + 2 * gira - 40;
    fantasma.darLaVuelta(abajo, suya, { s: madera.pie + 40 * sentido, vuelve: !madera.vuelve });
    for (let m = 40; m < madera.largo + 200; m += 4) dato(abajo + m - 40, madera.pie + m * sentido, madera.vuelve);
    assert.deepEqual(fantasma.subidas, []);
  }
});
