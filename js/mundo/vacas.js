// Las vacas del prau: andan un poco, bajan a pastar, rumian mirando la carrera y vuelta a empezar.
// Todas comparten las mismas piezas, así que cuestan lo mismo de dibujar seis que una.
// Ejes de cada una: +z hacia delante, +y arriba y +x a su izquierda.
import * as T from '../terceros/three.module.min.js';
import { bola, curvo, ensamblar, palo, tono, tumbado, unaVez, V } from '../dibujo/juguete.js';
import { en } from '../dibujo/piezas.js';
import { esfera, limitar, mezclar, redondeo, suave, torneado } from '../dibujo/torno.js';

const PELO = { claro: tono('#c9793c'), medio: tono('#a9592a'), oscuro: tono('#6f3518') };
const MORRO = tono('#f3dcc0');
const NEGRO = tono('#22201f');
const CUERNO = tono('#f1e2c2');
const BLANCO = tono('#fffdf6');
const UBRE = tono('#eba79b');
const HIERBA = tono('#3f9b3c');
const mezcla = tono('#000');

// Medidas en metros
const CRUZ = V(0, 1.16, 0.6); // de donde sale el pescuezo
const PESCUEZO = 0.6;
const MUSLO = 0.5;
const CANA = 0.47;
const PATAS = [ // dónde nace cada una, hacia dónde dobla y cuándo le toca el paso
  { x: 0.27, z: 0.5, dobla: 1, turno: 0.25 }, { x: -0.27, z: 0.5, dobla: 1, turno: 0.75 },
  { x: 0.27, z: -0.58, dobla: -1, turno: 0 }, { x: -0.27, z: -0.58, dobla: -1, turno: 0.5 },
];
const ALTO_PATA = 0.95;
const ZANCADA = 0.66; // lo que avanza en un paso completo de las cuatro patas
const PASEO = 0.5; // metros por segundo
const RADIO = 3.4; // lo que se aleja de su sitio

// ---------- Las piezas ----------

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
    }, 40, 36), pelaje],
    [esfera(0.2, 0.15, 0.2), UBRE, en(0, 0.68, -0.32)],
  ];
  for (const x of [-1, 1]) {
    for (const z of [-0.4, -0.24]) partes.push(palo([0.085 * x, 0.6, z], [0.095 * x, 0.47, z], 0.03, 0.024, UBRE, [0.1, 0.4]));
    for (const [z, atras] of [[0.5, 0], [-0.58, 1]]) partes.push([esfera(0.15, 0.3 + 0.04 * atras, 0.2 + 0.05 * atras), pelaje, en(0.27 * x, 0.92, z)]);
  }
  return ensamblar(partes);
}

/** El pescuezo se dibuja tumbado hacia delante, desde la cruz hasta la nuca. */
const formaPescuezo = () => ensamblar([
  [tumbado(-0.3, PESCUEZO + 0.1, (v) => {
    const punta = redondeo(v, 0.3, 0.16);
    return { ancho: punta * mezclar(0.31, 0.19, v), sube: punta * mezclar(0.3, 0.2, v), baja: punta * mezclar(0.36, 0.21, v) };
  }, 32, 26), (p) => mezcla.copy(PELO.medio).lerp(PELO.oscuro, 0.75 * suave(-0.25, 0.2, p.z))],
]);

/** La cabeza cuelga de la nuca. La quijada va aparte, para que mastique. */
function formaCabeza() {
  const pelo = (p) => mezcla.copy(PELO.medio).lerp(PELO.oscuro, 0.55 * suave(0.05, -0.15, p.z)).lerp(MORRO, suave(0.345, 0.375, p.z));
  const partes = [
    [tumbado(-0.2, 0.62, (v) => {
      const punta = redondeo(v, 0.3, 0.2);
      const morro = Math.exp(-(((v - 0.86) / 0.13) ** 2));
      return { ancho: punta * (mezclar(0.255, 0.165, suave(0.25, 0.7, v)) + 0.055 * morro), sube: punta * mezclar(0.23, 0.13, suave(0.2, 0.8, v)), baja: punta * mezclar(0.21, 0.1, suave(0.3, 0.75, v)), centro: mezclar(0.02, -0.1, v) };
    }, 40, 38), pelo],
    // La boca por dentro, que asoma al masticar
    [esfera(0.15, 0.045, 0.17), tono('#6b2a2a'), en(0, -0.165, 0.42)],
    // Tupé entre los cuernos
    ...[[-0.06, 0.2, 0.08, 0.09], [0.06, 0.21, 0.08, 0.09], [0, 0.18, 0.16, 0.085]].map(([x, y, z, r]) => bola(r, PELO.oscuro, en(x, y, z), 14)),
    // Collar y cencerro
    [new T.TorusGeometry(0.235, 0.028, 8, 28), tono('#d6322f'), en(0, -0.03, -0.1, { gx: 0.35, sy: 1.12 })],
    [torneado(-0.1, 0.06, (v) => redondeo(v, 0.05, 0.4) * mezclar(0.085, 0.05, v), { vueltas: 18, anillos: 12 }), tono('#f0b62f'), en(0, -0.36, 0.0)],
    bola(0.026, NEGRO, en(0, -0.46, 0.0), 10),
  ];
  for (const x of [-1, 1]) {
    partes.push(
      [curvo([[0.14 * x, 0.15, 0], [0.32 * x, 0.2, 0.02], [0.43 * x, 0.31, 0.08], [0.41 * x, 0.46, 0.13]], (t) => 0.052 * Math.sqrt(1 - t ** 1.6 * 0.995)),
        (p) => mezcla.copy(CUERNO).lerp(NEGRO, suave(0.38, 0.42, p.y))],
      [esfera(0.15, 0.07, 0.035, 20, 12), PELO.oscuro, en(0.33 * x, 0.05, -0.04, { gz: -0.28 * x, gy: 0.25 * x })],
      [esfera(0.105, 0.042, 0.02, 18, 10), UBRE, en(0.335 * x, 0.045, -0.013, { gz: -0.28 * x, gy: 0.25 * x })],
      // Ojos grandes, con el párpado a media asta
      [esfera(0.062, 0.072, 0.045, 20, 14), BLANCO, en(0.168 * x, 0.07, 0.215, { gy: 0.75 * x })],
      [esfera(0.037, 0.046, 0.02, 18, 12), NEGRO, en(0.19 * x, 0.066, 0.249, { gy: 0.75 * x })],
      bola(0.011, BLANCO, en(0.186 * x, 0.09, 0.27), 8),
      [esfera(0.07, 0.03, 0.052, 18, 12), PELO.oscuro, en(0.166 * x, 0.137, 0.208, { gy: 0.75 * x, gz: -0.3 * x })],
      [esfera(0.026, 0.019, 0.014, 14, 10), NEGRO, en(0.075 * x, -0.045, 0.6, { gz: 0.5 * x })],
    );
  }
  return ensamblar(partes);
}

const QUIJADA = V(0, -0.13, 0.1); // la bisagra, vista desde la nuca
const formaQuijada = () => ensamblar([
  [tumbado(0, 0.47, (v) => {
    const punta = redondeo(v, 0.3, 0.24);
    return { ancho: punta * mezclar(0.14, 0.16, v), sube: 0.035 * punta, baja: 0.085 * punta, centro: -0.055 };
  }, 28, 22), (p) => mezcla.copy(PELO.medio).lerp(MORRO, suave(0.235, 0.265, p.z))],
]);

/** El bocado: unas hierbas que asoman por la boca y van menguando según las rumia. */
const formaBocado = () => ensamblar([-0.1, -0.05, 0, 0.055, 0.1].map((x, i) => [
  curvo([[x * 0.6, 0, -0.08], [x, 0.012, 0.03], [x * 1.4 + 0.01, -0.02 - 0.02 * (i % 2), 0.1], [x * 1.7, -0.1, 0.13]], (t) => 0.012 * (1 - 0.8 * t), 8, 6), HIERBA,
]));

const formaRabo = () => ensamblar([
  [curvo([[0, 0, 0], [0, 0.03, -0.09], [0, -0.2, -0.16], [0, -0.55, -0.13]], (t) => mezclar(0.04, 0.02, t)), PELO.medio],
  bola(0.045, PELO.medio, en(0, 0, 0.01), 12),
  [torneado(-0.13, 0.1, (v) => redondeo(v, 0.7, 0.3) * 0.06, { vueltas: 14, anillos: 12 }), PELO.oscuro, en(0, -0.62, -0.125)],
]);
const formaMuslo = () => ensamblar([palo([0, 0.04, 0], [0, -MUSLO, 0], 0.135, 0.085, PELO.medio), bola(0.092, PELO.medio, en(0, -MUSLO, 0), 18)]);
const formaCana = () => ensamblar([
  palo([0, 0, 0], [0, 0.1 - CANA, 0], 0.075, 0.085, PELO.claro),
  ...[-1, 1].map((d) => [torneado(0, 0.13, (v) => redondeo(v, 0.08, 0.3) * mezclar(0.075, 0.055, v), { vueltas: 14, anillos: 8 }), NEGRO, en(0.038 * d, -CANA, 0.03)]),
]);

// ---------- Una vaca ----------

const derecho = (a) => Math.atan2(Math.sin(a), Math.cos(a));

class Vaca {
  grupo = new T.Group();
  #estado = 'mira';
  #queda;
  #meta = V(0, 0, 0);
  #velocidad = 0;
  #paso = 0;
  #baja = 0; // la cabeza: 0 arriba, 1 en la hierba
  #mirada = 0;
  #bocado = 0;
  #reloj;
  #semilla;

  constructor([x, z], numero) {
    this.casa = V(x, 0, z);
    this.#semilla = numero * 7.3 + 1;
    this.#reloj = numero * 2.3;
    this.#queda = 0.5 + numero * 1.7;
    this.grupo.position.copy(this.casa);
    this.grupo.rotation.y = numero * 2.1;
    const hueso = (padre = this.grupo) => {
      const h = new T.Group();
      h.rotation.order = 'YXZ';
      padre.add(h);
      return h;
    };
    this.cuerpo = hueso();
    this.pescuezo = hueso();
    this.cabeza = hueso();
    this.quijada = hueso(this.cabeza);
    this.quijada.position.copy(QUIJADA);
    this.bocado = hueso(this.quijada);
    this.bocado.position.set(0, -0.01, 0.42);
    this.rabo = hueso(this.cuerpo);
    this.rabo.position.set(0, 1.27, -0.84);
    this.patas = PATAS.map((p) => {
      const muslo = hueso();
      const cana = hueso(muslo);
      cana.position.y = -MUSLO;
      return { ...p, muslo, cana };
    });
    this.sombra = hueso();
  }

  /** La lleva a otro prau. */
  mudar(x, z) {
    this.casa.set(x, 0, z);
    this.grupo.position.copy(this.casa);
    this.#estado = 'mira';
    this.#velocidad = 0;
  }

  #azar(min, max) {
    this.#semilla = (this.#semilla * 9301 + 49297) % 233280;
    return mezclar(min, max, this.#semilla / 233280);
  }

  /** Lo que toca hacer cuando acaba con lo de ahora. */
  #siguiente() {
    const antes = this.#estado;
    if (antes === 'anda') {
      this.#estado = 'pasta';
      this.#queda = this.#azar(6, 13);
    } else if (antes === 'pasta' && this.#azar(0, 1) < 0.55) {
      // Con la boca llena, levanta la cabeza a ver quién pasa
      this.#estado = 'mira';
      this.#bocado = 1;
      this.#queda = this.#azar(4, 8);
    } else {
      this.#estado = 'anda';
      this.#queda = 9;
      const a = this.#azar(0, Math.PI * 2);
      const lejos = RADIO * Math.sqrt(this.#azar(0.05, 1));
      this.#meta.set(this.casa.x + Math.sin(a) * lejos, 0, this.casa.z + Math.cos(a) * lejos);
    }
  }

  mover(dt, ciclista) {
    const { position, rotation } = this.grupo;
    this.#reloj += dt;
    this.#queda -= dt;
    const [dx, dz] = [this.#meta.x - position.x, this.#meta.z - position.z];
    const anda = this.#estado === 'anda';
    if (this.#queda <= 0 || (anda && Math.hypot(dx, dz) < 0.5)) this.#siguiente();

    // Anda despacio, girando poco a poco hacia donde ha visto hierba
    const desvio = derecho(Math.atan2(dx, dz) - rotation.y);
    const prisa = anda ? PASEO * mezclar(1, 0.35, Math.min(1, Math.abs(desvio) / 1.5)) : 0;
    this.#velocidad += (prisa - this.#velocidad) * Math.min(1, dt * 3);
    const ritmo = this.#velocidad / PASEO;
    if (anda) rotation.y += limitar(desvio, -0.7 * dt, 0.7 * dt) * Math.min(1, ritmo * 2);
    position.x += Math.sin(rotation.y) * this.#velocidad * dt;
    position.z += Math.cos(rotation.y) * this.#velocidad * dt;
    this.#paso = (this.#paso + (this.#velocidad * dt) / ZANCADA) % 1;
    this.#moverPatas(limitar(ritmo * 1.4, 0, 1));
    this.#moverCabeza(dt, ciclista, ritmo);

    const mosca = 0.4 + 0.6 * Math.max(0, Math.sin(this.#reloj * 0.5));
    this.rabo.rotation.z = 0.35 * Math.sin(this.#reloj * 2.1) * mosca;
  }

  /** Cada pata apoya siete décimas partes del paso y las otras tres va por el aire. */
  #moverPatas(ganas) {
    const vaiven = Math.sin(this.#paso * Math.PI * 4);
    const cadera = ALTO_PATA - 0.012 * ganas;
    this.cuerpo.position.y = 0.012 * ganas * vaiven;
    this.cuerpo.rotation.z = 0.02 * ganas * Math.sin(this.#paso * Math.PI * 2);
    for (const { x, z, dobla, turno, muslo, cana } of this.patas) {
      const t = (this.#paso + turno) % 1;
      const alcance = ZANCADA * 0.35 * ganas;
      const aire = limitar((t - 0.7) / 0.3, 0, 1);
      const adelante = t < 0.7 ? mezclar(alcance, -alcance, t / 0.7) : mezclar(-alcance, alcance, suave(0, 1, aire));
      const alto = 0.1 * ganas * Math.sin(aire * Math.PI);
      const lejos = Math.min(Math.hypot(adelante, cadera - alto), MUSLO + CANA - 0.002);
      const rumbo = Math.atan2(adelante, cadera - alto);
      const arriba = rumbo + dobla * Math.acos((MUSLO ** 2 + lejos ** 2 - CANA ** 2) / (2 * MUSLO * lejos));
      const abajo = Math.atan2(Math.sin(rumbo) * lejos - Math.sin(arriba) * MUSLO, Math.cos(rumbo) * lejos - Math.cos(arriba) * MUSLO);
      muslo.position.set(x, cadera, z);
      muslo.rotation.x = -arriba;
      cana.rotation.x = arriba - abajo;
    }
  }

  #moverCabeza(dt, ciclista, ritmo) {
    const { position, rotation } = this.grupo;
    const r = this.#reloj;
    const pasta = this.#estado === 'pasta';
    const mira = this.#estado === 'mira';
    this.#baja += ((pasta ? 1 : 0.22 * (1 - Number(mira))) - this.#baja) * Math.min(1, dt * 1.7);
    const baja = suave(0, 1, this.#baja);
    // Mirando sigue la carrera; pastando barre la hierba de lado a lado
    let hacia = 0;
    if (mira) hacia = limitar(derecho(Math.atan2(ciclista.x - position.x, ciclista.z - position.z) - rotation.y), -1.5, 1.5);
    if (pasta) hacia = 0.45 * Math.sin(r * 0.55);
    this.#mirada += (hacia - this.#mirada) * Math.min(1, dt * 2.5);

    const tiron = pasta ? baja * Math.max(0, Math.sin(r * 3.1)) ** 6 : 0; // arranca la hierba de un tirón
    const cabeceo = 0.04 * ritmo * Math.sin(this.#paso * Math.PI * 4);
    this.pescuezo.position.copy(CRUZ);
    this.pescuezo.rotation.set(mezclar(-0.88, 1.1, baja) + cabeceo - 0.09 * tiron, this.#mirada * 0.35, 0);
    this.pescuezo.updateMatrix();
    this.cabeza.position.set(0, 0, PESCUEZO).applyMatrix4(this.pescuezo.matrix);
    this.cabeza.rotation.set(mezclar(0.1, 1.08, baja) + cabeceo - 0.16 * tiron, this.#mirada, 0.03 * Math.sin(r * 1.1));

    // Rumia: abre, cierra y desplaza la quijada a un lado
    const mastica = pasta || mira ? 1 : 0.25;
    this.quijada.rotation.set((0.1 + 0.1 * Math.sin(r * 6.2)) * mastica, 0.09 * mastica * Math.cos(r * 6.2), 0);
    this.#bocado = Math.max(0, this.#bocado - dt / 7);
    this.bocado.scale.setScalar(Math.max(0.0001, Math.min(1, this.#bocado * 1.6)));
  }
}

// ---------- El rebaño ----------

/** Las piezas de una vaca, en el orden en que se montan abajo. */
const piezas = unaVez(() => [formaCuerpo, formaPescuezo, formaCabeza, formaQuijada, formaBocado, formaRabo, formaMuslo, formaCana].map((forma) => forma()));

/** @param sitios [x, z, si lleva casco] */
export function crearRebano(sitios, barniz, sombra, casco) {
  const grupo = new T.Group();
  const vacas = sitios.map((sitio, i) => new Vaca(sitio, i));
  vacas.forEach((vaca, i) => {
    if (sitios[i][2] && casco) {
      const suyo = casco();
      suyo.scale.setScalar(2.35);
      suyo.position.set(0, 0.1, 0.05);
      suyo.rotation.x = -0.12;
      vaca.cabeza.add(suyo);
    }
    grupo.add(vaca.grupo);
  });
  const mancha = new T.CircleGeometry(1, 24).rotateX(-Math.PI / 2).applyMatrix4(en(0, 0.012, 0, { sx: 0.52, sz: 1.1 }));
  const [cuerpo, pescuezo, cabeza, quijada, bocado, rabo, muslo, cana] = piezas();
  const tandas = [
    [cuerpo, (v) => [v.cuerpo]], [pescuezo, (v) => [v.pescuezo]], [cabeza, (v) => [v.cabeza]],
    [quijada, (v) => [v.quijada]], [bocado, (v) => [v.bocado]], [rabo, (v) => [v.rabo]],
    [muslo, (v) => v.patas.map((p) => p.muslo)], [cana, (v) => v.patas.map((p) => p.cana)],
    [mancha, (v) => [v.sombra], sombra],
  ].map(([forma, cuales, material = barniz]) => {
    const huesos = vacas.flatMap(cuales);
    const malla = new T.InstancedMesh(forma, material, huesos.length);
    malla.frustumCulled = false; // se mueven, y three.js no vuelve a medir dónde están
    grupo.add(malla);
    return { malla, huesos };
  });

  function mover(dt, ciclista) {
    for (const vaca of vacas) {
      vaca.mover(dt, ciclista);
      vaca.grupo.updateMatrixWorld(true);
    }
    for (const { malla, huesos } of tandas) {
      huesos.forEach((h, i) => malla.setMatrixAt(i, h.matrixWorld));
      malla.instanceMatrix.needsUpdate = true;
    }
  }
  return { grupo, mover, mudar: (nuevos) => vacas.forEach((vaca, i) => vaca.mudar(...nuevos[i])) };
}
