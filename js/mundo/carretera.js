// Una carretera de verdad: por dónde va, cuánto sube y cómo es el terreno de alrededor. Solo números.
// Metros, con x al este, z al sur e y la altura. «s» son los metros desde la salida y «lado», hacia la derecha del ciclista.

import { Cauce, cruces } from './cauce.js';
import { detrasDe } from './detras.js';
import { aguaDeSalida } from './salidas.js';
import { vaciarSolares } from './solares.js';

const limitar = (x, a, b) => Math.min(b, Math.max(a, x));
export const suave = (a, b, x) => {
  const t = limitar((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const mezclar = (a, b, t) => a + (b - a) * t;

export const MEDIO_ANCHO = 3.6;
/** El terreno cercano va en cuadros de 8 metros. */
export const CUADRO = 8;
const HUECO = 0.38; // lo que queda la hierba por debajo del asfalto, para que no asome

/** Busca deprisa los puntos de una línea que quedan cerca. */
export class Rejilla {
  #celdas = new Map();
  constructor(xs, zs, celda = 40) {
    Object.assign(this, { xs, zs, celda });
    for (let i = 0; i < xs.length; i += 1) this.#apuntar(i);
  }

  #apuntar(i) {
    const clave = this.#clave(Math.floor(this.xs[i] / this.celda), Math.floor(this.zs[i] / this.celda));
    if (!this.#celdas.has(clave)) this.#celdas.set(clave, []);
    this.#celdas.get(clave).push(i);
  }

  anadir(x, z) { this.#apuntar(this.xs.push(x) - 1, this.zs.push(z)); }

  #clave(a, b) { return a * 100003 + b; }

  recorrer(x, z, radio, hacer) {
    const { celda, xs, zs } = this;
    for (let a = Math.floor((x - radio) / celda); a <= Math.floor((x + radio) / celda); a += 1) {
      for (let b = Math.floor((z - radio) / celda); b <= Math.floor((z + radio) / celda); b += 1) {
        for (const i of this.#celdas.get(this.#clave(a, b)) ?? []) hacer(i, Math.hypot(xs[i] - x, zs[i] - z));
      }
    }
  }

  /** Distancia a la línea y altura de lo que hay cerca, pesando más lo más cercano. */
  mirar(x, z, radio, ys) {
    let d = Infinity;
    let cual = -1;
    let suma = 0;
    let pesos = 0;
    this.recorrer(x, z, radio, (i, dist) => {
      if (dist < d) { d = dist; cual = i; }
      const peso = 1 / (dist ** 4 + 1);
      suma += ys[i] * peso;
      pesos += peso;
    });
    return { d, i: cual, y: pesos ? suma / pesos : 0 };
  }

  /** En una paella, la altura del tramo de abajo si pasa pegado; si no, Infinity. */
  debajo(x, z, cual, ys) {
    let y = Infinity;
    this.recorrer(x, z, 15, (i, dist) => { if (dist < 15 && ys[i] < ys[cual] - 1.1) y = Math.min(y, ys[i]); });
    return y;
  }
}

export async function cargarCarretera(nombre, carpeta = 'carreteras/') {
  const pedir = async (archivo) => {
    const r = await fetch(carpeta + archivo);
    if (!r.ok) throw new Error(`No se pudo descargar ${archivo} (${r.status})`);
    return r;
  };
  const ficha = await (await pedir(`${nombre}.json`)).json();
  return new Carretera(ficha, await (await pedir(ficha.bruto)).arrayBuffer());
}

export class Carretera {
  #suelos = new Map();
  #explanadas = [];

  constructor(ficha, bruto) {
    this.ficha = ficha;
    const tipos = { int16: Int16Array, uint8: Uint8Array };
    this.datos = Object.fromEntries(Object.entries(ficha.trozos).map(([n, [inicio, tipo, cuantos]]) => [n, new tipos[tipo](bruto, inicio, cuantos)]));
    const { x, z, y } = ficha;
    this.largo = ficha.largo;
    this.paso = ficha.largo / (x.length - 1);
    const n = x.length;
    // En el túnel que lleva de El Molinón a Roces la carretera salta de un sitio a otro, entre los puntos «salto» y «salto + 1»
    const { salto, ramal } = ficha;
    // Y si hay un ramal (subir a un puerto y bajar por donde se subió), otra vez: de lo alto del puerto a la rotonda de la que salía
    this.saltos = [salto, ramal?.salto].filter((s) => s !== undefined);
    const pieza = (i) => this.saltos.filter((s) => i > s).length;
    const juntos = (i, j) => pieza(i) === pieza(j);
    this.saltoEn = salto === undefined ? null : (salto + 1) * this.paso;
    this.rotondas = ficha.rotondas ?? [];
    vaciarSolares(this.datos.casas, ficha.porMetro, this.rotondas);
    this.lagos = (ficha.lagos ?? []).map((l) => {
      const [xs, zs] = [0, 1].map((k) => l.orilla.map((p) => p[k]));
      return { ...l, x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs) };
    });
    for (const r of this.rotondas) {
      // La rotonda es llana, y la carretera llega a ella sin escalón
      r.y = y[Math.round(r.s[0] / this.paso)];
      y.forEach((alto, i) => {
        if (!juntos(i, Math.round(r.s[0] / this.paso))) return;
        const fuera = Math.max(r.s[0] - i * this.paso, i * this.paso - r.s[1], 0);
        if (fuera < 160) y[i] = mezclar(r.y, alto, suave(0, i * this.paso < r.s[0] ? 40 : 160, fuera));
      });
    }
    const rumbo = new Float64Array(n);
    for (let i = 0; i < n; i += 1) {
      const [a, b] = [Math.max(0, i - 1), Math.min(n - 1, i + 1)];
      const r = Math.atan2(this.#vecino(x, b, i) - this.#vecino(x, a, i), this.#vecino(z, b, i) - this.#vecino(z, a, i));
      rumbo[i] = i ? rumbo[i - 1] + Math.atan2(Math.sin(r - rumbo[i - 1]), Math.cos(r - rumbo[i - 1])) : r;
    }
    const entre = (lista, i, radio) => {
      let [a, b] = [Math.max(0, i - radio), Math.min(n - 1, i + radio)];
      while (!juntos(a, i)) a += 1;
      while (!juntos(b, i)) b -= 1;
      return (lista[b] - lista[a]) / ((b - a) * this.paso);
    };
    this.rumbo = rumbo;
    this.curvatura = rumbo.map((_, i) => entre(rumbo, i, 2));
    this.pendiente = rumbo.map((_, i) => entre(y, i, 2) * 100);
    // El suelo se allana también donde el túnel sigue de largo, a los dos lados del salto
    const [masX, masZ, masY] = [[], [], []];
    for (const { x: tx, z: tz, y: ty, rumbo: tr, hasta } of this.tuneles) {
      for (let m = -hasta; m <= hasta; m += 4) {
        masX.push(tx + Math.sin(tr) * m);
        masZ.push(tz + Math.cos(tr) * m);
        masY.push(ty);
      }
    }
    // Y también por detrás de donde se sale, que la carretera viene de algún sitio
    this.detras = detrasDe(ficha, this.paso, (a, b) => this.monte(a, b));
    if (this.detras) {
      const { n } = this.detras;
      masX.push(...this.detras.x.slice(0, n));
      masZ.push(...this.detras.z.slice(0, n));
      masY.push(...this.detras.y.slice(0, n));
    }
    this.alturas = [...y, ...masY];
    this.linea = new Rejilla([...x, ...masX], [...z, ...masZ]);
    // Los cuadros de 30 metros que quedan a menos de 210 de la carretera: hasta ahí se plantan árboles
    this.corredor = new Set();
    const alrededor = (px, pz) => {
      for (let a = Math.floor((px - 210) / 30); a <= (px + 210) / 30; a += 1) {
        for (let b = Math.floor((pz - 210) / 30); b <= (pz + 210) / 30; b += 1) this.corredor.add(a * 100003 + b);
      }
    };
    for (let i = 0; i < n; i += 8) alrededor(x[i], z[i]);
    for (let i = 0; i < this.detras?.n; i += 8) alrededor(this.detras.x[i], this.detras.z[i]);
    this.autovias = ficha.autovia.map((a) => {
      const cruce = this.punto(a.s);
      return { ...a, cruce, linea: new Rejilla(a.x, a.z) };
    });
    this.lagos.push(...aguaDeSalida(this));
    this.rios = (ficha.rios ?? []).map((r) => new Cauce(r));
    /** Los puentes sobre un río: [desde, hasta, río]. */
    this.puentesRio = cruces(this.rios, ficha, this.paso);
    // Donde la carretera salta por encima de la autovía hay puente
    this.puentes = [];
    for (const { s } of this.autovias.filter((a) => !a.sobre).sort((a, b) => a.s - b.s)) {
      const ultimo = this.puentes.at(-1);
      // Las dos calzadas de una autovía se cruzan con un solo puente
      if (ultimo && s - 32 < ultimo[1]) ultimo[1] = s + 32;
      else this.puentes.push([s - 32, s + 32]);
    }
  }

  /** Valor k de una lista visto desde el punto i: al otro lado del salto, lo que habría si siguiera recta. */
  #vecino(lista, k, i) {
    const salto = this.saltos.find((s) => (k <= s) !== (i <= s));
    if (salto === undefined) return lista[k];
    return k > salto ? lista[salto] + (lista[salto] - lista[salto - 1]) * (k - salto) : lista[salto + 1] - (lista[salto + 2] - lista[salto + 1]) * (salto + 1 - k);
  }

  /** Los túneles: su mitad, hacia dónde van y cuánto miden a cada lado. */
  get tuneles() {
    const { ficha } = this;
    const lista = [...(ficha.tunelesMudos ?? [])];
    if (ficha.salto !== undefined) {
      const mitad = (i, sale) => {
        const [a, b] = sale ? [i - 1, i] : [i, i + 1];
        const rumbo = Math.atan2(ficha.x[b] - ficha.x[a], ficha.z[b] - ficha.z[a]);
        const mas = sale ? this.paso : 0;
        return { x: ficha.x[i] + Math.sin(rumbo) * mas, z: ficha.z[i] + Math.cos(rumbo) * mas, y: ficha.y[i], rumbo, hasta: ficha.tunel, tapado: sale ? 1 : -1 };
      };
      lista.push(mitad(ficha.salto, true), mitad(ficha.salto + 1, false));
    }
    return lista;
  }

  /** Si ese punto cae dentro de un túnel, o a menos de «margen» metros de su boca. */
  enTunel({ x, z }, margen = 0) {
    return this.tuneles.some((t) => {
      const [dx, dz] = [x - t.x, z - t.z];
      return Math.abs(dx * Math.sin(t.rumbo) + dz * Math.cos(t.rumbo)) < t.hasta + margen && Math.abs(dx * Math.cos(t.rumbo) - dz * Math.sin(t.rumbo)) < 12;
    });
  }

  enPuente(s, margen = 0) { return [...this.puentes, ...this.puentesRio].some(([a, b]) => s > a - margen && s < b + margen); }

  /** En qué metro empieza lo que se dibuja: negativo si por detrás de la salida hay más carretera. */
  get desde() { return this.detras ? -this.detras.largo : 0; }

  punto(s) {
    if (s < 0 && this.detras) return this.detras.punto(s);
    const { x, y, z } = this.ficha;
    const t = limitar(s / this.paso, 0, x.length - 1.0001);
    const i = Math.floor(t);
    const u = t - i;
    const entre = (l) => mezclar(l[i], this.#vecino(l, i + 1, i), u);
    // Curva redonda entre punto y punto (Catmull-Rom), para que las cerradas no salgan a picos
    const curva = (l) => {
      const [a, b, c, d] = [this.#vecino(l, Math.max(0, i - 1), i), l[i], this.#vecino(l, i + 1, i), this.#vecino(l, Math.min(l.length - 1, i + 2), i)];
      return b + 0.5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a)));
    };
    return { x: curva(x), y: entre(y), z: curva(z), rumbo: entre(this.rumbo), curvatura: entre(this.curvatura), pendiente: entre(this.pendiente) };
  }

  /** Punto a «lado» metros a la derecha y «alto» metros sobre el asfalto. */
  junto(s, lado, alto = 0) {
    const p = this.punto(s);
    return [p.x - Math.cos(p.rumbo) * lado, p.y + alto, p.z + Math.sin(p.rumbo) * lado];
  }

  #malla(nombre, x, z) {
    const { x: x0, z: z0, paso, nx, nz } = this.ficha[nombre];
    const a = limitar((x - x0) / paso, 0, nx - 1.001);
    const b = limitar((z - z0) / paso, 0, nz - 1.001);
    const [i, j] = [Math.floor(a), Math.floor(b)];
    const v = (di, dj) => this.datos[nombre][(j + dj) * nx + i + di];
    return mezclar(mezclar(v(0, 0), v(1, 0), a - i), mezclar(v(0, 1), v(1, 1), a - i), b - j);
  }

  monte(x, z) { return this.#malla('cerca', x, z) / 10; }

  lejania(x, z) { return this.#malla('lejos', x, z); }

  /** 0 prau, 1 bosque, 2 pueblo, 3 matorral, 4 cultivo. */
  uso(x, z) {
    const { x: x0, z: z0, paso, nx, nz } = this.ficha.usos;
    const [i, j] = [Math.round((x - x0) / paso), Math.round((z - z0) / paso)];
    return i < 0 || j < 0 || i >= nx || j >= nz ? 0 : this.datos.usos[j * nx + i];
  }

  enCorredor(x, z) { return this.corredor.has(Math.floor(x / 30) * 100003 + Math.floor(z / 30)); }

  /** Apunta otros sitios pisados, como aceras o entradas a las rotondas, para que no nazca nada encima. */
  pavimentar(puntos) { this.pisado = new Rejilla(puntos.map((p) => p.x), puntos.map((p) => p.z)); }

  /**
   * Deja llano el prau donde van cosas grandes: [{ x, z, giro, ancho, fondo }], con el fondo a lo largo de donde miran.
   * Devuelve a qué altura queda cada una. Junto a la calzada no toca nada. Lo que hubiera allanado de antes se olvida.
   */
  explanar(sitios) {
    this.#explanadas = [];
    this.#suelos.clear();
    const llanas = sitios.map(({ x, z, giro, ancho, fondo, baja = 0 }) => {
      const [c, s] = [Math.cos(giro), Math.sin(giro)];
      const altos = [-0.5, 0, 0.5].flatMap((a) => [-0.5, 0, 0.5].map((b) => this.suelo(x + a * ancho * c + b * fondo * s, z - a * ancho * s + b * fondo * c)));
      return { x, z, c, s, a: ancho / 2 + 6, b: fondo / 2 + 6, y: altos.reduce((n, alto) => n + alto) / altos.length - baja };
    });
    this.#explanadas = llanas;
    this.#suelos.clear();
    return llanas.map(({ y }) => y);
  }

  /** Metros hasta la calzada, o Infinity si queda a más de «radio». */
  distancia(x, z, radio = 90) {
    let { d } = this.linea.mirar(x, z, radio, this.alturas);
    for (const r of this.rotondas) d = Math.min(d, Math.max(0, Math.hypot(x - r.x, z - r.z) - r.radio - r.fuera + MEDIO_ANCHO));
    return d;
  }

  /** Lo mismo, pero contando también lo demás que está pisado: para saber si puede crecer algo. */
  libre(x, z, radio) {
    let d = this.distancia(x, z, radio);
    this.pisado?.recorrer(x, z, 8, (_, dist) => { d = Math.min(d, dist); });
    return this.orilla(x, z) === null && !(this.lagoCerca(x, z)?.d < 3) ? d : 0;
  }

  /** El agua más cercana, río o lago, y los metros que faltan hasta su orilla, negativos dentro. Null si queda lejos. */
  lagoCerca(x, z) {
    const lago = this.#lago(x, z);
    return this.rios.reduce((cerca, rio) => { const suyo = rio.mirar(x, z); return suyo && !(cerca?.d <= suyo.d) ? suyo : cerca; }, lago);
  }

  #lago(x, z) {
    const lago = this.lagos.find(({ x0, x1, z0, z1 }) => x > x0 - 40 && x < x1 + 40 && z > z0 - 40 && z < z1 + 40);
    if (!lago) return null;
    let [dentro, d] = [false, Infinity];
    lago.orilla.forEach(([bx, bz], i) => {
      const [ax, az] = lago.orilla.at(i - 1);
      if ((bz > z) !== (az > z) && x < ((ax - bx) * (z - bz)) / (az - bz) + bx) dentro = !dentro;
      const t = Math.min(1, Math.max(0, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2)));
      d = Math.min(d, Math.hypot(ax + (bx - ax) * t - x, az + (bz - az) * t - z));
    });
    return { y: lago.y, d: dentro ? -d : d, corta: lago.corta };
  }

  /** Altura de la arena o del fondo del mar, o null si es tierra firme. */
  orilla(x, z) {
    const { orilla } = this.ficha;
    if (!orilla) return null;
    const [i, j] = [Math.round(x / CUADRO) - orilla.x, Math.round(z / CUADRO) - orilla.z];
    if (i < 0 || j < 0 || i >= orilla.nx || j >= orilla.nz) return null;
    const alto = this.datos.orilla[j * orilla.nx + i];
    return alto < -29000 ? null : alto / 100;
  }

  /** Si aquí hay que dejar hueco para que se vea algo a lo lejos, como Gijón bajando la Madera. */
  esMirador(x, z) {
    if (!this.ficha.vistas) return false;
    const { d, i } = this.linea.mirar(x, z, 230, this.alturas);
    if (d > 230 || i >= this.rumbo.length) return false;
    const lado = Math.sign((this.ficha.z[i] - z) * -Math.sin(this.rumbo[i]) + (this.ficha.x[i] - x) * Math.cos(this.rumbo[i]));
    return this.ficha.vistas.some(([a, b, l]) => i * this.paso > a && i * this.paso < b && lado === l);
  }

  distanciaAutovia(x, z) {
    let d = Infinity;
    for (const a of this.autovias) d = Math.min(d, a.linea.mirar(x, z, 60, a.y).d);
    return d;
  }

  /** El monte de verdad, desmontado o rellenado junto a las carreteras. */
  #allanar(x, z) {
    let alto = this.monte(x, z);
    for (const o of this.rotondas) {
      const r = Math.hypot(x - o.x, z - o.z) - o.radio;
      if (r < 60) alto = mezclar(o.y - HUECO, alto, suave(12, 60, r));
    }
    const calle = this.linea.mirar(x, z, 80, this.alturas);
    // Pegado a la calzada manda solo su altura; más allá se mezclan todas las que pasan cerca
    if (calle.d < 16) calle.y = mezclar(this.alturas[calle.i], calle.y, suave(8, 16, calle.d));
    if (calle.d < 72) alto = mezclar(calle.y - HUECO, alto, suave(10, 72, calle.d));
    for (const a of this.autovias) {
      const cerca = a.linea.mirar(x, z, 50, a.y);
      if (cerca.d > 40) continue;
      let peso = 1 - suave(12, a.sobre ? 40 : 24, cerca.d);
      if (a.sobre) peso *= suave(16, 46, Math.hypot(x - a.cruce.x, z - a.cruce.z));
      alto = mezclar(alto, cerca.y - HUECO, peso);
    }
    // Entre las dos ramas de una paella manda la de abajo, para que el talud no se la coma
    if (calle.d < 15) alto = Math.min(alto, this.linea.debajo(x, z, calle.i, this.alturas) - HUECO);
    // El terraplén de la autovía nunca se come la carretera que pasa por debajo
    if (calle.d < 40) alto = Math.min(alto, calle.y - HUECO + Math.max(0, calle.d - 12) * 0.6);
    // La orilla de los lagos baja en rampa hasta el agua, sin comerse el borde de la carretera
    const lago = this.lagoCerca(x, z);
    if (lago?.rio) {
      // Por debajo de un puente el río pasa entero; la vega no queda nunca más baja que el agua
      const bajoPuente = calle.d < 40 && this.puentesRio.some(([a, b]) => calle.i * this.paso > a + 6 && calle.i * this.paso < b - 6);
      const orilla = lago.y + (lago.d < 0 ? Math.max(-2.4, lago.d * 0.3) : 0.35 + lago.d * 0.12);
      if (bajoPuente) return orilla;
      if (lago.d > 0) alto = Math.max(alto, Math.min(orilla, calle.d < 40 ? calle.y - HUECO : Infinity));
      if (lago.d < 14 && calle.d > 6) alto = Math.min(alto, Math.max(orilla, calle.d < 40 ? calle.y - HUECO - (calle.d - 6) * 0.9 : -Infinity));
    } else if (lago && lago.d < 25 && calle.d > 8) alto = Math.min(alto, Math.max(lago.y + Math.max(-15, lago.d) * 0.3, calle.d < 40 ? calle.y - HUECO - (calle.d - 8) * 0.8 : -Infinity));
    return alto;
  }

  /** Altura del suelo en una esquina de los cuadros del terreno. */
  esquina(i, j) {
    const clave = i * 100003 + j;
    let alto = this.#suelos.get(clave);
    if (alto === undefined) {
      // En las rutas largas, lo que quedó atrás se olvida y se vuelve a calcular si hace falta
      if (this.#suelos.size > 500000) this.#suelos.clear();
      const [x, z] = [i * CUADRO, j * CUADRO];
      alto = this.orilla(x, z) ?? this.#allanar(x, z);
      for (const e of this.#explanadas) {
        const [dx, dz] = [x - e.x, z - e.z];
        const fuera = Math.max(Math.abs(dx * e.c - dz * e.s) - e.a, Math.abs(dx * e.s + dz * e.c) - e.b);
        if (fuera < 14) alto = mezclar(alto, e.y, (1 - suave(0, 14, fuera)) * suave(9, 13, this.linea.mirar(x, z, 20, this.alturas).d));
      }
      this.#suelos.set(clave, alto);
    }
    return alto;
  }

  /** Altura del suelo tal como se dibuja, en cualquier punto. */
  suelo(x, z) {
    const [a, b] = [x / CUADRO, z / CUADRO];
    const [i, j] = [Math.floor(a), Math.floor(b)];
    const [u, v] = [a - i, b - j];
    // Cada cuadro son dos triángulos, partidos por la misma diagonal que en el dibujo
    const [p, q, r, t] = [this.esquina(i, j), this.esquina(i + 1, j), this.esquina(i, j + 1), this.esquina(i + 1, j + 1)];
    return u + v < 1 ? p + (q - p) * u + (r - p) * v : t + (r - t) * (1 - u) + (q - t) * (1 - v);
  }
}
