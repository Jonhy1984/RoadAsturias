// Cuál es el siguiente al moverse con las flechas. Solo cuentas, sin pantalla.
const DE_LADO = 24; // píxeles que se puede apartar de la fila al ir a los lados
const FILA = 30; // y lo que puede variar la altura dentro de una fila

/** Lo que falta para que dos tramos se toquen; 0 si ya se pisan. */
const hueco = (a1, a2, b1, b2) => Math.max(0, b1 - a2, a1 - b2);
const medio = (a, b) => (a + b) / 2;

/**
 * El sitio, de la lista, al que se va desde una caja en esa dirección, o -1 si no hay.
 * Las cajas, como las de getBoundingClientRect. Hacia los lados no se sale de la fila.
 */
export function vecino(desde, cajas, flecha) {
  const tumbado = flecha === 'ArrowLeft' || flecha === 'ArrowRight';
  const sentido = flecha === 'ArrowRight' || flecha === 'ArrowDown' ? 1 : -1;
  const [ini, fin, otroIni, otroFin] = tumbado ? ['left', 'right', 'top', 'bottom'] : ['top', 'bottom', 'left', 'right'];
  const sitios = [];
  cajas.forEach((caja, i) => {
    const avance = sentido * (medio(caja[ini], caja[fin]) - medio(desde[ini], desde[fin]));
    const pisado = Math.min(caja[fin], desde[fin]) - Math.max(caja[ini], desde[ini]);
    // Lo que está casi a la misma altura no está ni más arriba ni más abajo
    if (avance <= 1 || pisado > Math.min(caja[fin] - caja[ini], desde[fin] - desde[ini]) / 2) return;
    const aparte = hueco(desde[otroIni], desde[otroFin], caja[otroIni], caja[otroFin]);
    if (tumbado && aparte > DE_LADO) return;
    const torcido = Math.abs(medio(caja[otroIni], caja[otroFin]) - medio(desde[otroIni], desde[otroFin]));
    sitios.push({ i, lejos: Math.max(0, -pisado), torcido: aparte + 0.2 * torcido });
  });
  // Primero la fila de al lado, y en ella lo que quede más enfrente
  const primera = Math.min(...sitios.map((s) => s.lejos)) + FILA;
  return sitios.filter((s) => s.lejos <= primera).sort((a, b) => a.lejos * tumbado - b.lejos * tumbado || a.torcido - b.torcido)[0]?.i ?? -1;
}

/** El más cercano a una caja, en cualquier dirección, o -1. */
export function cercano(desde, cajas) {
  let mejor = -1;
  let menos = Infinity;
  cajas.forEach((caja, i) => {
    const cuesta = Math.hypot(medio(caja.left, caja.right) - medio(desde.left, desde.right), medio(caja.top, caja.bottom) - medio(desde.top, desde.bottom));
    if (cuesta < menos) { menos = cuesta; mejor = i; }
  });
  return mejor;
}
