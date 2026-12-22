// El ciclista y su bici. El cuerpo es una malla humana con esqueleto: se decide dónde van cadera, manos y pies,
// y las rodillas, los codos y la espalda se doblan solos lo que haga falta.
//
// La malla parte de una persona de Microsoft Rocketbox (licencia MIT) y está en la carpeta «modelos», ya vestida.
// Ejes: +z hacia delante, +y arriba y +x a la izquierda del ciclista. El origen está donde pisan las ruedas.
import * as T from '../terceros/three.module.min.js';
import { crearBielas, crearCuadro, crearRueda, EJE_DELANTERO, EJE_TRASERO, PEDALIER, RUEDA } from './bici.js';
import { contorno } from './piezas.js';

const V = (x, y, z) => new T.Vector3(x, y, z);

// Medidas en metros. Las del cuerpo se leen de la malla.
const BIELA = 0.17;
const SEPARACION_PIES = 0.125;
const MANETA = [0.2, 1.05, 0.655]; // donde apoya la palma

const POSTURAS = {
  sentado: { cadera: V(0, 1.028, -0.25), inclinacion: 0.88 },
  dePie: { cadera: V(0, 1.06, 0.03), inclinacion: 0.7 },
};
// Cuánto se inclina cada tramo de la espalda respecto a la inclinación general: la espalda se curva
const CURVA = { pelvis: 0.74, cintura: 0.98, pecho: 1.12, alto: 1.22, cuello: 0.72 };

const mezclar = (a, b, t) => a + (b - a) * t;
const suave = (x) => x * x * (3 - 2 * x);
const limitar = (x, a, b) => Math.min(b, Math.max(a, x));

// ---------- El modelo ----------

const MATERIALES = {
  casco: { roughness: 0.32, metalness: 0.12 },
  interior: { roughness: 0.9 },
  lente: { roughness: 0.08, metalness: 0.45 },
  plastico: { roughness: 0.4 },
  tela: { roughness: 0.9 },
  zapato: { roughness: 0.38 },
};

/** Descarga la malla y sus dibujos. Se hace una sola vez, antes de crear al ciclista. */
export async function cargarModelo(carpeta = 'modelos/') {
  const pedir = async (nombre) => {
    const r = await fetch(carpeta + nombre);
    if (!r.ok) throw new Error(`No se pudo descargar ${nombre} (${r.status})`);
    return r;
  };
  const lector = new T.TextureLoader();
  const foto = async (nombre, color = false) => {
    const t = await lector.loadAsync(carpeta + nombre);
    t.anisotropy = 8;
    if (color) t.colorSpace = T.SRGBColorSpace;
    return t;
  };
  // De cada parte del cuerpo: su color, su relieve fino y lo mate que es cada zona
  const pielDe = async (parte) => {
    const [map, normalMap, roughnessMap] = await Promise.all([foto(`${parte}.jpg`, true), foto(`${parte}_n.jpg`), foto(`${parte}_r.jpg`)]);
    return new T.MeshStandardMaterial({ map, normalMap, roughnessMap });
  };
  const [ficha, datos, casco, rostro, cuerpo] = await Promise.all([
    pedir('ciclista.json').then((r) => r.json()),
    pedir('ciclista.bin').then((r) => r.arrayBuffer()),
    foto('casco.jpg', true), pielDe('rostro'), pielDe('cuerpo'),
  ]);
  const pieles = { rostro, cuerpo };
  const mallas = ficha.mallas.map((m) => {
    const g = new T.BufferGeometry();
    const poner = (nombre, trozo, Tipo, cuantos, normalizado = false) => trozo && g.setAttribute(nombre, new T.BufferAttribute(new Tipo(datos, ...trozo), cuantos, normalizado));
    poner('position', m.pos, Float32Array, 3);
    poner('normal', m.nor, Int16Array, 3, true);
    poner('uv', m.uv, Float32Array, 2);
    poner('color', m.color, Uint8Array, 3, true);
    poner('skinIndex', m.hue, Uint8Array, 4);
    poner('skinWeight', m.pes, Uint8Array, 4, true);
    g.setIndex(new T.BufferAttribute(new Uint16Array(datos, ...m.tri), 1));
    if (m.color) aLineal(g.attributes.color);
    const material = pieles[m.material]
      ?? new T.MeshStandardMaterial({ vertexColors: Boolean(m.color), map: m.uv ? casco : null, side: T.DoubleSide, ...MATERIALES[m.material] });
    return { nombre: m.material, geometria: g, material };
  });
  const vector = ([clave, v]) => [clave, V(...v)];
  return {
    mallas,
    huesos: ficha.huesos,
    pares: ficha.pares,
    juntas: Object.fromEntries(Object.entries(ficha.juntas).map(vector)),
    manos: Object.fromEntries(Object.entries(ficha.manos).map(vector)),
  };
}

/** Los colores vienen como se ven en pantalla; three.js los quiere en luz lineal. */
function aLineal(colores) {
  const c = new T.Color();
  for (let i = 0; i < colores.count; i++) {
    c.fromBufferAttribute(colores, i).convertSRGBToLinear();
    colores.setXYZ(i, c.r, c.g, c.b);
  }
}

// ---------- La marioneta ----------

const eje = V(0, 0, 0);
const codo = V(0, 0, 0);
const UNO = V(1, 1, 1);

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

/** Una base con «largo» como eje y «bisagra» de lado: sirve para girar un hueso sin retorcerlo. */
function base(largo, bisagra) {
  const y = largo.clone().normalize();
  const x = bisagra.clone().addScaledVector(y, -bisagra.dot(y)).normalize();
  return new T.Matrix4().makeBasis(x, y, V(0, 0, 0).crossVectors(x, y));
}
const giroEntre = (reposo, meta) => new T.Quaternion().setFromRotationMatrix(meta.multiply(reposo.clone().transpose()));

export class Ciclista {
  /** Se coloca y se inclina desde fuera, moviendo este grupo. */
  grupo = new T.Group();
  #fase = 0; // ángulo de la biela derecha: 0 arriba, un cuarto de vuelta delante
  #cadencia = 0;
  #esfuerzo = 0;
  #levantado = 0; // 0 sentado, 1 de pie
  #reloj = 0;
  #juntas;
  #pares;
  #huesos = {};
  #giros = {};
  #sitios = {};

  /** @param modelo lo que devuelve cargarModelo() */
  constructor(modelo) {
    this.bici = new T.Group();
    const tintaBici = contorno(0.009, '#0a1018');
    this.trasera = crearRueda(tintaBici, true);
    this.trasera.position.set(...EJE_TRASERO);
    this.delantera = crearRueda(tintaBici, false);
    this.delantera.position.set(...EJE_DELANTERO);
    this.bielas = crearBielas(tintaBici);
    this.bielas.position.set(...PEDALIER);
    this.bici.add(crearCuadro(tintaBici), this.trasera, this.delantera, this.bielas);
    this.bici.traverse((o) => { if (o.isMesh && o.material.isMeshToonMaterial) o.castShadow = true; });

    // Los huesos van sueltos: cada uno lleva directamente de la postura de reposo a la de ahora
    const huesos = modelo.huesos.map((nombre) => {
      const h = new T.Bone();
      h.matrixAutoUpdate = false;
      this.#huesos[nombre] = h;
      return h;
    });
    const esqueleto = new T.Skeleton(huesos, huesos.map(() => new T.Matrix4()));
    this.cuerpo = new T.Group();
    this.cuerpo.add(...huesos);
    for (const m of modelo.mallas) {
      const malla = new T.SkinnedMesh(m.geometria, m.material);
      malla.name = m.nombre;
      malla.bind(esqueleto, new T.Matrix4());
      malla.frustumCulled = false; // su caja es la de la postura de reposo, no la de ahora
      malla.castShadow = malla.receiveShadow = true;
      this.cuerpo.add(malla);
    }
    this.grupo.add(this.bici, this.cuerpo);

    this.#pares = modelo.pares;
    const j = this.#juntas = modelo.juntas;
    const entre = (a, b) => V(0, 0, 0).subVectors(j[b], j[a]);
    this.lados = [['L', 1], ['R', -1]].map(([s, lado]) => {
      const brazo = entre(`brazo${s}`, `antebrazo${s}`);
      const antebrazo = entre(`antebrazo${s}`, `mano${s}`);
      const muslo = entre(`muslo${s}`, `pierna${s}`);
      const pierna = entre(`pierna${s}`, `pie${s}`);
      const bisagra = V(0, 0, 0).crossVectors(brazo, antebrazo);
      const mano = V(0, 0, 0).subVectors(modelo.manos[`nudillo${s}`], j[`mano${s}`]);
      return {
        s, lado,
        largo: { brazo: brazo.length(), antebrazo: antebrazo.length(), muslo: muslo.length(), pierna: pierna.length(), mano: mano.length() },
        reposo: {
          brazo: base(brazo, bisagra), antebrazo: base(antebrazo, bisagra), mano: base(mano, modelo.manos[`palma${s}`]),
          muslo: base(muslo, V(1, 0, 0)), pierna: base(pierna, V(1, 0, 0)),
        },
      };
    });
    this.mover(0, {});
  }

  /** Pone el hueso: su junta va a «sitio» y gira «giro» desde la postura de reposo. */
  #poner(nombre, sitio, giro) {
    this.#sitios[nombre] = sitio;
    this.#giros[nombre] = giro;
    const vuelta = this.#juntas[nombre].clone().negate().applyQuaternion(giro).add(sitio);
    this.#huesos[nombre].matrix.compose(vuelta, giro, UNO);
    this.#huesos[nombre].matrixWorldNeedsUpdate = true;
  }

  /** Dónde queda la junta «nombre» si va pegada al hueso «padre». */
  #junta(nombre, padre) {
    return this.#juntas[nombre].clone().sub(this.#juntas[padre]).applyQuaternion(this.#giros[padre]).add(this.#sitios[padre]);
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
    const inclinacion = mezclar(s.inclinacion, p.inclinacion, alzado) + 0.12 * limitar(esfuerzo - 0.45, 0, 0.8) * (1 - alzado) + golpe * 0.02 * alzado + respira * 0.006;
    const ladeo = empujaDerecha * dando * mezclar(0.012 + 0.02 * esfuerzo, 0.05, alzado);

    const girar = (x, y, z) => new T.Quaternion().setFromEuler(new T.Euler(x, y, z, 'YXZ'));
    this.#poner('pelvis', cadera, girar(inclinacion * CURVA.pelvis, 0, ladeo * 0.8));
    this.#poner('cintura', this.#junta('cintura', 'pelvis'), girar(inclinacion * CURVA.cintura, ladeo * 0.3, ladeo * 0.2));
    this.#poner('pecho', this.#junta('pecho', 'cintura'), girar(inclinacion * CURVA.pecho, ladeo * 0.5, -ladeo * 0.4));
    this.#poner('alto', this.#junta('alto', 'pecho'), girar(inclinacion * CURVA.alto, ladeo * 0.6, -ladeo * 0.5));
    this.#poner('cuello', this.#junta('cuello', 'alto'), girar(inclinacion * CURVA.cuello, giro * 0.14, giro * 0.07));
    // La cabeza va por su cuenta: mira al frente, o a la salida de la curva
    this.#poner('cabeza', this.#junta('cabeza', 'cuello'), girar(0.12 + 0.16 * limitar(esfuerzo - 0.5, 0, 0.8) + golpe * 0.015 * alzado, giro * 0.28, giro * 0.14));

    for (const l of this.lados) this.#moverLado(l, fase, dando, alzado, esfuerzo);
    // Cada articulación reparte su giro en tres pasos, para que la carne no se estrangule
    for (const [padre, hijo] of this.#pares) {
      for (const k of [1, 2, 3]) this.#poner(`paso${k}${hijo}`, this.#sitios[hijo], this.#giros[padre].clone().slerp(this.#giros[hijo], k / 4));
    }
  }

  #moverLado({ s, lado, largo, reposo }, fase, dando, alzado, esfuerzo) {
    const f = lado < 0 ? fase : fase + Math.PI;
    const deLaBici = this.bici.quaternion;
    // Tobillo: el talón baja al empujar y sube al recoger
    const punta = mezclar(0.2, 0.2 - 0.26 * Math.sin(f - 0.35), dando) + 0.12 * alzado;
    const pedal = V(SEPARACION_PIES * lado, PEDALIER[1] + Math.cos(f) * BIELA, Math.sin(f) * BIELA);
    const giroPie = new T.Quaternion().setFromAxisAngle(V(1, 0, 0), punta);
    const tobillo = pedal.add(V(0, 0.112, -0.118).applyQuaternion(giroPie)).applyMatrix4(this.bici.matrix);
    this.#poner(`pie${s}`, tobillo, giroPie.premultiply(deLaBici));

    const ingle = this.#junta(`muslo${s}`, 'pelvis');
    const rodilla = doblar(ingle, tobillo, largo.muslo, largo.pierna, V(0.04 * lado, 0.25, 1));
    const muslo = V(0, 0, 0).subVectors(rodilla, ingle);
    const pierna = V(0, 0, 0).subVectors(tobillo, rodilla);
    const bisagraPierna = V(0, 0, 0).crossVectors(pierna, muslo).normalize().lerp(V(1, 0, 0), 0.3);
    this.#poner(`muslo${s}`, ingle, giroEntre(reposo.muslo, base(muslo, bisagraPierna)));
    this.#poner(`pierna${s}`, rodilla, giroEntre(reposo.pierna, base(pierna, bisagraPierna)));

    // El hombro se adelanta al estirarse hacia el manillar
    const clavicula = new T.Quaternion().setFromEuler(new T.Euler(0, -0.24 * lado, -0.1 * lado)).premultiply(this.#giros.alto);
    this.#poner(`clavicula${s}`, this.#junta(`clavicula${s}`, 'alto'), clavicula);
    const hombro = this.#junta(`brazo${s}`, `clavicula${s}`);
    // La mano rodea la maneta: los nudillos hacia delante y la palma hacia dentro y abajo
    const dedos = V(-0.12 * lado, 0.02, 1).normalize();
    const palma = V(-0.72 * lado, -0.69, 0);
    const mano = V(MANETA[0] * lado, MANETA[1], MANETA[2]).addScaledVector(dedos, -0.07).addScaledVector(palma, -0.035).applyMatrix4(this.bici.matrix);
    dedos.applyQuaternion(deLaBici);
    palma.applyQuaternion(deLaBici);
    const flexion = doblar(hombro, mano, largo.brazo, largo.antebrazo, V((0.38 + 0.4 * alzado) * lado, -0.9, -0.3 - 0.1 * esfuerzo));
    const brazo = V(0, 0, 0).subVectors(flexion, hombro);
    const antebrazo = V(0, 0, 0).subVectors(mano, flexion);
    const bisagraBrazo = V(0, 0, 0).crossVectors(brazo, antebrazo);
    this.#poner(`brazo${s}`, hombro, giroEntre(reposo.brazo, base(brazo, bisagraBrazo)));
    this.#poner(`antebrazo${s}`, flexion, giroEntre(reposo.antebrazo, base(antebrazo, bisagraBrazo)));
    this.#poner(`mano${s}`, mano, giroEntre(reposo.mano, base(dedos, palma)));
  }
}
