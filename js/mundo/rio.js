// El Sella: la lámina de agua, que corre hacia el mar, y los puentes por los que lo cruza la carretera.
// El de Arriondas es el nuevo, de acero oxidado con las aceras de vidrio. El de Ribadesella, el de siempre, de hormigón y con farolas. Los dos, a ojo.
import * as T from '../terceros/three.module.min.js';
import { en, juntar, lamina } from '../dibujo/piezas.js';
import { MEDIO_ANCHO } from './carretera.js';

const TRAMO = 40; // puntos del río en cada pieza
const NADA = new T.Vector3();

function texturaAgua() {
  const t = lamina(256, 256, (l, w, h) => {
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
  });
  t.wrapS = T.RepeatWrapping;
  t.wrapT = T.RepeatWrapping;
  return t;
}

/** Una tira de caras a lo largo de la carretera: por cada corte, unos cuantos puntos, con un color por punto. */
function tiraDe(filas, tonos) {
  const ancho = filas[0].length;
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(filas.flat(2), 3));
  if (tonos) g.setAttribute('color', new T.Float32BufferAttribute(filas.flatMap(() => tonos.flatMap((c) => new T.Color(c).toArray())), 3));
  const caras = [];
  for (let f = 0; f < filas.length - 1; f += 1) {
    for (let i = 0; i < ancho - 1; i += 1) { const a = f * ancho + i; caras.push(a, a + 1, a + ancho, a + 1, a + ancho + 1, a + ancho); }
  }
  g.setIndex(caras);
  g.computeVertexNormals();
  return g;
}

const cortesDe = (a, b, cada) => { const n = Math.max(1, Math.ceil((b - a) / cada)); return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n); };

/** Acero que se deja oxidar, aceras de vidrio, un mirador que vuela sobre el agua y ninguna farola. */
function puenteDeVidrio(via, [a, b], poner, mate) {
  const [OXIDO, OSCURO, CLARO] = ['#9a4f2b', '#6f351d', '#b8683c'];
  const cortes = cortesDe(a, b, 2);
  const [dentro, fuera] = [MEDIO_ANCHO + 0.25, MEDIO_ANCHO + 3.6];
  const canto = (s) => { const t = (s - a) / (b - a); return 1.1 + 1.5 * (2 * t - 1) ** 2; };
  const fila = (puntos) => cortes.map((s) => puntos(s).map(([l, y]) => via.junto(s, l, y)));
  poner(tiraDe(fila((s) => [[-fuera, 0.16], [-fuera - 0.1, -canto(s)], [-2.4, -canto(s) - 0.35], [2.4, -canto(s) - 0.35], [fuera + 0.1, -canto(s)], [fuera, 0.16]]), [CLARO, OXIDO, OSCURO, OSCURO, OXIDO, CLARO]), mate);
  poner(tiraDe(fila(() => [[-dentro, -0.05], [dentro, -0.05]]), [OSCURO, OSCURO]), mate);
  const vidrio = new T.MeshLambertMaterial({ color: '#a8dbe6', transparent: true, opacity: 0.5, side: T.DoubleSide, depthWrite: false });
  const partes = [];
  const medio = (a + b) / 2;
  for (const k of [-1, 1]) {
    // La acera: bordes de acero, suelo de vidrio y travesaños
    for (const [p, q] of [[dentro, dentro + 0.5], [fuera - 0.45, fuera]]) poner(tiraDe(fila(() => (k > 0 ? [[p, 0.18], [q, 0.18]] : [[-q, 0.18], [-p, 0.18]])), [CLARO, CLARO]), mate);
    poner(tiraDe(fila(() => [[k * dentro, 0.18], [k * dentro, -0.05]]), ['#ffe9a8', OXIDO]), mate);
    poner(tiraDe(fila(() => [[k * (dentro + 0.5), 0.17], [k * (fuera - 0.45), 0.17]])), vidrio);
    const hueco = (s) => k > 0 && Math.abs(s - medio) < 7;
    for (const s of cortesDe(a, b, 3)) {
      const p = via.punto(s);
      const [x, y, z] = via.junto(s, k * ((dentro + fuera) / 2), 0.1);
      partes.push([new T.BoxGeometry(fuera - dentro, 0.12, 0.14), OXIDO, en(x, y, z, { gy: p.rumbo })]);
      if (hueco(s)) continue;
      const [u, v, w] = via.junto(s, k * fuera, 0.68);
      partes.push([new T.BoxGeometry(0.07, 1.1, 0.12), OXIDO, en(u, v, w, { gy: p.rumbo })]);
    }
    for (const lado of [cortes.filter((s) => !hueco(s) && s <= medio), cortes.filter((s) => !hueco(s) && s > medio)]) {
      if (lado.length < 2) continue;
      poner(tiraDe(lado.map((s) => [[k * (fuera - 0.06), 1.2], [k * (fuera + 0.08), 1.2]].map(([l, y]) => via.junto(s, l, y))).map((f) => (k > 0 ? f : f.reverse())), [CLARO, CLARO]), mate);
      poner(tiraDe(lado.map((s) => [[k * fuera, 0.25], [k * fuera, 1.18]].map(([l, y]) => via.junto(s, l, y)))), vidrio);
    }
  }
  // El mirador, que sale cuatro metros más
  const [x, y, z] = via.junto(medio, fuera + 2, 0);
  const { rumbo } = via.punto(medio);
  const m = en(x, y, z, { gy: rumbo });
  for (const [ancho, alto, fondo, dx, dy, dz] of [[0.3, 0.5, 14, -2, 0, 0], [4.2, 0.4, 0.3, 0, 0, 7], [4.2, 0.4, 0.3, 0, 0, -7], [4.2, 0.3, 0.2, 0, 0, 2.4], [4.2, 0.3, 0.2, 0, 0, -2.4], [0.09, 0.09, 14, -2, 1.2, 0], [4, 0.09, 0.09, 0, 1.2, 7], [4, 0.09, 0.09, 0, 1.2, -7]]) partes.push([new T.BoxGeometry(ancho, alto, fondo), alto < 0.1 ? CLARO : OXIDO, m.clone().multiply(en(dx, dy, dz))]);
  const placa = (ancho, fondo, donde) => poner(new T.PlaneGeometry(ancho, fondo).applyMatrix4(m.clone().multiply(donde)), vidrio);
  placa(4, 14, en(0, 0.17, 0, { gx: -Math.PI / 2 }));
  placa(14, 0.95, en(-2, 0.72, 0, { gy: Math.PI / 2 }));
  for (const k of [-7, 7]) placa(4, 0.95, en(0, 0.72, k));
  poner(juntar(partes), mate);
  return { mirador: { x, y: y + 0.18, z, rumbo } };
}

/** El de hormigón: arcos rebajados, barandilla blanca de balaustres y farolas. */
function puenteDeArcos(via, [a, b, rio], poner, mate) {
  const [CLARO, SOMBRA, BLANCO, HIERRO] = ['#d9d3c5', '#a49d8e', '#fffaf0', '#37424c'];
  const l = MEDIO_ANCHO + 1.9;
  const vanos = Math.max(1, Math.round((b - a) / 21));
  const vano = (b - a) / vanos;
  const cortes = cortesDe(a, b, 1.5);
  const intrados = (s) => { const t = (((s - a) / vano) % 1) * 2 - 1; return -3.3 + 2.3 * Math.sqrt(Math.max(0, 1 - (t / 0.93) ** 2)); };
  const fila = (puntos) => cortes.map((s) => puntos(s).map(([p, y]) => via.junto(s, p, y)));
  poner(tiraDe(fila((s) => [[-l, 0.14], [-l, intrados(s)], [l, intrados(s)], [l, 0.14]]), [CLARO, SOMBRA, SOMBRA, CLARO]), mate);
  for (const k of [-1, 1]) {
    poner(tiraDe(fila(() => (k > 0 ? [[MEDIO_ANCHO + 0.05, -0.05], [MEDIO_ANCHO + 0.05, 0.14], [l, 0.14]] : [[-l, 0.14], [-MEDIO_ANCHO - 0.05, 0.14], [-MEDIO_ANCHO - 0.05, -0.05]])), [SOMBRA, CLARO, CLARO]), mate);
    for (const [y0, y1, g] of [[0.14, 0.34, 0.14], [0.98, 1.14, 0.17]]) poner(tiraDe(fila(() => [[k * (l - g), y0], [k * (l - g), y1], [k * (l + g), y1], [k * (l + g), y0]]), [BLANCO, BLANCO, BLANCO, CLARO]), mate);
  }
  const partes = [];
  const balaustre = new T.CylinderGeometry(0.09, 0.09, 0.66, 5, 1, true);
  for (let s = a; s <= b; s += 0.9) for (const k of [-1, 1]) partes.push([balaustre, BLANCO, en(...via.junto(s, k * l, 0.66))]);
  for (let i = 0; i <= vanos; i += 1) {
    const s = a + i * vano;
    const p = via.punto(s);
    const pie = (rio.mirar(p.x, p.z)?.y ?? via.suelo(p.x, p.z)) - 3;
    const alto = p.y - 2.6 - pie;
    if (alto > 0) partes.push([new T.BoxGeometry(l * 2 - 0.4, alto, 1.5), SOMBRA, en(p.x, pie + alto / 2, p.z, { gy: p.rumbo })], ...[-1, 1].map((k) => [new T.CylinderGeometry(0.75, 0.75, alto, 8), SOMBRA, en(...via.junto(s, k * (l - 0.2), pie - p.y + alto / 2))]));
    const k = i % 2 ? 1 : -1;
    const [x, y, z] = via.junto(s, k * l, 0);
    partes.push([new T.CylinderGeometry(0.06, 0.1, 5, 8), HIERRO, en(x, y + 3.4, z)], [new T.CylinderGeometry(0.28, 0.16, 0.5, 8), '#fff3c4', en(x, y + 6.1, z)], [new T.ConeGeometry(0.36, 0.26, 8), HIERRO, en(x, y + 6.45, z)]);
  }
  poner(juntar(partes), mate);
  return {};
}

const estilo = (via, [a, b]) => {
  const p = via.punto((a + b) / 2);
  return via.rotondas.some((r) => r.nombre === 'Arriondas' && Math.hypot(r.x - p.x, r.z - p.z) < 700) ? puenteDeVidrio : puenteDeArcos;
};

/** El agua y los puentes, como un adorno más. Si la carretera no lleva río al lado, nada. */
export function* crearRio(via) {
  if (!via.rios.length) return [];
  const grupo = new T.Group();
  const piezas = [];
  const mapa = texturaAgua();
  const agua = new T.MeshLambertMaterial({ color: '#3b93c4', map: mapa, side: T.DoubleSide });
  const mate = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
  const poner = (g, material) => {
    const m = new T.Mesh(g, material);
    m.receiveShadow = true;
    g.computeBoundingSphere();
    grupo.add(m);
    piezas.push(m);
    return m;
  };
  for (const rio of via.rios) {
    let metros = 0;
    const largos = rio.p.map(([x, z], i) => (metros += i ? Math.hypot(x - rio.p[i - 1][0], z - rio.p[i - 1][1]) : 0));
    for (let i = 0; i < rio.p.length - 1; i += TRAMO) {
      const indices = Array.from({ length: Math.min(TRAMO, rio.p.length - 1 - i) + 1 }, (_, k) => i + k);
      const filas = indices.map((k) => [-1, 0, 1].map((q) => rio.junto(k, q * (rio.p[k][2] / 2 + 3))));
      const g = tiraDe(filas);
      g.setAttribute('uv', new T.Float32BufferAttribute(indices.flatMap((k) => [-1, 0, 1].flatMap((q) => [(q * rio.p[k][2]) / 30, -largos[k] / 15])), 2));
      // Es agua: la luz le da siempre desde arriba
      g.setAttribute('normal', new T.Float32BufferAttribute(filas.flat().flatMap(() => [0, 1, 0]), 3));
      poner(g, agua);
    }
    yield;
  }
  const puentes = [];
  for (const puente of via.puentesRio) {
    puentes.push({ s: (puente[0] + puente[1]) / 2, ...estilo(via, puente)(via, puente, poner, mate) });
    yield;
  }
  const mover = (dt, ciclista) => {
    mapa.offset.y = (mapa.offset.y + dt * 0.075) % 1;
    for (const m of piezas) m.visible = m.geometry.boundingSphere.center.distanceTo(ciclista) - m.geometry.boundingSphere.radius < 3000;
  };
  return [{ grupo, mover, centro: NADA, lejos: Infinity, puentes }];
}
