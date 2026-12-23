import assert from 'node:assert/strict';
import { test } from 'node:test';

const guardado = new Map();
globalThis.localStorage = {
  getItem: (k) => guardado.get(k) ?? null,
  setItem: (k, v) => guardado.set(k, String(v)),
  removeItem: (k) => guardado.delete(k),
};
const { CUENTAS, cuentaDe, guardarCuenta, moverCuenta, quitarCuenta } = await import('../js/intervals/cuenta.js');
const { traducir } = await import('../js/intervals/traducir.js');
const { otraALaVez } = await import('../js/intervals/subir.js');
const { preparar } = await import('../js/intervals/calendario.js');
const { dia, limpiarClave } = await import('../js/intervals/api.js');
const { escribirEntreno } = await import('../js/intervals/escribir.js');
const { leerSalida } = await import('../js/salidas/modelo.js');
const { Erg, SUELTO, tramosEnVatios } = await import('../js/entrenos/erg.js');
const { duracion } = await import('../js/entrenos/modelo.js');

// Entrenos inventados, con la forma que tienen los de Intervals. FTP de mentira: 200 W
const w = (value) => ({ value });
const entre = (start, end) => ({ value: (start + end) / 2, start, end });
const evento = (steps, extra = {}) => ({ id: 7, type: 'Ride', name: 'Inventado', start_date_local: '2026-01-15T00:00:00', workout_doc: { ftp: 200, steps }, ...extra });
const CON_SERIES = [
  { duration: 600, ramp: true, _power: entre(90, 130) },
  { duration: 60, _power: entre(210, 220) },
  { duration: 300, _power: w(90) },
  { reps: 3, steps: [{ duration: 240, _power: entre(230, 240) }, { duration: 240, _power: w(90) }] },
  { reps: 2, steps: [{ duration: 10, freeride: true, text: 'A tope' }, { duration: 230, _power: w(92) }] },
  { duration: 300, _power: entre(110, 124) },
  { duration: 600, _power: w(90) },
];

test('La clave va aparte de lo que se lleva la copia, y cada uno tiene la suya', () => {
  assert.doesNotMatch(CUENTAS, /^roadasturias\./);
  guardarCuenta('Uno', { clave: 'clave-uno-inventada', atleta: 'i1', nombre: 'Uno Tal' });
  assert.equal(cuentaDe('uno').atleta, 'i1');
  assert.equal(cuentaDe('Dos'), undefined);
  assert.equal(cuentaDe(undefined), undefined);
  assert.throws(() => guardarCuenta('Dos', { clave: 'otra-clave-de-uno', atleta: 'i1', nombre: 'Uno Tal' }), /ya es la de Uno/);
  guardarCuenta('Dos', { clave: 'clave-dos-inventada', atleta: 'i2', nombre: 'Dos Tal' });
  moverCuenta('Uno', 'Primero');
  assert.equal(cuentaDe('Uno'), undefined);
  assert.equal(cuentaDe('Primero').clave, 'clave-uno-inventada');
  quitarCuenta('Primero');
  quitarCuenta('Dos');
  assert.deepEqual([...guardado], []);
  guardado.set(CUENTAS, '[{');
  assert.equal(cuentaDe('Uno'), undefined);
  guardado.clear();
});

test('Una clave con espacios de más vale; una frase, no', () => {
  assert.equal(limpiarClave('  1l0inventada9xyz \n'), '1l0inventada9xyz');
  assert.equal(limpiarClave('no es una clave'), null);
  assert.equal(limpiarClave(''), null);
});

test('Series, rangos, rampas y tramos libres salen como están en Intervals, sin perder un segundo', () => {
  const { fila, unidad, ftp, evento: e } = traducir(evento(CON_SERIES), 'i1');
  assert.equal(unidad, 'w');
  assert.equal(ftp, 200);
  assert.deepEqual(e, { id: 7, atleta: 'i1' });
  assert.equal(duracion({ fila }), 600 + 60 + 300 + 3 * 480 + 2 * 240 + 300 + 600);
  fila.forEach((t, i) => assert.equal(t.inicio, i ? fila[i - 1].inicio + fila[i - 1].segundos : 0));
  assert.deepEqual([fila[0].tipo, fila[0].desde, fila[0].hasta], ['calentamiento', 90, 130]);
  assert.deepEqual([fila[1].tipo, fila[1].desde, fila[1].hasta], ['constante', 215, 215]); // el medio del rango
  assert.equal(fila[2].tipo, 'descanso');
  const tres = fila.filter((t) => t.series === 3);
  assert.deepEqual(tres.map((t) => [t.serie, t.desde]), [[1, 235], [2, 235], [3, 235]]);
  const libres = fila.filter((t) => t.libre);
  assert.deepEqual(libres.map((t) => [t.tipo, t.segundos, t.serie, t.texto]), [['series', 10, 1, 'A tope'], ['series', 10, 2, 'A tope']]);
  assert.equal(fila.filter((t) => t.tipo === 'descanso').length, 1 + 3 + 2); // también el de después de la última serie
  assert.equal(fila.at(-1).tipo, 'calma');
  assert.deepEqual(tramosEnVatios({ unidad: 'w', fila }, undefined), fila);
});

test('Sin los vatios calculados, se sacan del % y del FTP de Intervals', () => {
  const { fila } = traducir(evento([
    { duration: 60, power: { value: 60, units: '%ftp' } }, { duration: 60, power: { start: 90, end: 100, units: '%ftp' } }, { duration: 60, power: { value: 150, units: 'w' } },
  ]), 'i1');
  assert.deepEqual(fila.map((t) => t.desde), [120, 190, 150]);
});

test('Lo que no se puede hacer aquí se dice, no se inventa', () => {
  const pega = (pasos) => { try { return traducir(evento(pasos), 'i1') && 'vale'; } catch (error) { return error.message; } };
  assert.match(pega([]), /solo el título/);
  assert.match(pega([{ distance: 1000, _power: w(200) }]), /por distancia/);
  assert.match(pega([{ duration: 600, _hr: { start: 120, end: 130 } }]), /no va por vatios/);
  assert.match(pega([{ duration: 600, power: { value: 3, units: 'power_zone' } }]), /unidad que no conozco/);
  assert.equal(pega([{ duration: 600, _hr: { start: 120, end: 130 } }, { duration: 600, _power: w(200) }]), 'vale');
});

test('Del calendario sale solo la bici, por días, y lo malo no tapa lo bueno', () => {
  const lista = preparar([
    evento(CON_SERIES, { id: 2, name: 'Mañana', start_date_local: '2026-01-16T00:00:00' }),
    evento([], { id: 1, name: 'Vacío', type: 'VirtualRide' }),
    evento(CON_SERIES, { id: 3, name: 'Correr', type: 'Run' }),
    evento(CON_SERIES, { id: 4, name: 'Hecho', paired_activity_id: 'i99' }),
  ], 'i1');
  assert.deepEqual(lista.map((e) => [e.nombre, e.hecho, Boolean(e.entreno)]), [['Vacío', false, false], ['Hecho', true, true], ['Mañana', false, true]]);
  assert.equal(dia(new Date(2026, 0, 5, 23, 59).getTime()), '2026-01-05');
});

test('Las notas no repiten los pasos', () => {
  const { notas } = traducir(evento(CON_SERIES, { description: '- 10m ramp 45-65%\n\n3x\n- 4m 115%\n\nOBJETIVO: sudar.\nCorte: a los 20 min.' }), 'i1');
  assert.equal(notas, 'OBJETIVO: sudar.\nCorte: a los 20 min.');
});

test('Reconoce otra actividad del mismo rato, y no la de antes', () => {
  const inicio = Date.UTC(2026, 0, 15, 17, 0);
  const mia = { inicio, duracion: 3600000 };
  const a = (minuto, minutos) => ({ start_date: new Date(inicio + minuto * 60000).toISOString(), elapsed_time: minutos * 60 });
  assert.ok(otraALaVez([a(-2, 65)], mia));
  assert.ok(otraALaVez([a(3, 50)], mia));
  assert.equal(otraALaVez([a(-60, 60), a(55, 60), {}], mia), undefined);
});

test('En un tramo libre no pide vatios, y al salir vuelve a subir desde suelto', () => {
  const erg = new Erg(traducir(evento([
    { duration: 30, _power: w(180) }, { duration: 10, freeride: true }, { duration: 60, _power: w(150) },
  ]), 'i1').fila, 400);
  const pedidos = [];
  for (let t = 0; t <= 80000; t += 250) {
    // En el esprint se arranca atrancado: ahí no tiene que aliviar
    const cadencia = erg.tramo.libre ? 40 : 90;
    pedidos.push({ vatios: erg.paso(t, { enMarcha: true, vatios: 200, cadencia, corregir: false }), libre: erg.libre, s: erg.milisegundos / 1000 });
  }
  const libres = pedidos.filter((p) => p.libre);
  assert.ok(libres.length >= 38 && libres.length <= 42, `${libres.length} pasos libres`);
  assert.ok(libres.every((p) => p.vatios === SUELTO && p.s >= 30 && p.s < 40));
  const despues = pedidos.filter((p) => p.s >= 40);
  assert.ok(despues[0].vatios <= 60);
  for (let i = 1; i < despues.length; i += 1) assert.ok(despues[i].vatios - despues[i - 1].vatios <= 13);
  assert.equal(despues.at(-1).vatios, 150);
});

test('Si se deja de pedalear en un tramo libre, espera igual que siempre', () => {
  const erg = new Erg(traducir(evento([{ duration: 300, freeride: true }, { duration: 60, _power: w(150) }]), 'i1').fila, 400);
  for (let t = 0; t <= 5000; t += 250) erg.paso(t, { enMarcha: true, vatios: 200, cadencia: 90 });
  assert.equal(erg.libre, true);
  for (let t = 5250; t <= 9000; t += 250) erg.paso(t, { enMarcha: true, vatios: 0, cadencia: 0 });
  assert.equal(erg.estado, 'esperando');
  assert.equal(erg.libre, false);
});

test('Un entreno nuestro se escribe como los de Intervals, sin descanso tras la última serie', () => {
  const bloques = [
    { tipo: 'calentamiento', segundos: 600, desde: 50, hasta: 75 },
    { tipo: 'series', repeticiones: 4, segundos: 90, valor: 110, descanso: { segundos: 45, valor: 50 } },
    { tipo: 'series', repeticiones: 2, segundos: 60, valor: 120, descanso: { segundos: 60, valor: 40 } },
    { tipo: 'series', repeticiones: 3, segundos: 30, valor: 90, descanso: { segundos: 0, valor: 50 } },
    { tipo: 'series', repeticiones: 1, segundos: 30, valor: 90, descanso: { segundos: 60, valor: 50 } },
    { tipo: 'constante', segundos: 5400, valor: 70 },
    { tipo: 'calma', segundos: 300, desde: 50, hasta: 50 },
  ];
  assert.equal(escribirEntreno({ unidad: 'ftp', bloques }), `- Calentamiento 10m ramp 50-75%

3x
- Serie 1m30s 110%
- Descanso 45s 50%

- Última serie 1m30s 110%

- Serie 1m 120%
- Descanso 1m 40%

- Última serie 1m 120%

3x
- Serie 30s 90%

- Serie 30s 90%

- Rodaje 90m 70%

- Vuelta a la calma 5m 50%`);
  assert.equal(escribirEntreno({ unidad: 'w', bloques: bloques.slice(0, 1) }), '- Calentamiento 10m ramp 50-75w');
});

test('Lo escrito dura lo mismo que el entreno', () => {
  const bloques = [
    { tipo: 'series', repeticiones: 5, segundos: 95, valor: 110, descanso: { segundos: 20, valor: 50 } },
    { tipo: 'constante', segundos: 59, valor: 70 },
  ];
  let veces = 1;
  let total = 0;
  for (const linea of escribirEntreno({ unidad: 'w', bloques }).split('\n')) {
    if (!linea) veces = 1;
    const [, m = 0, s = 0] = linea.match(/ (?:(\d+)m)?(?:(\d+)s)? \S+$/) ?? [];
    if (/^\d+x$/.test(linea)) veces = parseInt(linea, 10);
    else total += veces * (m * 60 + Number(s));
  }
  assert.equal(total, duracion({ bloques }));
});

test('Las sensaciones entran en la copia, y las que no valen se quitan sin tirar la salida', () => {
  const con = (sensacion) => leerSalida({ ficha: { version: 1, id: 'a', inicio: 1, sensacion }, trozos: [{ tramo: 0, fuente: 'rodillo', puntos: [[0, 100, 90, null]] }] }).ficha.sensacion;
  assert.deepEqual(con({ animo: 1, esfuerzo: 10 }), { animo: 1, esfuerzo: 10 });
  assert.deepEqual(con({ esfuerzo: 3, animo: 9 }), { esfuerzo: 3 });
  assert.equal(con({ animo: 'bien' }), undefined);
  assert.equal(con(undefined), undefined);
});
