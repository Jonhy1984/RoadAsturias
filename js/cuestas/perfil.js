// Un recorrido corto e inventado para estrenar las cuestas en el rodillo: de menos a más y con una bajada en medio.
// Las carreteras de verdad saben decir lo mismo: qué pendiente hay en cada metro.

export const TRAMOS = [
  { metros: 400, pendiente: 0 },
  { metros: 500, pendiente: 2 },
  { metros: 300, pendiente: 0 },
  { metros: 500, pendiente: 4 },
  { metros: 300, pendiente: -3 },
  { metros: 500, pendiente: 6 },
  { metros: 400, pendiente: 0 },
];

let suma = 0;
for (const tramo of TRAMOS) { tramo.inicio = suma; suma += tramo.metros; }
export const LARGO = suma;

/** El tramo en el que cae ese metro, o undefined si ya se ha acabado. */
export function tramoEn(metros) {
  return TRAMOS.find((t) => metros < t.inicio + t.metros);
}

/** Puntos [metro, altura] del dibujo. */
export function siluetaDe(tramos) {
  let altura = 0;
  return [[0, 0], ...tramos.map((t) => [t.inicio + t.metros, altura += (t.metros * t.pendiente) / 100])];
}
