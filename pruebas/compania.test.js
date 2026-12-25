import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Compania, rebufoDe } from '../js/compania/compania.js';
import { AHORA, DICHOS, ESCAPADO, FAMOSOS, FRASES, PELOTON, REGALOS, RESPUESTAS } from '../js/compania/frases.js';
import { GALLO, HAZANAS, PIEZAS, REMATES } from '../js/compania/frases/gallo.js';
import { CITA } from '../js/compania/frases/cita.js';
import { Gallo } from '../js/compania/gallo.js';
import { Memoria } from '../js/compania/memoria.js';
import { PERSONAJES } from '../js/compania/personajes.js';
import { Esfuerzo } from '../js/esfuerzo.js';
import { huecoFijo, ponerVineta } from '../js/ruta/vineta.js';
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
  // Los del tándem solo hablan entre ellos. Los que vienen de visita llevan lo suyo aparte
  assert.deepEqual(Object.keys(FRASES).sort(), PERSONAJES.filter((p) => !['tandem', 'vecino', 'famoso', 'casa'].includes(p.papel)).map((p) => p.nombre).sort());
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
    // El que sale poco puede no tocar en una salida: se mira en otras dos
    const otras = [11, 23].flatMap((semilla) => rodar({ segundos: 10800, velocidad, recorrido: recta(400000, pendiente), semilla }).fotos);
    const papeles = new Set([...fotos, ...otras].flat().map((f) => f.papel));
    assert.deepEqual([...papeles].sort(), ['famoso', 'frente', 'gallo', 'globero', 'grupeta', 'parado', 'peloton', 'pro', 'tandem', 'vecino']);
    // La grupeta se deja coger, rueda un par de minutos contigo y se va
    const conmigo = fotos.filter((gente) => gente.some((u) => u.papel === 'grupeta' && Math.abs(u.delante - 3.1) < 0.4)).length * 0.05;
    const suya = fotos.filter((gente) => gente.some((u) => u.papel === 'grupeta')).length * 0.05;
    assert.ok(conmigo > 300 && suya < conmigo * 3, `contigo ${conmigo.toFixed(0)} s de ${suya.toFixed(0)}`);
    // Hablan de vez en cuando: ni callados ni cansinos
    assert.ok(dicho.length > 60 && dicho.length < 450, `${dicho.length} viñetas`);
    assert.equal(new Set(dicho.map((d) => d.frase)).size, dicho.length);
    for (const { uno, delante } of dicho) if (!['vecino', 'famoso'].includes(uno.papel)) assert.ok(delante > 0.7 && delante < (uno.papel === 'parado' ? 46 : 12.5), `${uno.quien.nombre} habla a ${delante} m`);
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
  assert.ok(aTope.dicho.length > 4 && aTope.dicho.length < suave.dicho.length / 2.5, `${aTope.dicho.length} y ${suave.dicho.length}`);
  const cortas = [...Object.values(AHORA.fuerte).flat(), ...Object.values(FAMOSOS).flatMap((f) => f.corta)];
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
  // Salvo Gallo, si lo fuerte ha pillado un pique a medias: ese lo remata
  const delPique = Object.values(GALLO).flat(2);
  for (const { t, frase } of dicho) if (t % 360 > 300.1) assert.ok(frase.length <= 34 || delPique.includes(frase), frase);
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

const unAlmacen = () => {
  const guardado = new Map();
  return { getItem: (k) => guardado.get(k) ?? null, setItem: (k, v) => guardado.set(k, v) };
};

test('los famosos: con ficha, frases de sobra, sin repetir y que caben', () => {
  assert.deepEqual(Object.keys(FAMOSOS).sort(), PERSONAJES.filter((p) => p.papel === 'famoso').map((p) => p.nombre).sort());
  const todas = Object.values(FAMOSOS).flatMap((f) => Object.values(f).flat());
  assert.equal(new Set(todas).size, todas.length);
  for (const f of todas) assert.ok(f.length <= 62, f);
  for (const [nombre, f] of Object.entries(FAMOSOS)) {
    assert.ok(f.saluda.length >= 3 && f.dice.length >= 9 && f.anima.length >= 5 && f.corta.length >= 3 && f.adios.length >= 2, nombre);
    for (const x of f.corta) assert.ok(x.length <= 34, x);
  }
});

test('se aparecen pocas veces, y si vas sufriendo animan', () => {
  const de = (que) => Object.values(FAMOSOS).flatMap((f) => f[que]);
  const visitas = (dicho) => new Set(dicho.filter((d) => d.uno.papel === 'famoso').map((d) => d.uno));
  const llano = rodar({ segundos: 4 * 3600 }).dicho;
  assert.ok(visitas(llano).size >= 2 && visitas(llano).size <= 6, `${visitas(llano).size}`);
  assert.ok(llano.some(({ frase }) => de('dice').includes(frase)));
  const subiendo = rodar({ segundos: 4 * 3600, velocidad: 3, recorrido: recta(200000, 9) }).dicho.filter((d) => d.uno.papel === 'famoso');
  assert.ok(subiendo.length > 0);
  for (const { frase } of subiendo) assert.ok(!de('dice').includes(frase), frase);
  assert.ok(subiendo.some(({ frase }) => de('anima').includes(frase)));
});

test('Gallo casi nunca repite una fanfarronada, caben todas y van a más', () => {
  const almacen = unAlmacen();
  const azar = dado();
  const gallo = new Gallo({ memoria: new Memoria({ azar }), almacen, persona: () => 'Ana', azar });
  const suyas = [];
  const alto = [];
  for (let i = 0; i < 60; i += 1) {
    for (const frase of gallo.saluda()) assert.ok(frase.length <= 62, frase);
    for (let j = 0; j < 4; j += 1) {
      const [frase, puntilla] = gallo.presume(8);
      for (const f of [frase, puntilla]) assert.ok(f.length <= 62 && !/[{}]|undefined|NaN|\b[AaDd]e? el /.test(f), f);
      suyas.push(frase);
    }
    alto.push(gallo.historia.ftp);
  }
  assert.ok(new Set(suyas).size > suyas.length * 0.95, `${new Set(suyas).size} de ${suyas.length}`);
  alto.forEach((ftp, i) => assert.ok(!i || ftp > alto[i - 1]));
  // Sus piezas sueltas también caben
  for (const f of [...Object.values(GALLO).flat(2), ...REMATES, ...Object.values(HAZANAS).flatMap((h) => h.remata)]) assert.ok(f.length <= 62, f);
  for (const f of GALLO.corta) assert.ok(f.length <= 34, f);
  assert.ok(Object.values(PIEZAS).every((lista) => new Set(lista).size === lista.length));
});

test('Gallo se acuerda de cómo quedasteis, y con cada uno tiene su historia', () => {
  const almacen = unAlmacen();
  let quien = 'Ana';
  const nuevo = () => new Gallo({ memoria: new Memoria({ azar: dado() }), almacen, persona: () => quien, azar: dado() });
  assert.ok(GALLO.presenta.flat().includes(nuevo().saluda()[0]));
  nuevo().acaba('tuya');
  assert.ok(GALLO.rencor.includes(nuevo().saluda()[0]));
  assert.ok(GALLO.excusas.includes(nuevo().saluda()[1]));
  nuevo().acaba(null); // ni lo intentaste: no cambia nada
  assert.equal(nuevo().historia.tuyas, 1);
  nuevo().acaba('suya');
  assert.ok(GALLO.crecido.includes(nuevo().saluda()[0]));
  quien = 'Luis';
  assert.ok(GALLO.presenta.flat().includes(nuevo().saluda()[0]));
  // Si lo guardado está roto, empieza de nuevo
  almacen.setItem('roadasturias.gallo', '{roto');
  assert.equal(nuevo().historia.veces, 0);
});

/** Rueda con vatios de verdad hasta que Gallo ha venido y se ha ido unas cuantas veces. En el pique se aprieta ese tanto. */
function picarse({ aprieta, pendiente, vatios = 180, peso = 75 }) {
  const azar = dado(11);
  const almacen = unAlmacen();
  const memoria = new Memoria({ azar });
  const gallo = new Gallo({ memoria, almacen, azar });
  const dicho = [];
  const compania = new Compania({ memoria, gallo, azar, decir: (uno, frase) => uno.papel === 'vecino' && dicho.push({ t, frase, delante: uno.delante }) });
  const rodada = new Rodada(0, peso);
  const recorrido = recta(400000, pendiente);
  const esfuerzo = new Esfuerzo();
  let t = 0;
  const piques = [];
  let anterior = null;
  for (; t < 3 * 3600; t += 0.1) {
    const pique = compania.gente.find((u) => u.pique)?.pique ?? null;
    if (pique && pique !== anterior) piques.push(pique);
    anterior = pique;
    rodada.avanzar((t + 0.1) * 1000, { vatios: vatios * (pique ? aprieta : 1), estado: 'en marcha', pendiente, enRuta: true });
    esfuerzo.actualizar(0.1, { vatios: vatios * (pique ? aprieta : 1), ftp: 205 });
    compania.avanzar(0.1, { rodado: rodada.metros, velocidad: rodada.velocidad, enMarcha: true, recorrido, esfuerzo });
    for (const { papel, delante, lado } of compania.gente) if (papel === 'vecino' && Math.abs(delante) < 1.9) assert.ok(lado < -0.75, `${delante} ${lado}`);
  }
  return { dicho, piques, historia: gallo.historia };
}

for (const [donde, pendiente, peso] of [['en llano', 0, 75], ['en el Angliru', 13, 75], ['subiendo, con 58 kilos', 7, 58], ['subiendo, con 95 kilos', 7, 95]]) {
  test(`el pique ${donde}: si aprietas ganas, si aprietas poco pierdes y si pasas no cuenta`, () => {
    const gana = picarse({ aprieta: 1.35, pendiente, peso });
    assert.ok(gana.piques.length >= 1, `${gana.piques.length} piques`);
    assert.deepEqual([gana.historia.tuyas, gana.historia.suyas], [gana.piques.length, 0]);
    // Y vuelve a tu lado a decir que no valía
    const excusas = gana.dicho.filter(({ frase }) => GALLO.leGanaste.includes(frase));
    assert.equal(excusas.length, gana.piques.length);
    for (const { delante } of excusas) assert.ok(Math.abs(delante - 1) < 1, `${delante}`);
    const pierde = picarse({ aprieta: 1.07, pendiente, peso });
    assert.deepEqual([pierde.historia.tuyas, pierde.historia.suyas], [0, pierde.piques.length]);
    const pasa = picarse({ aprieta: 1, pendiente, peso });
    assert.deepEqual([pasa.historia.tuyas, pasa.historia.suyas], [0, 0]);
    assert.ok(pasa.dicho.some(({ frase }) => GALLO.niCaso.includes(frase)));
  });
}

test('Gallo no viene en las series ni pica con entreno, y si te pilla en una se calla', () => {
  const suyas = (esfuerzo) => rodar({ segundos: 3 * 3600, esfuerzo }).dicho.filter((d) => d.uno.papel === 'vecino');
  assert.equal(suyas({ zona: 5, fuerte: true, aTope: true }).length, 0);
  assert.equal(suyas({ zona: 4, fuerte: true, conEntreno: true }).length, 0);
  const conSeries = suyas((t) => (t % 360 < 240 ? { zona: 1, suave: true, conEntreno: true } : { zona: 5, fuerte: true, aTope: true, conEntreno: true }));
  assert.ok(conSeries.length > 5);
  for (const { t, frase } of conSeries) {
    assert.ok(!GALLO.ya.includes(frase));
    if (t % 360 > 240.1) assert.ok(GALLO.corta.includes(frase), frase);
  }
});

test('si te paras, Gallo te espera callado y luego se va', () => {
  let paro = Infinity;
  const { dicho, fotos } = rodar({ segundos: 700, velocidad: (t) => (t < paro ? 8 : 0), enMarcha: (t) => { if (t > 560) paro = Math.min(paro, t); return true; } });
  assert.ok(dicho.filter(({ t }) => t > paro + 0.1).length <= 2);
  assert.equal(fotos.at(-1).filter((f) => f.papel === 'vecino').length, 0);
});

test('los que vienen de frente van por el otro carril, saludan, no hablan y no salen donde hay rotonda', () => {
  const { fotos, dicho } = rodar({ segundos: 4 * 3600 });
  const suyos = fotos.flat().filter((f) => f.papel === 'frente');
  assert.ok(suyos.length > 0);
  for (const f of suyos) assert.ok(f.lado < -3.5, `${f.lado}`);
  assert.ok(!dicho.some((d) => d.uno.papel === 'frente'));
  // Se cruzan enseguida: ninguno dura más de un minuto a la vista
  let seguido = 0;
  for (const gente of fotos) { seguido = gente.some((f) => f.papel === 'frente') ? seguido + 0.05 : 0; assert.ok(seguido < 60); }
  const llena = { ...recta(), via: { enPuente: () => false, rotondas: [{ s: [-1e6, 1e6] }] }, punto: (m) => ({ s: m, x: 0, y: 0, z: m, rumbo: 0, curvatura: 0, pendiente: 0 }) };
  assert.ok(!rodar({ segundos: 3600, recorrido: llena }).fotos.flat().some((f) => f.papel === 'frente'));
  const compania = new Compania({ memoria: new Memoria({ azar: dado() }), azar: dado(), decir() {} });
  let saludan = 0;
  for (let t = 0, rodado = 0; t < 7200; t += 0.05) {
    rodado += 0.4;
    compania.avanzar(0.05, { rodado, velocidad: 8, enMarcha: true, recorrido: recta() });
    for (const u of compania.colocados(0.05, rodado, recta())) if (u.papel === 'frente') { assert.ok(Math.abs(u.rumbo - Math.PI) < 1e-9); if (u.saluda > 0.8) saludan += 1; }
  }
  assert.ok(saludan > 0);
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

test('en el móvil la viñeta se queda en un hueco limpio, de pie y tumbado', () => {
  const caja = (left, top, right, bottom) => ({ left, top, right, bottom });
  const casos = [
    [[412, 892], [caja(14, 7, 98, 50), caja(260, 55, 330, 84), caja(14, 94, 192, 136), caja(198, 94, 398, 134), caja(14, 141, 398, 225), caja(288, 700, 398, 810)]],
    [[843, 412], [caja(14, 5, 98, 52), caja(600, 14, 660, 42), caja(14, 64, 214, 106), caja(629, 64, 829, 104), caja(14, 111, 214, 275), caja(709, 109, 829, 229)]],
  ];
  for (const [[ancho, alto], paneles] of casos) {
    const hueco = huecoFijo(paneles, [ancho, alto]);
    assert.ok(hueco.ancho > 380, `${hueco.ancho}`);
    const [izquierda, derecha, abajo] = [hueco.x - hueco.ancho / 2, hueco.x + hueco.ancho / 2, hueco.y + 90];
    assert.ok(izquierda >= 0 && derecha <= ancho && abajo < alto * 0.45);
    for (const p of paneles) assert.ok(izquierda >= p.right || derecha <= p.left || hueco.y >= p.bottom || abajo <= p.top, JSON.stringify(p));
  }
});

test('la otra persona de la casa te espera en su sitio a la ida, una vez por pasada, con el nombre y el muñeco de su perfil', () => {
  const frases = [...CITA.cortas, ...CITA.largas];
  assert.equal(new Set(frases).size, frases.length);
  for (const f of frases) assert.ok(f.length <= 62, f);
  for (const f of CITA.cortas) assert.ok(f.length <= 34, f);
  const via = { ficha: { cita: 2464 }, rotondas: [], enPuente: () => false };
  const ida = { via, ...recta(20000) };
  const conMetros = (s) => ({ ...ida, punto: (m) => ({ ...recta().punto(m), s: s(m) }) });
  const pasar = (recorrido, otro, desde, hasta) => {
    const azar = dado();
    const vistos = [];
    const compania = new Compania({ memoria: new Memoria({ azar }), azar, enCasa: () => otro, decir: (uno, frase) => vistos.push({ uno, frase, rodado, delante: uno.delante }) });
    let rodado = desde;
    for (; rodado < hasta; rodado += 0.4) compania.avanzar(0.05, { rodado, velocidad: 8, enMarcha: true, recorrido });
    return vistos.filter(({ uno }) => uno.papel === 'casa');
  };
  const adelante = conMetros((m) => m);
  for (const muneco of [1, 2]) {
    const vistos = pasar(adelante, { nombre: 'Ana', muneco }, 0, 5000);
    assert.equal(vistos.length, 1);
    const [{ uno, frase, rodado, delante }] = vistos;
    assert.equal(uno.nombre, 'Ana');
    assert.equal(uno.quien.muneco, muneco);
    assert.ok(frases.includes(frase));
    assert.ok(Math.abs(rodado + delante - 2464) < 1, `${rodado + delante}`);
  }
  // Sin otro perfil, y a la vuelta, no hay nadie
  assert.equal(pasar(adelante, null, 0, 5000).length, 0);
  assert.equal(pasar(conMetros((m) => 9000 - m), { nombre: 'Ana', muneco: 2 }, 3000, 9000).length, 0);
});
