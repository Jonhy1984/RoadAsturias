// El Molinón en día de partido: escudo en la fachada, puerta, banderas y la afición esperando fuera.
// El escudo es una broma nuestra. El del equipo de verdad es una marca registrada y esta página es pública: no ponerlo.
import * as T from '../terceros/three.module.min.js';
import { caja, en, entre, juntar, lamina, LETRA } from '../dibujo/piezas.js';

const [ROJO, BLANCO, TINTA, ORO, GRIS] = ['#d3222a', '#fffdf6', '#22201f', '#ffc83d', '#8f949b'];
const LETRERO = `"Lilita One", "Arial Black", ${LETRA}`;
// La puerta, en metros desde el centro del campo: en el lado que mira a la rotonda, donde la ve quien viene del Muro
const PUERTA = 38;
const FACHADA = 64;

/** De metros del estadio a metros del mundo: «a» hacia la rotonda, «b» a lo largo de la fachada. */
const alMundo = ({ x, z, giro }, a, b) => [x + Math.cos(giro) * a + Math.sin(giro) * b, z - Math.sin(giro) * a + Math.cos(giro) * b];

/** Delante de la puerta no nacen árboles, para que se vea la fachada desde la rotonda. */
export function pisadoEnMolinon(via) {
  const { estadio } = via.ficha;
  if (!estadio) return [];
  const puntos = [];
  for (let a = FACHADA + 8; a <= FACHADA + 40; a += 8) for (let b = -26; b <= 62; b += 8) { const [x, z] = alMundo(estadio, a, b); puntos.push({ x, z }); }
  return puntos;
}

// Quién espera a la puerta: [tipo, metros desde la fachada, metros a un lado de la puerta]
const GENTE = [
  ['bufandero', 9, -3], ['rojiblancoElla', 7.5, -6], ['guaje', 10.5, -5], ['bufanderoElla', 12, -1.4], ['brincador', 8, 0.6], ['bufandero', 11, 3], ['gaitero', 7, 3.4], ['rojiblanco', 9.6, 6], ['guajeElla', 12.4, 4.8],
  ['bufanderoElla', 8, 9], ['sidrero', 11, 8.4], ['aHombros', 6.4, -9], ['rojiblanco', 10, -11], ['bufandero', 7.4, -13], ['bufanderoElla', 10.8, -14.4], ['brincadorElla', 13, -8.6], ['rojiblancoElla', 12.6, 11], ['guelu', 6, 6.8],
  // Los que se arriman a la rotonda a ver pasar bicis
  ['bufanderoElla', 23, 14], ['rojiblanco', 24, 11.6], ['bufandero', 22, 9], ['guaje', 24.6, 7.4], ['brincadorElla', 22.6, 5], ['bufandero', 24.8, 2.6], ['rojiblancoElla', 22.4, 0.2], ['bufanderoElla', 24.4, -2.4],
];
const ROJIBLANCOS = [0.04, 0.38]; // con ese azar, la ropa sale roja o de las claras

/** La afición, en metros del mundo. Nadie en la calzada: por delante del estadio pasa la carretera de El Infanzón. */
export function aficionDelMolinon(via) {
  const { estadio } = via.ficha;
  if (!estadio) return [];
  return GENTE.map(([tipo, a, b], i) => {
    const [x, z] = alMundo(estadio, FACHADA + a, PUERTA + b);
    // Miran a la rotonda, cada uno un poco a su aire
    const giro = estadio.giro + Math.PI / 2 + 0.25 * Math.sin(i * 2.4) - b * 0.02;
    return { tipo, x, y: via.suelo(x, z), z, giro, azar: (i * 0.618 + ROJIBLANCOS[i % 2]) % 1 };
  }).filter(({ x, z }) => via.distancia(x, z, 30) > 5);
}

/** El escudo: un plato de bici con rayas y, en medio, un balón con montera y bigote. Se dibuja en un cuadro de 1 × 1. */
function dibujarEscudo(l, lado) {
  const redondo = (x, y, r, color) => { l.fillStyle = color; l.beginPath(); l.arc(x, y, r, 0, Math.PI * 2); l.fill(); };
  l.scale(lado, lado);
  l.translate(0.5, 0.5);
  // Los dientes del plato
  l.fillStyle = ORO;
  for (let k = 0; k < 30; k += 1) { l.save(); l.rotate((k / 30) * Math.PI * 2); l.fillRect(-0.022, -0.49, 0.044, 0.08); l.restore(); }
  redondo(0, 0, 0.455, ORO);
  redondo(0, 0, 0.425, TINTA);
  l.save();
  l.beginPath();
  l.arc(0, 0, 0.41, 0, Math.PI * 2);
  l.clip();
  for (let k = 0; k < 9; k += 1) { l.fillStyle = k % 2 ? BLANCO : ROJO; l.fillRect(-0.41 + (k * 0.82) / 9, -0.42, 0.0925, 0.84); }
  l.restore();
  // El balón
  redondo(0, -0.005, 0.232, TINTA);
  redondo(0, -0.005, 0.218, BLANCO);
  l.save();
  l.beginPath();
  l.arc(0, -0.005, 0.218, 0, Math.PI * 2);
  l.clip();
  const parche = (x, y, r) => { l.beginPath(); for (let k = 0; k < 5; k += 1) l.lineTo(x + Math.sin((k * Math.PI * 2) / 5) * r, y - Math.cos((k * Math.PI * 2) / 5) * r); l.fill(); };
  l.fillStyle = TINTA;
  for (const [x, y] of [[-0.2, 0.02], [0.2, 0.02], [-0.12, 0.2], [0.12, 0.2]]) parche(x, y, 0.055);
  l.restore();
  // Ojos, bigote y una sonrisa
  for (const k of [-1, 1]) {
    redondo(0.07 * k, -0.055, 0.03, TINTA);
    redondo(0.078 * k, -0.065, 0.01, BLANCO);
    l.fillStyle = TINTA;
    l.beginPath();
    l.moveTo(0, 0.02);
    l.bezierCurveTo(0.05 * k, -0.02, 0.13 * k, 0.03, 0.16 * k, -0.01);
    l.bezierCurveTo(0.16 * k, 0.08, 0.05 * k, 0.09, 0, 0.045);
    l.fill();
  }
  l.strokeStyle = ROJO;
  l.lineWidth = 0.018;
  l.lineCap = 'round';
  l.beginPath();
  l.arc(0, 0.06, 0.06, 0.35, Math.PI - 0.35);
  l.stroke();
  // La montera picona, de lado
  l.fillStyle = TINTA;
  l.strokeStyle = BLANCO;
  l.lineWidth = 0.012;
  l.beginPath();
  l.moveTo(-0.215, -0.12);
  l.quadraticCurveTo(-0.15, -0.27, 0.13, -0.375);
  l.quadraticCurveTo(0.12, -0.25, 0.215, -0.12);
  l.quadraticCurveTo(0, -0.2, -0.215, -0.12);
  l.closePath();
  l.stroke();
  l.fill();
  // La cinta
  l.fillStyle = '#a5161d';
  for (const k of [-1, 1]) { l.beginPath(); l.moveTo(0.3 * k, 0.2); l.lineTo(0.485 * k, 0.17); l.lineTo(0.44 * k, 0.235); l.lineTo(0.485 * k, 0.3); l.lineTo(0.3 * k, 0.32); l.fill(); }
  l.fillStyle = ORO;
  l.fillRect(-0.385, 0.185, 0.77, 0.155);
  l.fillStyle = TINTA;
  l.textAlign = 'center';
  l.textBaseline = 'middle';
  // La letra, en grande y encogida: hay navegadores que no la pintan de menos de un punto
  l.scale(0.001, 0.001);
  l.font = `900 118px ${LETRERO}`;
  l.fillText('¡PUXA!', 0, 268);
}

/** Un letrero corrido, con su marco. */
const letrero = (ancho, alto, fondo, tinta, texto) => lamina(ancho, alto, (l) => {
  l.fillStyle = fondo;
  l.fillRect(0, 0, ancho, alto);
  l.strokeStyle = tinta;
  l.lineWidth = alto * 0.05;
  l.strokeRect(alto * 0.07, alto * 0.07, ancho - alto * 0.14, alto - alto * 0.14);
  l.fillStyle = tinta;
  l.textAlign = 'center';
  l.textBaseline = 'middle';
  let cuerpo = alto * 0.78;
  do { cuerpo -= 2; l.font = `900 ${cuerpo}px ${LETRERO}`; } while (l.measureText(texto).width > ancho - alto * 0.5);
  l.fillText(texto, ancho / 2, alto * 0.54);
});

/** Banderas a rayas por todo el borde del tejado, en una sola pieza. */
function banderas(contorno) {
  const partes = [];
  const CUANTAS = 26;
  for (let i = 0; i < CUANTAS; i += 1) {
    const a = ((i + 0.5) / CUANTAS) * Math.PI * 2;
    const [x, z] = contorno(a, 0.5);
    partes.push([new T.CylinderGeometry(0.09, 0.12, 7.4, 6), GRIS, en(x, 20.4, z)]);
    // Todas al mismo aire, cada una con su onda
    for (let k = 0; k < 5; k += 1) {
      const franja = new T.PlaneGeometry(0.9, 2.7, 3, 1);
      const p = franja.attributes.position;
      for (let n = 0; n < p.count; n += 1) { const m = p.getX(n) + 0.45 + k * 0.9; p.setXYZ(n, m, p.getY(n) - 0.05 * m, 0.09 * m * Math.sin(m * 1.7 + i * 2.1)); }
      franja.computeVertexNormals();
      partes.push([franja, k % 2 ? BLANCO : ROJO, en(x, 22.6, z, { gy: 1.15 + 0.2 * Math.sin(i * 1.9) })]);
    }
  }
  return juntar(partes);
}

/** Altura del suelo a la puerta. */
export const pieDeLaPuerta = (via) => via.suelo(...alMundo(via.ficha.estadio, FACHADA + 2, PUERTA));

/**
 * Lo que se le pone encima al estadio, en sus medidas.
 * @param contorno (ángulo, metros hacia dentro) → [x, z] del borde de la grada
 * @param pie altura del suelo a la puerta: el estadio está en cuesta y por ahí queda más abajo
 */
export function vestirMolinon(contorno, pie) {
  const grupo = new T.Group();
  const poner = (forma, material, x, y, z, { gx = 0, gy = Math.PI / 2, sombra = false } = {}) => {
    const m = new T.Mesh(forma, material);
    m.position.set(x, y, z);
    m.rotation.set(gx, gy, 0, 'YXZ');
    m.castShadow = sombra;
    grupo.add(m);
  };
  const liso = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
  // Por la mañana les da la sombra: con un poco de luz propia se leen igual
  const lona = (map, como = {}) => new T.MeshLambertMaterial({ map, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.28, ...como });
  const escudo = lona(lamina(768, 768, dibujarEscudo), { alphaTest: 0.5 });
  const nombre = lona(letrero(1280, 160, ROJO, BLANCO, 'EL MOLINÓN'));
  const puxa = lona(letrero(1024, 256, BLANCO, ROJO, '¡PUXA XIXÓN!'));
  poner(banderas(contorno), liso, 0, 0, 0, { gy: 0, sombra: true });
  // En la puerta: arriba el escudo, debajo el nombre y, a los lados, las lonas
  const fuera = FACHADA + 2.6;
  poner(new T.PlaneGeometry(17, 17), escudo, fuera + 0.5, 16.8, PUERTA, { gx: -0.06 });
  poner(new T.PlaneGeometry(24, 3), nombre, fuera + 0.35, 6.4, PUERTA);
  for (const k of [-1, 1]) poner(new T.PlaneGeometry(14, 3.5), puxa, FACHADA + 0.35, 2.6, PUERTA + k * 20);
  // Y el respaldo del escudo, la marquesina, los pilares y las puertas
  poner(juntar([
    [new T.CylinderGeometry(7.7, 7.7, 0.4, 36).rotateZ(Math.PI / 2), TINTA, en(fuera + 0.15, 16.8, PUERTA, { gz: 0.06 })],
    ...[-4, 4].map((k) => [new T.CylinderGeometry(0.18, 0.18, 1, 6), GRIS, entre([FACHADA - 1, 17.6, PUERTA + k], [fuera, 20, PUERTA + k])]),
    caja(3, 3.1, 24.2, ROJO, en(FACHADA + 1.4, 6.4, PUERTA)),
    ...[-11.6, -5.8, 0, 5.8, 11.6].map((k) => caja(0.7, 5.6 - pie, 0.7, k % 11.6 ? ROJO : BLANCO, en(fuera - 0.2, (4.9 + pie) / 2 - 0.35, PUERTA + k))),
    ...[-8.7, -2.9, 2.9, 8.7].map((k) => caja(0.3, 4.2 - pie, 3.6, TINTA, en(FACHADA + 0.1, (4.2 + pie) / 2, PUERTA + k))),
  ]), liso, 0, 0, 0, { gy: 0, sombra: true });
  return grupo;
}
