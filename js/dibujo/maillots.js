// Los maillots de los ciclistas de la carretera, todos en una lámina: así la tarjeta gráfica los pinta de una tacada.
import { PERSONAJES } from '../compania/personajes.js';
import { laminaTrigijon } from './ciclista.js';
import { LETRA } from './piezas.js';
import { estampado, lienzo } from './torno.js';

export const COLUMNAS = 8;
/** El cuadro de los de la grupeta: todos llevan el mismo, y va el último. */
export const TRIGIJON = PERSONAJES.length;
export const FILAS = Math.ceil((TRIGIJON + 1) / COLUMNAS);
const [W, H] = [512, 256];
const MEDIDA = 0.75; // son muchos: así la lámina entera cabe bien en la tarjeta gráfica
const [PECHO, ESPALDA] = [W * 0.25, W * 0.75];
const DESDE = H * 0.5; // por encima va el letrero

const franja = (l, y, alto, color) => { l.fillStyle = color; l.fillRect(0, H * y, W, H * alto); };
/** Lo mismo delante y detrás. */
const dosCaras = (hacer) => { for (const x of [PECHO, ESPALDA]) hacer(x); };
/** Sembrado al tresbolillo por debajo del letrero. */
function sembrar(paso, hacer) {
  for (let y = DESDE + paso * 0.4, fila = 0; y < H; y += paso * 0.8, fila += 1) for (let x = fila % 2 ? paso / 2 : 0; x < W; x += paso) hacer(x, y);
}
const redondo = (l, x, y, r) => { l.beginPath(); l.arc(x, y, r, 0, 7); l.fill(); };

const DIBUJOS = {
  // Arcoíris propio: siete colores y en olas, que el de verdad tiene dueño
  mundial(l) {
    ['#e2382f', '#f57c14', '#ffd23f', '#3fae49', '#2a86e0', '#3b3fa0', '#8e4bc4'].forEach((color, i) => {
      l.strokeStyle = color;
      l.lineWidth = 12;
      l.beginPath();
      for (let x = -8; x <= W + 8; x += 8) l.lineTo(x, DESDE + 14 + i * 11.5 + Math.sin((x / W) * Math.PI * 8) * 7);
      l.stroke();
    });
  },
  banda(l, c) { franja(l, 0.54, 0.2, c); },
  mitad(l, c) { franja(l, 0.56, 0.5, c); },
  aros(l, c) { for (const y of [0.54, 0.68, 0.82]) franja(l, y, 0.065, c); },
  rayas(l, c) { l.fillStyle = c; for (let x = 0; x < W; x += 64) l.fillRect(x, DESDE, 26, H); },
  gotas(l, c) { l.fillStyle = c; sembrar(44, (x, y) => redondo(l, x, y, 11)); },
  cuadros(l, c) {
    l.fillStyle = c;
    l.globalAlpha = 0.55;
    for (let x = 0; x < W; x += 64) l.fillRect(x, 0, 32, H);
    for (let y = 0; y < H; y += 48) l.fillRect(0, y, W, 24);
    l.globalAlpha = 1;
  },
  rayo(l, c) {
    l.fillStyle = c;
    dosCaras((x) => { l.beginPath(); for (const [a, b] of [[-90, 132], [40, 132], [-4, 172], [70, 172], [-60, 256], [-14, 196], [-100, 196]]) l.lineTo(x + a, b); l.fill(); });
  },
  pico(l, c) { l.fillStyle = c; dosCaras((x) => { l.beginPath(); for (const [a, b] of [[-120, 256], [-46, 150], [-20, 184], [18, 132], [120, 256]]) l.lineTo(x + a, b); l.fill(); }); },
  flores(l, c) {
    sembrar(58, (x, y) => {
      l.fillStyle = c;
      for (let i = 0; i < 5; i += 1) redondo(l, x + Math.cos(i * 1.257) * 9, y + Math.sin(i * 1.257) * 9, 6.5);
      l.fillStyle = '#ffd23f';
      redondo(l, x, y, 5);
    });
  },
  botellas(l, c) { l.fillStyle = c; sembrar(52, (x, y) => { l.fillRect(x - 6, y - 4, 12, 20); l.fillRect(x - 2.5, y - 14, 5, 12); }); },
  grafica(l, c) {
    l.strokeStyle = c;
    l.lineWidth = 9;
    l.lineJoin = 'round';
    l.beginPath();
    for (let x = 0; x <= W; x += 16) l.lineTo(x, H * 0.72 + [0, -26, 12, -8, 22, -34, 6, 16][(x / 16) % 8]);
    l.stroke();
  },
  olas(l, c) {
    l.fillStyle = c;
    for (const y of [0.6, 0.76, 0.92]) for (let x = 0; x < W; x += 64) { l.beginPath(); l.ellipse(x + 32, H * y, 32, 17, 0, 0, Math.PI); l.fill(); }
  },
  manchas(l, c) { l.fillStyle = c; for (const [x, y, a, b] of [[60, 150, 40, 26], [170, 90, 30, 20], [150, 210, 44, 24], [260, 160, 34, 38], [330, 215, 40, 22], [430, 165, 46, 28], [490, 80, 34, 24], [390, 60, 26, 16], [20, 230, 30, 18]]) { l.beginPath(); l.ellipse(x, y, a, b, x, 0, 7); l.fill(); } },
  copos(l, c) { l.strokeStyle = c; l.lineWidth = 3; sembrar(50, (x, y) => { l.beginPath(); for (let i = 0; i < 3; i += 1) { const [a, b] = [Math.cos(i * 1.047) * 12, Math.sin(i * 1.047) * 12]; l.moveTo(x - a, y - b); l.lineTo(x + a, y + b); } l.stroke(); }); },
  cruz(l, c) { l.fillStyle = c; dosCaras((x) => { l.fillRect(x - 14, H * 0.54, 28, 84); l.fillRect(x - 42, H * 0.54 + 28, 84, 28); }); },
  // El chaleco rojo por delante, con su camisa blanca
  chaleco(l, c) { l.fillStyle = c; l.fillRect(0, 0, W * 0.5, H); l.fillStyle = '#fffdf6'; l.fillRect(PECHO - 22, 0, 44, H); l.fillStyle = '#ffd23f'; for (const y of [0.35, 0.5, 0.65, 0.8]) for (const x of [-32, 32]) redondo(l, PECHO + x, H * y, 5); },
  reflectante(l, c) { franja(l, 0.56, 0.1, c); franja(l, 0.76, 0.1, c); },
  habito(l, c) { l.fillStyle = c; dosCaras((x) => { l.beginPath(); l.ellipse(x, 0, 74, 100, 0, 0, 7); l.fill(); }); },
};

const oscuro = (color) => { const n = parseInt(color.slice(1), 16); return 0.3 * (n >> 16) + 0.59 * ((n >> 8) & 255) + 0.11 * (n & 255) < 120; };

/** @param logo el del TriGijón, como lo trae cargarModelo() */
export function pintarMaillots(logo) {
  const c = lienzo(W * COLUMNAS * MEDIDA, H * FILAS * MEDIDA);
  const l = c.getContext('2d');
  l.scale(MEDIDA, MEDIDA);
  PERSONAJES.forEach(({ maillot: [fondo, segundo, dibujo, letrero] }, i) => {
    l.save();
    l.translate((i % COLUMNAS) * W, Math.floor(i / COLUMNAS) * H);
    l.beginPath();
    l.rect(0, 0, W, H);
    l.clip();
    l.fillStyle = fondo;
    l.fillRect(0, 0, W, H);
    DIBUJOS[dibujo](l, segundo);
    // Se pinta mirando desde dentro: las letras van del revés
    dosCaras((x) => {
      l.save();
      l.translate(x, H * (x === ESPALDA ? 0.4 : 0.44));
      l.scale(-1, 1);
      let cuerpo = 62;
      do { cuerpo -= 2; l.font = `400 ${cuerpo}px "Lilita One", ${LETRA}`; } while (l.measureText(letrero).width > 156);
      l.textAlign = 'center';
      l.lineWidth = 8;
      l.lineJoin = 'round';
      l.strokeStyle = fondo;
      l.strokeText(letrero, 0, 0);
      l.fillStyle = oscuro(fondo) ? '#fffdf6' : '#17324d';
      l.fillText(letrero, 0, 0);
      l.restore();
    });
    l.restore();
  });
  l.drawImage(laminaTrigijon(logo), (TRIGIJON % COLUMNAS) * W, Math.floor(TRIGIJON / COLUMNAS) * H, W, H);
  return estampado(c);
}
