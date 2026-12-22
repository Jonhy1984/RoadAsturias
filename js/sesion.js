// El cronómetro: cuenta solo mientras llegan datos y se para solo si hay un corte.

/** Tope por salto, para no sumar el rato que el PC estuvo dormido. */
const SALTO_MAXIMO = 5000;

export class Sesion {
  estado = 'parada'; // parada, en marcha o pausada
  milisegundos = 0;
  cortes = 0;
  #ultimo = 0;

  empezar(ahora) {
    this.milisegundos = 0;
    this.cortes = 0;
    this.seguir(ahora);
  }

  seguir(ahora) {
    this.#ultimo = ahora;
    this.estado = 'en marcha';
  }

  avanzar(ahora) {
    if (this.estado !== 'en marcha') return;
    this.milisegundos += Math.min(ahora - this.#ultimo, SALTO_MAXIMO);
    this.#ultimo = ahora;
  }

  pausar(ahora) {
    this.avanzar(ahora);
    if (this.estado === 'en marcha') this.estado = 'pausada';
  }

  /** Devuelve true si el corte ha pausado la sesión. */
  corte(ahora) {
    if (this.estado !== 'en marcha') return false;
    this.pausar(ahora);
    this.cortes += 1;
    return true;
  }

  parar(ahora) {
    this.avanzar(ahora);
    this.estado = 'parada';
  }
}

export function formatoTiempo(milisegundos) {
  const total = Math.floor(milisegundos / 1000);
  const dos = (n) => String(n).padStart(2, '0');
  const horas = Math.floor(total / 3600);
  const resto = `${dos(Math.floor(total / 60) % 60)}:${dos(total % 60)}`;
  return horas ? `${horas}:${resto}` : resto;
}
