// Papá Noel subiendo un puerto: tira él del trineo, que aquí no hay nieve, y el reno va arriba, tan a gusto.
// Ejes: +z cuesta arriba, +y arriba y +x a su izquierda.
import * as T from '../../terceros/three.module.min.js';
import { Persona } from '../../dibujo/bromas/gente.js';
import { bola, curvo, ensamblar, palo, tono } from '../../dibujo/juguete.js';
import { en, lamina, LETRA } from '../../dibujo/piezas.js';
import { esfera, limitar, mezclar, redondeo, torneado } from '../../dibujo/torno.js';
import { AMARILLO, AZUL, CARBON, MADERA, OSCURO, ROJO, VERDE, VIVOS, caja, uno } from '../adornos-piezas.js';
import { PEINADOS, barba, bigote, deCabeza } from '../aficionados-cuerpo.js';
import { COLORADO, NIEVE, partesDeGorro } from './gorro.js';
import { LADO_TRINEO, TIRA, enLaHierba } from './reparto.js';

const DELANTE = 2.35; // metros del trineo a él
const [TIRANDO, RESOPLANDO] = [4.2, 3]; // segundos
const PASO = 0.55; // metros por segundo
const RENO = tono('#a8703c');
const GOTAS = 14;

function formaTrineo() {
  const partes = [
    // Caja, con el frente en curva, y sus ribetes
    caja(0.98, 0.09, 1.75, COLORADO, en(0, 0.56, 0)), caja(0.98, 0.62, 0.08, COLORADO, en(0, 0.86, -0.86)), caja(0.98, 0.4, 0.08, COLORADO, en(0, 0.76, 0.86)),
    ...[-1, 1].flatMap((k) => [
      caja(0.08, 0.4, 1.72, COLORADO, en(k * 0.48, 0.76, 0)), palo([k * 0.48, 0.98, -0.9], [k * 0.48, 0.98, 0.9], 0.045, 0.045, AMARILLO, [0.02, 0.02]),
      // Patines, y ruedas para el asfalto
      [curvo([[k * 0.42, 0.3, -0.95], [k * 0.42, 0.28, 0], [k * 0.42, 0.3, 0.8], [k * 0.42, 0.52, 1.15], [k * 0.42, 0.78, 1.02]], () => 0.045, 18, 8), AMARILLO],
      ...[-0.62, 0.62].flatMap((z) => [
        palo([k * 0.42, 0.28, z], [k * 0.42, 0.56, z], 0.035, 0.035, MADERA), [new T.CylinderGeometry(0.24, 0.24, 0.09, 20).rotateZ(Math.PI / 2), MADERA, en(k * 0.54, 0.24, z)], [new T.CylinderGeometry(0.08, 0.08, 0.13, 12).rotateZ(Math.PI / 2), AMARILLO, en(k * 0.54, 0.24, z)],
      ]),
    ]),
    palo([-0.5, 1.17, -0.86], [0.5, 1.17, -0.86], 0.05, 0.05, AMARILLO, [0.03, 0.03]),
    // El saco y los regalos
    [torneado(0.6, 1.5, (v) => redondeo(v, 0.25, 0.1) * mezclar(0.42, 0.16, v ** 2), { vueltas: 18, anillos: 12 }), tono('#8a5a34'), en(0, 0, 0.42)], bola(0.17, tono('#8a5a34'), en(0, 1.55, 0.42), 12), palo([-0.13, 1.44, 0.42], [0.13, 1.44, 0.42], 0.12, 0.12, AMARILLO),
  ];
  for (const [x, y, z, l, color, cinta] of [[-0.27, 0.78, -0.62, 0.36, AZUL, AMARILLO], [0.28, 0.76, 0.02, 0.32, VERDE, NIEVE], [-0.3, 0.75, 0.02, 0.3, VIVOS[5], AMARILLO], [0.3, 0.78, -0.66, 0.34, NIEVE, ROJO]]) {
    partes.push(caja(l, l, l, color, en(x, y, z)), caja(l + 0.02, l + 0.02, l * 0.22, cinta, en(x, y, z)), caja(l * 0.22, l + 0.02, l + 0.02, cinta, en(x, y, z)));
  }
  // Las cuerdas, del trineo a sus manos
  for (const k of [-1, 1]) partes.push([curvo([[k * 0.42, 0.72, 1.05], [k * 0.36, 0.86, 1.7], [k * 0.27, 1.02, DELANTE + 0.3]], () => 0.016, 10, 6), OSCURO]);
  return ensamblar(partes);
}

/** El reno, sentado de espaldas a la marcha, con gafas de sol y un vaso. Mira a quien viene por detrás. */
function formaReno() {
  const claro = tono('#e8cfa6');
  const partes = [
    [esfera(0.27, 0.36, 0.25, 20, 14), RENO, en(0, 0.34, 0, { gx: 0.18 })], [esfera(0.18, 0.26, 0.1, 14, 10), claro, en(0, 0.32, 0.2, { gx: 0.18 })],
    palo([0, 0.58, 0.02], [0, 0.86, 0.06], 0.13, 0.1, RENO), [torneado(-0.05, 0.05, (v) => 0.135 * redondeo(v, 0.3, 0.3) ** 0.3, { vueltas: 16, anillos: 5 }), VERDE, en(0, 0.68, 0.03)], bola(0.045, AMARILLO, en(0, 0.64, 0.17), 10),
    // Patas estiradas hacia delante
    ...[-1, 1].flatMap((k) => [palo([k * 0.15, 0.14, 0.1], [k * 0.2, 0.18, 0.46], 0.085, 0.055, RENO), [esfera(0.062, 0.062, 0.05, 10, 7), CARBON, en(k * 0.2, 0.2, 0.49)]]),
  ];
  return ensamblar(partes);
}

function formaCabezaDeReno() {
  const claro = tono('#e8cfa6');
  return ensamblar([
    [esfera(0.17, 0.165, 0.18, 20, 14), RENO], [esfera(0.115, 0.1, 0.15, 16, 12), claro, en(0, -0.045, 0.17)], bola(0.062, ROJO, en(0, 0, 0.32), 14),
    [curvo([[-0.06, -0.085, 0.27], [0, -0.105, 0.29], [0.06, -0.085, 0.27]], () => 0.009, 8, 6), CARBON],
    palo([-0.15, 0.06, 0.13], [0.15, 0.06, 0.13], 0.016, 0.016, CARBON),
    ...[-1, 1].flatMap((k) => [
      [esfera(0.068, 0.05, 0.026, 14, 8), CARBON, en(k * 0.075, 0.055, 0.165, { gy: k * 0.3 })], [esfera(0.1, 0.045, 0.05, 10, 7), RENO, en(k * 0.22, 0.06, -0.03, { gz: k * 0.35 })],
      ...[[[k * 0.07, 0.13, -0.02], [k * 0.17, 0.32, -0.05], [k * 0.15, 0.5, -0.02]], [[k * 0.145, 0.27, -0.045], [k * 0.27, 0.34, 0], [k * 0.3, 0.44, 0.02]], [[k * 0.165, 0.38, -0.04], [k * 0.08, 0.42, 0.02], [k * 0.06, 0.5, 0.05]]]
        .map((q) => [curvo(q, (t) => 0.026 * (1 - 0.6 * t), 8, 7), tono('#d9b57c')]),
    ]),
  ]);
}

const brazoDeReno = () => ensamblar([palo([0, 0, 0], [0, 0.36, 0], 0.062, 0.045, RENO), [esfera(0.052, 0.055, 0.052, 10, 7), CARBON, en(0, 0.38, 0)]]);

const cartel = () => lamina(512, 192, (l, w, h) => {
  l.fillStyle = '#fff6dc';
  l.fillRect(0, 0, w, h);
  l.fillStyle = '#7a1c18';
  l.textAlign = 'center';
  l.font = `800 58px ${LETRA}`;
  l.fillText('EL AÑU QUE VIEN,', w / 2, 80);
  l.fillText('EN TREN', w / 2, 152);
});

export class PapaNoel {
  grupo = new T.Group();
  #sitio = null;
  #andado = 0;
  #reloj = 0;

  constructor(barniz, via) {
    this.via = via;
    this.trineo = uno(formaTrineo(), barniz);
    const placa = new T.Mesh(new T.PlaneGeometry(0.9, 0.34), new T.MeshLambertMaterial({ map: cartel() }));
    placa.position.set(0, 0.84, -0.905);
    placa.rotation.y = Math.PI;
    this.reno = new T.Group();
    this.reno.position.set(0, 0.62, -0.24);
    this.reno.rotation.y = Math.PI;
    this.cabeza = uno(formaCabezaDeReno(), barniz);
    this.cabeza.position.set(0, 0.98, 0.09);
    this.cabeza.rotation.order = 'YXZ';
    this.saludo = uno(brazoDeReno(), barniz);
    this.saludo.position.set(0.23, 0.5, 0.04);
    const copa = uno(ensamblar(brazoConVaso()), barniz);
    copa.position.set(-0.23, 0.5, 0.04);
    this.reno.add(uno(formaReno(), barniz), this.cabeza, this.saludo, copa);

    this.el = new Persona(barniz, {
      ropa: COLORADO, bajo: COLORADO, pelo: NIEVE,
      gorro: () => [...PEINADOS.corto(), ...partesDeGorro(en(0, 1.715, -0.01, { gx: -0.12 })).map((p) => deCabeza(...p.slice(0, 2), p[2])), ...barba(), ...bigote(), deCabeza(esfera(0.15, 0.17, 0.085, 14, 9), NIEVE, en(0, 1.45, 0.1))],
    });
    // La barriga, el cinto y los puños
    this.el.tronco.add(uno(ensamblar([
      [esfera(0.31, 0.31, 0.3, 24, 16), COLORADO, en(0, 1.0, 0.07)], [torneado(-0.045, 0.045, (v) => 0.318 * redondeo(v, 0.2, 0.2) ** 0.2, { vueltas: 28, anillos: 5 }), CARBON, en(0, 0.97, 0.065, { sz: 0.97 })],
      caja(0.13, 0.11, 0.04, AMARILLO, en(0, 0.97, 0.375)), [torneado(-0.05, 0.05, (v) => 0.29 * redondeo(v, 0.4, 0.4) ** 0.4, { vueltas: 28, anillos: 6 }), NIEVE, en(0, 0.75, 0.04)],
    ]), barniz));
    this.quien = new T.Group();
    this.quien.position.set(0, 0, DELANTE);
    this.quien.add(this.el.grupo);

    this.sudor = new T.InstancedMesh(esfera(0.022, 0.034, 0.022, 8, 6), new T.MeshBasicMaterial({ color: '#8fdcff' }), GOTAS);
    this.grupo.add(this.trineo, placa, this.reno, this.quien, this.sudor);
    this.grupo.rotation.order = 'YXZ';
    this.mover(0, new T.Vector3());
  }

  /** @param sitio {{ s, sentido }} el metro de la carretera del que arranca y hacia dónde sube */
  empezar(sitio) {
    this.#sitio = sitio;
    this.#andado = 0;
    this.#reloj = 0;
  }

  mover(dt, ciclista) {
    this.#reloj += dt;
    const t = this.#reloj;
    // Tira un poco, para a coger aire, y al llegar arriba del tramo ya no puede más
    const tira = t % (TIRANDO + RESOPLANDO) < TIRANDO && this.#andado < TIRA;
    if (tira) this.#andado += PASO * dt;
    const { via } = this;
    if (this.#sitio) {
      const { s, sentido } = this.#sitio;
      const aqui = s + sentido * this.#andado;
      const [cola, cabeza] = [enLaHierba(via, aqui, sentido * LADO_TRINEO), enLaHierba(via, aqui + sentido * DELANTE, sentido * LADO_TRINEO)];
      this.grupo.position.set(...cola);
      this.grupo.rotation.set(-Math.atan2(cabeza[1] - cola[1], DELANTE), via.punto(aqui).rumbo + (sentido < 0 ? Math.PI : 0), 0);
    }
    this.el.mover(dt, { anda: tira ? PASO * 1.6 : 0 });
    const acercar = (o, eje, meta) => { o.rotation[eje] += (meta - o.rotation[eje]) * (1 - Math.exp(-dt * 5)); };
    // Echado hacia delante; parado, resopla
    acercar(this.quien, 'x', tira ? 0.34 + 0.05 * Math.sin(t * 5) : 0.16 + 0.07 * Math.sin(t * 7));

    // El reno saluda y sigue con la vista a quien pasa
    const mira = this.reno.worldToLocal(ciclista.clone());
    acercar(this.cabeza, 'y', limitar(Math.atan2(mira.x, mira.z), -1.3, 1.3));
    this.cabeza.rotation.x = 0.06 * Math.sin(t * 2);
    this.saludo.rotation.z = -0.55 + 0.4 * Math.sin(t * 8);

    const gota = new T.Matrix4();
    for (let i = 0; i < GOTAS; i += 1) {
      const vuela = (t * 0.9 + i / GOTAS) % 1;
      const a = i * 2.4;
      const k = 1 - vuela * 0.5;
      gota.makeScale(k, k, k).setPosition(Math.cos(a) * (0.2 + 0.45 * vuela), 1.72 + 0.5 * vuela - 1.5 * vuela * vuela, DELANTE + 0.45 + Math.sin(a) * (0.15 + 0.4 * vuela));
      this.sudor.setMatrixAt(i, gota);
    }
    this.sudor.instanceMatrix.needsUpdate = true;
  }
}

function brazoConVaso() {
  return [
    palo([0, 0, 0], [-0.1, -0.12, 0.2], 0.062, 0.052, RENO), palo([-0.1, -0.12, 0.2], [0.02, 0.02, 0.4], 0.052, 0.042, RENO), [esfera(0.05, 0.05, 0.05, 10, 7), CARBON, en(0.02, 0.03, 0.42)],
    // Limonada con pajita
    [torneado(0, 0.17, (v) => 0.045 + 0.018 * v, { vueltas: 14, anillos: 3 }), AMARILLO, en(0.03, 0.02, 0.48)], palo([0.03, 0.1, 0.48], [0.07, 0.3, 0.46], 0.009, 0.009, ROJO),
  ];
}
