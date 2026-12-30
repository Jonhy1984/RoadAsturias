// El paisaje del modo realista: fotos de asfalto, hierba, grava y corteza, un cielo de verdad y su luz. Se descarga la primera vez que se pide.
import * as T from '../../js/terceros/three.module.min.js';

const CAPAS = 4;
/** Las dos luces, en los colores de siempre y en los de una mañana de verdad. */
const LUZ = {
  dibujo: { sol: ['#ffdfae', 4.3], cielo: ['#d3e8ff', 1.75], suelo: ['#a4b676', 1.5], niebla: '#cfe4ea', bruma: 0.000075 },
  natural: { sol: ['#fff0d8', 5.6], cielo: ['#bfd6f4', 2.1], suelo: ['#8a8c66', 1.25], niebla: '#c3d2de', bruma: 0.00014 },
};

const traer = async (ruta) => {
  const r = await fetch(ruta);
  if (!r.ok) throw new Error(`No se pudo descargar ${ruta} (${r.status})`);
  return createImageBitmap(await r.blob(), { colorSpaceConversion: 'none' });
};

/** Una tira de fotos, una debajo de otra, a una pila de láminas. */
function apilar(foto) {
  const n = foto.width;
  const lienzo = Object.assign(document.createElement('canvas'), { width: n, height: n * CAPAS });
  const l = lienzo.getContext('2d', { willReadFrequently: true });
  l.drawImage(foto, 0, 0);
  const t = new T.DataArrayTexture(new Uint8Array(l.getImageData(0, 0, n, n * CAPAS).data.buffer), n, n, CAPAS);
  return Object.assign(t, { wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, magFilter: T.LinearFilter, minFilter: T.LinearMipmapLinearFilter, generateMipmaps: true, anisotropy: 8, needsUpdate: true });
}

export class Natural {
  puesto = false;
  #llega = null;

  constructor(materiales, luces) { Object.assign(this, { u: materiales.u, luces }); }

  traer(carpeta = 'modelos/') {
    this.#llega ??= Promise.all(['paisaje_color', 'paisaje_relieve', 'cielo'].map((n) => traer(`${carpeta}${n}.jpg`))).then(([color, relieve, cielo]) => {
      this.u.fotos.value = apilar(color);
      this.u.fotosR.value = apilar(relieve);
      const t = new T.Texture(cielo);
      this.cielo = Object.assign(t, { flipY: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter, generateMipmaps: false, needsUpdate: true });
    }).catch((e) => { this.#llega = null; throw e; });
    return this.#llega;
  }

  poner(si) {
    this.puesto = si;
    const { u, luces } = this;
    this.pintado ??= u.panorama.value;
    u.panorama.value = si ? this.cielo : this.pintado;
    const { sol, cielo, suelo, niebla, bruma } = LUZ[si ? 'natural' : 'dibujo'];
    for (const [cual, [c, k]] of [['solColor', sol], ['cieloLuz', cielo], ['sueloLuz', suelo]]) { const t = new T.Color(c).multiplyScalar(k / Math.PI); u[cual].value.set(t.r, t.g, t.b); }
    const t = new T.Color(niebla);
    u.nieblaColor.value.set(t.r, t.g, t.b);
    u.nieblaFuerza.value = bruma;
    luces.sol.color.set(sol[0]);
    luces.sol.intensity = sol[1];
    luces.cielo.color.set(cielo[0]);
    luces.cielo.intensity = cielo[1];
    luces.cielo.groundColor.set(suelo[0]).multiplyScalar(suelo[1] / cielo[1]);
  }
}
