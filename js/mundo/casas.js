// Las casas de una carretera, solo con números: dónde están, cómo se asientan en el terreno y qué tejado llevan. Las dibuja paisaje.js.

import { MEDIO_ANCHO } from './carretera.js';

export class Casas {
  lista = [];
  #rejilla = new Map();

  /** @param porMetro en cuántas partes va cada metro del sitio: en las carreteras muy grandes, en una sola */
  constructor(datos, porMetro = 2) {
    for (let i = 0; i < datos.length; i += 6) {
      if (!datos[i + 3]) continue; // quitada: solares.js
      const c = { x: datos[i] / porMetro, z: datos[i + 1] / porMetro, giro: datos[i + 2] / 1000, largo: datos[i + 3] / 10, ancho: datos[i + 4] / 10, alto: datos[i + 5] / 10, numero: i / 6 };
      this.lista.push(c);
      const clave = `${Math.floor(c.x / 50)},${Math.floor(c.z / 50)}`;
      if (!this.#rejilla.has(clave)) this.#rejilla.set(clave, []);
      this.#rejilla.get(clave).push(c);
    }
  }

  tocan(x, z, margen) {
    const [a, b] = [Math.floor(x / 50), Math.floor(z / 50)];
    for (let i = a - 1; i <= a + 1; i += 1) {
      for (let j = b - 1; j <= b + 1; j += 1) {
        for (const c of this.#rejilla.get(`${i},${j}`) ?? []) {
          const [dx, dz] = [x - c.x, z - c.z];
          const l = dx * Math.sin(c.giro) + dz * Math.cos(c.giro);
          const t = dx * Math.cos(c.giro) - dz * Math.sin(c.giro);
          if (Math.abs(l) < c.largo / 2 + margen && Math.abs(t) < c.ancho / 2 + margen) return true;
        }
      }
    }
    return false;
  }
}

/** Si alguna de sus cuatro paredes llega al asfalto. Una nave larga puede tener el medio bien lejos y la punta en la carretera. */
function pisaLaCalzada({ x, z, giro, largo, ancho }, via) {
  const lejos = (px, pz, radio) => via.linea.mirar(px, pz, radio, via.alturas).d;
  const alcance = Math.hypot(largo, ancho) / 2 + MEDIO_ANCHO;
  if (lejos(x, z, alcance) >= alcance) return false;
  const [n, m] = [Math.ceil(largo / 2), Math.ceil(ancho / 2)];
  const toca = (i, j) => {
    const [u, v] = [(i / n - 0.5) * largo, (j / m - 0.5) * ancho];
    return lejos(x + u * Math.sin(giro) + v * Math.cos(giro), z + u * Math.cos(giro) - v * Math.sin(giro), 12) < MEDIO_ANCHO;
  };
  for (let i = 0; i <= n; i += 1) if (toca(i, 0) || toca(i, m)) return true;
  for (let j = 1; j < m; j += 1) if (toca(0, j) || toca(n, j)) return true;
  return false;
}

/** Las que no estorban a ninguna carretera: las demás no se levantan. */
export function seLevanta(casa, via) {
  const { x, z, largo, ancho } = casa;
  const medio = Math.min(ancho, largo) / 2;
  return via.distancia(x, z, 40) >= medio + 3.9 && via.libre(x, z, 40) >= medio + 2.3 && via.distanciaAutovia(x, z) >= 14 && !pisaLaCalzada(casa, via);
}

/** A qué altura queda el suelo de la casa y cuánto baja la pared para llegar a la esquina más honda. */
export function asiento({ x, z, giro, largo, ancho }, via) {
  const [l, a] = [largo / 2, ancho / 2];
  const esquinas = [[l, a], [l, -a], [-l, a], [-l, -a]].map(([u, v]) => via.suelo(x + u * Math.sin(giro) + v * Math.cos(giro), z + u * Math.cos(giro) - v * Math.sin(giro)));
  const suelo = (Math.max(...esquinas) + Math.min(...esquinas)) / 2 + 0.1;
  return { suelo, fondo: suelo - Math.min(...esquinas) + 1.5 };
}

/** Azotea o tejado a dos aguas, con lo que sube la cumbre y lo que vuela el alero. */
export const cubierta = ({ ancho, alto }) => ({ azotea: alto > 11 || ancho > 24, cumbre: Math.min(ancho * 0.28, 3.2), vuelo: 0.45 });
