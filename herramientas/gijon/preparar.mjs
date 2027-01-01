// Prepara el tramo realista de Gijón: por dónde va la carretera, los edificios con su planta de verdad, los árboles y el relieve de alrededor.
// Medidas en metros desde el centro de la rotonda de El Molinón: x al este, z al sur.
// Uso: node herramientas/gijon/preparar.mjs <carpeta con building.json (huella.py) y verde.json (foto.py)>
import { readFileSync, writeFileSync } from 'node:fs';
import { Carretera } from '../../js/mundo/carretera.js';

const raiz = new URL('../../', import.meta.url).pathname;
const trabajo = process.argv[2];
const traer = (n) => { const f = JSON.parse(readFileSync(`${raiz}carreteras/${n}.json`)); const b = readFileSync(`${raiz}carreteras/${f.bruto}`); return new Carretera(f, b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); };
const [pola, villa, aviles] = ['gijon-la-pola', 'gijon-la-villa', 'vuelta-pravia'].map(traer);
const centro = (v) => v.rotondas.find((r) => r.nombre === 'El Molinón');
const r1 = (v) => Math.round(v * 10) / 10;
const r2 = (v) => Math.round(v * 100) / 100;

// ---------- Por dónde se rueda ----------
const PASO = 4;
const linea = (via, desde, hasta) => { const c = centro(via); return Array.from({ length: Math.floor((hasta - desde) / PASO) + 1 }, (_, i) => { const p = via.punto(desde + i * PASO); return [p.x - c.x, p.z - c.z, p.y]; }); };
/** Sigue recto por donde iba, a la misma altura. */
const seguir = (p, metros) => { const [a, b] = p.slice(-2); const l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let k = PASO; k <= metros; k += PASO) p.push([b[0] + ((b[0] - a[0]) / l) * k, b[1] + ((b[1] - a[1]) / l) * k, b[2]]); return p; };
const atras = Math.floor(pola.detras.largo / PASO) * PASO;
const TUNEL = 72;
const eje = seguir(linea(pola, -atras, (pola.ficha.salto) * pola.paso), TUNEL + 110);
const infanzon = linea(villa, centro(villa).s[1] + 4, centro(villa).s[1] + 420);
const aAviles = seguir(linea(aviles, 2228, aviles.ficha.salto * aviles.paso), TUNEL + 60);

// ---------- Edificios ----------
const KX = Math.cos((43.45 * Math.PI) / 180) * 111320;
const aRel = ([lon, lat]) => [(lon + 5.685) * KX - 3748.8, (43.45 - lat) * 111000 + 9683.6];
const rumbo = eje.map((p, i) => { const [a, b] = [eje[Math.max(0, i - 1)], eje[Math.min(eje.length - 1, i + 1)]]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; });
/** Metro de la ruta y lado (a la derecha, positivo) de un sitio. */
function sitio(x, z) {
  let [d, k] = [Infinity, 0];
  eje.forEach((p, i) => { const q = Math.hypot(p[0] - x, p[1] - z); if (q < d) { d = q; k = i; } });
  const [tx, tz] = rumbo[k];
  const [dx, dz] = [x - eje[k][0], z - eje[k][1]];
  return { s: k * PASO - atras + dx * tx + dz * tz, l: -dx * tz + dz * tx, d, t: [tx, tz] };
}
const area = (p) => p.reduce((s, [x, z], i) => { const [a, b] = p[(i + 1) % p.length]; return s + (x * b - a * z) / 2; }, 0);
function aligerar(p, tope) {
  const corta = (a, b) => {
    let [m, k] = [0, -1];
    for (let i = a + 1; i < b; i += 1) { const [ax, az] = p[a]; const [bx, bz] = p[b % p.length]; const l = Math.hypot(bx - ax, bz - az); const d = l < 0.01 ? Math.hypot(p[i][0] - ax, p[i][1] - az) : Math.abs((p[i][0] - ax) * (bz - az) - (p[i][1] - az) * (bx - ax)) / l; if (d > m) { m = d; k = i; } }
    return m > tope ? [...corta(a, k), ...corta(k, b)] : [p[a]];
  };
  return corta(0, p.length);
}
const verde = JSON.parse(readFileSync(`${trabajo}/verde.json`));
const todos = [];
for (const b of JSON.parse(readFileSync(`${trabajo}/building.json`))) for (const anillo of b.g.type === 'Polygon' ? [b.g.coordinates[0]] : b.g.coordinates.map((c) => c[0])) {
  let p = anillo.slice(0, -1).map(aRel);
  if (p.length < 3) continue;
  if (area(p) < 0) p.reverse();
  const a = area(p);
  const c = [0, 1].map((e) => p.reduce((s, q) => s + q[e], 0) / p.length);
  const q = sitio(...c);
  if (a < 30 || q.d > 1000 || (q.d > 420 && a < 180)) continue;
  p = aligerar(p, q.d < 90 ? 0.5 : 1.4);
  if (p.length < 3) continue;
  const nombre = b.names?.primary ?? b.names ?? '';
  const [lon, lat] = anillo[0];
  todos.push({ p, a, c, q, h: b.height ?? (b.num_floors ? b.num_floors * 3.05 + 1.2 : null), plantas: b.num_floors, nombre: String(nombre), clase: b.class ?? '', original: [lon, lat] });
}
// Sin altura en los datos: la de los de al lado, según lo que ocupa
const conoce = todos.filter((b) => b.h);
for (const b of todos) if (!b.h) {
  const cerca = conoce.map((o) => [Math.hypot(o.c[0] - b.c[0], o.c[1] - b.c[1]), o.h]).sort((x, y) => x[0] - y[0]).slice(0, 5);
  b.h = cerca.map((x) => x[1]).sort((x, y) => x - y)[2];
  if (b.a < 70) b.h = Math.min(b.h, 7);
}
/** Lo que se hace a mano, o no cabe donde va la carretera del juego. */
const FUERA = /San Pedro|Pescadería|Infogijón|Escalerona|Estadio|Molinón/;
/** El frente del Muro no baja de cinco plantas: los datos traen alguna altura de la azotea más baja. */
const frente = (s) => (s < 62 ? 8.6 : s < 205 ? 9 : s < 420 ? 13 : s < 608 ? 9.6 : s < 1600 ? 19 : 13);
const salen = [];
const TUNELES = [eje.filter((_, i) => i * PASO - atras > 2235), aAviles];
for (const b of todos) {
  if (FUERA.test(b.nombre)) continue;
  const { s } = b.q;
  const lados = b.p.map(([x, z]) => sitio(x, z));
  if (TUNELES.some((t) => t.some(([x, z]) => Math.hypot(x - b.c[0], z - b.c[1]) < 26 + Math.sqrt(b.a) / 2))) continue;
  if (Math.hypot(b.c[0] - 105, b.c[1] - 75) < 75) continue; // el estadio, aparte
  if (infanzon.some(([x, z]) => b.p.some(([u, v]) => Math.hypot(u - x, v - z) < 9))) continue;
  const minimo = Math.min(...lados.map((q) => q.l));
  // Del lado del mar solo quedan los de Cimavilla y los de más allá del Piles
  if (b.q.l < 0 && s > -20 && s < 1600 && b.q.d < 400) continue;
  if (s > 1600 && s < 2260 && b.q.d < 60 && b.a < 400) continue;
  if (b.q.l > 0 && b.q.d < 120 && s > -60 && s < 1640) {
    const falta = frente(s) - minimo;
    if (falta > 0) { if (falta > 16) continue; const [tx, tz] = b.q.t; b.p = b.p.map(([x, z]) => [x - tz * falta, z + tx * falta]); b.movido = falta; }
  } else if (b.q.d < 120 && Math.min(...lados.map((q) => Math.abs(q.l))) < 7.5) continue;
  const primera = b.q.l > 0 && minimo < frente(s) + 9 && s > 0 && s < 1640 && b.a > 60;
  // Del metro 780 al 1.600 son todos torres de diez a catorce plantas: donde falta la altura, a ojo
  if (primera && s > 610) b.h = Math.max(b.h, s > 780 ? 31 + (todos.indexOf(b) % 4) * 3 : 22);
  salen.push({ ...b, primera });
}
const tejados = verde.tejados;
const estadio = todos.filter((b) => Math.hypot(b.c[0] - 105, b.c[1] - 75) < 75).sort((a, b) => b.a - a.a)[0].p.map((p) => p.map(r1));
const clave = (b) => b.original.map((v) => v.toFixed(6)).join();
const E = [];
let n = 0;
for (const b of salen.sort((x, y) => x.q.s - y.q.s)) {
  const t = tejados[clave(b)] ?? [150, 120, 105];
  const cerca = b.q.d < 180;
  E.push(b.p.length, Math.round(b.h * 10), Math.round(b.q.s), b.primera ? 1 : cerca ? 2 : 0, ...t, n += 1);
  for (const [x, z] of b.p) E.push(Math.round(x * 10), Math.round(z * 10));
}

// ---------- Árboles: en el parque, donde la foto es copa oscura ----------
const A = [];
for (const [x, z, talla, tono] of verde.copas) {
  const q = sitio(x, z);
  if (q.d < 7.5 || (q.s > 2236 && Math.abs(q.l) < 15) || infanzon.some(([u, v]) => Math.hypot(u - x, v - z) < 7) || aAviles.some(([u, v], i) => Math.hypot(u - x, v - z) < (i * PASO > 20 ? 15 : 7.5))) continue;
  if (q.s > 1600 && q.s < 2200 && q.l > 5.5 && q.l < 13.5) continue;
  A.push(Math.round(x * 10), Math.round(z * 10), talla, tono);
}

// ---------- Relieve de alrededor ----------
const [cp, cv] = [centro(pola), centro(villa)];
const cerca = { x: -4200, z: -3000, paso: 60, nx: 161, nz: 121 };
const lejos = { x: -24000, z: -6000, paso: 600, nx: 88, nz: 86 };
const dentro = (v, c, x, z) => { const m = v.ficha.cerca; return x + c.x > m.x + 60 && x + c.x < m.x + (m.nx - 2) * m.paso && z + c.z > m.z + 60 && z + c.z < m.z + (m.nz - 2) * m.paso; };
const alto = (x, z) => (dentro(pola, cp, x, z) ? pola.monte(x + cp.x, z + cp.z) : dentro(villa, cv, x, z) ? villa.monte(x + cv.x, z + cv.z) : pola.lejania(x + cp.x, z + cp.z));
const C = Int16Array.from({ length: cerca.nx * cerca.nz }, (_, k) => Math.round(alto(cerca.x + (k % cerca.nx) * 60, cerca.z + Math.floor(k / cerca.nx) * 60) * 10));
const L = Int16Array.from({ length: lejos.nx * lejos.nz }, (_, k) => Math.round(pola.lejania(lejos.x + (k % lejos.nx) * 600 + cp.x, lejos.z + Math.floor(k / lejos.nx) * 600 + cp.z)));

// ---------- A los archivos ----------
const trozos = {};
const partes = [];
let en = 0;
for (const [nombre, tipo, datos] of [['cerca', 'int16', C], ['lejos', 'int16', L], ['edificios', 'int16', Int16Array.from(E)], ['arboles', 'int16', Int16Array.from(A)], ['casas', 'int16', new Int16Array(0)], ['usos', 'uint8', Uint8Array.from(verde.usos)]]) {
  const b = Buffer.from(datos.buffer, datos.byteOffset, datos.byteLength);
  trozos[nombre] = [en, tipo, datos.length];
  const relleno = Buffer.alloc((4 - (b.length % 4)) % 4);
  partes.push(b, relleno);
  en += b.length + relleno.length;
}
const plano = (p) => p.flatMap(([x, z, y]) => [r2(x), r2(z), r2(y)]);
const ficha = {
  largo: (eje.length - 1) * PASO, atras, tunel: TUNEL, x: eje.map((p) => r2(p[0])), z: eje.map((p) => r2(p[1])), y: eje.map((p) => r2(p[2])),
  ramas: { infanzon: plano(infanzon), aviles: plano(aAviles) }, estadio, escaleras: pola.ficha.muro.escaleras.map(([, s]) => s), cerca, lejos, usos: verde.deUsos, trozos, autovia: [], otras: [], carteles: [], cartelesVuelta: [], sitios: [['Gijón', 0]],
  porMetro: pola.ficha.porMetro, tinte: { cerca: ['gijon_suelo.jpg', ...verde.foto], lejos: ['gijon_suelo.jpg', ...verde.foto] }, bruto: 'gijon.bin',
};
writeFileSync(`${raiz}carreteras/realista/gijon.json`, JSON.stringify(ficha));
writeFileSync(`${raiz}carreteras/realista/gijon.bin`, Buffer.concat(partes));
console.log({ largo: ficha.largo, atras, edificios: salen.length, primera: salen.filter((b) => b.primera).length, movidos: salen.filter((b) => b.movido).length, arboles: A.length / 4, bin: en, json: JSON.stringify(ficha).length });
for (const b of salen.filter((q) => q.primera)) console.log(Math.round(b.q.s), r1(b.q.l), 'h', r1(b.h), 'area', Math.round(b.a), b.movido ? `movido ${r1(b.movido)}` : '', b.nombre);
