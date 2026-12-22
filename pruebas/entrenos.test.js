import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import {
  LIMITES, TIPOS, bloqueNuevo, cambiarUnidad, duracion, entrenoNuevo, formatoDuracion, leerEntreno, tramos,
} from '../js/entrenos/modelo.js';

const base = (bloques, unidad = 'ftp') => ({ version: 1, nombre: 'Prueba', carpeta: 'umbral', unidad, bloques });
const series = { tipo: 'series', repeticiones: 3, segundos: 240, valor: 100, descanso: { segundos: 120, valor: 50 } };

test('Las series se despliegan con descanso entre ellas y no después de la última', () => {
  const fila = tramos(base([{ tipo: 'calentamiento', segundos: 600, desde: 50, hasta: 75 }, series, { tipo: 'calma', segundos: 300, desde: 60, hasta: 40 }]));
  assert.deepEqual(fila.map((t) => t.tipo), ['calentamiento', 'series', 'descanso', 'series', 'descanso', 'series', 'calma']);
  assert.deepEqual(fila.map((t) => t.inicio), [0, 600, 840, 960, 1200, 1320, 1560]);
  assert.deepEqual(fila.map((t) => t.bloque), [0, 1, 1, 1, 1, 1, 2]);
  assert.deepEqual([fila[0].desde, fila[0].hasta, fila[3].serie, fila[3].series], [50, 75, 2, 3]);
});

test('Sin descanso entre series, van seguidas', () => {
  const b = { ...series, descanso: { segundos: 0, valor: 50 } };
  assert.deepEqual(tramos(base([b])).map((t) => t.tipo), ['series', 'series', 'series']);
  assert.equal(duracion(base([b])), 720);
});

test('De % a vatios y vuelta, con un FTP inventado de 200', () => {
  const enVatios = cambiarUnidad(base([series]), 'w', 200);
  assert.deepEqual([enVatios.unidad, enVatios.bloques[0].valor, enVatios.bloques[0].descanso.valor], ['w', 200, 100]);
  assert.deepEqual(cambiarUnidad(enVatios, 'ftp', 200), base([series]));
  assert.throws(() => cambiarUnidad(base([series]), 'w', undefined), /FTP/);
});

test('Una ficha de fuera se limpia', () => {
  const leida = leerEntreno({ ...base([{ ...series, trampa: 1 }]), nombre: '  Umbral  ', carpeta: 'constructor', otra: 'cosa' });
  assert.deepEqual(leida, { ...base([series]), nombre: 'Umbral', carpeta: 'otros' });
});

test('Una ficha mala no entra', () => {
  const malas = [
    null, 7, {}, { ...base([series]), version: 2 }, { ...base([series]), unidad: 'segundos' }, base([]), base([null]),
    base([{ ...series, tipo: 'cohete' }]), base([{ ...series, valor: 9000 }]), base([{ ...series, valor: '100' }]),
    base([{ ...series, repeticiones: 1e9 }]), base([{ ...series, segundos: 0 }]), base([{ ...series, descanso: undefined }]),
    base(Array(LIMITES.bloques + 1).fill(series)), { ...base([series]), nombre: ' ' },
  ];
  for (const mala of malas) assert.throws(() => leerEntreno(mala), Error, JSON.stringify(mala)?.slice(0, 80));
});

test('Lo que crea el editor siempre es válido', () => {
  leerEntreno({ ...entrenoNuevo(), nombre: 'x' });
  for (const tipo of Object.keys(TIPOS)) {
    leerEntreno(base([bloqueNuevo(tipo)]));
    for (const ftp of [LIMITES.fichaFtp.min, LIMITES.fichaFtp.max, undefined]) leerEntreno(base([bloqueNuevo(tipo, 'w', ftp)], 'w'));
  }
});

test('Los de serie valen, van en % de FTP y están todos en el índice', async () => {
  const carpeta = new URL('../entrenos/', import.meta.url);
  const indice = JSON.parse(await readFile(new URL('indice.json', carpeta)));
  assert.deepEqual((await readdir(carpeta)).filter((a) => a !== 'indice.json').sort(), [...indice].sort());
  for (const archivo of indice) {
    const dato = JSON.parse(await readFile(new URL(archivo, carpeta)));
    assert.deepEqual(leerEntreno(dato), dato);
    assert.equal(dato.unidad, 'ftp');
  }
});

test('Duraciones legibles', () => {
  assert.deepEqual([30, 600, 750, 3600, 5400].map(formatoDuracion), ['30 s', '10 min', '12 min 30 s', '1 h', '1 h 30 min']);
});
