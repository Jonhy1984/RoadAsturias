// La autovía que se ve a la derecha: dos carriles por sentido con sus arcenes, la mediana, los quitamiedos, los dos viaductos y las bocas del túnel.
import * as T from '../../../js/terceros/three.module.min.js';
import { en } from '../../../js/dibujo/piezas.js';
import { LISO, Malla } from '../mallas.js';

const caja = (x, y, z) => new T.BoxGeometry(x, y, z);
// Medido en la foto: arcén de fuera de 2,5 m, dos carriles de 3,5 y arcén de dentro de 1
const [MEDIO, RAYA] = [5.25, 17];
/** De qué lado queda el arcén ancho en cada calzada, mirando desde la boca. */
export const FUERA = [-1, 1, 1, -1];
const HORMIGON = '#b4b0a6';

/** Las caras de una tira, mirando hacia donde dice su normal: el sombreador le da la vuelta a la que ve por detrás. */
export function derechas(filas) {
  const [a, b, c] = [filas[0][0], filas[0][1], filas[1][0]].map(({ p }) => new T.Vector3(...p));
  return b.sub(a).cross(c.sub(a)).dot(new T.Vector3(...filas[0][0].normal)) < 0 ? filas.reverse() : filas;
}

/** El asfalto de una calzada: a la izquierda del dibujo, el arcén de dentro. A lo largo mide 17 metros: cinco de raya y doce de hueco. */
function dibujo() {
  const [w, h] = [512, 1024];
  const lienzo = Object.assign(document.createElement('canvas'), { width: w, height: h });
  const l = lienzo.getContext('2d');
  const x = (m) => (m / (2 * MEDIO)) * w;
  l.fillStyle = '#515457';
  l.fillRect(0, 0, w, h);
  let n = 11;
  const azar = () => { n = (n * 9301 + 49297) % 233280; return n / 233280; };
  for (let i = 0; i < 5200; i += 1) { l.fillStyle = azar() < 0.5 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.07)'; l.fillRect(azar() * w, azar() * h, 2 + azar() * 3, 2 + azar() * 5); }
  // Los arcenes, algo más claros; las rodadas, más oscuras
  l.fillStyle = 'rgba(255,255,255,.07)';
  l.fillRect(0, 0, x(1), h);
  l.fillRect(x(8), 0, w - x(8), h);
  l.fillStyle = 'rgba(0,0,0,.10)';
  for (const c of [2.75, 6.25]) for (const d of [-0.85, 0.85]) l.fillRect(x(c + d - 0.3), 0, x(0.6), h);
  l.fillStyle = '#f4f3ec';
  l.fillRect(x(0.85), 0, x(0.22), h);
  l.fillRect(x(7.92), 0, x(0.24), h);
  l.fillRect(x(4.4), 0, x(0.2), (h * 5) / RAYA);
  const t = new T.CanvasTexture(lienzo);
  return Object.assign(t, { colorSpace: T.NoColorSpace, wrapS: T.ClampToEdgeWrapping, wrapT: T.RepeatWrapping, anisotropy: 16 });
}

/** Un punto de la calzada: k, cuál de los de cada 10 metros (vale con decimales); e, metros hacia fuera desde el centro. */
export function crearCalzada({ puntos, puente }, fuera) {
  const n = puntos.length - 1;
  const rumbo = (k) => { const [a, b] = [puntos[Math.max(0, Math.floor(k - 0.01))], puntos[Math.min(n, Math.floor(k - 0.01) + 1)]]; const l = Math.hypot(b[0] - a[0], b[2] - a[2]); return [(b[0] - a[0]) / l, (b[2] - a[2]) / l]; };
  const en2 = (k) => { const i = Math.min(n - 1, Math.floor(k)); return puntos[i].map((v, q) => v + (puntos[i + 1][q] - v) * (k - i)); };
  const sitio = (k, e, alto = 0) => { const [x, y, z] = en2(k); const [a, b] = [rumbo(Math.max(0.02, k)), rumbo(Math.min(n, k + 0.5))]; const [dx, dz] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; return [x - dz * e * fuera, y + alto, z + dx * e * fuera]; };
  return { n, puente, sitio, rumbo, fuera, enPuente: (k) => k > puente[0] && k < puente[1] };
}

const ARRIBA = [0, 1, 0];
/** Una tira a lo largo de la calzada: perfil, los puntos [hacia fuera, alto] de su corte. */
function larga(m, c, k0, k1, perfil, color, normal, paso = 1) {
  const filas = [];
  for (let k = k0; ; k = Math.min(k1, k + paso)) {
    const [dx, dz] = c.rumbo(Math.max(0.02, k));
    const nor = [-dz * c.fuera * normal[0], normal[1], dx * c.fuera * normal[0]];
    filas.push(perfil.map(([e, y]) => ({ p: c.sitio(k, e, y), normal: nor, color, clase: LISO, hueco: 0.95 })));
    if (k >= k1) break;
  }
  if (filas.length > 1) m.tira(derechas(filas));
}

export function* autovia(via, mat, suelo, poner) {
  const calzadas = via.calzadas.map((c, i) => crearCalzada(c, FUERA[i]));
  const asfalto = mat.crear('ASFALTO', { dibujo: dibujo(), side: T.DoubleSide });
  const campo = (m) => { for (let k = 0; k < m.puntos; k += 1) m.c[k * 4 + 3] = 0; poner(m.pieza(suelo), 'suelo'); };
  const deSuelo = ([x, y, z], normal) => ({ p: [x, y, z], normal, color: '#79b03e', clase: 0, uv: [x / 5, z / 5] });
  for (const c of calzadas) {
    const TROZO = 26;
    for (let a = 0; a < c.n; a += TROZO) {
      const b = Math.min(c.n, a + TROZO);
      const filas = [];
      for (let k = a; k <= b; k += 1) filas.push([-MEDIO, 0, MEDIO].map((e) => ({ p: c.sitio(k, e), normal: ARRIBA, uv: [(e + MEDIO) / (2 * MEDIO), ((k - a) * 10) / RAYA] })));
      poner(new Malla().tira(derechas(filas)).pieza(asfalto), 'asfalto');
      const obra = new Malla();
      const tramo = (k0, k1, si) => { const [p, q] = [Math.max(a, k0), Math.min(b, k1)]; if (q > p) si(p, q); };
      const quitamiedos = (p, q) => {
        for (const e of [MEDIO + 0.3, -MEDIO - 0.3]) {
          const s = Math.sign(e);
          larga(obra, c, p, q, [[e, 0.42], [e, 0.74]], '#a3aaae', [-s, 0]);
          larga(obra, c, p, q, [[e + 0.05 * s, 0.42], [e + 0.05 * s, 0.74]], '#8d9498', [s, 0]);
          for (let k = p; k < q; k += 0.5) { const [dx, dz] = c.rumbo(k + 0.02); obra.meter(new T.PlaneGeometry(0.13, 0.9), '#7f868a', en(...c.sitio(k, e + 0.03 * s, 0.2), { gy: Math.atan2(dx, dz) }), LISO, 0.8); }
        }
      };
      tramo(0, c.puente[0], quitamiedos);
      tramo(c.puente[1], c.n, quitamiedos);
      tramo(c.puente[0], c.puente[1], (p, q) => {
        // El viaducto: pretil a los dos lados, el canto del tablero y las pilas
        for (const s of [1, -1]) {
          const [d, f] = [MEDIO * s, (MEDIO + 0.35) * s];
          larga(obra, c, p, q, [[d, 0], [d, 0.95]], HORMIGON, [-s, 0]);
          larga(obra, c, p, q, [[d, 0.95], [f, 0.95]], '#c4c0b6', [0, 1]);
          larga(obra, c, p, q, [[f, 0.95], [f, -0.55]], HORMIGON, [s, 0]);
          larga(obra, c, p, q, [[f, -0.55], [3.2 * s, -2.4]], '#8b877e', [s, -0.3]);
        }
        larga(obra, c, p, q, [[3.2, -2.4], [-3.2, -2.4]], '#77736b', [0, -1]);
        for (let k = Math.ceil(p / 5) * 5; k < q; k += 5) {
          const [x, y, z] = c.sitio(k, 0, -2.4);
          const pie = Math.min(via.suelo(x, z), via.monte(x, z)) - 1;
          if (y - pie > 3) { const [dx, dz] = c.rumbo(k); obra.meter(caja(4.4, y - pie, 1.7), '#a8a49a', en(x, (y + pie) / 2, z, { gy: Math.atan2(dx, dz) }), LISO, 0.85); }
        }
      });
      // Las farolas, cada 40 metros por el lado de fuera
      for (let k = a + 1; k < b; k += 4) {
        const [x, y, z] = c.sitio(k, MEDIO + 0.9);
        const [dx, dz] = c.rumbo(k);
        const M = en(x, y, z, { gy: Math.atan2(dx, dz) });
        obra.meter(new T.CylinderGeometry(0.07, 0.12, 10, 5, 1, true), '#9da3a6', M.clone().multiply(en(0, 5, 0)), LISO, 1);
        obra.meter(caja(2.2, 0.09, 0.12), '#9da3a6', M.clone().multiply(en(c.fuera * 1, 10, 0)), LISO, 1);
        obra.meter(caja(0.8, 0.14, 0.3), '#c9cdcf', M.clone().multiply(en(c.fuera * 2.2, 10, 0)), LISO, 1);
      }
      poner(obra.pieza(mat.solido), 'asfalto');
      yield;
    }
    // La cuneta y el desmonte de fuera, hasta donde el monte vuelve a ser suyo
    const n = new T.Vector3();
    const cuneta = (p, q) => {
      for (let a = p; a < q; a += 26) {
        const filas = [];
        for (let k = a; k <= Math.min(q, a + 26); k += 0.5) filas.push([MEDIO - 0.05, MEDIO + 1, MEDIO + 2.6, 10.5, 13.5, 17].map((e, i) => {
          const s = c.sitio(k, e);
          const real = via.suelo(s[0], s[2]);
          const y = i === 5 ? real - 0.25 : s[1] - [0.03, 0.12, 0.5][Math.min(i, 2)] + (i > 2 ? (Math.max(real, via.monte(s[0], s[2])) - s[1] + 0.5) * [0, 0, 0, 0.45, 0.8][i] : 0);
          n.set(via.monte(s[0] - 4, s[2]) - via.monte(s[0] + 4, s[2]), 8, via.monte(s[0], s[2] - 4) - via.monte(s[0], s[2] + 4)).normalize();
          return deSuelo([s[0], y, s[2]], i < 3 ? ARRIBA : n.toArray());
        }));
        if (filas.length > 1) campo(new Malla().tira(derechas(filas)));
      }
    };
    cuneta(0, c.puente[0]);
    cuneta(c.puente[1], c.n);
    yield;
  }
  // La mediana, de un arcén de dentro al otro
  for (const [a, b] of [[calzadas[0], calzadas[1]], [calzadas[2], calzadas[3]]]) {
    const salto = Math.round((b.sitio(0, 0)[2] - a.sitio(0, 0)[2]) / 10) * (a.sitio(5, 0)[2] > a.sitio(0, 0)[2] ? -1 : 1);
    for (const [p, q] of [[0, Math.min(a.puente[0], b.puente[0])], [Math.max(a.puente[1], b.puente[1]), Math.min(a.n, b.n) - 1]]) for (let k0 = p; k0 < q; k0 += 26) {
      const filas = [];
      for (let k = k0; k <= Math.min(q, k0 + 26); k += 1) {
        const [u, v] = [a.sitio(k, -MEDIO + 0.05), b.sitio(Math.min(b.n, k + Math.max(0, salto)), -MEDIO + 0.05)];
        filas.push([0, 0.12, 0.35, 0.65, 0.88, 1].map((t, i) => { const [x, y, z] = u.map((w, e) => w + (v[e] - w) * t); return deSuelo([x, y - [0.03, 0.16, 0.28, 0.28, 0.16, 0.03][i], z], ARRIBA); }));
      }
      if (filas.length > 1) campo(new Malla().tira(derechas(filas)));
    }
  }
  yield;
  const bocas = new Malla();
  for (const c of calzadas) {
    const [dx, dz] = c.rumbo(0.5);
    const M = en(...c.sitio(0, 0), { gy: Math.atan2(dx, dz) });
    const arco = [[-5.6, -1], [-5.6, 2.6], ...Array.from({ length: 11 }, (_, k) => { const g = Math.PI * (1 - (k + 0.5) / 11); return [5.6 * Math.cos(g), 2.6 + 4.6 * Math.sin(g)]; }), [5.6, 2.6], [5.6, -1]];
    const pared = new T.Shape([[-9, -1.5], [-9, 5.5], [-6, 9.2], [6, 9.2], [9, 5.5], [9, -1.5]].map((p) => new T.Vector2(...p)));
    bocas.meter(new T.ExtrudeGeometry(pared, { depth: 1.2, bevelEnabled: false }), '#aaa69b', M.clone().multiply(en(0, 0, -1.2)), LISO, 0.85);
    bocas.meter(new T.ShapeGeometry(new T.Shape(arco.map((p) => new T.Vector2(...p)))), '#07080a', M.clone().multiply(en(0, 0, 0.06)), LISO, 0.2);
  }
  poner(bocas.pieza(mat.solido), 'casa');
}
