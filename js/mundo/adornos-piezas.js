// Lo que comparten los adornos de las salidas: colores, cajas, formas repetidas y la gente de madera.
import * as T from '../terceros/three.module.min.js';
import { bola, ensamblar, palo, tono, unaVez } from '../dibujo/juguete.js';
import { en } from '../dibujo/piezas.js';
import { esfera, mezclar, torneado } from '../dibujo/torno.js';

export const [BLANCO, MADERA, OSCURO, GRIS, CARBON, PIEL, ROJO, AMARILLO, AZUL, VERDE] = ['#fffdf6', '#b98247', '#3a3d45', '#a9a294', '#22201f', '#e2b27c', '#d8342b', '#ffc83d', '#1f5fa8', '#3f9b3c'].map(tono);
export const VIVOS = [ROJO, AMARILLO, AZUL, VERDE, tono('#e8742c'), tono('#a44bb0'), tono('#22a7a0')];
export const caja = (x, y, z, color, matriz) => [new T.BoxGeometry(x, y, z), color, matriz];
export const uno = (forma, material) => { const m = new T.Mesh(forma, material); m.castShadow = true; m.receiveShadow = true; return m; };

/** Una forma repetida en varios sitios: [matriz, color]. */
export function repetida(forma, material, sitios) {
  const m = new T.InstancedMesh(forma, material, sitios.length);
  sitios.forEach(([sitio, color], i) => { m.setMatrixAt(i, sitio); if (color) m.setColorAt(i, color); });
  m.computeBoundingSphere();
  m.castShadow = true;
  return m;
}

// ---------- Gente ----------

const formasDeGente = unaVez(() => ({
  camisa: ensamblar([[torneado(0.78, 1.42, (v) => 0.19 * Math.sin(Math.PI * mezclar(0.24, 0.86, v)) ** 0.6, { vueltas: 16, anillos: 8 }), BLANCO]]),
  resto: ensamblar([
    ...[-0.09, 0.09].map((x) => palo([x, 0.82, 0], [x, 0.04, 0], 0.09, 0.075, OSCURO)),
    bola(0.15, PIEL, en(0, 1.6, 0), 14), [esfera(0.155, 0.1, 0.155, 14, 8), CARBON, en(0, 1.68, -0.02)],
  ]),
  brazo: ensamblar([palo([0, 0, 0], [0, 0.55, 0], 0.055, 0.045, PIEL)]),
}));

/** Gente de pie: [x, y, z, hacia dónde mira]. Con «animan», levantan los brazos y botan. */
export function gente(sitios, barniz, animan = false) {
  const { camisa, resto, brazo } = formasDeGente();
  const cuerpos = sitios.map(([x, y, z, giro]) => en(x, y, z, { gy: giro }));
  const camisas = repetida(camisa, barniz, cuerpos.map((c, i) => [c, VIVOS[(i * 5) % VIVOS.length]]));
  const demas = repetida(resto, barniz, cuerpos.map((c) => [c]));
  const suelto = (lado, t) => en(0.2 * lado, 1.3, 0, animan ? { gz: -lado * (0.25 + 0.3 * Math.sin(t)) } : { gz: -lado * 2.75, gx: 0.3 });
  const brazos = repetida(brazo, barniz, cuerpos.flatMap((c, i) => [-1, 1].map((lado) => [c.clone().multiply(suelto(lado, i))])));
  const mallas = [camisas, demas, brazos];
  for (const m of mallas) m.frustumCulled = false;
  let reloj = 0;
  const bote = new T.Matrix4();
  const mover = (dt) => {
    if (!animan) return;
    reloj += dt;
    cuerpos.forEach((c, i) => {
      bote.copy(c);
      bote.elements[13] += Math.abs(Math.sin(reloj * 5 + i * 1.7)) * 0.13;
      camisas.setMatrixAt(i, bote);
      demas.setMatrixAt(i, bote);
      [-1, 1].forEach((lado, k) => brazos.setMatrixAt(i * 2 + k, bote.clone().multiply(suelto(lado, reloj * 9 + i))));
    });
    for (const m of mallas) m.instanceMatrix.needsUpdate = true;
  };
  return { mallas, mover };
}
