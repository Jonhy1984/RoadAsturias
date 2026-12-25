// Convierte vatios en velocidad: lo que empuja el ciclista contra el aire, el roce y la cuesta.

const GRAVEDAD = 9.81;
const PASO = 0.05; // segundos de cada pasito de cálculo
/** Arrancando casi parado, los vatios darían una fuerza infinita: se topa en lo que empuja una pierna. */
const EMPUJE_MAXIMO = 220;
/** Frenada suave, en m/s², cuando la sesión se pausa. */
const FRENADA = 2.2;

/**
 * Por la carretera, al dejar de pedalear en llano se para bastante antes de lo que dan las cuentas: así lo notan las piernas de quien rueda.
 * m/s² de más; hasta qué velocidad va entero y a cuál ya no se nota; y cuesta abajo, en %, desde dónde empieza a quitarse y desde dónde se rueda libre.
 */
const DEJARSE_IR = { freno: 0.3, velocidad: [8.5, 14], bajando: [0.3, 0.9] };

/** Ese frenado, en m/s², yendo a esa velocidad sin dar pedales. Pedaleando no se usa. */
export function frenoSinPedalear(velocidad, pendiente) {
  const falta = (x, [a, b]) => Math.min(1, Math.max(0, (b - x) / (b - a)));
  return DEJARSE_IR.freno * falta(velocidad, DEJARSE_IR.velocidad) * falta(-pendiente, DEJARSE_IR.bajando);
}

/** Valores típicos de un ciclista de carretera, no medidos. El peso del ciclista es un ajuste. */
export const PESO_DE_EJEMPLO = 75;
export const BICI = { peso: 8, aire: 0.3, roce: 0.004, transmision: 0.975 };
export const DENSIDAD_AIRE = 1.2;
/**
 * Por las carreteras de Asturias: asfalto de verdad, curvas y algo de aire, y en el peso, además de la bici, bidones, ropa y zapatillas.
 * Ajustado a una salida real por La Madera, así que es orientativo. Al rodillo se le sigue mandando lo de BICI, como siempre.
 */
export const EN_CARRETERA = { ...BICI, peso: 10, aire: 0.34, roce: 0.006 };

export function resistencia(velocidad, peso, pendiente = 0, bici = BICI) {
  const normal = (peso + bici.peso) * GRAVEDAD;
  const angulo = Math.atan(pendiente / 100);
  const roce = velocidad > 0 ? bici.roce * normal * Math.cos(angulo) : 0;
  return 0.5 * DENSIDAD_AIRE * bici.aire * velocidad * velocidad + roce + normal * Math.sin(angulo);
}

/** Nueva velocidad (m/s) y metros recorridos tras un rato empujando a esos vatios. @param freno m/s² que se pierden de más */
export function avanzar({ velocidad, segundos, vatios, peso, pendiente = 0, frenar = false, freno = 0, bici = BICI }) {
  let metros = 0;
  // Un 5 % más de masa por lo que cuesta poner a girar las ruedas
  const masa = (peso + bici.peso) * 1.05;
  for (let queda = segundos; queda > 1e-9; queda -= PASO) {
    const dt = Math.min(PASO, queda);
    const empuje = Math.min((Math.max(0, vatios) * bici.transmision) / Math.max(velocidad, 0.1), EMPUJE_MAXIMO);
    const aceleracion = frenar ? -FRENADA : (empuje - resistencia(velocidad, peso, pendiente, bici)) / masa - freno;
    const nueva = Math.max(0, velocidad + aceleracion * dt);
    metros += ((velocidad + nueva) / 2) * dt;
    velocidad = nueva;
  }
  return { velocidad, metros };
}
