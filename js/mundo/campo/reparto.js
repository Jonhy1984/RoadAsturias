// Dónde va la vida de la orilla en cada carretera: merenderos, gasolineras, polígonos, animales, sendas y peregrinos. Solo números.
// Siempre sale igual en la misma carretera. Cada cosa busca su terreno: el ganado, praos; los polígonos, llano y a las afueras; las fieras, monte sin casas.
import { casaDe } from '../casa/datos.js';
import { Rejilla } from '../carretera.js';
import { subidas } from '../cimas.js';
import { cabe, monumentosDe, punto, senales, suelto } from '../lugar/sitios.js';
import { parajesDe } from '../parajes/sitios.js';
import { puertosDe } from '../puertos.js';
import { vecinosDe } from '../vecinos/sitios.js';

const [PRAU, BOSQUE, PUEBLO, MATORRAL, CULTIVO] = [0, 1, 2, 3, 4];
const ABIERTO = [PRAU, MATORRAL, CULTIVO];

/**
 * Lo que necesita su explanada: [ancho, fondo, alto], cada cuántos metros sale uno, cuántos como mucho, lo que se le perdona al terreno, en qué
 * usos cabe y a cuántos metros del cartel de un pueblo, como poco y como mucho.
 */
export const GRANDES = {
  poligono: { mide: [84, 40, 12], cada: 42000, tope: 3, tuerce: 4, usos: ABIERTO, pueblo: [450, 2500], hasta: 380 },
  surtidores: { mide: [36, 20, 8], cada: 24000, tope: 5, tuerce: 2.6, usos: [PRAU, PUEBLO, MATORRAL, CULTIVO], pueblo: [60, 1100], hasta: 600 },
  merendero: { mide: [28, 14, 6], cada: 9000, tope: 14, tuerce: 2, usos: [PRAU, BOSQUE, MATORRAL], pueblo: [250, 9000], hasta: 1400 },
};
const APARTE = { poligono: 9000, surtidores: 9000, merendero: 3500 }; // metros entre dos iguales
const DE_GASOLINA = ['gasolinera', 'surtidores'];

/** De cada bicho: cuántos van juntos, a cuántos metros de la calzada y lo que ocupa el grupo. */
export const BICHOS = {
  vaca: { van: [3, 3], lejos: [17, 23], sitio: 8 },
  burro: { van: [1, 2], lejos: [11, 16], sitio: 3 },
  cabra: { van: [3, 5], lejos: [11, 16], sitio: 5 },
  mastin: { van: [1, 1], lejos: [8.5, 12], sitio: 2 },
  gallina: { van: [4, 6], lejos: [9, 13], sitio: 3 },
  jabali: { van: [3, 5], lejos: [12, 17], sitio: 4, fiera: true },
  lobo: { van: [1, 2], lejos: [17, 25], sitio: 3, fiera: true },
  oso: { van: [1, 2], lejos: [20, 28], sitio: 4, fiera: true },
};
const FIERAS = { cada: 14000, lejosDePueblo: 900, desde: { jabali: 180, lobo: 420, oso: 520 } };

/**
 * Los pueblos del Camino, en el orden en que se anda hacia Santiago: el del Norte, el Primitivo y el de El Salvador.
 * Donde la carretera pasa por dos seguidos, hay peregrinos.
 */
const CAMINOS = [
  ['Ribadesella', 'Sebreñu', 'San Esteban de Leces', 'Torre', 'Berbes', 'Pumarín', 'Caravia', 'Carrales', 'Duesos', 'La Isla', 'Colunga', 'Sales', 'Villaviciosa'],
  ['Villaviciosa', 'La Parra', 'La Corolla', 'Ambás', 'Villabona', 'La Campa', 'Figares', 'La Carcavá'],
  ['Avilés', 'San Juan de Nieva', 'Salinas', 'Arnao', 'Piedras Blancas', 'Las Chabolas', 'El Truébano', 'Santiago del Monte', 'Soto del Barco'],
  ['Campumanes', 'El Reúndu', "La Vega'l Rei", "La Vega'l Ciigu", 'Robleo', 'Pola de Lena', 'La Vega', 'Villallana', 'Vallines', 'La Cruz de los Caminos', 'Figareo', 'Santuyano', 'Mieres'],
  ['Tamargu', "L'Escampleru", 'El Campanal'],
];
const PEREGRINOS = { cada: 2600, largo: 420, lado: 4.7 };
const SENDAS = { cada: 7500, largo: [220, 380], lado: 9.6, medio: 1.1 };

/** Un azar que siempre da lo mismo con la misma semilla. */
export function dado(semilla) {
  let n = (Math.round(semilla) * 48271 + 11) % 2147483647 || 1;
  return () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
}

const entre = ([a, b], t) => a + (b - a) * t;
/** Un sitio de esa planta junto al metro «s», mirando a la carretera. */
function plantar(via, que, s, lado, cerca, [ancho, fondo, alto]) {
  const { rumbo } = via.punto(s);
  const [x, , z] = via.junto(s, lado * (cerca + fondo / 2));
  return { que, x, z, giro: Math.atan2(Math.cos(rumbo) * lado, -Math.sin(rumbo) * lado), cerca, ancho, fondo, alto, s, lado };
}
/** Metros por la carretera hasta el cartel de pueblo más cercano. */
const alPueblo = (via, s) => Math.min(Infinity, ...via.ficha.carteles.map(([, q]) => Math.abs(q - s)));

/** Que no la cruce ninguna calle. */
function sinCalles(m, calle) {
  for (let a = -0.5; a <= 0.5; a += 8 / m.ancho) for (let b = -0.5; b <= 0.5; b += 8 / m.fondo) if (calle(...punto(m, a * m.ancho, b * m.fondo)) < 7) return false;
  return true;
}

function* grandes({ via, casas, calle }, azar, puestos) {
  const altos = subidas(via);
  const carteles = senales(via);
  const lista = [];
  for (const [que, { mide, cada, tope, tuerce, usos, pueblo, hasta }] of Object.entries(GRANDES)) {
    const trozos = Math.min(tope, Math.round(via.largo / cada));
    for (let k = 0; k < trozos; k += 1) {
      yield;
      for (let vez = 0; vez < 60; vez += 1) {
        const s = ((k + azar()) / trozos) * via.largo;
        const lado = azar() < 0.5 ? 1 : -1;
        const m = plantar(via, que, s, lado, 13, mide);
        const { y } = via.punto(s);
        const d = alPueblo(via, s);
        if (y > hasta || d < pueblo[0] || d > pueblo[1] || !usos.includes(via.uso(m.x, m.z)) || !suelto(via, s, 260) || carteles.some((q) => Math.abs(q - s) < 40 + mide[0] / 2)) continue;
        if (altos.some((a) => Math.abs(a.s - s) < 1080) || puestos.some((p) => Math.abs(p.s - s) < 500) || lista.some((p) => Math.abs(p.s - s) < (p.que === que ? APARTE[que] : 700))) continue;
        if (DE_GASOLINA.includes(que) && puestos.some((p) => DE_GASOLINA.includes(p.que) && Math.abs(p.s - s) < APARTE.surtidores)) continue;
        if (!cabe(via, casas, m, y, tuerce) || !sinCalles(m, calle)) continue;
        lista.push({ ...m, cual: lista.filter((p) => p.que === que).length });
        break;
      }
    }
  }
  return lista;
}

/** Todas las demás calles, también los caminos de carro, que en los otros repartos no cuentan. Da los metros que faltan hasta la más cercana. */
function* callejero(otras) {
  const rejilla = new Rejilla([], []);
  let vueltas = 0;
  for (const [, ...p] of otras) {
    for (let i = 0; i < p.length - 2; i += 2) {
      const n = Math.ceil(Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]) / 5);
      for (let k = 0; k <= n; k += 1) rejilla.anadir(p[i] + ((p[i + 2] - p[i]) * k) / n, p[i + 1] + ((p[i + 3] - p[i + 1]) * k) / n);
    }
    if ((vueltas += 1) % 400 === 0) yield;
  }
  return (x, z) => { let d = Infinity; rejilla.recorrer(x, z, 12, (_, dist) => { d = Math.min(d, dist); }); return d; };
}

/** Si ahí se puede andar: ni calzada, ni casa, ni agua, ni terraplén. */
const pisable = ({ via, casas, calle }, x, z, y, cerca, margen, tuerce = 3.5) => calle(x, z) > 4.5 && via.libre(x, z, 40) > cerca && !casas.tocan(x, z, margen) && via.distanciaAutovia(x, z) > 16 && Math.abs(via.suelo(x, z) - y) < tuerce;

/** Si el grupo cabe en un trozo sin mucha cuesta y a la vista. */
function pasta(donde, s, lado, { lejos, sitio, fiera }, t) {
  const { via } = donde;
  const m = plantar(via, '', s, lado, entre(lejos, t), [0, 0, 1]);
  const { y } = via.punto(s);
  const altos = [];
  for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const [x, z] = punto(m, a * sitio, b * sitio);
    if (!pisable(donde, x, z, y, 6.2, 2, fiera ? 9 : 5)) return null;
    altos.push(via.suelo(x, z));
  }
  if (Math.max(...altos) - Math.min(...altos) >= sitio * (fiera ? 0.7 : 0.4)) return null;
  // Y que no lo tape el terreno, mirando desde la bici según se llega
  const alto = altos[0] + 0.45;
  const tapado = [-25, 0, 25].some((d) => {
    const [x, ojo, z] = via.junto(s + d, 0, 1.5);
    return [0.35, 0.55, 0.75, 0.9].some((k) => via.suelo(x + (m.x - x) * k, z + (m.z - z) * k) > ojo + (alto - ojo) * k);
  });
  return tapado ? null : m;
}

function* animales(donde, azar, puestos) {
  const { via, casas } = donde;
  const lista = [];
  const puertos = puertosDe(via);
  const subiendo = (s) => puertos.some((p) => s > Math.min(p.pie, p.cima) && s < Math.max(p.pie, p.cima) && Math.abs(p.cima - s) > 150);
  const cabeAhi = (s) => suelto(via, s, 90) && puestos.every((p) => Math.abs(p.s - s) > (p.ancho ?? 20) / 2 + 45);
  const poner = (que, s) => {
    const como = BICHOS[que];
    for (const lado of azar() < 0.5 ? [1, -1] : [-1, 1]) {
      const m = pasta(donde, s, lado, como, azar());
      if (!m) continue;
      const uso = via.uso(m.x, m.z);
      if (como.fiera ? ![BOSQUE, MATORRAL].includes(uso) || casas.tocan(m.x, m.z, 45) : que === 'gallina' ? uso !== PUEBLO && !casas.tocan(m.x, m.z, 40) : !(ABIERTO.includes(uso) || (uso === PUEBLO && que !== 'vaca'))) continue;
      lista.push({ que, s, lado, x: m.x, z: m.z, giro: m.giro, van: Math.round(entre(como.van, azar())), semilla: azar() });
      return true;
    }
    return false;
  };
  const dePrau = [['vaca', 0.4], ['burro', 0.2], ['cabra', 0.2], ['mastin', 0.2]];
  let vueltas = 0;
  for (let s = 700; s < via.largo - 500; s += 40) {
    if ((vueltas += 1) % 25 === 0) yield;
    if (!cabeAhi(s)) continue;
    const enPuerto = subiendo(s);
    const pueblo = alPueblo(via, s) < 260;
    let que = pueblo && azar() < 0.65 ? 'gallina' : null;
    // Subiendo un puerto, vacas y el mastín que las cuida
    if (!que && enPuerto) que = azar() < 0.6 ? 'vaca' : azar() < 0.65 ? 'mastin' : 'cabra';
    if (!que) { let t = azar(); [que] = dePrau.find(([, parte]) => (t -= parte) <= 0) ?? dePrau[0]; }
    if (poner(que, s)) s += enPuerto ? 330 + azar() * 380 : 900 + azar() * 1100;
  }
  // Las fieras, pocas y en el monte, lejos de las casas
  for (let a = 0; a + FIERAS.cada / 2 < via.largo; a += FIERAS.cada) {
    yield;
    for (let vez = 0; vez < 50; vez += 1) {
      const s = a + azar() * Math.min(FIERAS.cada, via.largo - a);
      const { y } = via.punto(s);
      const pueden = Object.keys(FIERAS.desde).filter((q) => y > FIERAS.desde[q]);
      if (!pueden.length || alPueblo(via, s) < FIERAS.lejosDePueblo || !cabeAhi(s) || puestos.some((p) => Math.abs(p.s - s) < 600) || lista.some((p) => Math.abs(p.s - s) < (BICHOS[p.que].fiera ? 5000 : 160))) continue;
      // Que no salga siempre la misma
      const veces = (q) => lista.filter((p) => p.que === q).length + azar();
      if (poner(pueden.sort((p, q) => veces(p) - veces(q))[0], s)) break;
    }
  }
  return lista.sort((p, q) => p.s - q.s);
}

/** Los tramos de senda que van al lado de la carretera: { s, lado, puntos: [[x, y, z]], metros }. */
function* sendas(donde, azar, puestos) {
  const { via } = donde;
  const lista = [];
  const trozos = Math.round(via.largo / SENDAS.cada);
  for (let k = 0; k < trozos; k += 1) {
    yield;
    for (let vez = 0; vez < 30; vez += 1) {
      const largo = entre(SENDAS.largo, azar());
      const s = ((k + azar()) / trozos) * via.largo;
      const lado = azar() < 0.5 ? 1 : -1;
      if (s + largo > via.largo - 200 || !suelto(via, s, 200) || !suelto(via, s + largo, 200) || puestos.some((p) => p.s > s - (p.ancho ?? 20) / 2 - 40 && p.s < s + largo + (p.ancho ?? 20) / 2 + 40)) continue;
      if (via.rotondas.some((r) => r.s[1] > s && r.s[0] < s + largo)) continue;
      const puntos = [];
      for (let d = 0; d <= largo; d += 5) {
        const [x, , z] = via.junto(s + d, lado * SENDAS.lado);
        const y = via.suelo(x, z);
        const antes = puntos.at(-1);
        if (via.enPuente(s + d, 8) || !pisable(donde, x, z, via.punto(s + d).y, 5.6, 2.2, 2.2) || (antes && Math.abs(y - antes[1]) > 0.8)) break;
        puntos.push([x, y, z]);
      }
      if (puntos.length < largo / 5) continue;
      lista.push({ que: 'senda', s: s + largo / 2, ancho: largo, lado, puntos });
      break;
    }
  }
  return lista;
}

/** Por dónde van los peregrinos: { s, sentido, lado, largo }. Andan por la izquierda, de cara al tráfico. */
function peregrinos(via, casas, azar, puestos) {
  const lista = [];
  const { carteles } = via.ficha;
  for (let i = 1; i < carteles.length; i += 1) {
    const [[de, a], [hasta, b]] = [carteles[i - 1], carteles[i]];
    const camino = CAMINOS.find((c) => c.includes(de) && c.includes(hasta) && Math.abs(c.indexOf(de) - c.indexOf(hasta)) <= 2);
    if (!camino || b - a > 17000) continue;
    const sentido = camino.indexOf(hasta) > camino.indexOf(de) ? 1 : -1;
    for (let s = Math.max(a + 150, (lista.at(-1)?.s ?? -Infinity) + PEREGRINOS.cada); s < b - 100; s += 60) {
      const largo = PEREGRINOS.largo;
      const [m, lado] = [s + (sentido > 0 ? 0 : largo), -sentido * PEREGRINOS.lado];
      if (s + largo > via.largo - 100 || via.rotondas.some((r) => r.s[1] > s - 60 && r.s[0] < s + largo + 60) || puestos.some((p) => p.que === 'senda' && Math.sign(p.lado) === Math.sign(lado) && Math.abs(p.s - s) < 600)) continue;
      let bien = true;
      for (let d = 0; bien && d <= largo; d += 6) {
        const [x, , z] = via.junto(s + d, lado);
        bien = !via.enPuente(s + d, 10) && !casas.tocan(x, z, 0.9) && via.distancia(x, z, 30) > 4.2 && via.orilla(x, z) === null && Math.abs(via.suelo(x, z) - via.punto(s + d).y) < 1.2 && via.saltos.every((j) => Math.abs(s + d - j * via.paso) > 60);
      }
      if (!bien) continue;
      lista.push({ s: m, sentido, lado, largo, van: 1 + Math.floor(azar() * 3) });
      s += PEREGRINOS.cada + azar() * 900;
    }
  }
  return lista;
}

/**
 * Todo lo del campo de esa carretera. Va después de pavimentar y antes que los árboles.
 * @param rebanos los praos donde ya hay vacas: [{ s }]
 * @returns {{ fijos, animales, sendas, peregrinos, pisado }} fijos: lo que necesita explanada; pisado: donde no tiene que nacer nada
 */
export function* repartirCampo(via, casas, rebanos = []) {
  const azar = dado(via.largo);
  const donde = { via, casas, calle: yield* callejero(via.ficha.otras) };
  via.explanar([]);
  const casa = casaDe(via);
  const puestos = [...monumentosDe(via), ...parajesDe(via).filter((m) => !m.suelto), ...(casa ? [casa] : []), ...vecinosDe(via), ...rebanos];
  yield;
  const fijos = yield* grandes(donde, azar, puestos);
  puestos.push(...fijos);
  yield;
  const caminos = yield* sendas(donde, azar, puestos);
  puestos.push(...caminos);
  yield;
  const bichos = yield* animales(donde, azar, puestos);
  yield;
  const romeros = peregrinos(via, casas, azar, caminos);
  const pisado = caminos.flatMap(({ puntos }) => puntos.map(([x, , z]) => ({ x, z })));
  for (const { que, x, z, giro } of bichos) {
    const { sitio } = BICHOS[que];
    const m = { x, z, giro };
    for (const [a, b] of [[0, 0], [sitio, 0], [-sitio, 0], [0, sitio]]) { const [px, pz] = punto(m, a, b); pisado.push({ x: px, z: pz }); }
    // Y la vista desde la carretera, en abanico
    for (const a of [-1, 0, 1]) for (let b = 6; via.distancia(...punto(m, a * b * 0.8, b), 60) > 7 && b < 40; b += 6) { const [px, pz] = punto(m, a * b * 0.8, b); if (!casas.tocan(px, pz, 14)) pisado.push({ x: px, z: pz }); }
  }
  return { fijos, animales: bichos, sendas: caminos, peregrinos: romeros, pisado };
}
