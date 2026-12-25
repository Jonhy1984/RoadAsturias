// Los Reyes Magos de camino, en fila y a camello por la hierba, saludando y tirando caramelos.
// Ejes de cada uno: +z hacia delante, +y arriba y +x a su izquierda.
import * as T from '../../terceros/three.module.min.js';
import { Persona } from '../../dibujo/bromas/gente.js';
import { bola, curvo, ensamblar, palo, tono, unaVez } from '../../dibujo/juguete.js';
import { en } from '../../dibujo/piezas.js';
import { esfera, mezclar, redondeo, torneado } from '../../dibujo/torno.js';
import { AMARILLO, BLANCO, CARBON, MADERA, VIVOS, caja, uno } from '../adornos-piezas.js';
import { PEINADOS, barba, bigote, deCabeza } from '../aficionados-cuerpo.js';
import { LADO_REYES, PASEO, enLaHierba } from './reparto.js';

const HILERA = 5.4; // metros de uno a otro
const PASO = 0.9; // metros por segundo
const [CADERA, LOMO] = [1.42, 1.98]; // alturas del camello
const CARAMELOS = 24;
const ORO = tono('#f2b52c');
const [PELAJE, PANZA] = [tono('#cf9d5c'), tono('#e6c48c')];

// ---------- El camello ----------

const formas = unaVez(() => ({
  cuerpo: ensamblar([
    [esfera(0.42, 0.45, 0.88, 28, 18), (p) => (p.y < 1.42 ? PANZA : PELAJE), en(0, 1.55, 0)],
    [esfera(0.24, 0.36, 0.32, 20, 14), PELAJE, en(0, 1.98, -0.42)],
    [curvo([[0, 1.6, 0.66], [0, 1.42, 1.08], [0, 1.72, 1.36], [0, 2.2, 1.42]], (t) => mezclar(0.27, 0.13, t), 18, 16), PELAJE],
    [curvo([[0, 1.7, -0.84], [0, 1.45, -1.0], [0.03, 1.1, -0.98]], () => 0.03, 10, 8), PELAJE], bola(0.065, CARBON, en(0.03, 1.06, -0.98), 10),
  ]),
  cabeza: ensamblar([
    [esfera(0.15, 0.16, 0.2, 20, 14), PELAJE, en(0, 0.05, 0.04)], [esfera(0.115, 0.1, 0.19, 18, 12), PANZA, en(0, -0.02, 0.24)],
    [curvo([[-0.075, -0.055, 0.35], [0, -0.075, 0.41], [0.075, -0.055, 0.35]], () => 0.01, 8, 6), CARBON], [esfera(0.1, 0.09, 0.1, 12, 8), CARBON, en(0, 0.19, -0.01)],
    ...[-1, 1].flatMap((k) => [
      bola(0.036, CARBON, en(k * 0.115, 0.09, 0.16), 10), [esfera(0.05, 0.022, 0.04, 10, 6), PELAJE, en(k * 0.12, 0.125, 0.16)], bola(0.014, CARBON, en(k * 0.04, 0.02, 0.42), 8),
      [esfera(0.035, 0.075, 0.03, 10, 7), PELAJE, en(k * 0.13, 0.2, -0.05, { gz: -k * 0.5 })],
      palo([k * 0.12, -0.02, 0.1], [k * 0.1, -0.1, -0.12], 0.014, 0.014, tono('#b5342a')),
    ]),
    [torneado(-0.02, 0.02, () => 0.118, { vueltas: 18, anillos: 2 }), tono('#b5342a'), en(0, 0, 0.23, { gx: Math.PI / 2, sz: 0.9 })],
  ]),
  // Dos patas en diagonal van a la vez: [x, z] de cada una
  patas: [[[0.23, 0.52], [-0.23, -0.52]], [[-0.23, 0.52], [0.23, -0.52]]].map((par) => par.map(([x]) => ensamblar([
    palo([x, 0, 0], [x, -0.68, 0.03], 0.135, 0.075, PELAJE), bola(0.088, PELAJE, en(x, -0.68, 0.03), 12), palo([x, -0.66, 0.03], [x, -CADERA + 0.05, 0], 0.07, 0.055, PELAJE), [esfera(0.1, 0.06, 0.13, 12, 7), PANZA, en(x, -CADERA + 0.05, 0.03)],
  ]))),
}));

class Camello {
  grupo = new T.Group();
  #reloj;

  constructor(barniz, manta, i) {
    this.#reloj = i * 1.3;
    this.cuerpo = new T.Group();
    this.cabeza = uno(formas().cabeza, barniz);
    this.cabeza.position.set(0, 2.24, 1.44);
    const tela = uno(ensamblar([
      [torneado(-0.5, 0.42, () => [0.46, 0.485], { vueltas: 28, anillos: 8 }), (p) => (Math.abs(p.z + 0.04) > 0.36 ? ORO : manta), en(0, 1.55, 0, { gx: Math.PI / 2 })],
      // Borlas a los lados
      ...[-1, 1].flatMap((k) => [-0.36, 0, 0.3].map((z) => bola(0.05, ORO, en(k * 0.43, 1.32, z), 8))),
    ]), barniz);
    this.cuerpo.add(uno(formas().cuerpo, barniz), tela, this.cabeza);
    this.patas = formas().patas.flatMap((par, n) => par.map((forma, k) => {
      const m = uno(forma, barniz);
      m.position.set(0, CADERA, k ? -0.52 : 0.52);
      m.userData.va = n ? 1 : -1;
      return m;
    }));
    this.grupo.add(this.cuerpo, ...this.patas);
    this.grupo.rotation.order = 'YXZ';
  }

  mover(dt, anda) {
    this.#reloj += dt;
    const t = this.#reloj * 3.4;
    for (const p of this.patas) p.rotation.x += ((anda ? 0.32 * p.userData.va * Math.sin(t) : 0) - p.rotation.x) * (1 - Math.exp(-dt * 8));
    this.cuerpo.position.y = anda ? 0.035 * Math.cos(t * 2) : 0;
    this.cuerpo.rotation.x = anda ? 0.02 * Math.sin(t * 2) : 0;
    this.cabeza.rotation.x = 0.1 + 0.08 * Math.sin(t * (anda ? 1 : 0.35));
  }
}

// ---------- Los Reyes ----------

const corona = (tela) => [
  deCabeza(torneado(-0.05, 0.07, () => 0.182, { vueltas: 20, anillos: 2 }), ORO, en(0, 1.76, -0.01)), deCabeza(esfera(0.165, 0.12, 0.165, 16, 9), tela, en(0, 1.79, -0.01)),
  ...Array.from({ length: 8 }, (_, i) => i * (Math.PI / 4)).flatMap((a, i) => [
    deCabeza(new T.ConeGeometry(0.05, 0.13, 8), ORO, en(Math.sin(a) * 0.178, 1.89, Math.cos(a) * 0.178 - 0.01)), deCabeza(esfera(0.022, 0.022, 0.022, 8, 6), i % 2 ? tono('#2f8dff') : tono('#e0342b'), en(Math.sin(a) * 0.185, 1.775, Math.cos(a) * 0.185 - 0.01)),
  ]),
];
const largas = () => deCabeza(esfera(0.13, 0.17, 0.075, 12, 8), BLANCO, en(0, 1.43, 0.09), 2);
const REYES = [
  { ropa: '#7a3fa0', manta: '#3b2a78', tela: '#b98ad8', pelo: '#f4f1ea', cara: () => [...PEINADOS.melena(), ...barba(), ...bigote(), largas()], lleva: 'cofre' },
  { ropa: '#1f7a45', manta: '#a3281f', tela: '#7fd39a', pelo: '#9a5526', cara: () => [...PEINADOS.melena(), ...barba(), ...bigote()], lleva: 'incienso' },
  { ropa: '#c9302c', manta: '#14607a', tela: '#fffdf6', pelo: '#1f1a18', tez: '#6e4630', cara: () => [...PEINADOS.corto(), ...barba()], lleva: 'mirra' },
];
const PRESENTES = {
  cofre: () => [caja(0.3, 0.17, 0.2, MADERA), [torneado(-0.15, 0.15, () => 0.1, { vueltas: 16, anillos: 2 }), MADERA, en(0, 0.085, 0, { gz: Math.PI / 2 })], caja(0.05, 0.3, 0.215, ORO, en(0, 0.02, 0)), caja(0.31, 0.03, 0.21, ORO, en(0, 0.085, 0))],
  incienso: () => [[torneado(-0.1, 0.12, (v) => 0.05 + 0.08 * Math.sin(Math.PI * v), { vueltas: 18, anillos: 10 }), ORO], [new T.ConeGeometry(0.09, 0.13, 14), ORO, en(0, 0.17, 0)], bola(0.03, AMARILLO, en(0, 0.25, 0), 8)],
  mirra: () => [[torneado(-0.1, 0.16, (v) => redondeo(v, 0.1, 0.05) * mezclar(0.12, 0.05, v ** 1.5), { vueltas: 18, anillos: 12 }), tono('#22a7a0')], bola(0.045, ORO, en(0, 0.19, 0), 10), [torneado(-0.015, 0.015, () => 0.122, { vueltas: 18, anillos: 2 }), ORO, en(0, -0.02, 0)]],
};

function crearRey(barniz, { ropa, tela, pelo, tez, cara, lleva }) {
  const rey = new Persona(barniz, { ropa, bajo: ropa, pelo, tez, gorro: () => [...cara(), ...corona(tono(tela))] });
  rey.sentar(true);
  // La túnica tapa las piernas y la capa cae por detrás
  rey.grupo.add(uno(ensamblar([
    [esfera(0.37, 0.25, 0.46, 24, 14), tono(ropa), en(0, 0.8, 0.16)], [torneado(-0.03, 0.03, () => 0.245, { vueltas: 24, anillos: 2 }), ORO, en(0, 1.0, 0, { sz: 0.9 })],
    [torneado(0.62, 1.42, (v) => [mezclar(0.44, 0.19, v), mezclar(0.36, 0.14, v)], { vueltas: 24, anillos: 10 }), (p) => (p.y < 0.72 ? BLANCO : tono(tela).multiplyScalar(0.72)), en(0, 0, -0.14)],
    [torneado(-0.045, 0.045, (v) => 0.17 * redondeo(v, 0.4, 0.4) ** 0.4, { vueltas: 20, anillos: 6 }), BLANCO, en(0, 1.41, 0)],
  ]), barniz));
  rey.coger(1, PRESENTES[lleva](), barniz);
  return rey;
}

export class Reyes {
  grupo = new T.Group();
  #sitio = null;
  #andado = 0;
  #caramelos = Array.from({ length: CARAMELOS }, (_, i) => ({ t: i / CARAMELOS, a: i * 2.4, rey: i % 3 }));

  constructor(barniz, via) {
    this.via = via;
    this.fila = REYES.map((de, i) => {
      const camello = new Camello(barniz, tono(de.manta), i);
      const rey = crearRey(barniz, de);
      rey.grupo.position.set(0, LOMO - 0.78, 0.12);
      camello.cuerpo.add(rey.grupo);
      this.grupo.add(camello.grupo);
      return { camello, rey };
    });
    this.dulces = new T.InstancedMesh(ensamblar([bola(0.05, BLANCO, en(), 8), ...[-1, 1].map((k) => [new T.ConeGeometry(0.045, 0.06, 6), BLANCO, en(k * 0.07, 0, 0, { gz: k * Math.PI / 2 })])]), barniz, CARAMELOS);
    this.#caramelos.forEach((_, i) => this.dulces.setColorAt(i, VIVOS[i % VIVOS.length]));
    this.grupo.add(this.dulces);
    this.mover(0, new T.Vector3());
  }

  /** @param sitio {{ s, sentido }} el metro de la carretera del que sale el último y hacia dónde van */
  empezar(sitio) {
    this.#sitio = sitio;
    this.#andado = 0;
  }

  mover(dt, ciclista) {
    const anda = this.#andado < PASEO - HILERA * 2;
    if (anda) this.#andado += PASO * dt;
    const { via } = this;
    this.fila.forEach(({ camello, rey }, i) => {
      if (this.#sitio) {
        const { s, sentido } = this.#sitio;
        const aqui = s + sentido * (this.#andado + (2 - i) * HILERA);
        const [cola, morro] = [-1, 1].map((k) => enLaHierba(via, aqui + sentido * k * 0.7, LADO_REYES));
        camello.grupo.position.set((cola[0] + morro[0]) / 2, (cola[1] + morro[1]) / 2, (cola[2] + morro[2]) / 2);
        camello.grupo.rotation.set(-Math.atan2(morro[1] - cola[1], 1.4), via.punto(aqui).rumbo + (sentido < 0 ? Math.PI : 0), 0);
      } else camello.grupo.position.set(0, 0, -i * HILERA);
      camello.mover(dt, anda);
      rey.mover(dt, { saluda: true });
    });
    this.#tirar(dt, ciclista);
  }

  /** Con alguien cerca, vuelan caramelos hacia la cuneta. */
  #tirar(dt, ciclista) {
    const m = new T.Matrix4();
    this.#caramelos.forEach((c, i) => {
      const { grupo } = this.fila[c.rey].camello;
      const cerca = grupo.position.distanceTo(ciclista) < 38;
      const antes = c.t;
      c.t = (c.t + dt * 0.55) % 1;
      // Solo salen nuevos si hay a quién tirárselos
      if (!c.de || c.t < antes) {
        c.vuela = cerca;
        c.de = grupo.localToWorld(new T.Vector3(0.3, 2.9, 0.4));
        // Hacia la carretera, que les queda a la izquierda, sin llegar a ella
        c.va = grupo.localToWorld(new T.Vector3(1.4 + 0.9 * Math.sin(c.a), 0.05, 1.2 + 1.8 * Math.cos(c.a))).sub(c.de);
      }
      const k = Math.min(1, c.t / 0.62);
      m.makeRotationFromEuler(new T.Euler(c.t * 14, c.a + c.t * 9, 0));
      if (!c.vuela) m.scale(new T.Vector3(0, 0, 0));
      m.setPosition(c.de.x + c.va.x * k, c.de.y + c.va.y * k + 3.2 * k * (1 - k), c.de.z + c.va.z * k);
      this.dulces.setMatrixAt(i, m);
    });
    this.dulces.instanceMatrix.needsUpdate = true;
  }
}
