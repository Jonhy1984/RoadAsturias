// Los del prau: el paisano que echa sidra y, en su archivo, las vacas. Son juguetes de madera barnizada, como el ciclista.
// Ejes de cada uno: +z hacia delante, +y arriba y +x a su izquierda.
import * as T from '../terceros/three.module.min.js';
import { bola, curvo, ensamblar, palo, pintura, tono, unaVez, V } from '../dibujo/juguete.js';
import { en } from '../dibujo/piezas.js';
import { esfera, limitar, mezclar, redondeo, suave, superficie, torneado } from '../dibujo/torno.js';
import { crearRebano } from './vacas.js';

const ARRIBA = V(0, 1, 0);
const NEGRO = tono('#22201f');
const BLANCO = tono('#fffdf6');
const mezcla = tono('#000');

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

/** Lo que no cambia de un paisano a otro. */
const piezas = unaVez(() => ({
  cuerpo: formaPaisano(),
  testa: formaTesta(),
  // La camisa va remangada: manga en el brazo y piel desde el codo
  brazo: ensamblar([palo([0, 0, 0], [0, BRAZO, 0], 0.078, 0.066, CAMISA, [0.2, 0.05]), bola(0.066, PIEL, en(0, BRAZO, 0))]),
  antebrazo: ensamblar([palo([0, 0, 0], [0, ANTEBRAZO, 0], 0.058, 0.045, PIEL), bola(0.058, PIEL, en(0, ANTEBRAZO, 0))]),
  botella: botella().translate(0, -0.12, 0),
}));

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
    const { cuerpo, testa, brazo, antebrazo, botella: suya } = piezas();
    malla(cuerpo);
    this.testa = malla(testa);
    this.testa.position.set(0, 1.47, 0.01);
    this.testa.rotation.order = 'YXZ';
    this.brazos = Object.fromEntries(['diestro', 'zurdo'].map((n) => [n, [malla(brazo), malla(antebrazo)]]));
    const vidrio = new T.MeshStandardMaterial({ color: VIDRIO, roughness: 0.12 });
    this.botella = new T.Group();
    malla(suya, vidrio, this.botella);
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

const derecho = (a) => Math.atan2(Math.sin(a), Math.cos(a));

/**
 * @param vacas [x, z, si lleva casco]: el sitio alrededor del que pasta cada una
 * @param paisano [x, z, hacia dónde mira]
 * @param casco función que da un casco nuevo, del tamaño de una persona
 */
export function crearPaisanaje(vacas, paisano, casco) {
  const barniz = pintura();
  const sombra = new T.MeshBasicMaterial({ color: '#17324d', transparent: true, opacity: 0.26, depthWrite: false });
  const rebano = crearRebano(vacas, barniz, sombra, casco);
  const escanciador = new Paisano(barniz);
  const [x, z, giro] = paisano;
  escanciador.grupo.position.set(x, 0, z);
  escanciador.grupo.rotation.y = giro;
  escanciador.grupo.scale.setScalar(1.12);
  // Manchas de sombra en la hierba, para que no parezca que flotan
  const redonda = (dx, dz, ancho, largo) => [new T.CircleGeometry(1, 28).rotateX(-Math.PI / 2), NEGRO, en(dx, 0.012, dz, { sx: ancho, sz: largo })];
  escanciador.grupo.add(new T.Mesh(ensamblar([redonda(0, 0, 0.36, 0.3), redonda(0.95, -0.35, 0.38, 0.38), redonda(-0.85, -0.2, 0.38, 0.28)]), sombra));
  const grupo = new T.Group();
  grupo.add(rebano.grupo, escanciador.grupo);

  function mover(dt, ciclista) {
    const { position, rotation } = escanciador.grupo;
    escanciador.mover(dt, derecho(Math.atan2(ciclista.x - position.x, ciclista.z - position.z) - rotation.y));
    rebano.mover(dt, ciclista);
  }
  return { grupo, mover };
}
