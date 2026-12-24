// Un río junto a la carretera: por dónde va, lo ancho que es y a qué altura lleva el agua. Solo números; lo dibuja rio.js.

const CELDA = 60;
const LEJOS = 45; // hasta dónde se nota la orilla en el terreno

export class Cauce {
  #celdas = new Map(); // los puntos que mandan en cada cuadro de 60 metros

  /** @param puntos [x, z, ancho, altura del agua], río abajo */
  constructor({ nombre, p }) {
    Object.assign(this, { nombre, p });
    p.forEach(([x, z, ancho], i) => {
      const radio = ancho / 2 + LEJOS + CELDA;
      for (let a = Math.floor((x - radio) / CELDA); a <= (x + radio) / CELDA; a += 1) {
        for (let b = Math.floor((z - radio) / CELDA); b <= (z + radio) / CELDA; b += 1) {
          const clave = a * 100003 + b;
          if (!this.#celdas.has(clave)) this.#celdas.set(clave, []);
          this.#celdas.get(clave).push(i);
        }
      }
    });
  }

  /** Metros hasta la orilla, negativos dentro del agua, su altura y el punto del río. Null si queda lejos. */
  mirar(x, z) {
    let mejor = null;
    for (const i of this.#celdas.get(Math.floor(x / CELDA) * 100003 + Math.floor(z / CELDA)) ?? []) {
      const [a, b] = [this.p[i], this.p[Math.min(i + 1, this.p.length - 1)]];
      const [vx, vz] = [b[0] - a[0], b[1] - a[1]];
      const t = Math.min(1, Math.max(0, ((x - a[0]) * vx + (z - a[1]) * vz) / (vx * vx + vz * vz || 1)));
      const d = Math.hypot(a[0] + vx * t - x, a[1] + vz * t - z) - (a[2] + (b[2] - a[2]) * t) / 2;
      if (!mejor || d < mejor.d) mejor = { d, y: a[3] + (b[3] - a[3]) * t, i };
    }
    return mejor && mejor.d < LEJOS ? { ...mejor, corta: true, rio: this } : null;
  }

  /** Hacia dónde corre el agua en ese punto, en radianes. */
  rumbo(i) {
    const [a, b] = [this.p[Math.max(0, i - 1)], this.p[Math.min(this.p.length - 1, i + 1)]];
    return Math.atan2(b[0] - a[0], b[1] - a[1]);
  }

  /** Un punto del río a «lado» metros a la derecha del centro, mirando río abajo. */
  junto(i, lado) {
    const [x, z, , y] = this.p[i];
    const r = this.rumbo(i);
    return [x - Math.cos(r) * lado, y, z + Math.sin(r) * lado];
  }
}

/** Los trozos de carretera que van por encima del agua, de orilla a orilla: [desde, hasta, río]. */
export function cruces(cauces, { x, z }, paso) {
  const lista = [];
  for (const rio of cauces) {
    let abierto = null;
    for (let i = 0; i < x.length; i += 1) {
      const moja = (rio.mirar(x[i], z[i])?.d ?? Infinity) < 1;
      if (moja && !abierto) lista.push(abierto = [i * paso, i * paso, rio]);
      else if (moja) abierto[1] = i * paso;
      else if (abierto && i * paso - abierto[1] > 30) abierto = null;
    }
  }
  return lista.map(([a, b, rio]) => [a - 12, b + 12, rio]);
}
