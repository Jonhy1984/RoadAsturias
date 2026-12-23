// Lo que llevan escrito las pancartas y los cartones de la afición. Frases inventadas, sin nombres de nadie.
import { lamina, LETRA } from '../dibujo/piezas.js';

const [CARTON, BLANCO, AMARILLO, AZUL, ROJO, TINTA] = ['#d9b27c', '#fffdf6', '#ffe14d', '#1d6fbf', '#c9302c', '#1b2433'];
/** [fondo, letra, renglones] */
const CARTELES = [
  [BLANCO, ROJO, ['¡PUXA', 'ASTURIES!']],
  [CARTON, TINTA, ['TOY EQUÍ', 'POR LA SIDRA']],
  [AMARILLO, TINTA, ['SONRÍE, QUE', 'HAY FOTO']],
  [CARTON, ROJO, ['¡MA, SALGO', 'NA TELE!']],
  [AZUL, BLANCO, ['¡AÚPA', 'ESES PATES!']],
  [BLANCO, TINTA, ['FALTA POCO', '(MENTIRA)']],
  [CARTON, TINTA, ['VENDO BICI', 'RAZÓN: ARRIBA']],
  [BLANCO, AZUL, ['EN COCHE YE', 'MÁS FÁCIL']],
  [AMARILLO, ROJO, ['¡NUN MIRES', 'LOS VATIOS!']],
  [CARTON, AZUL, ['LA MIO GÜELA', 'SUBE MÁS']],
  [ROJO, BLANCO, ['¡VENGA, QUE', 'TÁ FRÍA!']],
  [BLANCO, ROJO, ['DESPUÉS HAY', 'QUE BAXAR']],
];
export const CUANTOS = CARTELES.length;
export const [COLUMNAS, FILAS] = [2, 6];

/** Todos en una lámina. El cartel n está en la columna n % COLUMNAS, contando las filas desde arriba. */
export const pintarCarteles = () => lamina(512 * COLUMNAS, 256 * FILAS, (l) => {
  CARTELES.forEach(([fondo, letra, renglones], n) => {
    l.save();
    l.translate((n % COLUMNAS) * 512, Math.floor(n / COLUMNAS) * 256);
    l.fillStyle = fondo;
    l.fillRect(0, 0, 512, 256);
    l.fillStyle = letra;
    l.textAlign = 'center';
    l.textBaseline = 'middle';
    renglones.forEach((texto, i) => {
      l.save();
      l.translate(256, 74 + i * 112);
      l.rotate(((n % 3) - 1) * 0.025);
      let cuerpo = 112;
      do { cuerpo -= 4; l.font = `900 ${cuerpo}px "Lilita One", "Arial Black", ${LETRA}`; } while (l.measureText(texto).width > 465);
      l.fillText(texto, 0, 0);
      l.restore();
    });
    l.restore();
  });
});
