// El muñeco parado: deja la bici tirada, se pone en el borde de la carretera y hace de las suyas. Al volver a pedalear, monta de un salto.
// Todo cuelga de un marco clavado donde se paró: +z carretera adelante, +x hacia el centro y el suelo, con su cuesta.
import * as T from '../../terceros/three.module.min.js';
import { bola, curvo, ensamblar, palo, pintura, tono, V } from '../juguete.js';
import { en, lamina } from '../piezas.js';
import { esfera, limitar, mezclar, redondeo, suave, torneado } from '../torno.js';
import { Persona } from './gente.js';
import { TRASTOS } from './trastos.js';

const [BAJAR, MONTAR] = [1.1, 0.55]; // segundos
const DESPEDIDA = 45; // metros a los que ya no se ve a quien se quedó allí
const ARRIBA = V(0, 1, 0);
const [VIDRIO, SIDRA, TABLA, HIERRO, NEGRO, BLANCO, ROJO] = ['#1d6b3a', '#f2c832', '#b98247', '#8a8f98', '#22201f', '#fffdf6', '#d8342b'].map(tono);

/** Dónde se pone, hacia dónde mira y desde dónde se le ve: [x, y, z] de la cámara y del sitio al que apunta. */
const ESCENAS = {
  mear: { sitio: [-1.55, 0], mira: -0.95, ojo: [0.5, 1.75, -3.9], hacia: [-1.5, 0.95, 0.4] },
  foto: { sitio: [-1.45, 0], mira: 2.75, ojo: [0.5, 1.6, -3.6], hacia: [-1.35, 1.05, 0.2] },
  yoga: { sitio: [-1.45, 0], mira: 2.6, ojo: [0.5, 1.5, -3.9], hacia: [-1.4, 1.15, 0.2] },
  suelo: { sitio: [-1.6, 1.35], alto: 0.17, mira: 0.12, ojo: [0.3, 2.35, -2.5], hacia: [-1.55, 0.25, 0.4] },
  mojon: { sitio: [-1.6, 0.1], mira: -0.75, ojo: [0.7, 1.5, -2.9], hacia: [-1.7, 0.65, 0.3] },
  sidra: { sitio: [-1.5, 0], mira: 2.5, ojo: [0.6, 1.5, -3.5], hacia: [-1.4, 1.1, 0.1] },
  charla: { sitio: [-1.45, -0.15], mira: 0.35, ojo: [1.5, 1.6, -2.7], hacia: [-1.45, 1.1, 0.5] },
};
const [VECINO, SILLA, PERRO] = [[-1.7, 1.05], [-1.95, 1.3], [-0.75, 0.35]];
const ENTRA = 15; // metros carretera adelante de los que viene el vecino
const ABRAZO = 0.44; // metros por delante a los que queda el mojón
const BICI = { sitio: [-2, 0.16, -1.75], tumbada: -1.35 };

const DE_PIE = { cadera: [0, 0.975, 0], inclinacion: 0, cabeza: [0, 0, 0], pies: [[0.13, 0.13, -0.05], [-0.13, 0.13, -0.05]], manos: [[0.3, 0.8, 0.05], [-0.3, 0.8, 0.05]] };

// ---------- Cómo se mueve en cada cosa. t: segundos que lleva ----------

const POSTURAS = {
  mear(t) {
    // Al acabar, los tres meneos de rigor
    const meneo = suave(46, 46.3, t) * (1 - suave(47.6, 47.9, t));
    const alivio = suave(3, 5, t) * (1 - suave(44, 46, t));
    const fuera = suave(48, 49.5, t);
    const mano = (k) => [mezclar(0.055, 0.24, fuera) * k, mezclar(0.9, 1.0, fuera) + 0.025 * Math.sin(t * 22) * meneo, mezclar(0.2, 0.03, fuera)];
    return {
      ...DE_PIE, pies: [[0.2, 0.13, -0.05], [-0.2, 0.13, -0.05]], cadera: [0, 0.95 - 0.02 * Math.abs(Math.sin(t * 11)) * meneo, 0.05 * (1 - fuera)], inclinacion: -0.07 * (1 - fuera),
      cabeza: [mezclar(0.35, -0.42, alivio) * (1 - fuera), 0.5 * Math.sin(t * 0.8) * Math.max(fuera, 0.35 * alivio), 0.1 * Math.sin(t * 1.1) * alivio], manos: [mano(1), mano(-1)],
    };
  },
  foto(t) {
    // Cada foto, de una manera
    const n = Math.floor(t / 4.5) % 3;
    const vaiven = 0.02 * Math.sin(t * 2.2);
    return {
      ...DE_PIE, cadera: [0.05 * (n - 1), 0.965, 0], ladeo: 0.1 * (n - 1), inclinacion: [0.02, -0.08, 0.12][n], cabeza: [[0.0, -0.12, 0.05][n], [0.12, -0.5, 0.1][n], [0.22, -0.1, -0.24][n]],
      manos: [[[0.36, 1.58, 0.2], [0.24, 1.0, 0.03], [0.3, 1.8, 0.12]][n], [-0.2, 1.6 + vaiven, 0.46]],
    };
  },
  yoga(t) {
    // La postura del árbol, con sus temblores
    const cae = suave(0.75, 1, Math.sin(t * 0.7)) * 0.16 * Math.sin(t * 9);
    const sube = suave(0.8, 2.6, t);
    return {
      ...DE_PIE, ladeo: 0.04 * Math.sin(t * 1.1) + cae, cadera: [0.06, 0.975, 0], pies: [[0.05, 0.13, -0.05], [-0.04, mezclar(0.13, 0.56, sube), mezclar(-0.05, 0.1, sube)]],
      cabeza: [-0.12 * sube, 0, cae], manos: [1, -1].map((k) => [mezclar(0.3, 0.045, sube) * k + cae * 1.6, mezclar(0.8, 1.98, sube), 0.05]),
    };
  },
  suelo(t) {
    // Estirado, y de vez en cuando levanta un brazo: sigue vivo
    const avisa = suave(0.7, 0.95, Math.sin(t * 0.45 - 1.2));
    const aire = 0.02 * Math.sin(t * 2.6);
    return {
      ...DE_PIE, tumbado: 1, pies: [[0.34, 0.14, 0], [-0.3, 0.14, 0]], cadera: [0, 0.96, 0], cabeza: [0.12, 0.35 * Math.sin(t * 0.35), 0],
      manos: [[0.72, 1.3, -0.04 + aire], [mezclar(-0.7, -0.32 + 0.12 * Math.sin(t * 8), avisa), 1.3, mezclar(-0.04, 0.58, avisa)]],
    };
  },
  mojon(t) {
    // De rodillas y abrazado. Cada poco, un beso
    const beso = suave(0.55, 0.9, Math.sin(t * 1.5));
    const mano = (k) => [0.17 * k, 0.72 + 0.03 * Math.sin(t * 6) * (k > 0 ? 1 : -1), 0.52];
    return { ...DE_PIE, cadera: [0, 0.5, -0.12], inclinacion: 0.22 + 0.13 * beso, pies: [[0.14, 0.1, -0.52], [-0.14, 0.1, -0.52]], cabeza: [0.1 + 0.25 * beso, 0, 0.3 * (1 - beso)], manos: [mano(1), mano(-1)] };
  },
  sidra(t) {
    const { sube, brinda, bebe, tira } = culin(t);
    const diestra = V(-0.33, 0.86, 0.12).lerp(V(-0.44, 1.45, 0.3), Math.sin(Math.PI * sube) * 0.5).lerp(V(-0.08, 1.86, 0.22), sube);
    const zurda = V(0.24, 0.84, 0.28).lerp(V(0.3, 1.36, 0.42), brinda).lerp(V(0.05, 1.42, 0.26), bebe).lerp(V(0.42, 0.95, 0.3), tira);
    return { ...DE_PIE, inclinacion: -0.05 * sube - 0.1 * bebe, cabeza: [-0.38 * bebe - 0.05 * sube, 0.35 * brinda * (1 - bebe), 0], manos: [zurda.toArray(), diestra.toArray()] };
  },
  charla(t, habla) {
    const mano = habla ? [-0.34, 1.22 + 0.1 * Math.sin(t * 5), 0.32 + 0.05 * Math.sin(t * 3.3)] : [-0.24, 1.0, 0.03];
    return { ...DE_PIE, ladeo: 0.05 * Math.sin(t * 0.5), cadera: [0.03 * Math.sin(t * 0.5), 0.97, 0], cabeza: [habla ? 0.1 * Math.sin(t * 8) : 0.06 + 0.09 * Math.max(0, Math.sin(t * 2.6)) * Math.max(0, Math.sin(t * 0.7)), 0.05 * Math.sin(t * 0.6), habla ? 0.08 * Math.sin(t * 3) : 0], manos: [[0.24, 1.0, 0.03], mano] };
  },
};

const CULIN = 15; // segundos entre culete y culete
function culin(t) {
  const s = t % CULIN;
  return {
    s, sube: suave(0, 1.4, s) * (1 - suave(8, 9.3, s)), abre: suave(1.4, 1.65, s) * (1 - suave(7.5, 7.7, s)), brinda: suave(8.6, 9.6, s) * (1 - suave(12.6, 13.4, s)),
    bebe: suave(10.4, 11, s) * (1 - suave(12.2, 12.8, s)), tira: suave(12.8, 13.3, s) * (1 - suave(14, 14.8, s)), lleno: suave(1.7, 7.6, s) * (1 - 0.8 * suave(11, 12.2, s)) * (1 - suave(13.2, 13.6, s)),
  };
}

// ---------- Los trastos ----------

const LARGO_BOTELLA = 0.36;
const botella = () => torneado(0, LARGO_BOTELLA, (v) => redondeo(v, 0.04, 0.02) * mezclar(0.05, 0.019, suave(0.55, 0.75, v)) + (v > 0.94 ? 0.005 : 0), { vueltas: 18, anillos: 24 });

function cajaDeSidra() {
  const partes = [[0, 0.03, 0, 0.62, 0.04, 0.42], [0, 0.12, 0.2, 0.62, 0.14, 0.025], [0, 0.12, -0.2, 0.62, 0.14, 0.025], [0.3, 0.12, 0, 0.025, 0.14, 0.42], [-0.3, 0.12, 0, 0.025, 0.14, 0.42]]
    .map(([x, y, z, w, h, d]) => [new T.BoxGeometry(w, h, d), TABLA, en(x, y, z)]);
  for (let i = 0; i < 6; i += 1) partes.push([botella(), VIDRIO, en(-0.19 + (i % 3) * 0.19, 0.05, -0.09 + Math.floor(i / 3) * 0.18)]);
  return partes;
}

function silla() {
  return [
    [new T.BoxGeometry(0.46, 0.04, 0.44), TABLA, en(0, 0.44, 0)], ...[0.62, 0.78, 0.92].map((y) => [new T.BoxGeometry(0.42, 0.07, 0.025), TABLA, en(0, y, -0.21 - (y - 0.44) * 0.12)]),
    ...[-1, 1].flatMap((x) => [palo([0.2 * x, 0, 0.19], [0.2 * x, 0.44, 0.19], 0.022, 0.022, TABLA), palo([0.2 * x, 0, -0.2], [0.21 * x, 1, -0.28], 0.022, 0.02, TABLA)]),
  ];
}

/** Un perro de aldea tumbado, con la cabeza aparte para que la levante. */
function perro() {
  const [CANELA, CLARO] = [tono('#a8703a'), tono('#f0dfc0')];
  const manchas = (p) => (p.y < 0.1 || p.z > 0.3 ? CLARO : CANELA);
  return {
    cuerpo: [
      [esfera(0.15, 0.13, 0.3, 24, 16), manchas, en(0, 0.13, 0)], [esfera(0.12, 0.11, 0.13, 18, 12), CANELA, en(0.04, 0.12, -0.2)],
      ...[-1, 1].flatMap((x) => [palo([0.09 * x, 0.05, 0.2], [0.1 * x, 0.035, 0.46], 0.042, 0.036, CLARO), palo([0.13 * x, 0.05, -0.1], [0.17 * x, 0.035, 0.08], 0.045, 0.036, CANELA)]),
    ],
    cabeza: [
      [esfera(0.105, 0.1, 0.11, 20, 14), CANELA, en(0, 0, 0)], [esfera(0.055, 0.05, 0.085, 14, 10), CLARO, en(0, -0.025, 0.11)], bola(0.024, NEGRO, en(0, 0.0, 0.19), 10),
      ...[-1, 1].flatMap((x) => [[esfera(0.03, 0.085, 0.05, 10, 8), tono('#7a4a22'), en(0.1 * x, 0.0, -0.01, { gz: 0.35 * x })], bola(0.014, NEGRO, en(0.045 * x, 0.035, 0.092), 8)]),
    ],
    rabo: [palo([0, 0, 0], [0, 0.03, -0.26], 0.03, 0.016, CANELA)],
  };
}

/** Las setas del casco, para la cabeza sin agrandar: la coronilla está a 0,1. */
function setas() {
  return [[0, 0.098, -0.01, 1, 0], [0.05, 0.085, 0.03, 0.7, -0.45], [-0.052, 0.083, -0.03, 0.8, 0.5], [0.03, 0.082, -0.06, 0.6, -0.3]].flatMap(([x, y, z, k, gz]) => {
    const suya = en(x, y, z, { gz, sx: k, sy: k, sz: k });
    const dentro = (matriz) => suya.clone().multiply(matriz);
    return [
      [torneado(-0.01, 0.05, (v) => mezclar(0.013, 0.01, v), { vueltas: 10, anillos: 4 }), BLANCO, suya], [esfera(0.036, 0.024, 0.036, 16, 10), ROJO, dentro(en(0, 0.052, 0))],
      ...[[0, 0.075, 0], [0.02, 0.067, 0.012], [-0.017, 0.068, 0.016], [-0.006, 0.068, -0.023], [0.028, 0.057, -0.012]].map(([a, b, c]) => bola(0.0055, BLANCO, dentro(en(a, b, c)), 6)),
    ];
  });
}

const LLEVA = {
  cachava: () => [palo([0, -0.88, 0.05], [0, 0.1, 0], 0.014, 0.018, TABLA), [curvo([[0, 0.08, 0], [0, 0.17, 0], [0, 0.18, -0.08], [0, 0.11, -0.1]], () => 0.018, 8, 7), TABLA]],
  fesoria: () => [palo([0, -0.88, 0.05], [0, 0.55, -0.03], 0.018, 0.018, TABLA), [new T.BoxGeometry(0.16, 0.03, 0.24), HIERRO, en(0, 0.54, 0.1, { gx: 0.35 })]],
};

/** Un cartel colgado de la bici. */
function seVende() {
  const material = new T.MeshLambertMaterial({ map: lamina(512, 256, (l, w, h) => {
    l.fillStyle = '#c9a26c'; l.fillRect(0, 0, w, h);
    Object.assign(l, { fillStyle: '#22201f', textAlign: 'center', textBaseline: 'middle' });
    l.font = '900 104px "Lilita One", sans-serif'; l.fillText('SE VENDE', w / 2, 84);
    l.font = '900 50px "Lilita One", sans-serif'; l.fillText('MUY POCO USO', w / 2, 188);
  }), side: T.DoubleSide });
  return new T.Mesh(new T.PlaneGeometry(0.9, 0.45), material);
}

export class ParadaDibujada {
  grupo = new T.Group();
  /** De 0, montado, a 1, fuera de la bici. */
  cuanto = 0;
  /** Desde dónde se le ve, en el mundo. Solo vale con «cuanto» por encima de 0. */
  camara = { ojo: V(0, 0, 0), hacia: V(0, 0, 0) };
  #escena = null;
  #cuesta = 0;
  #postura = null;
  #cuerpo = null; // la postura en la que se le ve, que va detrás de la que toca
  #vecinos = new Map();
  #vecino = null;
  #setas = 0;
  #ojo = null;

  constructor(vecinos) {
    const barniz = pintura(0.4);
    const malla = (partes, material = barniz, padre = this.grupo) => {
      const m = new T.Mesh(Array.isArray(partes) ? ensamblar(partes) : partes, material);
      m.castShadow = true;
      padre.add(m);
      return m;
    };
    const suelto = () => { const g = new T.Group(); this.grupo.add(g); return g; };
    // Para el alivio
    this.chorro = new T.InstancedMesh(new T.SphereGeometry(0.014, 8, 6), new T.MeshBasicMaterial({ color: '#f5d33b' }), 34);
    this.chorro.frustumCulled = false;
    this.grupo.add(this.chorro);
    // Para la foto
    this.movil = suelto();
    malla([[new T.BoxGeometry(0.085, 0.17, 0.012), NEGRO], [new T.BoxGeometry(0.075, 0.15, 0.004), tono('#bfe6f5'), en(0, 0, -0.007)]], barniz, this.movil);
    this.flash = new T.Mesh(new T.SphereGeometry(0.05, 12, 8), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false }));
    this.movil.add(this.flash);
    // Para la sidra
    this.sidra = suelto();
    this.botella = malla(botella().translate(0, -0.12, 0), new T.MeshStandardMaterial({ color: VIDRIO, roughness: 0.12 }), this.sidra);
    this.vaso = new T.Group();
    this.sidra.add(this.vaso);
    const liquido = new T.MeshBasicMaterial({ color: SIDRA });
    malla(new T.CylinderGeometry(0.06, 0.046, 0.15, 20, 1, true).translate(0, 0.03, 0), new T.MeshStandardMaterial({ color: '#dff3f6', roughness: 0.08, transparent: true, opacity: 0.45, side: T.DoubleSide, depthWrite: false }), this.vaso).castShadow = false;
    this.culete = malla(new T.CylinderGeometry(0.052, 0.045, 1, 18).translate(0, 0.5, 0), liquido, this.vaso);
    this.culete.position.y = -0.044;
    this.hilo = malla(new T.CylinderGeometry(0.008, 0.012, 1, 8, 1, true).translate(0, -0.5, 0), liquido, this.sidra);
    this.caja = malla(cajaDeSidra(), barniz);
    this.caja.position.set(-2.25, 0, 0.75);
    this.caja.rotation.y = 0.4;
    this.mojon = malla(TRASTOS.mojon());
    // Para la charla
    this.silla = malla(silla());
    const { cuerpo, cabeza, rabo } = perro();
    this.perro = suelto();
    malla(cuerpo, barniz, this.perro);
    this.morro = malla(cabeza, barniz, this.perro);
    this.morro.position.set(0, 0.2, 0.32);
    this.rabo = malla(rabo, barniz, this.perro);
    this.rabo.position.set(0, 0.12, -0.3);
    this.vende = seVende();
    this.grupo.add(this.vende);
    this.setas = new T.Mesh(ensamblar(setas()), pintura(0.4)); // con el suyo, que en la cabeza se esconde al mirar desde sus ojos
    for (const v of vecinos) {
      const p = new Persona(barniz, v);
      p.coger(1, LLEVA[v.lleva](), barniz);
      p.grupo.visible = false;
      this.#vecinos.set(v, p);
      this.grupo.add(p.grupo);
    }
    this.grupo.visible = false;
  }

  /**
   * @param parada una Parada, con su escena
   * @param ciclista el muñeco, ya movido y colocado en la carretera
   * @param cuesta la pendiente, en radianes
   */
  mover(dt, parada, ciclista, cuesta) {
    const { escena } = parada;
    if (escena && !this.#escena && !this.cuanto) this.#clavar(ciclista, cuesta);
    if (escena) this.#escena = escena;
    this.cuanto = limitar(this.cuanto + (escena ? dt / BAJAR : -dt / MONTAR), 0, 1);
    this.#moverSetas(dt, parada, ciclista);
    if (!this.cuanto) this.#escena = null;
    if (escena) this.#postura = POSTURAS[escena](parada.lleva, parada.habla === 'yo');
    if (this.#escena) this.#colocar(dt, ciclista);
    // Después, que lo de las manos va con ellas
    if (this.grupo.visible) this.#moverTrastos(dt, parada, ciclista);
  }

  /** Apunta dónde se ha parado. */
  #clavar({ grupo: { position, rotation } }, cuesta) {
    this.grupo.position.copy(position);
    this.grupo.rotation.set(0, rotation.y, 0);
    this.grupo.updateMatrixWorld(true);
    this.grupo.visible = true;
    this.#cuesta = Math.tan(cuesta);
    this.#cuerpo = null;
    this.#ojo = null;
    this.#vecino = null;
  }

  #suelo(x, z) { return [x, z * this.#cuesta, z]; }

  #colocar(dt, ciclista) {
    const c = suave(0, 1, this.cuanto);
    const { grupo, bici } = ciclista;
    const { sitio, mira, ojo, hacia, alto = 0 } = ESCENAS[this.#escena];
    const meta = { ladeo: 0, tumbado: 0, ...this.#postura, sitio: this.#suelo(...sitio), mira };
    meta.sitio[1] += alto;
    // De una postura a otra se pasa poco a poco
    const paso = 1 - Math.exp(-dt * 7);
    const acercar = (a, b) => (Array.isArray(b) ? b.map((v, i) => acercar(a[i], v)) : a + (b - a) * paso);
    this.#cuerpo = this.#cuerpo ? Object.fromEntries(Object.keys(meta).map((k) => [k, acercar(this.#cuerpo[k] ?? 0, meta[k])])) : meta;
    const inclinado = grupo.rotation.x;
    grupo.rotation.x = inclinado * (1 - c);
    ciclista.posar(this.#cuerpo, c);
    ciclista.cuerpo.position.y += 0.35 * Math.sin(Math.PI * this.cuanto);
    bici.position.set(...this.#suelo(BICI.sitio[0], BICI.sitio[2])).multiplyScalar(c).y += BICI.sitio[1] * c;
    bici.rotation.set(inclinado * c, -0.35 * c, mezclar(bici.rotation.z, BICI.tumbada, c));
    const lerp = (de, a) => (de ? de.lerp(a, 1 - Math.exp(-dt * 3)) : a);
    const [o, h] = [ojo, hacia].map(([x, y, z]) => V(x, y + z * this.#cuesta, z));
    this.#ojo = [lerp(this.#ojo?.[0], o), lerp(this.#ojo?.[1], h)];
    this.camara.ojo.copy(this.#ojo[0]).applyMatrix4(this.grupo.matrixWorld);
    this.camara.hacia.copy(this.#ojo[1]).applyMatrix4(this.grupo.matrixWorld);
  }

  // ---------- Lo que le rodea ----------

  #moverTrastos(dt, parada, ciclista) {
    const { escena, lleva } = parada;
    const lejos = this.grupo.position.distanceTo(ciclista.grupo.position);
    this.chorro.visible = escena === 'mear' && lleva > 2.6 && lleva < 46;
    if (this.chorro.visible) this.#moverChorro(lleva);
    this.movil.visible = escena === 'foto' && this.cuanto > 0.5;
    if (this.movil.visible) this.#moverMovil(lleva, ciclista);
    this.sidra.visible = escena === 'sidra' && this.cuanto > 0.5;
    if (this.sidra.visible) this.#moverSidra(lleva, ciclista);
    this.mojon.visible = escena === 'mojon' || (!escena && this.mojon.visible);
    if (escena === 'mojon') {
      const { sitio: [x, z], mira } = ESCENAS.mojon;
      this.mojon.position.set(...this.#suelo(x + Math.sin(mira) * ABRAZO, z + Math.cos(mira) * ABRAZO));
    }
    this.caja.visible = escena === 'sidra' || escena === 'charla';
    this.caja.position.y = 0.75 * this.#cuesta;
    this.#moverVecino(dt, parada);
    this.#moverPerro(dt, parada);
    this.vende.visible = parada.tiene('cartel') > 0;
    this.vende.position.set(...this.#suelo(-1.35, -1.75)).y += 0.45;
    this.vende.rotation.set(-0.35, 2.9, 0.06);
    if (!escena && lejos > DESPEDIDA) {
      this.grupo.visible = false;
      for (const p of this.#vecinos.values()) p.grupo.visible = false;
      this.#vecino = null;
    }
  }

  #enCuerpo(punto, ciclista) { return this.grupo.worldToLocal(ciclista.cuerpo.localToWorld(punto)); }

  #moverChorro(t) {
    const { sitio: [x, z], mira } = ESCENAS.mear;
    const m = new T.Matrix4();
    const fuerza = suave(2.6, 3.4, t) * (1 - suave(43, 46, t)) * (0.94 + 0.06 * Math.sin(t * 3));
    const n = this.chorro.count;
    for (let i = 0; i < n; i += 1) {
      const vuela = ((i / n + t * 2.2) % 1) * 0.52;
      const delante = 0.24 + 1.75 * fuerza * vuela;
      m.setPosition(x + Math.sin(mira) * delante, z * this.#cuesta + 0.9 + 0.75 * fuerza * vuela - 4.9 * vuela * vuela, z + Math.cos(mira) * delante);
      this.chorro.setMatrixAt(i, m);
    }
    this.chorro.instanceMatrix.needsUpdate = true;
  }

  #moverMovil(t, ciclista) {
    ciclista.grupo.updateMatrixWorld(true);
    const { mano } = ciclista.lados[1];
    this.movil.position.copy(this.#enCuerpo(mano.position.clone().add(V(0, 0.09, 0.06)), ciclista));
    this.movil.rotation.set(-0.15, ESCENAS.foto.mira, 0);
    const chispa = Math.max(0, 1 - Math.abs((t % 4.5) - 3.2) / 0.16);
    this.flash.visible = chispa > 0;
    this.flash.scale.setScalar(1 + 5 * chispa);
    this.flash.material.opacity = 0.85 * chispa;
    this.flash.position.set(0.02, 0.06, -0.02);
  }

  #moverSidra(t, ciclista) {
    const { s, sube, abre, brinda, bebe, tira, lleno } = culin(t);
    this.sidra.position.copy(ciclista.cuerpo.position);
    this.sidra.rotation.y = ciclista.cuerpo.rotation.y;
    const [zurda, diestra] = ciclista.lados.map((l) => V(0, 0, 0.05).applyQuaternion(l.mano.quaternion).add(l.mano.position));
    this.botella.position.copy(diestra);
    this.botella.quaternion.setFromUnitVectors(ARRIBA, ARRIBA.clone().lerp(V(0.9, -0.42, 0.16).normalize(), suave(0.45, 1, sube)).normalize());
    this.vaso.position.copy(zurda).add(V(-0.05, 0.03, 0.03));
    this.vaso.rotation.set(-1.15 * bebe, 0, 0.45 * (1 - brinda) * (1 - tira) - 1.9 * tira);
    this.culete.visible = lleno > 0.02;
    this.culete.scale.y = Math.max(0.001, 0.07 * lleno);
    this.hilo.visible = abre > 0.01;
    if (!this.hilo.visible) return;
    const boca = V(0, LARGO_BOTELLA - 0.12, 0).applyQuaternion(this.botella.quaternion).add(this.botella.position);
    const caida = this.vaso.position.clone().add(V(0.01, 0.05, 0)).sub(boca);
    this.hilo.position.copy(boca);
    this.hilo.quaternion.setFromUnitVectors(V(0, -1, 0), caida.clone().normalize());
    const grueso = 1 + 0.25 * Math.sin(s * 31);
    this.hilo.scale.set(grueso, caida.length() * limitar((s - 1.4) / 0.35, 0, 1), grueso);
  }

  #moverVecino(dt, parada) {
    const { escena, vecino, lleva, habla } = parada;
    if (escena === 'charla' && !this.#vecino) {
      this.#vecino = this.#vecinos.get(vecino);
      this.#vecino.grupo.visible = true;
      this.#vecino.falta = ENTRA;
    }
    const v = this.#vecino;
    this.silla.visible = Boolean(v) && (parada.tiene('silla') || v.sentado === true);
    if (!v) return;
    // Viene andando por la orilla, y allí se queda diciendo adiós
    const antes = v.falta;
    v.falta = Math.max(0, v.falta - 2.2 * dt * suave(0, 1.2, v.falta + 0.15));
    if (v.falta < 0.06) v.falta = 0;
    v.sentado = parada.tiene('silla') || (!escena && v.sentado);
    const [x, z] = v.sentado ? SILLA : VECINO;
    this.silla.position.set(...this.#suelo(SILLA[0], SILLA[1]));
    this.silla.rotation.y = 2.75;
    v.grupo.position.set(...this.#suelo(x, z + v.falta));
    if (v.sentado) v.grupo.position.y -= 0.36;
    v.grupo.rotation.y = v.sentado ? 2.75 : 3.05;
    v.sentar(v.sentado);
    v.mover(dt, { anda: dt > 0 ? (antes - v.falta) / dt : 0, habla: habla === 'vecino', saluda: !escena || (lleva > 3 && lleva < 5.5) });
  }

  #moverPerro(dt, parada) {
    const cuando = parada.tiene('perro');
    if (cuando) this.perroVino = true;
    else if (!parada.escena && !this.grupo.visible) this.perroVino = false;
    this.perro.visible = Boolean(cuando) || (this.perroVino === true && !parada.escena);
    if (!this.perro.visible) return;
    this.perro.reloj = (this.perro.reloj ?? 0) + dt;
    const t = this.perro.reloj;
    // Llega de un brinco y se tumba
    const llega = cuando ? suave(0, 1.6, cuando) : 1;
    this.perro.position.set(...this.#suelo(mezclar(-3.2, PERRO[0], llega), mezclar(2.6, PERRO[1], llega)));
    this.perro.position.y += 0.22 * Math.abs(Math.sin(llega * Math.PI * 3)) * (1 - llega);
    this.perro.rotation.y = 2.5;
    this.perro.scale.setScalar(1.15);
    const atento = suave(0.6, 0.9, Math.sin(t * 0.5));
    this.morro.rotation.set(0.3 * (1 - atento) - 0.15 * atento, 0.5 * atento * Math.sin(t * 0.9), 0);
    this.morro.position.y = 0.13 + 0.11 * atento;
    this.rabo.rotation.y = 0.7 * Math.sin(t * 9) * atento;
  }

  /** Crecen con la parada, y aguantan un rato en el casco al volver a rodar. */
  #moverSetas(dt, parada, { cabeza }) {
    const crecen = parada.tiene('setas');
    this.#setas = limitar(this.#setas + (crecen ? dt / 12 : -dt / 40), 0, 1);
    if (this.#setas && this.setas.parent !== cabeza) cabeza.add(this.setas);
    this.setas.visible = this.#setas > 0;
    this.setas.scale.setScalar(suave(0, crecen ? 1 : 0.1, this.#setas) || 0.001);
  }

  /** Encima de la cabeza del vecino, en el mundo. Si no hay nadie, null. */
  get cabezaDelVecino() { return this.#vecino && this.#vecino.grupo.localToWorld(V(0, 1.98, 0)); }

  /** Recoge todo de golpe: se ha saltado a otro sitio. */
  recoger() {
    this.cuanto = 0;
    this.#escena = null;
    this.#vecino = null;
    this.#setas = 0;
    this.setas.visible = false;
    this.perroVino = false;
    this.grupo.visible = false;
    for (const p of this.#vecinos.values()) p.grupo.visible = false;
  }
}
