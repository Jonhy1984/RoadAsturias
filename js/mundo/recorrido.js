// Por dónde se rueda: ida por la derecha, vuelta a la rotonda del final y regreso por el otro carril.
// Las que son una vuelta redonda acaban en una rotonda por la que ya se pasó, y de ahí se vuelve a la salida por el otro carril.
// Con un ramal, a mitad de vuelta se sube a un puerto, se da la vuelta arriba y se baja a la rotonda de la que salía, para seguir por otra carretera.
// «m» son los metros rodados desde la salida; «s», los metros de la carretera, que a la vuelta van para atrás.

export const CARRIL = 1.9;
export const COGER = 22; // metros antes de la rotonda en los que se empieza a trazar
// Radianes de la entrada a la salida. Más cerca que lo primero no es otra carretera, es la misma, y se da la vuelta;
// más cerca que lo segundo, pegarse a la isleta sería una horquilla, y se ataja con una curva abierta
const [LA_MISMA, AL_LADO] = [0.2, 0.6];
const derecho = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const limitar = (x, a, b) => Math.min(b, Math.max(a, x));

/** Curva suave entre dos sitios con rumbo. Cuanto más se gira, más «tira» hace falta para que salga redonda. */
function enlace(a, b, tira = 0.36) {
  const tiron = Math.hypot(b.x - a.x, b.z - a.z) * tira;
  const p = [a, { x: a.x + Math.sin(a.rumbo) * tiron, z: a.z + Math.cos(a.rumbo) * tiron }, { x: b.x - Math.sin(b.rumbo) * tiron, z: b.z - Math.cos(b.rumbo) * tiron }, b];
  return Array.from({ length: 25 }, (_, i) => {
    const t = i / 24;
    const f = [(1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t ** 3];
    return { x: f.reduce((n, k, j) => n + k * p[j].x, 0), z: f.reduce((n, k, j) => n + k * p[j].z, 0), y: a.y + (b.y - a.y) * t };
  });
}

/** Dónde va el ciclista en el metro «s» de la carretera, por su derecha: hacia delante o, con «vuelve», hacia atrás. */
export function enCarril(via, s, vuelve = false) {
  const [x, y, z] = via.junto(s, vuelve ? -CARRIL : CARRIL);
  const p = via.punto(s);
  return vuelve ? { x, y, z, rumbo: p.rumbo + Math.PI, curvatura: -p.curvatura, pendiente: -p.pendiente } : { ...p, x, y, z };
}

/** Un camino que pasa por esos puntos: los reparte y saca el rumbo, la cuesta y la curva de cada uno. */
class Trazada {
  /** @param rumbo con el que se entra */
  constructor(puntos, rumbo) {
    const metros = [0];
    for (let i = 1; i < puntos.length; i += 1) metros.push(metros[i - 1] + Math.hypot(puntos[i].x - puntos[i - 1].x, puntos[i].z - puntos[i - 1].z));
    this.largo = metros.at(-1);
    // Repartidos cada medio metro, para que ir a velocidad constante no dé tirones
    const n = Math.ceil(this.largo * 2);
    this.paso = this.largo / n;
    let k = 0;
    this.puntos = Array.from({ length: n + 1 }, (_, i) => {
      const m = Math.min(i * this.paso, this.largo);
      while (k < metros.length - 2 && metros[k + 1] < m) k += 1;
      const t = (m - metros[k]) / (metros[k + 1] - metros[k]);
      return Object.fromEntries(['x', 'y', 'z'].map((c) => [c, puntos[k][c] + (puntos[k + 1][c] - puntos[k][c]) * t]));
    });
    this.puntos.forEach((p, i) => {
      const [a, b] = [this.puntos[Math.max(0, i - 1)], this.puntos[Math.min(n, i + 1)]];
      rumbo += derecho(Math.atan2(b.x - a.x, b.z - a.z) - rumbo);
      p.rumbo = rumbo;
      p.pendiente = ((b.y - a.y) / Math.hypot(b.x - a.x, b.z - a.z)) * 100;
    });
    this.puntos.forEach((p, i) => {
      const [i0, i1] = [Math.max(0, i - 4), Math.min(n, i + 4)];
      p.curvatura = (this.puntos[i1].rumbo - this.puntos[i0].rumbo) / ((i1 - i0) * this.paso);
    });
  }

  punto(m) {
    const t = limitar(m / this.paso, 0, this.puntos.length - 1.0001);
    const i = Math.floor(t);
    const [a, b] = [this.puntos[i], this.puntos[i + 1]];
    return Object.fromEntries(Object.keys(a).map((c) => [c, a[c] + (b[c] - a[c]) * (t - i)]));
  }
}

/** Una vuelta por una rotonda, siempre dejando la isleta a la izquierda. */
export class Vuelta extends Trazada {
  constructor(rotonda, entra, sale, s) {
    const { x, z, y, radio } = rotonda;
    const enAro = (a) => ({ x: x + Math.cos(a) * radio, z: z + Math.sin(a) * radio, y, rumbo: Math.atan2(Math.sin(a), -Math.cos(a)) });
    const [llega, deja] = [Math.atan2(entra.z - z, entra.x - x), Math.atan2(sale.z - z, sale.x - x)];
    const entre = (llega - deja + Math.PI * 4) % (Math.PI * 2);
    const alLado = entre > LA_MISMA && entre < AL_LADO;
    const abrir = entre > LA_MISMA ? Math.min(19 / radio, entre * 0.4) : 19 / radio;
    const desde = llega - abrir;
    let hasta = deja + abrir;
    while (hasta > desde - 0.05) hasta -= Math.PI * 2;
    const trozos = Math.ceil(((desde - hasta) * radio) / 1.5);
    const aro = Array.from({ length: trozos + 1 }, (_, i) => enAro(desde + ((hasta - desde) * i) / trozos));
    const gira = Math.abs(derecho(sale.rumbo - entra.rumbo));
    const puntos = alLado ? enlace(entra, sale, (2 / 3) * Math.tan(gira / 4) / Math.sin(gira / 2)) : [...enlace(entra, aro[0]), ...aro.slice(1, -1), ...enlace(aro.at(-1), sale)];
    super(puntos, entra.rumbo);
    Object.assign(this, { s, rotonda });
  }
}

const ABRE = 2.8; // metros del centro de la calzada a los que se abre para girar en redondo. La calzada tiene 3,6 por lado
const TOMA = 3.5; // y los que avanza mientras se abre

/** Dar la vuelta en mitad de la carretera, sin salirse de ella: se abre un poco a la derecha y gira hasta el otro carril, a la altura del metro «s». */
export class MediaVuelta extends Trazada {
  constructor(via, s, vuelve) {
    const sentido = vuelve ? -1 : 1;
    const curva = (n, donde) => Array.from({ length: n + 1 }, (_, i) => donde(i / n));
    const ir = curva(8, (t) => [TOMA * t, CARRIL + (ABRE - CARRIL) * t * t * (3 - 2 * t)]);
    const giro = curva(24, (t) => [TOMA + ABRE * Math.sin(Math.PI * t), ABRE * Math.cos(Math.PI * t)]);
    const planos = [...ir, ...giro.slice(1, -1), ...ir.map(([d, lado]) => [d, -lado]).reverse()]; // [metros por delante, metros a su derecha]
    super(planos.map(([d, lado]) => { const [x, y, z] = via.junto(s + d * sentido, lado * sentido); return { x, y, z }; }), enCarril(via, s, vuelve).rumbo);
    Object.assign(this, { s, vuelve });
  }

  /** También en qué metro de la carretera se está y hacia dónde se mira ya. */
  punto(m) { return { ...super.punto(m), s: this.s, vuelve: m < this.largo / 2 ? this.vuelve : !this.vuelve }; }
}

const ARCEN = 2.5; // metros del centro del carril a la señal

/** Si algo clavado en «sitio» estorba en una vuelta a la rotonda, dónde ponerlo: a su derecha, en el arcén. Si no, null. */
export function apartar(sitio, puntos) {
  const lejos = (p, q) => Math.hypot(p.x - q.x, p.z - q.z);
  let nuevo = null;
  // Al apartarlo de una curva cerrada puede quedar cerca de otro punto: se repite hasta que quede libre
  for (let i = 0; i < 12; i += 1) {
    const donde = nuevo ?? sitio;
    const cerca = puntos.reduce((a, b) => (lejos(b, donde) < lejos(a, donde) ? b : a));
    if (lejos(cerca, donde) >= (nuevo ? ARCEN - 0.1 : 2.1)) break;
    const fuera = ARCEN + i * 0.3;
    nuevo = { x: cerca.x - Math.cos(cerca.rumbo) * fuera, z: cerca.z + Math.sin(cerca.rumbo) * fuera };
  }
  return nuevo;
}

export class Recorrido {
  #tramos = [];

  constructor(via) {
    this.via = via;
    const { rotondas = [] } = via.ficha;
    if (via.ficha.vuelta) {
      this.#redonda(rotondas);
      return;
    }
    const final = rotondas.find((r) => r.s[1] >= via.largo - 1);
    const tope = final ? final.s[1] - COGER : via.largo - 12;
    // Con «bucle», al volver se da la vuelta en la primera rotonda y se sale otra vez por donde se empezó, sin cortes
    const primera = via.ficha.bucle ? rotondas[0] : null;
    const desde = primera ? primera.s[0] + COGER : 0;
    this.#poner({ tipo: 'ida', desde, largo: tope - desde });
    this.mitad = this.largo;
    if (!final) return;
    const giro = new Vuelta(final, this.#ida(tope), this.#regreso(tope), tope);
    this.mitad = this.largo + giro.largo / 2;
    this.#poner({ tipo: 'giro', giro, largo: giro.largo });
    this.#volver(tope, rotondas.filter((r) => r !== final && r !== primera), primera ? desde : 12);
    if (!primera) return;
    const cierre = new Vuelta(primera, this.#regreso(desde), this.#ida(desde), desde);
    this.#poner({ tipo: 'giro', giro: cierre, largo: cierre.largo });
  }

  /** De vuelta por el otro carril del metro «s» al metro «hasta», pasando por esas rotondas. */
  #volver(s, rotondas, hasta = 12) {
    let desde = s;
    for (const r of [...rotondas].sort((a, b) => b.s[0] - a.s[0])) {
      const [a, b] = [r.s[0] - COGER, r.s[1] + COGER];
      this.#poner({ tipo: 'regreso', desde, largo: desde - b });
      const paso = new Vuelta(r, this.#regreso(b), this.#regreso(a), (a + b) / 2);
      this.#poner({ tipo: 'giro', giro: paso, largo: paso.largo, vuelve: true });
      desde = a;
    }
    this.#poner({ tipo: 'regreso', desde, largo: desde - hasta });
  }

  #redonda(rotondas) {
    let s = 0;
    const { ramal } = this.via.ficha;
    for (const [i, r] of rotondas.entries()) {
      if (i === ramal?.arriba) {
        s = this.#subirYBajar(s, r, rotondas[ramal.desde], (ramal.salto + 1) * this.via.paso + COGER, rotondas.slice(ramal.desde + 1, i));
        continue;
      }
      const [a, b] = [r.s[0] - COGER, r.s[1] + COGER];
      this.#poner({ tipo: 'ida', desde: s, largo: a - s });
      const paso = new Vuelta(r, this.#ida(a), this.#ida(b), (a + b) / 2);
      this.#poner({ tipo: 'giro', giro: paso, largo: paso.largo });
      s = b;
    }
    const { cierra = 0 } = this.via.ficha;
    const [llega, sale] = [this.via.largo - COGER, rotondas[cierra].s[0] - COGER];
    this.#poner({ tipo: 'ida', desde: s, largo: llega - s });
    const cierre = new Vuelta(rotondas[cierra], this.#ida(llega), this.#regreso(sale), sale);
    this.mitad = this.largo;
    this.#poner({ tipo: 'giro', giro: cierre, largo: cierre.largo });
    this.#volver(sale, rotondas.slice(0, cierra));
  }

  /** Del metro «s» a la rotonda de arriba, media vuelta y abajo otra vez por las de en medio, para coger en la otra rotonda la carretera que sigue en «sigue». */
  #subirYBajar(s, arriba, abajo, sigue, enMedio) {
    const [tope, pie] = [arriba.s[1] - COGER, abajo.s[1] + COGER];
    this.#poner({ tipo: 'ida', desde: s, largo: tope - s });
    const alto = new Vuelta(arriba, this.#ida(tope), this.#regreso(tope), tope);
    this.#poner({ tipo: 'giro', giro: alto, largo: alto.largo, vuelve: true });
    this.#volver(tope, enMedio, pie);
    const cruce = new Vuelta(abajo, this.#regreso(pie), this.#ida(sigue), pie);
    this.#poner({ tipo: 'giro', giro: cruce, largo: cruce.largo, vuelve: true });
    return sigue;
  }

  /** Metros rodados al pasar, a la ida, por el metro «s» de la carretera. */
  alPasar(s) {
    const t = this.#tramos.findLast((o) => o.tipo === 'ida' && o.desde <= s);
    return t.inicio + Math.min(s - t.desde, t.largo);
  }

  /** Las vueltas a las rotondas, punto a punto, para asfaltar por donde se pasa. */
  get giros() { return this.#tramos.filter((t) => t.giro).map((t) => t.giro.puntos); }

  get largo() { return this.#tramos.reduce((n, t) => Math.max(n, t.inicio + t.largo), 0); }

  #poner(tramo) { this.#tramos.push({ ...tramo, inicio: this.largo }); }

  /** Las rotondas según se pasan: { rotonda, inicio, largo }. A la ida puede no haber vuelta: es la propia carretera la que las rodea. */
  get cruces() {
    return this.#tramos.flatMap(({ tipo, giro, desde, inicio, largo }) => {
      if (giro) return [{ rotonda: giro.rotonda, inicio, largo }];
      if (tipo !== 'ida') return [];
      return this.via.rotondas.map((rotonda) => ({ rotonda, a: rotonda.s[0] - COGER, b: rotonda.s[1] + COGER }))
        .filter(({ a, b }) => a >= desde && b <= desde + largo).sort((p, q) => p.a - q.a)
        .map(({ rotonda, a, b }) => ({ rotonda, inicio: inicio + a - desde, largo: b - a }));
    });
  }

  #ida(s) { return enCarril(this.via, s); }

  #regreso(s) { return enCarril(this.via, s, true); }

  /** Dónde va el ciclista: sitio, rumbo, curva, pendiente, metro de la carretera y si ya vuelve. */
  punto(m) {
    const t = this.#tramos.findLast((o) => m >= o.inicio) ?? this.#tramos[0];
    const dentro = limitar(m - t.inicio, 0, t.largo);
    if (t.tipo === 'ida') return { ...this.#ida(t.desde + dentro), s: t.desde + dentro, vuelve: false };
    if (t.tipo === 'regreso') return { ...this.#regreso(t.desde - dentro), s: t.desde - dentro, vuelve: true };
    return { ...t.giro.punto(dentro), s: t.giro.s, vuelve: t.vuelve ?? m > this.mitad };
  }

  /** Punto a «lado» metros a la derecha del ciclista y «alto» sobre el asfalto. */
  junto(m, lado, alto = 0) {
    const p = this.punto(limitar(m, 0, this.largo));
    return [p.x - Math.cos(p.rumbo) * lado, p.y + alto, p.z + Math.sin(p.rumbo) * lado];
  }
}
