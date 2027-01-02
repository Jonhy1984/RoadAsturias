// El sol, el tiempo de la calle y la nitidez que se queda quieta.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Ritmo } from '../demo/fuente/ritmo.js';
import { dondeSol } from '../js/mundo/sol.js';
import { aEstado, CIELOS, HORAS_DEL_DIA, NORMAL, PUNTOS, Tiempo } from '../js/mundo/tiempo.js';

const GRADO = 180 / Math.PI;
/** Una respuesta como las de Open-Meteo, con lo que cambie de un punto. */
const punto = ({ t = 12.1, code = 53, nubes = 100, cae = 0.5, nieve = 0, ve = 5400, siente = t, luego = [] } = {}) => ({
  current: { interval: 900, temperature_2m: t, apparent_temperature: siente, precipitation: cae, weather_code: code, cloud_cover: nubes, wind_speed_10m: 3.8 },
  hourly: { snow_depth: [nieve, nieve], visibility: [ve, ve], precipitation: [cae, cae, ...luego.map(() => 0)], weather_code: [code, code, ...luego] },
});
const responde = (lista) => async () => ({ ok: true, json: async () => lista });
const con = (lista, hora = '2027-01-02T12:30:00Z') => new Tiempo({ ahora: () => new Date(hora), traer: responde(lista) });
const todos = (q) => PUNTOS.map(() => punto(q));

test('el sol sale, se pone y va por el sur a su hora en Gijón', () => {
  const medio = dondeSol(new Date('2027-01-02T12:26:00Z'));
  assert.ok(Math.abs(medio.alto * GRADO - 23.6) < 0.6 && Math.abs(medio.giro) < 0.03);
  assert.ok(Math.abs(dondeSol(new Date('2027-06-21T12:25:00Z')).alto * GRADO - 69.9) < 0.6);
  assert.ok(Math.abs(dondeSol(new Date('2027-01-02T16:53:00Z')).alto * GRADO) < 1.2); // se pone
  assert.ok(dondeSol(new Date('2027-01-02T09:30:00Z')).giro > 0.4); // por la mañana, al este
  assert.ok(dondeSol(new Date('2027-01-02T23:00:00Z')).alto < -0.8);
});

test('lo que cuenta el servicio se vuelve lluvia, niebla, nieve o calor', () => {
  const orbayu = aEstado(punto());
  assert.ok(orbayu.lluvia > 0.1 && orbayu.lluvia < 0.4 && orbayu.nieva === 0 && orbayu.mojado > 0.5 && orbayu.nubes === 1);
  assert.ok(aEstado(punto({ code: 65 })).lluvia > 0.9);
  assert.ok(aEstado(punto({ code: 45, cae: 0 })).niebla > 0.6);
  assert.ok(aEstado(punto({ code: 0, cae: 0, ve: 400 })).niebla > 0.6);
  assert.equal(aEstado(punto({ code: 0, cae: 0, t: 34, siente: 38 })).calor, 1);
  assert.deepEqual(Object.keys(NORMAL).filter((c) => !(c in orbayu)), []);
});

test('nieva según lo que hace a esa altura, no en el valle', () => {
  const arriba = aEstado(punto({ code: 61, t: -0.5, nieve: 0.2 }), 336);
  assert.ok(arriba.nieva > 0 && arriba.lluvia === 0 && arriba.nevado === 1);
  const abajo = aEstado(punto({ code: 73, t: 8, nieve: 0.2 }), 6);
  assert.ok(abajo.lluvia > 0 && abajo.nieva === 0 && abajo.nevado === 0);
});

test('subiendo La Madera se va de un tiempo a otro poco a poco', async () => {
  const lista = PUNTOS.map((p) => (p.zona === 'madera' && p.alto > 300 ? punto({ code: 73, t: -1, nieve: 0.1 }) : punto({ code: 3, cae: 0, t: 5 })));
  const t = con(lista);
  await t.preguntar();
  assert.equal(t.enElSitio('gijon', 0).nevado, 0);
  const [pie, media, cima] = [-6400, -1500, 50].map((z) => t.enElSitio('madera', z).nevado);
  assert.ok(pie === 0 && media > 0.3 && media < 0.7 && cima === 1);
  t.empezar('gijon', 0);
  t.mover(0.1, 'madera', 50);
  assert.ok(t.estado.nevado < 0.1);
  for (let k = 0; k < 600; k += 1) t.mover(0.1, 'madera', 50);
  assert.ok(t.estado.nevado > 0.98);
});

test('sin internet, o con una respuesta rara, un día normal con el sol en su sitio', async () => {
  for (const traer of [async () => { throw new TypeError('Failed to fetch'); }, async () => ({ ok: false, status: 503 }), responde([{}]), responde(PUNTOS.map(() => ({ current: {} })))]) {
    const apuntes = [];
    const t = new Tiempo({ ahora: () => new Date('2027-01-02T12:30:00Z'), traer, registrar: (q) => apuntes.push(q) });
    await t.preguntar();
    const e = t.empezar('gijon', 0);
    assert.deepEqual(Object.fromEntries(Object.keys(NORMAL).map((c) => [c, e[c]])), { ...NORMAL });
    assert.ok(e.alto > 0.3);
    assert.match(apuntes[0], /no llega/);
  }
});

test('no se pregunta más de la cuenta ni se manda nada del que rueda', async () => {
  const urls = [];
  let hora = Date.parse('2027-01-02T12:00:00Z');
  const t = new Tiempo({ ahora: () => new Date(hora), traer: async (u) => { urls.push(u); return { ok: true, json: async () => todos() }; } });
  await Promise.all([t.preguntar(), t.preguntar()]);
  await t.preguntar();
  assert.equal(urls.length, 1);
  hora += 16 * 60000;
  await t.preguntar();
  assert.equal(urls.length, 2);
  const de = new URL(urls[0]).searchParams;
  assert.equal(de.get('latitude').split(',').length, PUNTOS.length);
  assert.deepEqual([...de.keys()].sort(), ['current', 'elevation', 'forecast_hours', 'hourly', 'latitude', 'longitude', 'past_hours', 'wind_speed_unit']);
  t.pide = { modo: 'yo', hora: 'noche', cielo: 'nieve' };
  hora += 1e8;
  await t.preguntar();
  assert.equal(urls.length, 2);
});

test('elegido a mano, sale lo pedido y se sabe si hay que volver a montar', async () => {
  const t = con(todos());
  t.pide = { modo: 'yo', hora: 'noche', cielo: 'lluvia' };
  const e = t.empezar('gijon', 0);
  assert.ok(e.alto === HORAS_DEL_DIA.noche && e.lluvia === CIELOS.lluvia.lluvia && e.noche && e.moja);
  const montada = t.foto();
  assert.ok(t.vale(montada));
  t.pide = { modo: 'yo', hora: 'noche', cielo: 'sol' };
  t.empezar('gijon', 0);
  assert.ok(t.vale(montada)); // el cielo se cambia sin volver a montar
  t.pide = { modo: 'yo', hora: 'dia', cielo: 'sol' };
  t.empezar('gijon', 0);
  assert.ok(!t.vale(montada));
  assert.equal(t.estado.noche, false);
});

test('por la tarde de invierno ya se monta con la noche, y de día en verano no', async () => {
  const tarde = con(todos({ code: 0, cae: 0, nubes: 0 }), '2027-01-02T15:30:00Z');
  await tarde.preguntar();
  assert.equal(tarde.empezar('gijon', 0).noche, true);
  const verano = con(todos({ code: 0, cae: 0, nubes: 0 }), '2027-06-21T10:00:00Z');
  await verano.preguntar();
  assert.deepEqual([verano.empezar('gijon', 0).noche, verano.estado.moja], [false, false]);
});

/** Media hora rodando con una carretera que a ratos pesa más. @returns cuántas veces cambia la nitidez en cada mitad */
function rodar(cuesta, minutos = 30) {
  const ritmo = new Ritmo(30);
  const cambios = [0, 0];
  for (let t = 0; t < minutos * 60000;) {
    const trabajo = cuesta(ritmo.escala, t);
    const ms = Math.max(1000 / 30, trabajo);
    t += ms;
    if (ritmo.imagen(ms, trabajo)) cambios[t < minutos * 30000 ? 0 : 1] += 1;
  }
  return { ritmo, cambios };
}
test('la nitidez se queda quieta aunque la carretera pese a ratos', () => {
  const baila = rodar((e, t) => (6 + 26 * e ** 2) * (1 + 0.22 * Math.sin(t / 9000)) + (Math.floor(t / 700) % 9 === 0 ? 7 : 0));
  assert.ok(baila.cambios[0] + baila.cambios[1] <= 14, `cambia ${baila.cambios} veces`);
  assert.ok(baila.ritmo.escala >= 0.6);
  const justo = rodar((e) => (e > 0.86 ? 45 : 12)); // solo falla al subir del todo
  assert.ok(justo.cambios[1] <= 2, `cambia ${justo.cambios} veces`);
});
