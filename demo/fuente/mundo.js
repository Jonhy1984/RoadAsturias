// Lo que no se mueve: terreno, carretera, casas, hitos, carteles y río. Las medidas y los colores son los del juego.
import * as T from '../../js/terceros/three.module.min.js';
import { en, lamina } from '../../js/dibujo/piezas.js';
import { CUADRO, MEDIO_ANCHO } from '../../js/mundo/carretera.js';
import { asiento, cubierta, seLevanta } from '../../js/mundo/casas.js';
import { dado, suerte } from './azar.js';
import { CRISTAL, LISO, Malla, PARED, TEJA } from './mallas.js';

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

// ---------- Los dibujos de ahora: hierba, asfalto y arcén, iguales que en el juego ----------

const repetido = (t, aniso = 8) => { t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = aniso; return t; };

function dibujoHierba() {
  return repetido(lamina(256, 256, (l, w, h) => {
    l.fillStyle = '#e9e9e9';
    l.fillRect(0, 0, w, h);
    const azar = dado(3);
    for (let i = 0; i < 1500; i += 1) {
      const [x, y, largo] = [azar() * w, azar() * h, 4 + azar() * 9];
      l.strokeStyle = azar() < 0.5 ? 'rgba(255,255,255,.55)' : 'rgba(120,140,110,.32)';
      l.lineWidth = 1.4;
      l.beginPath();
      l.moveTo(x, y);
      l.lineTo(x + (azar() - 0.5) * 5, y - largo);
      l.stroke();
    }
  }), 4);
}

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

function dibujoAsfalto(raya) {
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

function dibujoArcen() {
  return repetido(lamina(512, 512, (l, w, h) => {
    l.fillStyle = '#e9e9e9';
    l.fillRect(0, 0, w, h);
    const azar = dado(23);
    for (let i = 0; i < 3200; i += 1) {
      const r = 1.2 + azar() ** 3 * 4.5;
      l.fillStyle = azar() < 0.55 ? `rgba(60,60,60,${0.16 + azar() * 0.2})` : `rgba(255,255,255,${0.35 + azar() * 0.4})`;
      l.beginPath();
      l.ellipse(azar() * w, azar() * h, r, r * (0.5 + azar() * 0.5), azar() * 3, 0, 7);
      l.fill();
    }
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

function* terreno(via, material, material2, poner) {
  const trozos = new Set();
  const { x, z } = via.ficha;
  for (let i = 0; i < x.length; i += 6) {
    for (let a = Math.floor((x[i] - CORREDOR) / LADO); a <= Math.floor((x[i] + CORREDOR) / LADO); a += 1) {
      for (let b = Math.floor((z[i] - CORREDOR) / LADO); b <= Math.floor((z[i] + CORREDOR) / LADO); b += 1) trozos.add(`${a},${b}`);
    }
  }
  const n = new T.Vector3();
  for (const clave of trozos) {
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
    const pieza = m.pieza(material);
    pieza.userData.trozo = [a, b];
    poner(pieza, 'suelo');
    yield;
  }
  yield* lejano(via, material2, poner, (x1, z1) => trozos.has(`${Math.floor(x1 / LADO)},${Math.floor(z1 / LADO)}`));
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
    return m.pieza(material);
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
    poner(new Malla().tira(cortes.map((s) => [-MEDIO_ANCHO, MEDIO_ANCHO].map((l, i) => ({ p: via.junto(s, l), uv: [i, s / (12 * RAYAS) - vuelta] })))).pieza(materiales.asfalto), 'asfalto');
    for (const lado of [-1, 1]) {
      const borde = MEDIO_ANCHO + 0.1;
      // El verde del arcén va de 0 (gravilla) a 1 (hierba)
      const cortesDe = [[MEDIO_ANCHO - 0.05, -0.01, '#b7ad95', 0], [borde + 0.5, -0.05, '#a9a583', 0], [borde + 1.4, -0.14, '#86ba45', 0.9], [8.6, -0.75, '#79b03e', 1]];
      const orden = (f) => (lado > 0 ? f : f.reverse());
      const m = new Malla();
      m.tira(cortes.map((s) => orden(cortesDe.map(([l, y, c]) => ({ p: via.junto(s, l * lado, y), color: c, uv: [l / 6, (s - a) / 6 + (a / 6) % 1] })))));
      const verdes = orden(cortesDe.map((c) => c[3]));
      for (let k = 0; k < m.puntos; k += 1) m.c[k * 4 + 3] = verdes[k % 4];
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

const PAREDES = ['#fffaf0', '#f8ecd2', '#fbe3bd', '#f5d6c0', '#f3e9dd', '#e9d3a5', '#dfe9ee', '#f0c79b', '#fffdf6'];
const TEJAS = ['#d8623c', '#c95433', '#e0744a', '#b94f34'];
const caja = (x, y, z) => new T.BoxGeometry(x, y, z);

function levantar(m, casa, i, via) {
  const { x, z, giro, largo, ancho, alto } = casa;
  const [l, a] = [largo / 2, ancho / 2];
  const { suelo, fondo } = asiento(casa, via);
  const base = en(x, suelo, z, { gy: giro });
  const pared = PAREDES[Math.floor(suerte(i, 1) * PAREDES.length)];
  // Pegada al suelo, la pared ve menos cielo: por eso va partida en dos alturas
  const abajo = Math.min(1.2, alto * 0.4);
  m.meter(caja(ancho, abajo + fondo, largo), pared, base.clone().multiply(en(0, (abajo - fondo) / 2, 0)), PARED, (px, y) => (y < 0 ? 0.35 : 0.85));
  m.meter(caja(ancho, alto - abajo, largo), pared, base.clone().multiply(en(0, (alto + abajo) / 2, 0)), PARED, (px, y) => (y < 0 ? 0.85 : 0.8));
  const { azotea, cumbre, vuelo } = cubierta(casa);
  if (azotea) m.meter(caja(ancho + 0.5, 0.5, largo + 0.5), '#c8b8a2', base.clone().multiply(en(0, alto + 0.2, 0)), PARED);
  else {
    const tejado = new T.ExtrudeGeometry(new T.Shape([[-a - vuelo, 0], [a + vuelo, 0], [0, cumbre]].map(([p, q]) => new T.Vector2(p, q))), { depth: largo + vuelo * 2, bevelEnabled: false });
    m.meter(tejado, TEJAS[Math.floor(suerte(i, 2) * TEJAS.length)], base.clone().multiply(en(0, alto - 0.05, -l - vuelo)), TEJA);
  }
  if (ancho * largo < 45) return;
  const plantas = limitar(Math.round(alto / 3), 1, 8);
  const marco = suerte(i, 3) < 0.5 ? '#3d5f7d' : '#4a6b5a';
  const hueco = new T.PlaneGeometry(1, 1.35);
  for (const [cara, ancha, fuera] of [[0, ancho, l], [Math.PI, ancho, l], [Math.PI / 2, largo, a], [-Math.PI / 2, largo, a]]) {
    const cuantas = Math.min(9, Math.floor((ancha - 1) / 2.9));
    for (let p = 0; p < plantas; p += 1) {
      for (let k = 0; k < cuantas; k += 1) {
        const donde = base.clone().multiply(en(0, 0, 0, { gy: cara })).multiply(en((k - (cuantas - 1) / 2) * 2.9, 1.55 + p * 2.9, fuera + 0.03));
        if (p === 0 && k === 0 && cara === Math.PI / 2) m.meter(new T.PlaneGeometry(1.05, 2.1), '#8a5a34', donde.multiply(en(0, -0.45, 0)), LISO);
        else m.meter(hueco, marco, donde, CRISTAL);
      }
    }
  }
}

function* casasYPostes(via, casas, materiales, poner) {
  const barrios = new Map();
  for (const c of casas.lista) {
    if (!seLevanta(c, via)) continue;
    const clave = `${Math.floor(c.x / 200)},${Math.floor(c.z / 200)}`;
    if (!barrios.has(clave)) barrios.set(clave, []);
    barrios.get(clave).push(c);
  }
  for (const barrio of barrios.values()) {
    const m = new Malla();
    for (const c of barrio) levantar(m, c, c.numero, via);
    poner(m.pieza(materiales.solido), 'casa');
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
      if (via.libre(x, z, 24) <= 4.5 || casas.tocan(x, z, 0.6)) continue;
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

function* rio(via, materiales, poner) {
  for (const r of via.rios) {
    let metros = 0;
    const largos = r.p.map(([x, z], i) => (metros += i ? Math.hypot(x - r.p[i - 1][0], z - r.p[i - 1][1]) : 0));
    for (let i = 0; i < r.p.length - 1; i += 12) {
      const filas = Array.from({ length: Math.min(12, r.p.length - 1 - i) + 1 }, (_, k) => i + k);
      const vuelta = Math.floor(largos[i] / 15);
      poner(new Malla().tira(filas.map((k) => [-1, 0, 1].map((q) => ({ p: r.junto(k, q * (r.p[k][2] / 2 + 3)), uv: [(q * r.p[k][2]) / 30, vuelta - largos[k] / 15], color: '#3b93c4', normal: [0, 1, 0] })))).pieza(materiales.agua), 'agua');
      yield;
    }
  }
}

/**
 * Levanta todo a ratos. poner(pieza, clase) recibe cada una.
 * @param hueco dónde cae en la hoja de texturas el punto (u, v) del cartel número n
 */
export function* levantarMundo(via, casas, mat, poner, hueco) {
  const materiales = {
    asfalto: mat.crear('ASFALTO', { dibujo: dibujoAsfalto(true), side: T.DoubleSide }), calle: mat.crear('ASFALTO', { dibujo: dibujoAsfalto(false), side: T.DoubleSide }),
    arcen: mat.crear('ARCEN', { dibujo: dibujoArcen(), side: T.DoubleSide }), solido: mat.crear('SOLIDO', { side: T.DoubleSide }),
    agua: mat.crear('AGUA', { dibujo: dibujoAgua(), side: T.DoubleSide }), chapa: mat.crear('CHAPA', { side: T.DoubleSide }),
  };
  const hierba = dibujoHierba();
  yield* terreno(via, mat.crear('SUELO', { dibujo: hierba, defines: { CERCANO: 1 } }), mat.crear('SUELO', { dibujo: hierba }), poner);
  yield* calzada(via, materiales, poner);
  yield* casasYPostes(via, casas, materiales, poner);
  yield* carteles(via, materiales, poner, hueco);
  yield* rio(via, materiales, poner);
}
