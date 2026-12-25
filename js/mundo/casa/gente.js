// Los dos de la casa y lo que hacen. Cada faena dice dónde se pone, hacia dónde mira, qué lleva en las manos y cómo se mueve.
import * as T from '../../terceros/three.module.min.js';
import { Persona } from '../../dibujo/bromas/gente.js';
import { ensamblar, tono } from '../../dibujo/juguete.js';
import { en, lamina, LETRA } from '../../dibujo/piezas.js';
import { esfera } from '../../dibujo/torno.js';
import { PEINADOS, PELO, barba as perilla, bigote, boina, deCabeza, gorra, nuca, paja } from '../aficionados-cuerpo.js';
import { COLOR as C, aro, bloque, cono, huevo, vara, veces } from '../lugar/formas.js';

const TALLA = 1.28; // un poco grandes, para que se les vea desde la bici
const CUARTO = Math.PI / 2;
const CON_NUCA = { gorra, boina, paja };
const NEGRO = tono('#1d1c20');
const pelo = (x, y, z, ancho, alto, fondo, giros) => deCabeza(esfera(ancho, alto, fondo, 10, 7), tono('#ffffff'), en(x, y, z, giros), PELO);
const CORTES = {
  // Solo por los lados y por detrás
  calvo: () => [...[-1, 1].map((k) => pelo(k * 0.128, 1.645, -0.045, 0.045, 0.085, 0.1)), pelo(0, 1.62, -0.105, 0.135, 0.09, 0.07)],
  // Corto y con ondas, con la raya a un lado
  ondas: () => [
    pelo(0.02, 1.725, -0.04, 0.175, 0.115, 0.165), pelo(-0.075, 1.765, 0.07, 0.085, 0.05, 0.075, { gz: 0.4 }), pelo(0.06, 1.77, 0.075, 0.1, 0.05, 0.07, { gz: -0.35 }),
    ...[-1, 1].flatMap((k) => [pelo(k * 0.15, 1.655, 0.0, 0.055, 0.095, 0.1), pelo(k * 0.165, 1.56, -0.01, 0.052, 0.06, 0.07), pelo(k * 0.11, 1.545, -0.1, 0.075, 0.075, 0.07)]), pelo(0, 1.57, -0.125, 0.09, 0.09, 0.06),
  ],
};
/** Unas gafas, con el puente en el punto que se diga. */
const lentes = (y, z, grueso = 0.009, gx = 0) => [
  ...[-1, 1].map((k) => deCabeza(new T.TorusGeometry(0.043, grueso, 5, 4).rotateZ(Math.PI / 4).scale(1.15, 0.8, 1), NEGRO, en(k * 0.062, y, z, { gx }))), deCabeza(new T.BoxGeometry(0.03, 0.012, 0.012), NEGRO, en(0, y + 0.012, z)),
];
const patillas = (y, z) => [-1, 1].map((k) => deCabeza(...vara([k * 0.115, y + 0.012, z], [k * 0.165, 1.67, -0.02], 0.007, NEGRO, 0.007, 5)));
const GAFAS = { no: () => [], puestas: () => [...lentes(1.655, 0.18), ...patillas(1.655, 0.18)], caidas: () => [...lentes(1.605, 0.212, 0.01, -0.15), ...patillas(1.605, 0.212)] };
const BARBAS = { no: () => [], bigote, perilla: () => [...bigote(), ...perilla()] };
/** Lo que lleva en la cabeza, pieza a pieza. */
const cabezaDe = ({ gorro, barba, gafas }, mujer) => () => [...(CON_NUCA[gorro] ? [...CON_NUCA[gorro](), ...nuca(mujer)] : (CORTES[gorro] ?? PEINADOS[gorro])()), ...BARBAS[barba](), ...GAFAS[gafas]()];

/** El cuello de la ropa y, si va abierta, el jersey de debajo. Se cuelga del tronco. */
function vestirPecho(persona, { ropa, dentro }, mujer, barniz) {
  const tela = tono(ropa);
  const partes = [aro(0, 1.415, 0.005, mujer ? 0.085 : 0.1, 0.03, dentro ? tono(dentro) : tela, { gx: Math.PI / 2 - 0.15 }, 14)];
  if (dentro) partes.push([esfera(0.1, 0.33, 0.095, 14, 12), tono(dentro), en(0, 1.11, 0.115)], ...[-1, 1].flatMap((k) => [vara([k * 0.075, 1.42, 0.05], [k * 0.115, 0.86, 0.15], 0.03, tela), huevo(k * 0.1, 1.38, 0.075, 0.055, 0.06, 0.035, tela, { gz: k * 0.5 }, 8)]));
  else partes.push(vara([0, 1.4, 0.115], [0, 1.2, 0.17], 0.01, NEGRO));
  persona.tronco.add(new T.Mesh(ensamblar(partes), barniz));
}

/** Una pantalla que se enciende con sus letras. */
function pantalla(ancho, alto, fondo, renglones) {
  const map = lamina(256, Math.round((256 * alto) / ancho), (l, w, h) => {
    l.fillStyle = fondo;
    l.fillRect(0, 0, w, h);
    Object.assign(l, { fillStyle: '#ffffff', textAlign: 'center', textBaseline: 'middle', font: `900 ${Math.round(h / (renglones.length + 1.2))}px ${LETRA}` });
    renglones.forEach((r, i) => l.fillText(r, w / 2, (h * (i + 0.75)) / (renglones.length + 0.5), w - 20));
  });
  return new T.Mesh(new T.PlaneGeometry(ancho, alto), new T.MeshBasicMaterial({ map }));
}

class Vecino {
  /** @param faenas { nombre: { x, z, giro, y, tumba, sentado, trae, mueve(t, persona, dt) } } @param sueltas lo que solo se ve en su faena: { nombre: [objetos] } */
  constructor(aspecto, mujer, barniz, faenas, azar) {
    const { ropa, bajo, pelo: tinte } = aspecto;
    this.persona = new Persona(barniz, { mujer, saya: false, sonrie: true, ropa, bajo, pelo: tinte, gorro: cabezaDe(aspecto, mujer) });
    vestirPecho(this.persona, aspecto, mujer, barniz);
    this.faenas = faenas;
    this.azar = azar;
    this.reloj = 0;
    this.cosas = [this.persona.grupo];
    this.persona.grupo.scale.setScalar(TALLA);
    this.persona.grupo.rotation.order = 'YXZ';
    // Lo que lleva en las manos y lo que hay alrededor, solo mientras hace eso
    this.trastos = Object.entries(faenas).flatMap(([que, { manos = [], sueltas = [] }]) => [
      ...manos.map(([cual, partes]) => [que, this.persona.coger(cual, partes, barniz)]),
      ...sueltas.map((o) => { this.cosas.push(o); return [que, o]; }),
    ]);
    this.cambiar();
  }

  get cabeza() { return this.persona.cabeza; }

  /** A otra cosa. Sin decir cuál, una al azar que no sea la de ahora. */
  cambiar(que) {
    const otras = Object.keys(this.faenas).filter((q) => q !== this.que);
    this.que = que ?? otras[Math.floor(this.azar() * otras.length)];
    const { x, z, y = 0, giro, tumba = 0, sentado = false } = this.faenas[this.que];
    this.persona.sentar(sentado);
    this.persona.grupo.position.set(x, y, z);
    this.persona.grupo.rotation.set(-tumba, giro, 0);
    for (const [suya, o] of this.trastos) o.visible = suya === this.que;
  }

  mover(dt, ciclista, habla) {
    this.reloj += dt;
    const { persona, reloj: t } = this;
    const faena = this.faenas[this.que];
    persona.mover(dt, { habla, anda: faena.anda ?? 0 });
    faena.mueve(t, persona, dt);
    // Quien habla se gira a mirar, sin soltar lo que tiene entre manos
    const { x, z } = persona.grupo.position;
    const mira = habla ? Math.atan2(ciclista.x - x, ciclista.z - z) - persona.grupo.rotation.y : 0;
    const meta = Math.max(-1.2, Math.min(1.2, Math.atan2(Math.sin(mira), Math.cos(mira))));
    persona.cabeza.rotation.y += (meta - persona.cabeza.rotation.y) * (1 - Math.exp(-dt * 6));
  }
}

const brazos = ({ brazos: [izquierdo, derecho] }, [ix, iz = 0], [dx, dz = 0]) => { izquierdo.rotation.set(ix, 0, iz); derecho.rotation.set(dx, 0, dz); };

/** Chispas que saltan de un punto. */
function chispas([x, y, z], cuantas = 26) {
  const m = new T.InstancedMesh(new T.IcosahedronGeometry(0.045, 0), new T.MeshBasicMaterial({ color: '#ffb52e' }), cuantas);
  m.frustumCulled = false;
  const mover = (t) => {
    for (let i = 0; i < cuantas; i += 1) {
      const vuela = (t * 1.9 + i * 0.618) % 1;
      const a = i * 2.4;
      const k = 1.2 - vuela;
      m.setMatrixAt(i, en(x + Math.cos(a) * vuela * 0.55, y + (0.9 + 0.5 * Math.sin(i)) * vuela - 1.7 * vuela * vuela, z + vuela * (0.9 + 0.5 * Math.sin(a)), { sx: k, sy: k, sz: k }));
    }
    m.instanceMatrix.needsUpdate = true;
  };
  return { malla: m, mover };
}

export function crearEl(aspecto, barniz, azar) {
  const saltan = chispas([8.1, 1.14, 2.6]);
  const error = pantalla(1.12, 0.72, '#1f4fd0', ['ERROR', ':(']);
  error.position.set(3.035, 1.48, 3.4);
  error.rotation.y = Math.PI / 2;
  // La tele, encima de un tocón, con la imagen a rayas
  const nieve = pantalla(1.05, 0.72, '#7d8896', ['SIN SEÑAL']);
  nieve.position.set(5.6, 1.36, 5.43);
  const tele = new T.Mesh(ensamblar([bloque(5.6, 0.92, 5.1, 1.35, 0.95, 0.6, C.roble), cono(5.6, -0.6, 5.1, 0.55, 0.5, 1.52, C.madera, 14), vara([5.5, 1.85, 5.1], [5.15, 2.5, 5.1], 0.02, C.gris), vara([5.7, 1.85, 5.1], [6.1, 2.45, 5.1], 0.02, C.gris)]), barniz);
  tele.castShadow = true;
  const faenas = {
    // Serrucho: la mano derecha va y viene, y con la otra sujeta
    madera: {
      x: 7.35, z: 1.8, giro: 0, manos: [[1, [bloque(0, -0.02, 0.45, 0.02, 0.17, 0.85, C.gris), bloque(0, -0.08, 0.02, 0.05, 0.24, 0.16, C.rojo)]]],
      mueve: (t, p) => { const v = Math.sin(t * 6); brazos(p, [-0.1, -0.15], [0.06 - 0.24 * v, 0.1]); p.tronco.rotation.x = 0.12 + 0.05 * v; },
    },
    hierro: {
      x: 8.35, z: 1.7, giro: 0, sueltas: [saltan.malla], manos: [[1, [vara([0, 0, -0.12], [0, 0, 0.3], 0.06, C.azul), cono(0, -0.02, 0.36, 0.16, 0.16, 0.03, C.negro, 16)]]],
      mueve: (t, p) => { saltan.mover(t); brazos(p, [-0.12, -0.4], [-0.06 + 0.03 * Math.sin(t * 31), 0.1]); p.tronco.rotation.x = 0.14; },
    },
    construir: {
      x: 11.35, z: 5.55, giro: Math.PI, manos: [[1, [vara([0, -0.05, 0], [0, 0.5, 0.05], 0.028, C.madera), bloque(0, 0.46, 0.06, 0.1, 0.12, 0.32, C.gris)]], [0, [vara([0, 0, 0], [0, 0, 0.18], 0.012, C.gris)]]],
      // Coge aire arriba y pega de golpe
      mueve: (t, p) => { const v = (t * 1.5) % 1; brazos(p, [-0.95, -0.2], [v < 0.65 ? -0.9 - 1.3 * (v / 0.65) : -2.2 + 1.3 * ((v - 0.65) / 0.35) ** 2, 0.15]); p.tronco.rotation.x = 0; },
    },
    ordenador: {
      x: 4.75, z: 3.4, giro: -CUARTO, sentado: true, y: -0.02, sueltas: [error],
      // Teclea, y cada poco se echa las manos a la cabeza
      mueve: (t, p) => {
        const harto = t % 7 > 4.6;
        if (harto) { brazos(p, [-2.65, -0.45], [-2.65, 0.45]); p.cabeza.rotation.z = 0.16 * Math.sin(t * 7); } else brazos(p, [-0.5 + 0.09 * Math.sin(t * 17)], [-0.5 + 0.09 * Math.sin(t * 19 + 1)]);
        p.tronco.rotation.x = 0;
      },
    },
    tele: {
      x: 6.75, z: 5.1, giro: -CUARTO, sueltas: [tele, nieve],
      // Dos manotazos y a ver qué pasa
      mueve: (t, p) => { const v = t % 3.2; const pega = v < 1.4 ? Math.abs(Math.sin(v * 4.5)) : 0; brazos(p, [-0.2, -0.3], [-0.75 - 1.1 * pega, 0]); p.tronco.rotation.x = 0; nieve.position.x = 5.6 + (pega > 0.05 && pega < 0.4 ? 0.02 * Math.sin(t * 60) : 0); },
    },
    movil: {
      x: 5.4, z: 6.4, giro: 0.2, anda: 0.35, manos: [[0, [bloque(0, 0, 0.06, 0.16, 0.32, 0.03, C.negro), bloque(0, 0.03, 0.045, 0.13, 0.25, 0.01, C.azul)]]],
      // Buscando cobertura, dando vueltas con el brazo en alto
      mueve(t, p) { const a = t * 0.3; p.grupo.position.set(5.4 + Math.sin(a) * 0.9, 0, 6.2 + Math.cos(a) * 0.5); p.grupo.rotation.y = a + CUARTO; brazos(p, [-2.6, 0.25 * Math.sin(t * 1.3)], [0.05]); p.tronco.rotation.x = 0; },
    },
  };
  const el = new Vecino(aspecto, false, barniz, faenas, azar);
  // El de las gafas en la punta de la nariz lleva otras colgando, por si acaso
  if (aspecto.gafas === 'caidas') el.persona.tronco.add(new T.Mesh(ensamblar([...lentes(1.2, 0.215, 0.008, -0.25), ...[-1, 1].map((k) => vara([k * 0.1, 1.21, 0.2], [k * 0.085, 1.4, 0.09], 0.006, NEGRO, 0.006, 5))]), barniz));
  return el;
}

export function crearElla(aspecto, barniz, azar) {
  const agua = new T.InstancedMesh(new T.IcosahedronGeometry(0.035, 0), new T.MeshBasicMaterial({ color: '#7fd0f5' }), 18);
  agua.frustumCulled = false;
  const faenas = {
    limpiar: {
      x: -0.2, z: 5, giro: 0.5, manos: [[1, [vara([0, 0.75, -0.25], [0, -0.75, 0.32], 0.025, C.madera), bloque(0, -0.98, 0.38, 0.42, 0.28, 0.14, C.amarillo, { gx: -0.35 })]]],
      mueve: (t, p) => { const v = Math.sin(t * 3.4); p.grupo.position.x = -0.2 + 1.5 * Math.sin(t * 0.35); brazos(p, [-0.45 - 0.12 * v, -0.5], [-0.3 - 0.16 * v, 0.16 * v]); p.tronco.rotation.y = 0.16 * v; },
    },
    leer: {
      x: -4.4, z: 4.65, giro: 0.25, sentado: true, manos: [[0, [bloque(-0.12, -0.02, 0.1, 0.24, 0.34, 0.03, C.rojo, { gy: 0.35, gx: -0.5 }), bloque(-0.34, -0.02, 0.1, 0.24, 0.34, 0.03, C.rojo, { gy: -0.35, gx: -0.5 }), bloque(-0.13, 0, 0.075, 0.2, 0.3, 0.03, C.blanco, { gy: 0.35, gx: -0.5 }), bloque(-0.33, 0, 0.075, 0.2, 0.3, 0.03, C.blanco, { gy: -0.35, gx: -0.5 })]]],
      // De vez en cuando pasa la hoja
      mueve: (t, p) => { const v = t % 6; brazos(p, [-0.62], [v < 0.7 ? -0.62 - 0.35 * Math.sin((v / 0.7) * Math.PI) : -0.62, 0]); p.cabeza.rotation.x = 0.22; p.tronco.rotation.y = 0; },
    },
    sol: {
      x: -7.25, z: 5.7, y: 0.62, giro: -CUARTO, tumba: 1.27,
      mueve: (t, p) => { brazos(p, [-0.12, 0.25], [-2.75, -0.5]); p.cabeza.rotation.z = 0.05 * Math.sin(t); p.tronco.rotation.y = 0; },
    },
    cocinar: {
      x: -2.62, z: 2.75, giro: 0, manos: [[1, [vara([0, 0.14, 0.12], [0, -0.42, -0.1], 0.022, C.madera), huevo(0, -0.44, -0.11, 0.06, 0.05, 0.06, C.madera, {}, 8)]]],
      mueve: (t, p) => { brazos(p, [-0.2, 0.25], [-0.58 + 0.07 * Math.sin(t * 4), 0.1 * Math.cos(t * 4)]); p.tronco.rotation.y = 0; },
    },
    regar: {
      x: -4.6, z: 1.35, giro: -CUARTO, sueltas: [agua], manos: [[0, [cono(0, -0.42, 0.05, 0.17, 0.15, 0.36, C.azul, 14), aro(0, -0.03, 0.05, 0.13, 0.02, C.azul, { gy: CUARTO }, 14), vara([0, -0.3, 0.2], [0, -0.05, 0.62], 0.03, C.azul), cono(0, -0.06, 0.64, 0.03, 0.08, 0.07, C.azul, 10, { gx: 0.9 })]]],
      // De una maceta a otra, de lado a la carretera para que se vea la regadera
      mueve(t, p) {
        const x = -4.75 - 0.9 * (1 + Math.sin(t * 0.4));
        p.grupo.position.x = x;
        brazos(p, [-0.32 + 0.06 * Math.sin(t * 2)], [0.05]);
        p.tronco.rotation.y = 0;
        for (let i = 0; i < 18; i += 1) {
          const v = (t * 1.6 + i / 18) % 1;
          agua.setMatrixAt(i, en(x - 1.36 - 0.35 * v, 1.28 - 1.2 * v * v, 1.7 + (0.05 + 0.14 * v) * Math.sin(i * 2.4)));
        }
        agua.instanceMatrix.needsUpdate = true;
      },
    },
  };
  const ella = new Vecino(aspecto, true, barniz, faenas, azar);
  // Las de sol, solo para tomar el sol
  const oscuras = new T.Mesh(ensamblar([...veces(2, (i) => [huevo((i ? 1 : -1) * 0.068, 0.2, 0.165, 0.058, 0.042, 0.025, tono('#22201f'), {}, 9)]), bloque(0, 0.2, 0.175, 0.06, 0.015, 0.02, tono('#22201f'))]), barniz);
  ella.cabeza.add(oscuras);
  ella.trastos.push(['sol', oscuras]);
  oscuras.visible = ella.que === 'sol';
  return ella;
}
