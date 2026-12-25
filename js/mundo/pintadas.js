// Las pintadas del asfalto cerca de los altos: ánimos y bromas a brocha. Todo inventado, sin nombres de nadie.
import * as T from '../terceros/three.module.min.js';
import { lamina, LETRA } from '../dibujo/piezas.js';
import { MEDIO_ANCHO } from './carretera.js';
import { fundir, tira } from './paisaje.js';

// Cada una, sus renglones de arriba abajo. Las que dan metros solo se ponen a esos metros del alto
const TEXTOS = {
  kilometro: ['QUEDA', '1 KM'],
  quinientos: ['500 M', 'DE NADA'],
  sidra: ['SIDRA A', '300 M'],
  casi: ['YA CASI', 'TAS'],
  broma: ['YERA', 'BROMA'],
  puxa: ['¡PUXA!'],
  hom: ['¡DALE,', 'HOM!'],
  despacio: ['SI LEES ESTO', 'VAS DESPACIO'],
  mando: ['¿QUIÉN', 'TE MANDÓ?'],
  cucho: ['¡MÁS', 'CUCHO!'],
  fabes: ['ARRIBA', 'HAY FABES'],
  globero: ['¡VENGA,', 'GLOBERU!'],
  pies: ['NUN PONGAS', 'EL PIE'],
  pinon: ['¿YA NUN', 'HAY PIÑÓN?'],
  cima: ['¡CIMA!'],
  aupa: ['¡AÚPA!'],
  sufre: ['SUFRE,', 'QUE YE GRATIS'],
  mama: ['TU MADRE', 'TA ARRIBA'],
  respira: ['ACUÉRDATE', 'DE RESPIRAR'],
  llores: ['NUN LLORES,', 'QUE RESBALA'],
  vatios: ['VATIOS', 'PERDÍOS: 2'],
  gochu: ['SUDES COMO', 'UN GOCHU'],
  foto: ['PON CARA', 'DE BUENU'],
  oxigeno: ['OXÍGENO', '2 € EL LITRO'],
  baxar: ['LUEGO HAY', 'QUE BAXAR'],
  curva: ['TRAS LA CURVA', 'HAY OTRA'],
  nacer: ['AQUÍ SE VUELVE', 'A NACER'],
};
const [COLUMNAS, FILAS] = [4, 9];
const [ANCHO, ALTO] = [512, 256]; // lo que ocupa cada pintada en la lámina

// ---------- Los dibujos ----------

const trazo = (l, grueso, puntos) => {
  l.lineWidth = grueso;
  l.beginPath();
  puntos(l);
  l.stroke();
};

const DIBUJOS = {
  /** Un caracol, para quien se dé por aludido. */
  caracol(l) {
    trazo(l, 26, () => {
      for (let i = 0; i <= 60; i += 1) {
        const a = i * 0.21;
        l[i ? 'lineTo' : 'moveTo'](225 + Math.cos(a) * (8 + i * 1.35), 112 + Math.sin(a) * (6 + i * 1.2));
      }
    });
    trazo(l, 30, () => { l.moveTo(110, 214); l.lineTo(350, 214); l.quadraticCurveTo(405, 205, 400, 120); });
    trazo(l, 14, () => { l.moveTo(398, 118); l.lineTo(372, 62); l.moveTo(402, 118); l.lineTo(438, 66); });
  },
  /** Una botella echando un culín. */
  culin(l) {
    l.save();
    l.translate(170, 74);
    l.rotate(0.35);
    l.beginPath();
    l.roundRect(-120, -34, 150, 68, 18);
    l.fill();
    l.beginPath();
    l.moveTo(20, -32); l.lineTo(72, -13); l.lineTo(130, -13); l.lineTo(130, 13); l.lineTo(72, 13); l.lineTo(20, 32);
    l.fill();
    l.restore();
    trazo(l, 9, () => { l.moveTo(296, 124); l.quadraticCurveTo(322, 140, 326, 205); });
    trazo(l, 14, () => { l.moveTo(284, 160); l.lineTo(298, 238); l.lineTo(362, 238); l.lineTo(376, 160); });
  },
  /** Una vaca de frente. */
  vaca(l) {
    trazo(l, 22, () => { l.moveTo(176, 74); l.quadraticCurveTo(130, 62, 134, 20); l.moveTo(336, 74); l.quadraticCurveTo(382, 62, 378, 20); });
    trazo(l, 18, () => l.ellipse(256, 128, 82, 84, 0, 0, Math.PI * 2));
    trazo(l, 26, () => { l.moveTo(170, 104); l.lineTo(112, 118); l.moveTo(342, 104); l.lineTo(400, 118); });
    trazo(l, 16, () => l.ellipse(256, 188, 66, 42, 0, 0, Math.PI * 2));
    for (const [x, y, r] of [[222, 112, 13], [290, 112, 13], [234, 188, 10], [278, 188, 10]]) { l.beginPath(); l.arc(x, y, r, 0, 7); l.fill(); }
  },
};

Object.assign(DIBUJOS, {
  corazon(l) {
    l.beginPath();
    l.moveTo(256, 226);
    l.bezierCurveTo(60, 120, 120, 14, 200, 26);
    l.bezierCurveTo(236, 32, 256, 62, 256, 78);
    l.bezierCurveTo(256, 62, 276, 32, 312, 26);
    l.bezierCurveTo(392, 14, 452, 120, 256, 226);
    l.fill();
  },
  /** Una bici, de las que pintan los críos. */
  bici(l) {
    for (const x of [140, 372]) trazo(l, 14, () => l.arc(x, 160, 66, 0, Math.PI * 2));
    trazo(l, 14, () => { l.moveTo(140, 160); l.lineTo(206, 78); l.lineTo(338, 78); l.lineTo(246, 162); l.closePath(); l.moveTo(246, 162); l.lineTo(196, 50); l.moveTo(166, 50); l.lineTo(226, 50); l.moveTo(372, 160); l.lineTo(330, 38); l.lineTo(376, 30); });
  },
  /** La que asusta: calavera con casco. */
  calavera(l) {
    l.beginPath();
    l.ellipse(256, 112, 96, 86, 0, 0, Math.PI * 2);
    l.rect(206, 170, 100, 62);
    l.fill();
    l.fillStyle = '#000';
    for (const x of [218, 294]) { l.beginPath(); l.ellipse(x, 122, 24, 28, 0, 0, 7); l.fill(); }
    l.beginPath(); l.moveTo(256, 148); l.lineTo(242, 176); l.lineTo(270, 176); l.fill();
    for (const x of [228, 252, 276]) l.fillRect(x, 196, 8, 40);
    l.fillRect(150, 66, 212, 9);
  },
});

Object.assign(DIBUJOS, {
  salida(l, azar) { escribir(l, 'SALIDA', ALTO / 2 + 7, 150, azar); },
  /** La línea de salida: a cuadros, entre dos rayas. */
  linea(l) {
    for (const y of [8, ALTO - 34]) l.fillRect(0, y, ANCHO, 26);
    for (let i = 0; i < 24; i += 1) l.fillRect((i % 12) * 43, i < 12 ? 44 : 128, 43, i % 2 === (i < 12 ? 0 : 1) ? 84 : 0);
  },
});

const NOMBRES = [...Object.keys(TEXTOS), ...Object.keys(DIBUJOS)];
/** Las que valen en cualquier sitio, en el orden en que se van gastando. */
export const SUELTAS = ['mando', 'caracol', 'despacio', 'hom', 'culin', 'cucho', 'globero', 'vaca', 'pies', 'fabes', 'pinon', 'sufre', 'corazon', 'mama', 'respira', 'bici', 'llores', 'vatios', 'gochu', 'calavera', 'foto', 'oxigeno', 'baxar', 'curva'];

/** Todas en una lámina: blanco donde hay pintura y negro donde no. */
function pintarLamina(azar) {
  const t = lamina(ANCHO * COLUMNAS, ALTO * FILAS, (l, w, h) => {
    l.fillStyle = '#000';
    l.fillRect(0, 0, w, h);
    NOMBRES.forEach((nombre, n) => {
      l.save();
      l.translate((n % COLUMNAS) * ANCHO, Math.floor(n / COLUMNAS) * ALTO);
      l.beginPath();
      l.rect(6, 6, ANCHO - 12, ALTO - 12);
      l.clip();
      Object.assign(l, { fillStyle: '#fff', strokeStyle: '#fff', lineCap: 'round', lineJoin: 'round', textAlign: 'left', textBaseline: 'middle' });
      if (DIBUJOS[nombre]) DIBUJOS[nombre](l, azar);
      else TEXTOS[nombre].forEach((renglon, i, { length }) => escribir(l, renglon, (ALTO / length) * (i + 0.5) + 7, length > 1 ? 106 : 140, azar));
      // La brocha seca deja calvas
      l.fillStyle = '#000';
      for (let i = 0; i < 260; i += 1) {
        l.globalAlpha = 0.25 + azar() * 0.5;
        l.fillRect(azar() * ANCHO, azar() * ALTO, 1 + azar() * 5, 3 + azar() * 16);
      }
      l.restore();
    });
  });
  t.colorSpace = T.NoColorSpace;
  t.anisotropy = 16;
  return t;
}

/** Un renglón a mano: cada letra, un poco torcida y a su aire. */
function escribir(l, texto, y, cuerpo, azar) {
  l.font = `900 ${cuerpo}px "Lilita One", "Arial Black", ${LETRA}`;
  const estrecho = Math.min(1.25, (ANCHO - 50) / l.measureText(texto).width);
  let x = (ANCHO - l.measureText(texto).width * estrecho) / 2;
  for (const letra of texto) {
    l.save();
    l.translate(x, y + (azar() - 0.5) * 12);
    l.rotate((azar() - 0.5) * 0.1);
    l.scale(estrecho, 1);
    l.fillText(letra, 0, 0);
    l.restore();
    x += l.measureText(letra).width * estrecho;
  }
}

const COLORES = ['#fffdf6', '#fffdf6', '#ffe14d', '#fffdf6', '#8fd3ff'].map((c) => new T.Color(c));

const DE_BLANCO = ['linea', 'salida', 'nacer'];

export function crearBrocha(azar) {
  const material = new T.MeshLambertMaterial({ vertexColors: true, alphaMap: pintarLamina(azar), transparent: true, opacity: 0.92, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 });
  /**
   * Pinta en la calzada, de forma que lo lea quien va en ese sentido.
   * @param lista [[cuál, metro de la carretera por donde empieza a leerse, sentido]]
   */
  return function pintar(via, lista, centro) {
    const piezas = lista.map(([nombre, s, sentido], k) => {
      const n = NOMBRES.indexOf(nombre);
      const [col, fila] = [n % COLUMNAS, Math.floor(n / COLUMNAS)];
      const largo = largoDe(nombre);
      const cortes = Array.from({ length: Math.ceil(largo) + 1 }, (_, i) => i / Math.ceil(largo));
      const medio = MEDIO_ANCHO - 0.55;
      const filas = cortes.map((t) => [-medio, medio].map((l) => { const [x, y, z] = via.junto(s + sentido * largo * t, l * sentido, 0.015); return [x - centro.x, y - centro.y, z - centro.z]; }));
      const g = tira(filas, { uvs: cortes.map((t) => [0, 1].map((u) => [(col + u) / COLUMNAS, 1 - (fila + 1 - t) / FILAS])) });
      const { r, g: v, b } = COLORES[DE_BLANCO.includes(nombre) ? 0 : (k + n) % COLORES.length];
      g.setAttribute('color', new T.Float32BufferAttribute(filas.flatMap(() => [r, v, b, r, v, b]), 3));
      return g;
    });
    const m = new T.Mesh(fundir(piezas, [['position', 3], ['normal', 3], ['uv', 2], ['color', 3]]), material);
    m.receiveShadow = true;
    m.renderOrder = 1;
    return m;
  };
}

const LARGOS = { linea: 2.2, salida: 7 };
/** Metros de carretera que ocupa: estirada, para que se lea desde la bici. */
export const largoDe = (nombre) => LARGOS[nombre] ?? (TEXTOS[nombre]?.length === 1 ? 7 : 11);
