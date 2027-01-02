// Lo que no se mueve: terreno, carretera, casas, hitos, carteles y río. Las medidas y los colores son los del juego.
import * as T from '../../js/terceros/three.module.min.js';
import { en, lamina } from '../../js/dibujo/piezas.js';
import { CUADRO, MEDIO_ANCHO } from '../../js/mundo/carretera.js';
import { seLevanta } from '../../js/mundo/casas.js';
import { dado, suerte } from './azar.js';
import { acera, calles, farola, levantar, ROTULOS } from './edificios.js';
import { Malla } from './mallas.js';

const color = (c) => new T.Color(c);
const limitar = (x, a, b) => Math.min(b, Math.max(a, x));
const suave = (a, b, x) => { const t = limitar((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

export const PRAOS = ['#7fbf3f', '#8cc63f', '#74b43c', '#97c94a', '#6cab3a', '#a5cd55'].map(color);
export const TIERRA = { bosque: color('#4f8f3a'), pueblo: color('#93bf62'), matorral: color('#83b148'), cultivo: color('#c3b45c') };
export const FINCA = 62;
export const LADO = 128; // metros de cada trozo de terreno, y de cada lámina horneada
const N = LADO / CUADRO;
const CORREDOR = 224;

/** Las fincas: cada prau con su verde. Devuelve cuál es y lo cerca que queda la linde. */
export function finca(x, z) {
  const [a, b] = [Math.floor(x / FINCA), Math.floor(z / FINCA)];
  let [d1, d2, cual] = [Infinity, Infinity, 0];
  for (let i = a - 1; i <= a + 1; i += 1) {
    for (let j = b - 1; j <= b + 1; j += 1) {
      const d = Math.hypot((i + 0.15 + 0.7 * suerte(i, j, 1)) * FINCA - x, (j + 0.15 + 0.7 * suerte(i, j, 2)) * FINCA - z);
      if (d < d1) { d2 = d1; d1 = d; cual = Math.floor(suerte(i, j, 3) * PRAOS.length); } else if (d < d2) d2 = d;
    }
  }
  return { cual, linde: d2 - d1 };
}

const mezcla = color('#000');
function tonoDelCampo(via, x, z) {
  const uso = via.uso(x, z);
  mezcla.copy(PRAOS[finca(x, z).cual]);
  if (uso === 1) mezcla.lerp(TIERRA.bosque, 0.8);
  else if (uso === 2) mezcla.lerp(TIERRA.pueblo, 0.6);
  else if (uso === 3) mezcla.lerp(TIERRA.matorral, 0.35);
  else if (uso === 4) mezcla.lerp(TIERRA.cultivo, 0.6);
  return mezcla;
}

// ---------- Los dibujos del asfalto y del agua ----------

const repetido = (t, aniso = 8) => { t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = aniso; return t; };

const RAYAS = 3;
function gastar(l, w, h, azar) {
  const metro = w / (2 * MEDIO_ANCHO);
  for (let i = 0; i < 420; i += 1) {
    l.fillStyle = azar() < 0.6 ? 'rgba(30,36,52,.12)' : 'rgba(255,255,255,.10)';
    l.beginPath();
    l.ellipse(azar() * w, azar() * h, (0.06 + azar() * 0.22) * metro, (0.06 + azar() * 0.3) * metro, azar() * 3, 0, 7);
    l.fill();
  }
  for (let i = 0; i < 5; i += 1) {
    const [x, y, a, b] = [(0.08 + azar() * 0.7) * w, (i + azar() * 0.7) * (h / 5), (0.6 + azar() * 0.9) * metro, (0.9 + azar() * 1.6) * metro];
    l.fillStyle = 'rgba(36,42,58,.20)';
    l.fillRect(x, y, a, b);
    l.strokeStyle = 'rgba(30,34,46,.26)';
    l.lineWidth = 0.05 * metro;
    l.strokeRect(x, y, a, b);
  }
  l.strokeStyle = 'rgba(34,38,50,.55)';
  l.lineCap = 'round';
  for (let i = 0; i < 16; i += 1) {
    let [x, y] = [azar() * w * 0.8, (i + azar()) * (h / 16)];
    const alLargo = azar() < 0.25;
    l.lineWidth = (0.035 + azar() * 0.03) * metro;
    l.beginPath();
    l.moveTo(x, y);
    for (let k = 3 + azar() * 6; k > 0; k -= 1) {
      x += (alLargo ? azar() - 0.5 : 0.25 + azar() * 0.35) * metro * 0.8;
      y += (alLargo ? 0.4 + azar() * 0.4 : azar() - 0.5) * metro * 0.6;
      l.lineTo(x, y);
    }
    l.stroke();
  }
}

export function dibujoAsfalto(raya) {
  const veces = raya ? RAYAS : 1;
  return repetido(lamina(512, 1024 * veces, (l, w, h) => {
    l.fillStyle = '#7d8290';
    l.fillRect(0, 0, w, h);
    const azar = dado(raya ? 9 : 10);
    if (raya) gastar(l, w, h, azar);
    for (let i = 0; i < 9000 * veces; i += 1) {
      l.fillStyle = azar() < 0.5 ? 'rgba(255,255,255,.13)' : 'rgba(20,28,48,.16)';
      l.fillRect(azar() * w, azar() * h, 2, 2 + azar() * 3);
    }
    for (const x of [0.17, 0.35, 0.65, 0.83]) {
      l.fillStyle = 'rgba(255,255,255,.045)';
      l.fillRect((x - 0.045) * w, 0, 0.09 * w, h);
    }
    if (!raya) return;
    l.fillStyle = '#fbf8ee';
    l.fillRect(0.045 * w, 0, 0.018 * w, h);
    l.fillRect(0.937 * w, 0, 0.018 * w, h);
    for (let i = 0; i < veces; i += 1) l.fillRect(0.491 * w, (i * h) / veces, 0.018 * w, (0.36 * h) / veces);
  }), 16);
}

function dibujoAgua() {
  return repetido(lamina(256, 256, (l, w, h) => {
    l.fillStyle = '#f2f7fa';
    l.fillRect(0, 0, w, h);
    let n = 7;
    const azar = () => { n = (n * 9301 + 49297) % 233280; return n / 233280; };
    l.lineCap = 'round';
    for (let i = 0; i < 120; i += 1) {
      const [x, y, largo] = [azar() * w, azar() * h, 14 + azar() * 44];
      l.strokeStyle = azar() < 0.4 ? 'rgba(255,255,255,.95)' : 'rgba(120,170,200,.35)';
      l.lineWidth = 1.5 + azar() * 2.5;
      for (const [a, b] of [[0, 0], [w, 0], [-w, 0], [0, h], [0, -h]]) {
        l.beginPath();
        l.moveTo(x + a, y + b);
        l.quadraticCurveTo(x + a + (azar() - 0.5) * 10, y + b + largo / 2, x + a, y + b + largo);
        l.stroke();
      }
    }
  }), 4);
}

// ---------- El terreno ----------

/**
 * Un trozo de rejilla con dos detalles: de lejos se dibuja con la cuarta parte de triángulos.
 * Alrededor cuelga una falda, para que no se abran rendijas con el trozo de al lado, que puede ir con el otro.
 */
function conDosDetalles(m, nx, nz, material, desde, falda) {
  const ralos = [];
  const de = (n) => [...Array(Math.ceil((n - 1) / 2)).keys()].map((k) => k * 2).concat(n - 1);
  const [xs, zs] = [de(nx), de(nz)];
  for (let j = 0; j < zs.length - 1; j += 1) for (let i = 0; i < xs.length - 1; i += 1) {
    const [a, b, c, d] = [[i, j], [i, j + 1], [i + 1, j], [i + 1, j + 1]].map(([u, v]) => zs[v] * nx + xs[u]);
    ralos.push(a, b, c, c, b, d);
  }
  const vuelta = [...xs.map((i) => i), ...zs.map((j) => j * nx + nx - 1), ...xs.map((i) => (nz - 1) * nx + i).reverse(), ...zs.map((j) => j * nx).reverse()];
  let antes = null;
  for (const k of vuelta) {
    const abajo = m.p.length / 3;
    m.p.push(m.p[k * 3], m.p[k * 3 + 1] - falda, m.p[k * 3 + 2]);
    m.n.push(...m.n.slice(k * 4, k * 4 + 4));
    m.c.push(...m.c.slice(k * 4, k * 4 + 4));
    m.uv.push(...m.uv.slice(k * 2, k * 2 + 2));
    if (antes) ralos.push(antes[0], k, antes[1], antes[1], k, abajo, antes[0], antes[1], k, antes[1], abajo, k);
    antes = [k, abajo];
  }
  const pieza = m.pieza(material);
  const g = new T.BufferGeometry();
  for (const [nombre, a] of Object.entries(pieza.geometry.attributes)) g.setAttribute(nombre, a);
  g.setIndex(ralos);
  Object.assign(pieza.userData, { finura: [pieza.geometry, g, desde] });
  return pieza;
}

export function* terreno(via, material, material2, poner) {
  const trozos = new Set();
  const { x, z } = via.ficha;
  for (let i = 0; i < x.length; i += 6) {
    for (let a = Math.floor((x[i] - CORREDOR) / LADO); a <= Math.floor((x[i] + CORREDOR) / LADO); a += 1) {
      for (let b = Math.floor((z[i] - CORREDOR) / LADO); b <= Math.floor((z[i] + CORREDOR) / LADO); b += 1) trozos.add(`${a},${b}`);
    }
  }
  // Donde hace falta el suelo fino lejos de la carretera, sin hornear: lleva el material del monte
  const deMas = new Set((via.masFino?.(LADO) ?? []).filter((clave) => !trozos.has(clave)));
  const n = new T.Vector3();
  for (const clave of [...trozos, ...deMas]) {
    const lejos = deMas.has(clave);
    const [a, b] = clave.split(',').map(Number);
    const m = new Malla();
    for (let j = 0; j <= N; j += 1) {
      for (let i = 0; i <= N; i += 1) {
        const [u, v] = [a * N + i, b * N + j];
        const [px, pz] = [u * CUADRO, v * CUADRO];
        n.set(via.esquina(u - 1, v) - via.esquina(u + 1, v), 2 * CUADRO, via.esquina(u, v - 1) - via.esquina(u, v + 1)).normalize();
        m.punto([px, via.esquina(u, v), pz], [n.x, n.y, n.z], tonoDelCampo(via, px, pz), 0, 1, [(px - a * LADO) / 5 + ((a * LADO) / 5) % 1, (pz - b * LADO) / 5 + ((b * LADO) / 5) % 1]);
        if (i < N && j < N) { const k = j * (N + 1) + i; m.i.push(k, k + N + 1, k + 1, k + 1, k + N + 1, k + N + 2); }
      }
    }
    const pieza = via.aligera ? conDosDetalles(m, N + 1, N + 1, lejos ? material2 : material, 150, 1.5) : m.pieza(lejos ? material2 : material);
    if (!lejos) pieza.userData.trozo = [a, b];
    poner(pieza, lejos ? 'monte' : 'suelo');
    yield;
  }
  yield* lejano(via, material2, poner, (x1, z1) => { const clave = `${Math.floor(x1 / LADO)},${Math.floor(z1 / LADO)}`; return trozos.has(clave) || deMas.has(clave); });
}

/** El monte de alrededor y las montañas del fondo, con la nieve de diciembre. */
function* lejano(via, material, poner, cubierto) {
  const { cerca, lejos } = via.ficha;
  const p = cerca.paso;
  const n = new T.Vector3();
  const COTA = 1150;
  const nieve = (x, z, alto) => suave(COTA - 60, COTA + 160, alto + 90 * Math.sin(x / 230) * Math.sin(z / 310));
  const superficie = (nx, nz, sitio, dibujo) => {
    const m = new Malla();
    for (let j = 0; j < nz; j += 1) {
      for (let i = 0; i < nx; i += 1) {
        const { p: q, normal, tono, blanco } = sitio(i, j);
        m.punto(q, normal, tono, 0, 1, [q[0] / dibujo, q[2] / dibujo]);
        m.c[m.c.length - 1] = blanco;
        if (i < nx - 1 && j < nz - 1) { const k = j * nx + i; m.i.push(k, k + nx, k + 1, k + 1, k + nx, k + nx + 1); }
      }
    }
    return via.aligera && nx > 2 && nz > 2 && dibujo === 9 ? conDosDetalles(m, nx, nz, material, 800, 15) : m.pieza(material);
  };
  const PLACA = 35;
  for (let a = 0; a * PLACA < cerca.nx - 1; a += 1) {
    for (let b = 0; b * PLACA < cerca.nz - 1; b += 1) {
      const [nx, nz] = [Math.min(PLACA, cerca.nx - 1 - a * PLACA) + 1, Math.min(PLACA, cerca.nz - 1 - b * PLACA) + 1];
      poner(superficie(nx, nz, (i, j) => {
        const [x, z] = [cerca.x + (a * PLACA + i) * p, cerca.z + (b * PLACA + j) * p];
        const alto = via.monte(x, z);
        n.set(via.monte(x - p, z) - via.monte(x + p, z), 2 * p, via.monte(x, z - p) - via.monte(x, z + p)).normalize();
        const tapado = [[0, 0], [p, 0], [-p, 0], [0, p], [0, -p]].every(([c, d]) => cubierto(x + c, z + d));
        return { p: [x, alto <= 0.6 ? -4 : alto - (tapado ? 200 : 0.4), z], normal: [n.x, n.y, n.z], tono: tonoDelCampo(via, x, z), blanco: nieve(x, z, alto) };
      }, 9), 'monte');
      yield;
    }
  }
  const [verde, monte, tono] = [color('#6fa54a'), color('#8a9a80'), color('#000')];
  const borde = [cerca.x + 500, cerca.x + (cerca.nx - 1) * p - 500, cerca.z + 500, cerca.z + (cerca.nz - 1) * p - 500];
  const altura = (x, z) => {
    if (x > borde[0] && x < borde[1] && z > borde[2] && z < borde[3]) {
      let hondo = Infinity;
      for (let i = -lejos.paso; i <= lejos.paso; i += 2 * p) for (let j = -lejos.paso; j <= lejos.paso; j += 2 * p) hondo = Math.min(hondo, via.monte(x + i, z + j));
      return hondo - 40;
    }
    const alto = via.lejania(x, z);
    return alto <= 1 ? -8 : alto - 3;
  };
  const e = lejos.paso;
  poner(superficie(lejos.nx, lejos.nz, (i, j) => {
    const [x, z] = [lejos.x + i * e, lejos.z + j * e];
    const alto = altura(x, z);
    n.set(via.lejania(x - e, z) - via.lejania(x + e, z), 2 * e, via.lejania(x, z - e) - via.lejania(x, z + e)).normalize();
    return { p: [x, alto, z], normal: [n.x, n.y, n.z], tono: tono.copy(verde).lerp(monte, suave(500, 1500, alto)), blanco: nieve(x, z, alto) };
  }, 200), 'monte');
  yield;
}

// ---------- La carretera ----------

function* calzada(via, materiales, poner) {
  const TROZO = 160;
  for (let a = 0; a < via.largo - 0.5; a += TROZO) {
    const b = Math.min(via.largo, a + TROZO);
    const cortes = Array.from({ length: Math.ceil((b - a) / 2) + 1 }, (_, i) => Math.min(b, a + i * 2));
    const vuelta = Math.floor(a / (12 * RAYAS));
    const enPuente = (s) => via.enPuente(s);
    poner(new Malla().tira(cortes.map((s) => [-MEDIO_ANCHO, MEDIO_ANCHO].map((l, i) => ({ p: via.junto(s, l), uv: [i, s / (12 * RAYAS) - vuelta] })))).pieza(materiales.asfalto), 'asfalto');
    for (const lado of [-1, 1]) {
      const borde = MEDIO_ANCHO + 0.1;
      // El verde del arcén va de 0 (gravilla) a 1 (hierba)
      const cortesDe = via.cortesArcen ?? [[MEDIO_ANCHO - 0.05, -0.01, '#b7ad95', 0], [borde + 0.5, -0.05, '#a9a583', 0], [borde + 1.4, -0.14, '#86ba45', 0.9], [8.6, -0.75, '#79b03e', 1]];
      const orden = (f) => (lado > 0 ? f : f.reverse());
      const m = new Malla();
      m.tira(cortes.map((s) => orden(cortesDe.map(([l, y, c]) => ({ p: enPuente(s) ? via.junto(s, Math.min(l, MEDIO_ANCHO + 0.4) * lado, -0.06) : via.junto(s, l * lado, y), color: c, uv: [l / 6, (s - a) / 6 + (a / 6) % 1] })))));
      const verdes = orden(cortesDe.map((c) => c[3]));
      for (let k = 0; k < m.puntos; k += 1) m.c[k * 4 + 3] = enPuente(cortes[k >> 2]) ? 0 : verdes[k % 4];
      poner(m.pieza(materiales.arcen), 'arcen');
    }
    yield;
  }
  // Las otras calles, sin rayas, tumbadas sobre el terreno
  for (const [ancho, ...puntos] of via.ficha.otras) {
    const linea = [];
    for (let i = 0; i < puntos.length - 2; i += 2) {
      const [ax, az, bx, bz] = puntos.slice(i, i + 4);
      const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 4));
      for (let k = i ? 1 : 0; k <= n; k += 1) linea.push([ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n]);
    }
    if (linea.length < 3 || linea.some(([x, z]) => (via.lagoCerca(x, z)?.d ?? 99) < 7)) continue;
    let metros = 0;
    poner(new Malla().tira(linea.map(([x, z], i) => {
      const [p, q] = [linea[Math.max(0, i - 1)], linea[Math.min(linea.length - 1, i + 1)]];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      if (i) metros += Math.hypot(x - linea[i - 1][0], z - linea[i - 1][1]);
      return [-1, 0, 1].map((k) => {
        const [a, b] = [x - (((q[1] - p[1]) / l) * ancho * k) / 2, z + (((q[0] - p[0]) / l) * ancho * k) / 2];
        return { p: [a, via.suelo(a, b) + (via.distancia(a, b, 12) < 12 ? 0.3 : 0.14), b], uv: [(k + 1) / 2, metros / 12] };
      });
    })).pieza(materiales.calle), 'asfalto');
    yield;
  }
}

// ---------- Casas ----------

/** Metros a los que deja de verse lo menudo de las casas: marcos, barandillas, canalones. */
export const MENUDO = 130;
const BARRIO = 90;
/** Los tramos con calle: desde, hasta y qué parte son bloques de pisos. */
export const CALLES = [[440, 560, 0.1], [850, 1060, 0.42], [1395, 1610, 0.2], [2440, 2640, 0.12]];
const caja = (x, y, z) => new T.BoxGeometry(x, y, z);

/** Los rótulos de los bajos, uno por renglón. */
function dibujoRotulos() {
  const t = lamina(1024, 192 * ROTULOS.length, (l, w) => {
    ROTULOS.forEach((nombre, k) => {
      const y = k * 192;
      l.fillStyle = ['#5a1f1a', '#163a2c', '#1c2f4f', '#2a2a2a', '#0f4a2a', '#4a2f18'][k % 6];
      l.fillRect(0, y, w, 192);
      Object.assign(l, { fillStyle: '#b8ab8c', font: `${k % 2 ? '700' : 'italic 700'} 112px "Baloo 2", Arial, sans-serif`, textAlign: 'center', textBaseline: 'middle' });
      l.fillText(nombre, w / 2, y + 102, w - 80);
    });
  });
  return Object.assign(t, { colorSpace: T.NoColorSpace, anisotropy: 8 });
}

/** Mete la calle inventada: casas de más, que también cuentan para que no nazcan árboles encima. */
export function poblar(via, casas, tramos = CALLES) {
  const nuevas = calles(via, casas, tramos);
  const antes = casas.tocan.bind(casas);
  casas.tocan = (x, z, margen) => antes(x, z, margen) || nuevas.some((c) => {
    const [dx, dz] = [x - c.x, z - c.z];
    return Math.abs(dx * Math.sin(c.giro) + dz * Math.cos(c.giro)) < c.largo / 2 + margen && Math.abs(dx * Math.cos(c.giro) - dz * Math.sin(c.giro)) < c.ancho / 2 + margen + 1.5;
  });
  return nuevas;
}

function* casasYPostes(via, casas, materiales, poner, salida, tramos) {
  const barrios = new Map();
  const barrio = (x, z) => {
    const clave = `${Math.floor(x / BARRIO)},${Math.floor(z / BARRIO)}`;
    if (!barrios.has(clave)) barrios.set(clave, { casas: [], farolas: [], aceras: [] });
    return barrios.get(clave);
  };
  for (const c of casas.lista) if (seLevanta(c, via)) barrio(c.x, c.z).casas.push(c);
  // La acera y las farolas, solo delante de las casas de la calle
  for (const c of casas.lista) {
    if (c.s === undefined) continue;
    const ancho = c.retiro - 7.4;
    // Por tramos cortos, para que siga la cuesta: de una pieza asomaba por un lado y se hundía por el otro
    const tramos = Math.ceil((c.largo + 1) / 2.5);
    const paso = (c.largo + 1) / tramos;
    for (let k = 0; k < tramos; k += 1) {
      const s = c.s + (k + 0.5 - tramos / 2) * paso;
      const [dentro, fuera] = [7.4, 7.4 + Math.min(ancho, 3)].map((d) => via.junto(s, d * c.lado));
      const [x, z] = [(dentro[0] + fuera[0]) / 2, (dentro[2] + fuera[2]) / 2];
      const alto = Math.max(...[dentro, fuera, [x, 0, z]].map((q) => via.suelo(q[0], q[2])));
      barrio(x, z).aceras.push([en(x, alto + 0.04, z, { gy: via.punto(s).rumbo }), Math.min(ancho, 3), paso + 0.06]);
    }
  }
  for (const [desde, hasta] of tramos) for (let s = desde + 8; s < hasta; s += 27) {
    const lado = Math.floor(s / 27) % 2 ? 7.2 : -7.2;
    const [x, , z] = via.junto(s, lado);
    if (casas.tocan(x, z, 0.8) || via.libre(x, z, 24) < 5 || Math.abs(via.suelo(x, z) - via.punto(s).y) > 2) continue;
    const donde = [x, via.suelo(x, z), z];
    barrio(x, z).farolas.push(en(...donde, { gy: via.punto(s).rumbo + (lado > 0 ? Math.PI / 2 : -Math.PI / 2) }));
    salida.farolas.push(donde);
  }
  for (const b of barrios.values()) {
    const [m, d, r] = [new Malla(), new Malla(), new Malla()];
    for (const c of b.casas) {
      const { rotulos, tendales, obra } = levantar(m, d, c, via);
      for (const { M, u, v, z, w, h, cual } of rotulos) {
        const k = 1 - (cual + 1) / ROTULOS.length;
        r.tira([0, 1].map((q) => [0, 1].map((e) => ({ p: new T.Vector3(u + (e - 0.5) * w, v + (q - 0.5) * h, z).applyMatrix4(M).toArray(), uv: [e, k + q / ROTULOS.length], normal: new T.Vector3(0, 0, 1).transformDirection(M).toArray() }))));
      }
      for (const [cara] of tendales) salida.tendales.push({ M: obra.caras[cara].M, ancha: obra.caras[cara].ancha, suelo: obra.suelo, x: c.x, z: c.z });
      yield;
    }
    for (const [M, ancho, largo] of b.aceras) acera(m, M, ancho, largo, 1.2);
    for (const M of b.farolas) farola(m, M);
    if (m.puntos) poner(m.pieza(materiales.casa), 'casa');
    if (d.puntos) poner(d.pieza(materiales.casa), 'detalle');
    if (r.puntos) poner(r.pieza(materiales.rotulo), 'detalle');
    yield;
  }
  // Los hitos del arcén, cada 50 metros y más seguidos en las curvas
  let m = new Malla();
  let desde = 0;
  const cerrar = () => { if (m.puntos) poner(m.pieza(materiales.solido), 'hito'); m = new Malla(); };
  for (let s = 0; s < via.largo; s += 25) {
    const { curvatura, rumbo } = via.punto(s);
    if (s - desde >= 300) { cerrar(); desde = s; }
    if (s % 50 && Math.abs(curvatura) < 0.004) continue;
    for (const lado of [-4.6, 4.6]) {
      const [x, y, z] = via.junto(s, lado);
      if (via.enPuente(s, 4) || via.libre(x, z, 24) <= 4.5 || casas.tocan(x, z, 0.6)) continue;
      const aqui = (h) => en(x, y - 0.2 + h, z, { gy: rumbo });
      m.meter(caja(0.13, 1, 0.09), '#fbfaf4', aqui(0.3)).meter(caja(0.135, 0.2, 0.095), '#23262e', aqui(0.64)).meter(caja(0.05, 0.12, 0.105), '#ffc21a', aqui(0.64));
    }
  }
  cerrar();
  yield;
}

/** Los carteles de los pueblos: la chapa sale de la hoja de texturas, como las fotos de los árboles. */
function* carteles(via, materiales, poner, hueco) {
  const todos = [...via.ficha.carteles.map((c) => [...c, 1]), ...via.ficha.cartelesVuelta.map((c) => [...c, -1])];
  const nombres = [...new Set(todos.map(([n]) => n))];
  for (const [nombre, s, lado] of todos) {
    const [x, , z] = via.junto(s, 6.2 * lado);
    const p = via.punto(s);
    const [ancho, alto] = [2.4, 0.76];
    const donde = en(x, Math.max(p.y - 0.5, via.suelo(x, z)), z, { gy: p.rumbo + (lado > 0 ? Math.PI : 0) });
    const postes = new Malla();
    for (const k of [-1, 1]) postes.meter(caja(0.07, 3.2, 0.05), '#9aa3ac', donde.clone().multiply(en(k * ancho * 0.4, 0.75, 0)));
    postes.meter(caja(ancho, alto, 0.02), '#aab2ba', donde.clone().multiply(en(0, 1.95, 0.03)));
    poner(postes.pieza(materiales.solido), 'hito');
    const chapa = new Malla().tira([-1, 1].map((v) => [-1, 1].map((u) => {
      const q = new T.Vector3((u * ancho) / 2, 1.95 + (v * alto) / 2, 0.05).applyMatrix4(donde);
      return { p: q.toArray(), uv: hueco(nombres.indexOf(nombre), (u + 1) / 2, (v + 1) / 2), normal: [Math.sin(p.rumbo) * -lado, 0, Math.cos(p.rumbo) * -lado] };
    })));
    poner(chapa.pieza(materiales.chapa), 'chapa');
  }
  yield;
  return nombres;
}

export const nombresDeCarteles = (via) => [...new Set([...via.ficha.carteles, ...via.ficha.cartelesVuelta].map(([n]) => n))];

/** El río, en malla menuda: las olas mueven sus puntos. */
function* rio(via, materiales, poner) {
  const [ANCHO, CORTES] = [12, 5];
  for (const r of via.rios) {
    let metros = 0;
    const largos = r.p.map(([x, z], i) => (metros += i ? Math.hypot(x - r.p[i - 1][0], z - r.p[i - 1][1]) : 0));
    for (let i = 0; i < r.p.length - 1; i += 12) {
      const vuelta = Math.floor(largos[i] / 15);
      const filas = [];
      const ultimo = Math.min(12, r.p.length - 1 - i) * CORTES;
      for (let q = 0; q <= ultimo; q += 1) {
        const [a, t] = [i + Math.min(Math.floor(q / CORTES), ultimo / CORTES - 1), 0];
        const f = q / CORTES - (a - i) + t;
        filas.push(Array.from({ length: ANCHO + 1 }, (_, e) => {
          const l = (e / ANCHO) * 2 - 1;
          const [p0, p1] = [a, a + 1].map((k) => r.junto(k, l * (r.p[k][2] / 2 + 3)));
          const ancho = r.p[a][2] + (r.p[a + 1][2] - r.p[a][2]) * f;
          return { p: p0.map((v, k) => v + (p1[k] - v) * f), uv: [(l * ancho) / 30, vuelta - (largos[a] + (largos[a + 1] - largos[a]) * f) / 15], color: '#3b93c4', normal: [0, 1, 0] };
        }));
      }
      poner(new Malla().tira(filas).pieza(materiales.agua), 'agua');
      yield;
    }
  }
}

/**
 * Levanta todo a ratos. poner(pieza, clase) recibe cada una.
 * @param hueco dónde cae en la hoja de texturas el punto (u, v) del cartel número n
 * @param tramos los que tienen calle; extra: más cosas que levantar, con las mismas pinturas
 * @returns { farolas, tendales }: dónde está cada farola y dónde cabe ropa tendida
 */
export function* levantarMundo(via, casas, mat, poner, hueco, tramos = CALLES, extra = null) {
  const deCasa = { side: T.DoubleSide, defines: { ES_CASA: 1 } };
  const materiales = {
    asfalto: mat.crear('ASFALTO', { dibujo: dibujoAsfalto(true), side: T.DoubleSide }), calle: mat.crear('ASFALTO', { dibujo: dibujoAsfalto(false), side: T.DoubleSide }),
    arcen: mat.crear('ARCEN', { side: T.DoubleSide }), solido: mat.crear('SOLIDO', { side: T.DoubleSide }), casa: mat.crear('SOLIDO', deCasa),
    agua: mat.crear('AGUA', { dibujo: dibujoAgua(), side: T.DoubleSide }), chapa: mat.crear('CHAPA', { side: T.DoubleSide }),
    rotulo: mat.crear('CHAPA', { side: T.DoubleSide, defines: { LETRERO: 1 }, uniforms: { atlas: { value: dibujoRotulos() } } }),
  };
  const salida = { farolas: [], tendales: [] };
  // Con foto aérea, el campo lleva los colores de verdad
  const foto = via.ficha.tinte ? { FOTO: 1 } : {};
  yield* terreno(via, mat.crear('SUELO', { defines: { CERCANO: 1, ...foto } }), mat.crear('SUELO', { defines: foto }), poner);
  yield* calzada(via, materiales, poner);
  yield* casasYPostes(via, casas, materiales, poner, salida, tramos);
  yield* carteles(via, materiales, poner, hueco);
  yield* rio(via, materiales, poner);
  if (extra) yield* extra(via, casas, { ...materiales, crear: (...a) => mat.crear(...a) }, poner);
  return salida;
}
