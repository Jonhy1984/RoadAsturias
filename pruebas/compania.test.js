import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Compania, rebufoDe } from '../js/compania/compania.js';
import { AHORA, DICHOS, ESCAPADO, FRASES, PELOTON, REGALOS, RESPUESTAS } from '../js/compania/frases.js';
import { Memoria } from '../js/compania/memoria.js';
import { PERSONAJES } from '../js/compania/personajes.js';
import { ponerVineta } from '../js/ruta/vineta.js';
import { Rodada } from '../js/rodada.js';

/** Azar siempre igual. */
const dado = (n = 7) => () => (n = (n * 16807) % 2147483647) / 2147483647;
const recta = (largo = 200000, pendiente = 0) => ({ largo, punto: (m) => ({ x: 0, y: 0, z: m, rumbo: 0, curvatura: 0, pendiente }), junto: (m, lado) => [-lado, 0, m] });

/** Rueda un rato a esa velocidad y apunta todo lo que pasa. */
function rodar({ segundos, velocidad = 8, recorrido = recta(), enMarcha = () => true, semilla = 7, conFantasma = false, esfuerzo = null, pedaleado }) {
  const azar = dado(semilla);
  const dicho = [];
  const compania = new Compania({ memoria: new Memoria({ azar }), azar, decir: (uno, frase) => dicho.push({ t, uno, frase, delante: uno.delante }) });
  const fotos = [];
  let rodado = 0;
  let t = 0;
  for (; t < segundos; t += 0.05) {
    const v = typeof velocidad === 'function' ? velocidad(t) : velocidad;
    rodado += v * 0.05;
    compania.avanzar(0.05, { rodado, velocidad: v, enMarcha: enMarcha(t), recorrido, conFantasma, esfuerzo: typeof esfuerzo === 'function' ? esfuerzo(t) : esfuerzo, pedaleado: pedaleado?.(t) });
    fotos.push(compania.gente.map(({ quien, papel, delante, lado, da }) => ({ nombre: quien.nombre, papel, delante, lado, da })));
  }
  return { dicho, fotos, compania };
}

test('cada ciclista tiene ficha, frases de sobra y sin repetir, y caben en la viñeta', () => {
  assert.equal(new Set(PERSONAJES.map((p) => p.nombre)).size, PERSONAJES.length);
  // Los del tándem solo hablan entre ellos
  assert.deepEqual(Object.keys(FRASES).sort(), PERSONAJES.filter((p) => p.papel !== 'tandem').map((p) => p.nombre).sort());
  const todas = [
    ...Object.values(FRASES).flatMap(({ siempre, cuesta }) => [...siempre, ...cuesta]), ...Object.values(DICHOS).flat(), ...ESCAPADO, ...Object.values(PELOTON).flat(),
    ...Object.values(RESPUESTAS).flat(2).map(([, frase]) => frase), ...['fuerte', 'suave', 'recupera'].flatMap((tono) => Object.values(AHORA[tono]).flat()), ...AHORA.yaViene, ...Object.values(REGALOS).flat(2),
  ];
  for (const f of Object.values(AHORA.fuerte).flat()) assert.ok(f.length <= 34, f);
  assert.ok(todas.length > 1500);
  assert.equal(new Set(todas).size, todas.length);
  for (const f of todas) assert.ok(f.length <= 62, f);
  for (const [nombre, { siempre, cuesta }] of Object.entries(FRASES)) assert.ok(siempre.length >= 12 && cuesta.length >= 3, nombre);
  // Cada conversación, entre gente que va junta
  const cuadrillas = { ...Object.groupBy(PERSONAJES.filter((p) => p.grupo), (p) => p.grupo), tandem: PERSONAJES.filter((p) => p.papel === 'tandem') };
  assert.deepEqual(Object.keys(RESPUESTAS).sort(), Object.keys(cuadrillas).sort());
  for (const [cual, lista] of Object.entries(RESPUESTAS)) {
    for (const [quien] of lista.flat()) assert.equal(cuadrillas[cual].filter((p) => p.nombre.startsWith(quien)).length, 1, `${cual}: ${quien}`);
  }
});

test('no se repite nada hasta haberlo dicho todo, ni de una salida a otra', () => {
  const guardado = new Map();
  const almacen = { getItem: (k) => guardado.get(k) ?? null, setItem: (k, v) => guardado.set(k, v) };
  const lista = ['a', 'b', 'c', 'd', 'e'];
  const azar = dado();
  const primera = new Memoria({ almacen, azar });
  const dichas = [primera.sacar('x', lista), primera.sacar('x', lista)];
  const segunda = new Memoria({ almacen, azar });
  for (let i = 0; i < 3; i += 1) dichas.push(segunda.sacar('x', lista));
  assert.deepEqual([...dichas].sort(), lista);
  assert.notEqual(segunda.sacar('x', lista), dichas.at(-1));
  // Si lo guardado está roto, o no hay dónde guardar, sigue
  guardado.set('roadasturias.compania', '{roto');
  assert.ok(lista.includes(new Memoria({ almacen, azar }).sacar('x', lista)));
  assert.ok(lista.includes(new Memoria({ almacen: { getItem: () => null, setItem() { throw new Error('lleno'); } }, azar }).sacar('x', lista)));
});

for (const [como, velocidad, pendiente] of [['en llano', 9, 0], ['en el Angliru', 2, 14], ['bajando', 15, -7]]) {
  test(`en tres horas ${como} salen de todos: a unos los pasas y otros te pasan`, () => {
    const { fotos, dicho } = rodar({ segundos: 10800, velocidad, recorrido: recta(400000, pendiente) });
    const papeles = new Set(fotos.flat().map((f) => f.papel));
    assert.deepEqual([...papeles].sort(), ['gallo', 'globero', 'grupeta', 'parado', 'peloton', 'pro', 'tandem']);
    // La grupeta se deja coger, rueda un par de minutos contigo y se va
    const conmigo = fotos.filter((gente) => gente.some((u) => u.papel === 'grupeta' && Math.abs(u.delante - 3.1) < 0.4)).length * 0.05;
    const suya = fotos.filter((gente) => gente.some((u) => u.papel === 'grupeta')).length * 0.05;
    assert.ok(conmigo > 300 && suya < conmigo * 3, `contigo ${conmigo.toFixed(0)} s de ${suya.toFixed(0)}`);
    // Hablan de vez en cuando: ni callados ni cansinos
    assert.ok(dicho.length > 60 && dicho.length < 400, `${dicho.length} viñetas`);
    assert.equal(new Set(dicho.map((d) => d.frase)).size, dicho.length);
    for (const { uno, delante } of dicho) assert.ok(delante > 0.7 && delante < (uno.papel === 'parado' ? 46 : 12.5), `${uno.quien.nombre} habla a ${delante} m`);
    // Nadie te atraviesa ni se atraviesan entre ellos
    for (const gente of fotos) {
      for (const [i, a] of gente.entries()) {
        assert.ok(Math.abs(a.delante) > 1.9 || Math.abs(a.lado) > 0.75, `${a.nombre} a ${a.delante.toFixed(1)} m y ${a.lado.toFixed(2)} de lado`);
        for (const b of gente.slice(i + 1)) assert.ok(a.papel === 'tandem' || Math.abs(a.delante - b.delante) > 1.7 || Math.abs(a.lado - b.lado) > 0.75, `${a.nombre} y ${b.nombre}`);
      }
    }
  });
}

test('a tope hablan poco, corto y de lo que toca; suave, más y con conversación', () => {
  const [suave, aTope] = [{ zona: 1, suave: true }, { zona: 5, fuerte: true, aTope: true }].map((esfuerzo) => rodar({ segundos: 7200, esfuerzo }));
  assert.ok(aTope.dicho.length > 8 && aTope.dicho.length < suave.dicho.length / 2.5, `${aTope.dicho.length} y ${suave.dicho.length}`);
  const cortas = Object.values(AHORA.fuerte).flat();
  for (const { frase } of aTope.dicho) assert.ok(cortas.includes(frase), frase);
  assert.ok(!aTope.fotos.flat().some((f) => ['grupeta', 'tandem', 'peloton'].includes(f.papel)));
  assert.ok(suave.dicho.some(({ frase }) => Object.values(AHORA.suave).flat().includes(frase)));
  assert.ok(suave.dicho.some(({ frase }) => Object.values(RESPUESTAS).flat(2).some(([, f]) => f === frase)));
});

test('al llegar la serie se corta la conversación, y antes de ella avisa quien esté', () => {
  // Cinco minutos suaves y uno a tope, dos horas
  const esfuerzo = (t) => (t % 360 < 300 ? { zona: 1, suave: true, yaViene: t % 360 > 288 } : { zona: 5, fuerte: true, aTope: true });
  const { dicho } = rodar({ segundos: 7200, esfuerzo });
  const avisos = dicho.filter(({ frase }) => AHORA.yaViene.includes(frase));
  assert.ok(avisos.length > 0);
  for (const { t } of avisos) assert.ok(t % 360 > 287.9 && t % 360 < 300.1);
  for (const { t, frase } of dicho) if (t % 360 > 300.1) assert.ok(frase.length <= 34, frase);
});

test('en las salidas largas te traen de comer: nunca antes de la hora, espaciado y sin molestar en lo fuerte', () => {
  const ofertas = Object.values(REGALOS).flat().map(([ofrece]) => ofrece);
  const mirar = (mas) => {
    const { dicho, fotos } = rodar({ segundos: 4 * 3600, pedaleado: (t) => t, ...mas });
    for (const f of fotos.flat()) if (f.papel === 'regala' && Math.abs(f.delante) < 1.9) assert.ok(f.lado < -0.75, `${f.lado}`);
    return dicho.filter(({ frase }) => ofertas.includes(frase));
  };
  const suyas = mirar({});
  assert.ok(suyas.length >= 3 && suyas.length <= 8, `${suyas.length}`);
  suyas.forEach(({ t, delante }, i) => assert.ok(t - (suyas[i - 1]?.t ?? 2100) > 1450 && Math.abs(delante - 1) < 1, `${t} ${delante}`));
  // Con series: solo en lo suave
  const series = (t) => (t % 600 < 300 ? { zona: 1, suave: true, conEntreno: true } : { zona: 5, fuerte: true, aTope: true, conEntreno: true });
  const conSeries = mirar({ esfuerzo: series });
  assert.ok(conSeries.length >= 2);
  for (const { t } of conSeries) assert.ok(t % 600 < 301, `${t}`);
  // En lo que no es ni suave ni fuerte, con entreno tampoco
  assert.equal(mirar({ esfuerzo: { zona: 3, conEntreno: true } }).length, 0);
  // Si no se sabe lo pedaleado, nadie trae nada
  assert.equal(mirar({ pedaleado: undefined }).length, 0);
});

test('con el fantasma al lado, quien adelanta se abre más', () => {
  const { fotos } = rodar({ segundos: 3600, conFantasma: true });
  const pasando = fotos.flat().filter((f) => (f.papel === 'pro' || f.papel === 'gallo') && Math.abs(f.delante) < 2);
  assert.ok(pasando.length > 0);
  for (const f of pasando) assert.ok(f.lado < -1.9, `${f.lado}`);
});

test('si paras, no sale nadie nuevo y quien estaba sigue su camino', () => {
  const { fotos } = rodar({ segundos: 700, velocidad: (t) => (t < 200 ? 8 : 0), enMarcha: (t) => t < 200 });
  assert.equal(fotos.at(-1).filter((f) => f.papel !== 'grupeta').length, 0);
});

test('nadie se sale de la ruta', () => {
  const recorrido = recta(3000);
  const { compania } = rodar({ segundos: 370, recorrido });
  for (const { delante } of compania.gente) assert.ok(2960 + delante < 3000);
});

test('ir a rueda quita aire, y en cuesta casi no se nota', () => {
  assert.equal(rebufoDe([]), 1);
  assert.equal(rebufoDe([{ delante: 3, lado: -1.5 }]), 1);
  assert.equal(rebufoDe([{ delante: -3, lado: 0 }]), 1);
  assert.ok(rebufoDe([{ delante: 3, lado: 0 }]) < 0.8);
  const velocidad = (rebufo, pendiente) => {
    const r = new Rodada(0, 75);
    r.rebufo = rebufo;
    for (let s = 1; s <= 200; s += 1) r.avanzar(s * 1000, { vatios: 200, estado: 'en marcha', pendiente, enRuta: true });
    return r.velocidad;
  };
  assert.ok(velocidad(0.75, 0) > velocidad(1, 0) * 1.06);
  assert.ok(velocidad(0.75, 10) < velocidad(1, 10) * 1.01);
});

test('la viñeta no pisa los paneles ni se sale', () => {
  const [ancho, alto] = [420, 112];
  const paneles = [{ left: 0, top: 0, right: 1366, bottom: 76 }, { left: 14, top: 87, right: 574, bottom: 177 }, { left: 1120, top: 87, right: 1352, bottom: 418 }];
  for (const cabeza of [{ x: 559, y: 325 }, { x: 700, y: 290 }, { x: 559, y: 300 }, { x: 560, y: 250 }, { x: 900, y: 320 }]) {
    const { x, y, pico, deLado } = ponerVineta(cabeza, [ancho, alto], paneles, [1366, 768]);
    assert.ok(x >= 0 && y >= 0 && x + ancho <= 1366 && y + alto <= 768);
    for (const p of paneles) assert.ok(x > p.right || x + ancho < p.left || y > p.bottom || y + alto < p.top, `${cabeza.x}, ${cabeza.y}`);
    if (!deLado) assert.ok(Math.abs(x + pico - cabeza.x) < 1);
  }
});
