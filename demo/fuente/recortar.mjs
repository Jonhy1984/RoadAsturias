// Saca de la carretera de Ribadesella el tramo de la demo y lo deja en demo/sella.json y demo/sella.bin.
// Uso, desde la raíz: node demo/fuente/recortar.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const [DESDE, HASTA] = [27600, 31000]; // metros de la carretera entera
const [OX, OZ] = [28200, 3000]; // el nuevo centro. Múltiplos de 120, para que casen las rejillas del terreno
const CERCA = 4200; // metros de monte alrededor
const LEJOS = 30000;

const ficha = JSON.parse(readFileSync('carreteras/vuelta-ribadesella.json'));
const bruto = readFileSync(`carreteras/${ficha.bruto}`);
const tipos = { int16: Int16Array, uint8: Uint8Array };
const datos = Object.fromEntries(Object.entries(ficha.trozos).map(([n, [inicio, tipo, cuantos]]) => {
  const { BYTES_PER_ELEMENT: b } = tipos[tipo];
  return [n, new tipos[tipo](bruto.buffer.slice(bruto.byteOffset + inicio, bruto.byteOffset + inicio + cuantos * b))];
}));
const redondo = (n, d = 2) => Number(n.toFixed(d));
const paso = ficha.largo / (ficha.x.length - 1);
const [i0, i1] = [Math.round(DESDE / paso), Math.round(HASTA / paso)];
const trozo = (lista, menos = 0) => lista.slice(i0, i1 + 1).map((v) => redondo(v - menos));

function rejilla(nombre, radio) {
  const { x, z, paso: p, nx, nz } = ficha[nombre];
  const [a0, a1] = [Math.max(0, Math.ceil((OX - radio - x) / p)), Math.min(nx - 1, Math.floor((OX + radio - x) / p))];
  const [b0, b1] = [Math.max(0, Math.ceil((OZ - radio - z) / p)), Math.min(nz - 1, Math.floor((OZ + radio - z) / p))];
  const [mx, mz] = [a1 - a0 + 1, b1 - b0 + 1];
  const d = new datos[nombre].constructor(mx * mz);
  for (let j = 0; j < mz; j += 1) for (let i = 0; i < mx; i += 1) d[j * mx + i] = datos[nombre][(b0 + j) * nx + a0 + i];
  return [{ x: x + a0 * p - OX, z: z + b0 * p - OZ, paso: p, nx: mx, nz: mz }, d];
}
function casas(nombre, radio) {
  const d = [];
  const m = ficha.porMetro;
  for (let i = 0; i < datos[nombre].length; i += 6) {
    const [x, z, ...resto] = datos[nombre].slice(i, i + 6);
    if (Math.hypot(x / m - OX, z / m - OZ) < radio) d.push(x - OX * m, z - OZ * m, ...resto);
  }
  return Int16Array.from(d);
}

const [cerca, dCerca] = rejilla('cerca', CERCA);
const [lejos, dLejos] = rejilla('lejos', LEJOS);
const [usos, dUsos] = rejilla('usos', CERCA);
const partes = { cerca: dCerca, lejos: dLejos, casas: casas('casas', 2600), fondo: casas('fondo', CERCA), usos: dUsos };
const trozos = {};
let sitio = 0;
for (const [n, d] of Object.entries(partes)) {
  trozos[n] = [sitio, d instanceof Uint8Array ? 'uint8' : 'int16', d.length];
  sitio += d.byteLength;
}
const bin = Buffer.concat(Object.values(partes).map((d) => Buffer.from(d.buffer, d.byteOffset, d.byteLength)));
const dentro = ([, s]) => s > DESDE && s < HASTA;
const lejosDe = (x, z) => Math.hypot(x - OX, z - OZ);
const nueva = {
  largo: (i1 - i0) * paso, x: trozo(ficha.x, OX), z: trozo(ficha.z, OZ), y: trozo(ficha.y), porMetro: ficha.porMetro,
  rotondas: [], autovia: [], sitios: [['A la vera del Sella', 0]], cerca, lejos, usos, trozos, bruto: 'sella.bin',
  otras: ficha.otras.filter(([, x, z]) => lejosDe(x, z) < 2600).map(([a, ...p]) => [a, ...p.map((v, i) => redondo(v - (i % 2 ? OZ : OX), 1))]),
  rios: ficha.rios.map((r) => ({ nombre: r.nombre, p: r.p.filter(([x, z]) => lejosDe(x, z) < 3000).map(([x, z, a, y]) => [redondo(x - OX, 1), redondo(z - OZ, 1), a, y]) })),
  carteles: ficha.carteles.filter(dentro).map(([n, s]) => [n, s - DESDE]), cartelesVuelta: ficha.cartelesVuelta.filter(dentro).map(([n, s]) => [n, s - DESDE]),
};
writeFileSync('demo/sella.json', JSON.stringify(nueva));
writeFileSync('demo/sella.bin', bin);
console.log(`demo/sella.json ${Math.round(JSON.stringify(nueva).length / 1024)} KB, demo/sella.bin ${Math.round(bin.length / 1024)} KB, ${partes.casas.length / 6} casas, ${nueva.otras.length} calles`, nueva.carteles, nueva.cartelesVuelta);
