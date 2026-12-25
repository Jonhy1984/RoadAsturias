// La otra persona de la casa te espera en la cuneta, en el metro «cita» de la carretera, a la ida y una vez por pasada. Solo cuentas, sin pantalla.
import { CITA } from './frases/cita.js';
import { PERSONAJES } from './personajes.js';

const SALE = [60, 190]; // metros por delante a los que se pone
const RESERVA = 500; // y los que lleva la carretera sin que salga nadie más, para que no se pisen

export class Cita {
  #memoria;
  #enCasa;
  #vista = false;

  /** @param enCasa() con quién vive quien rueda: { nombre, muneco }, o null */
  constructor({ memoria, enCasa }) {
    this.#memoria = memoria;
    this.#enCasa = enCasa;
  }

  olvidar() { this.#vista = false; }

  /** Si toca que salga, en «sale»; y en «reserva», si está tan cerca que no tiene que salir nadie más. */
  mirar(rodado, recorrido) {
    const cita = recorrido.via?.ficha?.cita;
    if (!cita) return {};
    const falta = cita - recorrido.punto(rodado).s;
    if (falta < -RESERVA || falta > RESERVA) { this.#vista = false; return {}; }
    // A la vuelta los metros de la carretera van para atrás
    const m = rodado + falta;
    if (falta < 0 || this.#vista || Math.abs(recorrido.punto(m).s - cita) > 1) return {};
    const otro = this.#enCasa();
    if (!otro) return {};
    if (falta < SALE[0] || falta > SALE[1]) return { reserva: true };
    this.#vista = true;
    return { reserva: true, sale: { quien: PERSONAJES.find((p) => p.papel === 'casa' && p.muneco === otro.muneco), nombre: otro.nombre, delante: falta } };
  }

  frase(corta) {
    return corta ? this.#memoria.sacar('cita, cortas', CITA.cortas) : this.#memoria.sacar('cita', [...CITA.cortas, ...CITA.largas]);
  }
}
