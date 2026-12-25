// La afición de los puertos: dónde se pone la gente y qué se pinta en el asfalto, en el pie y según se llega arriba.
// La de la puerta de El Molinón la reparte molinon.js, pero se monta aquí con la demás.
import * as T from '../terceros/three.module.min.js';
import { anchoDe, crearGentio } from './aficionados.js';
import { categoria, subidas } from './cimas.js';
import { aficionDelMolinon } from './molinon.js';
import { piesDe, sirve } from './pies.js';
import { SUELTAS, crearBrocha, largoDe } from './pintadas.js';
import { vecinosDe } from './vecinos/sitios.js';

/** Azar siempre igual: cada puerto tiene siempre a los mismos. */
function dado(semilla) {
  let n = semilla | 0;
  return () => {
    n = (n + 0x6d2b79f5) | 0;
    let t = Math.imul(n ^ (n >>> 15), 1 | n);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** El remate: desde ahí hasta el alto, la calzada pintada de arriba abajo. */
const arriba = (desde) => [...Array.from({ length: Math.floor((desde - 45) / 13) }, (_, i) => [desde - 13 * i, null]), [45, 'puxa'], [33, 'aupa'], [21, null], [8.5, 'cima']];

// Cuánta gente y qué pintadas, según el puerto. Todo en metros hasta el alto.
// «corros»: [desde, hasta, cuántos]. En las pintadas, null es una cualquiera de las sueltas
const PLANES = [
  { desde: 0.75, corros: [[1010, 985, 5], [890, 850, 7], [620, 585, 7], [430, 395, 8], [300, 270, 8], [170, 85, 34], [85, 4, 46]], pintadas: [[1000, 'kilometro'], [900, 'casi'], [868, 'broma'], [740, null], [610, null], [500, 'quinientos'], [410, null], [300, 'sidra'], [250, null], ...arriba(200)] },
  { desde: 0.2, corros: [[520, 495, 5], [215, 190, 6], [90, 4, 30]], pintadas: [[500, 'quinientos'], [300, 'sidra'], [205, null], ...arriba(130)] },
  { desde: 0, corros: [[60, 4, 16]], pintadas: [[130, null], ...arriba(60)] },
];
// Quién viene, y cuántos de cada. Se barajan en cada puerto
const REPARTO = Object.entries({
  brincador: 2, brincadorElla: 3, sidrero: 2, sidreroElla: 2, escanciador: 1, escanciadorElla: 1, abanderado: 1, abanderadoElla: 1, banderines: 1, banderinesElla: 2, ciclista: 2, ciclistaElla: 2,
  cartonero: 1, cartoneroElla: 2, pancarta: 2, fotografo: 1, fotografoElla: 1, sentado: 1, sentadoElla: 1, guaje: 1, guajeElla: 1, aHombros: 1, guela: 1, guelu: 1, gaitero: 1, gaiteroElla: 1, vaca: 1,
}).flatMap(([tipo, cuantos]) => Array(cuantos).fill(tipo));
const BORDE = 4.5; // metros del eje a la primera fila: nadie pisa la calzada
const SE_VE = { gente: 260, pintadas: 190 };

/** Todo lo que lleva una carretera, solo con números: { gente: [corro…], pintadas: [[cuál, metro, sentido]…] por puerto }. */
export function repartirAficion(via, casas) {
  const senales = [...via.ficha.carteles.map(([, s]) => [s, 1]), ...(via.ficha.cartelesVuelta ?? []).map(([, s]) => [s, -1])]
    .map(([s, lado]) => via.junto(s, 6.2 * lado));
  const [corros, pintadas] = [[], []];
  for (const subida of subidas(via)) {
    const { s: alto, sentido } = subida;
    const azar = dado(Math.round(alto) * 2 + sentido);
    const plan = PLANES.find((p) => categoria(subida) >= p.desde);
    const cola = [...REPARTO];
    for (let i = cola.length - 1; i > 0; i -= 1) { const j = Math.floor(azar() * (i + 1)); [cola[i], cola[j]] = [cola[j], cola[i]]; }
    let turno = 0;
    // Si arriba hay una rotonda, el gentío se queda antes de entrar en ella
    let tope = 4;
    while (tope < 60 && !sirve(via, alto - sentido * tope, 0)) tope += 1;
    for (const [desde, fin, cuantos] of plan.corros) {
      const corro = [];
      const arriba = fin === plan.corros.at(-1)[1];
      const hasta = Math.max(fin, tope);
      for (let k = 0; k < cuantos; k += 1) {
        const lado = azar() < 0.5 ? 1 : -1;
        // Apretados según se llega arriba, y por pandillas
        const metros = hasta + (desde - hasta) * ((Math.floor(k / 3) * 3 + 1.1 * (k % 3) + azar() * 0.4) / cuantos) ** 1.3;
        const s = alto - sentido * metros;
        // Arriba del todo, quien echa la sidra prometida
        const tipo = arriba && !corro.length ? (azar() < 0.5 ? 'escanciador' : 'escanciadorElla') : cola[turno % cola.length];
        const ancho = anchoDe(tipo);
        // Los guajes y lo que hay que leer, en primera fila
        const fila = BORDE + azar() * 0.35 + (ancho > 0.7 ? 0.35 : k % 3 === 1 && !tipo.startsWith('guaje') ? 0.9 : 0);
        if (!sirve(via, s, 0)) continue;
        const [x, y, z] = via.junto(s, fila * lado);
        if (via.libre(x, z, 30) < BORDE - 0.2 || corro.some((q) => Math.hypot(q.x - x, q.z - z) < anchoDe(q.tipo) + ancho) || casas.tocan(x, z, ancho + 0.2) || senales.some(([a, , b]) => Math.hypot(a - x, b - z) < 1.4 + ancho)) continue;
        // En la cuneta mandan sus medidas, como con la hierba
        const suelo = Math.max(via.suelo(x, z), y - 0.12 - (Math.max(0, fila - 5.1) / 3.5) * 0.61);
        if (Math.abs(suelo - y) > 0.9) continue;
        // Miran a quien está a punto de llegar; los que ocupan mucho, de frente a la carretera, para no meterse en ella
        const [mx, , mz] = via.junto(s - sentido * (ancho > 0.7 ? 1 : 3.5), sentido * 1.2);
        corro.push({ tipo, x, y: suelo, z, giro: Math.atan2(mx - x, mz - z), azar: azar() });
        turno += 1;
      }
      if (corro.length) corros.push(corro);
    }
    const bolsa = Math.floor(azar() * SUELTAS.length);
    let gastadas = 0;
    const suyas = [];
    for (const [metros, fija] of plan.pintadas) {
      const cual = fija ?? SUELTAS[(bolsa + gastadas) % SUELTAS.length];
      if (!fija) gastadas += 1;
      const s = alto - sentido * metros;
      if (sirve(via, s, largoDe(cual))) suyas.push([cual, s, sentido]);
    }
    if (suyas.length) pintadas.push(suyas);
  }
  // Y en el pie, la línea de salida
  for (const { s, sentido } of piesDe(via, casas)) pintadas.push([['linea', s, sentido], ['salida', s + sentido * 4, sentido]].filter(([cual, m]) => sirve(via, m, largoDe(cual))));
  // Y junto a la bici dorada, la suya, para cada sentido
  for (const { que, s } of vecinosDe(via)) if (que === 'biciDorada') pintadas.push([1, -1].map((sentido) => ['nacer', s - sentido * 30, sentido]));
  return { corros, pintadas };
}

const medio = (puntos) => puntos.reduce((c, p) => c.addScaledVector(p, 1 / puntos.length), new T.Vector3());

export function* crearAficion(via, casas) {
  const { corros, pintadas } = repartirAficion(via, casas);
  const molinon = aficionDelMolinon(via);
  if (molinon.length) corros.push(molinon);
  if (!corros.length && !pintadas.length) return [];
  yield;
  const grupo = new T.Group();
  const trozos = [];
  const poner = (centro, radio, mallas) => {
    const g = new T.Group();
    g.position.copy(centro);
    g.add(...mallas);
    grupo.add(g);
    trozos.push({ g, centro, radio });
  };
  const gentio = crearGentio();
  for (const corro of corros) {
    const centro = medio(corro.map(({ x, y, z }) => new T.Vector3(x, y, z)));
    poner(centro, SE_VE.gente, gentio.poner(corro.map((p) => ({ ...p, x: p.x - centro.x, y: p.y - centro.y, z: p.z - centro.z }))));
    yield;
  }
  const pintar = crearBrocha(dado(7));
  yield;
  // De una en una, para que solo se dibujen las que se ven
  for (const una of pintadas.flat()) {
    const centro = new T.Vector3(...via.junto(una[1], 0));
    poner(centro, SE_VE.pintadas, [pintar(via, [una], centro)]);
    yield;
  }

  // La primera imagen los pinta a todos, estén donde estén: así la tarjeta los tiene listos y no hay tirón al llegar arriba
  let estrenados = false;
  grupo.traverse((o) => {
    if (!o.isMesh) return;
    o.frustumCulled = false;
    o.onAfterRender = () => { estrenados = true; };
  });
  let abiertos = false;
  function mover(dt, ciclista) {
    gentio.aire.reloj.value = (gentio.aire.reloj.value + dt) % 3600;
    gentio.aire.ciclista.value.copy(ciclista);
    if (!estrenados) return;
    if (!abiertos) {
      abiertos = true;
      grupo.traverse((o) => { if (o.isMesh) o.frustumCulled = true; });
    }
    for (const { g, centro, radio } of trozos) g.visible = centro.distanceTo(ciclista) < radio;
  }
  return [{ grupo, mover, centro: new T.Vector3(), lejos: Infinity }];
}
