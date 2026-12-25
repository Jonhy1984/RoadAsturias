// Los cruces, tranquilos: desde que sale el cuadro de elegir, o la señal, hasta dejar atrás la rotonda, nadie se acerca ni dice nada.
// Aquí solo se cuenta lo que falta. Quien vaya a empezar algo mira si le da tiempo a acabarlo. Los avisos del rodillo no pasan por aquí.
import { AVISO } from './libre.js';

export const SENAL = 250; // metros antes de la rotonda desde los que se va leyendo la señal, si no hay cuadro
const SALIDA = 40; // y los que se dejan después
const POR_SI_ACASO = 1.25; // por si en ese rato se coge velocidad
const DESPACIO = 1.5; // m/s: por debajo se cuenta como si se fuera a esto

/** Metros que faltan para la próxima zona tranquila: 0 si ya se está en ella, infinito si no hay ninguna por delante. */
export function hastaElCruce(recorrido, rodado, libre = null) {
  let falta = Infinity;
  if (libre) {
    if (libre.decidido) return 0;
    if (libre.oferta?.pregunta) falta = Math.max(0, libre.oferta.metros - AVISO);
  }
  const { s, vuelve } = recorrido.punto(rodado);
  const sentido = vuelve ? -1 : 1;
  for (const { s: [a, b] } of recorrido.via.rotondas) {
    const [entra, sale] = sentido > 0 ? [a, b] : [-b, -a];
    if (sale + SALIDA > s * sentido) falta = Math.min(falta, Math.max(0, entra - SENAL - s * sentido));
  }
  return falta;
}

/** Los segundos que quedan de poder empezar cosas, yendo a esa velocidad. */
export const margenHasta = (metros, velocidad) => metros / (Math.max(velocidad, DESPACIO) * POR_SI_ACASO);
