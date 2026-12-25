import assert from 'node:assert/strict';
import test from 'node:test';
import { NIVELES, rebufo } from '../js/carreras/carrera.js';
import { Eliminacion, VUELTAS_POR_CAIDA } from '../js/carreras/eliminacion.js';
import { Puntuacion, PUNTOS } from '../js/carreras/puntuacion.js';
import { RIVALES } from '../js/carreras/rivales.js';
import { VUELTA } from '../js/mundo/pista.js';
import { Rodada } from '../js/rodada.js';

const FTP = 250; // inventado, para la prueba

/** Azar que se repite siempre igual. */
function dados(semilla) {
  let a = semilla;
  return () => {
    a = (Math.imul(a, 1664525) + 1013904223) >>> 0;
    return a / 2 ** 32;
  };
}

/** Corre a vatios fijos, o a los que diga fuerza(carrera), con la rodada de verdad. */
function correr({ rivales = 7, nivel, fuerza, semilla = 1, dt = 0.1, mirar = () => {} }) {
  const carrera = new Eliminacion({ quienes: RIVALES.slice(0, rivales).map((_, i) => i), nivel, ftp: FTP, peso: 75, azar: dados(semilla) });
  const rodada = new Rodada(0, 75);
  let ahora = 0;
  rodada.avanzar(0, { estado: 'en marcha' });
  rodada.carrera = { quieta: false, rebufo: 1 };
  rodada.colocar(carrera.tu.sitio);
  while (!carrera.tu.fuera && !carrera.acabada && ahora < 3e6) {
    ahora += dt * 1000;
    rodada.avanzar(ahora, { vatios: FTP * (typeof fuerza === 'function' ? fuerza(carrera) : fuerza), estado: 'en marcha' });
    carrera.avanzar(dt, rodada);
    rodada.carrera.rebufo = carrera.rebufo;
    mirar(carrera);
  }
  const orden = carrera.resolver();
  return { carrera, orden, puesto: orden.findIndex((c) => c.tu) + 1 };
}

test('cae uno cada dos vueltas, el último, y al final queda uno', () => {
  const caidas = [];
  const { orden, carrera } = correr({
    nivel: 'globero', fuerza: 1,
    mirar: (c) => {
      for (const cae of c.novedades.splice(0)) {
        caidas.push(c.clasificacion.length);
        for (const otro of c.vivos) assert.ok(otro.sitio >= cae.sitio);
        const meta = Math.min(caidas.length, 7) * VUELTAS_POR_CAIDA * VUELTA;
        assert.ok(c.vivos.every((v) => v.sitio >= meta - 1e-9), 'los que siguen ya han cruzado');
      }
    },
  });
  assert.equal(caidas.length, 7);
  assert.equal(orden.length, 8);
  assert.equal(new Set(orden).size, 8);
  assert.ok(carrera.segundos > 300 && carrera.segundos < 480, `${carrera.segundos} s`);
});

test('quien no pedalea cae el primero, y la clasificación sale entera sin tocar lo que se ve', () => {
  const { carrera, orden, puesto } = correr({ nivel: 'globero', fuerza: 0 });
  assert.equal(puesto, 8);
  assert.equal(orden.length, 8);
  assert.equal(carrera.clasificacion.length, 1);
  assert.equal(carrera.vivos.length, 7);
});

test('más fuerza, mejor puesto; más nivel, peor puesto', () => {
  const media = (nivel, fuerza) => [1, 2, 3, 4].reduce((suma, semilla) => suma + correr({ nivel, fuerza, semilla }).puesto, 0) / 4;
  assert.ok(media('dominguero', 1.05) < media('dominguero', 0.75));
  const [facil, medio, duro] = Object.keys(NIVELES).map((nivel) => media(nivel, 0.9));
  assert.ok(facil <= medio && medio < duro, `${facil} ${medio} ${duro}`);
  assert.equal(facil, 1);
});

test('de globero, a vatios fijos no se gana: hay que esprintar cada dos vueltas, y cada vez más', () => {
  const semillas = [1, 2, 3, 4, 5, 6];
  /** Rueda a una fuerza y aprieta antes de cada meta, más según van cayendo. */
  const aTirones = (rueda, [primero, ultimo]) => (c) => {
    const falta = c.meta - c.tu.sitio;
    return falta > 0 && falta < 160 ? primero + (ultimo - primero) * (1 - c.vivos.length / c.total) : rueda;
  };
  const puestos = (rivales, fuerza) => semillas.map((semilla) => correr({ rivales, nivel: 'globero', fuerza, semilla }).puesto);
  for (const rivales of [7, 23]) {
    const total = rivales + 1;
    const [paseando, fijo, tirando] = [puestos(rivales, 0.62), puestos(rivales, 0.8), puestos(rivales, aTirones(0.65, [1.2, 1.5]))];
    assert.ok(paseando.every((p) => p >= total / 2), `paseando con ${rivales}: ${paseando}`);
    assert.ok(fijo.every((p) => p > 1), `fijo con ${rivales}: ${fijo}`);
    assert.ok(tirando.every((p) => p <= 3) && tirando.includes(1), `a tirones con ${rivales}: ${tirando}`);
  }
});

test('de globero, cuantos menos quedan, más vatios hacen falta para seguir', () => {
  const medio = (fuerza) => [1, 2, 3, 4].reduce((suma, semilla) => suma + correr({ rivales: 23, nivel: 'globero', fuerza, semilla }).puesto, 0) / 4;
  const [poco, algo, bastante] = [0.62, 0.71, 0.8].map(medio);
  assert.ok(poco > algo + 1 && algo > bastante + 1 && bastante > 3, `${poco} ${algo} ${bastante}`);
});

test('con 23 rivales nadie atraviesa a nadie más que un momento', () => {
  let [juntos, miradas] = [0, 0];
  correr({
    rivales: 23, nivel: 'globero', fuerza: 0.8,
    mirar: (c) => {
      if (c.segundos < 20) return;
      const v = c.vivos;
      v.forEach((a, i) => v.slice(i + 1).forEach((b) => {
        miradas += 1;
        if (a.sitio - b.sitio < 1.3 && Math.abs(a.carril - b.carril) < 0.4) juntos += 1;
      }));
    },
  });
  assert.ok(juntos / miradas < 0.003, `${juntos} de ${miradas}`);
});

test('ir a rueda quita aire; ir solo, al lado o muy lejos, no', () => {
  const yo = { sitio: 0, carril: 0.42 };
  assert.equal(rebufo(yo, [yo]), 1);
  assert.equal(rebufo(yo, [{ sitio: 2.2, carril: 1.4 }]), 1);
  assert.equal(rebufo(yo, [{ sitio: 30, carril: 0.42 }]), 1);
  assert.equal(rebufo(yo, [{ sitio: -2, carril: 0.42 }]), 1);
  const pegado = rebufo(yo, [{ sitio: 2.2, carril: 0.42 }]);
  assert.ok(pegado > 0.6 && pegado < 0.75);
  assert.ok(rebufo(yo, [{ sitio: 5, carril: 0.42 }]) > pegado);
});

test('en pausa, una carrera se congela y luego sigue a la misma velocidad', () => {
  const rodada = new Rodada(0, 75);
  rodada.avanzar(0, { estado: 'en marcha' });
  rodada.carrera = { quieta: false, rebufo: 1 };
  for (let t = 1; t <= 60; t += 1) rodada.avanzar(t * 1000, { vatios: 220, estado: 'en marcha' });
  const { velocidad, sitio, metros } = rodada;
  rodada.avanzar(62000, { vatios: 0, estado: 'pausada' });
  rodada.carrera.quieta = true;
  rodada.avanzar(64000, { vatios: 220, estado: 'en marcha' });
  assert.deepEqual([rodada.velocidad, rodada.sitio, rodada.metros], [velocidad, sitio, metros]);
  rodada.carrera.quieta = false;
  rodada.avanzar(65000, { vatios: 220, estado: 'en marcha' });
  assert.ok(rodada.sitio > sitio + 5);
});

/** Una puntuación a vatios fijos, con un poco más en los esprints. */
function puntuar({ rivales = 7, nivel = 'dominguero', fuerza, esprint = fuerza, vueltas = 30, semilla = 1, mirar = () => {} }) {
  const carrera = new Puntuacion({ quienes: RIVALES.slice(0, rivales).map((_, i) => i), nivel, ftp: FTP, peso: 75, vueltas, azar: dados(semilla) });
  const rodada = new Rodada(0, 75);
  rodada.avanzar(0, { estado: 'en marcha' });
  rodada.carrera = { quieta: false, rebufo: 1 };
  rodada.colocar(carrera.tu.sitio);
  for (let ahora = 100; !carrera.terminada && ahora < 4e6; ahora += 100) {
    const falta = carrera.meta - carrera.avance(carrera.tu);
    rodada.avanzar(ahora, { vatios: FTP * (falta > 0 && falta < 140 ? esprint : fuerza), estado: 'en marcha' });
    carrera.avanzar(0.1, rodada);
    rodada.carrera.rebufo = carrera.rebufo;
    mirar(carrera);
  }
  const orden = carrera.resolver();
  return { carrera, orden, puesto: orden.findIndex((c) => c.tu) + 1 };
}

test('puntuación: cada esprint reparte 5, 3, 2 y 1, y el último el doble', () => {
  const novedades = [];
  const { carrera, orden } = puntuar({ fuerza: 0.85, esprint: 1.5, mirar: (c) => novedades.push(...c.novedades.splice(0)) });
  assert.ok(carrera.terminada);
  assert.equal(orden.length, 8);
  const esprints = novedades.filter((n) => n.que === 'esprint' && n.orden.length === 4);
  assert.deepEqual(esprints.map((n) => n.numero), [1, 2, 3]);
  const cuenta = new Map(orden.map((c) => [c, 0]));
  esprints.forEach((n, i) => n.orden.forEach((c, puesto) => cuenta.set(c, cuenta.get(c) + PUNTOS[puesto] * (i === 2 ? 2 : 1))));
  for (const n of novedades) if (n.corredor) cuenta.set(n.corredor, cuenta.get(n.corredor) + (n.que === 'ganada' ? 20 : -20));
  for (const c of orden) assert.equal(c.puntos, cuenta.get(c));
  orden.slice(1).forEach((c, i) => assert.ok(orden[i].puntos >= c.puntos, 'ordenados por puntos'));
  assert.ok(carrera.segundos > 600 && carrera.segundos < 900, `${carrera.segundos} s`);
});

test('puntuación: los empates los decide el último esprint', () => {
  const { carrera, orden } = puntuar({ fuerza: 0.85, semilla: 3 });
  const [a, b] = carrera.llegada;
  for (const c of orden) c.puntos = 0;
  assert.deepEqual(carrera.tabla.slice(0, 2), [a, b]);
});

test('puntuación: parado te doblan, y muy fuerte doblas tú', () => {
  const quieto = puntuar({ fuerza: 0 });
  assert.equal(quieto.puesto, 8);
  assert.ok(quieto.carrera.tu.puntos <= -20 && quieto.carrera.tu.puntos % 20 === 0, 'solo pierde vueltas');
  assert.ok(quieto.carrera.terminada, 'no se espera para siempre a quien no llega');
  const bestia = puntuar({ nivel: 'globero', fuerza: 1.2 });
  assert.equal(bestia.puesto, 1);
  assert.ok(bestia.carrera.tu.ganadas > 0);
});

test('puntuación: más fuerza, mejor puesto, y con 23 y 60 vueltas también acaba', () => {
  const media = (fuerza, esprint) => [1, 2, 3, 4].reduce((suma, semilla) => suma + puntuar({ fuerza, esprint, semilla }).puesto, 0) / 4;
  assert.ok(media(1, 1.7) < media(0.8, 1.2));
  const larga = puntuar({ rivales: 23, vueltas: 60, fuerza: 0.9, esprint: 1.5 });
  assert.ok(larga.carrera.terminada);
  assert.equal(larga.carrera.esprint, 6);
  assert.equal(larga.orden.length, 24);
});
