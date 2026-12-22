// Los del prau: las vacas y el paisano que echa sidra. Son juguetes de madera barnizada, como el ciclista.
// Ejes de cada uno: +z hacia delante, +y arriba y +x a su izquierda.
import * as T from '../terceros/three.module.min.js';
import { en, entre } from '../dibujo/piezas.js';
import { esfera, limitar, mezclar, pintar, redondeo, suave, superficie, torneado, veta } from '../dibujo/torno.js';

const V = (x, y, z) => new T.Vector3(x, y, z);
const ARRIBA = V(0, 1, 0);
const tono = (c) => new T.Color(c);

// ---------- Herramientas ----------

/**
 * Junta formas [geometría, color, matriz] en una sola, guardando por dónde va la veta.
 * El color puede ser una función del punto ya colocado.
 */
function ensamblar(partes) {
  const [puntos, normales, vetas, colores, caras] = [[], [], [], [], []];
  const p = V(0, 0, 0);
  for (const [forma, color, matriz] of partes) {
    if (matriz) forma.applyMatrix4(matriz);
    const antes = puntos.length / 3;
    const { position, normal, uv } = forma.attributes;
    for (let i = 0; i < position.count; i += 1) {
      p.fromBufferAttribute(position, i);
      const c = typeof color === 'function' ? color(p) : color;
      puntos.push(p.x, p.y, p.z);
      normales.push(normal.getX(i), normal.getY(i), normal.getZ(i));
      vetas.push(uv.getX(i), uv.getY(i));
      colores.push(c.r, c.g, c.b);
    }
    for (const i of forma.index.array) caras.push(antes + i);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(puntos, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(normales, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(vetas, 2));
  g.setAttribute('color', new T.Float32BufferAttribute(colores, 3));
  g.setIndex(caras);
  return g;
}

/** Forma tumbada a lo largo de z. perfil(v) da { ancho, sube, baja, centro } en cada corte. */
const tumbado = (desde, hasta, perfil, vueltas = 36, anillos = 34) => superficie((u, v) => {
  const a = u * Math.PI * 2;
  const s = -Math.sin(a);
  const { ancho, sube, baja = sube, centro = 0 } = perfil(v);
  return [Math.cos(a) * ancho, mezclar(desde, hasta, v), -(centro + s * (s > 0 ? sube : baja))];
}, vueltas, anillos).rotateX(Math.PI / 2);

/** Un tubo que sigue unos puntos y cambia de grueso. grueso(t) va del principio, 0, al final, 1. */
function curvo(puntos, grueso, tramos = 16, vueltas = 12) {
  const linea = new T.CatmullRomCurve3(puntos.map((p) => V(...p)));
  const forma = new T.TubeGeometry(linea, tramos, 1, vueltas);
  const { position } = forma.attributes;
  const p = V(0, 0, 0);
  for (let i = 0; i <= tramos; i += 1) {
    const centro = linea.getPointAt(i / tramos);
    for (let j = 0; j <= vueltas; j += 1) {
      const n = i * (vueltas + 1) + j;
      p.fromBufferAttribute(position, n).sub(centro).multiplyScalar(grueso(i / tramos)).add(centro);
      position.setXYZ(n, p.x, p.y, p.z);
    }
  }
  return forma;
}

const bola = (radio, color, matriz, detalle = 20) => [esfera(radio, radio, radio, detalle, Math.ceil(detalle * 0.7)), color, matriz];
const palo = (a, b, grueso, fino, color, puntas = [0.12, 0.12]) => {
  const largo = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  return [torneado(-largo / 2, largo / 2, (v) => redondeo(v, ...puntas) * mezclar(grueso, fino, v), { vueltas: 20, anillos: 14 }), color, entre(a, b)];
};

const madera = () => new T.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.34,
  map: pintar(256, 256, (u, v) => tono('#fff').multiplyScalar(1 - 0.2 * veta(u, v, 4))),
});

// ---------- Las vacas ----------

const PELO = { claro: tono('#c9793c'), medio: tono('#a9592a'), oscuro: tono('#6f3518') };
const MORRO = tono('#f3dcc0');
const NEGRO = tono('#22201f');
const CUERNO = tono('#f1e2c2');
const BLANCO = tono('#fffdf6');
const UBRE = tono('#eba79b');
const mezcla = tono('#000');

/** Casina de libro: castaña, más oscura por el pescuezo y más clara por la barriga. */
function pelaje(p) {
  mezcla.copy(PELO.medio).lerp(PELO.claro, suave(0.95, 0.55, p.y));
  return mezcla.lerp(PELO.oscuro, 0.75 * suave(0.3, 0.85, p.z) * suave(0.7, 1.1, p.y));
}

function formaCuerpo() {
  const partes = [
    [tumbado(-0.9, 0.82, (v) => {
      const punta = redondeo(v, 0.2, 0.26);
      const panza = Math.exp(-(((v - 0.48) / 0.3) ** 2));
      return { ancho: punta * (0.38 + 0.09 * panza), sube: punta * (0.36 + 0.03 * Math.cos(v * 9)), baja: punta * (0.36 + 0.1 * panza), centro: 1.06 + 0.04 * v };
    }, 44, 40), pelaje],
    // El pescuezo, que sube hacia la cabeza, con su papada
    [tumbado(-0.32, 0.34, (v) => ({ ancho: redondeo(v, 0.3, 0.2) * mezclar(0.28, 0.2, v), sube: 0.25 * redondeo(v, 0.3, 0.2), baja: redondeo(v, 0.3, 0.2) * mezclar(0.42, 0.24, v) })),
      pelaje, en(0, 1.3, 0.78, { gx: -0.62 })],
    [esfera(0.2, 0.15, 0.2), UBRE, en(0, 0.68, -0.32)],
  ];
  for (const x of [-1, 1]) {
    for (const z of [-0.4, -0.24]) partes.push(palo([0.085 * x, 0.6, z], [0.095 * x, 0.47, z], 0.03, 0.024, UBRE, [0.1, 0.4]));
    for (const [z, atras] of [[0.5, 0], [-0.58, 1]]) {
      partes.push(
        // Jamón o paletilla, rodilla de bola, caña y pezuña partida
        [esfera(0.15, 0.3 + 0.04 * atras, 0.2 + 0.05 * atras), pelaje, en(0.27 * x, 0.9, z)],
        palo([0.28 * x, 0.85, z], [0.27 * x, 0.42, z - 0.03 * atras], 0.135, 0.085, pelaje),
        bola(0.092, PELO.medio, en(0.27 * x, 0.42, z - 0.03 * atras)),
        palo([0.27 * x, 0.42, z - 0.03 * atras], [0.27 * x, 0.08, z], 0.075, 0.085, PELO.claro),
      );
      for (const d of [-1, 1]) partes.push([torneado(0, 0.13, (v) => redondeo(v, 0.08, 0.3) * mezclar(0.075, 0.055, v), { vueltas: 16, anillos: 10 }), NEGRO, en(0.27 * x + 0.038 * d, 0, z + 0.03)]);
    }
  }
  return ensamblar(partes);
}

/** La cabeza cuelga de la nuca, que es por donde gira. */
function formaCabeza() {
  const pelo = (p) => mezcla.copy(PELO.medio).lerp(PELO.oscuro, 0.55 * suave(0.05, -0.15, p.z)).lerp(MORRO, suave(0.345, 0.375, p.z));
  const partes = [
    [tumbado(-0.2, 0.62, (v) => {
      const punta = redondeo(v, 0.3, 0.2);
      const morro = Math.exp(-(((v - 0.86) / 0.13) ** 2));
      return { ancho: punta * (mezclar(0.255, 0.165, suave(0.25, 0.7, v)) + 0.055 * morro), sube: punta * mezclar(0.23, 0.13, suave(0.2, 0.8, v)), baja: punta * (mezclar(0.21, 0.15, v) + 0.03 * morro), centro: mezclar(0.02, -0.1, v) };
    }, 44, 44), pelo],
    // Tupé entre los cuernos
    ...[[-0.06, 0.2, 0.08, 0.09], [0.06, 0.21, 0.08, 0.09], [0, 0.18, 0.16, 0.085]].map(([x, y, z, r]) => bola(r, PELO.oscuro, en(x, y, z))),
    [curvo([[-0.09, -0.155, 0.6], [-0.05, -0.185, 0.605], [0.05, -0.185, 0.605], [0.09, -0.155, 0.6]], () => 0.009, 12, 8), NEGRO],
    // Collar y cencerro
    [new T.TorusGeometry(0.235, 0.028, 10, 32), tono('#d6322f'), en(0, -0.03, -0.1, { gx: 0.35, sy: 1.12 })],
    [torneado(-0.1, 0.06, (v) => redondeo(v, 0.05, 0.4) * mezclar(0.085, 0.05, v)), tono('#f0b62f'), en(0, -0.36, 0.02)],
    bola(0.026, NEGRO, en(0, -0.46, 0.02)),
  ];
  for (const x of [-1, 1]) {
    partes.push(
      [curvo([[0.14 * x, 0.15, 0], [0.32 * x, 0.2, 0.02], [0.43 * x, 0.31, 0.08], [0.41 * x, 0.46, 0.13]], (t) => 0.052 * Math.sqrt(1 - t ** 1.6 * 0.995)),
        (p) => mezcla.copy(CUERNO).lerp(NEGRO, suave(0.38, 0.42, p.y))],
      [esfera(0.15, 0.07, 0.035), PELO.oscuro, en(0.33 * x, 0.05, -0.04, { gz: -0.28 * x, gy: 0.25 * x })],
      [esfera(0.105, 0.042, 0.02), UBRE, en(0.335 * x, 0.045, -0.013, { gz: -0.28 * x, gy: 0.25 * x })],
      // Ojos grandes, con el párpado a media asta
      [esfera(0.062, 0.072, 0.045), BLANCO, en(0.168 * x, 0.07, 0.215, { gy: 0.75 * x })],
      [esfera(0.037, 0.046, 0.02), NEGRO, en(0.19 * x, 0.066, 0.249, { gy: 0.75 * x })],
      bola(0.011, BLANCO, en(0.186 * x, 0.09, 0.27), 10),
      [esfera(0.07, 0.03, 0.052), PELO.oscuro, en(0.166 * x, 0.137, 0.208, { gy: 0.75 * x, gz: -0.3 * x })],
      [esfera(0.026, 0.019, 0.014), NEGRO, en(0.075 * x, -0.045, 0.6, { gz: 0.5 * x })],
    );
  }
  return ensamblar(partes);
}

const formaRabo = () => ensamblar([
  [curvo([[0, 0, 0], [0, 0.03, -0.09], [0, -0.2, -0.16], [0, -0.55, -0.13]], (t) => mezclar(0.04, 0.02, t)), PELO.medio],
  [torneado(-0.13, 0.1, (v) => redondeo(v, 0.7, 0.3) * 0.06), PELO.oscuro, en(0, -0.62, -0.125)],
]);

/** @param sitios [x, z, hacia dónde mira, si lleva casco] */
function crearVacas(sitios, barniz, casco) {
  const [cuerpo, cabeza, rabo] = [formaCuerpo(), formaCabeza(), formaRabo()];
  return sitios.map(([x, z, giro, conCasco], i) => {
    const grupo = new T.Group();
    grupo.position.set(x, 0, z);
    grupo.rotation.y = giro;
    const testa = new T.Mesh(cabeza, barniz);
    testa.position.set(0, 1.62, 1.0);
    testa.rotation.order = 'YXZ';
    const cola = new T.Mesh(rabo, barniz);
    cola.position.set(0, 1.27, -0.84);
    if (conCasco && casco) {
      const suyo = casco();
      suyo.scale.setScalar(2.35);
      suyo.position.set(0, 0.1, 0.05);
      suyo.rotation.x = -0.12;
      testa.add(suyo);
    }
    grupo.add(new T.Mesh(cuerpo, barniz), testa, cola);
    return { grupo, testa, cola, desfase: i * 2.3 };
  });
}

// ---------- El paisano ----------

const PIEL = tono('#e2b27c');
const CAMISA = tono('#f6f3ec');
const MANDIL = tono('#1f7a45');
const PANTALON = tono('#34435e');
const FAJA = tono('#c9302c');
const MONTERA = tono('#25262c');
const CANAS = tono('#e9e4da');
const VIDRIO = tono('#1d6b3a');
const TABLA = tono('#b98247');
const HIERRO = tono('#4a4d55');

const HOMBRO = { diestro: V(-0.235, 1.3, 0), zurdo: V(0.235, 1.3, 0) };
const [BRAZO, ANTEBRAZO] = [0.31, 0.33];

const perfilBotella = (v) => {
  const cuello = suave(0.55, 0.75, v);
  return redondeo(v, 0.04, 0.02) * mezclar(0.05, 0.019, cuello) + (v > 0.94 ? 0.005 : 0);
};
const LARGO_BOTELLA = 0.36;
const botella = () => torneado(0, LARGO_BOTELLA, perfilBotella, { vueltas: 18, anillos: 26 });

function formaPaisano() {
  const mandil = superficie((u, v) => {
    // Media vuelta por delante, de la rodilla al pecho
    const a = Math.PI * mezclar(0.12, 0.88, u);
    const ancho = mezclar(0.262, 0.225, v);
    return [Math.cos(a) * ancho, mezclar(0.5, 1.2, v), 0.01 + Math.sin(a) * mezclar(0.24, 0.2, v)];
  }, 28, 16);
  const partes = [
    [torneado(0.74, 1.42, (v) => {
      const r = redondeo(v, 0.2, 0.3);
      return [r * mezclar(0.235, 0.225, v), r * mezclar(0.205, 0.17, v)];
    }, { vueltas: 40, anillos: 30 }), CAMISA],
    [torneado(0.83, 0.96, (v) => 0.243 * redondeo(v, 0.3, 0.3) ** 0.3, { vueltas: 36, anillos: 12 }), FAJA, en(0, 0, 0, { sz: 0.92 })],
    [esfera(0.215, 0.15, 0.19), PANTALON, en(0, 0.78, 0)],
    [mandil, MANDIL],
    palo([0, 1.36, 0], [0, 1.5, 0.01], 0.075, 0.07, PIEL, [0.05, 0.05]),
    // Pipa de sidra y caja de botellas, para no quedarse seco
    [torneado(0, 0.86, (v) => redondeo(v, 0.02, 0.02) * (0.27 + 0.07 * Math.sin(v * Math.PI)), { vueltas: 32, anillos: 24 }), TABLA, en(0.95, 0, -0.35)],
    ...[[0.1, 0.302], [0.3, 0.335], [0.56, 0.335], [0.76, 0.302]].map(([y, r]) => [torneado(y - 0.025, y + 0.025, () => r, { vueltas: 32, anillos: 2 }), HIERRO, en(0.95, 0, -0.35)]),
    palo([0.95, 0.24, -0.02], [0.95, 0.24, 0.1], 0.026, 0.02, HIERRO),
  ];
  for (const [x, y, z, w, h, d] of [[0, 0.03, 0, 0.62, 0.04, 0.42], [0, 0.12, 0.2, 0.62, 0.14, 0.025], [0, 0.12, -0.2, 0.62, 0.14, 0.025], [0.3, 0.12, 0, 0.025, 0.14, 0.42], [-0.3, 0.12, 0, 0.025, 0.14, 0.42]]) {
    partes.push([new T.BoxGeometry(w, h, d), TABLA, en(-0.85 + x, y, -0.2 + z)]);
  }
  for (let i = 0; i < 6; i += 1) partes.push([botella(), VIDRIO, en(-1.04 + (i % 3) * 0.19, 0.05, -0.29 + Math.floor(i / 3) * 0.18)]);
  for (const x of [-1, 1]) {
    partes.push(
      palo([0.105 * x, 0.8, 0], [0.12 * x, 0.42, 0.01], 0.118, 0.095, PANTALON), palo([0.12 * x, 0.46, 0.01], [0.125 * x, 0.07, -0.01], 0.097, 0.085, PANTALON, [0.2, 0.05]),
      [esfera(0.078, 0.06, 0.145), NEGRO, en(0.13 * x, 0.055, 0.055)],
      bola(0.088, CAMISA, en(0.225 * x, 1.3, 0)),
    );
  }
  return ensamblar(partes);
}

function formaTesta() {
  const mejillas = (p) => mezcla.copy(PIEL).lerp(tono('#d8694a'), 0.55 * suave(0.075, 0.025, Math.hypot(Math.abs(p.x) - 0.1, p.y - 0.13, p.z - 0.15)));
  const partes = [
    [esfera(0.175, 0.19, 0.17, 40, 30), mejillas, en(0, 0.17, 0)],
    bola(0.042, tono('#d98a5e'), en(0, 0.155, 0.185)),
    // Montera picona: vuelta baja, copa y el pico a un lado
    [torneado(0, 0.085, (v) => 0.186 * redondeo(v, 0.12, 0.12) ** 0.25, { vueltas: 32, anillos: 12 }), MONTERA, en(0, 0.245, -0.012, { gx: -0.1 })],
    [torneado(0, 0.22, (v) => mezclar(0.165, 0.012, v ** 0.9), { vueltas: 24, anillos: 16 }), MONTERA, en(0.02, 0.3, -0.02, { gx: -0.16, gz: -0.3 })],
    bola(0.018, FAJA, en(0.17, 0.29, 0.08)),
    // Sonrisa
    [curvo([[-0.05, 0.075, 0.152], [0, 0.055, 0.166], [0.05, 0.075, 0.152]], () => 0.009, 10, 8), tono('#9c3b34')],
  ];
  for (const x of [-1, 1]) {
    partes.push(
      // Bigotón, patilla, ceja, ojo y oreja
      [curvo([[0.004 * x, 0.118, 0.182], [0.06 * x, 0.108, 0.18], [0.115 * x, 0.128, 0.142]], (t) => 0.03 * Math.sqrt(1 - 0.97 * t * t), 12, 10), CANAS],
      [esfera(0.022, 0.06, 0.04), CANAS, en(0.163 * x, 0.19, 0.03)],
      [curvo([[0.035 * x, 0.232, 0.168], [0.07 * x, 0.244, 0.158], [0.108 * x, 0.226, 0.138]], (t) => 0.014 * Math.sqrt(1 - 0.9 * t), 8, 8), CANAS],
      [esfera(0.019, 0.026, 0.012), NEGRO, en(0.064 * x, 0.192, 0.157, { gy: 0.35 * x })],
      bola(0.006, BLANCO, en(0.061 * x, 0.202, 0.17), 8),
      [esfera(0.02, 0.042, 0.03), PIEL, en(0.178 * x, 0.16, -0.005)],
    );
  }
  return ensamblar(partes);
}

const CICLO = 15; // segundos entre culete y culete
const DE_PIE = ARRIBA.clone();
const ECHANDO = V(0.9, -0.42, 0.12).normalize();

class Paisano {
  grupo = new T.Group();
  #segundos = 0;
  #gotas = [];

  constructor(barniz) {
    const malla = (forma, material = barniz, padre = this.grupo) => {
      const m = new T.Mesh(forma, material);
      padre.add(m);
      return m;
    };
    malla(formaPaisano());
    this.testa = malla(formaTesta());
    this.testa.position.set(0, 1.47, 0.01);
    this.testa.rotation.order = 'YXZ';
    // La camisa va remangada: manga en el brazo y piel desde el codo
    const brazo = ensamblar([palo([0, 0, 0], [0, BRAZO, 0], 0.078, 0.066, CAMISA, [0.2, 0.05]), bola(0.066, PIEL, en(0, BRAZO, 0))]);
    const antebrazo = ensamblar([palo([0, 0, 0], [0, ANTEBRAZO, 0], 0.058, 0.045, PIEL), bola(0.058, PIEL, en(0, ANTEBRAZO, 0))]);
    this.brazos = Object.fromEntries(['diestro', 'zurdo'].map((n) => [n, [malla(brazo), malla(antebrazo)]]));
    const vidrio = new T.MeshStandardMaterial({ color: VIDRIO, roughness: 0.12 });
    this.botella = new T.Group();
    malla(botella().translate(0, -0.12, 0), vidrio, this.botella);
    this.vaso = new T.Group();
    const cristal = new T.MeshStandardMaterial({ color: '#dff3f6', roughness: 0.08, transparent: true, opacity: 0.45, side: T.DoubleSide, depthWrite: false });
    malla(new T.CylinderGeometry(0.066, 0.05, 0.17, 20, 1, true).translate(0, 0.03, 0), cristal, this.vaso);
    this.sidra = new T.MeshBasicMaterial({ color: '#f2c832' });
    this.culete = malla(new T.CylinderGeometry(0.056, 0.049, 1, 18).translate(0, 0.5, 0), this.sidra, this.vaso);
    this.culete.position.y = -0.05;
    this.chorro = malla(new T.CylinderGeometry(0.009, 0.013, 1, 8, 1, true).translate(0, -0.5, 0), this.sidra);
    this.salpica = new T.InstancedMesh(new T.SphereGeometry(0.011, 8, 6), this.sidra, 18);
    this.salpica.frustumCulled = false;
    this.grupo.add(this.botella, this.vaso, this.salpica);
    for (let i = 0; i < 18; i += 1) this.#gotas.push({ a: i * 2.4, fuerza: 0.35 + ((i * 7) % 5) * 0.12, t: i / 18 });
    this.mover(0, 0);
  }

  /** Lleva una mano a su sitio doblando el codo hacia fuera y hacia atrás. */
  #brazo(nombre, mano) {
    const hombro = HOMBRO[nombre];
    const eje = mano.clone().sub(hombro);
    const lejos = Math.min(eje.length(), BRAZO + ANTEBRAZO - 0.004);
    eje.normalize();
    mano.copy(hombro).addScaledVector(eje, lejos);
    const a = (BRAZO ** 2 - ANTEBRAZO ** 2 + lejos ** 2) / (2 * lejos);
    const codo = V(Math.sign(hombro.x) * 0.8, -0.35, -0.5);
    codo.addScaledVector(eje, -codo.dot(eje)).normalize().multiplyScalar(Math.sqrt(Math.max(0, BRAZO ** 2 - a ** 2)));
    codo.add(hombro).addScaledVector(eje, a);
    const [arriba, abajo] = this.brazos[nombre];
    arriba.position.copy(hombro);
    arriba.quaternion.setFromUnitVectors(ARRIBA, codo.clone().sub(hombro).normalize());
    abajo.position.copy(codo);
    abajo.quaternion.setFromUnitVectors(ARRIBA, mano.clone().sub(codo).normalize());
  }

  /** @param haciaCiclista cuánto tiene que girar la cabeza para mirarlo */
  mover(dt, haciaCiclista) {
    this.#segundos = (this.#segundos + dt) % CICLO;
    const s = this.#segundos;
    // Sube la botella, echa, la baja, levanta el vaso a la salud del que pasa y se lo bebe
    const sube = suave(0, 1.4, s) * (1 - suave(8.2, 9.5, s));
    const abre = suave(1.4, 1.65, s) * (1 - suave(7.7, 7.9, s));
    const brinda = suave(8.8, 9.9, s) * (1 - suave(13.6, 14.8, s));
    const bebe = suave(11.2, 11.9, s) * (1 - suave(13, 13.6, s));

    const mano = V(-0.36, 0.86, 0.1).lerp(V(-0.42, 1.45, 0.3), Math.sin(Math.PI * sube) * 0.5).lerp(V(-0.05, 1.86, 0.27), sube);
    this.#brazo('diestro', mano);
    this.botella.position.copy(mano);
    this.botella.quaternion.setFromUnitVectors(ARRIBA, DE_PIE.clone().lerp(ECHANDO, suave(0.45, 1, sube)).normalize());

    const otra = V(0.25, 0.82, 0.31).lerp(V(0.26, 1.32, 0.44), brinda).lerp(V(0.08, 1.5, 0.29), bebe);
    this.#brazo('zurdo', otra);
    this.vaso.position.copy(otra).add(V(-0.045, 0.02, 0.045));
    this.vaso.rotation.set(-1.15 * bebe, 0, 0.5 * (1 - brinda));

    const lleno = suave(1.7, 7.8, s) * (1 - suave(11.9, 13.2, s));
    this.culete.visible = lleno > 0.02;
    this.culete.scale.y = Math.max(0.001, 0.075 * lleno);

    // El chorro cae a plomo de la boca de la botella al canto del vaso
    this.chorro.visible = this.salpica.visible = abre > 0.01;
    if (abre > 0.01) {
      const boca = V(0, LARGO_BOTELLA - 0.12, 0).applyQuaternion(this.botella.quaternion).add(this.botella.position);
      const fondo = this.vaso.position.clone().add(V(0.01, 0.06, 0));
      const caida = fondo.clone().sub(boca);
      this.chorro.position.copy(boca);
      this.chorro.quaternion.setFromUnitVectors(V(0, -1, 0), caida.clone().normalize());
      const vaiven = 1 + 0.25 * Math.sin(s * 31);
      this.chorro.scale.set(vaiven, caida.length() * limitar((s - 1.4) / 0.35, 0, 1), vaiven);
      const punto = new T.Matrix4();
      this.#gotas.forEach((g, i) => {
        g.t = (g.t + dt * 2.2) % 1;
        const vuela = g.t * 0.45;
        const abierto = s > 1.75 ? 1 : 0;
        punto.makeScale(abierto, abierto, abierto).setPosition(
          fondo.x + Math.cos(g.a) * g.fuerza * vuela, fondo.y + g.fuerza * 2 * vuela - 4.9 * vuela * vuela, fondo.z + Math.sin(g.a) * g.fuerza * vuela,
        );
        this.salpica.setMatrixAt(i, punto);
      });
      this.salpica.instanceMatrix.needsUpdate = true;
    }

    // Echando mira al frente, como mandan los cánones; el resto del tiempo, al ciclista
    const giro = limitar(haciaCiclista, -1.1, 1.1) * (1 - sube) * (1 - bebe);
    this.testa.rotation.y += (giro - this.testa.rotation.y) * Math.min(1, dt * 3);
    this.testa.rotation.x = -0.42 * bebe;
  }
}

// ---------- Todos juntos ----------

/** Manchas de sombra en la hierba, para que no parezca que flotan. */
function crearSombras(sitios) {
  const forma = ensamblar(sitios.map(([x, z, giro, ancho, largo]) => [new T.CircleGeometry(1, 28).rotateX(-Math.PI / 2), NEGRO, en(x, 0.012, z, { gy: giro, sx: ancho, sz: largo })]));
  return new T.Mesh(forma, new T.MeshBasicMaterial({ color: '#17324d', transparent: true, opacity: 0.26, depthWrite: false }));
}

const derecho = (a) => Math.atan2(Math.sin(a), Math.cos(a));

/**
 * @param vacas [x, z, hacia dónde mira, si lleva casco]
 * @param paisano [x, z, hacia dónde mira]
 * @param casco función que da un casco nuevo, del tamaño de una persona
 */
export function crearPaisanaje(vacas, paisano, casco) {
  const barniz = madera();
  const grupo = new T.Group();
  const rebano = crearVacas(vacas, barniz, casco);
  const escanciador = new Paisano(barniz);
  const [x, z, giro] = paisano;
  escanciador.grupo.position.set(x, 0, z);
  escanciador.grupo.rotation.y = giro;
  escanciador.grupo.scale.setScalar(1.12);
  const alLado = (dx, dz) => [x + dx * Math.cos(giro) + dz * Math.sin(giro), z - dx * Math.sin(giro) + dz * Math.cos(giro)];
  grupo.add(
    ...rebano.map((v) => v.grupo), escanciador.grupo,
    crearSombras([...vacas.map(([a, b, g]) => [a, b, g, 0.55, 1.15]), [x, z, giro, 0.4, 0.34], [...alLado(1.06, -0.39), giro, 0.42, 0.42], [...alLado(-0.95, -0.22), giro, 0.42, 0.32]]),
  );

  let segundos = 0;
  function mover(dt, ciclista) {
    segundos += dt;
    const hacia = (g) => derecho(Math.atan2(ciclista.x - g.position.x, ciclista.z - g.position.z) - g.rotation.y);
    for (const { grupo: vaca, testa, cola, desfase } of rebano) {
      // Siguen la carrera con la cabeza, rumiando, y espantan las moscas
      const meta = limitar(hacia(vaca), -1.15, 1.15);
      testa.rotation.y += (meta - testa.rotation.y) * Math.min(1, dt * 3);
      testa.rotation.x = 0.1 + 0.05 * Math.sin(segundos * 1.3 + desfase);
      testa.rotation.z = 0.035 * Math.sin(segundos * 4 + desfase);
      cola.rotation.z = 0.35 * Math.sin(segundos * 2.1 + desfase) * (0.4 + 0.6 * Math.max(0, Math.sin(segundos * 0.5 + desfase)));
    }
    escanciador.mover(dt, hacia(escanciador.grupo));
  }

  /** Pone a todos a reflejar lo que hay alrededor. */
  function barnizar(reflejos) {
    grupo.traverse(({ material }) => {
      if (material?.isMeshStandardMaterial) Object.assign(material, { envMap: reflejos, envMapIntensity: 0.42 });
    });
  }
  return { grupo, mover, barnizar };
}
