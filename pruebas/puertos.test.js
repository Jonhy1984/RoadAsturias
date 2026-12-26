import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { partitura, seOye } from '../js/compania/marcha.js';
import { ANDARIN } from '../js/compania/frases/vecinos.js';
import { SaludoDelAndarin } from '../js/compania/vecinos.js';
import { Memoria } from '../js/compania/memoria.js';
import { repartirAficion } from '../js/mundo/aficion.js';
import { Carretera, MEDIO_ANCHO } from '../js/mundo/carretera.js';
import { Casas } from '../js/mundo/casas.js';
import { punto } from '../js/mundo/lugar/sitios.js';
import { piesDe } from '../js/mundo/pies.js';
import { puertosDe } from '../js/mundo/puertos.js';
import { Recorrido } from '../js/mundo/recorrido.js';
import { Andarin, orillas } from '../js/mundo/vecinos/andarin.js';
import { paseoDe, vecinosDe } from '../js/mundo/vecinos/sitios.js';
import { colorDe, rampas } from '../js/ruta/altimetria.js';
import { silueta } from '../js/ruta/camino.js';
import { ponerVineta } from '../js/ruta/vineta.js';

const carpeta = new URL('../carreteras/', import.meta.url);
const vias = Object.fromEntries(readdirSync(carpeta).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5)).map((nombre) => {
  const bruto = readFileSync(new URL(`${nombre}.bin`, carpeta));
  const via = new Carretera(JSON.parse(readFileSync(new URL(`${nombre}.json`, carpeta))), bruto.buffer.slice(bruto.byteOffset, bruto.byteOffset + bruto.length));
  via.pavimentar([]);
  return [nombre, { via, casas: new Casas(via.datos.casas, via.ficha.porMetro) }];
}));
const madera = vias['gijon-la-pola'];
const dado = (n) => () => { n = (n * 16807) % 2147483647; return n / 2147483647; };

test('el perfil no da un salto en los túneles atajo', () => {
  for (const [nombre, { via }] of Object.entries(vias)) {
    const recorrido = new Recorrido(via);
    const altos = silueta(recorrido).split('L').slice(1, -1).map((q) => Number(q.split(',')[1]));
    const reales = Array.from({ length: 901 }, (_, i) => recorrido.punto((i / 900) * recorrido.largo).y);
    const porMetro = 100 / (Math.max(...reales) - Math.min(...reales) + 25);
    // Ni la rampa más dura sube más de un 30 %
    const tope = (recorrido.largo / 900) * 0.3 * porMetro * 1.6 + 1;
    altos.forEach((y, i) => i && assert.ok(Math.abs(y - altos[i - 1]) <= tope, `${nombre}: ${i}, de ${altos[i - 1]} a ${y}`));
  }
});

test('el alto de La Madera se corona en mitad de la primera curva a la izquierda de arriba, donde cambia el desnivel', () => {
  const { via } = madera;
  const [sube, baja] = [false, true].map((vuelve) => puertosDe(via).find((p) => p.nombre === 'Alto de la Madera' && p.vuelve === vuelve));
  assert.equal(sube.cima, baja.cima);
  assert.equal(sube.cima, 10984);
  assert.ok(Math.abs(sube.largo - 6424) < 5);
  assert.ok(via.punto(sube.cima).curvatura > 0.02, 'está en la curva');
  assert.ok(via.punto(sube.cima - 60).pendiente > 2 && via.punto(sube.cima + 60).pendiente < -1.5);
  assert.ok(Math.max(...via.ficha.y.slice(2600, 3000)) - via.punto(sube.cima).y < 0.5, 'es lo más alto');
  // Y en el mismo sitio en todas las carreteras que pasan por allí
  const sitio = (v) => { const m = v.rotondas.find((r) => r.nombre === 'El Molinón'); const p = v.punto(puertosDe(v).find((q) => q.nombre === 'Alto de la Madera').cima); return [p.x - m.x, p.z - m.z]; };
  const [x, z] = sitio(via);
  const suyas = Object.values(vias).filter(({ via: v }) => v.ficha.sitios.some(([n]) => n === 'Alto de la Madera'));
  assert.ok(suyas.length > 14);
  for (const { via: v } of suyas) { const [a, b] = sitio(v); assert.ok(Math.hypot(a - x, b - z) < 4); }
});

test('ningún puerto da la vuelta entera a la carretera: el pie y la cima son de la misma subida', () => {
  for (const [nombre, { via }] of Object.entries(vias)) {
    for (const p of puertosDe(via)) assert.ok(p.desnivel / p.largo > 0.015, `${nombre}: ${p.nombre}, ${p.largo} m para subir ${Math.round(p.desnivel)}`);
  }
});

test('las rampas de un puerto van seguidas del pie a la cima, y el color depende de lo que pican', () => {
  for (const { via } of Object.values(vias)) {
    for (const puerto of puertosDe(via)) {
      const lista = rampas(via, puerto);
      assert.ok(lista.length >= 4 && lista.length <= 20);
      assert.equal(lista[0].desde, 0);
      assert.equal(lista.at(-1).hasta, 1);
      lista.forEach((r, i) => { assert.ok(!i || r.desde === lista[i - 1].hasta); for (const [, alto] of r.puntos) assert.ok(alto >= 0 && alto <= 1); });
      const media = lista.reduce((n, r) => n + r.pendiente, 0) / lista.length;
      assert.ok(Math.abs(media - (puerto.desnivel / puerto.largo) * 100) < 1, `${puerto.nombre}: ${media}`);
    }
  }
  assert.equal(new Set([1, 3, 5, 7, 9, 14].map((n) => colorDe(n).fondo)).size, 6);
  assert.equal(colorDe(4.4).fondo, colorDe(4).fondo);
});

test('el pie de cada puerto está marcado, fuera de la calzada y de las casas', () => {
  let [puertos, marcados, conCartel, conCrono] = [0, 0, 0, 0];
  for (const [nombre, { via, casas }] of Object.entries(vias)) {
    puertos += puertosDe(via).length;
    const pies = piesDe(via, casas);
    const puestas = [...via.ficha.carteles, ...(via.ficha.cartelesVuelta ?? [])].map(([, s]) => via.junto(s, 0));
    for (const { s, sentido, puertos: suyos, carteles, crono } of pies) {
      marcados += suyos.length;
      conCartel += carteles.length;
      conCrono += crono ? 1 : 0;
      assert.ok(!via.enPuente(s, 5) && via.rotondas.every(({ s: [a, b] }) => s < a || s > b), nombre);
      for (const p of suyos) assert.ok((s - p.pie) * sentido >= 0 && Math.abs(s - p.pie) <= p.largo / 4, `${nombre}: ${p.nombre}`);
      for (const c of [...carteles, ...(crono ? [crono] : [])]) {
        assert.ok(via.distancia(c.x, c.z, 30) > MEDIO_ANCHO + 0.4 && !casas.tocan(c.x, c.z, 0.9), nombre);
        assert.ok(Math.abs(via.linea.mirar(c.x, c.z, 30, via.alturas).i * via.paso - s) < 60);
      }
      for (const c of carteles) for (const [x, , z] of puestas) assert.ok(Math.hypot(c.x - x, c.z - z) > 10, `${nombre}: ${c.puerto.nombre}`);
    }
    const pintadas = repartirAficion(via, casas).pintadas.flat();
    assert.equal(pintadas.filter(([cual]) => cual === 'linea').length, pies.length);
  }
  assert.ok(marcados === puertos && conCartel >= puertos * 0.85 && conCrono >= marcados * 0.6, `${puertos} puertos, ${marcados} con salida, ${conCartel} con cartel, ${conCrono} con cronómetro`);
});

test('la casa del Facherito y la bici dorada salen donde tienen que salir y no pisan nada', () => {
  const salen = [];
  for (const [nombre, { via, casas }] of Object.entries(vias)) {
    for (const v of vecinosDe(via)) {
      salen.push(v.que);
      const borde = [-0.5, 0, 0.5].flatMap((a) => [-0.5, 0, 0.5].map((b) => punto(v, a * v.ancho, b * v.fondo)));
      for (const [x, z] of borde) assert.ok(via.distancia(x, z, 60) > MEDIO_ANCHO + 1.5 && !casas.tocan(x, z, 1), `${nombre}: ${v.que}`);
    }
  }
  const { via } = madera;
  const [casa, bici] = vecinosDe(via);
  assert.ok(Math.abs(casa.s - 7632) < 12 && Math.abs(bici.s - 13674) < 12);
  const [bx, , bz] = via.junto(bici.s, -9);
  assert.ok(Math.hypot(bici.x - bx, bici.z - bz) < 2, 'la bici va a la izquierda, bajando hacia El Berrón');
  assert.ok(via.punto(casa.s + 20).curvatura > 0, 'la curva es a la izquierda');
  assert.ok(salen.filter((q) => q === 'facherito').length > 10 && salen.filter((q) => q === 'biciDorada').length > 10, String(salen.length));
});

test('quien pasea por La Madera sale en cada pasada, en un sitio cada vez, y no pisa la calzada', () => {
  const { via, casas } = madera;
  const paseo = paseoDe(via);
  assert.ok(paseo[0] > 7680 && paseo[1] < 10984);
  assert.equal(paseoDe(vias['bucle-cangas'].via), null);
  const suyas = orillas(via, casas, paseo);
  assert.ok(suyas.flatMap((t) => t.sitios).length * 5 > (paseo[1] - paseo[0]) * 0.8);
  for (const { sentido, sitios } of suyas) for (const s of sitios) { const [x, , z] = via.junto(s, -sentido * 4.9); assert.ok(via.distancia(x, z, 30) > MEDIO_ANCHO + 0.4); }
  const sitiosVistos = [];
  for (let vez = 0; vez < 40; vez += 1) {
    const sube = vez % 2 === 0;
    const andarin = new Andarin(suyas, paseo, dado(vez * 991 + 5));
    const dichas = [];
    const saluda = new SaludoDelAndarin({ memoria: new Memoria({ azar: dado(vez + 3) }), decir: (...cosas) => dichas.push(cosas) });
    let [antes, salio] = [null, null];
    for (let s = sube ? 6500 : 12000; sube ? s < 12000 : s > 6500; s += sube ? 3 : -5) {
      andarin.mirar(s);
      if (andarin.sitio) andarin.andar(0.5);
      if (andarin.sitio && !antes) { salio = andarin.sitio.s; assert.ok(Math.abs(salio - s) > 220, 'no aparece delante de las narices'); }
      antes = andarin.sitio;
      saluda.avanzar({ cuentas: andarin, distancia: andarin.sitio ? Math.abs(andarin.sitio.s - s) : Infinity }, 1);
    }
    assert.ok(salio >= paseo[0] && salio <= paseo[1]);
    assert.equal(dichas.length, 1);
    assert.equal(andarin.sitio, null);
    sitiosVistos.push(Math.round(salio / 100));
  }
  assert.ok(new Set(sitiosVistos).size > 15);
  // Dando la vuelta sin salir del puerto, vuelve a salir
  const andarin = new Andarin(suyas, paseo, dado(9));
  for (let s = 7000; s < 11600; s += 4) andarin.mirar(s);
  assert.equal(andarin.sitio, null);
  for (let s = 11600; s > 11200; s -= 4) andarin.mirar(s);
  assert.ok(andarin.sitio && andarin.sitio.s < 11100);
});

test('sus frases caben en la viñeta y no se repiten', () => {
  assert.equal(new Set(ANDARIN).size, ANDARIN.length);
  for (const f of ANDARIN) assert.ok(f.length <= 62, f);
});

test('la marcha cuadra: ninguna nota se sale de la vuelta, y se oye más cuanto más cerca', () => {
  const { notas, largo } = partitura();
  assert.equal(largo, 32);
  for (const { cuando, dura } of notas) assert.ok(cuando >= 0 && cuando + dura <= largo + 1e-9);
  for (let compas = 0; compas < 16; compas += 1) assert.ok(notas.some((n) => n.que === 'trompeta' && n.cuando >= compas * 2 && n.cuando < compas * 2 + 2));
  assert.deepEqual([seOye(Infinity), seOye(200), seOye(5)], [0, 0, 1]);
  assert.ok(seOye(100) < seOye(50));
});

test('quien habla detrás del minimapa se lee igual', () => {
  const [ancho, alto] = [420, 112];
  const paneles = [{ left: 0, top: 0, right: 1366, bottom: 76 }, { left: 14, top: 87, right: 574, bottom: 177 }, { left: 1120, top: 87, right: 1352, bottom: 418 }];
  for (let x = 40; x <= 1330; x += 30) {
    for (let y = 90; y <= 700; y += 30) {
      const v = ponerVineta({ x, y }, [ancho, alto], paneles, [1366, 768]);
      assert.ok(v.x >= 0 && v.y >= 0 && v.x + ancho <= 1366 && v.y + alto <= 768);
      for (const p of paneles) assert.ok(v.x > p.right || v.x + ancho < p.left || v.y > p.bottom || v.y + alto < p.top, `${x}, ${y}`);
    }
  }
});
