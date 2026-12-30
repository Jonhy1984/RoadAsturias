// Dónde va cada hueso del ciclista y cada pieza de su bici. Solo cuentas, sin three.js: así las usa la página y también el taller que hace el modelo.
// Ejes: +z hacia delante, +y arriba, +x a la izquierda del ciclista. Metros. Los giros son matrices de 3 por 3, por filas.

const { sin, cos, PI, hypot, atan2, min, max, sqrt } = Math;
export const mezclar = (a, b, t) => a + (b - a) * t;
export const limitar = (x, a, b) => min(b, max(a, x));
export const suave = (a, b, x) => { const t = limitar((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// ---------- Vectores y giros ----------
const mas = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const menos = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const por = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const uni = (a) => { const l = hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const entre = (a, b, t) => [mezclar(a[0], b[0], t), mezclar(a[1], b[1], t), mezclar(a[2], b[2], t)];
const I = [1, 0, 0, 0, 1, 0, 0, 0, 1];
const mm = (a, b) => { const r = new Array(9); for (let i = 0; i < 3; i += 1) for (let j = 0; j < 3; j += 1) r[i * 3 + j] = a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j]; return r; };
const mv = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
const tr = (m) => [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]];
const rx = (a) => [1, 0, 0, 0, cos(a), -sin(a), 0, sin(a), cos(a)];
const ry = (a) => [cos(a), 0, sin(a), 0, 1, 0, -sin(a), 0, cos(a)];
const rz = (a) => [cos(a), -sin(a), 0, sin(a), cos(a), 0, 0, 0, 1];
function rot(eje, a) {
  const [x, y, z] = uni(eje);
  const [c, s] = [cos(a), sin(a)];
  const k = 1 - c;
  return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
}
/** Un giro que lleva la x a «d» y la y lo más cerca que pueda de «e». */
function marco(d, e) {
  const a = uni(d);
  const b = uni(mas(e, a, -por(e, a)));
  const c = cruz(a, b);
  return [a[0], b[0], c[0], a[1], b[1], c[1], a[2], b[2], c[2]];
}
/** Dónde queda la rodilla o el codo entre «a» y «c», doblando hacia «guia». */
function doblar(a, c, l1, l2, guia) {
  const d = menos(c, a);
  const l = min(hypot(...d), (l1 + l2) * 0.9992);
  const u = uni(d);
  const x = (l1 * l1 - l2 * l2 + l * l) / (2 * l);
  const h = sqrt(max(l1 * l1 - x * x, 0));
  return mas(mas(a, u, x), uni(mas(guia, u, -por(guia, u))), h);
}

// ---------- La bici ----------
export const BICI = { pedalier: [0, 0.27, 0], biela: 0.1725, trasero: [0, 0.34, -0.408], delantero: [0, 0.34, 0.587], pipa: [0, 0.838, 0.383], pipaAbajo: [0, 0.69, 0.428], rueda: 0.34, pedal: 0.128 };
export const PIEZAS_BICI = ['cuadro', 'direccion', 'rueda_d', 'rueda_t', 'bielas', 'pedalI', 'pedalD'];
/** Los huesos del modelo, en orden. Los dedos van con la mano y la cara, con la cabeza. */
export const HUESOS = ['root', 'spine05', 'spine04', 'spine03', 'spine02', 'spine01', 'neck01', 'neck02', 'neck03', 'head',
  ...['.L', '.R'].flatMap((l) => ['clavicle', 'shoulder01', 'upperarm01', 'lowerarm01', 'lowerarm02', 'wrist', 'upperleg01', 'lowerleg01', 'foot'].map((n) => n + l))];

// Lo que cambia de una postura a otra
const POSTURAS = {
  sentado: { cadera: [0, 1.052, -0.208], pelvis: 0.70, espalda: 0.40, cuello: -0.86, muneca: [0.238, 0.921, 0.538], mano: [-0.13, -0.13, 1], palma: [-0.42, 0.9, 0.12], codo: [0.42, -0.85, -0.25] },
  dePie: { cadera: [0, 1.066, -0.015], pelvis: 0.60, espalda: 0.26, cuello: -0.62, muneca: [0.238, 0.921, 0.538], mano: [-0.13, -0.13, 1], palma: [-0.42, 0.9, 0.12], codo: [0.75, -0.75, -0.3] },
  acoplado: { cadera: [0, 1.050, -0.240], pelvis: 1.00, espalda: 0.56, cuello: -1.24, muneca: [0.236, 0.822, 0.470], mano: [-0.10, -0.06, 1], palma: [-0.30, 0.95, 0.16], codo: [0.16, -0.95, -0.15] },
};
const mezclarPosturas = (alzado, bajo) => Object.fromEntries(Object.keys(POSTURAS.sentado).map((k) => {
  const de = (p) => POSTURAS[p][k];
  const f = Array.isArray(de('sentado')) ? entre : mezclar;
  return [k, f(f(de('sentado'), de('acoplado'), bajo), de('dePie'), alzado)];
}));
// Cómo se reparte la curva de la espalda y la del cuello
const ESPALDA = { spine05: 0.25, spine04: 0.225, spine03: 0.2, spine02: 0.2, spine01: 0.125 };
const CUELLO = { neck01: 0.21, neck02: 0.256, neck03: 0.232, head: 0.302 };

/** Ángulo del pie: el talón baja al empujar y sube al recoger. f: ángulo de su biela. */
export const tobillo = (f, dando = 1, alzado = 0) => mezclar(0.1, 0.13 - 0.17 * sin(f - 0.35), dando) + 0.12 * alzado;

/**
 * @param reposo { hueso: [x, y, z] }: las articulaciones del modelo en reposo, más las de los dedos y las puntas de los pies
 * @param e { fase, dando, alzado, bajo, esfuerzo, respira, golpe, giro, volante, rodado, mueca }
 *   fase: ángulo de la biela derecha, 0 arriba y un cuarto de vuelta delante. dando: de 0, sin pedalear, a 1. alzado: de pie. bajo: acoplado.
 *   respira: de −1 a 1. giro: hacia dónde va la curva, de −1 a 1.
 * @returns { hueso o pieza: { R, Q } }: su giro y dónde queda su articulación
 */
export function colocar(reposo, { fase = 0, dando = 1, alzado = 0, bajo = 0, esfuerzo = 0.4, respira = 0, giro = 0, volante = 0, rodado = 0, desmayo = 0 }) {
  const H = reposo;
  const p = mezclarPosturas(alzado, bajo);
  const empuja = sin(fase); // 1 cuando empuja la derecha
  const fuerte = limitar(esfuerzo - 0.45, 0, 0.85);

  // --- La bici se tumba hacia el lado contrario del pie que empuja
  const vaiven = dando * mezclar(0.005 + 0.012 * esfuerzo, 0.12 + 0.05 * esfuerzo, alzado);
  const L = rz(-vaiven * empuja);
  const enBici = (v) => mv(L, v);
  const sale = {};
  const pieza = (n, R, q) => { sale[n] = { R: mm(L, R), Q: enBici(q) }; };
  pieza('cuadro', I, [0, 0, 0]);
  const pipa = uni(menos(BICI.pipa, BICI.pipaAbajo));
  const V = rot(pipa, volante - vaiven * empuja * 0.18 * alzado);
  const enVolante = (v) => mas(BICI.pipaAbajo, mv(V, menos(v, BICI.pipaAbajo)));
  pieza('direccion', V, enVolante([0, 0, 0]));
  pieza('rueda_d', mm(V, rx(rodado)), enVolante(BICI.delantero));
  pieza('rueda_t', rx(rodado), BICI.trasero);
  pieza('bielas', rx(fase), BICI.pedalier);

  // --- El tronco
  const golpe = cos(2 * fase - 0.5) * dando; // dos por vuelta: el cuerpo cae sobre cada pedal
  const c = [...p.cadera];
  c[0] += -empuja * dando * mezclar(0.004 + 0.008 * esfuerzo, 0.026, alzado);
  c[1] += golpe * 0.012 * alzado + sin(alzado * PI) * 0.018;
  c[2] += 0.012 * fuerte * (1 - alzado);
  const ladeo = empuja * dando * mezclar(0.012 + 0.034 * esfuerzo, 0.055, alzado);
  const pelvis = p.pelvis + golpe * 0.018 * alzado + 0.04 * fuerte * (1 - alzado);
  const [R, Q] = [{}, {}];
  const poner = (n, padre, rel, absoluto) => {
    Q[n] = mas(Q[padre], mv(R[padre], menos(H[n], H[padre])));
    R[n] = absoluto ?? (rel ? mm(rel, R[padre]) : R[padre]);
  };
  R.root = mm(mm(rz(ladeo * 0.6), ry(ladeo * 0.55)), rx(pelvis));
  const ingles = entre(H['upperleg01.L'], H['upperleg01.R'], 0.5);
  const silla = mv(rz(-vaiven * empuja * (1 - alzado)), c);
  Q.root = menos(silla, mv(R.root, menos(ingles, H.root)));
  // Con esfuerzo la espalda se carga y los hombros van de un lado a otro
  const curva = p.espalda + 0.10 * fuerte * (1 - alzado) + 0.16 * desmayo + respira * 0.012;
  let padre = 'root';
  for (const [n, k] of Object.entries(ESPALDA)) { poner(n, padre, mm(mm(rz(-ladeo * 0.42), ry(ladeo * 0.12 + giro * 0.02)), rx(curva * k))); padre = n; }
  // La cabeza mira al frente o a la salida de la curva, y cabecea cuando aprieta
  const cabeceo = golpe * (0.008 + 0.035 * esfuerzo * esfuerzo + 0.015 * alzado) + 0.10 * fuerte + 0.3 * desmayo + sin(fase * 0.5) * 0.02 * fuerte * dando;
  const sube = p.cuello - 0.10 * fuerte * (1 - alzado) - 0.06 * fuerte + cabeceo;
  for (const [n, k] of Object.entries(CUELLO)) { poner(n, padre, mm(mm(rz(ladeo * 0.42 + giro * 0.035), ry(giro * 0.09 - ladeo * 0.25)), rx(sube * k))); padre = n; }

  for (const [l, s] of [['.L', 1], ['.R', -1]]) {
    // --- El pie, pegado al pedal
    const f = fase + (s > 0 ? PI : 0);
    const baja = tobillo(f, dando, alzado);
    const pedal = [BICI.pedal * s, BICI.pedalier[1] + cos(f) * BICI.biela, sin(f) * BICI.biela];
    pieza(s > 0 ? 'pedalI' : 'pedalD', rx(baja), [0, pedal[1], pedal[2]]);
    const dedo = menos(H[`toe3-1${l}`], H[`foot${l}`]);
    const pie = mm(L, mm(rx(baja), ry(-atan2(dedo[0], dedo[2]) + s * 0.06)));
    const tob = enBici(mas(pedal, mv(rx(baja), [0, 0.1, -0.132])));
    poner(`upperleg01${l}`, 'root');
    const [a1, a2, a3] = [H[`upperleg01${l}`], H[`lowerleg01${l}`], H[`foot${l}`]];
    const ingle = Q[`upperleg01${l}`];
    // La rodilla de dentro se abre en las curvas
    const abre = 0.02 + 0.10 * alzado * 0.4 + (giro * s > 0 ? 0.30 * giro * s * (1 - dando) : 0) - 0.03 * bajo;
    const rodilla = doblar(ingle, tob, hypot(...menos(a2, a1)), hypot(...menos(a3, a2)), [abre * s, 0.4, 1]);
    let eje = uni(cruz(menos(rodilla, ingle), menos(tob, rodilla)));
    if (eje[0] < 0) eje = eje.map((v) => -v);
    R[`upperleg01${l}`] = mm(marco(menos(rodilla, ingle), eje), tr(marco(menos(a2, a1), [1, 0, 0])));
    poner(`lowerleg01${l}`, `upperleg01${l}`, null, mm(marco(menos(tob, rodilla), eje), tr(marco(menos(a3, a2), [1, 0, 0]))));
    poner(`foot${l}`, `lowerleg01${l}`, null, pie);

    // --- La mano, agarrada al manillar, y el codo donde le toque
    const encoge = -0.05 + 0.05 * respira * (0.4 + esfuerzo) + 0.10 * fuerte + empuja * s * 0.05 * dando * (alzado + 0.6 * fuerte);
    poner(`clavicle${l}`, 'spine01', mm(ry(-s * 0.2), rot([0, 0, -1], s * encoge)));
    poner(`shoulder01${l}`, `clavicle${l}`, ry(-s * 0.12));
    poner(`upperarm01${l}`, `shoulder01${l}`);
    const hombro = Q[`upperarm01${l}`];
    const W = mm(L, V);
    const muneca = enBici(enVolante([p.muneca[0] * s, p.muneca[1], p.muneca[2]]));
    const [b1, b2, b3] = [H[`upperarm01${l}`], H[`lowerarm01${l}`], H[`wrist${l}`]];
    const codo = doblar(hombro, muneca, hypot(...menos(b2, b1)), hypot(...menos(b3, b2)), [p.codo[0] * s, p.codo[1], p.codo[2]]);
    const e0 = uni(cruz(menos(b2, b1), menos(b3, b2)));
    const e1 = uni(cruz(menos(codo, hombro), menos(muneca, codo)));
    R[`upperarm01${l}`] = mm(marco(menos(codo, hombro), e1), tr(marco(menos(b2, b1), e0)));
    const A = mm(marco(menos(muneca, codo), e1), tr(marco(menos(b3, b2), e0)));
    const M = mm(mm(W, marco([p.mano[0] * s, p.mano[1], p.mano[2]], [p.palma[0] * s, p.palma[1], p.palma[2]])), tr(marco(menos(H[`finger3-1${l}`], b3), menos(H[`finger2-1${l}`], H[`finger5-1${l}`]))));
    // El antebrazo reparte el giro de la muñeca, como el de verdad
    const ante = uni(menos(muneca, codo));
    const rel = mm(M, tr(A));
    const tuerce = atan2(por([rel[7] - rel[5], rel[2] - rel[6], rel[3] - rel[1]], ante) / 2, (rel[0] + rel[4] + rel[8] - 1) / 2);
    poner(`lowerarm01${l}`, `upperarm01${l}`, null, mm(rot(ante, tuerce * 0.25), A));
    poner(`lowerarm02${l}`, `lowerarm01${l}`, null, mm(rot(ante, tuerce * 0.7), A));
    poner(`wrist${l}`, `lowerarm02${l}`, null, M);
    Q[`wrist${l}`] = muneca; // clavada en su sitio, aunque el antebrazo gire
  }
  for (const n of HUESOS) sale[n] = { R: R[n], Q: Q[n] };
  return sale;
}

/** Las posturas con las que se calculan de antemano las arrugas y los pliegues: ocho por vuelta sentado, ocho de pie y dos acoplado. */
export const ENSAYOS = [
  ...Array.from({ length: 8 }, (_, k) => ({ fase: (k * PI) / 4, esfuerzo: 0.45 })),
  ...Array.from({ length: 8 }, (_, k) => ({ fase: (k * PI) / 4, esfuerzo: 0.7, alzado: 1 })),
  { fase: PI / 2, dando: 0, bajo: 1, esfuerzo: 0.1 }, { fase: (3 * PI) / 2, dando: 0, bajo: 1, esfuerzo: 0.1 },
];
/** Cuánto pesa cada ensayo en un momento dado. */
export function pesos({ fase = 0, alzado = 0, bajo = 0 }) {
  const w = new Array(ENSAYOS.length).fill(0);
  const v = ((((fase / (2 * PI)) % 1) + 1) % 1) * 8;
  const [k, t] = [Math.floor(v), suave(0, 1, v % 1) * 0.35 + (v % 1) * 0.65];
  const meter = (desde, cuanto) => { w[desde + (k % 8)] += cuanto * (1 - t); w[desde + ((k + 1) % 8)] += cuanto * t; };
  meter(0, (1 - alzado) * (1 - bajo));
  meter(8, alzado);
  const lado = (1 + sin(fase)) / 2;
  w[16] += (1 - alzado) * bajo * lado;
  w[17] += (1 - alzado) * bajo * (1 - lado);
  return w;
}
