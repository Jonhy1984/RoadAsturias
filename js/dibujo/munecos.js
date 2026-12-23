// Los muñecos que se pueden elegir en «Mis datos»: cada uno con su maillot, su casco y su bici.
import * as T from '../terceros/three.module.min.js';
import { EJE_DELANTERO, EJE_TRASERO, enmedio, NUDO_SILLIN, PEDALIER, PIPA_ALTA, PIPA_BAJA, rotular, RUEDA } from './bici.js';
import { Ciclista } from './ciclista.js';
import { bola, en, entre, LETRA, tubo } from './piezas.js';
import { estampado, lienzo, suave } from './torno.js';

const [BLANCO, ROSA, FUCSIA, MORADO, ANIL, NEGRO] = ['#fbf8f2', '#f2529f', '#cf3f9d', '#7a3ab8', '#33207c', '#1b1e24'];

// ---------- El maillot ----------

const barniz = (c) => new T.MeshStandardMaterial({ roughness: 0.3, map: estampado(c) });

/** Morado en los hombros, que pasa a rosa en rayas inclinadas, como el casco, y blanco de cintura para abajo. */
function telaMaillot() {
  const [w, h] = [2048, 1024];
  const c = lienzo(w, h);
  const l = c.getContext('2d');
  l.fillStyle = BLANCO;
  l.fillRect(0, 0, w, h);
  const [arriba, abajo] = [h * 0.36, h * 0.6];
  l.fillStyle = MORADO;
  l.fillRect(0, 0, w, arriba);
  l.fillStyle = ROSA;
  l.fillRect(0, arriba, w, abajo - arriba);
  // Las rayas: lenguas moradas que bajan por el rosa, unas más largas que otras
  l.fillStyle = MORADO;
  const paso = w / 48;
  for (let i = -4; i < 52; i += 1) {
    const largo = (abajo - arriba) * [0.55, 0.85, 0.35, 0.7][(i + 8) % 4];
    l.beginPath();
    l.moveTo(i * paso, arriba - 2);
    l.lineTo((i + 0.55) * paso, arriba - 2);
    l.lineTo((i + 0.55) * paso + largo * 0.45, arriba + largo);
    l.lineTo((i + 0.35) * paso + largo * 0.45, arriba + largo);
    l.fill();
  }
  l.fillStyle = ANIL;
  l.fillRect(0, abajo + h * 0.025, w, h * 0.012);
  l.fillRect(0, h * 0.965, w, h);
  // La vuelta se pinta mirando desde dentro, así que las letras van del revés
  l.fillStyle = BLANCO;
  l.font = `900 ${h * 0.17}px ${LETRA}`;
  l.textAlign = 'center';
  for (const [x, y] of [[0.25, 0.41], [0.75, 0.57]]) {
    l.save();
    l.translate(w * x, h * y);
    l.scale(-1.25, 1);
    l.fillText('LIV', 0, 0);
    l.restore();
  }
  // Los bolsillos y la cremallera
  const espalda = w * 0.75;
  l.strokeStyle = '#cfc3dc';
  l.lineWidth = 5;
  l.strokeRect(espalda - w * 0.13, h * 0.8, w * 0.26, h * 0.15);
  for (const x of [-0.043, 0.043]) l.strokeRect(espalda + x * w, h * 0.8, 0.1, h * 0.15);
  l.fillStyle = ANIL;
  l.fillRect(w * 0.25 - 3, h * 0.44, 6, h);
  return barniz(c);
}

/** Franjas a lo largo del brazo, desde el hombro: [[hasta, color], …] */
function telaManga(cortes) {
  const [w, h] = [32, 256];
  const c = lienzo(w, h);
  const l = c.getContext('2d');
  let y = 0;
  for (const [hasta, color] of cortes) {
    l.fillStyle = color;
    l.fillRect(0, h - hasta * h, w, (hasta - y) * h + 1);
    y = hasta;
  }
  return barniz(c);
}

// ---------- La bici blanca ----------

/** Una franja alrededor de un tubo, entre dos partes de su largo, que va de un color a otro. */
function franja(a, b, de, hasta, ancho, fondo, desde, final = desde) {
  const [p, q] = [enmedio(a, b, de), enmedio(a, b, hasta)];
  const largo = Math.hypot(...p.map((v, i) => v - q[i]));
  return [new T.CylinderGeometry(1, 1, largo, 20, 1, true), (x, y) => (y < 0 ? desde : final), entre(p, q, ancho + 0.0012, fondo + 0.0012)];
}
/** Varias seguidas: [[hasta, color], …] a partir de «de». */
const degradado = (a, b, de, tonos, ancho, fondo) => tonos.slice(1).map(([hasta, tono], i) =>
  franja(a, b, i ? tonos[i][0] : de, hasta, ancho, fondo, tonos[i][1], tono));

const TIJA = [0, 0.87, -0.19];
const deLado = (hacer) => [-1, 1].flatMap(hacer);

function franjasBlanca() {
  return [
    ...degradado(PIPA_BAJA, PEDALIER, 0.2, [[0.2, ROSA], [0.32, ROSA], [0.46, MORADO], [0.6, ANIL], [0.76, MORADO], [0.88, FUCSIA]], 0.024, 0.046),
    ...degradado(NUDO_SILLIN, PEDALIER, 0.1, [[0.1, ANIL], [0.15, FUCSIA], [0.21, ROSA]], 0.021, 0.034),
    ...degradado(NUDO_SILLIN, TIJA, 0.1, [[0.1, ANIL], [0.5, MORADO], [0.8, FUCSIA]], 0.015, 0.028),
    ...deLado((lado) => degradado([0.04 * lado, 0.72, 0.495], [0.05 * lado, RUEDA, EJE_DELANTERO[2]], 0.28,
      [[0.28, ROSA], [0.4, ROSA], [0.55, MORADO], [0.7, ANIL], [0.86, MORADO], [0.97, FUCSIA]], 0.015, 0.03)),
    ...deLado((lado) => degradado([0.055 * lado, RUEDA, EJE_TRASERO[2]], [0.03 * lado, 0.645, -0.13], 0.12,
      [[0.12, ROSA], [0.3, ROSA], [0.5, MORADO], [0.8, ANIL]], 0.01, 0.015)),
    // La raya rosa del tubo de arriba, que se afila hacia el sillín
    ...deLado((lado) => [[new T.CylinderGeometry(0.001, 0.006, 0.46, 8), ROSA, entre([0.019 * lado, 0.879, 0.38], [0.019 * lado, 0.818, -0.06], 0.4, 1)]]),
    bola(0.1, NEGRO, en(0, 0.9, -0.262, { sx: 0.6, sy: 0.27, sz: 0.74 })),
  ];
}

/** El bote negro de las herramientas, en su portabidón rosa, y el otro portabidón vacío. */
function botes() {
  const [de, hasta] = [[0, 0.41, 0.042], [0, 0.59, -0.013]];
  const junto = (t, lado, fuera) => enmedio(PEDALIER, PIPA_BAJA, t).map((v, i) => v + [0.03 * lado, 0.05 * fuera, -0.055 * fuera][i]);
  return [
    tubo(de, hasta, 0.036, NEGRO), franja(de, hasta, 0.98, 1.06, 0.0365, 0.0365, FUCSIA), franja(de, hasta, 0.42, 0.52, 0.0375, 0.0375, FUCSIA),
    ...deLado((lado) => [tubo(enmedio(de, hasta, 0).map((v, i) => v + (i ? 0 : 0.034 * lado)), enmedio(de, hasta, 0.5).map((v, i) => v + (i ? 0 : 0.036 * lado)), 0.006, ROSA, 6)]),
    ...deLado((lado) => [
      tubo(junto(0.42, lado * 0.5, 0.45), junto(0.5, lado, 1.15), 0.006, ROSA, 6), tubo(junto(0.5, lado, 1.15), junto(0.72, lado * 0.5, 0.45), 0.006, ROSA, 6),
    ]),
  ];
}

/** Las letras en redondo de una llanta: cada palabra, centrada en su ángulo. */
function letrasLlanta() {
  const lado = 1024;
  const c = lienzo(lado, lado);
  const l = c.getContext('2d');
  l.translate(lado / 2, lado / 2);
  l.font = `900 104px ${LETRA}`;
  l.textAlign = 'center';
  l.textBaseline = 'middle';
  const radio = (0.277 / 0.32) * (lado / 2);
  for (const [palabra, centro, color] of [['CAMPAGNOLO', -0.35, '#c9ced4'], ['BORA', 1.75, '#c9ced4'], ['ULTRA', 2.85, '#e2382f']]) {
    l.fillStyle = color;
    const anchos = [...palabra].map((x) => l.measureText(x).width + 8);
    let sitio = -anchos.reduce((a, b) => a + b, 0) / 2;
    [...palabra].forEach((letra, i) => {
      l.save();
      l.rotate(centro + (sitio + anchos[i] / 2) / radio);
      l.fillText(letra, 0, -radio);
      l.restore();
      sitio += anchos[i];
    });
  }
  const material = new T.MeshBasicMaterial({ map: estampado(c), alphaTest: 0.5 });
  return () => [-1, 1].map((cara) => {
    const pegatina = new T.Mesh(new T.RingGeometry(0.235, 0.318, 48), material);
    // El anillo trae el dibujo de lado a lado: se ajusta a la medida del lienzo
    const { uv, position } = pegatina.geometry.attributes;
    for (let i = 0; i < uv.count; i += 1) uv.setXY(i, 0.5 + position.getX(i) / 0.64, 0.5 + position.getY(i) / 0.64);
    pegatina.rotation.y = (cara * Math.PI) / 2;
    pegatina.position.x = cara * 0.0205;
    return pegatina;
  });
}

const biciBlanca = () => ({
  tubos: BLANCO, manillar: NEGRO, tija: BLANCO, sillin: BLANCO, bidon: botes, adornos: franjasBlanca, llantas: letrasLlanta(),
  letras: () => [
    rotular('LIV', enmedio(PEDALIER, PIPA_BAJA, 0.2), enmedio(PEDALIER, PIPA_BAJA, 0.5), 0.0268, 0.075, false, BLANCO),
    rotular('LIV', enmedio(NUDO_SILLIN, PEDALIER, 0.26), enmedio(NUDO_SILLIN, PEDALIER, 0.44), 0.0235, 0.046, true, ANIL),
    rotular('ENVIE', enmedio(PIPA_ALTA, NUDO_SILLIN, 0.36), enmedio(PIPA_ALTA, NUDO_SILLIN, 0.1), 0.0215, 0.026, false, ANIL),
  ],
});

// ---------- Su casco ----------

/**
 * Pinta el casco sobre el dibujo del otro, del que se quedan las rejillas negras.
 * En el dibujo, el centro es la frente, los lados son la nuca, arriba está el borde y abajo la coronilla.
 */
function pintarCasco(original) {
  const { width: w, height: h } = original;
  const c = lienzo(w, h);
  const l = c.getContext('2d');
  l.drawImage(original, 0, 0);
  const hoja = l.getImageData(0, 0, w, h);
  const [blanco, morado, rosa] = [BLANCO, '#6a35b5', '#e8388f'].map((t) => new T.Color(t).convertLinearToSRGB());
  const [tono, banda] = [new T.Color(), new T.Color()];
  const RADIOS = [0, 0.016, 0.03, 0.046, 0.061, 0.074, 0.084, 0.093, 0.095, 0.104, 0.104];
  const ALTOS = [0.099, 0.098, 0.095, 0.093, 0.087, 0.077, 0.061, 0.048, 0.03, 0.015, 0.002];
  const leer = (tabla, v) => {
    const i = Math.min(9, Math.floor(v * 10));
    return tabla[i] + (tabla[i + 1] - tabla[i]) * (v * 10 - i);
  };
  for (let y = 0; y < h; y += 1) {
    const v = 1 - y / (h - 1);
    const [radio, alto] = [leer(RADIOS, v), leer(ALTOS, v)];
    for (let x = 0; x < w; x += 1) {
      const angulo = (x / (w - 1) - 0.5) * Math.PI * 2; // 0 en la frente
      const [deLadoX, delante] = [Math.abs(Math.sin(angulo)) * radio, Math.cos(angulo) * radio];
      // Las bandas van de la frente a la nuca, como los gajos de una naranja
      const gajo = Math.atan2(deLadoX, Math.max(0.001, alto + 0.012)) * (180 / Math.PI);
      const cuanto = Math.max(suave(13, 14.5, gajo) * (1 - suave(33, 34.5, gajo)), suave(41, 42.5, gajo) * (1 - suave(63, 64.5, gajo)));
      // De morado a rosa hacia atrás, en rayas inclinadas
      const raya = 0.5 + 0.5 * Math.sin((delante * 0.75 + gajo * 0.0011) * 700);
      const atras = suave(0.015, -0.12, delante);
      banda.copy(morado).lerp(rosa, suave(0.44, 0.56, atras * 1.35 - 0.12 + (raya - 0.5) * 0.8 * suave(0, 0.2, atras) * (1 - suave(0.7, 0.95, atras))));
      tono.copy(blanco).lerp(banda, cuanto);
      const i = (y * w + x) * 4;
      const claro = (hoja.data[i] + hoja.data[i + 1] + hoja.data[i + 2]) / 765;
      const pinta = suave(0.32, 0.5, claro);
      [tono.r, tono.g, tono.b].forEach((n, k) => { hoja.data[i + k] = hoja.data[i + k] * (1 - pinta) + n * 255 * pinta; });
    }
  }
  l.putImageData(hoja, 0, 0);
  return estampado(c);
}

// ----------

/**
 * @param modelo lo que devuelve cargarModelo()
 * @param cual 1, el del maillot negro, o 2, el del maillot rosa y morado
 */
export function crearMuneco(modelo, cual = 1) {
  if (cual !== 2) return new Ciclista(modelo);
  const pelo = new T.Color('#1c1719');
  return new Ciclista(modelo, {
    maillot: telaMaillot(),
    mangas: { hombro: telaManga([[1, MORADO]]), brazo: telaManga([[0.45, MORADO], [0.68, ROSA], [0.74, ANIL], [1, BLANCO]]) },
    bici: biciBlanca(), casco: pintarCasco(modelo.dibujo.image),
    cara: { pelo, correas: new T.Color('#8f9196') }, coleta: { pelo, goma: new T.Color(FUCSIA) },
  });
}
