// El ciclista y su bici: un muñeco de madera torneada, con bolas en las articulaciones.
// Cada pieza es rígida y cuelga de un hueso. Se decide dónde van cadera, manos y pies, y las rodillas
// y los codos se doblan solos lo que haga falta.
//
// Ejes: +z hacia delante, +y arriba y +x a la izquierda del ciclista. El origen está donde pisan las ruedas.
import * as T from '../terceros/three.module.min.js';
import { crearBielas, crearCuadro, crearRueda, EJE_DELANTERO, EJE_TRASERO, PEDALIER, RUEDA } from './bici.js';
import { contorno } from './piezas.js';
import { esfera, estampado, lienzo, limitar, mezclar, pintar, redondeo, suave, superficie, torneado, veta } from './torno.js';

const V = (x, y, z) => new T.Vector3(x, y, z);
const LADO = V(1, 0, 0);

// Medidas en metros
const BIELA = 0.17;
const SEPARACION_PIES = 0.125;
const TOBILLO = V(0, 0.134, -0.13); // desde el eje del pedal
const MUNECA = V(0.208, 1.082, 0.57); // con la mano sobre la maneta
export const LARGO = { tronco: 0.43, muslo: 0.44, pierna: 0.42, brazo: 0.3, antebrazo: 0.305 };
export const INGLE = V(0.091, -0.009, 0.008); // desde la cadera
export const HOMBRO = V(0.196, 0.361, 0.004); // desde la cadera, a lo largo de la espalda
const CABEZA = { sitio: V(0, LARGO.tronco + 0.169, -0.06), tamano: 1.6 };

const POSTURAS = {
  sentado: { cadera: V(0, 1.0, -0.235), inclinacion: 0.74 },
  dePie: { cadera: V(0, 1.055, 0), inclinacion: 0.64 },
};

const tono = (c) => new T.Color(c);
const COLORES = {
  haya: tono('#e2b27c'), vetaHaya: tono('#b77f49'), negro: tono('#1b1e24'), culote: tono('#20242b'), turquesa: tono('#74dccb'),
  blanco: tono('#f6f3ec'), barba: tono('#6e452b'), pelo: tono('#4a3020'), guante: tono('#22262d'), suela: tono('#15181d'),
  mejilla: tono('#c26c48'), boca: tono('#b8433c'),
};
const { haya, negro, culote, turquesa, blanco } = COLORES;

// ---------- Descarga ----------

/** Trae el casco, las gafas y el logotipo. Se hace una sola vez, antes de crear al ciclista. */
export async function cargarModelo(carpeta = 'modelos/') {
  const [mallas, dibujo, logo] = await Promise.all([
    leerMallas(carpeta, 'casco'),
    new T.TextureLoader().loadAsync(`${carpeta}casco.jpg`),
    new T.ImageLoader().loadAsync(`${carpeta}trigijon.png`),
  ]);
  dibujo.colorSpace = T.SRGBColorSpace;
  dibujo.anisotropy = 8;
  return { mallas, dibujo, logo };
}

async function pedir(ruta) {
  const r = await fetch(ruta);
  if (!r.ok) throw new Error(`No se pudo descargar ${ruta} (${r.status})`);
  return r;
}

/** Las mallas de un archivo .bin, con su .json que dice dónde está cada cosa. */
export async function leerMallas(carpeta, nombre) {
  const [ficha, datos] = await Promise.all([
    pedir(`${carpeta}${nombre}.json`).then((r) => r.json()),
    pedir(`${carpeta}${nombre}.bin`).then((r) => r.arrayBuffer()),
  ]);
  return Object.fromEntries(Object.entries(ficha).map(([pieza, m]) => {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(datos, ...m.pos), 3));
    g.setAttribute('normal', new T.BufferAttribute(new Int16Array(datos, ...m.nor), 3, true));
    if (m.uv) g.setAttribute('uv', new T.BufferAttribute(new Float32Array(datos, ...m.uv), 2));
    if (m.color) g.setAttribute('color', aLineal(new Uint8Array(datos, ...m.color)));
    g.setIndex(new T.BufferAttribute(new Uint16Array(datos, ...m.tri), 1));
    return [pieza, g];
  }));
}

/** Los colores vienen como se ven en pantalla; three.js los quiere en luz lineal. */
function aLineal(bytes) {
  const colores = new T.BufferAttribute(new Float32Array(bytes.length), 3);
  const c = new T.Color();
  for (let i = 0; i < colores.count; i++) {
    c.setRGB(bytes[i * 3] / 255, bytes[i * 3 + 1] / 255, bytes[i * 3 + 2] / 255, T.SRGBColorSpace);
    colores.setXYZ(i, c.r, c.g, c.b);
  }
  return colores;
}

// ---------- Las piezas ----------

const barniz = (mas) => new T.MeshStandardMaterial({ roughness: 0.3, ...mas });
const mancha = tono('#000');

/** Madera a la vista, o pintada con la veta asomando un poco por debajo. */
function madera(color, u, v, semilla) {
  const cuanto = veta(u, v, semilla);
  return color === haya
    ? mancha.copy(haya).lerp(COLORES.vetaHaya, cuanto)
    : mancha.copy(color).multiplyScalar(1 - 0.14 * cuanto);
}

let semillas = 0;
/** Pintura a franjas: [[hasta, color], …] de abajo arriba de la pieza. */
function franjas(cortes) {
  const semilla = (semillas += 1);
  return barniz({ map: pintar(128, 256, (u, v) => madera((cortes.find(([hasta]) => v <= hasta) ?? cortes.at(-1))[1], u, v, semilla)) });
}

function pieza(hueso, geometria, material, sitio) {
  const malla = new T.Mesh(geometria, material);
  malla.castShadow = malla.receiveShadow = true;
  if (sitio) malla.position.copy(sitio);
  hueso.add(malla);
  return malla;
}

/** Un palo torneado que adelgaza de un extremo al otro, con algo de barriga. */
const palo = (desde, hasta, grueso, fino, barriga, puntas, hastaDonde = 1) => torneado(desde, hasta, (v) =>
  redondeo(v, ...puntas) * mezclar(grueso, fino, v) * (1 + barriga * Math.sin(limitar(v * hastaDonde, 0, 1) * 3.1)));

/** La lámina del maillot del TriGijón, con el degradado de puntos y el logotipo delante y detrás. */
export function laminaTrigijon(logo) {
  const [w, h] = [2048, 1024];
  const c = lienzo(w, h);
  const l = c.getContext('2d');
  const [oscuro, claro] = ['#1b1e24', '#74dccb'];
  l.fillStyle = claro;
  l.fillRect(0, 0, w, h);
  const [arriba, abajo, celda] = [h * 0.42, h * 0.72, 34];
  l.fillStyle = oscuro;
  l.fillRect(0, 0, w, (arriba + abajo) / 2);
  for (let y = arriba, fila = 0; y <= abajo; y += celda / 2, fila += 1) {
    const t = (y - arriba) / (abajo - arriba);
    const radio = celda * 0.37 * Math.sqrt(t < 0.5 ? t * 2 : (1 - t) * 2);
    l.fillStyle = t < 0.5 ? claro : oscuro;
    for (let x = fila % 2 ? celda / 2 : 0; x <= w; x += celda) {
      l.beginPath();
      l.arc(x, y, radio, 0, 7);
      l.fill();
    }
  }
  // La vuelta se pinta mirando desde dentro, así que el logotipo va del revés
  const ancho = w * 0.29;
  for (const [x, y] of [[0.25, 0.24], [0.75, 0.19]]) {
    l.save();
    l.translate(w * x, 0);
    l.scale(-1, 1);
    l.drawImage(logo, -ancho / 2, h * y, ancho, (ancho * logo.height) / logo.width);
    l.restore();
  }
  // Los bolsillos, la cremallera y el elástico
  const espalda = w * 0.75;
  l.strokeStyle = '#49b5a5';
  l.lineWidth = 5;
  l.strokeRect(espalda - w * 0.13, h * 0.8, w * 0.26, h * 0.15);
  l.beginPath();
  for (const x of [-0.043, 0.043]) {
    l.moveTo(espalda + x * w, h * 0.8);
    l.lineTo(espalda + x * w, h * 0.95);
  }
  l.stroke();
  l.fillStyle = '#0c0d10';
  l.fillRect(w * 0.25 - 3, 0, 6, h);
  l.fillStyle = oscuro;
  l.fillRect(0, h * 0.965, w, h);
  return c;
}

/** Superficie de la cabeza en una dirección: un huevo algo cuadrado. */
function cara(x, y, z) {
  const n = 2.2;
  const k = (Math.abs(x) ** n + Math.abs(y) ** n + Math.abs(z) ** n) ** (-1 / n);
  return [x * k * 0.097, y * k * (y < 0 ? 0.12 : 0.08), z * k * (z > 0 ? 0.095 : 0.098)];
}
const direccion = (u, v) => {
  const a = u * Math.PI * 2;
  const e = (v - 0.5) * Math.PI;
  return [Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)];
};

/** La cara va pintada: barba, pelo, boca y las correas del casco. */
function pintarCara(conBarba, { pelo = COLORES.pelo, correas = negro } = {}) {
  const semilla = (semillas += 1);
  // Las correas bajan de delante y de detrás de la oreja, se juntan y pasan bajo la barbilla
  const correa = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    correa.push([mezclar(1.3, 1.28, t), mezclar(0.02, -0.028, t)], [mezclar(1.86, 1.28, t), mezclar(0.01, -0.028, t)]);
  }
  for (let i = 0; i <= 40; i++) correa.push([1.28 * (1 - (i / 40) ** 1.6), mezclar(-0.028, -0.115, Math.sin((i / 40) * Math.PI / 2))]);
  const { barba, mejilla, boca } = COLORES;
  const c = tono('#000');
  return pintar(768, 512, (u, v) => {
    const [x, y, z] = cara(...direccion(u, v));
    const angulo = Math.abs(Math.atan2(x, z)); // 0 en la nariz
    const radio = Math.hypot(x, z);
    c.copy(madera(haya, u, v, semilla));
    c.lerp(mejilla, 0.35 * Math.exp(-(((angulo - 0.66) / 0.25) ** 2 + ((y + 0.026) / 0.022) ** 2)));
    // Barba corta: patillas finas, la línea de la mandíbula, la barbilla y el bigote. Las mejillas quedan a la vista
    const pelillo = 0.003 * (veta(u * 9, v * 40, 7) - 0.3);
    const linea = -0.079 + 0.03 * suave(0.3, 0.95, angulo) + 0.07 * suave(0.95, 1.2, angulo) + pelillo;
    const mandibula = (1 - suave(linea - 0.0025, linea + 0.0025, y)) * (1 - suave(1.36, 1.42, angulo));
    const caida = -0.0535 - 9 * x * x; // el bigote baja hacia las comisuras
    const bigote = z > 0 ? (1 - suave(0.0038, 0.0058, Math.abs(y - caida) + pelillo)) * (1 - suave(0.034, 0.038, Math.abs(x))) : 0;
    const comisura = z > 0 && y < -0.058 ? 1 - suave(0.0035, 0.0055, Math.abs(Math.abs(x) - 0.0365) + pelillo) : 0;
    if (conBarba) c.lerp(barba, 0.9 * Math.max(mandibula, bigote, comisura * (1 - suave(-0.06, -0.057, y))));
    c.lerp(pelo, suave(1.62, 1.7, angulo) * suave(-0.04, -0.035, y));
    const sonrisa = -0.0705 + 0.008 * (x / 0.026) ** 2;
    if (z > 0) c.lerp(boca, (1 - suave(0.0024, 0.0038, Math.abs(y - sonrisa))) * (1 - suave(0.0235, 0.0255, Math.abs(x))));
    let cerca = 1;
    if (angulo < 2 && y < 0.03) for (const [a, alto] of correa) cerca = Math.min(cerca, Math.hypot((angulo - a) * radio, y - alto));
    return c.lerp(correas, 1 - suave(0.0036, 0.0048, cerca));
  });
}

/** Las piezas de la pierna y del brazo, cada una a lo largo de su hueso. */
function crearLado(huesos, lado, pinturas) {
  const { muslo, pierna, pie, brazo, antebrazo, mano } = huesos;
  pieza(muslo, palo(0, LARGO.muslo - 0.045, 0.083, 0.059, 0.05, [0.14, 0.07]), pinturas.muslo);
  pieza(pierna, esfera(0.058), pinturas.bola);
  pieza(pierna, palo(0.045, LARGO.pierna - 0.036, 0.062, 0.041, 0.12, [0.1, 0.06], 1.5), pinturas.pierna);
  pieza(pie, esfera(0.042), pinturas.bola);
  const zapatilla = torneado(-0.055, 0.245, (v) => {
    const k = redondeo(v, 0.14, 0.22);
    return [0.058 * k * (1 + 0.1 * Math.sin(v * 3.1)), 0.046 * k * mezclar(1.12, 0.8, suave(0.4, 1, v))];
  }).rotateX(Math.PI / 2);
  pieza(pie, zapatilla, pinturas.zapatilla, V(0, -0.084, 0));

  pieza(brazo, esfera(0.065), pinturas.hombro);
  pieza(brazo, palo(0.03, LARGO.brazo - 0.034, 0.051, 0.04, 0, [0.1, 0.08]), pinturas.brazo);
  pieza(antebrazo, esfera(0.043), pinturas.bola);
  pieza(antebrazo, palo(0.034, LARGO.antebrazo - 0.02, 0.042, 0.032, 0.1, [0.1, 0.08], 1.5), pinturas.antebrazo);
  // La mano es una bola con dos dedos que agarran la maneta
  const centro = -0.008 * lado;
  pieza(mano, esfera(0.052), pinturas.guante, V(centro, -0.015, 0.048));
  for (const k of [1, -1]) {
    const dedo = torneado(0, 0.056, (v) => [0.014 * redondeo(v, 0.2, 0.25), 0.024 * redondeo(v, 0.2, 0.25)], { vueltas: 16, anillos: 10 });
    pieza(mano, dedo.rotateX(Math.PI), pinturas.guante, V(centro + 0.036 * k, -0.02, 0.066));
  }
}

// ---------- La marioneta ----------

const eje = V(0, 0, 0);
const codo = V(0, 0, 0);

/** Dónde se dobla una articulación entre «a» y «b» con huesos de esas medidas, tirando hacia «guia». */
export function doblar(a, b, largoA, largoB, guia) {
  eje.subVectors(b, a);
  const distancia = limitar(eje.length(), Math.abs(largoA - largoB) + 1e-3, largoA + largoB - 1e-3);
  eje.normalize();
  const hastaElPie = (largoA ** 2 - largoB ** 2 + distancia ** 2) / (2 * distancia);
  const fuera = Math.sqrt(Math.max(0, largoA ** 2 - hastaElPie ** 2));
  codo.copy(guia).addScaledVector(eje, -guia.dot(eje)).normalize();
  return codo.multiplyScalar(fuera).addScaledVector(eje, hastaElPie).add(a).clone();
}

/** Lleva un hueso a «sitio», con la pieza apuntando hacia «hasta» y sin retorcerse. */
export function apuntar(hueso, sitio, hasta) {
  const y = V(0, 0, 0).subVectors(hasta, sitio).normalize();
  const x = LADO.clone().addScaledVector(y, -LADO.dot(y)).normalize();
  hueso.position.copy(sitio);
  hueso.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, V(0, 0, 0).crossVectors(x, y)));
}

const NOMBRES = ['muslo', 'pierna', 'pie', 'brazo', 'antebrazo', 'mano'];

/** El casco, con su forro, a la medida de una cabeza sin agrandar. */
export function crearCasco({ mallas, dibujo }) {
  const casco = new T.Group();
  pieza(casco, mallas.casco, new T.MeshStandardMaterial({ map: dibujo, roughness: 0.45, side: T.DoubleSide }));
  pieza(casco, mallas.interior, barniz({ vertexColors: true, roughness: 0.9, side: T.DoubleSide }));
  for (const m of casco.children) {
    m.scale.set(1.09, 1.01, 1.03);
    m.position.y = 0.004;
  }
  return casco;
}

export class Ciclista {
  /** Se coloca y se inclina desde fuera, moviendo este grupo. */
  grupo = new T.Group();
  /** Cómo va ahora mismo. Cambiándolo, el mismo muñeco sirve para poner en postura a otro ciclista. */
  estado = Ciclista.quieto();
  #mangas;

  /** fase: ángulo de la biela derecha, 0 arriba y un cuarto de vuelta delante. levantado: 0 sentado, 1 de pie. */
  static quieto(fase = 0) {
    return { fase, cadencia: 0, esfuerzo: 0, levantado: 0, reloj: fase, rodado: 0 };
  }

  /**
   * @param modelo lo que devuelve cargarModelo()
   * @param traje para que no sea el del maillot negro. maillot: su tela, y en «mangas», las del hombro y el brazo. bici: su pintura, como la pide crearCuadro(), y en
   *   «llantas» las letras de las ruedas. Un rival lleva además «mallas», con el casco ligero. El resto puede llevar
   *   «casco», su dibujo; «cara», los colores del pelo y las correas; y «coleta», los del pelo y la goma.
   *   Lo que se tiñe lleva apuntado su tinte en userData
   */
  constructor(modelo, traje = null) {
    this.traje = traje;
    this.bici = new T.Group();
    const tintaBici = contorno(0.009, '#0a1018');
    this.trasera = crearRueda(tintaBici, true, traje?.bici?.llantas);
    this.trasera.position.set(...EJE_TRASERO);
    this.delantera = crearRueda(tintaBici, false, traje?.bici?.llantas);
    this.delantera.position.set(...EJE_DELANTERO);
    this.bielas = crearBielas(tintaBici);
    this.bielas.position.set(...PEDALIER);
    const cuadro = traje ? crearCuadro(tintaBici, traje.bici ?? { tubos: '#ffffff' }) : crearCuadro(tintaBici);
    cuadro.userData.tinte = 'bici';
    this.bici.add(cuadro, this.trasera, this.delantera, this.bielas);
    this.bici.traverse((o) => { if (o.isMesh && o.material.isMeshToonMaterial) o.castShadow = true; });

    this.cuerpo = new T.Group();
    this.cuerpo.rotation.order = 'YXZ';
    const hueso = () => {
      const h = new T.Group();
      h.rotation.order = 'YXZ';
      this.cuerpo.add(h);
      return h;
    };
    const pinturas = {
      bola: franjas([[1, haya]]), hombro: franjas([[1, negro]]), guante: franjas([[1, COLORES.guante]]),
      muslo: franjas([[0.76, culote], [1, haya]]),
      pierna: franjas([[0.55, haya], [0.62, blanco], [0.68, negro], [1, blanco]]),
      brazo: franjas([[0.28, negro], [0.8, turquesa], [1, haya]]),
      antebrazo: franjas([[1, haya]]),
      zapatilla: barniz({ map: pintar(256, 256, (u, v) => {
        // Tumbada sobre z, la suela es el lado que en el torno miraba hacia delante
        if (Math.sin(u * Math.PI * 2) > 0.62) return COLORES.suela;
        return Math.abs(v - 0.6) < 0.022 || Math.abs(v - 0.72) < 0.022 ? negro : blanco;
      }) }),
    };
    if (traje) {
      // La manga llega hasta el codo, para poder teñirla entera
      pinturas.hombro = traje.mangas?.hombro ?? barniz({});
      pinturas.brazo = traje.mangas?.brazo ?? barniz({});
    }
    this.#mangas = [pinturas.hombro, pinturas.brazo];
    this.lados = [1, -1].map((lado) => {
      const huesos = Object.fromEntries(NOMBRES.map((n) => [n, hueso()]));
      crearLado(huesos, lado, pinturas);
      return { lado, ...huesos };
    });
    if (traje) this.cuerpo.traverse((o) => { if (this.#mangas.includes(o.material)) o.userData.tinte = 'maillot'; });
    this.#crearTronco(hueso, modelo);
    this.#crearCabeza(hueso, modelo);
    this.grupo.add(this.bici, this.cuerpo);
    this.mover(0, {});
  }

  #crearTronco(hueso, { logo }) {
    this.pelvis = hueso();
    pieza(this.pelvis, esfera(0.165, 0.108, 0.138, 40, 26), franjas([[1, culote]]));
    this.tronco = hueso();
    const forma = torneado(-0.02, LARGO.tronco, (v) => {
      const cintura = redondeo(v, 0.16, 0.3) * (1 - 0.1 * Math.exp(-(((v - 0.16) / 0.14) ** 2)));
      return [0.165 * cintura * mezclar(0.96, 1.04, v), 0.135 * cintura];
    }, { vueltas: 48, anillos: 40 });
    pieza(this.tronco, forma, this.traje?.maillot ?? barniz({ map: estampado(laminaTrigijon(logo)) }));
    const cuello = torneado(0, 0.13, () => 0.06, { vueltas: 24, anillos: 6 }).rotateX(-0.27);
    pieza(this.tronco, cuello, franjas([[0.4, negro], [1, haya]]), V(0, 0.4, 0));
  }

  #crearCabeza(hueso, { mallas, dibujo }) {
    const { traje } = this;
    this.cabeza = hueso();
    this.cabeza.scale.setScalar(CABEZA.tamano);
    pieza(this.cabeza, superficie((u, v) => cara(...direccion(u, v)), 64, 48), barniz({ map: pintarCara(!traje, traje?.cara) }));
    pieza(this.cabeza, esfera(0.015), franjas([[1, haya]]), V(0, -0.024, 0.099));
    for (const lado of [1, -1]) pieza(this.cabeza, esfera(0.011, 0.021, 0.015), franjas([[1, haya]]), V(0.098 * lado, -0.016, -0.004));
    const { casco, lente: cristal, plastico } = traje?.mallas ?? mallas;
    if (traje?.mallas) {
      const suyo = pieza(this.cabeza, casco, barniz({ vertexColors: true, roughness: 0.45, side: T.DoubleSide }), V(0, 0.004, 0));
      suyo.scale.set(1.09, 1.01, 1.03);
      suyo.userData.tinte = 'casco';
    } else this.cabeza.add(crearCasco({ mallas, dibujo: traje?.casco ?? dibujo }));
    if (traje?.coleta) this.#crearColeta(traje.coleta);
    const lente = pieza(this.cabeza, cristal, barniz({ vertexColors: true, roughness: 0.12, side: T.DoubleSide }));
    const montura = pieza(this.cabeza, plastico, barniz({ vertexColors: true, roughness: 0.4, side: T.DoubleSide }));
    for (const m of [lente, montura]) {
      m.scale.set(1.24, 1.24, 1.02);
      m.position.set(0, 0.022, 0.005);
    }
  }

  /** Sale por debajo del casco: la goma y dos trozos de pelo, para que se doble al moverse. */
  #crearColeta({ pelo, goma }) {
    const pintura = franjas([[1, pelo]]);
    const raiz = new T.Group();
    raiz.position.set(0, -0.052, -0.098);
    const punta = new T.Group();
    punta.position.y = 0.062;
    pieza(raiz, esfera(0.021, 0.016, 0.021), franjas([[1, goma]]));
    pieza(raiz, torneado(0.004, 0.085, (v) => redondeo(v, 0.3, 0.35) * mezclar(0.025, 0.037, v)), pintura);
    pieza(punta, torneado(-0.018, 0.105, (v) => redondeo(v, 0.3, 0.12) * mezclar(0.038, 0.009, v ** 1.5)), pintura);
    raiz.add(punta);
    this.cabeza.add(raiz);
    this.coleta = { raiz, punta, vuelo: 0 };
  }

  /** Cuelga hacia atrás, el aire la levanta y se balancea al ritmo de las piernas. */
  #moverColeta(dt, metros, vaiven, golpe) {
    const { raiz, punta } = this.coleta;
    const aire = dt > 0 ? limitar(metros / dt / 14, 0, 1) : 0;
    this.coleta.vuelo = mezclar(aire, this.coleta.vuelo, Math.exp(-dt / 0.6));
    const { vuelo } = this.coleta;
    // Con 0 apuntaría hacia arriba y con π, hacia abajo
    raiz.rotation.set(-mezclar(2.3, 1.85, vuelo) + golpe * 0.07, 0, vaiven * 0.3);
    punta.rotation.set(-mezclar(0.4, 0.3, vuelo) - golpe * 0.1, 0, vaiven * 0.35);
  }

  /** Para mirar desde sus ojos: de los codos para atrás no se pinta nada, pero sigue dando sombra. */
  verDesdeDentro(dentro) {
    const ocultas = new Set(this.#mangas);
    for (const parte of [this.cabeza, this.tronco]) parte.traverse(({ material }) => material && ocultas.add(material));
    for (const m of ocultas) m.colorWrite = m.depthWrite = !dentro;
    // El gran angular encoge lo cercano: se ensancha la bici, y las manos van detrás
    this.bici.scale.x = dentro ? 1.55 : 1;
  }

  /** Pone al muñeco a reflejar lo que hay alrededor. La pista no lo lleva: es de dibujo plano. */
  barnizar(reflejos, brillo = 0.42) {
    this.cuerpo.traverse(({ material }) => {
      if (!material) return;
      material.envMap = reflejos;
      material.envMapIntensity = brillo;
    });
  }

  /** @param datos {{ metros, cadencia, vatios, dePie, giro, mareo }} giro: hacia dónde va la curva, de −1 a 1; mareo: lo mal que va, de 0 a 1 */
  mover(dt, { metros = 0, cadencia = 0, vatios = 0, dePie = false, giro = 0, mareo = 0 }) {
    const e = this.estado;
    // Por si se había bajado de la bici
    for (const parte of [this.bici, this.cuerpo]) { parte.position.set(0, 0, 0); parte.rotation.set(0, 0, 0); }
    e.reloj += dt;
    const acercar = (ahora, meta, segundos) => mezclar(meta, ahora, Math.exp(-dt / segundos));
    e.cadencia = acercar(e.cadencia, cadencia, 0.35);
    e.esfuerzo = acercar(e.esfuerzo, limitar(vatios / 350, 0, 1.3), 0.8);
    e.levantado = limitar(e.levantado + (dePie ? dt : -dt) / 0.9, 0, 1);
    const alzado = suave(0, 1, e.levantado);
    const { esfuerzo } = e;

    e.rodado += metros / RUEDA;
    this.trasera.rotation.x = this.delantera.rotation.x = e.rodado;
    if (e.cadencia > 3) e.fase += (e.cadencia / 60) * Math.PI * 2 * dt;
    else {
      // Sin pedalear, los pies se quedan a la misma altura
      const nivel = Math.PI / 2 + Math.round((e.fase - Math.PI / 2) / Math.PI) * Math.PI;
      e.fase = acercar(e.fase, nivel, 0.4);
    }
    const { fase } = e;
    this.bielas.rotation.x = fase;

    // Lo que se mueve al ritmo de las piernas crece con el esfuerzo y se apaga al dejar de pedalear
    const dando = limitar(e.cadencia / 60, 0, 1);
    const empujaDerecha = Math.sin(fase);

    // De pie, la bici se tumba hacia el lado contrario del pie que empuja y el cuerpo se queda centrado
    const vaiven = dando * mezclar(0.006 + 0.01 * esfuerzo, 0.13 + 0.05 * esfuerzo, alzado);
    this.bici.rotation.z = -vaiven * empujaDerecha;
    this.bici.updateMatrix();

    // Dos golpes por vuelta: el cuerpo cae sobre cada pedal
    const golpe = Math.cos(2 * fase - 0.5) * dando;
    const respira = Math.sin(e.reloj * mezclar(1.6, 3.2, limitar(esfuerzo, 0, 1)));
    const cadera = POSTURAS.sentado.cadera.clone().lerp(POSTURAS.dePie.cadera, alzado);
    cadera.x += -empujaDerecha * dando * 0.028 * alzado;
    cadera.y += golpe * 0.018 * alzado + Math.sin(alzado * Math.PI) * 0.02;
    const inclinacion = mezclar(POSTURAS.sentado.inclinacion, POSTURAS.dePie.inclinacion, alzado)
      + 0.1 * limitar(esfuerzo - 0.45, 0, 0.8) * (1 - alzado) + golpe * 0.02 * alzado + respira * 0.006 + 0.14 * mareo;
    const ladeo = empujaDerecha * dando * mezclar(0.012 + 0.02 * esfuerzo, 0.05, alzado);

    this.pelvis.position.copy(cadera);
    this.pelvis.rotation.set(inclinacion * 0.7, 0, ladeo * 0.8);
    this.tronco.position.copy(cadera);
    this.tronco.rotation.set(inclinacion, ladeo * 0.5, -ladeo * 0.5);
    this.pelvis.updateMatrix();
    this.tronco.updateMatrix();
    // La cabeza va por su cuenta: mira al frente, o a la salida de la curva
    this.cabeza.position.copy(CABEZA.sitio).applyMatrix4(this.tronco.matrix);
    // y con una pájara se le va para los lados
    this.cabeza.rotation.set(
      0.07 + golpe * (0.012 + 0.02 * alzado) + mareo * (0.3 + 0.12 * Math.sin(e.reloj * 1.9)),
      giro * 0.28 + mareo * 0.3 * Math.sin(e.reloj * 1.3), giro * 0.14 + mareo * 0.34 * Math.sin(e.reloj * 1.7),
    );

    if (this.coleta) this.#moverColeta(dt, metros, Math.sin(fase - 0.7) * dando * mezclar(0.45, 1, alzado), golpe);
    for (const l of this.lados) this.#moverLado(l, fase, dando, alzado, esfuerzo);
  }

  /**
   * Lo saca de la bici y lo pone en otra postura. Va siempre después de mover(), que es quien lo deja montado.
   * Todo en metros desde donde pisa la bici, menos lo del cuerpo, que va desde donde pisa él.
   * @param postura {{ sitio: [x, y, z], mira, cadera: [x, y, z], inclinacion, ladeo, cabeza: [x, y, z], pies, manos }} mira: hacia dónde, girando a la izquierda;
   *   pies: sus dos tobillos, y manos, sus dos muñecas, el izquierdo primero: [x, y, z]
   *   tumbado: 0, derecho, o 1, boca arriba con los pies en su sitio
   * @param cuanto de 0, montado, a 1, en la postura
   */
  posar({ sitio, mira, cadera, inclinacion = 0, ladeo = 0, cabeza = [0, 0, 0], pies, manos, tumbado = 0 }, cuanto) {
    const ir = (punto, meta) => punto.lerp(V(...meta), cuanto);
    const girar = (hueso, ...meta) => { for (const [i, eje] of ['x', 'y', 'z'].entries()) hueso.rotation[eje] = mezclar(hueso.rotation[eje], meta[i], cuanto); };
    this.cuerpo.position.set(...sitio).multiplyScalar(cuanto);
    this.cuerpo.rotation.set((-tumbado * cuanto * Math.PI) / 2, mira * cuanto, 0);
    ir(this.pelvis.position, cadera);
    girar(this.pelvis, inclinacion * 0.5, 0, ladeo);
    this.tronco.position.copy(this.pelvis.position);
    girar(this.tronco, inclinacion, 0, -ladeo * 0.5);
    this.pelvis.updateMatrix();
    this.tronco.updateMatrix();
    this.cabeza.position.copy(CABEZA.sitio).applyMatrix4(this.tronco.matrix);
    girar(this.cabeza, ...cabeza);
    const [plano, recto] = [new T.Quaternion(), V(0, 0, 1)];
    this.lados.forEach((l, i) => {
      ir(l.pie.position, pies[i]);
      l.pie.quaternion.slerp(plano.setFromAxisAngle(V(0, 1, 0), 0.2 * l.lado), cuanto);
      ir(l.mano.position, manos[i]);
      this.#doblarLado(l, V(0.06 * l.lado, mezclar(0.25, 0, cuanto), 1), V(mezclar(0.42, 0.75, cuanto) * l.lado, -0.9, mezclar(-0.25, -0.5, cuanto)));
      // La mano sigue la línea del antebrazo
      const brazo = V(0, 0, 0).subVectors(l.mano.position, l.antebrazo.position).normalize();
      l.mano.quaternion.slerp(plano.setFromUnitVectors(recto, brazo), cuanto);
    });
  }

  /**
   * Suelta una mano del manillar y la lleva a otro sitio, desde donde pisa la bici. Va después de mover().
   * @param cual 0 la izquierda, 1 la derecha
   */
  soltarMano(cual, sitio, cuanto) {
    const huesos = this.lados[cual];
    const { lado, mano, antebrazo } = huesos;
    mano.position.lerp(V(...sitio), cuanto);
    this.#doblarBrazo(huesos, V(mezclar(0.42, 0.9, cuanto) * lado, mezclar(-0.9, -0.5, cuanto), -0.25));
    const brazo = V(0, 0, 0).subVectors(mano.position, antebrazo.position).normalize();
    mano.quaternion.slerp(new T.Quaternion().setFromUnitVectors(V(0, 0, 1), brazo), cuanto);
  }

  /** Con el pie y la mano ya en su sitio, dobla la rodilla y el codo hacia esas guías. */
  #doblarLado(huesos, haciaRodilla, haciaCodo) {
    const { lado, muslo, pierna, pie } = huesos;
    const ingle = V(INGLE.x * lado, INGLE.y, INGLE.z).applyMatrix4(this.pelvis.matrix);
    const rodilla = doblar(ingle, pie.position, LARGO.muslo, LARGO.pierna, haciaRodilla);
    apuntar(muslo, ingle, rodilla);
    apuntar(pierna, rodilla, pie.position);
    this.#doblarBrazo(huesos, haciaCodo);
  }

  #doblarBrazo({ lado, brazo, antebrazo, mano }, haciaCodo) {
    const hombro = V(HOMBRO.x * lado, HOMBRO.y, HOMBRO.z).applyMatrix4(this.tronco.matrix);
    const flexion = doblar(hombro, mano.position, LARGO.brazo, LARGO.antebrazo, haciaCodo);
    apuntar(brazo, hombro, flexion);
    apuntar(antebrazo, flexion, mano.position);
  }

  #moverLado(huesos, fase, dando, alzado, esfuerzo) {
    const { lado, pie, mano } = huesos;
    const f = lado < 0 ? fase : fase + Math.PI;
    // Tobillo: el talón baja al empujar y sube al recoger
    const punta = mezclar(0.2, 0.2 - 0.26 * Math.sin(f - 0.35), dando) + 0.12 * alzado;
    pie.quaternion.setFromAxisAngle(LADO, punta);
    pie.position.copy(TOBILLO).applyQuaternion(pie.quaternion)
      .add(V(SEPARACION_PIES * lado, PEDALIER[1] + Math.cos(f) * BIELA, Math.sin(f) * BIELA)).applyMatrix4(this.bici.matrix);
    pie.quaternion.premultiply(this.bici.quaternion);
    mano.position.set(MUNECA.x * lado, MUNECA.y, MUNECA.z).applyMatrix4(this.bici.matrix);
    mano.quaternion.copy(this.bici.quaternion);
    this.#doblarLado(huesos, V(0.06 * lado, 0.25, 1), V((0.42 + 0.4 * alzado) * lado, -0.9, -0.25 - 0.1 * esfuerzo));
  }
}
