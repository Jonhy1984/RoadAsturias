import assert from 'node:assert/strict';
import { test } from 'node:test';
import { nombreFit } from '../js/salidas/descargar.js';
import { crearFit } from '../js/salidas/fit.js';
import { escribirCopia, leerCopia } from '../js/salidas/copia.js';
import { Grabadora } from '../js/salidas/grabadora.js';
import { enColumnas, vatiosParaColor } from '../js/salidas/grafica.js';
import { calorias, enFila, leerSalida, limpiarNombre, resumir } from '../js/salidas/modelo.js';
import { Sesion } from '../js/sesion.js';

// Un almacén en memoria, que se puede estropear a propósito
function montar() {
  const disco = { fichas: new Map(), trozos: new Map(), roto: false, veces: 0 };
  const guardadas = [];
  const fallos = [];
  const cerrojos = [];
  const almacen = {
    cerrojo: (id) => id,
    async guardar(ficha, trozos) {
      disco.veces += 1;
      if (disco.roto) throw new Error('disco lleno');
      disco.fichas.set(ficha.id, ficha);
      for (const t of trozos) disco.trozos.set(t.n, t);
    },
  };
  const grabadora = new Grabadora({
    almacen,
    reintento: 1,
    reloj: () => 1_800_000_000_400,
    cerrar: async (nombre) => { cerrojos.push(nombre); return () => cerrojos.pop(); },
    alGuardar: (ficha) => guardadas.push(ficha),
    alFallar: (error) => fallos.push(error.message),
  });
  const sesion = new Sesion();
  const medidas = { vatios: 200.4, cadencia: 90, pulso: 140, fuente: 'pedales', simulada: false, ftp: 250, metros: 12.3456, velocidad: 8.005 };
  const rodar = async (desde, hasta, cambios = {}) => {
    for (let t = desde; t < hasta; t += 100) {
      sesion.avanzar(t);
      grabadora.seguir(t, sesion, { ...medidas, ...cambios });
      if (t % 1000 === 0) await new Promise(setImmediate);
    }
  };
  const salida = () => ({ ficha: [...disco.fichas.values()][0], trozos: [...disco.trozos.values()].sort((a, b) => a.n - b.n) });
  return { disco, guardadas, fallos, cerrojos, sesion, grabadora, medidas, rodar, salida };
}
const respiro = (ms = 20) => new Promise((listo) => { setTimeout(listo, ms); });

test('Guarda un punto por segundo, y lo que hay en el disco va como mucho 5 s por detrás', async () => {
  const m = montar();
  m.sesion.empezar(0);
  await m.rodar(0, 90000);
  const { ficha, trozos } = m.salida();
  assert.equal(ficha.estado, 'abierta');
  assert.deepEqual(m.cerrojos, [ficha.id]);
  assert.ok(enFila(trozos).length >= 85);
  m.sesion.parar(90000);
  m.grabadora.seguir(90000, m.sesion, m.medidas);
  await respiro();
  const fin = m.salida();
  const fila = enFila(fin.trozos);
  assert.equal(fin.ficha.estado, 'terminada');
  assert.equal(fin.ficha.duracion, 90000);
  assert.deepEqual(fila.map((p) => p.crono), Array.from({ length: fila.length }, (_, i) => i));
  assert.ok(fila.length >= 90 && fila.length <= 91);
  assert.equal(fin.ficha.resumen.vatios, 200);
  assert.deepEqual(m.guardadas, [fin.ficha]);
  assert.deepEqual(m.cerrojos, []);
});

test('En pausa no apunta, y al seguir empieza otro tramo con quien mande entonces', async () => {
  const m = montar();
  m.sesion.empezar(0);
  await m.rodar(0, 10000);
  m.sesion.corte(10000);
  await m.rodar(10000, 40000);
  m.sesion.seguir(40000);
  await m.rodar(40000, 50000, { fuente: 'rodillo', pulso: undefined });
  m.sesion.parar(50000);
  m.grabadora.seguir(50000, m.sesion, m.medidas);
  await respiro();
  const { ficha, trozos } = m.salida();
  assert.equal(ficha.cortes, 1);
  assert.equal(ficha.duracion, 20000);
  assert.deepEqual(trozos.map((t) => [t.tramo, t.fuente]), [[0, 'pedales'], [1, 'rodillo']]);
  assert.equal(trozos[1].puntos[0][0], 40);
  assert.equal(trozos[1].puntos[0][3], null);
  assert.deepEqual(ficha.resumen.fuentes, ['pedales', 'rodillo']);
});

test('Si el disco falla avisa una vez, no pierde nada y lo guarda al volver', async () => {
  const m = montar();
  m.sesion.empezar(0);
  await m.rodar(0, 20000);
  m.disco.roto = true;
  await m.rodar(20000, 150000);
  assert.deepEqual(m.fallos, ['disco lleno']);
  m.sesion.parar(150000);
  m.grabadora.seguir(150000, m.sesion, m.medidas);
  await respiro();
  assert.equal(m.guardadas.length, 0);
  assert.equal(m.cerrojos.length, 1);
  m.disco.roto = false;
  await respiro();
  assert.equal(m.guardadas.length, 1);
  assert.ok(enFila(m.salida().trozos).length >= 150);
});

test('Las cuentas dejan fuera lo que no llegó, y la cadencia media no cuenta los ceros', () => {
  const r = resumir([{ n: 0, tramo: 0, fuente: 'pedales', puntos: [[0, 100, 80, null], [1, 300, 0, null], [2, null, 100, null]] }]);
  assert.equal(r.vatios, 200);
  assert.equal(r.maxVatios, 300);
  assert.equal(r.julios, 400);
  assert.equal(r.cadencia, 90);
  assert.equal(r.pulso, null);
  assert.equal(limpiarNombre('  Una   prueba '), 'Una prueba');
  assert.equal(limpiarNombre('  '), null);
});

// ---------- FIT ----------

const trozos = [
  { n: 0, tramo: 0, fuente: 'pedales', puntos: [[0, 200, 90, 120], [1, 210, 91, 121], [2, null, null, null]] },
  { n: 1, tramo: 1, fuente: 'pedales', puntos: [[10, -5, 0, 300], [11, 220, 92, 122]] },
];
const ficha = { version: 1, id: 'prueba', inicio: 1_800_000_000_000, estado: 'terminada', duracion: 4600, cortes: 1 };

// Lo mismo, con metros y velocidad, como se guarda desde la 0.15
const conMetros = [
  { ...trozos[0], puntos: [[0, 200, 90, 120, 0, 0], [1, 210, 91, 121, 4.25, 5.5], [2, null, null, null, 10, 6]] },
  { ...trozos[1], puntos: [[10, 100, 0, 130, 10, 0], [11, 220, 92, 122, 13.11, 4.5]] },
];

// Un lector mínimo: comprueba el esqueleto y devuelve los mensajes como { numero, campos }
function leerFit(bytes) {
  const v = new DataView(bytes.buffer);
  assert.equal(String.fromCharCode(...bytes.subarray(8, 12)), '.FIT');
  assert.equal(v.getUint32(4, true), bytes.length - 16);
  const definidos = {};
  const mensajes = [];
  let i = 14;
  while (i < bytes.length - 2) {
    const cabecera = bytes[i++];
    if (cabecera & 0x40) {
      const campos = Array.from({ length: bytes[i + 4] }, (_, n) => bytes.subarray(i + 5 + n * 3, i + 8 + n * 3));
      definidos[cabecera & 15] = { numero: v.getUint16(i + 2, true), campos };
      i += 5 + campos.length * 3;
    } else {
      const { numero, campos } = definidos[cabecera];
      const leidos = {};
      for (const [campo, largo] of campos) {
        leidos[campo] = largo === 1 ? v.getUint8(i) : largo === 2 ? v.getUint16(i, true) : largo === 4 ? v.getUint32(i, true) : 'texto';
        i += largo;
      }
      mensajes.push({ numero, campos: leidos });
    }
  }
  return mensajes;
}

test('El FIT lleva los puntos, las pausas y los totales', () => {
  const mensajes = leerFit(crearFit({ ficha, trozos }, 60));
  const inicio = 1_800_000_000 - 631065600;
  assert.deepEqual(mensajes.map((m) => m.numero), [0, 23, 21, 20, 20, 20, 21, 21, 20, 20, 21, 19, 18, 34]);
  assert.equal(mensajes[0].campos[0], 4);
  const puntos = mensajes.filter((m) => m.numero === 20).map((m) => m.campos);
  assert.deepEqual(puntos[0], { 253: inicio, 3: 120, 4: 90, 5: 0xffffffff, 6: 0xffff, 7: 200 }); // de antes de la 0.15: sin metros
  assert.deepEqual(puntos[2], { 253: inicio + 2, 3: 255, 4: 255, 5: 0xffffffff, 6: 0xffff, 7: 65535 }); // sin dato
  assert.deepEqual(puntos[3], { 253: inicio + 10, 3: 254, 4: 0, 5: 0xffffffff, 6: 0xffff, 7: 0 }); // fuera de rango: al tope
  assert.deepEqual(mensajes.filter((m) => m.numero === 21).map((m) => [m.campos[253] - inicio, m.campos[1]]), [[0, 0], [3, 4], [10, 0], [12, 4]]);
  const sesion = mensajes.find((m) => m.numero === 18).campos;
  assert.equal(sesion[7], 12000);
  assert.equal(sesion[8], 4600);
  assert.equal(sesion[5], 2);
  assert.equal(sesion[6], 6);
  assert.equal(mensajes.at(-1).campos[5], inicio + 12 + 3600);
});

test('Con metros, el FIT lleva distancia y velocidad, y pasa a ser una salida virtual', () => {
  const mensajes = leerFit(crearFit({ ficha, trozos: conMetros }, 60));
  const puntos = mensajes.filter((m) => m.numero === 20).map((m) => [m.campos[5], m.campos[6]]);
  assert.deepEqual(puntos, [[0, 0], [425, 5500], [1000, 6000], [1000, 0], [1311, 4500]]);
  const sesion = mensajes.find((m) => m.numero === 18).campos;
  const vuelta = mensajes.find((m) => m.numero === 19).campos;
  assert.deepEqual([sesion[6], sesion[9], sesion[14], sesion[15]], [58, 1311, 2850, 6000]); // 13,11 m en 4,6 s
  assert.deepEqual([vuelta[39], vuelta[9], vuelta[13], vuelta[14]], [58, 1311, 2850, 6000]);
});

test('Rodando por una carretera, el FIT lleva por dónde se fue, y sin ella no', () => {
  const conMapa = [
    { ...conMetros[0], puntos: conMetros[0].puntos.map((p, i) => [...p, 12, 43.5372 + i / 1e5, -5.6386]) },
    { ...conMetros[1], puntos: conMetros[1].puntos.map((p) => [...p, 12]) },
  ];
  const puntos = leerFit(crearFit({ ficha, trozos: conMapa }, 60)).filter((m) => m.numero === 20).map((m) => m.campos);
  const grados = (n) => ((n | 0) * 180) / 2 ** 31;
  assert.ok(Math.abs(grados(puntos[1][0]) - 43.53721) < 1e-6);
  assert.ok(Math.abs(grados(puntos[1][1]) + 5.6386) < 1e-6);
  assert.deepEqual([puntos[4][0], puntos[4][1]], [0x7fffffff, 0x7fffffff]); // sin dato
  assert.ok(leerFit(crearFit({ ficha, trozos: conMetros }, 60)).filter((m) => m.numero === 20).every((m) => !(0 in m.campos)));
});

test('El FIT lleva las kilocalorías y cómo ha ido, en la escala de Garmin', () => {
  const totales = (mas) => leerFit(crearFit({ ficha: { ...ficha, ...mas }, trozos: [{ ...trozos[0], puntos: Array.from({ length: 60 }, (_, i) => [i, 200, 90, 120]) }] }, 60));
  const de = (numero, mas) => totales(mas).find((m) => m.numero === numero).campos;
  assert.deepEqual([de(18)[11], de(19)[11], calorias(null)], [12, 12, null]); // 200 W un minuto: 12 kJ
  const sensacion = (s) => { const c = de(18, { sensacion: s }); return [c[192], c[193]]; };
  assert.deepEqual(sensacion({ animo: 1, esfuerzo: 10 }), [100, 100]);
  assert.deepEqual(sensacion({ animo: 4, esfuerzo: 3 }), [25, 30]);
  assert.deepEqual(sensacion({ animo: 5 }), [0, 255]); // fundido es un cero, no «sin dato»
  assert.deepEqual(sensacion(undefined), [255, 255]);
});

// ---------- Copia ----------

const entreno = { version: 1, nombre: 'Uno', carpeta: 'otros', unidad: 'ftp', bloques: [{ tipo: 'constante', segundos: 600, valor: 70 }], id: 'e1' };

test('Con entreno, el archivo y lo de dentro llevan su nombre', () => {
  const inicio = +new Date(2026, 0, 15, 18, 30);
  const nombre = (entreno, simulada) => nombreFit({ entreno, inicio, simulada });
  assert.equal(nombre('S1 · Las 12 campanadas: 45min'), 'S1 - Las 12 campanadas- 45min_2026-01-15_18-30.fit');
  assert.equal(nombre('Umbral 2x10\'', true), 'Umbral 2x10\'_2026-01-15_18-30_simulador.fit');
  for (const sin of [undefined, null, '', '···', '..']) assert.equal(nombre(sin), 'RoadAsturias_2026-01-15_18-30.fit');
  const dentro = (entreno) => new TextDecoder().decode(crearFit({ ficha: { ...ficha, entreno }, trozos }, 60));
  assert.ok(dentro('S1 · Añadir ritmo').includes('S1 · Añadir ritmo\0'));
  assert.ok(dentro('ñ'.repeat(100)).includes(`${'ñ'.repeat(39)}\0`));
  assert.equal(leerFit(crearFit({ ficha, trozos }, 60)).some((m) => m.numero === 26), false);
});

test('La copia va y vuelve igual', () => {
  const completa = { ficha: { ...ficha, persona: 'Alguien', simulada: false, ftp: 250, interrumpida: true, resumen: resumir(trozos) }, trozos };
  const ajustes = { 'roadasturias.ftp': '250', 'roadasturias.entrenos': JSON.stringify([entreno]), otracosa: 'x' };
  const texto = escribirCopia({ fecha: '2026-12-22', ajustes, salidas: [completa, { ...completa, ficha: { ...completa.ficha, id: 'otra' } }] }).join('');
  const leida = leerCopia(texto);
  assert.deepEqual(leida.salidas[0], completa);
  assert.equal(leida.salidas.length, 2);
  assert.deepEqual(leida.ajustes, [['roadasturias.ftp', '250']]);
  assert.deepEqual(leida.entrenos, [entreno]);
});

test('En la copia caben juntas salidas con metros y sin ellos', () => {
  const nueva = leerSalida({ ficha, trozos: conMetros });
  assert.deepEqual(nueva.trozos, conMetros);
  assert.equal(nueva.ficha.resumen.metros, 13.11);
  assert.equal(nueva.ficha.resumen.maxVelocidad, 6);
  const vieja = leerSalida({ ficha, trozos });
  assert.deepEqual(vieja.trozos, trozos);
  assert.equal(vieja.ficha.resumen.metros, null);
  const marchaAtras = [conMetros[0], { ...conMetros[1], puntos: [[10, 1, 1, 1, 9, 0]] }];
  assert.throws(() => leerSalida({ ficha, trozos: marchaAtras }), /desordenados/);
  assert.throws(() => leerSalida({ ficha, trozos: [{ ...trozos[0], puntos: [[0, 1, 1, 1, 'x', 0]] }] }), /estropeados/);
});

test('Una copia rota o ajena se rechaza entera', () => {
  const texto = escribirCopia({ fecha: '', ajustes: {}, salidas: [{ ficha, trozos }] }).join('');
  assert.throws(() => leerCopia(texto.slice(0, -20)), /cortada/);
  assert.throws(() => leerCopia('{}'), /No es una copia/);
  assert.throws(() => leerCopia(texto.replace('"version":1', '"version":2')), /otra versión/);
  assert.throws(() => leerSalida({ ficha, trozos: [] }), /No tiene datos/);
  assert.throws(() => leerSalida({ ficha, trozos: [trozos[1], trozos[0]] }), /desordenados/);
  assert.throws(() => leerSalida({ ficha, trozos: [{ ...trozos[0], puntos: [[0, 'x', 1, 1]] }] }), /estropeados/);
});

test('La gráfica junta puntos sin inventar donde no hubo dato', () => {
  const columnas = enColumnas(enFila(trozos), 5);
  assert.deepEqual(columnas.map((c) => c.pulso), [120, 121, null, 300, 122]);
  assert.equal(enColumnas(enFila(trozos), 2).length, 2);
});

test('Los colores no bailan con los vatios sueltos y cambian donde cambia el ritmo', () => {
  const valores = Array.from({ length: 200 }, (_, i) => (i < 100 ? 140 : 250) + (i % 5 === 0 ? 60 : 0));
  valores[50] = null;
  const colores = vatiosParaColor(valores, 1);
  assert.equal(colores[50], null);
  assert.deepEqual([...new Set(colores.slice(0, 95).filter((v) => v !== null))], [140]);
  assert.deepEqual([...new Set(colores.slice(105))], [250]);
});
