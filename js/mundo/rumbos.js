// Hacia dónde apunta la flecha de cada salida de una rotonda, en el cuadro de elegir y en las señales de la carretera.
// El ángulo de verdad no vale: dos salidas seguidas casi apuntan igual y pedaleando no se distinguen. Van de 45 en 45 grados,
// sin dos iguales y en el orden en que están las salidas. Hacia atrás del todo queda solo para dar la vuelta.

const OCTAVO = Math.PI / 4;
const RUMBOS = [-3, -2, -1, 0, 1, 2, 3];

/**
 * @param giros los de las salidas, sin la de dar la vuelta, de izquierda a derecha: 0 de frente, más hacia la derecha
 * @returns para cada una, su flecha: el reparto que menos se aparta de los giros de verdad
 */
export function rumbosDe(giros) {
  if (giros.length > RUMBOS.length) throw new Error(`Demasiadas salidas para una rotonda: ${giros.length}`);
  let mejor = { lejos: Infinity };
  const probar = (puestos, desde, lejos) => {
    if (lejos >= mejor.lejos) return;
    const cual = puestos.length;
    if (cual === giros.length) { mejor = { lejos, puestos }; return; }
    for (let i = desde; i < RUMBOS.length; i += 1) probar([...puestos, RUMBOS[i]], i + 1, lejos + (RUMBOS[i] * OCTAVO - giros[cual]) ** 2);
  };
  probar([], 0, 0);
  return mejor.puestos.map((n) => n * OCTAVO);
}
