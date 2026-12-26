// Traduce los paquetes Bluetooth (bytes) a vatios, cadencia y pulso.
// Formatos oficiales del Bluetooth SIG: Indoor Bike Data (0x2AD2),
// Cycling Power Measurement (0x2A63) y Heart Rate Measurement (0x2A37).

/** Rodillo, servicio Fitness Machine (FTMS). Lo que no venga en el paquete queda sin definir. */
export function leerIndoorBike(vista) {
  const avisos = vista.getUint16(0, true);
  const hay = (bit) => (avisos & (1 << bit)) !== 0;
  const dato = {};
  let i = 2;
  // Velocidad instantánea, en km/h: la que calcula el rodillo por su cuenta. Este bit va al revés, 0 = presente
  if (!hay(0)) { dato.velocidad = vista.getUint16(i, true) / 100; i += 2; }
  if (hay(1)) i += 2; // velocidad media
  if (hay(2)) { dato.cadencia = vista.getUint16(i, true) / 2; i += 2; }
  if (hay(3)) i += 2; // cadencia media
  if (hay(4)) i += 3; // distancia
  if (hay(5)) i += 2; // resistencia
  if (hay(6)) dato.vatios = vista.getInt16(i, true);
  return dato;
}

/**
 * Rodillo, servicio Cycling Power. La cadencia no viene hecha: llega un contador de
 * pedaladas y la hora de la última, así que hay que recordar el paquete anterior.
 */
export function crearLectorPotencia() {
  let anterior = null;
  let cadencia = 0;
  let ultimaPedalada = 0;

  return function leerPotencia(vista, ahora) {
    const avisos = vista.getUint16(0, true);
    const hay = (bit) => (avisos & (1 << bit)) !== 0;
    const dato = { vatios: vista.getInt16(2, true) };
    let i = 4;
    // Reparto entre las piernas, en medios puntos. Solo sirve si el medidor dice que es el de la izquierda
    if (hay(0)) { if (hay(1)) dato.izquierda = vista.getUint8(i) / 2; i += 1; }
    if (hay(2)) i += 2; // par acumulado
    if (hay(4)) i += 6; // vueltas de rueda
    if (!hay(5)) return dato;

    const vueltas = vista.getUint16(i, true);
    const hora = vista.getUint16(i + 2, true); // en 1/1024 de segundo
    if (anterior) {
      // Los contadores dan la vuelta al llegar a 65535
      const masVueltas = (vueltas - anterior.vueltas) & 0xffff;
      const masTiempo = (hora - anterior.hora) & 0xffff;
      if (masVueltas > 0 && masTiempo > 0) {
        const nueva = (masVueltas * 1024 * 60) / masTiempo;
        if (nueva < 250) cadencia = nueva;
        ultimaPedalada = ahora;
      } else if (ahora - ultimaPedalada > 3000) {
        cadencia = 0;
      }
    }
    anterior = { vueltas, hora };
    dato.cadencia = cadencia;
    return dato;
  };
}

/** Banda de pulso. `contacto` es false solo si la banda dice que no toca la piel. */
export function leerPulso(vista) {
  const avisos = vista.getUint8(0);
  const pulso = avisos & 1 ? vista.getUint16(1, true) : vista.getUint8(1);
  const sabeSiToca = (avisos & 4) !== 0;
  const toca = (avisos & 2) !== 0;
  return { pulso, contacto: pulso > 0 && (!sabeSiToca || toca) };
}
