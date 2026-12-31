// Pasa un FIT nuestro por el lector oficial de Garmin. Necesita el paquete @garmin/fitsdk.
// Uso: NODE_PATH=carpeta/node_modules node pruebas/fit-oficial.mjs [archivo.fit donde dejarlo]
import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { crearFit } from '../js/salidas/fit.js';

const { Decoder, Stream } = createRequire(import.meta.url)('@garmin/fitsdk');

// Una hora inventada, con una pausa de 5 minutos a la mitad y un minuto sin pulso
const INICIO = Date.UTC(2026, 0, 15, 17, 30);
const trozos = [];
const velocidad = (t) => 9 + 1.5 * Math.sin(t / 90);
let metros = 0;
for (let s = 0; s < 3600; s += 60) {
  const pausa = s >= 1800 ? 300 : 0;
  trozos.push({
    n: trozos.length,
    tramo: pausa ? 1 : 0,
    fuente: 'pedales',
    puntos: Array.from({ length: 60 }, (_, i) => {
      const t = s + i;
      if (t) metros += velocidad(t);
      return [t + pausa, Math.round(180 + 60 * Math.sin(t / 90)), Math.round(88 + 5 * Math.sin(t / 40)), s === 600 ? null : Math.round(140 + 15 * Math.sin(t / 200)), Math.round(metros * 100) / 100, Math.round(velocidad(t) * 100) / 100];
    }),
  });
}
const ficha = { version: 1, id: 'inventada', inicio: INICIO, estado: 'terminada', duracion: 3600000, cortes: 0, entreno: 'S1 · Las 12 campanadas, en Peñamellera', sensacion: { animo: 2, esfuerzo: 7 } };
const bytes = crearFit({ ficha, trozos }, 60);
if (process.argv[2]) await writeFile(process.argv[2], bytes);

const lector = new Decoder(Stream.fromByteArray([...bytes]));
assert.equal(lector.isFIT(), true);
assert.equal(lector.checkIntegrity(), true);
const { messages: m, errors } = lector.read();
assert.deepEqual(errors, []);
assert.equal(m.fileIdMesgs[0].type, 'activity');
assert.equal(m.fileIdMesgs[0].manufacturer, 'development');
assert.equal(m.fileIdMesgs[0].productName, 'RoadAsturias');
assert.deepEqual([m.workoutMesgs.length, m.workoutMesgs[0].wktName, m.workoutMesgs[0].sport], [1, ficha.entreno, 'cycling']);
assert.equal(m.recordMesgs.length, 3600);
assert.deepEqual(m.recordMesgs[0], { timestamp: new Date(INICIO), heartRate: 140, cadence: 88, distance: 0, speed: 9, enhancedSpeed: 9, power: 180 });
assert.equal(m.recordMesgs[620].heartRate, undefined);
assert.deepEqual(m.eventMesgs.map((e) => [e.event, e.eventType]), [['timer', 'start'], ['timer', 'stopAll'], ['timer', 'start'], ['timer', 'stopAll']]);
assert.ok(m.recordMesgs.every((r, i) => !i || r.distance > m.recordMesgs[i - 1].distance));
const vatios = m.recordMesgs.map((r) => r.power);
for (const [resumen, clave] of [[m.sessionMesgs[0], 'session'], [m.lapMesgs[0], 'lap']]) {
  assert.equal(resumen.event, clave);
  assert.equal(resumen.sport, 'cycling');
  assert.equal(resumen.subSport, 'virtualActivity');
  assert.equal(resumen.totalDistance, m.recordMesgs.at(-1).distance);
  assert.ok(Math.abs(resumen.avgSpeed - resumen.totalDistance / 3600) < 0.001);
  assert.equal(resumen.maxSpeed, 10.5);
  assert.equal(resumen.totalTimerTime, 3600);
  assert.equal(resumen.totalElapsedTime, 3900);
  assert.equal(+resumen.startTime, INICIO);
  assert.equal(resumen.maxPower, Math.max(...vatios));
  assert.equal(resumen.totalWork, vatios.reduce((a, b) => a + b));
  assert.equal(resumen.totalCalories, Math.round(resumen.totalWork / 1000));
  for (const dato of ['avgPower', 'avgCadence', 'maxCadence', 'avgHeartRate', 'maxHeartRate']) assert.ok(resumen[dato] > 0, dato);
}
assert.deepEqual([m.sessionMesgs[0].workoutFeel, m.sessionMesgs[0].workoutRpe], [75, 70]);
assert.equal(m.lapMesgs[0].lapTrigger, 'sessionEnd');
assert.equal(m.sessionMesgs[0].trigger, 'activityEnd');
assert.equal(m.activityMesgs[0].event, 'activity');
assert.equal(m.activityMesgs[0].numSessions, 1);
assert.equal(m.activityMesgs[0].localTimestamp - m.activityMesgs[0].timestamp / 1000 + 631065600, 3600);
console.log(`✓ El lector oficial de Garmin entiende el archivo: ${m.recordMesgs.length} puntos, ${bytes.length} bytes`);
console.log(JSON.stringify(m.sessionMesgs[0]));

// Y con mapa, como si se fuera por una carretera: del Molinón hacia el sur
const conMapa = trozos.map((t) => ({ ...t, puntos: t.puntos.map((p) => [...p, 50, 43.5372 - p[4] / 111000, -5.6386]) }));
const mapa = new Decoder(Stream.fromByteArray([...crearFit({ ficha, trozos: conMapa }, 60)]));
assert.equal(mapa.checkIntegrity(), true);
const { messages: suyos, errors: fallos } = mapa.read();
assert.deepEqual(fallos, []);
const ultimo = suyos.recordMesgs.at(-1);
const grados = (n) => (n * 180) / 2 ** 31;
assert.ok(Math.abs(grados(ultimo.positionLat) - conMapa.at(-1).puntos.at(-1)[7]) < 1e-6);
assert.ok(Math.abs(grados(ultimo.positionLong) + 5.6386) < 1e-6);
assert.equal(ultimo.altitude, 50);
assert.equal(suyos.sessionMesgs[0].subSport, 'virtualActivity');
console.log('También con mapa');
