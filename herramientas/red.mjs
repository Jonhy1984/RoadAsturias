// Escribe carreteras/red/red.json, la red que deja elegir en las rotondas, a partir de todas las fichas de carreteras/,
// y pone en las señales de antes de cada rotonda las mismas flechas que salen en el cuadro de elegir.
// Hay que pasarlo cada vez que se añade o se cambia una carretera. Uso: npm run red
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { Carretera } from '../js/mundo/carretera.js';
import { Red, giroDe, tramosDe } from '../js/mundo/red.js';
import { rumbosDe } from '../js/mundo/rumbos.js';
import { girar, giroDelSalto, seSalta } from '../js/mundo/salto.js';
import { desnivel } from '../js/salidas/modelo.js';

const carpeta = new URL('../carreteras/', import.meta.url);
const derecho = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const PUNTA = 3500; // metros, lo que cabe en el minimapa al empezar a verse la rotonda
const redondo = (n, d = 0) => Math.round(n * 10 ** d) / 10 ** d;

export function leer(archivo) {
  const ficha = JSON.parse(readFileSync(new URL(`${archivo}.json`, carpeta)));
  const bruto = readFileSync(new URL(ficha.bruto, carpeta));
  return new Carretera(ficha, bruto.buffer.slice(bruto.byteOffset, bruto.byteOffset + bruto.length));
}

/** Por dónde sale el camino de su rotonda y qué pone la flecha de esa salida. */
function salida(via, { s, rotonda }) {
  if (!rotonda) return { angulo: null, rotulo: null };
  const p = via.punto(s);
  const angulo = Math.atan2(p.z - rotonda.z, p.x - rotonda.x);
  const cual = via.rotondas.indexOf(rotonda);
  const [cerca] = (via.ficha.flechas ?? []).filter((f) => f[1] === cual)
    .map(([nombre, , a]) => ({ nombre, lejos: Math.abs(derecho(a - angulo)) })).sort((a, b) => a.lejos - b.lejos);
  return { angulo, rotulo: cerca?.lejos < 0.25 ? cerca.nombre : null };
}

/** Los puntos que bastan para que la línea no se separe de la buena más de «margen» metros. */
function aligerar(puntos, margen) {
  const [a, b] = [puntos[0], puntos.at(-1)];
  const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
  const separado = ([x, z]) => {
    const t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)));
    return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t);
  };
  let peor = 0;
  puntos.forEach((p, i) => { if (separado(p) > separado(puntos[peor])) peor = i; });
  if (separado(puntos[peor]) <= margen) return [a, b];
  return [...aligerar(puntos.slice(0, peor + 1), margen), ...aligerar(puntos.slice(peor), margen).slice(1)];
}

/** Cómo sale el camino de esa punta hacia la otra, para el minimapa. */
function punta(via, { s, rotonda }, hasta) {
  if (!rotonda) return null;
  const va = Math.sign(hasta - s);
  const primero = via.punto(s);
  const puntos = [[primero.x - rotonda.x, primero.z - rotonda.z]];
  let [antes, giro] = [primero, 0];
  for (let m = 5; m <= Math.min(PUNTA, Math.abs(hasta - s)); m += 5) {
    const p = via.punto(s + va * m);
    // En un túnel la carretera salta a otro sitio y mira hacia otro lado: se cose recta, y lo de detrás sale girado
    const salta = seSalta(antes, p, 5);
    const [dx, dz] = girar(salta ? [va * Math.sin(antes.rumbo) * 5, va * Math.cos(antes.rumbo) * 5] : [p.x - antes.x, p.z - antes.z], giro);
    const [x, z] = puntos.at(-1);
    puntos.push([x + dx, z + dz]);
    if (salta) giro -= giroDelSalto(antes, p);
    antes = p;
  }
  return aligerar(puntos, 2).flat().map((n) => Math.round(n));
}

export function hacerRed() {
  const caminos = [];
  const vias = readdirSync(carpeta).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5))
    .map((archivo) => ({ archivo, via: leer(archivo) })).sort((a, b) => a.via.largo - b.via.largo);
  for (const { archivo, via } of vias) {
    for (const puntas of tramosDe(via)) {
      const metros = puntas[1].s - puntas[0].s;
      const medio = via.punto((puntas[0].s + puntas[1].s) / 2);
      // Cada ficha tiene su propio cero: se compara por dónde cae la mitad vista desde la rotonda de una punta
      const desde = puntas.map(({ rotonda }) => rotonda && [medio.x - rotonda.x, medio.z - rotonda.z]);
      const igual = (a, b) => Boolean(a && b) && Math.hypot(a[0] - b[0], a[1] - b[1]) < 150;
      const mismo = (c) => Math.abs(c.metros - metros) < 250;
      const [de, a] = puntas.map((p) => p.nombre);
      const recto = caminos.find((c) => c.de === de && c.a === a && mismo(c) && (igual(c.medio[0], desde[0]) || igual(c.medio[1], desde[1])));
      const alReves = de !== a && caminos.find((c) => c.de === a && c.a === de && mismo(c) && (igual(c.medio[0], desde[1]) || igual(c.medio[1], desde[0])));
      const [s0, s1] = puntas.map((p) => redondo(p.s, 1));
      if (recto || alReves) {
        const c = recto || alReves;
        c.fichas.push(recto ? [archivo, s0, s1] : [archivo, s1, s0]);
        const rotulos = puntas.map((p) => salida(via, p).rotulo);
        if (!recto) rotulos.reverse();
        c.rotulos = c.rotulos.map((r, i) => r ?? rotulos[i]);
        continue;
      }
      const [x, y] = puntas.map((p) => salida(via, p));
      const alturas = [];
      for (let s = puntas[0].s; s <= puntas[1].s; s += 10) alturas.push(via.punto(s).y);
      caminos.push({
        de, a, metros: Math.round(metros), sube: desnivel(alturas), baja: desnivel(alturas.reverse()),
        rotulos: [x.rotulo, y.rotulo], angulos: [x.angulo, y.angulo].map((n) => (n === null ? null : redondo(n, 3))),
        pasa: via.ficha.sitios.filter(([n, s]) => s > puntas[0].s + 300 && s < puntas[1].s - 300 && !puntas.some((p) => p.nombre === n)).map(([n]) => n),
        fichas: [[archivo, s0, s1]], puntas: [punta(via, puntas[0], puntas[1].s), punta(via, puntas[1], puntas[0].s)], medio: desde,
      });
    }
  }
  return { caminos: caminos.map(({ medio, ...c }) => c) };
}

/** Una línea por camino, para que en GitHub se vea qué cambia. */
export const enTexto = ({ caminos }) => `{"caminos":[\n${caminos.map((c) => JSON.stringify(c)).join(',\n')}\n]}\n`;

/** Los paneles de una carretera con las flechas del cuadro de elegir, y en su mismo orden. */
export function panelesDe({ ficha, rotondas }, red) {
  return (ficha.paneles ?? []).map(([x, z, rumbo, destinos]) => {
    const lejos = (r) => Math.hypot(r.x - x, r.z - z);
    const rotonda = rotondas.reduce((a, b) => (lejos(b) < lejos(a) ? b : a));
    const suyo = Math.atan2(z - rotonda.z, x - rotonda.x);
    const separa = (o, angulo) => Math.abs(derecho(o.camino.angulos[o.vuelve ? 1 : 0] - angulo));
    const haciaAlli = (opciones, angulo) => opciones.reduce((a, b) => (separa(b, angulo) < separa(a, angulo) ? b : a));
    // Se llega por la carretera que tiene el panel al lado
    const viene = haciaAlli(red.opciones(rotonda.nombre), suyo);
    const abiertas = red.opciones(rotonda.nombre, { ...viene, vuelve: !viene.vuelve }).filter((o) => !o.atras);
    const salidas = [...abiertas];
    const nuevos = destinos.map(([nombre]) => {
      // La misma salida se puede llamar de otra manera en otra carretera: se busca por dónde está su flecha
      const [, , angulo] = ficha.flechas.find((f) => f[0] === nombre && rotondas[f[1]] === rotonda);
      let salida = haciaAlli(abiertas, angulo);
      if (separa(salida, angulo) > 0.25) {
        // Una salida cerrada, como la de Oviedo en Granda: no está en el cuadro, pero sí en la señal
        salida = { giro: giroDe(angulo - viene.camino.angulos[viene.vuelve ? 1 : 0] - Math.PI) };
        salidas.push(salida);
      }
      return [nombre, salida];
    });
    salidas.sort((a, b) => a.giro - b.giro);
    const flechas = rumbosDe(salidas.map((o) => o.giro));
    const puestos = nuevos.map(([nombre, salida]) => [nombre, redondo(flechas[salidas.indexOf(salida)], 4)]);
    return [x, z, rumbo, puestos.sort((a, b) => a[1] - b[1])];
  });
}

if (process.argv[1] === new URL(import.meta.url).pathname) {
  const red = hacerRed();
  writeFileSync(new URL('red/red.json', carpeta), enTexto(red));
  console.log(`${red.caminos.length} caminos entre ${new Set(red.caminos.flatMap((c) => [c.de, c.a])).size} sitios`);
  for (const archivo of readdirSync(carpeta).filter((f) => f.endsWith('.json'))) {
    // Se cambia solo ese trozo del archivo, para que en GitHub se vea qué cambia
    const texto = readFileSync(new URL(archivo, carpeta), 'utf8');
    const via = leer(archivo.slice(0, -5));
    writeFileSync(new URL(archivo, carpeta), texto.replace(/"paneles":\[.*?\]\]\]\]/, `"paneles":${JSON.stringify(panelesDe(via, new Red(red)))}`));
  }
}
