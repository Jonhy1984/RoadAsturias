// Los maillots de los ciclistas de la carretera, todos en una lámina: así la tarjeta gráfica los pinta de una tacada.
import { PERSONAJES } from '../compania/personajes.js';
import { LETRA } from './piezas.js';
import { estampado, lienzo } from './torno.js';

export const COLUMNAS = 4;
export const FILAS = Math.ceil(PERSONAJES.length / COLUMNAS);
const [W, H] = [512, 256];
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
  reflectante(l, c) { franja(l, 0.56, 0.1, c); franja(l, 0.76, 0.1, c); },
  habito(l, c) { l.fillStyle = c; dosCaras((x) => { l.beginPath(); l.ellipse(x, 0, 74, 100, 0, 0, 7); l.fill(); }); },
};

const oscuro = (color) => { const n = parseInt(color.slice(1), 16); return 0.3 * (n >> 16) + 0.59 * ((n >> 8) & 255) + 0.11 * (n & 255) < 120; };

export function pintarMaillots() {
  const c = lienzo(W * COLUMNAS, H * FILAS);
  const l = c.getContext('2d');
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
  return estampado(c);
}
