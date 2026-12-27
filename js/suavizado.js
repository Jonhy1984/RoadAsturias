// Los vatios que se enseñan: la media de los últimos segundos, para que el número no baile. Lo que se guarda y lo que usa el rodillo va sin suavizar.

export const VENTANA = 3; // segundos. Con 5 baila menos y tarda más en enterarse

export class Suavizado {
  #lecturas = []; // [hora, valor], cada una vale hasta la siguiente
  #ventana;

  constructor(segundos = VENTANA) { this.#ventana = segundos * 1000; }

  /** Apunta lo que se lee ahora y devuelve lo que se enseña. Sin dato, o al dejar de pedalear, no espera. */
  pasar(ahora, valor) {
    if (!valor) {
      this.#lecturas = [];
      return valor;
    }
    const lista = this.#lecturas;
    if (lista.at(-1)?.[1] !== valor) lista.push([ahora, valor]);
    const desde = ahora - this.#ventana;
    while (lista.length > 1 && lista[1][0] <= desde) lista.shift();
    let suma = 0;
    lista.forEach(([hora, v], i) => { suma += v * ((lista[i + 1]?.[0] ?? ahora) - Math.max(hora, desde)); });
    const rato = ahora - Math.max(lista[0][0], desde);
    return rato > 0 ? suma / rato : valor;
  }
}
