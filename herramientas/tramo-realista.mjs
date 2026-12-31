// Saca de la carretera del bucle de Cangas el tramo que se dibuja en realista, de la rotonda de Arriondas a la de Cangas de Onís.
// Lo deja en carreteras/realista/, aparte de las demás para que la red de rodar libre no lo vea: ya tiene esa carretera.
// Uso, desde la raíz: node herramientas/tramo-realista.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const NOMBRE = 'arriondas-cangas';
const [DESDE, HASTA] = [7892, 516]; // metros de la carretera entera, y se va hacia atrás: de Arriondas a Cangas
const [OX, OZ] = [16320, 8760]; // el nuevo centro. Múltiplos de 120, para que casen las rejillas del terreno
const [CERCA, LEJOS] = [5400, 30000]; // metros de monte alrededor

const ficha = JSON.parse(readFileSync('carreteras/bucle-cangas.json'));
const bruto = readFileSync(`carreteras/${ficha.bruto}`);
const tipos = { int16: Int16Array, uint8: Uint8Array };
const datos = Object.fromEntries(Object.entries(ficha.trozos).map(([n, [inicio, tipo, cuantos]]) => {
  const { BYTES_PER_ELEMENT: b } = tipos[tipo];
  return [n, new tipos[tipo](bruto.buffer.slice(bruto.byteOffset + inicio, bruto.byteOffset + inicio + cuantos * b))];
}));
const redondo = (n, d = 2) => Number(n.toFixed(d));
const paso = ficha.largo / (ficha.x.length - 1);
const [i0, i1] = [DESDE, HASTA].map((s) => Math.round(s / paso));
const largo = (i0 - i1) * paso;
const alReves = (lista, menos = 0) => lista.slice(i1, i0 + 1).reverse().map((v) => redondo(v - menos));
const metro = (s) => i0 * paso - s;

function rejilla(nombre, radio) {
  const { x, z, paso: p, nx, nz } = ficha[nombre];
  const [a0, a1] = [Math.max(0, Math.ceil((OX - radio - x) / p)), Math.min(nx - 1, Math.floor((OX + radio - x) / p))];
  const [b0, b1] = [Math.max(0, Math.ceil((OZ - radio - z) / p)), Math.min(nz - 1, Math.floor((OZ + radio - z) / p))];
  const [mx, mz] = [a1 - a0 + 1, b1 - b0 + 1];
  const d = new datos[nombre].constructor(mx * mz);
  for (let j = 0; j < mz; j += 1) for (let i = 0; i < mx; i += 1) d[j * mx + i] = datos[nombre][(b0 + j) * nx + a0 + i];
  return [{ x: x + a0 * p - OX, z: z + b0 * p - OZ, paso: p, nx: mx, nz: mz }, d];
}
const alTramo = (x, z) => { let d = Infinity; for (let i = i1; i <= i0; i += 5) d = Math.min(d, Math.hypot(ficha.x[i] - x, ficha.z[i] - z)); return d; };
function casas(nombre, radio) {
  const d = [];
  const m = ficha.porMetro;
  for (let i = 0; i < datos[nombre].length; i += 6) {
    const [x, z, ...resto] = datos[nombre].slice(i, i + 6);
    if (alTramo(x / m, z / m) < radio) d.push(x - OX * m, z - OZ * m, ...resto);
  }
  return Int16Array.from(d);
}
/** Lo que sigue de la carretera entera pasadas las rotondas, como una calle más: que no se acabe en nada. */
const sigue = (a, b) => { const p = [7]; for (let i = Math.round(a / paso); i <= Math.round(b / paso); i += 3) p.push(redondo(ficha.x[i] - OX, 1), redondo(ficha.z[i] - OZ, 1)); return p; };

const [cerca, dCerca] = rejilla('cerca', CERCA);
const [lejos, dLejos] = rejilla('lejos', LEJOS);
const [usos, dUsos] = rejilla('usos', CERCA);
const partes = { cerca: dCerca, lejos: dLejos, casas: casas('casas', 420), fondo: casas('fondo', 2500), usos: dUsos };
const trozos = {};
let sitio = 0;
for (const [n, d] of Object.entries(partes)) {
  trozos[n] = [sitio, d instanceof Uint8Array ? 'uint8' : 'int16', d.length];
  sitio += d.byteLength;
}
const bin = Buffer.concat(Object.values(partes).map((d) => Buffer.from(d.buffer, d.byteOffset, d.byteLength)));
const dentro = ([, s]) => s > HASTA + 60 && s < DESDE - 60;
const [cangas, arriondas] = ficha.rotondas;
const cual = { 1: 0, 0: 1 }; // las rotondas también van del revés
const cercaDe = ([x, z]) => [cangas, arriondas].some((r) => Math.hypot(r.x - x, r.z - z) < 90);
const rotonda = ({ s, ...r }, nuevo) => ({ ...r, x: redondo(r.x - OX, 1), z: redondo(r.z - OZ, 1), s: nuevo });
const nueva = {
  largo, x: alReves(ficha.x, OX), z: alReves(ficha.z, OZ), y: alReves(ficha.y), porMetro: ficha.porMetro,
  red: ['bucle-cangas', redondo(i0 * paso, 1)], // qué carretera de la red es, y desde qué metro va hacia atrás
  bucle: true, realista: true, // al volver a la primera rotonda se da la vuelta y se sigue
  rotondas: [rotonda(arriondas, [0, 5]), rotonda(cangas, [largo - 5, largo])], autovia: [],
  sitios: [['Arriondas', 60], ['Villanueva', redondo(metro(ficha.cartelesVuelta.find(([n]) => n === 'Villanueva')[1]), 0)]],
  destino: 'Cangas de Onís', regreso: 'Arriondas',
  cerca, lejos, usos, trozos, bruto: `realista/${NOMBRE}.bin`,
  otras: [...ficha.otras.filter(([, ...p]) => { for (let i = 0; i < p.length; i += 2) if (alTramo(p[i], p[i + 1]) < 420) return true; return false; }).map(([a, ...p]) => [a, ...p.map((v, i) => redondo(v - (i % 2 ? OZ : OX), 1))]),
    sigue(160, 460), sigue(7974, 8500), sigue(ficha.largo - 400, ficha.largo - 28)],
  rios: ficha.rios.map((r) => ({ nombre: r.nombre, p: r.p.filter(([x, z]) => alTramo(x, z) < 1600).map(([x, z, a, y]) => [redondo(x - OX, 1), redondo(z - OZ, 1), a, y]) })),
  // Yendo al revés, los carteles de la vuelta son los de la ida
  // El de Cangas no viene en la ficha: cae pegado a la rotonda. Va donde empiezan las casas
  carteles: [...ficha.cartelesVuelta.filter(dentro).map(([n, s]) => [n, redondo(metro(s), 0)]).reverse(), ['Cangas de Onís', 6780]],
  cartelesVuelta: ficha.carteles.filter(dentro).map(([n, s]) => [n, redondo(metro(s), 0)]).reverse(),
  flechas: ficha.flechas.filter(([, r]) => r in cual).map(([n, r, a, x, z]) => [n, cual[r], a, redondo(x - OX, 1), redondo(z - OZ, 1)]),
  paneles: ficha.paneles.filter(cercaDe).map(([x, z, ...p]) => [redondo(x - OX, 1), redondo(z - OZ, 1), ...p]),
  nombre: 'Arriondas – Cangas de Onís',
};
writeFileSync(`carreteras/realista/${NOMBRE}.json`, JSON.stringify(nueva));
writeFileSync(`carreteras/realista/${NOMBRE}.bin`, bin);
console.log(`${Math.round(largo)} m, ficha ${Math.round(JSON.stringify(nueva).length / 1024)} KB, datos ${Math.round(bin.length / 1024)} KB, ${partes.casas.length / 6} casas, ${nueva.otras.length} calles, río de ${nueva.rios[0].p.length} puntos`, nueva.carteles, nueva.cartelesVuelta, nueva.flechas, nueva.sitios, nueva.paneles);
