// Cerca de un cruce, nadie se acerca ni habla: ni la compañía, ni las visitas, ni las bromas. Y lo que espera no sale luego amontonado.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Bromas } from '../js/bromas/bromas.js';
import { Compania } from '../js/compania/compania.js';
import { Memoria } from '../js/compania/memoria.js';
import { Carretera } from '../js/mundo/carretera.js';
import { Recorrido } from '../js/mundo/recorrido.js';
import { AVISO } from '../js/ruta/libre.js';
import { hastaElCruce, margenHasta, SENAL } from '../js/ruta/tranquilo.js';
import { loQueDura } from '../js/ruta/vineta.js';

const carpeta = new URL('../carreteras/', import.meta.url);
const b = readFileSync(new URL('gijon-la-pola.bin', carpeta));
const via = new Carretera(JSON.parse(readFileSync(new URL('gijon-la-pola.json', carpeta))), b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
const recorrido = new Recorrido(via);
const dado = (n) => () => { n = (n * 16807) % 2147483647; return n / 2147483647; };

test('la zona tranquila va de la señal a dejar atrás la rotonda, también a la vuelta', () => {
  const [entra, sale] = via.rotondas[1].s;
  assert.equal(hastaElCruce(recorrido, entra - SENAL - 1000), 1000);
  for (const m of [entra - SENAL, entra - 10, sale + 30]) assert.equal(hastaElCruce(recorrido, m), 0);
  assert.ok(hastaElCruce(recorrido, sale + 60) > 500);
  const vuelta = { via, punto: (m) => ({ s: via.largo - m, vuelve: true }) };
  assert.equal(hastaElCruce(vuelta, via.largo - sale - SENAL - 1000), 1000);
  assert.equal(hastaElCruce(vuelta, via.largo - entra + 30), 0);
});

test('rodando libre, empieza cuando sale el cuadro de elegir', () => {
  const m = via.rotondas[0].s[1] + 200;
  const con = (oferta, decidido = null) => hastaElCruce(recorrido, m, { oferta, decidido });
  assert.equal(con({ pregunta: true, metros: AVISO + 700 }), 700);
  assert.equal(con({ pregunta: true, metros: AVISO - 1 }), 0);
  assert.equal(con({ pregunta: true, metros: 9000 }, {}), 0);
  assert.ok(con({ pregunta: false, metros: 100 }) > 1000, 'sin nada que elegir no sale el cuadro');
});

/** Rueda muchas horas por una carretera recta con un cruce cada tantos metros, y apunta quién habla y cuándo. */
function rodar({ velocidad, cada, zona, horas, semilla }) {
  const llano = { via: { ficha: { sitios: [], carteles: [], y: [0, 0, 0] }, paso: 4, saltos: [], rotondas: [], enPuente: () => false }, largo: 1e9, punto: (m) => ({ x: 0, y: 0, z: m, rumbo: 0, curvatura: 0, pendiente: 0, s: m, vuelve: false }) };
  const azar = dado(semilla);
  const memoria = new Memoria({ azar });
  const dichos = [];
  let [t, margen, ultimo] = [0, Infinity, -99];
  const apuntar = (quien) => (uno, ...resto) => dichos.push({ t, margen, quien, papel: uno.papel ?? uno, dura: loQueDura(resto.at(-1)) });
  const compania = new Compania({ memoria, azar, decir: apuntar('compañía') });
  const bromas = new Bromas({ memoria, azar, decir: apuntar('broma') });
  const salidas = [];
  const dt = 0.25;
  for (; t < horas * 3600; t += dt) {
    const rodado = 300 + velocidad * t;
    if (cada) margen = margenHasta(Math.max(0, cada - zona - (rodado % cada)), velocidad);
    const [antes, habia] = [compania.gente.length, bromas.activas];
    const comun = { rodado, velocidad, recorrido: llano, pedaleado: t % 7000, margen };
    bromas.avanzar(dt, { ...comun, estado: 'en marcha', metros: rodado, vatios: 150, cadencia: 80, ftp: 220, muneco: 1, acompanado: compania.gente.some((u) => Math.abs(u.delante) < 60) });
    compania.avanzar(dt, { ...comun, enMarcha: true, cerrado: bromas.activas });
    if ((!antes && compania.gente.length) || (!habia && bromas.activas)) { salidas.push({ t, margen, hueco: t - ultimo }); ultimo = t; }
  }
  return { dichos, salidas };
}

test('en muchas horas rodando, en los cruces no empieza nada ni habla nadie, y no salen más que sin cruces', () => {
  for (const [velocidad, semilla] of [[3.5, 7], [9, 21]]) {
    const con = rodar({ velocidad, cada: 9000, zona: 2300, horas: 40, semilla });
    const sin = rodar({ velocidad, cada: 0, horas: 40, semilla });
    assert.deepEqual(con.salidas.filter((x) => x.margen <= 0), [], 'nadie sale en un cruce');
    assert.deepEqual(con.dichos.filter((x) => x.margen <= 0), [], 'nadie habla en un cruce');
    assert.ok(con.salidas.length > sin.salidas.length * 0.3 && con.salidas.length <= sin.salidas.length, `${con.salidas.length} de ${sin.salidas.length}`);
    // Ni van más pegados que cuando no hay cruces
    const pegados = (l) => l.filter((x) => x.hueco < 60).length / l.length;
    assert.ok(pegados(con.salidas) < pegados(sin.salidas) + 0.05, `${pegados(con.salidas)} y ${pegados(sin.salidas)}`);
    const tarde = con.dichos.filter((x) => x.margen < x.dura / 1.25);
    assert.ok(tarde.length < con.dichos.length * 0.02, `se quedan a medias: ${tarde.map((x) => x.papel)}`);
  }
});
