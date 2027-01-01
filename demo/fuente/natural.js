// Las luces del día: mañana, tarde dorada y lluvia. Cada una con su sol, sus colores y su foto de cielo, que se descarga la primera vez que se pide.
import * as T from '../../js/terceros/three.module.min.js';

const CAPAS = 9;
/** De dónde viene el sol: por la mañana, casi del sur; por la tarde, bajo y del suroeste. Los mismos números van en modelo/paisaje.py. */
const [MANANA, TARDE] = [{ giro: 0.42, alto: 0.56 }, { giro: -0.72, alto: 0.17 }];

/**
 * sol, cielo y suelo: color y fuerza. aire: el color de lo lejano a la sombra y hacia el sol. turbio: cuánto se pierde por metro. bruma: densidad de la niebla del valle.
 * nubes: cuánto cielo tapan, de 0 a 1. encendido: lo que lucen ventanas y farolas. apaga: cuánto se rebaja el blanco del cielo. color: levantar negros, tinte de sombras y de luces, y contraste
 */
export const LUCES = {
  manana: { nombre: 'Mañana', foto: 'cielo', de: MANANA, sol: ['#fff0d8', 5.6], cielo: ['#bfd6f4', 2.1], suelo: ['#8a8c66', 1.25], niebla: '#c3d2de', fuerza: 0.00014, aire: [[0.42, 0.56, 0.74], [0.55, 0.48, 0.36]], turbio: 0.000075, bruma: 0.0009, nubes: 0.46, encendido: 0.10, color: { sombras: [0.99, 1.0, 1.025], luces: [1.03, 1.005, 0.96], contraste: 1.05 } },
  tarde: { nombre: 'Tarde dorada', foto: 'cielo_tarde', de: TARDE, sol: ['#ffab5c', 5.4], cielo: ['#acb8d8', 1.75], suelo: ['#8d7255', 0.95], niebla: '#d9b394', fuerza: 0.00016, aire: [[0.42, 0.42, 0.52], [1.25, 0.62, 0.24]], turbio: 0.00011, bruma: 0.0017, nubes: 0.52, encendido: 1, color: { sombras: [0.95, 0.985, 1.08], luces: [1.07, 1.0, 0.90], contraste: 1.08 } },
  lluvia: { nombre: 'Lluvia', foto: 'cielo_lluvia', sol: ['#dfe6ee', 0.45], cielo: ['#c0cad6', 1.75], suelo: ['#6f7465', 0.95], niebla: '#98a3ad', fuerza: 0.0005, aire: [[0.33, 0.37, 0.42], [0.02, 0.02, 0.02]], turbio: 0.00032, bruma: 0.0034, nubes: 1, encendido: 0.8, color: { sombras: [0.96, 1.0, 1.05], luces: [0.98, 1.0, 1.015], contraste: 1.1 } },
};

const traer = async (ruta) => {
  const r = await fetch(ruta);
  if (!r.ok) throw new Error(`No se pudo descargar ${ruta} (${r.status})`);
  return createImageBitmap(await r.blob(), { colorSpaceConversion: 'none' });
};

/** El cielo va en una lámina redonda: girarla es girar el cielo, para que el sol de la foto caiga donde alumbra el nuestro. */
function girar(foto, giro) {
  const { width: w, height: h } = foto;
  const lienzo = Object.assign(document.createElement('canvas'), { width: w, height: h });
  const l = lienzo.getContext('2d');
  l.translate(w / 2, h / 2);
  l.rotate(giro);
  l.drawImage(foto, -w / 2, -h / 2);
  return lienzo;
}

/** Una tira de fotos, una debajo de otra, a una pila de láminas. De una en una, que el lienzo entero no cabe en todos los móviles. */
function apilar(foto) {
  const n = foto.width;
  const lienzo = Object.assign(document.createElement('canvas'), { width: n, height: n });
  const l = lienzo.getContext('2d', { willReadFrequently: true });
  const datos = new Uint8Array(n * n * 4 * CAPAS);
  for (let k = 0; k < CAPAS; k += 1) {
    l.drawImage(foto, 0, k * n, n, n, 0, 0, n, n);
    datos.set(l.getImageData(0, 0, n, n).data, k * n * n * 4);
  }
  const t = new T.DataArrayTexture(datos, n, n, CAPAS);
  return Object.assign(t, { wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, magFilter: T.LinearFilter, minFilter: T.LinearMipmapLinearFilter, generateMipmaps: true, anisotropy: 8, needsUpdate: true });
}

export class Natural {
  cielos = {};
  #llegan = {};

  constructor(materiales, luces) { Object.assign(this, { u: materiales.u, luces }); }

  /** Las fotos del suelo, los muros y las tejas. */
  async traerFotos(carpeta = 'modelos/') {
    const [color, relieve] = await Promise.all(['paisaje_color', 'paisaje_relieve'].map((n) => traer(`${carpeta}${n}.jpg`)));
    this.u.fotos.value = apilar(color);
    this.u.fotosR.value = apilar(relieve);
  }

  /** La foto aérea del sitio, si la hay: { cerca, lejos }, cada una [archivo, x, z, ancho, largo]. */
  async traerTinte(tinte, carpeta = '') {
    await Promise.all([['cerca', 'fotoCerca', 'deCerca'], ['lejos', 'fotoLejos', 'deLejos']].map(async ([cual, foto, donde]) => {
      const [archivo, ...caja] = tinte[cual];
      this.u[foto].value = Object.assign(new T.Texture(await traer(carpeta + archivo)), { flipY: false, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, generateMipmaps: true, anisotropy: 4, needsUpdate: true });
      this.u[donde].value.set(...caja);
    }));
  }

  /** La foto del cielo de una luz. */
  traerCielo(luz, carpeta = 'modelos/') {
    this.#llegan[luz] ??= traer(`${carpeta}${LUCES[luz].foto}.jpg`).then((llega) => {
      const foto = this.gira ? girar(llega, this.gira) : llega;
      this.cielos[luz] = Object.assign(new T.Texture(foto), { flipY: false, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, generateMipmaps: true, needsUpdate: true });
    }).catch((e) => { delete this.#llegan[luz]; throw e; });
    return this.#llegan[luz];
  }

  /** Dónde está el sol. @returns si ha cambiado, y entonces hay que volver a hornear */
  ponerSol(hora) {
    const { giro, alto } = this.sitio?.[hora] ?? LUCES[hora].de;
    const d = new T.Vector3(Math.sin(giro) * Math.cos(alto), Math.sin(alto), Math.cos(giro) * Math.cos(alto));
    if (d.distanceTo(this.u.solDir.value) < 1e-4) return false;
    this.u.solDir.value.copy(d);
    this.luces.sol.position.copy(d);
    return true;
  }

  /** Los colores de una luz. @param nivel la altura del río, donde se posa la niebla; mas: lo que cambia en este sitio */
  poner(luz, nivel, mas = {}) {
    const { u, luces } = this;
    const { sol, cielo, suelo, niebla, fuerza, aire, turbio, bruma, encendido, apaga = 0 } = { ...LUCES[luz], ...mas };
    for (const [cual, [c, k]] of [['solColor', sol], ['cieloLuz', cielo], ['sueloLuz', suelo]]) { const t = new T.Color(c).multiplyScalar(k / Math.PI); u[cual].value.set(t.r, t.g, t.b); }
    const t = new T.Color(niebla);
    u.nieblaColor.value.set(t.r, t.g, t.b);
    u.nieblaFuerza.value = fuerza;
    u.aireAzul.value.set(...aire[0]);
    u.aireSol.value.set(...aire[1]);
    u.turbio.value = turbio;
    u.apaga.value = apaga;
    u.deBruma.value.set(bruma, nivel);
    u.encendido.value = encendido;
    luces.sol.color.set(sol[0]);
    luces.sol.intensity = sol[1];
    luces.cielo.color.set(cielo[0]);
    luces.cielo.intensity = cielo[1];
    luces.cielo.groundColor.set(suelo[0]).multiplyScalar(suelo[1] / cielo[1]);
  }
}
