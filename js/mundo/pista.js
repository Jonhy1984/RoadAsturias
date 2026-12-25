// La forma del velódromo: 250 metros justos, medidos por la línea negra, con curvas peraltadas.
// Solo números. «s» son los metros desde la meta y «u» lo que se sube por la madera desde la línea negra.

export const VUELTA = 250;
export const ANCHO = 7;
const RECTA = 44;
const ENTRADA = 15; // la curva no empieza de golpe: el peralte sube poco a poco
const RADIO = 21;
const PERALTE_RECTA = (12 * Math.PI) / 180;
const PERALTE_CURVA = (42 * Math.PI) / 180;
const MUESTRAS = 2000;
const PASO = VUELTA / MUESTRAS;

const suave = (x) => x * x * (3 - 2 * x);

/** De 0 (recta) a 1 (plena curva). */
function cuantaCurva(s) {
  const media = VUELTA / 2;
  const enMedia = ((s % media) + media) % media;
  const desdeElCentro = Math.abs(enMedia - media / 2);
  const finCurva = media / 2 - RECTA / 2; // distancia del centro de la curva al inicio de la recta
  if (desdeElCentro >= finCurva) return 0;
  return suave(Math.min(1, (finCurva - desdeElCentro) / ENTRADA));
}

const tabla = (() => {
  const curva = new Float64Array(MUESTRAS + 1);
  for (let i = 0; i <= MUESTRAS; i += 1) curva[i] = cuantaCurva(i * PASO);
  // La curvatura se ajusta para que la vuelta cierre exactamente en 360 grados
  let suma = 0;
  for (let i = 0; i < MUESTRAS; i += 1) suma += ((curva[i] + curva[i + 1]) / 2) * PASO;
  const curvatura = (2 * Math.PI) / suma;
  const x = new Float64Array(MUESTRAS + 1);
  const z = new Float64Array(MUESTRAS + 1);
  const rumbo = new Float64Array(MUESTRAS + 1);
  for (let i = 0; i < MUESTRAS; i += 1) {
    rumbo[i + 1] = rumbo[i] + ((curva[i] + curva[i + 1]) / 2) * PASO * curvatura;
    const medio = (rumbo[i] + rumbo[i + 1]) / 2;
    x[i + 1] = x[i] + Math.sin(medio) * PASO;
    z[i + 1] = z[i] + Math.cos(medio) * PASO;
  }
  const mitad = MUESTRAS / 2;
  return { curva, curvatura, x, z, rumbo, centro: { x: x[mitad] / 2, z: z[mitad] / 2 } };
})();

export const RADIO_CURVA = 1 / tabla.curvatura;

/** Punto de la línea negra: posición, rumbo (0 mira a +z, y se gira a la izquierda), curvatura y peralte. */
export function punto(s) {
  const enVuelta = ((s % VUELTA) + VUELTA) % VUELTA;
  const i = Math.min(Math.floor(enVuelta / PASO), MUESTRAS - 1);
  const t = enVuelta / PASO - i;
  const entre = (lista) => lista[i] + (lista[i + 1] - lista[i]) * t;
  const curva = entre(tabla.curva);
  return {
    x: entre(tabla.x) - tabla.centro.x,
    z: entre(tabla.z) - tabla.centro.z,
    rumbo: entre(tabla.rumbo),
    curvatura: curva * tabla.curvatura,
    peralte: PERALTE_RECTA + (PERALTE_CURVA - PERALTE_RECTA) * curva,
  };
}

/** Punto a «lado» metros hacia fuera (a la derecha del ciclista) y «alto» metros del suelo. */
export function junto(s, lado, alto = 0) {
  const p = punto(s);
  return [p.x - Math.cos(p.rumbo) * lado, alto, p.z + Math.sin(p.rumbo) * lado];
}

/** Punto sobre la madera. */
export function enMadera(s, u) {
  const { peralte } = punto(s);
  return junto(s, u * Math.cos(peralte), u * Math.sin(peralte));
}

const RUEDAS = [-0.43, 0.6]; // dónde pisan las de atrás y las de delante, a lo largo de la bici
const POR_ENCIMA = 0.005; // la madera se dibuja en tablones rectos: así no asoman por la goma

/**
 * Cómo queda una bici con las dos ruedas pisando la madera: { sitio, rumbo, cuesta }, en metros y radianes.
 * Por arriba, al entrar en la curva la madera sube bastante, y al salir baja: la bici va cuesta arriba y cuesta abajo aunque siga su carril.
 */
export function apoyada(s, u) {
  const [a, b] = [enMadera(s - 0.5, u), enMadera(s + 0.5, u)];
  const estira = Math.hypot(...b.map((v, i) => v - a[i])); // por fuera se anda más que por la línea negra
  const [atras, delante] = RUEDAS.map((z) => enMadera(s + z / estira, u));
  const [dx, dy, dz] = delante.map((v, i) => v - atras[i]);
  const parte = -RUEDAS[0] / (RUEDAS[1] - RUEDAS[0]);
  return {
    sitio: [atras[0] + dx * parte, atras[1] + dy * parte + POR_ENCIMA, atras[2] + dz * parte],
    rumbo: Math.atan2(dx, dz),
    cuesta: Math.atan2(dy, Math.hypot(dx, dz)),
  };
}
