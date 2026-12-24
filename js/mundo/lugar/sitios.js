// Dónde va cada cosa fuera de lugar. Solo números.
// Los monumentos están siempre en el mismo sitio, en todas las rutas que pasan por allí. Las visitas salen al azar, y no siempre.
import { subidas } from '../cimas.js';

// De qué rotonda se mide en cada ficha, que no todas tienen el mismo cero: [metros al este, metros al sur]
export const REFERENCIAS = { 'El Molinón': [0, 0], 'Cangas de Onís': [40891.6, 20718.6], Colunga: [29408.3, 5746.1] };

/**
 * Los monumentos: { que, x, z, giro, cerca, ancho, fondo, alto, cartel }. «x» y «z», desde El Molinón; el giro, hacia dónde mira;
 * «cerca», los metros que hay del eje de la carretera a su frente. Los sitios los encuentra borradores/lugar/busca.mjs.
 * Los nombres y los dichos de los carteles son inventados; el asturiano, sin repasar por un hablante.
 */
const sitio = (que, x, z, giro, cerca, [ancho, fondo, alto], ...cartel) => ({ que, x, z, giro, cerca, ancho, fondo, alto, cartel });
export const SITIOS = [
  sitio('molinos', -5711.1, 14235.1, 1.874, 13, [56, 16, 15], 'Molinos de La Mancha', 'Perdíos dende 1605'),
  sitio('vaca', 4374.4, 2174.7, -0.603, 13, [16, 8, 12], 'El toru ta de vacaciones', 'Queda ella de guardia'),
  sitio('prau', 7243.9, 14690.5, -2.371, 16, [58, 24, 16], 'Muséu del Prau', 'Les vaques nun paguen'),
  sitio('acueducto', 13605.9, 20393.5, -2.784, 16, [76, 8, 20], 'Acueductu de la sidra', 'Dos mil años echando culinos'),
  sitio('sidrera', 27651.3, 7344.6, -2.154, 20, [14, 14, 26], 'La Llibertá', 'Ilumina y echa culinos'),
  sitio('sagrada', 43747.2, 20699.9, 0.41, 28, [36, 28, 44], 'Catedral n’obres', 'Acábase la selmana que vien'),
  sitio('giralda', 34796.5, 34748.5, 1.409, 24, [24, 14, 38], 'La Giralda', 'Equí nun pasa de 25 graos'),
  sitio('piedras', 5949.3, 22470.6, 1.339, 13, [24, 24, 8], 'Horru prehistóricu', 'A falta del teyáu'),
  sitio('londres', -4590.5, 26051.7, -0.352, 24, [20, 12, 44], 'Londres', 'La hora ye la d’equí'),
  sitio('eiffel', 5336.8, 36029, -2.662, 28, [24, 26, 42], 'Pozu Eiffel', 'El castillete más altu'),
  sitio('puerta', -16042.8, 10912.5, 0.084, 16, [36, 12, 17], 'La Puerta d’Alcalá', 'Timbre estropiáu: petar fuerte'),
  sitio('alhambra', -29580.7, 30481.1, -1.802, 16, [48, 30, 20], 'La Alhambra', 'Granada, 900 km. Da igual'),
  sitio('pisa', -22507.9, 32647, -0.195, 20, [24, 16, 28], 'Torre de Pisa', 'Equí too ta en cuesta'),
  sitio('cabezones', -24831.5, -4900.6, 0.81, 13, [30, 8, 10], 'Los cabezones', 'Nun discutas con ellos'),
  sitio('piramides', -27191.3, 11233.8, -2.057, 20, [54, 32, 23], 'Exiptu', 'Equí tamién se fai la siesta'),
  sitio('telefono', -22610.3, 40170.1, 1.912, 13, [6, 6, 4], 'Teléfonu', 'Cobertura tampoco hai'),
  sitio('playa', -22321.7, 58588.1, -0.544, 13, [36, 22, 8], 'Playa de la Cubilla', 'La marea ta mui, mui baxa'),
];

/** Los que están de paso: lo que ocupan y lo alto que son. */
export const DE_PASO = { secuestro: [16, 12, 17], picnic: [16, 13, 7], averia: [19, 14, 7], veneciano: [15, 9, 4], polo: [16, 12, 5], sumergible: [19, 8, 7] };
const CADA = 38000; // una oportunidad de visita cada tantos metros
const SALE = 0.62; // y las veces que de verdad hay alguien

/** Un punto de la planta de una cosa: «a» a lo ancho y «b» hacia donde mira. */
export const punto = ({ x, z, giro }, a, b) => [x + a * Math.cos(giro) + b * Math.sin(giro), z - a * Math.sin(giro) + b * Math.cos(giro)];

/** Los monumentos que caen junto a esa carretera, con las medidas de su ficha. */
export function monumentosDe(via) {
  const rotonda = via.rotondas.find((r) => REFERENCIAS[r.nombre]);
  if (!rotonda) return [];
  const [ox, oz] = REFERENCIAS[rotonda.nombre];
  return SITIOS.flatMap((m) => {
    const suyo = { ...m, x: m.x - ox + rotonda.x, z: m.z - oz + rotonda.z };
    const { d, i } = via.linea.mirar(suyo.x, suyo.z, 90, via.alturas);
    if (d > m.cerca + m.fondo / 2 + 4 || i >= via.ficha.x.length) return [];
    return [{ ...suyo, s: i * via.paso }];
  });
}

/** Los puntos que hay que dejar sin árboles: donde va la cosa y, abriéndose hacia la carretera, su frente. */
export function despejado(m) {
  const puntos = [];
  const [atras, frente] = [-m.fondo / 2 - 2, m.fondo / 2];
  for (let b = atras; b < frente + m.cerca - 11; b += 7) {
    const medio = m.ancho / 2 + 2 + (b > frente ? (45 * (b - frente)) / m.cerca : 0);
    const n = Math.ceil((medio * 2) / 7);
    for (let i = 0; i <= n; i += 1) { const [x, z] = punto(m, -medio + (i * medio * 2) / n, b); puntos.push({ x, z }); }
  }
  return puntos;
}

/** Y los que estorban para verla según se llega, por los dos lados. Donde haya una casa no se despeja, que se la llevaría. */
export function miradas(via, casas, m) {
  const puntos = [];
  for (const d of [-150, -120, -95, -75, -58, -44, 44, 58, 75, 95, 120, 150]) {
    if (m.s + d < 0 || m.s + d > via.largo) continue;
    const [x, , z] = via.junto(m.s + d, 0);
    const largo = Math.hypot(m.x - x, m.z - z);
    for (let t = 8; t < largo; t += 7) {
      const p = { x: x + ((m.x - x) * t) / largo, z: z + ((m.z - z) * t) / largo };
      if (!casas.tocan(p.x, p.z, 14)) puntos.push(p);
    }
  }
  return puntos;
}

/** Los metros de la carretera donde ya hay una señal. */
export const senales = (via) => [...via.ficha.carteles, ...(via.ficha.cartelesVuelta ?? [])].map((c) => c[1]);
/** Si a ese metro le sobra sitio: ni rotondas, ni puentes, ni el túnel. */
export const suelto = (via, s, margen) => s > margen && s < via.largo - margen && !via.enPuente(s, 25) && via.saltos.every((i) => Math.abs(s - i * via.paso) > margen + 80) && via.rotondas.every(({ s: [a, b] }) => s < a - margen || s > b + margen);

/** Los dos carteles de cada monumento, uno por sentido y antes de llegar: [{ x, y, z, giro, cartel }]. */
export function cartelesDe(via, monumentos) {
  const puestas = senales(via);
  const aparte = [...(via.ficha.paneles ?? []).map(([x, z]) => [x, z]), ...(via.ficha.desvios ?? []).map(([, x, z]) => [x, z])];
  return monumentos.flatMap(({ s, ancho, cartel }) => [1, -1].flatMap((sentido) => {
    for (const antes of [30, 44, 58, 72, 16]) {
      const m = s - sentido * (antes + ancho * 0.3);
      if (!suelto(via, m, 60) || puestas.some((q) => Math.abs(q - m) < 32)) continue;
      const [x, , z] = via.junto(m, 6.6 * sentido);
      if (via.distancia(x, z, 30) < 5.6 || aparte.some(([a, b]) => Math.hypot(a - x, b - z) < 32)) continue;
      const p = via.punto(m);
      return [{ x, y: Math.max(p.y - 0.5, via.suelo(x, z)), z, giro: p.rumbo + (sentido > 0 ? Math.PI : 0) + 0.12, cartel }];
    }
    return [];
  }));
}

/** Si cabe ahí, en un prau llano, a la vista y sin nada alrededor. @param tuerce metros de desnivel que se le perdonan */
export function cabe(via, casas, m, y, tuerce = 1.4) {
  let [min, max] = [Infinity, -Infinity];
  const [na, nb] = [m.ancho, m.fondo].map((largo) => Math.max(2, Math.ceil(largo / 12)));
  for (let i = 0; i <= na; i += 1) {
    for (let j = 0; j <= nb; j += 1) {
      const [x, z] = punto(m, (i / na - 0.5) * m.ancho, (j / nb - 0.5) * m.fondo);
      if (via.libre(x, z, 40) < 11.8 || via.distanciaAutovia(x, z) < 20 || casas.tocan(x, z, 7)) return false;
      const alto = via.suelo(x, z);
      [min, max] = [Math.min(min, alto), Math.max(max, alto)];
      if (max - min >= tuerce) return false;
    }
  }
  // Lo que se despeja delante tampoco puede llevarse ninguna casa
  return min > y - 3.5 && max < y + 4 && despejado(m).every(({ x, z }) => !casas.tocan(x, z, 14));
}

/** Si se ve desde la carretera según se llega, desde los dos lados. */
function seVe(via, m, s) {
  const alto = via.suelo(m.x, m.z) + m.alto * 0.5;
  return [-130, -70, 70, 130].every((d) => {
    const [x, y, z] = via.junto(s + d, 0, 1.6);
    return [0.2, 0.35, 0.5, 0.65, 0.8].every((t) => via.suelo(x + (m.x - x) * t, z + (m.z - z) * t) < y + (alto - y) * t);
  });
}

/**
 * Las visitas de hoy: [{ que, x, z, giro, cerca, ancho, fondo, alto, s }]. La carretera se parte en trozos y en cada uno puede salir una, sin repetir.
 * @param azar función que da de 0 a 1
 * @param vistas las que salieron las últimas veces, para dejarlas para el final
 */
export function visitasDe(via, casas, monumentos, azar = Math.random, vistas = []) {
  const cola = Object.keys(DE_PASO).map((que) => [vistas.lastIndexOf(que) + azar(), que]).sort(([a], [b]) => a - b).map(([, que]) => que);
  const trozos = Math.max(1, Math.round(via.largo / CADA));
  const altos = subidas(via);
  const puestas = senales(via);
  const lista = [];
  for (let k = 0; k < trozos && cola.length; k += 1) {
    if (azar() > SALE) continue;
    const [ancho, fondo, alto] = DE_PASO[cola[0]];
    for (let vez = 0; vez < 45; vez += 1) {
      const s = ((k + azar()) / trozos) * via.largo;
      const lado = azar() < 0.5 ? 1 : -1;
      const cerca = 12.5 + azar() * 4;
      if (!suelto(via, s, 260) || puestas.some((q) => Math.abs(q - s) < 55) || altos.some((a) => Math.abs(a.s - s) < 1080) || [...monumentos, ...lista].some((m) => Math.abs(m.s - s) < 900)) continue;
      const p = via.punto(s);
      const [x, , z] = via.junto(s, lado * (cerca + fondo / 2));
      const m = { que: cola[0], x, z, giro: Math.atan2(Math.cos(p.rumbo) * lado, -Math.sin(p.rumbo) * lado), cerca, ancho, fondo, alto, s };
      if (![0, 3, 4].includes(via.uso(x, z)) || !cabe(via, casas, m, p.y) || !seVe(via, m, s)) continue;
      lista.push(m);
      cola.shift();
      break;
    }
  }
  return lista;
}
