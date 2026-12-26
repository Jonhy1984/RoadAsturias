import test from 'node:test';
import assert from 'node:assert/strict';
import { entender } from '../js/cambio/ajuste.js';
import { Caja } from '../js/cambio/caja.js';
import { ZWIFT, cuestaParaMarcha, leerDientes, marchasDe } from '../js/cambio/marchas.js';
import { LIMITE } from '../js/cuestas/dureza.js';
import { Seguir } from '../js/cuestas/seguir.js';
import { avanzar, BICI, EN_CARRETERA, resistencia } from '../js/fisica/velocidad.js';

const COG = { tipo: 'zwift', plato: 50, pinon: 14 };
const fisico = 50 / 14;
const base = { pendiente: 6, desarrollo: 2, fisico, cadencia: 85, peso: 75 };

/** Un rodillo de mentira: lo que pesa el pedal, en newtons de su rueda, con esa cuesta puesta. */
const enElPedal = (cuesta, cadencia, peso) => resistencia((cadencia / 60) * 2.1 * fisico, peso, cuesta) * fisico;

/** Rueda cuatro veces por segundo. en(s) dice qué pasa. Devuelve lo que le llega al rodillo. */
function rodar(segundos, en, caja) {
  const seguir = new Seguir();
  const llega = [];
  for (let i = 0; i <= segundos * 4; i += 1) {
    const s = i / 4;
    const ahora = s * 1000;
    const rodillo = { mandando: true, pedirPendiente: (cuesta) => llega.push({ s, cuesta }) };
    seguir.paso(ahora, { rodillo, enMarcha: true, pendiente: 0, vatios: 180, cadencia: 85, peso: 75, ...(caja && { caja }), ...en(s, ahora) });
  }
  return llega;
}
const alFinal = (llega) => llega.at(-1).cuesta;

test('Con la marcha igual a la que lleva la cadena, el rodillo recibe la cuesta de la carretera', () => {
  for (const pendiente of [-8, 0, 3, 12]) assert.ok(Math.abs(cuestaParaMarcha({ ...base, pendiente, desarrollo: fisico }) - pendiente) < 0.05);
});

test('Cada marcha pesa en el pedal lo que pesaría en una bici de verdad', () => {
  for (const pendiente of [0, 4, 9]) {
    for (const desarrollo of ZWIFT.filter((d) => d < 4)) {
      const pesa = enElPedal(cuestaParaMarcha({ ...base, pendiente, desarrollo }), 85, 75);
      const real = resistencia((85 / 60) * 2.1 * desarrollo, 75, pendiente) * desarrollo;
      assert.ok(Math.abs(pesa - real) < 0.02 * real + 0.6, `${desarrollo} al ${pendiente} %: ${pesa} y ${real}`);
    }
  }
});

test('Más marcha, más dura: siempre y en cualquier cuesta que no sea bajar', () => {
  for (const pendiente of [0, 5, 10]) {
    const cuestas = ZWIFT.map((desarrollo) => cuestaParaMarcha({ ...base, pendiente, desarrollo }));
    for (let i = 1; i < cuestas.length; i += 1) assert.ok(cuestas[i] > cuestas[i - 1]);
  }
});

test('Las marchas son las 24 de Zwift o las de la bici, en orden y sin repetidas', () => {
  assert.equal(marchasDe({ tipo: 'zwift' }).length, 24);
  const mias = marchasDe({ tipo: 'propio', platos: [36, 52], pinones: [11, 12, 13, 14, 15, 17, 19, 21, 24, 27, 30, 34] });
  assert.equal(mias[0].nombre, '36×34');
  assert.equal(mias.at(-1).nombre, '52×11');
  for (let i = 1; i < mias.length; i += 1) assert.ok(mias[i].desarrollo / mias[i - 1].desarrollo >= 1.03);
  assert.deepEqual(marchasDe({ tipo: 'propio', platos: [40], pinones: [20] }).map((m) => m.nombre), ['40×20']);
});

test('Los dientes se leen con comas o espacios, y lo que no vale se explica', () => {
  assert.deepEqual(leerDientes('52, 36', 'platos'), [36, 52]);
  assert.deepEqual(leerDientes('11 12;13/14', 'pinones'), [11, 12, 13, 14]);
  assert.throws(() => leerDientes('11-34', 'pinones'), /uno a uno/);
  assert.throws(() => leerDientes('52, hola', 'platos'), /números de dientes/);
  assert.throws(() => leerDientes(' ', 'platos'), /Faltan/);
  assert.throws(() => leerDientes('5', 'platos'), /entre 20 y 70/);
});

test('Lo guardado que no se entienda se queda en cambio normal y dureza entera', () => {
  for (const dato of [undefined, null, 'x', {}, { virtual: true }, { virtual: true, plato: 'a' }]) {
    const { virtual, dureza } = entender(dato);
    assert.deepEqual({ virtual, dureza }, { virtual: false, dureza: 100 });
  }
  assert.equal(entender({ virtual: true, plato: 50 }).pinon, 14);
  assert.equal(entender({ tipo: 'propio', plato: 50 }).tipo, 'zwift');
  assert.equal(entender({ dureza: 0 }).dureza, 0);
  assert.equal(entender({ dureza: 140 }).dureza, 100);
});

test('En los extremos no hay más marchas', () => {
  const caja = new Caja(COG);
  assert.equal(caja.marcha.desarrollo, 2.4);
  assert.equal(caja.mover(100, 0), true);
  assert.equal(caja.cual, 23);
  assert.equal(caja.mover(1, 0), false);
  caja.mover(-100, 0);
  assert.equal(caja.cual, 0);
});

test('Endurecer se nota en menos de un segundo, y nunca a más de 5 puntos por segundo', () => {
  const caja = new Caja(COG);
  const llega = rodar(40, (s, ahora) => {
    if (s === 20) caja.mover(1, ahora);
    if (s === 30) caja.mover(8, ahora);
    return { pendiente: 8 };
  }, caja);
  const en = (s) => llega.findLast((l) => l.s <= s).cuesta;
  assert.ok(en(21) - en(19.75) > 0.4, `${en(19.75)} y ${en(21)}`);
  for (const { s, cuesta } of llega.filter((l) => l.s >= 2)) assert.ok(cuesta - en(s - 1) <= 5.2, `de ${en(s - 1)} a ${cuesta} en el segundo ${s}`);
  assert.ok(en(33) > en(29) + 4);
});

test('Ablandar va de una vez: la primera orden ya lleva la marcha nueva, y no espera turno', () => {
  for (const pasos of [-1, -3, -8]) {
    const caja = new Caja(COG);
    caja.mover(6, 0);
    const llega = rodar(40, (s, ahora) => {
      if (s === 30.25) caja.mover(pasos, ahora);
      return { pendiente: s < 30 ? 6 : 6.3 }; // una orden justo antes, para que haya que saltarse la espera
    }, caja);
    const [primera] = llega.filter((l) => l.s >= 30.25);
    assert.equal(primera.s, 30.25);
    assert.ok(Math.abs(primera.cuesta - alFinal(llega)) <= 0.11, `${pasos}: ${primera.cuesta} y acaba en ${alFinal(llega)}`);
  }
});

test('Sin cambiar de marcha, la cuesta de la carretera sigue entrando y saliendo como siempre', () => {
  const llega = rodar(60, (s) => ({ pendiente: s < 30 ? 9 : 0 }), new Caja(COG)).filter((l) => l.s > 2);
  for (const { s, cuesta } of llega) {
    const antes = llega.findLast((l) => l.s <= s - 1)?.cuesta;
    if (antes !== undefined) assert.ok(cuesta - antes <= 1.6 && antes - cuesta <= 3.1, `de ${antes} a ${cuesta} en el segundo ${s}`);
  }
});

test('Arrancando no hay prisas aunque se cambie: entra a 1 punto por segundo', () => {
  const caja = new Caja(COG);
  const llega = rodar(10, (s, ahora) => { caja.mover(1, ahora); return { pendiente: 12 }; }, caja);
  for (let i = 4; i < llega.length; i += 1) assert.ok((llega[i].cuesta - llega[i - 4].cuesta) / (llega[i].s - llega[i - 4].s) <= 1.11);
});

test('Con cambio virtual siguen los seguros: tope, pausa y dejar de pedalear', () => {
  const caja = new Caja(COG);
  caja.mover(23, 0);
  assert.equal(alFinal(rodar(40, () => ({ pendiente: 15 }), caja)), LIMITE.max);
  assert.equal(alFinal(rodar(30, (s) => ({ pendiente: 5, enMarcha: s < 25 }), caja)), 0);
  assert.equal(alFinal(rodar(30, (s) => ({ pendiente: 5, ...(s > 20 && { vatios: 0, cadencia: 0 }) }), caja)), 0);
});

test('Sin cadencia, o con ella bailando, la dureza no baila', () => {
  const caja = new Caja(COG);
  assert.ok(Number.isFinite(alFinal(rodar(20, () => ({ pendiente: 5, cadencia: undefined }), caja))));
  const llega = rodar(60, (s) => ({ pendiente: 5, cadencia: 85 + 6 * Math.sin(s * 4) }), caja).filter((l) => l.s > 20).map((l) => l.cuesta);
  assert.ok(Math.max(...llega, -99) - Math.min(...llega, 99) <= 0.4);
});

test('La dureza al 50 % deja las cuestas en la mitad, y al 100 % no toca nada', () => {
  assert.equal(alFinal(rodar(20, () => ({ pendiente: 8 }))), 8);
  assert.deepEqual(rodar(20, () => ({ pendiente: 7.3, parte: 1 })), rodar(20, () => ({ pendiente: 7.3 })));
  assert.equal(alFinal(rodar(20, () => ({ pendiente: 8, parte: 0.5 }))), 4);
  assert.equal(alFinal(rodar(20, () => ({ pendiente: -8, parte: 0.5 }))), -4);
  assert.equal(alFinal(rodar(20, () => ({ pendiente: 8, parte: 0 }))), 0);
  // Con cambio virtual, la marcha sigue pesando y lo que se allana es la carretera
  assert.equal(alFinal(rodar(20, () => ({ pendiente: 8, parte: 0.5 }), new Caja(COG))), alFinal(rodar(20, () => ({ pendiente: 4 }), new Caja(COG))));
});

test('El informe compara el plato puesto con lo que mide el rodillo', () => {
  const caja = new Caja(COG);
  rodar(10, () => ({ velocidadRodillo: (85 / 60) * 2.1 * fisico * 3.6 }), caja);
  assert.match(caja.resumen(), /3,57 en los ajustes, 3,57 según el rodillo/);
});

test('por la carretera, a la velocidad de la marcha se llega con los vatios que se le piden al pedal', () => {
  const [cadencia, desarrollo, fisico] = [85, 2.6, 34 / 14];
  const cuesta = cuestaParaMarcha({ pendiente: 3, desarrollo, fisico, cadencia, peso: 75, bici: EN_CARRETERA });
  // Lo que pide el rodillo en la rueda, a la velocidad a la que gira, son los vatios que en el juego dan la de la marcha
  const rueda = (cadencia / 60) * 2.1;
  const vatios = resistencia(rueda * fisico, 75, cuesta) * rueda * fisico;
  let velocidad = 5;
  for (let i = 0; i < 600; i += 1) ({ velocidad } = avanzar({ velocidad, segundos: 0.5, vatios: vatios / BICI.transmision, peso: 75, pendiente: 3, bici: EN_CARRETERA }));
  assert.ok(Math.abs(velocidad - rueda * desarrollo) < 0.05, `${velocidad} y ${rueda * desarrollo}`);
});
