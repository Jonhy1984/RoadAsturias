// El ciclista y su bici. El cuerpo es una marioneta: se decide dónde van cadera, hombros, manos y pies,
// y las rodillas y los codos se doblan solos lo que haga falta.
//
// Ejes: +z hacia delante, +y arriba y +x a la izquierda del ciclista. El origen está donde pisan las ruedas.
import * as T from '../terceros/three.module.min.js';
import { crearBielas, crearCuadro, crearRueda, EJE_DELANTERO, EJE_TRASERO, PEDALIER, RUEDA } from './bici.js';
import { bola, contorno, en, lamina, LETRA, pieza, tebeo, TINTA, tubo } from './piezas.js';

const V = (x, y, z) => new T.Vector3(x, y, z);

const COLORES = {
  casco: '#dcc5bc', cascoFranja: '#7f9bb0', hueco: '#20252d', maillot: '#fffdf6', negro: '#232a35', culote: '#2a303b',
  piel: '#f0bca4', barba: '#b88a70', bigote: '#855c42', labio: '#b04a45', pelo: '#5a3d2b', blanco: '#fffdf6', rojo: '#e5383b',
};

// Medidas en metros. La cabeza va grande a propósito: es un dibujo.
const BIELA = 0.17;
const SEPARACION_PIES = 0.125;
const MUSLO = 0.45;
const PIERNA = 0.45;
const BRAZO = 0.3;
const ANTEBRAZO = 0.29;
const TRONCO = 0.47;
const MANILLAR = [0.2, 1.035, 0.615]; // las manos van en las manetas

const POSTURAS = {
  sentado: { cadera: V(0, 1.05, -0.2), inclinacion: 0.92 },
  dePie: { cadera: V(0, 1.13, 0.06), inclinacion: 0.62 },
};

const mezclar = (a, b, t) => a + (b - a) * t;
const suave = (x) => x * x * (3 - 2 * x);
const limitar = (x, a, b) => Math.min(b, Math.max(a, x));

// ---------- Las piezas ----------

// El tronco va de la cadera (y = 0) a los hombros (y = TRONCO); la espalda mira a −z
const PERFIL_TRONCO = [[0.02, -0.05], [0.15, -0.045], [0.158, 0.0], [0.15, 0.06], [0.146, 0.14], [0.155, 0.28], [0.158, 0.38], [0.135, 0.46], [0.085, 0.51], [0.03, 0.53]];
const FORMA_TRONCO = { sx: 1.18, sz: 1 };

// El maillot: triángulos azules y negros, siempre los mismos
const TRIANGULOS = ['#1f74c4', '#2f8fe0', '#1a5fa8', '#1c222b', '#1c222b', '#2d3644'];
const triangulo = (x, y, z, n) => TRIANGULOS[Math.floor(Math.abs(Math.sin(n * 12.9898 + 4.1) * 43758.5453) % 1 * TRIANGULOS.length)];

/** Radio del tronco a esa altura. */
function radioTronco(y) {
  const i = Math.max(1, PERFIL_TRONCO.findIndex(([, alto]) => alto >= y));
  const [ra, ya] = PERFIL_TRONCO[i - 1];
  const [rb, yb] = PERFIL_TRONCO[i];
  return ra + ((rb - ra) * (y - ya)) / (yb - ya);
}

function crearTronco(tinta) {
  const c = COLORES;
  const torno = (desde, hasta, filas, color, gordo = 0) => {
    const puntos = Array.from({ length: filas + 1 }, (_, i) => {
      const y = desde + ((hasta - desde) * i) / filas;
      return new T.Vector2(radioTronco(y) + gordo, y);
    });
    return [new T.LatheGeometry(puntos, 20), color, en(0, 0, 0, FORMA_TRONCO)];
  };
  const tronco = pieza([
    torno(-0.05, -0.02, 1, c.negro), torno(-0.02, 0.37, 7, triangulo), torno(0.37, 0.48, 4, c.maillot), torno(0.48, 0.53, 2, c.negro),
    // Los costados, negros
    ...[-1, 1].map((lado) => [new T.CapsuleGeometry(0.03, 0.28, 3, 8), c.negro, en(0.163 * lado, 0.17, 0, { sx: 0.6, sz: 1.1 })]),
    bola(0.075, c.maillot, en(0.15, 0.44, 0)), bola(0.075, c.maillot, en(-0.15, 0.44, 0)),
    tubo([0, 0.47, 0.01], [0, 0.53, 0.025], 0.068, c.negro), tubo([0, 0.5, 0.015], [0, 0.6, 0.035], 0.055, c.piel),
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
        l.fillStyle = COLORES.rojo;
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

/** Los reflejos de las gafas: rojo en el centro, naranja y amarillo hacia los lados y verde en las esquinas de abajo. */
function espejo(x, y, z) {
  const lado = Math.min(1, Math.abs(x) / 0.15);
  const abajo = limitar((0.03 - y) / 0.06, 0, 1);
  const tono = new T.Color('#f0246a').lerp(new T.Color('#ff5a1f'), limitar(lado * 1.6 + abajo * 0.5, 0, 1));
  tono.lerp(new T.Color('#ffc928'), limitar(lado * 1.7 - 0.75 + abajo * 0.45, 0, 1));
  return tono.lerp(new T.Color('#58c26a'), limitar(lado * 1.4 + abajo - 1.55, 0, 1));
}

function crearCabeza(tinta) {
  const c = COLORES;
  const R = 0.2;
  const recto = Math.PI / 2;
  // Todo lo del casco se dibuja sobre una bola y se estira junto
  const casco = en(0, 0.062, -0.022, { gx: -0.14, sx: 1.02, sy: 0.9, sz: 1.17 });
  const enCasco = (matriz) => casco.clone().multiply(matriz);
  /** Ranura horizontal: a qué altura (ángulo desde arriba), hacia dónde mira y cuánto ocupa. */
  const ranura = (altura, centro, arco, grosor, color) => [
    new T.TorusGeometry(R * Math.sin(altura), grosor, 6, 18, arco), color,
    enCasco(en(0, R * Math.cos(altura), 0, { gx: recto }).multiply(en(0, 0, 0, { gz: centro - arco / 2 }))),
  ];
  const FRENTE = recto;
  const NUCA = -recto;
  // Trozo de cáscara de una bola: por delante, entre dos alturas
  const cascara = (radio, ancho, desde, hasta) => new T.SphereGeometry(radio, 24, 8, recto - ancho / 2, ancho, desde, hasta - desde);

  const partes = [
    bola(0.165, c.piel, en(0, 0, 0, { sy: 1.08 }), 22),
    bola(0.122, c.piel, en(0, -0.098, 0.036), 18),
    bola(0.168, c.pelo, en(0, 0.012, -0.022, { sx: 1.0, sy: 0.78 }), 20),
    bola(0.03, c.piel, en(0, -0.03, 0.172, { sy: 1.5, sz: 1.15 })),
    bola(0.036, c.piel, en(0.165, -0.025, 0)), bola(0.036, c.piel, en(-0.165, -0.025, 0)),
    // Casco: concha y borde de dentro
    [new T.SphereGeometry(R, 26, 12, 0, Math.PI * 2, 0, recto * 1.12), c.casco, casco],
    [new T.SphereGeometry(R * 0.985, 26, 4, 0, Math.PI * 2, recto * 1.08, 0.16), c.hueco, casco],
  ];
  const adornos = [
    // Barba de unos días, bigote corto y sonrisa
    [cascara(0.1245, 3.9, 1.62, 3.1), c.barba, en(0, -0.098, 0.036)],
    [new T.TorusGeometry(0.07, 0.007, 6, 14, Math.PI * 0.42), c.labio, en(0, -0.047, 0.159, { gx: -0.05, gz: Math.PI * 1.29 })],
    bola(0.013, c.bigote, en(0, -0.15, 0.144, { sx: 1.2, sy: 0.8, sz: 0.5 })),
    ...[-1, 1].map((lado) => tubo([0.008 * lado, -0.084, 0.163], [0.046 * lado, -0.091, 0.152], 0.0105, c.bigote, 8)),
    // Gafas: una sola pantalla de espejo con montura negra
    [cascara(0.183, 2.3, 1.33, 1.76), espejo, en()],
    [new T.TorusGeometry(0.179, 0.0085, 6, 26, 2.4), c.hueco, en(0, 0.043, 0, { gx: recto }).multiply(en(0, 0, 0, { gz: recto - 1.2 }))],
    [new T.TorusGeometry(0.181, 0.0065, 6, 26, 2.3), c.hueco, en(0, -0.035, 0, { gx: recto }).multiply(en(0, 0, 0, { gz: recto - 1.15 }))],
    tubo([0.166, 0.004, 0.075], [0.172, 0.008, -0.01], 0.012, c.hueco), tubo([-0.166, 0.004, 0.075], [-0.172, 0.008, -0.01], 0.012, c.hueco),
    // La franja de arriba y las rejillas del casco
    [new T.TorusGeometry(R * 0.965, 0.014, 6, 30, Math.PI * 0.86), c.cascoFranja, enCasco(en(0, 0, 0, { gy: recto, sz: 3.2 }).multiply(en(0, 0, 0, { gz: Math.PI * 0.07 })))],
    ranura(0.93, FRENTE, 1.3, 0.008, c.hueco), ranura(1.09, FRENTE, 2.1, 0.017, c.hueco),
    ranura(0.85, NUCA, 0.9, 0.011, c.hueco), ranura(1.08, NUCA, 1.3, 0.014, c.hueco), ranura(1.31, NUCA, 1.0, 0.011, c.hueco),
  ];
  for (const lado of [-1, 1]) {
    // El hueco de panal de los lados
    adornos.push(bola(0.055, c.hueco, enCasco(en(0.178 * lado, 0.07, -0.055, { gz: 0.4 * lado, sx: 0.16, sy: 0.7, sz: 1.25 })), 14));
    // Las correas, hasta la barbilla
    const camino = [[0.172, 0.0, 0.0], [0.163, -0.075, 0.03], [0.128, -0.152, 0.05], [0.068, -0.212, 0.06], [0, -0.232, 0.062]];
    for (let i = 1; i < camino.length; i += 1) {
      const [a, b] = [camino[i - 1], camino[i]].map(([x, y, z]) => [x * lado, y, z]);
      adornos.push(tubo(a, b, 0.0105, c.hueco, 6));
    }
  }
  return pieza(partes, tinta, adornos);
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

  constructor() {
    const tinta = contorno(0.011);
    const c = COLORES;
    this.bici = new T.Group();
    const tintaBici = contorno(0.009, '#0a1018');
    this.trasera = crearRueda(tintaBici, true);
    this.trasera.position.set(...EJE_TRASERO);
    this.delantera = crearRueda(tintaBici, false);
    this.delantera.position.set(...EJE_DELANTERO);
    this.bielas = crearBielas(tintaBici);
    this.bielas.position.set(...PEDALIER);
    this.bici.add(crearCuadro(tintaBici), this.trasera, this.delantera, this.bielas);

    this.pelvis = pieza([
      bola(0.15, c.culote, en(0, 0, 0, { sx: 1.12, sy: 0.92, sz: 1 }), 18),
      bola(0.09, c.culote, en(0.065, -0.05, -0.045)), bola(0.09, c.culote, en(-0.065, -0.05, -0.045)),
    ], tinta);
    this.tronco = crearTronco(tinta);
    this.cabeza = crearCabeza(tinta);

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
        tubo([0, -0.09, -0.03], [0, -0.09, 0.16], 0.018, c.negro),
      ], tinta),
      brazo: miembro(BRAZO, (m) => [
        bola(0.066, c.maillot, en(0, -m, 0)), cono(0.066, 0.058, -m, m * 0.4, c.maillot),
        cono(0.0595, 0.0585, m * 0.28, m * 0.42, '#2f8fe0'), cono(0.046, 0.042, m * 0.4, m, c.piel), bola(0.042, c.piel, en(0, m, 0)),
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
    const mano = V(MANILLAR[0] * lado, MANILLAR[1], mezclar(MANILLAR[2], MANILLAR[2] + 0.02, alzado)).applyMatrix4(this.bici.matrix);
    const flexion = doblar(hombro, mano, BRAZO, ANTEBRAZO, V((0.75 + 0.3 * alzado) * lado, -0.8, -0.35 - 0.1 * esfuerzo));
    tender(brazo, hombro, flexion);
    tender(antebrazo, flexion, mano);
  }
}
