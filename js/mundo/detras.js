// Lo que hay detrás de donde se sale: la carretera no nace debajo de la bici, viene de algún sitio. Solo números.
// Es decorado: por aquí no se rueda, ni cuenta en los kilómetros ni en la cuesta. Son los metros «s» negativos de la carretera.

const limitar = (x, a, b) => Math.min(b, Math.max(a, x));
const suave = (a, b, x) => { const t = limitar((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const mezclar = (a, b, t) => a + (b - a) * t;

/** Por dónde sigue hacia atrás, según el primer sitio de la ficha: metros al este y al sur del punto de salida. */
const DETRAS = {
  // Por delante de San Pedro, a meterse por las calles de Cimavilla
  'Escalera 1': [[9, -21], [24, -43], [41, -61], [49, -76], [43, -92], [24, -103]],
  // Entre las casas, hacia la otra punta del pueblo
  'Cangas de Onís': [[30, 1.6], [60, 3], [82, 5], [111, 9.4], [135, 12.5], [160, 14], [186, 15.5], [231, 19.5], [270, 20.5], [305, 20]],
  // Bordeando el monte hasta las casas de más allá
  Colunga: [[-22, -34], [-50, -60], [-92, -72], [-140, -66], [-190, -38], [-240, 6], [-285, 50], [-318, 92], [-326, 122]],
};
const CUESTA = 0.09; // lo más que sube o baja, de alto por largo

/** Una curva redonda que pasa por todos esos puntos, con uno cada medio metro o menos. */
function redondear(p) {
  const fino = [];
  for (let i = 1; i < p.length - 2; i += 1) {
    const [a, b, c, d] = p.slice(i - 1, i + 3);
    const n = Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) * 2);
    for (let k = 0; k < n; k += 1) {
      const u = k / n;
      fino.push([0, 1].map((e) => b[e] + 0.5 * u * (c[e] - a[e] + u * (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e] + u * (3 * (b[e] - c[e]) + d[e] - a[e])))));
    }
  }
  return [...fino, p.at(-2)];
}

/** El trozo de carretera que queda detrás de la salida. Sus puntos van en el orden de la marcha: el último es el de salida. */
export class Detras {
  /** @param alto a qué altura está el terreno en [x, z] */
  constructor(puntos, { x, y, z }, paso, alto) {
    const vuelta = puntos.map(([a, b]) => [x[0] + a, z[0] + b]);
    const [penultimo, ultimo] = vuelta.slice(-2);
    // Sale en línea con lo que hay delante, para que no se note la junta
    const fino = redondear([[x[4], z[4]], [x[0], z[0]], ...vuelta, [2 * ultimo[0] - penultimo[0], 2 * ultimo[1] - penultimo[1]]]);
    const metros = [0];
    for (let i = 1; i < fino.length; i += 1) metros.push(metros[i - 1] + Math.hypot(fino[i][0] - fino[i - 1][0], fino[i][1] - fino[i - 1][1]));
    this.largo = metros.at(-1);
    const n = Math.round(this.largo / paso);
    this.paso = this.largo / n;
    let k = 0;
    const sitios = Array.from({ length: n + 1 }, (_, i) => {
      const m = Math.min(i * this.paso, this.largo);
      while (k < metros.length - 2 && metros[k + 1] < m) k += 1;
      const t = (m - metros[k]) / (metros[k + 1] - metros[k]);
      return [0, 1].map((e) => mezclar(fino[k][e], fino[k + 1][e], t));
    });
    const altos = [y[0]];
    const cuestaDeSalida = (y[0] - y[1]) / paso;
    for (let i = 1; i <= n; i += 1) {
      // El terreno de los alrededores, sin baches, y llegando poco a poco a la altura de la salida
      const cerca = sitios.slice(Math.max(0, i - 6), i + 7);
      const terreno = cerca.reduce((suma, p) => suma + alto(...p), 0) / cerca.length;
      const pide = mezclar(y[0] + cuestaDeSalida * i * this.paso, terreno, suave(0, 70, i * this.paso));
      altos.push(limitar(pide, altos[i - 1] - CUESTA * this.paso, altos[i - 1] + CUESTA * this.paso));
    }
    const y2 = altos.map((_, i) => { const [a, b] = [Math.max(0, i - 3), Math.min(n, i + 3)]; const r = Math.min(i - a, b - i); const l = altos.slice(i - r, i + r + 1); return l.reduce((p, q) => p + q) / l.length; });
    this.x = sitios.map((p) => p[0]).reverse();
    this.z = sitios.map((p) => p[1]).reverse();
    this.y = y2.reverse();
    // Dos puntos más, ya de la carretera, para que la curva entre bien en la salida
    const [xs, zs] = [[...this.x, x[1], x[2]], [...this.z, z[1], z[2]]];
    Object.assign(this, { n, xs, zs });
    this.rumbo = this.x.map((_, i) => Math.atan2(xs[i + 1] - xs[Math.max(0, i - 1)], zs[i + 1] - zs[Math.max(0, i - 1)]));
    const fin = Math.atan2(x[1] - x[0], z[1] - z[0]);
    this.rumbo[n] = fin;
    // Sin saltos de vuelta entera, contando desde la salida hacia atrás
    for (let i = n - 1; i >= 0; i -= 1) this.rumbo[i] = this.rumbo[i + 1] + Math.atan2(Math.sin(this.rumbo[i] - this.rumbo[i + 1]), Math.cos(this.rumbo[i] - this.rumbo[i + 1]));
  }

  /** Como el de la carretera, para «s» de -largo a 0. */
  punto(s) {
    const { xs, zs, n, paso } = this;
    const t = limitar(n + s / paso, 0, n - 0.0001);
    const i = Math.floor(t);
    const u = t - i;
    const curva = (l) => {
      const [a, b, c, d] = [l[Math.max(0, i - 1)], l[i], l[i + 1], l[i + 2]];
      return b + 0.5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a)));
    };
    const entre = (l) => mezclar(l[i], l[i + 1], u);
    return { x: curva(xs), y: entre(this.y), z: curva(zs), rumbo: entre(this.rumbo), curvatura: (this.rumbo[i + 1] - this.rumbo[i]) / paso, pendiente: ((this.y[i + 1] - this.y[i]) / paso) * 100 };
  }
}

/** Lo de detrás de la salida de esa ficha, o null si ya sale de un sitio con carretera por los dos lados. */
export function detrasDe(ficha, paso, alto) {
  const puntos = DETRAS[ficha.sitios[0][0]];
  return puntos ? new Detras(puntos, ficha, paso, alto) : null;
}
