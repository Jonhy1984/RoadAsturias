// Dónde va cada adorno de Navidad. Solo números: ni tapan señales ni pisan la calzada, ni la suya ni las de al lado.
import { repartirAficion } from '../aficion.js';
import { categoria, subidas } from '../cimas.js';

export const POSTE = 5.3; // metros del eje a los postes de los arcos
const ARCOS = [26, 52, 78]; // metros desde el cartel del pueblo, hacia dentro
const EN_EL_MURO = [45, 71, 97, 640, 666, 692, 1240, 1266, 1292]; // Gijón no tiene cartel: el paseo se adorna por tandas
const CASAS = 14; // por pueblo, las más cercanas a la carretera
export const TIRA = 22; // metros que recorre Papá Noel con el trineo
export const PASEO = 60; // y los que recorren los Reyes
export const [LADO_TRINEO, LADO_REYES] = [6.6, 7.6];
const ENTRE_REYES = 9000;

/** Si a esa altura de la carretera se puede poner algo: ni rotondas, ni puentes, ni túneles, ni la autovía por medio. */
function sirve(via, s, margen) {
  if (s < 30 || s > via.largo - 30 || via.enPuente(s, 8)) return false;
  if (via.saltoEn !== null && Math.abs(s - via.saltoEn) < 100) return false;
  const { x, z } = via.punto(s);
  if (via.tuneles.some((t) => Math.hypot(t.x - x, t.z - z) < t.hasta + 15) || via.distanciaAutovia(x, z) < 30) return false;
  return via.rotondas.every(({ s: [entra, sale] }) => s < entra - margen || s > sale + margen);
}

/** Todo lo que hay que poder leer: [{ x, z, s, sentido }]. Los de los pueblos dicen además a quién miran. */
function senalesDe(via) {
  const { ficha } = via;
  const deLado = [...ficha.carteles.map(([, s]) => [s, 1]), ...(ficha.cartelesVuelta ?? []).map(([, s]) => [s, -1])]
    .map(([s, sentido]) => { const [x, , z] = via.junto(s, 6.2 * sentido); return { x, z, s, sentido }; });
  const sueltas = [...(ficha.flechas ?? []).map(([, , , x, z]) => [x, z]), ...(ficha.paneles ?? []), ...(ficha.desvios ?? []).map(([, x, z]) => [x, z]), ...(ficha.cortes ?? [])];
  return [...deLado, ...sueltas.map(([x, z]) => ({ x, z }))];
}

/** Si algo de ese ancho puesto ahí deja leer las señales. */
function dejaLeer(senales, s, [x, , z], ancho) {
  return senales.every((q) => {
    const lejos = Math.hypot(q.x - x, q.z - z);
    if (!q.sentido) return lejos > 34 + ancho;
    // Pasado el cartel ya no lo tapa; antes de llegar a él, sí
    const falta = (q.s - s) * q.sentido;
    return lejos > (falta > 0 ? 40 : 6) + ancho;
  });
}

const A_LA_GENTE = 4.6; // a menos de esto, donde no nace nada tampoco se pone la afición, y se movería
/** Si queda lejos de todos esos. */
const apartado = (lista, x, z, metros) => lista.every((q) => Math.hypot(q.x - x, q.z - z) > metros);

/** Un sitio en la hierba junto a la carretera, a su altura: [x, y, z]. En la cuneta mandan las medidas de la cuneta. */
export function enLaHierba(via, s, lado) {
  const [x, y, z] = via.junto(s, lado);
  return [x, Math.max(via.suelo(x, z), y - 0.12 - (Math.min(3.5, Math.max(0, Math.abs(lado) - 5.1)) / 3.5) * 0.61), z];
}

/** Si ahí cabe algo de ese ancho sin meterse en ninguna calzada ni casa, y sin quedar en alto o en un hoyo. */
function cabe(via, casas, s, lado, ancho, desnivel = 1) {
  const [x, y, z] = enLaHierba(via, s, lado);
  return via.libre(x, z, 30) > Math.min(Math.abs(lado), 6) - 0.4 && via.distancia(x, z, 30) > 3.9 + ancho && !casas.tocan(x, z, ancho + 0.4) && Math.abs(y - via.punto(s).y) < desnivel;
}

// ---------- Las luces de los pueblos ----------

function arcoEn({ via, casas, senales, gente }, s, enElMuro) {
  if (!sirve(via, s, 34)) return false;
  return [-1, 1].every((k) => {
    const [x, y, z] = via.junto(s, POSTE * k);
    if (!dejaLeer(senales, s, [x, y, z], 0.2) || !apartado(gente, x, z, 1.7) || casas.tocan(x, z, 0.5) || via.distancia(x, z, 30) < POSTE - 0.4) return false;
    // En el paseo los postes van en la acera
    return enElMuro || (via.libre(x, z, 30) > 3.4 && via.suelo(x, z) - y < 1.5);
  });
}

function arbolEn({ via, casas, senales, gente }, arcos) {
  for (const s of arcos) {
    for (const lado of [9.5, -9.5, 11.5, -11.5, 14, -14]) {
      const [x, y, z] = enLaHierba(via, s + 12, lado);
      if (cabe(via, casas, s + 12, lado, 2, 2.2) && sirve(via, s + 12, 34) && dejaLeer(senales, s + 12, [x, y, z], 2) && apartado(gente, x, z, A_LA_GENTE)) return { x, y, z };
    }
  }
  return null;
}

function* luces(sitio) {
  const { via, casas } = sitio;
  const { muro, carteles, cartelesVuelta = [] } = via.ficha;
  const tandas = [
    ...(muro ? [0, 3, 6].map((i) => EN_EL_MURO.slice(i, i + 3).filter((s) => s < muro.s[1] - 40)) : []),
    ...carteles.map(([, s]) => ARCOS.map((m) => s + m)), ...cartelesVuelta.map(([, s]) => ARCOS.map((m) => s - m)),
  ];
  const pueblos = [];
  const puestos = [];
  for (const tanda of tandas) {
    yield;
    const arcos = tanda.filter((s) => {
      const { x, z } = via.punto(s);
      if (!apartado(puestos, x, z, 20) || !arcoEn(sitio, s, muro && s < muro.s[1])) return false;
      puestos.push({ x, z });
      return true;
    });
    if (!arcos.length) continue;
    const [x, y, z] = via.junto(arcos[Math.floor(arcos.length / 2)], 0);
    const cerca = [];
    for (const c of casas.lista) {
      if (Math.abs(c.x - x) > 110 || Math.abs(c.z - z) > 110 || c.ancho * c.largo < 45 || c.alto > 16) continue;
      const d = via.distancia(c.x, c.z, 50);
      if (d < 45) cerca.push([d, c]);
    }
    pueblos.push({ centro: { x, y, z }, arcos, arbol: arbolEn(sitio, arcos), casas: cerca.sort((a, b) => a[0] - b[0]).slice(0, CASAS).map(([, c]) => c) });
  }
  return pueblos;
}

// ---------- Papá Noel y los Reyes ----------

const COPA = 2.3; // lo que ocupa un árbol de Navidad, del tronco a las ramas

/** Si se puede andar por la hierba de «s» a «s + va», sin nada por medio. */
function paseoLibre({ via, casas, senales, gente, arboles }, s, va, lado, ancho) {
  const n = Math.ceil(Math.abs(va) / 4);
  for (let i = 0; i <= n; i += 1) {
    const m = s + (va * i) / n;
    const [x, y, z] = via.junto(m, lado);
    if (!sirve(via, m, 34) || !cabe(via, casas, m, lado, ancho) || !dejaLeer(senales, m, [x, y, z], ancho) || !apartado(arboles, x, z, COPA + ancho + 0.3) || !apartado(gente, x, z, A_LA_GENTE)) return false;
  }
  return true;
}

/** En cada puerto, por la derecha de quien sube y antes de donde empieza la gente. */
function* trineos(sitio) {
  const { via } = sitio;
  const sitios = [];
  for (const { s: alto, sentido, ...subida } of subidas(via)) {
    yield;
    const desde = categoria(subida) > 0.75 ? 1500 : 1250;
    for (let m = desde; m < desde + 1400; m += 10) {
      const s = alto - sentido * m;
      // Subiendo de verdad, que tiene que sudar
      if (via.punto(s).pendiente * sentido < 3.5 || !paseoLibre(sitio, s - sentido * 4, sentido * (TIRA + 8), sentido * LADO_TRINEO, 1)) continue;
      sitios.push({ s, sentido });
      break;
    }
  }
  return sitios;
}

/** Tres camellos en fila, en llano, de cara a quien va. */
function* cabalgatas(sitio) {
  const { via } = sitio;
  const sitios = [];
  for (let s = 2600; s < via.largo - 200; s += 20) {
    if (Math.floor(s / 20) % 20 === 0) yield;
    if (Math.abs(via.punto(s).pendiente) > 3 || !paseoLibre(sitio, s + 12, -(PASEO + 16), LADO_REYES, 0.9)) continue;
    sitios.push({ s, sentido: -1 });
    s += ENTRE_REYES;
  }
  return sitios;
}

/** @returns {{ pueblos, trineos, cabalgatas, pisado }} */
export function* repartir(via, casas, toca) {
  const sitio = { via, casas, senales: senalesDe(via), gente: repartirAficion(via, casas).corros.flat(), arboles: [] };
  yield;
  const pueblos = toca.has('luces') ? yield* luces(sitio) : [];
  sitio.arboles = pueblos.flatMap(({ arbol }) => arbol ?? []);
  const reparto = {
    pueblos,
    trineos: toca.has('papaNoel') ? yield* trineos(sitio) : [],
    cabalgatas: toca.has('reyes') ? yield* cabalgatas(sitio) : [],
  };
  const paseo = (lado, largo) => ({ s, sentido }) => Array.from({ length: Math.ceil(largo / 4) }, (_, i) => {
    const [x, , z] = via.junto(s + sentido * (i * 4 - 8), lado);
    return { x, z };
  });
  const pisado = [
    ...sitio.arboles,
    ...reparto.trineos.flatMap((t) => paseo(LADO_TRINEO * t.sentido, TIRA + 14)(t)),
    ...reparto.cabalgatas.flatMap(paseo(LADO_REYES, PASEO + 24)),
  ];
  return { ...reparto, pisado };
}
