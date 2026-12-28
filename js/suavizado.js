// Los vatios que se enseñan: la media de los últimos segundos, para que el número no baile. Lo que se guarda y lo que usa el rodillo va sin suavizar.

// Segundos de media: en una serie corta hay que enterarse pronto, y en un bloque largo, que no baile
const SIN_ENTRENO = 5;
const VENTANAS = [[60, 3], [300, 5], [Infinity, 10]]; // [bloques de hasta tantos segundos, media]

/** @param bloque { segundos } el del entreno, o nada si no lo hay */
export const ventanaDe = (bloque) => (bloque ? VENTANAS.find(([hasta]) => bloque.segundos <= hasta)[1] : SIN_ENTRENO);

export class Suavizado {
  #lecturas = []; // [hora, valor], cada una vale hasta la siguiente
  #bloque;

  /** Apunta lo que se lee ahora y devuelve lo que se enseña. Sin dato, o al dejar de pedalear, no espera. En cada bloque del entreno la media empieza de cero. */
  pasar(ahora, valor, bloque) {
    if (bloque !== this.#bloque) {
      this.#lecturas = [];
      this.#bloque = bloque;
    }
    if (!valor) {
      this.#lecturas = [];
      return valor;
    }
    const lista = this.#lecturas;
    if (lista.at(-1)?.[1] !== valor) lista.push([ahora, valor]);
    const desde = ahora - ventanaDe(bloque) * 1000;
    while (lista.length > 1 && lista[1][0] <= desde) lista.shift();
    let suma = 0;
    lista.forEach(([hora, v], i) => { suma += v * ((lista[i + 1]?.[0] ?? ahora) - Math.max(hora, desde)); });
    const rato = ahora - Math.max(lista[0][0], desde);
    return rato > 0 ? suma / rato : valor;
  }
}
