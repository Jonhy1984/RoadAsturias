// Lo que pasa por ir muy despacio cuesta arriba o a tope cuesta abajo. Va por niveles: cuanto más rato, o más deprisa, más gorda.
// Solo cuentas, sin pantalla. No cambia la velocidad ni la dureza.
import { DEPRISA, DESPACIO, MULTADO, NOMBRES, PERDONADO } from './frases.js';

const KMH = 1 / 3.6;
/** De cada nivel, lo que puede salir. */
export const NIVELES = {
  despacio: [['caracol', 'telarana'], ['andarina', 'carretilla'], ['buitres', 'sofa']],
  deprisa: [['mosca', 'radar'], ['moto', 'patinete'], ['helicoptero', 'ovni']],
};
/** Despacio: a partir de esta cuesta, por debajo de esta velocidad, o de esta parte de lo que se traía si ya iba lento. */
const LENTO = { cuesta: 4, velocidad: 7 * KMH, bajon: 0.6, tope: 12 * KMH, rato: [10, 38, 70] };
/** Deprisa: la velocidad de cada nivel, o los segundos seguidos que hay que llevar por encima de la primera. */
const RAPIDO = { velocidad: [52, 64, 76].map((v) => v * KMH), rato: [4, 24, 48], afloja: 42 * KMH };
const DESCANSO = 420; // segundos entre un lío y otro
const DURA = { caracol: 24, telarana: 26, andarina: 22, carretilla: 20, buitres: 30, sofa: 26, mosca: 7, radar: 12 }; // segundos
const HASTA_EL_CRUCE = [50, 14]; // segundos: lo que tiene que faltar para que empiece un lío, y para que siga
const PERSECUCION = 45; // segundos que aguantan, como mucho, desde que sale el último
export const LLEGA_RADAR = 60; // metros por delante a los que se planta el radar fijo
export const ADIOS = 5; // segundos que tardan en marcharse
const DICE = { caracol: 7, telarana: 6, andarina: 5, carretilla: 5, buitres: 6, sofa: 5, mosca: 3.5, moto: 6, patinete: 6, helicoptero: 5, ovni: 5 };
const MIAS = ['telarana', 'buitres', 'mosca']; // aquí el que habla es él

export class Excesos {
  /** Lo que hay a la vista: { caracol, moto… }. Cada cosa: { lleva, sitio, seVa: segundos que lleva yéndose, o null }. */
  hay = {};
  #memoria;
  #decir;
  #lio = null; // { clase, nivel, rato, calma, ultimo }
  #descanso = 60;
  #rato = { despacio: 0, deprisa: 0 };
  #media = null; // la velocidad que se traía

  /** @param decir(quien, nombre, frase) quien: 'yo' o el nombre de la cosa */
  constructor({ memoria, decir }) { this.#memoria = memoria; this.#decir = decir; }

  get activo() { return this.#lio !== null || Object.keys(this.hay).length > 0; }

  /** Si hay sirena, de 0 a 1. */
  get sirena() {
    const cual = this.hay.moto ?? this.hay.helicoptero;
    if (!cual) return 0;
    return cual.seVa === null ? Math.min(1, cual.lleva / 3) : Math.max(0, 1 - cual.seVa / ADIOS);
  }

  vaciar() {
    this.hay = {};
    this.#lio = null;
    this.#rato = { despacio: 0, deprisa: 0 };
    this.#media = null;
  }

  avanzar(dt, datos) {
    const { velocidad, recorrido, rodado, liado, conEntreno = false, margen = Infinity } = datos;
    const { pendiente } = recorrido.punto(rodado);
    const rato = this.#rato;
    const media = this.#media ?? velocidad;
    // Con un entreno puesto se va a lo que mande él: ir despacio no es culpa suya
    const lento = !conEntreno && pendiente > LENTO.cuesta && velocidad > 0.5 && (velocidad < LENTO.velocidad || (velocidad < LENTO.tope && velocidad < media * LENTO.bajon));
    // Lo que se traía se olvida despacio, y no se toca mientras dura el bajón
    this.#media = lento ? media : media + (velocidad - media) * (1 - Math.exp(-dt / 40));
    rato.despacio = lento ? rato.despacio + dt : 0;
    rato.deprisa = pendiente < -1.5 && velocidad > RAPIDO.velocidad[0] ? rato.deprisa + dt : 0;
    this.#descanso = Math.max(0, this.#descanso - dt);
    if (!this.#lio && !this.#descanso && !liado && margen > HASTA_EL_CRUCE[0]) {
      const clase = rato.despacio > LENTO.rato[0] ? 'despacio' : rato.deprisa > RAPIDO.rato[0] ? 'deprisa' : null;
      if (clase) this.empezar(clase, datos);
    }
    if (this.#lio) this.#seguir(dt, datos);
    for (const [cosa, h] of Object.entries(this.hay)) {
      h.lleva += dt;
      if (h.seVa !== null) h.seVa += dt;
      // El radar salta al pasar por delante, sea cuando sea
      if (!h.dicho && (cosa === 'radar' ? rodado > h.sitio + LLEGA_RADAR - 6 : h.lleva > DICE[cosa])) {
        h.dicho = true;
        this.#hablar(cosa, velocidad);
      }
      if (h.seVa > ADIOS || h.lleva > (DURA[cosa] ?? Infinity)) delete this.hay[cosa];
    }
  }

  /** También la usan las pruebas, para no esperar. */
  empezar(clase, datos) {
    this.#lio = { clase, nivel: -1, rato: 0, calma: 0, ultimo: 0 };
    this.#subir(datos);
  }

  #subir({ rodado }) {
    const lio = this.#lio;
    lio.nivel += 1;
    lio.ultimo = lio.rato;
    const cosa = this.#memoria.sacar(`bromas: ${lio.clase} ${lio.nivel}`, NIVELES[lio.clase][lio.nivel]);
    this.hay[cosa] = { lleva: 0, sitio: rodado, seVa: null, dicho: false };
  }

  #seguir(dt, datos) {
    const lio = this.#lio;
    const { velocidad, margen = Infinity } = datos;
    const deprisa = lio.clase === 'deprisa';
    const rato = this.#rato[lio.clase];
    lio.rato += dt;
    const sigue = deprisa ? velocidad > RAPIDO.afloja : rato > 0;
    lio.calma = sigue ? 0 : lio.calma + dt;
    const toca = lio.nivel + 1;
    // Llega un cruce: se marchan, y sin despedirse si ya no da tiempo a leerlo
    const [nuevo, seAcaba] = HASTA_EL_CRUCE;
    // De uno a otro, por lo menos el rato de ver el primero
    if (margen > nuevo && toca < 3 && lio.rato - lio.ultimo > 12 && (rato > (deprisa ? RAPIDO : LENTO).rato[toca] || (deprisa && velocidad > RAPIDO.velocidad[toca]))) this.#subir(datos);
    const harto = lio.rato - lio.ultimo > PERSECUCION;
    if (lio.calma < 4 && !harto && margen > seAcaba) return;
    this.#lio = null;
    this.#descanso = DESCANSO;
    const persiguen = Object.entries(this.hay).filter(([cosa]) => !(cosa in DURA));
    persiguen.forEach(([cosa, h], i) => {
      h.seVa = 0;
      if (i === persiguen.length - 1 && margen > seAcaba / 2) this.#decir(cosa, NOMBRES[cosa], this.#memoria.sacar(harto ? 'bromas: multado' : 'bromas: perdonado', harto ? MULTADO : PERDONADO));
    });
  }

  #hablar(cosa, velocidad) {
    const frase = this.#memoria.sacar(`bromas: ${cosa}`, DEPRISA[cosa] ?? DESPACIO[cosa]).replace('{v}', Math.round(velocidad * 3.6));
    if (MIAS.includes(cosa)) this.#decir('yo', 'Tú', frase);
    else this.#decir(cosa, NOMBRES[cosa], frase);
  }
}
