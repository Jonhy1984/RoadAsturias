// El ciclista y su bici. El cuerpo es una marioneta: se decide dónde van cadera, hombros, manos y pies,
// y las rodillas y los codos se doblan solos lo que haga falta.
//
// Ejes: +z hacia delante, +y arriba y +x a la izquierda del ciclista. El origen está donde pisan las ruedas.
import * as T from '../terceros/three.module.min.js';
import { bola, contorno, en, juntar, lamina, LETRA, pieza, tebeo, TINTA, tubo } from './piezas.js';

const V = (x, y, z) => new T.Vector3(x, y, z);

const COLORES = {
  cuadro: '#e5383b', casco: '#e5383b', maillot: '#ffd23f', franja: '#1f6fd1', culote: '#24466b',
  piel: '#f2b48c', goma: '#17324d', blanco: '#fffdf6', gris: '#b9c6d3', sidra: '#2f8f4e', pelo: '#6b4226',
};

// Medidas en metros. La cabeza va grande a propósito: es un dibujo.
const RUEDA = 0.34;
const EJE_TRASERO = [0, RUEDA, -0.43];
const EJE_DELANTERO = [0, RUEDA, 0.6];
const PEDALIER = [0, 0.29, 0];
const BIELA = 0.17;
const SEPARACION_PIES = 0.125;
const MUSLO = 0.45;
const PIERNA = 0.45;
const BRAZO = 0.3;
const ANTEBRAZO = 0.29;
const TRONCO = 0.47;
const MANILLAR = [0.2, 1.0, 0.56];

const POSTURAS = {
  sentado: { cadera: V(0, 1.05, -0.2), inclinacion: 0.8 },
  dePie: { cadera: V(0, 1.13, 0.06), inclinacion: 0.62 },
};

const mezclar = (a, b, t) => a + (b - a) * t;
const suave = (x) => x * x * (3 - 2 * x);
const limitar = (x, a, b) => Math.min(b, Math.max(a, x));

// ---------- Las piezas ----------

function crearCuadro(tinta) {
  const c = COLORES;
  const pipaAlta = [0, 0.92, 0.44];
  const pipaBaja = [0, 0.74, 0.5];
  const sillin = [0, 0.84, -0.17];
  const partes = [
    tubo(pipaBaja, PEDALIER, 0.036, c.cuadro), tubo(pipaAlta, sillin, 0.028, c.cuadro),
    tubo(sillin, PEDALIER, 0.03, c.cuadro), tubo(pipaAlta, pipaBaja, 0.036, c.cuadro),
    tubo(sillin, [0, 0.95, -0.195], 0.018, c.gris),
    // Sillín
    bola(0.1, c.goma, en(0, 0.965, -0.25, { sx: 0.85, sy: 0.32, sz: 0.9 })),
    tubo([0, 0.968, -0.22], [0, 0.965, -0.06], 0.026, c.goma),
    // Potencia y manillar
    tubo(pipaAlta, [0, 0.985, 0.47], 0.022, c.gris), tubo([0, 0.985, 0.47], [0, 0.99, 0.55], 0.024, c.gris),
    tubo([-0.17, 0.99, 0.55], [0.17, 0.99, 0.55], 0.018, c.goma),
    // La botella de sidra, en el sitio del bidón
    tubo([0, 0.45, 0.17], [0, 0.58, 0.28], 0.038, c.sidra), tubo([0, 0.6, 0.3], [0, 0.66, 0.352], 0.018, c.sidra),
    tubo([0, 0.67, 0.36], [0, 0.685, 0.373], 0.02, '#c98a4b'),
  ];
  for (const lado of [-1, 1]) {
    partes.push(
      tubo([0.055 * lado, RUEDA, EJE_TRASERO[2]], [0.035 * lado, PEDALIER[1], -0.05], 0.016, c.cuadro),
      tubo([0.055 * lado, RUEDA, EJE_TRASERO[2]], [0.02 * lado, 0.78, -0.17], 0.014, c.cuadro),
      tubo([0.045 * lado, 0.72, 0.5], [0.05 * lado, RUEDA, EJE_DELANTERO[2]], 0.019, c.cuadro),
      // La curva del manillar
      tubo([0.18 * lado, 0.99, 0.55], [0.2 * lado, 0.985, 0.62], 0.018, c.goma),
      tubo([0.2 * lado, 0.985, 0.62], [0.2 * lado, 0.92, 0.66], 0.018, c.goma),
      tubo([0.2 * lado, 0.92, 0.66], [0.2 * lado, 0.85, 0.6], 0.018, c.goma),
      tubo([0.2 * lado, 0.85, 0.6], [0.2 * lado, 0.85, 0.52], 0.018, c.goma),
    );
  }
  return pieza(partes, tinta);
}

function crearRueda(tinta, lenticular) {
  const girada = en(0, 0, 0, { gy: Math.PI / 2 });
  const partes = [[new T.TorusGeometry(RUEDA - 0.026, 0.026, 8, 36), COLORES.goma, girada]];
  if (lenticular) {
    // Rueda de disco a gajos, para que se vea girar
    for (let i = 0; i < 6; i += 1) {
      const gajo = new T.CylinderGeometry(0.3, 0.3, 0.03, 6, 1, false, (i * Math.PI) / 3, Math.PI / 3);
      partes.push([gajo, i % 2 ? COLORES.franja : COLORES.maillot, en(0, 0, 0, { gz: Math.PI / 2 })]);
    }
    partes.push(bola(0.045, COLORES.blanco, en()));
  } else {
    partes.push([new T.TorusGeometry(RUEDA - 0.06, 0.02, 6, 36), COLORES.maillot, girada], bola(0.035, COLORES.blanco, en()));
    for (let i = 0; i < 5; i += 1) {
      const a = (i * Math.PI * 2) / 5;
      partes.push(tubo([0, 0, 0], [0, Math.cos(a) * 0.27, Math.sin(a) * 0.27], 0.013, COLORES.blanco, 6));
    }
  }
  return pieza(partes, tinta);
}

function crearBielas(tinta) {
  const partes = [[new T.CylinderGeometry(0.085, 0.085, 0.014, 20), COLORES.gris, en(-0.06, 0, 0, { gz: Math.PI / 2 })]];
  for (const lado of [-1, 1]) {
    const y = -BIELA * lado; // la biela derecha (x negativa) apunta arriba con ángulo 0
    partes.push(
      tubo([0.07 * lado, 0, 0], [0.08 * lado, y, 0], 0.016, COLORES.goma),
      tubo([0.09 * lado, y, 0], [0.15 * lado, y, 0], 0.018, COLORES.gris),
    );
  }
  return pieza(partes, tinta);
}

// El tronco va de la cadera (y = 0) a los hombros (y = TRONCO); la espalda mira a −z
const PERFIL_TRONCO = [[0.02, -0.05], [0.15, -0.045], [0.158, 0.0], [0.15, 0.06], [0.146, 0.14], [0.155, 0.28], [0.158, 0.38], [0.135, 0.46], [0.085, 0.51], [0.03, 0.53]];
const FORMA_TRONCO = { sx: 1.18, sz: 1 };

function crearTronco(tinta) {
  const perfil = (desde, hasta) => PERFIL_TRONCO.filter(([, y]) => y >= desde && y <= hasta).map(([r, y]) => new T.Vector2(r, y));
  const torno = (desde, hasta, color) => [new T.LatheGeometry(perfil(desde, hasta), 24), color, en(0, 0, 0, FORMA_TRONCO)];
  const tronco = pieza([
    torno(-0.1, 0.14, COLORES.maillot), torno(0.14, 0.28, COLORES.franja), torno(0.28, 0.6, COLORES.maillot),
    bola(0.075, COLORES.maillot, en(0.15, 0.44, 0)), bola(0.075, COLORES.maillot, en(-0.15, 0.44, 0)),
    tubo([0, 0.48, 0.01], [0, 0.57, 0.03], 0.055, COLORES.piel),
  ], tinta);

  const dorsal = new T.Mesh(
    new T.LatheGeometry([[0.157, 0.05], [0.152, 0.14], [0.161, 0.28], [0.163, 0.32]].map(([r, y]) => new T.Vector2(r, y)), 10, Math.PI - 0.62, 1.24),
    new T.MeshToonMaterial({
      map: lamina(256, 256, (l, w, h) => {
        l.fillStyle = COLORES.blanco;
        l.fillRect(0, 0, w, h);
        l.strokeStyle = TINTA;
        l.lineWidth = 14;
        l.strokeRect(0, 0, w, h);
        l.fillStyle = TINTA;
        l.textAlign = 'center';
        l.font = `900 140px ${LETRA}`;
        l.fillText('33', w / 2, 138);
        l.fillStyle = COLORES.cuadro;
        l.font = `900 62px ${LETRA}`;
        l.fillText('¡PUXA!', w / 2, 216, 220);
      }),
      side: T.DoubleSide,
    }),
  );
  dorsal.scale.set(FORMA_TRONCO.sx, 1, FORMA_TRONCO.sz);
  tronco.add(dorsal);
  return tronco;
}

function crearCabeza(tinta) {
  const c = COLORES;
  const media = Math.PI / 2;
  const casco = new T.SphereGeometry(0.2, 22, 10, 0, Math.PI * 2, 0, media * 1.08);
  const partes = [
    bola(0.165, c.piel, en(0, 0, 0, { sy: 1.06 }), 20),
    bola(0.034, c.piel, en(0, -0.032, 0.178)),
    bola(0.036, c.piel, en(0.165, -0.03, 0)), bola(0.036, c.piel, en(-0.165, -0.03, 0)),
    [casco, c.casco, en(0, 0.06, -0.02, { gx: -0.16, sy: 0.88, sz: 1.14 })],
    // Pelo por la nuca y boca sonriente
    bola(0.168, c.pelo, en(0, 0.012, -0.02, { sx: 1.01, sy: 0.72 }), 20),
    [new T.TorusGeometry(0.075, 0.008, 6, 14, Math.PI * 0.62), TINTA, en(0, -0.045, 0.142, { gx: 0.35, gz: Math.PI * 1.19 })],
  ];
  // Las franjas del casco
  for (const x of [-0.085, 0, 0.085]) {
    const franja = new T.TorusGeometry(0.2, 0.014, 6, 18, Math.PI * 0.9);
    const encoge = Math.sqrt(1 - (x / 0.2) ** 2);
    partes.push([franja, c.blanco, en(x, 0.06, -0.02, { gx: -0.16, gy: media, sx: 1.14 * encoge, sy: 0.88 * encoge })
      .multiply(en(0, 0, 0, { gz: Math.PI * 0.05 }))]);
  }
  const cabeza = pieza(partes, tinta);
  const ojos = new T.Group();
  for (const lado of [-1, 1]) {
    const ojo = new T.Mesh(juntar([
      bola(0.042, '#ffffff', en(0, 0, 0, { sy: 1.25, sz: 0.6 })),
      bola(0.021, TINTA, en(-0.006 * lado, -0.004, 0.02, { sy: 1.25, sz: 0.6 })),
    ]), tebeo);
    ojo.position.set(0.062 * lado, 0.012, 0.15);
    ojo.rotation.y = 0.3 * lado;
    ojos.add(ojo);
  }
  cabeza.add(ojos);
  return { cabeza, ojos };
}

const miembro = (largo, partes, tinta) => {
  const malla = pieza(partes(largo / 2), tinta);
  return malla;
};

// ---------- La marioneta ----------

const eje = V(0, 0, 0);
const codo = V(0, 0, 0);
const ARRIBA = V(0, 1, 0);

/** Dónde se dobla una articulación entre «a» y «b» con huesos de esas medidas, tirando hacia «guia». */
function doblar(a, b, largoA, largoB, guia) {
  eje.subVectors(b, a);
  const distancia = limitar(eje.length(), Math.abs(largoA - largoB) + 1e-3, largoA + largoB - 1e-3);
  eje.normalize();
  const hastaElPie = (largoA ** 2 - largoB ** 2 + distancia ** 2) / (2 * distancia);
  const fuera = Math.sqrt(Math.max(0, largoA ** 2 - hastaElPie ** 2));
  codo.copy(guia).addScaledVector(eje, -guia.dot(eje)).normalize();
  return codo.multiplyScalar(fuera).addScaledVector(eje, hastaElPie).add(a).clone();
}

function tender(malla, a, b) {
  malla.position.addVectors(a, b).multiplyScalar(0.5);
  malla.quaternion.setFromUnitVectors(ARRIBA, eje.subVectors(b, a).normalize());
}

export class Ciclista {
  /** Se coloca y se inclina desde fuera, moviendo este grupo. */
  grupo = new T.Group();
  #fase = 0; // ángulo de la biela derecha: 0 arriba, un cuarto de vuelta delante
  #cadencia = 0;
  #esfuerzo = 0;
  #levantado = 0; // 0 sentado, 1 de pie
  #reloj = 0;
  #parpadeo = 2;

  constructor() {
    const tinta = contorno(0.011);
    const c = COLORES;
    this.bici = new T.Group();
    this.trasera = crearRueda(tinta, true);
    this.trasera.position.set(...EJE_TRASERO);
    this.delantera = crearRueda(tinta, false);
    this.delantera.position.set(...EJE_DELANTERO);
    this.bielas = crearBielas(tinta);
    this.bielas.position.set(...PEDALIER);
    this.bici.add(crearCuadro(tinta), this.trasera, this.delantera, this.bielas);

    this.pelvis = pieza([
      bola(0.15, c.culote, en(0, 0, 0, { sx: 1.12, sy: 0.92, sz: 1 }), 18),
      bola(0.09, c.culote, en(0.065, -0.05, -0.045)), bola(0.09, c.culote, en(-0.065, -0.05, -0.045)),
    ], tinta);
    this.tronco = crearTronco(tinta);
    const { cabeza, ojos } = crearCabeza(tinta);
    this.cabeza = cabeza;
    this.ojos = ojos;

    const cono = (r1, r2, y1, y2, color) => [new T.CylinderGeometry(r2, r1, y2 - y1, 14), color, en(0, (y1 + y2) / 2, 0)];
    // Los miembros se dibujan de «a» (abajo, −mitad) a «b» (arriba, +mitad)
    this.lados = [-1, 1].map((lado) => ({
      lado,
      muslo: miembro(MUSLO, (m) => [
        bola(0.095, c.culote, en(0, -m, 0)), cono(0.095, 0.074, -m, m * 0.45, c.culote),
        cono(0.07, 0.06, m * 0.45, m, c.piel), bola(0.06, c.piel, en(0, m, 0)),
      ], tinta),
      pierna: miembro(PIERNA, (m) => [
        bola(0.058, c.piel, en(0, -m, 0)), cono(0.055, 0.066, -m, -m * 0.4, c.piel),
        cono(0.066, 0.042, -m * 0.4, m * 0.5, c.piel), cono(0.047, 0.045, m * 0.5, m, c.blanco), bola(0.045, c.blanco, en(0, m, 0)),
      ], tinta),
      // El pie se dibuja con el tobillo en el origen y la puntera hacia delante
      pie: pieza([
        tubo([0, -0.045, -0.02], [0, -0.055, 0.15], 0.045, c.blanco), bola(0.05, c.blanco, en(0, -0.03, -0.02)),
        tubo([0, -0.09, -0.03], [0, -0.09, 0.16], 0.018, c.cuadro),
      ], tinta),
      brazo: miembro(BRAZO, (m) => [
        bola(0.066, c.maillot, en(0, -m, 0)), cono(0.066, 0.058, -m, m * 0.4, c.maillot),
        cono(0.046, 0.042, m * 0.4, m, c.piel), bola(0.042, c.piel, en(0, m, 0)),
      ], tinta),
      antebrazo: miembro(ANTEBRAZO, (m) => [
        bola(0.042, c.piel, en(0, -m, 0)), cono(0.042, 0.036, -m, m * 0.8, c.piel),
        bola(0.052, c.culote, en(0, m, 0, { sy: 1.15 })),
      ], tinta),
    }));

    this.grupo.add(this.bici, this.pelvis, this.tronco, this.cabeza);
    for (const l of this.lados) this.grupo.add(l.muslo, l.pierna, l.pie, l.brazo, l.antebrazo);
    // Con las piezas gordas basta para la sombra; el contorno no proyecta
    this.grupo.traverse((o) => { if (o.isMesh && o.material === tebeo) o.castShadow = true; });
    this.mover(0, {});
  }

  /** @param datos {{ metros, cadencia, vatios, dePie, giro }} giro: hacia dónde va la curva, de −1 a 1 */
  mover(dt, { metros = 0, cadencia = 0, vatios = 0, dePie = false, giro = 0 }) {
    this.#reloj += dt;
    const acercar = (ahora, meta, segundos) => mezclar(meta, ahora, Math.exp(-dt / segundos));
    this.#cadencia = acercar(this.#cadencia, cadencia, 0.35);
    this.#esfuerzo = acercar(this.#esfuerzo, limitar(vatios / 350, 0, 1.3), 0.8);
    this.#levantado = limitar(this.#levantado + (dePie ? dt : -dt) / 0.9, 0, 1);
    const alzado = suave(this.#levantado);
    const esfuerzo = this.#esfuerzo;

    this.trasera.rotation.x += metros / RUEDA;
    this.delantera.rotation.x += metros / RUEDA;
    if (this.#cadencia > 3) this.#fase += (this.#cadencia / 60) * Math.PI * 2 * dt;
    else {
      // Sin pedalear, los pies se quedan a la misma altura
      const nivel = Math.PI / 2 + Math.round((this.#fase - Math.PI / 2) / Math.PI) * Math.PI;
      this.#fase = acercar(this.#fase, nivel, 0.4);
    }
    const fase = this.#fase;
    this.bielas.rotation.x = fase;

    // Lo que se mueve al ritmo de las piernas crece con el esfuerzo y se apaga al dejar de pedalear
    const dando = limitar(this.#cadencia / 60, 0, 1);
    const empujaDerecha = Math.sin(fase);

    // De pie, la bici se tumba hacia el lado contrario del pie que empuja y el cuerpo se queda centrado
    const vaiven = dando * mezclar(0.006 + 0.01 * esfuerzo, 0.13 + 0.05 * esfuerzo, alzado);
    this.bici.rotation.z = -vaiven * empujaDerecha;
    this.bici.updateMatrix();

    const s = POSTURAS.sentado;
    const p = POSTURAS.dePie;
    // Dos golpes por vuelta: el cuerpo cae sobre cada pedal
    const golpe = Math.cos(2 * fase - 0.5) * dando;
    const respira = Math.sin(this.#reloj * mezclar(1.6, 3.2, limitar(esfuerzo, 0, 1)));
    const cadera = s.cadera.clone().lerp(p.cadera, alzado);
    cadera.x += -empujaDerecha * dando * 0.028 * alzado;
    cadera.y += golpe * 0.018 * alzado + Math.sin(alzado * Math.PI) * 0.02;
    const inclinacion = mezclar(s.inclinacion, p.inclinacion, alzado) + 0.12 * limitar(esfuerzo - 0.45, 0, 0.8) * (1 - alzado) + golpe * 0.02 * alzado + respira * 0.008;
    const ladeo = empujaDerecha * dando * mezclar(0.012 + 0.02 * esfuerzo, 0.05, alzado);

    this.pelvis.position.copy(cadera);
    this.pelvis.rotation.set(inclinacion * 0.6, 0, ladeo * 0.8);
    this.tronco.position.copy(cadera);
    this.tronco.rotation.set(inclinacion, ladeo * 0.6, -ladeo * 0.5, 'YXZ');
    this.tronco.updateMatrix();

    // La cabeza va por su cuenta: mira al frente, o a la salida de la curva
    const cuello = V(0, TRONCO + 0.09, 0.03).applyMatrix4(this.tronco.matrix);
    this.cabeza.position.set(cuello.x * 0.7, cuello.y + 0.135, cuello.z + 0.05);
    this.cabeza.rotation.set(0.1 + 0.16 * limitar(esfuerzo - 0.5, 0, 0.8) + golpe * 0.015 * alzado, giro * 0.28, giro * 0.14, 'YXZ');
    this.#parpadeo -= dt;
    if (this.#parpadeo < -0.13) this.#parpadeo = 2 + Math.random() * 3;
    this.ojos.scale.y = this.#parpadeo < 0 ? 0.12 : 1;

    for (const l of this.lados) this.#moverLado(l, fase, dando, alzado, esfuerzo, cadera, ladeo);
  }

  #moverLado({ lado, muslo, pierna, pie, brazo, antebrazo }, fase, dando, alzado, esfuerzo, cadera, ladeo) {
    const f = lado < 0 ? fase : fase + Math.PI;
    // Tobillo: el talón baja al empujar y sube al recoger
    const punta = mezclar(0.2, 0.2 - 0.26 * Math.sin(f - 0.35), dando) + 0.12 * alzado;
    const pedal = V(SEPARACION_PIES * lado, PEDALIER[1] + Math.cos(f) * BIELA, Math.sin(f) * BIELA);
    const tobillo = pedal.add(V(0, 0.115, -0.115).applyAxisAngle(V(1, 0, 0), punta)).applyMatrix4(this.bici.matrix);
    pie.position.copy(tobillo);
    pie.rotation.set(punta, 0, this.bici.rotation.z);

    const ingle = V(0.085 * lado, -0.02 + ladeo * 0.085 * lado, 0.02).add(cadera);
    const rodilla = doblar(ingle, tobillo, MUSLO, PIERNA, V(0.1 * lado, 0.25, 1));
    tender(muslo, ingle, rodilla);
    tender(pierna, rodilla, tobillo);

    const hombro = V(0.165 * lado, 0.43, 0.01).applyMatrix4(this.tronco.matrix);
    // Sentado, manos en la curva alta del manillar; de pie, más adelante para tirar de él
    const mano = V(MANILLAR[0] * lado, MANILLAR[1] + 0.015, mezclar(MANILLAR[2], MANILLAR[2] + 0.06, alzado)).applyMatrix4(this.bici.matrix);
    const flexion = doblar(hombro, mano, BRAZO, ANTEBRAZO, V((0.75 + 0.3 * alzado) * lado, -0.8, -0.35 - 0.1 * esfuerzo));
    tender(brazo, hombro, flexion);
    tender(antebrazo, flexion, mano);
  }
}
