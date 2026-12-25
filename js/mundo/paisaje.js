// Lo que se ve alrededor de una carretera: el terreno de verdad, praos, árboles, casas, carteles y la autovía.
import * as T from '../terceros/three.module.min.js';
import { crearAdornos, pisadoEnSalidas } from './adornos.js';
import { crearAficion } from './aficion.js';
import { caja, en, juntar, lamina, LETRA } from '../dibujo/piezas.js';
import { CUADRO, MEDIO_ANCHO, suave } from './carretera.js';
import { Casas, asiento, cubierta, seLevanta } from './casas.js';
import { crearCanoa } from './canoa.js';
import { crearEstatua } from './estatua.js';
import { crearGijon, crearTuneles, pisadoEnGijon } from './gijon.js';
import { traerFiestas } from './fechas.js';
import { crearEscanciador, crearFigura } from './figuras.js';
import { crearCampo } from './campo/campo.js';
import { repartirCampo } from './campo/reparto.js';
import { crearLugar } from './lugar/lugar.js';
import { crearPaisanaje } from './paisanaje.js';
import { crearSella } from './parajes/sella.js';
import { crearRio } from './rio.js';
import { crearAndarin } from './vecinos/andarin.js';
import { LEE, anchoDeFlecha, metroJunto, ponerFlecha, proximaRotonda, rumboEnCarretera, rumboEnCruce } from './de-cara.js';
import { Recorrido } from './recorrido.js';
import { Turno } from './turno.js';
import { Zonas } from './zonas.js';

/** Azar siempre igual: el mismo sitio sale igual todos los días. */
function dado(semilla) {
  let n = semilla | 0;
  return () => {
    n = (n + 0x6d2b79f5) | 0;
    let t = Math.imul(n ^ (n >>> 15), 1 | n);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const suerte = (i, j, k = 0) => dado(Math.imul(i, 73856093) ^ Math.imul(j, 19349663) ^ Math.imul(k, 83492791))();
const CORREDOR = 224; // metros a cada lado con terreno fino
const TROZO = 32; // cuadros por trozo de terreno
const LADO = TROZO * CUADRO; // el mundo se monta por zonas de este tamaño
const color = (c) => new T.Color(c);

// ---------- El color del campo ----------

const PRAOS = ['#7fbf3f', '#8cc63f', '#74b43c', '#97c94a', '#6cab3a', '#a5cd55'].map(color);
const TIERRA = { bosque: color('#4f8f3a'), pueblo: color('#93bf62'), matorral: color('#83b148'), cultivo: color('#c3b45c'), roca: color('#a9a58f'), arena: color('#e6d6a4') };
const FINCA = 62;

/** Las fincas: cada prau con su verde. Devuelve el tono y lo cerca que queda la linde. */
function finca(x, z) {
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
function tonoDelCampo(via, x, z, alto) {
  const uso = via.uso(x, z);
  mezcla.copy(PRAOS[finca(x, z).cual]);
  if (uso === 1) mezcla.lerp(TIERRA.bosque, 0.8);
  else if (uso === 2) mezcla.lerp(TIERRA.pueblo, 0.6);
  else if (uso === 3) mezcla.lerp(TIERRA.matorral, 0.35);
  else if (uso === 4) mezcla.lerp(TIERRA.cultivo, 0.6);
  if (via.orilla(x, z) !== null) mezcla.copy(TIERRA.arena);
  else if (alto < 1) mezcla.lerp(TIERRA.arena, 0.7);
  return mezcla;
}

const NIEVE = color('#f4f8fc').multiplyScalar(1.3);
const NIEVE_LEJOS = color('#ffffff').multiplyScalar(8); // mucho más que blanca, para que asome entre la calima
/** Desde qué altura están nevados los picos, según el mes: de noviembre a mayo, y el resto del año nada. */
export const cotaDeNieve = (mes) => [1050, 1050, 1200, 1500, 1900, Infinity, Infinity, Infinity, Infinity, Infinity, 1600, 1150][mes];
/** Los picos de lejos, con su nieve si toca. Junto a la carretera ya pasó la quitanieves. */
function nevar(tono, alto, cota, x, z, nieve = NIEVE) {
  const t = suave(cota - 60, cota + 160, alto + 90 * Math.sin(x / 230) * Math.sin(z / 310));
  return t > 0 ? tono.lerp(nieve, t) : tono;
}

/** Hierba dibujada en pequeño, para que se note que uno avanza. */
function texturaHierba() {
  const t = lamina(256, 256, (l, w, h) => {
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
  });
  t.wrapS = T.RepeatWrapping;
  t.wrapT = T.RepeatWrapping;
  return t;
}

// ---------- El terreno ----------

/** Superficie de esquinas sueltas con índice; quita los cuadros que no interesan. */
function malla({ nx, nz, sitio, tono, vale = () => true, dibujo = 5 }) {
  const n = nx * nz;
  const p = new Float32Array(n * 3);
  const c = new Float32Array(n * 3);
  const uv = new Float32Array(n * 2);
  for (let j = 0; j < nz; j += 1) {
    for (let i = 0; i < nx; i += 1) {
      const k = j * nx + i;
      const q = sitio(i, j);
      p.set(q, k * 3);
      tono(q[0], q[2], q[1], i, j).toArray(c, k * 3);
      uv.set([q[0] / dibujo, q[2] / dibujo], k * 2);
    }
  }
  const caras = [];
  for (let j = 0; j < nz - 1; j += 1) {
    for (let i = 0; i < nx - 1; i += 1) {
      if (!vale(i, j)) continue;
      const a = j * nx + i;
      caras.push(a, a + nx, a + 1, a + 1, a + nx, a + nx + 1);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(p, 3));
  g.setAttribute('color', new T.BufferAttribute(c, 3));
  g.setAttribute('uv', new T.BufferAttribute(uv, 2));
  g.setIndex(caras);
  return g;
}

/** Un cuadrado de terreno fino. */
function* trozoDeTerreno(via, material, a, b) {
  const [i0, j0] = [a * TROZO, b * TROZO];
  // Se calculan antes las alturas, a ratos, que es lo que cuesta
  for (let j = -1; j <= TROZO + 1; j += 1) {
    for (let i = -1; i <= TROZO + 1; i += 1) via.esquina(i0 + i, j0 + j);
    if (j % 3 === 0) yield;
  }
  const g = malla({
    nx: TROZO + 1, nz: TROZO + 1,
    sitio: (i, j) => [(i0 + i) * CUADRO, via.esquina(i0 + i, j0 + j), (j0 + j) * CUADRO],
    tono: (px, pz, alto) => tonoDelCampo(via, px, pz, alto),
  });
  yield;
  // Las normales salen de las esquinas vecinas, para que no se note la junta entre trozos
  const normal = new T.Vector3();
  const normales = new Float32Array((TROZO + 1) ** 2 * 3);
  for (let j = 0; j <= TROZO; j += 1) {
    for (let i = 0; i <= TROZO; i += 1) {
      const [m, n] = [i0 + i, j0 + j];
      normal.set(via.esquina(m - 1, n) - via.esquina(m + 1, n), 2 * CUADRO, via.esquina(m, n - 1) - via.esquina(m, n + 1)).normalize();
      normal.toArray(normales, (j * (TROZO + 1) + i) * 3);
    }
  }
  g.setAttribute('normal', new T.BufferAttribute(normales, 3));
  const m = new T.Mesh(g, material);
  m.receiveShadow = true;
  return m;
}

const PLACA = 32; // cuadros del terreno grueso que van juntos
const HUNDIDO = 200; // metros que baja donde ya hay terreno fino: más que el desfiladero más hondo

/** El terreno grueso y las montañas. tapar(a, b, si) lo hunde o lo levanta donde ya hay terreno fino. */
function* terrenoLejano(via, material) {
  const { cerca, lejos } = via.ficha;
  const grupo = new T.Group();
  const p = cerca.paso;
  const cota = cotaDeNieve(new Date().getMonth());
  const tapados = new Set();
  const cubierto = (x, z) => tapados.has(`${Math.floor(x / LADO)},${Math.floor(z / LADO)}`);
  const altura = (x, z) => {
    const alto = via.monte(x, z);
    if (alto <= 0.6) return -4;
    return alto - ([[0, 0], [p, 0], [-p, 0], [0, p], [0, -p]].every(([a, b]) => cubierto(x + a, z + b)) ? HUNDIDO : 0.4);
  };
  const placas = new Map();
  const normal = new T.Vector3();
  for (let a = 0; a * PLACA < cerca.nx - 1; a += 1) {
    for (let b = 0; b * PLACA < cerca.nz - 1; b += 1) {
      const [nx, nz] = [Math.min(PLACA, cerca.nx - 1 - a * PLACA) + 1, Math.min(PLACA, cerca.nz - 1 - b * PLACA) + 1];
      const [x0, z0] = [cerca.x + a * PLACA * p, cerca.z + b * PLACA * p];
      const g = malla({
        nx, nz, dibujo: 9,
        sitio: (i, j) => [x0 + i * p, altura(x0 + i * p, z0 + j * p), z0 + j * p],
        tono: (x, z) => { const alto = via.monte(x, z); return nevar(tonoDelCampo(via, x, z, alto), alto, via.enCorredor(x, z) ? Infinity : cota, x, z); },
      });
      const normales = new Float32Array(nx * nz * 3);
      for (let k = 0; k < nx * nz; k += 1) {
        const [x, z] = [x0 + (k % nx) * p, z0 + Math.floor(k / nx) * p];
        normal.set(via.monte(x - p, z) - via.monte(x + p, z), 2 * p, via.monte(x, z - p) - via.monte(x, z + p)).normalize().toArray(normales, k * 3);
      }
      g.setAttribute('normal', new T.BufferAttribute(normales, 3));
      g.computeBoundingSphere();
      g.boundingSphere.radius += HUNDIDO;
      grupo.add(new T.Mesh(g, material));
      placas.set(`${a},${b}`, { g, nx, nz, x0, z0 });
      yield;
    }
  }
  const tapar = (a, b, si) => {
    tapados[si ? 'add' : 'delete'](`${a},${b}`);
    const [x0, x1, z0, z1] = [a * LADO - p, (a + 1) * LADO + p, b * LADO - p, (b + 1) * LADO + p];
    const placa = (x, desde) => Math.floor((x - desde) / (PLACA * p));
    for (let m = placa(x0, cerca.x); m <= placa(x1, cerca.x); m += 1) {
      for (let n = placa(z0, cerca.z); n <= placa(z1, cerca.z); n += 1) {
        const q = placas.get(`${m},${n}`);
        if (!q) continue;
        const { position } = q.g.attributes;
        for (let i = Math.max(0, Math.ceil((x0 - q.x0) / p)); i < q.nx && q.x0 + i * p <= x1; i += 1) {
          for (let j = Math.max(0, Math.ceil((z0 - q.z0) / p)); j < q.nz && q.z0 + j * p <= z1; j += 1) position.setY(j * q.nx + i, altura(q.x0 + i * p, q.z0 + j * p));
        }
        position.needsUpdate = true;
      }
    }
  };
  const [x0, x1, z0, z1] = [cerca.x, cerca.x + (cerca.nx - 1) * cerca.paso, cerca.z, cerca.z + (cerca.nz - 1) * cerca.paso];
  const verde = color('#6fa54a');
  const monte = color('#8a9a80');
  // Bajo el terreno de cerca, las montañas de lejos van más hondas que el valle más hondo de alrededor
  const fondoDelValle = (x, z) => {
    let hondo = Infinity;
    for (let i = -lejos.paso; i <= lejos.paso; i += 2 * p) {
      for (let j = -lejos.paso; j <= lejos.paso; j += 2 * p) hondo = Math.min(hondo, via.monte(x + i, z + j));
    }
    return hondo;
  };
  // Lo hondo del valle se calcula antes, a ratos, que es lo que cuesta
  const lejanos = new Float32Array(lejos.nx * lejos.nz);
  for (let j = 0; j < lejos.nz; j += 1) {
    for (let i = 0; i < lejos.nx; i += 1) {
      const [x, z] = [lejos.x + i * lejos.paso, lejos.z + j * lejos.paso];
      const alto = via.lejania(x, z);
      const dentro = x > x0 + 500 && x < x1 - 500 && z > z0 + 500 && z < z1 - 500;
      lejanos[j * lejos.nx + i] = dentro ? fondoDelValle(x, z) - 40 : alto <= 1 ? -8 : alto - 3;
    }
    yield;
  }
  const remoto = malla({
    nx: lejos.nx, nz: lejos.nz, dibujo: 200,
    sitio(i, j) {
      const [x, z] = [lejos.x + i * lejos.paso, lejos.z + j * lejos.paso];
      return [x, lejanos[j * lejos.nx + i], z];
    },
    tono: (x, z, alto) => nevar(mezcla.copy(verde).lerp(monte, suave(500, 1500, alto)), alto, cota, x, z, NIEVE_LEJOS),
  });
  yield;
  remoto.computeVertexNormals();
  yield;
  const liso = new T.MeshLambertMaterial({ vertexColors: true });
  grupo.add(new T.Mesh(remoto, liso));
  const mar = new T.Mesh(new T.PlaneGeometry(160000, 70000).rotateX(-Math.PI / 2), new T.MeshLambertMaterial({ color: '#3f9fd0' }));
  mar.position.set(0, 0, -32000);
  grupo.add(mar);
  // Los lagos de montaña: una lámina lisa a su altura, con el fondo del terreno por debajo
  for (const { lamina, y } of via.lagos) {
    const lago = new T.Mesh(new T.ShapeGeometry(new T.Shape(lamina.map(([x, z]) => new T.Vector2(x, -z)))).rotateX(-Math.PI / 2), new T.MeshLambertMaterial({ color: '#2f86b8' }));
    lago.position.y = y;
    grupo.add(lago);
  }
  return { grupo, tapar };
}

// ---------- La calzada ----------

const RAYAS = 3; // rayas del medio que caben en un dibujo del asfalto, una cada 12 metros

/** Manchas, parches y grietas selladas: lo que se ve pasar cerca de la rueda, y dice lo deprisa que se va. */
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
  // Las grietas, tapadas con betún: casi todas atraviesan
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

function texturaAsfalto(raya) {
  // La de las rayas lleva tres seguidas, para que las grietas y los parches tarden en repetirse
  const veces = raya ? RAYAS : 1;
  const t = lamina(512, 1024 * veces, (l, w, h) => {
    l.fillStyle = '#7d8290';
    l.fillRect(0, 0, w, h);
    const azar = dado(raya ? 9 : 10);
    if (raya) gastar(l, w, h, azar);
    for (let i = 0; i < 9000 * veces; i += 1) {
      l.fillStyle = azar() < 0.5 ? 'rgba(255,255,255,.13)' : 'rgba(20,28,48,.16)';
      l.fillRect(azar() * w, azar() * h, 2, 2 + azar() * 3);
    }
    // Rodadas, un pelo más claras
    for (const x of [0.17, 0.35, 0.65, 0.83]) {
      l.fillStyle = 'rgba(255,255,255,.045)';
      l.fillRect((x - 0.045) * w, 0, 0.09 * w, h);
    }
    if (!raya) return;
    l.fillStyle = '#fbf8ee';
    l.fillRect(0.045 * w, 0, 0.018 * w, h);
    l.fillRect(0.937 * w, 0, 0.018 * w, h);
    for (let i = 0; i < veces; i += 1) l.fillRect(0.491 * w, (i * h) / veces, 0.018 * w, (0.36 * h) / veces);
  });
  t.wrapS = T.RepeatWrapping;
  t.wrapT = T.RepeatWrapping;
  t.anisotropy = 16;
  return t;
}

const GRAVA = 6; // metros que mide el dibujo del arcén

/** El arcén, visto de cerca: chinas y matas aplastadas. En grises, que el color lo pone cada franja. */
function texturaArcen() {
  const t = lamina(512, 512, (l, w, h) => {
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
  });
  t.wrapS = T.RepeatWrapping;
  t.wrapT = T.RepeatWrapping;
  t.anisotropy = 16;
  return t;
}

/** Tira de triángulos: por cada corte, una fila de puntos [x, y, z]. */
export function tira(filas, { colores, uvs } = {}) {
  const ancho = filas[0].length;
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(filas.flat(2), 3));
  if (uvs) g.setAttribute('uv', new T.Float32BufferAttribute(uvs.flat(2), 2));
  if (colores) g.setAttribute('color', new T.Float32BufferAttribute(filas.flatMap(() => colores.flatMap((c) => color(c).toArray())), 3));
  const caras = [];
  for (let f = 0; f < filas.length - 1; f += 1) {
    for (let i = 0; i < ancho - 1; i += 1) {
      const a = f * ancho + i;
      // De izquierda a derecha y hacia delante, mirando hacia arriba
      caras.push(a, a + 1, a + ancho, a + 1, a + ancho + 1, a + ancho);
    }
  }
  g.setIndex(caras);
  g.computeVertexNormals();
  return g;
}

/** Junta varias tiras en una sola pieza. */
export function fundir(piezas, datos = [['position', 3], ['normal', 3], ['uv', 2]]) {
  const g = new T.BufferGeometry();
  for (const [nombre, tam] of datos) {
    g.setAttribute(nombre, new T.Float32BufferAttribute(piezas.flatMap((p) => Array.from(p.attributes[nombre].array)), tam));
  }
  let antes = 0;
  g.setIndex(piezas.flatMap((p) => {
    const caras = Array.from(p.index.array, (i) => i + antes);
    antes += p.attributes.position.count;
    return caras;
  }));
  return g;
}

function* crearCalzada(via) {
  const grupo = new T.Group();
  const asfalto = new T.MeshLambertMaterial({ map: texturaAsfalto(true) });
  const liso = new T.MeshLambertMaterial({ map: texturaAsfalto(false) });
  const cuneta = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
  const arcen = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide, map: texturaArcen() });
  const poner = (g, m, sombra = true) => {
    const o = new T.Mesh(g, m);
    o.receiveShadow = sombra;
    o.userData.hasta = 2600;
    grupo.add(o);
  };
  // Cada rotonda parte la carretera; si está al final, ahí se acaba
  const tramos = [[0, via.largo]];
  const { ramal } = via.ficha;
  via.rotondas.forEach(({ s: [entra, sale] }, i) => {
    const [desde] = tramos.pop();
    const ultima = sale >= via.largo - 1;
    // La de lo alto de un ramal acaba ahí, y la carretera sigue desde la rotonda de la que salía
    const arriba = i === ramal?.arriba;
    tramos.push([desde, ultima || arriba ? sale : entra + 9]);
    if (!ultima) tramos.push([arriba ? (ramal.salto + 1) * via.paso : sale - 9, via.largo]);
  });
  // En el salto del túnel también se corta
  const corte = tramos.findIndex(([a, b]) => via.saltoEn > a && via.saltoEn < b);
  if (via.saltoEn && corte >= 0) tramos.splice(corte, 1, [tramos[corte][0], via.saltoEn - 0.01], [via.saltoEn, tramos[corte][1]]);
  const { muro } = via.ficha;
  if (via.detras) tramos.unshift([via.desde, 0]);
  const urbano = (s) => muro && s < muro.s[1];
  for (const [desde, hasta] of tramos) {
    for (let a = desde, b; a < hasta - 0.5; a = b) {
      yield;
      b = Math.min(hasta, a + 240, urbano(a) ? muro.s[1] : Infinity);
      const cortes = Array.from({ length: Math.ceil((b - a) / 2) + 1 }, (_, i) => Math.min(b, a + i * 2));
      const borde = MEDIO_ANCHO + 0.1;
      poner(tira(cortes.map((s) => [-MEDIO_ANCHO, MEDIO_ANCHO].map((l) => via.junto(s, l))), { uvs: cortes.map((s) => [[0, s / (12 * RAYAS)], [1, s / (12 * RAYAS)]]) }), asfalto);
      for (const lado of urbano(b - 1) ? [] : [-1, 1]) {
        // Borde de gravilla y hierba que baja hasta meterse en el prau
        const fila = (s) => [[MEDIO_ANCHO - 0.05, -0.01], [borde + 0.5, -0.05], [borde + 1.4, -0.14], [via.enPuente(s) ? borde + 1.4 : 8.6, via.enPuente(s) ? -0.2 : -0.75]].map(([l, y]) => via.junto(s, l * lado, y));
        const orden = (f) => (lado > 0 ? f : f.reverse());
        const tonos = orden(['#b7ad95', '#a9a583', '#86ba45', '#79b03e']);
        const uvs = cortes.map((s) => orden([0, 0.55, 1.45, 5].map((l) => [l / GRAVA, s / GRAVA])));
        poner(tira(cortes.map((s) => orden(fila(s))), { colores: tonos, uvs }), arcen);
      }
    }
  }
  for (const { x, z, y, radio, dentro, fuera } of via.rotondas) {
    const isleta = radio - dentro;
    const vuelta = Array.from({ length: 97 }, (_, i) => (i / 96) * Math.PI * 2);
    const aro = (rs, ys) => vuelta.map((a) => rs.map((r, i) => [x + Math.cos(a) * r, y + ys[i], z + Math.sin(a) * r]).reverse());
    poner(tira(aro([isleta, radio + fuera], [0.03, 0.03]), { uvs: vuelta.map((a) => [[0, (a * radio) / 12], [1, (a * radio) / 12]]) }), liso);
    const raya = new T.MeshLambertMaterial({ color: '#fbf8ee' });
    poner(tira(aro([isleta + 0.3, isleta + 0.5], [0.045, 0.045])), raya);
    poner(tira(aro([radio + fuera - 0.05, radio + fuera + 3.5], [-0.07, -0.75]), { colores: ['#79b03e', '#a9a583'] }), cuneta);
    poner(tira(aro([isleta - 0.4, isleta - 0.4, isleta], [0.25, 0.25, 0.25]), { colores: ['#fffdf6', '#fffdf6', '#fffdf6'] }), cuneta);
    poner(tira(aro([isleta, isleta], [0.25, 0]), { colores: ['#d8d2c4', '#d8d2c4'] }), cuneta);
    // La isleta: un montículo verde
    const isla = [0, 0.15, 0.33, 0.55, 0.78, 1].map((k) => k * (isleta - 0.4));
    poner(tira(aro(isla, isla.map((r) => 0.25 + 1.9 * (1 - suave(3, isleta - 1, r)))), { colores: isla.map((_, i) => (i < 2 ? '#e8667a' : i === 2 ? '#ffd23f' : '#8cc63f')).reverse() }), cuneta);
  }
  // Las entradas y salidas de las rotondas, asfaltadas por donde pasa la bici
  const asfaltar = (puntos) => {
    const cada = puntos.filter((_, i) => i % 3 === 0 || i === puntos.length - 1);
    const borde = (p, l) => [p.x - Math.cos(p.rumbo) * l, p.y + 0.02, p.z + Math.sin(p.rumbo) * l];
    poner(tira(cada.map((p) => [borde(p, -1.6), borde(p, 1.9)]), { uvs: cada.map((_, i) => [[0, i / 8], [0.5, i / 8]]) }), liso);
  };
  new Recorrido(via).giros.forEach(asfaltar);
  // En un cruce sin rotonda, el arcén se asfalta donde arranca la otra carretera, abierto en abanico
  for (const [desde, hasta, lado] of via.ficha.bocas ?? []) {
    const cortes = Array.from({ length: Math.ceil(hasta - desde) + 1 }, (_, i) => Math.min(hasta, desde + i));
    const filas = cortes.map((s) => {
      const abre = suave(desde, desde + 9, s) * (1 - suave(hasta - 9, hasta, s));
      const fila = [[0, -0.004], [0.12, 0.02], [0.3, -0.03], [0.6, -0.16], [1, -0.4]].map(([k, y]) => {
        const l = MEDIO_ANCHO - 0.02 + 6.4 * k * abre;
        const [a, alto, b] = via.junto(s, l * lado, y + 0.02);
        return [a, Math.max(alto, k > 0.2 && abre > 0.3 ? via.suelo(a, b) + 0.32 : -Infinity), b];
      });
      return lado > 0 ? fila : fila.reverse();
    });
    poner(tira(filas, { uvs: filas.map((_, i) => [0, 0.2, 0.4, 0.6, 1].map((u) => [u, i / 12])) }), liso);
  }
  return { grupo, asfaltar };
}

/** Las otras carreteras, sin rayas, tumbadas sobre el terreno. Van juntas, que dibujarlas de una en una cuesta más. */
function* crearCalles(via, calles, material) {
  const piezas = [];
  for (const [ancho, ...puntos] of calles) {
    yield;
    const entera = [];
    for (let i = 0; i < puntos.length - 2; i += 2) {
      const [ax, az, bx, bz] = puntos.slice(i, i + 4);
      const largo = Math.hypot(bx - ax, bz - az);
      const n = Math.max(1, Math.ceil(largo / 4));
      for (let k = i ? 1 : 0; k <= n; k += 1) entera.push([ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n]);
    }
    if (entera.some(([x, z]) => via.distanciaAutovia(x, z) < 16)) continue;
    for (const linea of fueraDelAgua(via, entera)) piezas.push(tenderCalle(via, linea, ancho));
    if (ancho >= 6) for (const linea of sobreElRio(via, entera)) piezas.push(tenderPuente(via, linea, ancho));
  }
  if (!piezas.length) return null;
  const m = new T.Mesh(fundir(piezas), material);
  m.receiveShadow = true;
  m.userData.hasta = 2600;
  return m;
}

/** Los trozos de una calle que no se meten en la ría ni en el Sella. Los cabos sueltos que quedan se quitan. */
function fueraDelAgua(via, entera) {
  const moja = ([x, z]) => { const lago = via.lagoCerca(x, z); return lago?.corta && lago.d < 7; };
  if (!entera.some(moja)) return [entera];
  const trozos = [[]];
  for (const p of entera) {
    if (!moja(p)) trozos.at(-1).push(p);
    else if (trozos.at(-1).length) trozos.push([]);
  }
  return trozos.filter((t) => t.length > 8);
}

/** Los trozos de una calle ancha que cruzan un río, de tierra a tierra. */
function sobreElRio(via, entera) {
  const trozos = [];
  let abierto = null;
  entera.forEach((p, i) => {
    const lago = via.rios.length ? via.lagoCerca(...p) : null;
    if (!lago?.rio || lago.d > 11) { abierto = null; return; }
    if (!abierto) trozos.push(abierto = i ? [entera[i - 1]] : []);
    abierto.push(p);
  });
  const seco = ([x, z]) => (via.lagoCerca(x, z)?.d ?? 99) > 3;
  return trozos.filter((t) => t.length > 6 && t.length < 90 && seco(t[0]) && seco(t.at(-1)));
}

/** El puente de una calle: un tablero liso de orilla a orilla. */
function tenderPuente(via, linea, ancho) {
  const alto = ([x, z]) => via.suelo(x, z) + 0.2;
  const [a, b] = [alto(linea[0]), alto(linea.at(-1))];
  const agua = via.lagoCerca(...linea[linea.length >> 1])?.y ?? -99;
  const filas = linea.map(([x, z], i) => {
    const [p, q] = [linea[Math.max(0, i - 1)], linea[Math.min(linea.length - 1, i + 1)]];
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    const t = i / (linea.length - 1);
    const y = Math.max(a + (b - a) * t, agua + 2.6 * Math.min(1, t * 5, (1 - t) * 5));
    return [[-1, -0.8], [-1, 0], [1, 0], [1, -0.8]].map(([k, baja]) => [x - ((q[1] - p[1]) / l) * (ancho / 2 + 0.3) * k, y + baja, z + ((q[0] - p[0]) / l) * (ancho / 2 + 0.3) * k]);
  });
  return tira(filas, { uvs: filas.map((_, i) => [0, 0.1, 0.9, 1].map((u) => [u, i / 3])) });
}

function tenderCalle(via, linea, ancho) {
  let metros = 0;
  const uvs = [];
  const filas = linea.map(([x, z], i) => {
    const [p, q] = [linea[Math.max(0, i - 1)], linea[Math.min(linea.length - 1, i + 1)]];
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    const [dx, dz] = [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
    if (i) metros += Math.hypot(x - linea[i - 1][0], z - linea[i - 1][1]);
    uvs.push([-1, 0, 1].map((k) => [(k + 1) / 2, metros / 12]));
    return [-1, 0, 1].map((k) => {
      const [a, b] = [x - (dz * ancho * k) / 2, z + (dx * ancho * k) / 2];
      return [a, via.suelo(a, b) + (via.distancia(a, b, 12) < 12 ? 0.3 : 0.14), b];
    });
  });
  return tira(filas, { uvs });
}

// ---------- La autovía, su puente y su paso por debajo ----------

function* crearAutovia(via) {
  const grupo = new T.Group();
  const liso = new T.MeshLambertMaterial({ map: texturaAsfalto(false) });
  const obra = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
  const partes = [];
  const hormigon = '#cfcabd';
  for (const a of via.autovias) {
    yield;
    const n = a.x.length;
    const filas = (cotas) => a.x.map((x, i) => {
      const [p, q] = [Math.max(0, i - 1), Math.min(n - 1, i + 1)];
      const l = Math.hypot(a.x[q] - a.x[p], a.z[q] - a.z[p]) || 1;
      const [dx, dz] = [(a.x[q] - a.x[p]) / l, (a.z[q] - a.z[p]) / l];
      return cotas.map(([lado, alto]) => [x - dz * lado, a.y[i] + alto, a.z[i] + dx * lado]);
    });
    grupo.add(new T.Mesh(tira(filas([[-5, 0], [5, 0]]), { uvs: a.x.map((_, i) => [[0, (i * 10) / 12], [1, (i * 10) / 12]]) }), liso));
    for (const lado of [-4.4, 4.4]) grupo.add(new T.Mesh(tira(filas([[lado - 0.09, 0.03], [lado + 0.09, 0.03]])), new T.MeshLambertMaterial({ color: '#fbf8ee' })));
    // Los quitamiedos
    for (const lado of [-5.4, 5.4]) grupo.add(new T.Mesh(tira(filas([[lado, 0.4], [lado, 0.8]]), { colores: ['#b9c0c8', '#dfe4e8'] }), obra));
    if (!a.sobre) continue;
    // Va por encima: tablero y pilares, dejando libre la carretera
    const cerca = a.x.map((x, i) => Math.hypot(x - a.cruce.x, a.z[i] - a.cruce.z));
    const tablero = filas([[-5.6, 0.9], [-5.6, -1.3], [5.6, -1.3], [5.6, 0.9]]).filter((_, i) => cerca[i] < 62);
    grupo.add(new T.Mesh(tira(tablero, { colores: [hormigon, '#b4ae9f', '#8f897b', hormigon] }), obra));
    a.x.forEach((x, i) => {
      if (cerca[i] > 60 || via.distancia(x, a.z[i], 30) < 9 || i % 2) return;
      const pie = via.suelo(x, a.z[i]);
      if (a.y[i] - pie > 2.4) partes.push([new T.CylinderGeometry(0.8, 0.9, a.y[i] - pie, 12), hormigon, en(x, (a.y[i] + pie) / 2 - 0.9, a.z[i])]);
    });
  }
  for (const [desde, hasta] of via.puentes) {
    yield;
    // El puente por el que pasa la carretera: losa, pretiles y pilas
    const cortes = Array.from({ length: Math.ceil((hasta - desde) / 3) + 1 }, (_, i) => Math.min(hasta, desde + i * 3));
    const l = MEDIO_ANCHO + 1.5;
    grupo.add(new T.Mesh(tira(cortes.map((s) => [[-l, 0.95], [-l, -1.3], [l, -1.3], [l, 0.95]].map(([a, y]) => via.junto(s, a, y))), { colores: [hormigon, '#b4ae9f', '#8f897b', hormigon] }), obra));
    for (const lado of [-1, 1]) {
      grupo.add(new T.Mesh(tira(cortes.map((s) => [[l - 0.3, -0.1], [l - 0.3, 0.95], [l + 0.06, 0.95]].map(([a, y]) => via.junto(s, a * lado, y))), { colores: ['#d8d2c4', '#fffdf6', '#fffdf6'] }), obra));
    }
    for (let s = desde + 8; s < hasta; s += 12) {
      const [x, y, z] = via.junto(s, 0);
      const pie = via.suelo(x, z);
      if (via.distanciaAutovia(x, z) > 6.5 && y - pie > 3) partes.push([new T.CylinderGeometry(0.9, 1, y - pie, 12), hormigon, en(x, (y + pie) / 2 - 1.2, z)]);
    }
  }
  if (partes.length) grupo.add(new T.Mesh(juntar(partes), obra));
  return grupo;
}

// ---------- Árboles ----------

function formasDeArbol() {
  const copa = (radio, x, y, z, detalle, claro, oscuro, estirada = 0.9) => {
    const g = new T.IcosahedronGeometry(radio, detalle);
    const [a, b] = [color(claro), color(oscuro)];
    return [g, (px, py) => mezcla.copy(b).lerp(a, suave(-radio * 0.8, radio * 0.9, py)), en(x, y, z, { sy: estirada })];
  };
  const tronco = (alto, grueso, corteza = '#b98a60') => [new T.CylinderGeometry(grueso * 0.7, grueso, alto, 6, 1, true), corteza, en(0, alto / 2, 0)];
  const claro = '#ffffff';
  const oscuro = '#9fb39a';
  return {
    // Carbayu, castañar y ocalito; la forma «lejos» es la de los que quedan a más de 60 metros
    carbayu: juntar([tronco(2.6, 0.32), copa(2.3, 0, 4.4, 0, 2, claro, oscuro), copa(1.6, 1.5, 3.7, 0.5, 1, claro, oscuro), copa(1.5, -1.3, 3.9, -0.7, 1, claro, oscuro)]),
    ocalito: juntar([tronco(8, 0.2, '#d9cdb8'), copa(1.35, 0, 8.6, 0, 1, claro, oscuro, 1.9), copa(0.95, 0.75, 6.9, 0.3, 1, claro, oscuro, 1.3), copa(0.8, -0.65, 7.7, -0.3, 1, claro, oscuro, 1.4)]),
    lejos: juntar([tronco(2.4, 0.3), copa(2.7, 0, 4.4, 0, 1, claro, oscuro)]),
    mato: juntar([copa(1.05, 0, 0.6, 0, 1, claro, oscuro), copa(0.8, 0.9, 0.45, 0.2, 1, claro, oscuro)]),
  };
}

const HOJAS = ['#5fa838', '#4f9a35', '#77b540', '#8fbf45', '#3f8a3a', '#b8b03c'].map(color);
const OCALITOS = ['#6f9f5f', '#7fae68', '#5f9156'].map(color);

const PASO = 9;

/** Los árboles y setos de una zona. */
function* crearArboles(via, casas, material, formas, a, b) {
  const listas = new Map();
  const colocar = (tipo, x, z, tam, giro, tono) => {
    if (!listas.has(tipo)) listas.set(tipo, []);
    listas.get(tipo).push([en(x, via.suelo(x, z) - 0.15, z, { gy: giro, sx: tam, sy: tam * (0.85 + 0.3 * suerte(Math.round(x), Math.round(z), 9)), sz: tam }), tono]);
  };
  for (let i = Math.ceil((a * LADO) / PASO); i < ((a + 1) * LADO) / PASO; i += 1) {
    for (let j = Math.ceil((b * LADO) / PASO); j < ((b + 1) * LADO) / PASO; j += 1) {
      const x = (i + suerte(i, j, 4)) * PASO;
      const z = (j + suerte(i, j, 5)) * PASO;
      if (!via.enCorredor(x, z)) continue;
      const uso = via.uso(x, z);
      const { linde } = finca(x, z);
      const tira = suerte(i, j, 6);
      const bosque = uso === 1;
      const seto = !bosque && uso !== 2 && linde < 5;
      const probable = bosque ? 0.62 : seto ? 0.62 : uso === 2 ? 0.07 : uso === 3 ? 0.05 : 0.018;
      if (tira > probable) continue;
      const d = via.libre(x, z, 90);
      const hueco = bosque ? 8.5 : 9.5;
      if (d < hueco || via.distanciaAutovia(x, z) < 17 || casas.tocan(x, z, 4)) continue;
      if (bosque && d > 120 && tira > 0.34) continue;
      const giro = suerte(i, j, 7) * 6.28;
      const azar = suerte(i, j, 8);
      if (seto && azar < 0.72) {
        colocar('mato', x, z, 0.8 + azar * 1.1, giro, HOJAS[Math.floor(azar * 60) % 5]);
        continue;
      }
      if (via.esMirador(x, z)) continue;
      const tono = suerte(Math.floor(x / 90), Math.floor(z / 90), 11);
      const ocalito = bosque && tono > 0.62;
      const tam = 0.85 + 0.75 * suerte(i, j, 10);
      if (ocalito) colocar(d < 100 ? 'ocalito' : 'lejos', x, z, d < 100 ? tam * 1.15 : tam * 1.5, giro, OCALITOS[Math.floor(azar * 3)]);
      else colocar(d < 60 ? 'carbayu' : 'lejos', x, z, tam, giro, HOJAS[Math.floor(azar * HOJAS.length)]);
    }
    yield;
  }
  return [...listas].map(([tipo, lista]) => {
    const m = new T.InstancedMesh(formas[tipo], material, lista.length);
    lista.forEach(([sitio, tono], k) => {
      m.setMatrixAt(k, sitio);
      m.setColorAt(k, tono);
    });
    m.computeBoundingSphere();
    m.castShadow = tipo !== 'lejos';
    m.userData.hasta = tipo === 'lejos' ? 2200 : tipo === 'mato' ? 450 : 900;
    return m;
  });
}

/** Mechones de hierba y flores en las cunetas: es lo que da sensación de velocidad. */
function formasDeHierba() {
  const hojas = [];
  for (let i = 0; i < 6; i += 1) {
    const a = i * 1.05;
    const [x, z] = [Math.cos(a) * 0.1, Math.sin(a) * 0.1];
    const [px, pz] = [-Math.sin(a) * 0.035, Math.cos(a) * 0.035];
    hojas.push([[x - px, 0, z - pz], [x + px, 0, z + pz], [x * 2.6, 0.26 + 0.12 * (i % 3), z * 2.6]]);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(hojas.flat(2), 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(hojas.flatMap(() => [0, 1, 0, 0, 1, 0, 0, 1, 0]), 3));
  g.setAttribute('color', new T.Float32BufferAttribute(hojas.flatMap(() => [0.62, 0.68, 0.55, 0.62, 0.68, 0.55, 1.15, 1.15, 1]), 3));
  const flor = juntar([[new T.IcosahedronGeometry(0.06, 0), '#ffffff', en(0, 0.34, 0)], [new T.CylinderGeometry(0.008, 0.008, 0.34, 3, 1, true), '#7da04a', en(0, 0.17, 0)]]);
  // El hito del arcén: blanco, con su franja negra y el reflectante
  const hito = juntar([
    [new T.BoxGeometry(0.13, 1, 0.09), '#fbfaf4', en(0, 0.3, 0)], [new T.BoxGeometry(0.135, 0.2, 0.095), '#23262e', en(0, 0.64, 0)],
    [new T.BoxGeometry(0.05, 0.12, 0.105), '#ffc21a', en(0, 0.64, 0)],
  ]);
  return { mata: g, flor, hito, material: new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }) };
}

const PETALOS = ['#ffd23f', '#ffd23f', '#fffdf6', '#f08fb0'].map(color);
const SIN_HIERBA = 2.6; // metros del centro del carril en los que no puede quedar ninguna mata
const CUNETA = 96; // metros de cuneta que se siembran de una vez

/** Los hitos de los dos arcenes, como los de verdad: cada 50 metros, y más seguidos en las curvas. Donde sale otra carretera o hay algo puesto, no. */
export function hitosEntre(via, casas, desde, hasta) {
  const sitios = [];
  for (let s = Math.ceil(Math.max(0, desde) / 25) * 25; s < hasta; s += 25) {
    const { curvatura, rumbo } = via.punto(s);
    if (s % 50 && Math.abs(curvatura) < 0.004) continue;
    for (const lado of [-4.6, 4.6]) {
      const [x, y, z] = via.junto(s, lado);
      if (!via.enPuente(s, 6) && via.libre(x, z, 24) > 4.5 && via.distanciaAutovia(x, z) > 8 && !casas.tocan(x, z, 0.6)) sitios.push({ s, x, y, z, rumbo });
    }
  }
  return sitios;
}

/** Siembra las cunetas a partir de esos metros de la carretera. */
function* crearHierbas(via, casas, { mata, flor, hito, material }, desdes) {
  const hechas = [];
  const sitio = new T.Matrix4();
  for (const desde of desdes) {
    const azar = dado(desde + 17);
    const [matas, flores] = [[], []];
    for (let n = 0; n < 950; n += 1) {
      if (n % 120 === 0) yield;
      const s = Math.max(via.desde, desde + azar() * CUNETA);
      const lado = (5 + 13 * azar() ** 1.9) * (azar() < 0.5 ? -1 : 1);
      const [x, y, z] = via.junto(Math.min(s, via.largo), lado);
      const d = via.libre(x, z, 24);
      if (via.enPuente(s, 4) || d < 4.9 || via.distanciaAutovia(x, z) < 8 || casas.tocan(x, z, 0.3)) continue;
      // En la cuneta mandan sus propias medidas; más allá, el terreno
      const alto = Math.max(via.suelo(x, z), d < 8.6 ? y - 0.14 - ((d - 5.1) / 3.5) * 0.61 : -99) - 0.03;
      sitio.copy(en(x, alto, z, { gy: azar() * 6, sx: 0.7 + azar() * 0.6, sy: 0.55 + azar() * 0.7, sz: 0.7 + azar() * 0.6 }));
      (azar() < 0.86 ? matas : flores).push(sitio.clone());
    }
    // Pegadas al asfalto, más bajas y seguidas: son las que más se ven pasar
    for (let n = 0; n < 200; n += 1) {
      if (n % 100 === 0) yield;
      const s = Math.max(via.desde, desde + ((n >> 1) + azar()) * (CUNETA / 100));
      const lado = (4.35 + 0.8 * azar()) * (n % 2 ? 1 : -1);
      const [x, y, z] = via.junto(Math.min(s, via.largo), lado);
      if (via.enPuente(s, 4) || via.libre(x, z, 24) < 4.25 || casas.tocan(x, z, 0.3)) continue;
      matas.push(en(x, y - 0.1, z, { gy: azar() * 6, sx: 0.8 + azar() * 0.7, sy: 0.35 + azar() * 0.45, sz: 0.8 + azar() * 0.7 }).clone());
    }
    const hitos = hitosEntre(via, casas, desde, Math.min(desde + CUNETA, via.largo)).map(({ x, y, z, rumbo }) => en(x, y - 0.2, z, { gy: rumbo }).clone());
    for (const [forma, lista, tonos] of [[mata, matas, PRAOS], [flor, flores, PETALOS], [hito, hitos, [color('#ffffff')]]]) {
      if (!lista.length) continue;
      const m = new T.InstancedMesh(forma, material, lista.length);
      lista.forEach((q, k) => {
        m.setMatrixAt(k, q);
        m.setColorAt(k, tonos[Math.floor(azar() * tonos.length)]);
      });
      m.computeBoundingSphere();
      m.receiveShadow = true;
      m.userData.hasta = forma === hito ? 220 : 95;
      m.userData.matas = true;
      hechas.push(m);
    }
  }
  return hechas;
}

/** Quita las matas de esa tanda que hayan quedado donde ahora hay asfalto. */
function segar(tanda, puntos) {
  const { center, radius } = tanda.boundingSphere;
  const cerca = puntos.filter((p) => Math.hypot(p.x - center.x, p.z - center.z) < radius + 3);
  if (!cerca.length) return;
  const [sitio, nada] = [new T.Matrix4(), new T.Matrix4().makeScale(0, 0, 0)];
  let quitadas = 0;
  for (let k = 0; k < tanda.count; k += 1) {
    tanda.getMatrixAt(k, sitio);
    const [x, z] = [sitio.elements[12], sitio.elements[14]];
    if (cerca.every((p) => Math.hypot(p.x - x, p.z - z) > SIN_HIERBA)) continue;
    tanda.setMatrixAt(k, nada);
    quitadas += 1;
  }
  if (quitadas) tanda.instanceMatrix.needsUpdate = true;
}

// ---------- Casas ----------

const PAREDES = ['#fffaf0', '#f8ecd2', '#fbe3bd', '#f5d6c0', '#f3e9dd', '#e9d3a5', '#dfe9ee', '#f0c79b', '#fffdf6'];
const TEJAS = ['#d8623c', '#c95433', '#e0744a', '#b94f34'];

/** Una casa: paredes, tejado a dos aguas o azotea, ventanas y puerta. */
function levantar(casa, i, via) {
  const { x, z, giro, largo, ancho, alto } = casa;
  const [l, a] = [largo / 2, ancho / 2];
  const { suelo, fondo } = asiento(casa, via);
  const base = en(x, suelo, z, { gy: giro });
  const pared = PAREDES[Math.floor(suerte(i, 1) * PAREDES.length)];
  const partes = [caja(ancho, alto + fondo, largo, pared, base.clone().multiply(en(0, (alto - fondo) / 2, 0)))];
  const { azotea, cumbre, vuelo } = cubierta(casa);
  if (azotea) partes.push(caja(ancho + 0.5, 0.5, largo + 0.5, '#c8b8a2', base.clone().multiply(en(0, alto + 0.2, 0))));
  else {
    const teja = TEJAS[Math.floor(suerte(i, 2) * TEJAS.length)];
    const tejado = new T.ExtrudeGeometry(new T.Shape([[-a - vuelo, 0], [a + vuelo, 0], [0, cumbre]].map(([p, q]) => new T.Vector2(p, q))), { depth: largo + vuelo * 2, bevelEnabled: false });
    partes.push([tejado, teja, base.clone().multiply(en(0, alto - 0.05, -l - vuelo))]);
  }
  if (ancho * largo < 45) return partes;
  const plantas = Math.max(1, Math.min(8, Math.round(alto / 3)));
  const marco = suerte(i, 3) < 0.5 ? '#3d5f7d' : '#4a6b5a';
  const hueco = new T.PlaneGeometry(1, 1.35);
  for (const [cara, ancha, fuera] of [[0, ancho, l], [Math.PI, ancho, l], [Math.PI / 2, largo, a], [-Math.PI / 2, largo, a]]) {
    // En los bloques altos, de punta a punta; en las casas largas y bajas basta con unas cuantas
    const cuantas = Math.min(alto > 9 ? 24 : 9, Math.floor((ancha - 1) / 2.9));
    for (let p = 0; p < plantas; p += 1) {
      for (let k = 0; k < cuantas; k += 1) {
        const dx = (k - (cuantas - 1) / 2) * 2.9;
        const m = base.clone().multiply(en(0, 0, 0, { gy: cara })).multiply(en(dx, 1.55 + p * 2.9, fuera + 0.03));
        const puerta = p === 0 && k === 0 && cara === Math.PI / 2;
        partes.push(puerta ? [new T.PlaneGeometry(1.05, 2.1), '#8a5a34', m.multiply(en(0, -0.45, 0))] : [hueco, marco, m]);
      }
    }
  }
  return partes;
}

/** Las casas de una zona, en una sola pieza. */
function* crearCasas(via, lista, material) {
  const partes = [];
  for (const c of lista) {
    if (!seLevanta(c, via)) continue;
    partes.push(...levantar(c, c.numero, via));
    yield;
  }
  if (!partes.length) return null;
  const m = new T.Mesh(juntar(partes), material);
  m.castShadow = true;
  m.userData.hasta = 3000;
  return m;
}

function* crearCasasLejanas(via, material) {
  const grupo = new T.Group();
  // Las de más lejos, y Gijón entero, en cajitas
  const lejos = new Casas(via.datos.fondo, via.ficha.porMetro).lista;
  const casina = juntar([[new T.BoxGeometry(1, 1, 1), '#ffffff', en(0, 0.5, 0)], [new T.ConeGeometry(0.76, 0.32, 4, 1, true), '#d2603c', en(0, 1.15, 0, { gy: Math.PI / 4 })]]);
  const bloque = juntar([[new T.BoxGeometry(1, 1, 1), (x, y) => (y > 0.49 ? '#cdbfae' : '#ffffff'), en(0, 0.5, 0)]]);
  for (const [forma, lista] of [[casina, lejos.filter((c) => c.alto < 9)], [bloque, lejos.filter((c) => c.alto >= 9)]]) {
    const m = new T.InstancedMesh(forma, material, lista.length);
    for (const [k, c] of lista.entries()) {
      if (k % 500 === 0) yield;
      const y = via.monte(c.x, c.z) - 2;
      m.setMatrixAt(k, en(c.x, y, c.z, { gy: c.giro, sx: c.ancho, sy: c.alto + 2, sz: c.largo }));
      m.setColorAt(k, color(PAREDES[Math.floor(suerte(k, 5) * PAREDES.length)]));
    }
    yield;
    m.computeBoundingSphere();
    grupo.add(m);
  }
  return grupo;
}

// ---------- Carteles ----------

/** El cartel de entrada a un pueblo: blanco, con el borde rojo y el nombre en negro. */
function crearCartel(nombre) {
  const grupo = new T.Group();
  // Como los de verdad: mayúsculas, y el apellido del pueblo más pequeño en la segunda línea
  const corte = nombre.length > 9 ? nombre.search(/ (de|del) /) : -1;
  const lineas = corte > 0 ? [nombre.slice(0, corte), nombre.slice(corte + 1)] : nombre.length > 16 ? [nombre.slice(0, nombre.lastIndexOf(' ', 17)), nombre.slice(nombre.lastIndexOf(' ', 17) + 1)] : [nombre];
  const letra = corte > 0 ? [0.36, 0.22] : lineas.map(() => 0.36);
  const ancho = Math.max(1.8, ...lineas.map((l, i) => l.length * letra[i] * 0.72 + 0.6));
  const alto = lineas.length > 1 ? 1.02 : 0.76;
  const dibujo = lamina(Math.round(ancho * 300), Math.round(alto * 300), (l, w, h) => {
    l.fillStyle = '#ffffff';
    l.fillRect(0, 0, w, h);
    l.strokeStyle = '#d3222a';
    l.lineWidth = 19;
    l.beginPath();
    l.roundRect(18, 18, w - 36, h - 36, 34);
    l.stroke();
    l.fillStyle = '#15181d';
    l.textAlign = 'center';
    l.textBaseline = 'middle';
    const sitios = lineas.length === 1 ? [0.5] : corte > 0 ? [0.38, 0.72] : [0.31, 0.69];
    lineas.forEach((t, i) => {
      l.font = `800 ${Math.round(letra[i] * 300)}px ${LETRA}`;
      l.fillText(t.toUpperCase(), w / 2, h * sitios[i] + 5, w - 90);
    });
  });
  // La chapa, con las esquinas redondeadas; por detrás, gris
  const silueta = new T.Shape();
  const [x, y, r] = [ancho / 2, alto / 2, 0.15];
  silueta.moveTo(-x + r, -y).lineTo(x - r, -y).quadraticCurveTo(x, -y, x, -y + r).lineTo(x, y - r).quadraticCurveTo(x, y, x - r, y);
  silueta.lineTo(-x + r, y).quadraticCurveTo(-x, y, -x, y - r).lineTo(-x, -y + r).quadraticCurveTo(-x, -y, -x + r, -y);
  const forma = new T.ShapeGeometry(silueta, 8);
  const uv = forma.attributes.uv;
  for (let i = 0; i < uv.count; i += 1) uv.setXY(i, uv.getX(i) / ancho + 0.5, uv.getY(i) / alto + 0.5);
  const chapa = new T.Mesh(forma, new T.MeshLambertMaterial({ map: dibujo }));
  const dorso = new T.Mesh(forma, new T.MeshLambertMaterial({ color: '#aab2ba', side: T.BackSide }));
  chapa.position.set(0, 1.95, 0.05);
  dorso.position.set(0, 1.95, 0.045);
  const postes = new T.Mesh(juntar([-1, 1].map((k) => caja(0.07, 3.2, 0.05, '#9aa3ac', en(k * ancho * 0.4, 0.75, 0)))), new T.MeshLambertMaterial({ vertexColors: true }));
  postes.castShadow = true;
  grupo.add(chapa, dorso, postes);
  return grupo;
}

/** Pone algo mirando a quien llega con ese rumbo. */
const deCara = (rumbo) => rumbo + Math.PI;

function* crearCarteles(via) {
  const grupo = new T.Group();
  const todos = [...via.ficha.carteles.map((c) => [...c, 1]), ...(via.ficha.cartelesVuelta ?? []).map((c) => [...c, -1])];
  for (const [nombre, s, lado] of todos) {
    yield;
    const cartel = crearCartel(nombre);
    const p = via.punto(s);
    const [x, , z] = via.junto(s, 6.2 * lado);
    cartel.position.set(x, Math.max(p.y - 0.5, via.suelo(x, z)), z);
    cartel.rotation.y = deCara(rumboEnCarretera(via, s, { x, z }, p.rumbo + (lado > 0 ? 0 : Math.PI), LEE.pueblo));
    grupo.add(cartel);
  }
  // Una salida que aún no lleva a ningún sitio: valla y cartel
  for (const [x, z, angulo, texto] of via.ficha.cortes ?? []) {
    const y = via.suelo(x, z) + 0.3;
    const cartel = crearCartel(texto);
    const valla = new T.Mesh(juntar([...[-1, 1].map((k) => caja(0.12, 1.1, 0.5, '#4a4d55', en(k * 3, 0.55, 0))), ...Array.from({ length: 10 }, (_, i) => caja(0.72, 0.34, 0.08, i % 2 ? '#fffdf6' : '#d3222a', en(-3.24 + i * 0.72, 0.95, 0)))]), new T.MeshLambertMaterial({ vertexColors: true }));
    valla.castShadow = true;
    cartel.position.y = 0.3;
    const corte = new T.Group();
    corte.add(cartel, valla);
    corte.position.set(x, y, z);
    corte.rotation.y = Math.atan2(-Math.cos(angulo), -Math.sin(angulo));
    grupo.add(corte);
  }
  // En las rotondas, una flecha junto a cada salida que se sabe adónde va, en la hierba. Al acercarse, girarCarteles las pone de cara
  for (const datos of via.ficha.flechas ?? []) {
    const [nombre, cual, angulo, x, z] = datos;
    yield;
    const flecha = crearFlecha(nombre);
    flecha.position.set(x, Math.max(via.rotondas[cual].y - 0.8, via.suelo(x, z)), z);
    flecha.rotation.y = -angulo;
    flecha.userData.flecha = datos;
    grupo.add(flecha);
  }
  // Y un poco antes de entrar, un panel con los destinos, de cara a quien llega
  for (const [x, z, rumbo, destinos] of via.ficha.paneles ?? []) {
    yield;
    const panel = crearPanel(destinos);
    panel.position.set(x, via.suelo(x, z), z);
    panel.rotation.y = deCara(rumboEnCarretera(via, metroJunto(via, { x, z }), { x, z }, rumbo, LEE.panel));
    grupo.add(panel);
  }
  // En un cruce sin rotonda, una flecha por cada carretera, una encima de otra y de cara a quien llega
  const desvios = via.ficha.desvios ?? [];
  if (desvios.length) {
    const giro = deCara(rumboEnCruce(via, desvios));
    for (const [i, [nombre, x, z, , izquierda]] of desvios.entries()) {
      const flecha = crearFlecha(nombre, izquierda);
      flecha.position.set(x, via.suelo(x, z) - i * 0.62, z);
      flecha.rotation.y = giro;
      grupo.add(flecha);
    }
  }
  return grupo;
}

/** Las señales se leen igual aunque les dé el sol por detrás. */
const reflectante = (dibujo) => ({ emissive: '#ffffff', emissiveMap: dibujo, emissiveIntensity: 0.3 });

/** Panel de antes de una rotonda. Cada destino es [nombre, flecha], con la misma flecha que en el cuadro de elegir: las pone herramientas/red.mjs. */
function crearPanel(destinos) {
  const grupo = new T.Group();
  const FILA = 0.56;
  const [ancho, alto] = [Math.max(...destinos.map(([n]) => n.length)) * 0.24 + 1.3, destinos.length * FILA + 0.24];
  const dibujo = lamina(Math.round(ancho * 200), Math.round(alto * 200), (l, w, h) => {
    l.fillStyle = '#ffffff';
    l.fillRect(0, 0, w, h);
    l.strokeStyle = '#15181d';
    l.lineWidth = 7;
    l.strokeRect(9, 9, w - 18, h - 18);
    l.fillStyle = '#15181d';
    l.textBaseline = 'middle';
    l.font = `800 72px ${LETRA}`;
    destinos.forEach(([nombre, flecha], i) => {
      const y = (0.12 + FILA * (i + 0.5)) * 200;
      l.save();
      l.translate(76, y);
      l.rotate(flecha);
      l.beginPath();
      [[0, -42], [32, -4], [11, -4], [11, 40], [-11, 40], [-11, -4], [-32, -4]].forEach(([a, b], k) => l[k ? 'lineTo' : 'moveTo'](a, b));
      l.closePath();
      l.fill();
      l.restore();
      l.fillText(nombre, 140, y + 4, w - 165);
    });
  });
  const altura = 1.1 + alto / 2;
  const chapa = new T.Mesh(new T.PlaneGeometry(ancho, alto), new T.MeshLambertMaterial({ map: dibujo, ...reflectante(dibujo) }));
  chapa.position.set(0, altura, 0.05);
  const postes = new T.Mesh(juntar([-1, 1].map((k) => caja(0.1, 2 + alto, 0.07, '#9aa3ac', en(k * ancho * 0.36, alto / 2, 0))).concat([caja(ancho, alto, 0.05, '#aab2ba', en(0, altura, 0.01))])), new T.MeshLambertMaterial({ vertexColors: true }));
  postes.castShadow = true;
  grupo.add(chapa, postes);
  return grupo;
}

/** Flecha de dirección, blanca y apuntando a la derecha o a la izquierda. */
function crearFlecha(nombre, izquierda = false) {
  const grupo = new T.Group();
  const [ancho, alto] = [anchoDeFlecha(nombre), 0.56];
  const dibujo = lamina(Math.round(ancho * 300), Math.round(alto * 300), (l, w, h) => {
    const silueta = (m) => {
      l.beginPath();
      [[m, m], [w - h * 0.5, m], [w - m * 1.4, h / 2], [w - h * 0.5, h - m], [m, h - m]].forEach(([x, y], i) => l[i ? 'lineTo' : 'moveTo'](izquierda ? w - x : x, y));
      l.closePath();
      l.fill();
    };
    l.fillStyle = '#15181d';
    silueta(0);
    l.fillStyle = '#ffffff';
    silueta(11);
    l.fillStyle = '#15181d';
    l.textAlign = 'center';
    l.textBaseline = 'middle';
    l.font = `800 98px ${LETRA}`;
    l.fillText(nombre, (w + (izquierda ? 1 : -1) * h * 0.35) / 2, h / 2 + 5, w - h);
  });
  const chapa = new T.Mesh(new T.PlaneGeometry(ancho, alto), new T.MeshLambertMaterial({ map: dibujo, transparent: true, alphaTest: 0.5, ...reflectante(dibujo) }));
  chapa.position.set(0, 2.2, 0.06);
  // Por detrás, chapa gris: así no se lee el nombre del revés
  const k = izquierda ? -1 : 1;
  const silueta = new T.Shape([[-0.5 * ancho, 0.5 * alto], [0.5 * ancho - alto * 0.5, 0.5 * alto], [0.5 * ancho, 0], [0.5 * ancho - alto * 0.5, -0.5 * alto], [-0.5 * ancho, -0.5 * alto]].map(([x, y]) => new T.Vector2(x * k, y)));
  const dorso = new T.Mesh(new T.ShapeGeometry(silueta), new T.MeshLambertMaterial({ color: '#aab2ba', side: T.BackSide }));
  dorso.position.set(0, 2.2, 0.05);
  const poste = new T.Mesh(juntar([caja(0.09, 3.4, 0.07, '#9aa3ac', en(-ancho * 0.2, 0.75, 0))]), new T.MeshLambertMaterial({ vertexColors: true }));
  poste.castShadow = true;
  grupo.add(chapa, dorso, poste);
  return grupo;
}

// ---------- Cielo ----------

function crearCielo() {
  const material = new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 v; void main(){ v = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec3 v;
      float azar(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      float ruido(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(azar(i), azar(i+vec2(1,0)), f.x), mix(azar(i+vec2(0,1)), azar(i+vec2(1,1)), f.x), f.y); }
      float nubes(vec2 p){ return ruido(p)*0.5 + ruido(p*2.1)*0.27 + ruido(p*4.3)*0.15 + ruido(p*8.7)*0.08; }
      void main(){
        vec3 d = normalize(v);
        float h = clamp(d.y, 0.0, 1.0);
        vec3 c = mix(vec3(0.83, 0.92, 0.95), vec3(0.42, 0.72, 0.90), smoothstep(0.0, 0.28, h));
        c = mix(c, vec3(0.20, 0.50, 0.80), smoothstep(0.25, 0.9, h));
        vec2 p = d.xz / (h + 0.22) * 1.7;
        float n = smoothstep(0.52, 0.74, nubes(p)) * smoothstep(0.03, 0.2, h);
        c = mix(c, mix(vec3(0.90, 0.92, 0.95), vec3(1.0, 0.985, 0.95), smoothstep(0.55, 0.85, nubes(p + 0.12))), n * 0.92);
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const cielo = new T.Mesh(new T.SphereGeometry(1, 32, 20), material);
  cielo.renderOrder = -1;
  cielo.frustumCulled = false;
  return cielo;
}

// ---------- Vacas y paisano ----------

/** Busca praos llanos junto a la carretera, a la vista y sin casas ni árboles. */
function praosParaVacas(via, casas) {
  const sitios = [];
  for (let s = 2600; s < 17000 && sitios.length < 5; s += 60) {
    if (sitios.length && s - sitios.at(-1).s < 2300) continue;
    let mejor = null;
    for (const lado of [-22, 22, -26, 26]) {
      const [x, , z] = via.junto(s, lado);
      const altos = [];
      for (const [a, b] of [[0, 0], [9, 0], [-9, 0], [0, 9], [0, -9]]) altos.push(via.suelo(x + a, z + b));
      const cuesta = Math.max(...altos) - Math.min(...altos);
      const desnivel = Math.abs(altos[0] - via.punto(s).y);
      if (cuesta > 1.3 || desnivel > 2.5 || [0, 3].includes(via.uso(x, z)) === false || casas.tocan(x, z, 14) || via.libre(x, z, 60) < 17) continue;
      if (!mejor || cuesta < mejor.cuesta) mejor = { s, x, z, cuesta };
    }
    if (mejor) sitios.push(mejor);
  }
  return sitios;
}

function* crearRebanos(via, praos, casco) {
  const rebanos = [];
  for (const [i, { s, x, z }] of praos.entries()) {
    yield;
    const rumbo = via.punto(s).rumbo;
    // Todo en coordenadas del mapa: las vacas andan sueltas por el prau
    const p = crearPaisanaje([[x - 5, z + 2, i % 2 === 0], [x + 4, z + 5, false], [x + 1, z - 6, false]], [x + 6.5, z - 2, rumbo + Math.PI], casco);
    const [rebano, paisano] = p.grupo.children;
    const deCarne = [...rebano.children.filter((o) => o.isGroup), paisano];
    p.grupo.traverse((o) => {
      if (!o.isMesh) return;
      const mancha = o.material.isMeshBasicMaterial && o.material.transparent;
      if (mancha) o.visible = false; // las manchas de sombra son para suelo llano
      o.castShadow = !mancha;
    });
    const mover = (dt, ciclista) => {
      // Cada uno, a la altura de su trozo de prau
      for (const { position } of deCarne) position.y = via.suelo(position.x, position.z);
      p.mover(dt, ciclista);
    };
    rebanos.push({ grupo: p.grupo, mover, centro: new T.Vector3(x, via.suelo(x, z), z) });
  }
  return rebanos;
}

// ---------- Todo junto ----------

/** Todo lo que lleva una zona del mundo, para que Zonas lo vaya montando. */
function repartir(via, casas) {
  const zonas = new Map();
  const zona = (x, z) => {
    const [a, b] = [Math.floor(x / LADO), Math.floor(z / LADO)];
    const clave = `${a},${b}`;
    if (!zonas.has(clave)) zonas.set(clave, { a, b, x: (a + 0.5) * LADO, z: (b + 0.5) * LADO, terreno: false, calles: [], casas: [], cunetas: [] });
    return zonas.get(clave);
  };
  const [x, z] = ['x', 'z'].map((eje) => [...via.ficha[eje], ...via.detras?.[eje] ?? []]);
  for (let i = 0; i < x.length; i += 6) {
    for (let a = Math.floor((x[i] - CORREDOR) / LADO); a <= Math.floor((x[i] + CORREDOR) / LADO); a += 1) {
      for (let b = Math.floor((z[i] - CORREDOR) / LADO); b <= Math.floor((z[i] + CORREDOR) / LADO); b += 1) zona(a * LADO, b * LADO).terreno = true;
    }
  }
  for (const calle of via.ficha.otras) zona(calle[1], calle[2]).calles.push(calle);
  for (const casa of casas.lista) zona(casa.x, casa.z).casas.push(casa);
  for (let desde = Math.floor(via.desde / CUNETA) * CUNETA; desde < via.largo - 10; desde += CUNETA) {
    const p = via.punto(desde + CUNETA / 2);
    zona(p.x, p.z).cunetas.push(desde);
  }
  return [...zonas.values()];
}

/** Los puntos de las otras carreteras, salvo que sean caminos: ahí tampoco nace nada. */
function* pisadoEnOtras(otras) {
  const puntos = [];
  for (const [ancho, ...p] of otras) {
    if (ancho < 6) continue;
    for (let i = 0; i < p.length - 2; i += 2) {
      const n = Math.ceil(Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]) / 5);
      for (let k = 0; k <= n; k += 1) puntos.push({ x: p[i] + ((p[i + 2] - p[i]) * k) / n, z: p[i + 1] + ((p[i + 3] - p[i + 1]) * k) / n });
    }
    yield;
  }
  return puntos;
}

/** Una obra que es solo adorno: si falla, se rueda sin ella. */
function* sinRomper(obra, nada) {
  try { return yield* obra; } catch (error) {
    console.error(error);
    return nada;
  }
}

/** La obra de lo que no va por zonas. Cada descanso dice por qué parte va. */
function* armar(via, casco, fiestas) {
  const grupo = new T.Group();
  const hierba = new T.MeshLambertMaterial({ vertexColors: true, map: texturaHierba() });
  const mate = new T.MeshLambertMaterial({ vertexColors: true });
  const calle = new T.MeshLambertMaterial({ map: texturaAsfalto(false) });
  yield 0;
  const casas = new Casas(via.datos.casas, via.ficha.porMetro);
  yield 0;
  // Tampoco en medio de las otras carreteras
  const calzadas = yield* pisadoEnOtras(via.ficha.otras);
  via.pavimentar([...new Recorrido(via).giros.flat(), ...pisadoEnGijon(via), ...pisadoEnSalidas(via), ...calzadas]);
  const parte = function* parte(obra, cuanto) {
    for (;;) {
      const { done, value } = obra.next();
      if (done) return value;
      yield cuanto;
    }
  };
  // Antes que el terreno, que se allana donde van
  const praos = praosParaVacas(via, casas);
  const campo = yield* parte(sinRomper(repartirCampo(via, casas, praos), { fijos: [], animales: [], sendas: [], peregrinos: [], pisado: [] }), 0.02);
  const lugar = crearLugar(via, casas, Math.random, campo.fijos);
  for (const { x, z } of campo.pisado) via.pisado.anadir(x, z);
  yield 0.02;
  // Lo de las fiestas busca sitio antes que los árboles
  const repartos = [];
  for (const { repartir: buscar, toca } of fiestas) repartos.push(yield* parte(sinRomper(buscar(via, casas, toca), { pisado: [] }), 0.02));
  for (const { x, z } of repartos.flatMap((r) => r.pisado)) via.pisado.anadir(x, z);
  const fondo = yield* parte(terrenoLejano(via, hierba), 0.08);
  const { grupo: calzada, asfaltar } = yield* parte(crearCalzada(via), 0.2);
  const gijon = via.ficha.muro ? crearGijon(via) : new T.Group();
  yield 0.25;
  const [arboles, hierbas] = [formasDeArbol(), formasDeHierba()];
  const zonas = new Zonas(repartir(via, casas), {
    * montar({ a, b, terreno, ...de }) {
      const piezas = [];
      if (terreno) {
        piezas.push(yield* trozoDeTerreno(via, hierba, a, b));
        piezas.push(...yield* crearArboles(via, casas, mate, arboles, a, b));
      }
      piezas.push(yield* crearCalles(via, de.calles, calle), yield* crearCasas(via, de.casas, mate));
      piezas.push(...yield* crearHierbas(via, casas, hierbas, de.cunetas));
      return piezas.filter(Boolean);
    },
    alPoner: ({ a, b, terreno }, puesta) => { if (terreno) fondo.tapar(a, b, puesta); },
    // Lo que se comparte entre zonas no se tira
    compartido: new Set([...Object.values(arboles), hierbas.mata, hierbas.flor, hierbas.hito]),
  });
  yield 0.26;
  const cielo = crearCielo();
  cielo.scale.setScalar(60000);
  // El escanciador gigante de Nava se mueve, así que va con los del prau
  const nava = via.rotondas.find((r) => r.nombre === 'Nava');
  const rebanos = yield* parte(crearRebanos(via, praos, casco), 0.26);
  rebanos.push(...yield* parte(crearRio(via), 0.26));
  rebanos.push(...yield* parte(sinRomper(crearSella(via), []), 0.26));
  rebanos.push(...yield* parte(sinRomper(crearCampo(via, campo), []), 0.26));
  rebanos.push(...yield* parte(crearAdornos(via), 0.26));
  rebanos.push(...yield* parte(crearAficion(via, casas), 0.26));
  rebanos.push(...yield* parte(lugar.montar(), 0.26));
  rebanos.push(...yield* parte(sinRomper(crearAndarin(via, casas), []), 0.26));
  for (const [i, { crear }] of fiestas.entries()) rebanos.push(...yield* parte(sinRomper(crear(via, casas, repartos[i]), []), 0.26));
  if (nava) rebanos.push(crearEscanciador(nava, via.punto(nava.s[0]).rumbo));
  yield 0.27;
  const estatuas = [];
  for (const r of via.rotondas) {
    const { rumbo } = via.punto(r.s[0]);
    if (r.estatua || r.canoa) {
      const estatua = r.canoa ? crearCanoa(r.canoa) : crearEstatua(r.estatua);
      // Sobre el montículo de la isleta y de cara a quien llega
      estatua.position.set(r.x, r.y + 3.4, r.z);
      estatua.rotation.y = rumbo + Math.PI;
      estatuas.push(estatua);
    }
    const figura = crearFigura(r, rumbo);
    if (figura) estatuas.push(figura);
    yield 0.27;
  }
  const carteles = yield* parte(crearCarteles(via), 0.28);
  const autovia = yield* parte(crearAutovia(via), 0.29);
  const lejanas = yield* parte(crearCasasLejanas(via, mate), 0.29);
  grupo.add(fondo.grupo, calzada, autovia, carteles, crearTuneles(via), gijon, lejanas, cielo, ...estatuas, ...rebanos.map((r) => r.grupo));
  yield 0.3;
  grupo.updateMatrixWorld(true);
  grupo.traverse((o) => { o.matrixAutoUpdate = rebanos.some((r) => r.grupo === o) || o === cielo || o.matrixAutoUpdate; });
  grupo.add(zonas.grupo);
  return { calzada, asfaltar, zonas, rebanos, estatuas, gijon, grupo, cielo, carteles, casas };
}

/**
 * Prepara el paisaje: de primeras, lo que se ve desde «salida»; el resto se monta mientras se rueda.
 * avisar(parte) recibe de 0 a 1. El turno dice cuánto se trabaja de un tirón: rodando, muy poco.
 */
export async function crearPaisaje(via, { casco, salida, avisar = () => {}, turno = new Turno() } = {}) {
  const fiestas = await traerFiestas();
  const gorro = fiestas.find((f) => f.toca.has('gorros'))?.gorro;
  const { calzada, asfaltar, zonas, rebanos, estatuas, gijon, grupo, cielo, carteles, casas } = await turno.hacer(armar(via, gorro ?? casco, fiestas), avisar);
  await zonas.preparar(salida, (parte) => avisar(0.3 + 0.7 * parte), turno);

  const conTope = [];
  for (const parte of [calzada, gijon]) parte.traverse((o) => { if (o.userData.hasta) conTope.push(o); });
  /** @param alcance de 0 a 1: en un PC justo se dibuja menos lejos */
  function mover(dt, ciclista, ojo, alcance = 1) {
    cielo.position.copy(ojo);
    for (const lista of [conTope, zonas.piezas]) {
      for (const o of lista) {
        const { hasta } = o.userData;
        if (!hasta) continue;
        const esfera = o.boundingSphere ?? (o.geometry.boundingSphere || (o.geometry.computeBoundingSphere(), o.geometry.boundingSphere));
        o.visible = esfera.center.distanceTo(ojo) - esfera.radius < hasta * alcance;
      }
    }
    for (const r of rebanos) {
      r.grupo.visible = r.centro.distanceTo(ojo) < (r.lejos ?? 350);
      if (r.grupo.visible) r.mover(dt, ciclista);
    }
  }
  /** Pone a las vacas, al paisano y a la estatua a reflejar lo que hay alrededor. */
  const barnizar = (reflejos) => [...rebanos.map((r) => r.grupo), ...estatuas].forEach((o) => o.traverse(({ material }) => {
    if (material?.isMeshStandardMaterial) Object.assign(material, { envMap: reflejos, envMapIntensity: 0.42 });
  }));
  const flechas = carteles.children.filter((o) => o.userData.flecha);
  const abiertos = [];
  let mirado = { recorrido: null, largo: 0, rodado: -Infinity, clave: '' };
  /** Pone de cara las flechas de la rotonda que viene, según por dónde se llega y por dónde se sigue. Se gira de lejos, donde no se nota. */
  function girarCarteles(recorrido, rodado) {
    if (recorrido === mirado.recorrido && recorrido.largo === mirado.largo && Math.abs(rodado - mirado.rodado) < 40) return;
    const viene = proximaRotonda(recorrido, rodado);
    const clave = viene ? [viene.rotonda.x, viene.rotonda.z, Math.round(viene.entra.x), Math.round(viene.entra.z), viene.pasa.length, abiertos.length].join() : '';
    const igual = clave === mirado.clave;
    mirado = { recorrido, largo: recorrido.largo, rodado, clave };
    if (igual || !viene) return;
    const { rotonda, entra, pasa } = viene;
    const cerca = abiertos.filter((p) => Math.hypot(p.x - rotonda.x, p.z - rotonda.z) < rotonda.radio + 40);
    for (const flecha of flechas) {
      const datos = flecha.userData.flecha;
      if (via.rotondas[datos[1]] !== rotonda) continue;
      const { x, z, rumbo } = ponerFlecha(datos, rotonda, entra, pasa, via, casas, cerca);
      flecha.position.set(x, Math.max(rotonda.y - 0.8, via.suelo(x, z)), z);
      flecha.rotation.y = deCara(rumbo);
      flecha.updateMatrix();
      flecha.updateMatrixWorld(true);
    }
  }
  /** Asfalta otra manera de pasar por una rotonda, y quita la hierba que ya hubiera nacido ahí. */
  function abrirPaso(puntos) {
    asfaltar(puntos);
    const nueva = calzada.children.at(-1);
    nueva.updateMatrixWorld(true);
    conTope.push(nueva);
    abiertos.push(...puntos);
    for (const { x, z } of puntos) via.pisado.anadir(x, z);
    for (const o of zonas.piezas) if (o.userData.matas) segar(o, puntos);
  }
  const { familia, marcha } = rebanos.find((r) => r.lugar)?.lugar ?? {};
  return { grupo, mover, rebanos, barnizar, zonas, abrirPaso, girarCarteles, familia, marcha, andarin: rebanos.find((r) => r.andarin)?.andarin };
}
