// Que se note a qué velocidad se va. Solo cambia lo que se ve: ni la velocidad ni el rodillo se enteran.
// Al coger velocidad la cámara abre el campo de visión y se acerca y baja un poco, y a los lados pasan motas en el aire que se alargan.
// Cuanto más baja y más abierta, más deprisa pasa el suelo por la pantalla, aunque se vaya a lo mismo.
import * as T from '../terceros/three.module.min.js';

/** Con false la cámara se queda quieta, como si se estuviera parado, y no hay motas. */
const SE_NOTA = true;
const HASTA = 55; // km/h a los que ya está todo puesto
const TARDA = 1.4; // segundos: poco a poco, que no maree
const ABRE = 15; // grados
const ABRE_DENTRO = 11;
const BAJA = 0.45; // metros que baja la cámara de detrás
const MOTAS = 46;
const CON_MOTAS = 0.42; // desde unos 16 por hora
const LEJOS = 38; // metros por delante a los que nacen

/** Cuánto se nota ir a esa velocidad, en m/s: de 0, parado, a 1, bajando un puerto. Sube antes al principio: a 20 por hora ya va por la mitad. */
export function empuje(velocidad) {
  return SE_NOTA ? Math.min(1, Math.max(0, (velocidad * 3.6) / HASTA)) ** 0.7 : 0;
}

const tangente = (grados) => Math.tan((grados * Math.PI) / 360);

export class Velocidad {
  #k = 0;

  /** De 0 a 1, ya suavizado. */
  get cuanto() { return this.#k; }

  mover(dt, velocidad) { this.#k += (empuje(velocidad) - this.#k) * (1 - Math.exp(-dt / TARDA)); }

  /** Sin transición: al aparecer en otro sitio. */
  saltar(velocidad) { this.#k = empuje(velocidad); }

  /** El campo de visión, en grados, partiendo del que se tiene parado. */
  campo(base, dentro) { return base + (dentro ? ABRE_DENTRO : ABRE) * this.#k; }

  /** Dónde va la cámara de detrás: se acerca lo justo para que el ciclista se vea igual de grande. */
  detras(lejos, alto, base) { return [(lejos * tangente(base)) / tangente(this.campo(base, false)), alto - BAJA * this.#k]; }
}

/** Las motas del aire: rayitas blancas a los lados, nunca delante del ciclista ni sobre la calzada. */
export class Motas {
  #sitios = Array.from({ length: MOTAS }, (_, i) => this.#nacer((i / MOTAS) * LEJOS));
  #puntos = new Float32Array(MOTAS * 12);

  constructor() {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(this.#puntos, 3).setUsage(T.DynamicDrawUsage));
    // La cabeza se ve y la cola se deshace
    g.setAttribute('color', new T.Float32BufferAttribute(Array.from({ length: MOTAS }, () => [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 0]).flat(), 4));
    g.setIndex(Array.from({ length: MOTAS }, (_, i) => [0, 1, 2, 2, 1, 3].map((k) => i * 4 + k)).flat());
    this.malla = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide, fog: false }));
    this.malla.frustumCulled = false;
    this.malla.visible = false;
  }

  #nacer(delante) {
    const lado = 4.4 + Math.random() * 6;
    return { delante, lado: Math.random() < 0.5 ? -lado - 2 : lado, alto: 0.4 + Math.random() ** 1.5 * 4 };
  }

  /** @param p el punto de la carretera por el que se va */
  mover(dt, p, velocidad, cuanto, ojo) {
    const fuerza = 1.5 * Math.max(0, cuanto - CON_MOTAS);
    this.malla.visible = fuerza > 0.01;
    if (!this.malla.visible) return;
    this.malla.material.opacity = fuerza;
    const largo = 0.1 + velocidad * 0.07;
    const [dx, dz] = [Math.sin(p.rumbo), Math.cos(p.rumbo)];
    const cuesta = p.pendiente / 100;
    this.#sitios.forEach((m, i) => {
      m.delante -= velocidad * dt;
      if (m.delante < -6) Object.assign(m, this.#nacer(LEJOS - Math.random() * 6));
      const cabeza = [p.x + dx * m.delante - dz * m.lado, p.y + m.alto + cuesta * m.delante, p.z + dz * m.delante + dx * m.lado];
      const cola = [cabeza[0] + dx * largo, cabeza[1] + cuesta * largo, cabeza[2] + dz * largo];
      // El grueso, de cara a la cámara, que si no de canto desaparecen
      const [ax, ay, az] = [ojo.x - cabeza[0], ojo.y - cabeza[1], ojo.z - cabeza[2]];
      const ancho = [cuesta * az - dz * ay, dz * ax - dx * az, dx * ay - cuesta * ax];
      const n = 0.014 / (Math.hypot(...ancho) || 1);
      [[cabeza, -n], [cabeza, n], [cola, -n], [cola, n]].forEach(([q, k], j) => { for (let e = 0; e < 3; e += 1) this.#puntos[i * 12 + j * 3 + e] = q[e] + ancho[e] * k; });
    });
    this.malla.geometry.attributes.position.needsUpdate = true;
  }
}
