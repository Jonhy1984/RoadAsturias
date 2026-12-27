import test from 'node:test';
import assert from 'node:assert/strict';
import { Erg, SUELTO, topeVatios, tramosEnVatios } from '../js/entrenos/erg.js';

const entreno = (...bloques) => ({ unidad: 'ftp', bloques });
const plano = (segundos, valor) => ({ tipo: 'constante', segundos, valor });
const crear = (...bloques) => new Erg(tramosEnVatios(entreno(...bloques), 200), topeVatios(200));

/**
 * Ciclista de mentira: el rodillo clava lo pedido con retraso, y los pedales marcan `sesgo` veces más.
 * `mientras(s, erg)` puede devolver { cadencia, enMarcha, vatios } para cambiar lo que pasa.
 */
function rodar(erg, segundos, { sesgo = 1, corregir = false, mientras = () => ({}), desde = 0 } = {}) {
  const historia = [];
  let orden = SUELTO;
  let hecho = SUELTO;
  for (let i = 0; i <= segundos * 4; i += 1) {
    const s = i / 4;
    const cambio = mientras(s, erg) ?? {};
    const cadencia = 'cadencia' in cambio ? cambio.cadencia : 90;
    hecho = cadencia === 0 ? 0 : hecho + (orden - hecho) * (1 - Math.exp(-0.25 / 1.5));
    orden = erg.paso(desde + s * 1000, { enMarcha: true, vatios: hecho * sesgo, rodillo: hecho, corregir, ...cambio, cadencia });
    historia.push({ s, orden, vatios: hecho * sesgo, estado: erg.estado, posicion: erg.milisegundos / 1000 });
  }
  return historia;
}
const en = (historia, s) => historia.find((h) => h.s === s);
const mayorSubida = (h) => Math.max(...h.slice(4).map((x, i) => x.orden - h[i].orden)); // en un segundo

test('Los tramos salen en vatios, y sin FTP un entreno en % no se puede', () => {
  assert.deepEqual(tramosEnVatios(entreno(plano(60, 75)), 200).map((t) => [t.desde, t.hasta]), [[150, 150]]);
  assert.equal(tramosEnVatios(entreno(plano(60, 75)), undefined), null);
  assert.equal(tramosEnVatios({ unidad: 'w', bloques: [plano(60, 180)] }, undefined)[0].desde, 180);
});

test('Hasta que no se pedalea, suelto y con el entreno quieto', () => {
  const erg = crear(plano(60, 100));
  const h = rodar(erg, 10, { mientras: () => ({ cadencia: 0 }) });
  assert.ok(h.every((x) => x.orden === SUELTO && x.posicion === 0));
});

test('Arranca suave y llega al objetivo', () => {
  const h = rodar(crear(plano(120, 100)), 30);
  assert.ok(mayorSubida(h) <= 27, `sube ${mayorSubida(h)} W en un segundo`);
  assert.equal(en(h, 15).orden, 200);
});

test('Los saltos entre bloques son progresivos, pero cuestión de segundos', () => {
  const h = rodar(crear(plano(30, 50), plano(60, 200)), 60);
  assert.ok(mayorSubida(h) <= 52, `sube ${mayorSubida(h)} W en un segundo`);
  assert.equal(en(h, 40).orden, 400);
});

test('Una rampa va subiendo', () => {
  const h = rodar(crear({ tipo: 'calentamiento', segundos: 100, desde: 50, hasta: 100 }), 90);
  assert.ok(Math.abs(en(h, 51).orden - 150) <= 1);
});

test('Nunca pide más que el tope, ni con la intensidad ni con la corrección', () => {
  const erg = crear(plano(300, 300));
  erg.cambiarIntensidad(100);
  assert.equal(erg.intensidad, 130);
  const h = rodar(erg, 120, { corregir: true, sesgo: 0.8 });
  assert.equal(Math.max(...h.map((x) => x.orden)), 400);
  assert.equal(topeVatios(500), 800);
  assert.equal(topeVatios(undefined), 500);
});

test('Al dejar de pedalear suelta y espera; al volver, sube poco a poco', () => {
  const erg = crear(plano(300, 150));
  const h = rodar(erg, 80, { mientras: (s) => (s > 30 && s < 50 ? { cadencia: 0 } : {}) });
  assert.equal(en(h, 30).orden, 300);
  assert.equal(en(h, 34).orden, SUELTO);
  assert.equal(en(h, 34).posicion, en(h, 50).posicion);
  assert.ok(en(h, 53).orden < 200);
  assert.equal(en(h, 65).orden, 300);
});

test('Con la cadencia por los suelos quita la mitad de la dureza, y luego la devuelve', () => {
  const erg = crear(plano(300, 150));
  const h = rodar(erg, 60, { mientras: (s) => (s > 30 && s < 40 ? { cadencia: 38 } : {}) });
  assert.equal(en(h, 33).orden, 150);
  assert.equal(en(h, 33).estado, 'aliviando');
  assert.ok(en(h, 39).posicion > en(h, 33).posicion);
  assert.equal(en(h, 55).orden, 300);
});

test('Sin sensor de cadencia también arranca y también suelta al parar', () => {
  const erg = crear(plano(300, 100));
  const h = rodar(erg, 40, { mientras: (s) => ({ cadencia: undefined, ...(s > 30 && { vatios: 0 }) }) });
  assert.equal(en(h, 25).orden, 200);
  assert.equal(en(h, 35).orden, SUELTO);
});

test('En pausa suelta en el acto', () => {
  const erg = crear(plano(300, 100));
  const h = rodar(erg, 40, { mientras: (s) => ({ enMarcha: s < 30 }) });
  assert.equal(en(h, 29).orden, 200);
  assert.equal(en(h, 30).orden, SUELTO);
  assert.equal(en(h, 40).posicion, en(h, 30).posicion);
});

for (const sesgo of [1.06, 0.93]) {
  test(`Corrige al rodillo hasta que los pedales marcan lo pedido (marcan ${sesgo} veces lo del rodillo)`, () => {
    const erg = crear(plano(120, 100), plano(120, 60), plano(120, 120));
    const h = rodar(erg, 355, { corregir: true, sesgo });
    for (const [s, pedido] of [[115, 200], [235, 120], [350, 240]]) {
      assert.ok(Math.abs(en(h, s).vatios - pedido) <= 3, `en ${s} s: ${en(h, s).vatios}`);
    }
    assert.ok(h.every((x) => x.orden <= 270));
  });
}

test('Un acelerón suelto no cambia lo aprendido', () => {
  const erg = crear(plano(600, 150));
  rodar(erg, 200, { corregir: true, sesgo: 1.03 });
  const antes = erg.factor;
  assert.ok(Math.abs(antes - 1 / 1.03) < 0.005, `factor ${antes}`);
  const visto = [];
  rodar(erg, 60, { corregir: true, sesgo: 1.03, desde: 200000, mientras: (s, e) => { visto.push(e.factor); return s > 20 && s < 26 ? { vatios: 450, rodillo: 437 } : {}; } });
  assert.ok(visto.every((v) => Math.abs(v - antes) < 0.01), `de ${Math.min(...visto)} a ${Math.max(...visto)}`);
});

test('En los descansos de 15 segundos no aprende, y vale lo aprendido antes', () => {
  const erg = crear(plano(120, 100), { tipo: 'series', repeticiones: 6, segundos: 30, valor: 150, descanso: { segundos: 15, valor: 50 } });
  rodar(erg, 119, { corregir: true, sesgo: 1.04 });
  const antes = erg.factor;
  rodar(erg, 240, { corregir: true, desde: 119000, sesgo: 1.04, mientras: (s, e) => (e.tramo.tipo === 'descanso' ? { vatios: 125, rodillo: 120 } : {}) });
  assert.ok(Math.abs(erg.factor - antes) < 1e-6, `pasa de ${antes} a ${erg.factor}`);
  assert.ok(antes < 0.97);
});

test('Si mandan los vatios del rodillo no se corrige nada', () => {
  const erg = crear(plano(120, 100));
  rodar(erg, 100, { sesgo: 1.06 });
  assert.equal(erg.factor, 1);
});

test('Si un medidor marca la mitad que el otro, avisa y no corrige', () => {
  const erg = crear(plano(120, 100));
  const h = rodar(erg, 100, { corregir: true, sesgo: 0.5 });
  assert.equal(erg.dispares, true);
  assert.equal(en(h, 100).orden, 200);
});

test('Saltar pasa al tramo siguiente, y al acabar el último suelta', () => {
  const erg = crear({ tipo: 'series', repeticiones: 2, segundos: 60, valor: 100, descanso: { segundos: 30, valor: 50 } });
  rodar(erg, 20);
  erg.saltar();
  assert.equal(erg.tramo.tipo, 'descanso');
  assert.equal(erg.queda, 30000);
  erg.saltar();
  assert.equal(erg.tramo.serie, 2);
  const h = rodar(erg, 70, { desde: 20000 });
  assert.equal(erg.estado, 'terminado');
  assert.equal(h.at(-1).orden, SUELTO);
  erg.saltar();
  assert.equal(erg.milisegundos, 150000);
});

test('Con el bloque en espera se siguen pidiendo sus vatios, y al soltarlo sigue por donde iba', () => {
  const erg = crear(plano(30, 50), plano(60, 120));
  const h = rodar(erg, 90, { mientras: (s, e) => { e.enEspera = s >= 20 && s < 50; } });
  const alEsperar = en(h, 20).posicion;
  assert.equal(en(h, 49).posicion, alEsperar);
  assert.equal(en(h, 49).orden, 100);
  assert.ok(Math.abs(en(h, 55).posicion - alEsperar - 5) <= 0.5);
  assert.equal(en(h, 80).orden, 240);
  erg.enEspera = true;
  erg.saltar();
  assert.equal(erg.enEspera, false);
});

test('Un parón del PC no hace saltar el entreno', () => {
  const erg = crear(plano(3600, 60));
  rodar(erg, 20);
  const antes = erg.milisegundos;
  erg.paso(600000, { enMarcha: true, vatios: 120, cadencia: 90 });
  assert.ok(erg.milisegundos - antes <= 5000);
});
