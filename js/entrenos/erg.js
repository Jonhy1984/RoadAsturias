// Lleva el entreno: en qué tramo vamos y cuántos vatios hay que pedirle al rodillo en cada momento.
// Aquí están los seguros. No sabe nada de Bluetooth ni de pantalla: recibe lecturas y devuelve vatios.
import { enLaOtra, tramos } from './modelo.js';

/** Lo que se pide cuando hay que dejar las piernas sueltas: al arrancar, en pausa, al parar y sin pedalear. */
export const SUELTO = 50;
export const INTENSIDAD = { min: 50, max: 130, paso: 1 };

const MINIMO = 30;
const SUBIDA = 50; // vatios por segundo, para que un salto grande tarde unos segundos
const BAJADA = 100;
const ARRANQUE = 8; // segundos en llegar al objetivo después de haber soltado
const PARADO = 3000;
const CADENCIA_ATASCO = 45; // por debajo, el rodillo frena cada vez más y las piernas se clavan
const CADENCIA_BUENA = 50;
const SALTO_MAXIMO = 5000; // el mismo tope que el cronómetro

// Corrección con los pedales
const ASENTARSE = 5000; // tras un cambio, lo que se espera antes de comparar
const PROMEDIO = 10; // segundos
const MUESTRA_MINIMA = 10; // segundos comparados antes de empezar a corregir
const CORRECCION = { min: 0.85, max: 1.15 };
const VELOCIDAD_CORRECCION = 0.01; // por segundo
const DISPARIDAD = 1.3; // si un medidor marca esto más que el otro, algo va mal y no se corrige

const acotar = (n, min, max) => Math.min(max, Math.max(min, n));

/** Lo máximo que se le pide al rodillo, diga lo que diga el entreno. */
export function topeVatios(ftp) {
  return ftp ? Math.min(800, 2 * ftp) : 500;
}

/** Los tramos del entreno, en vatios. Un entreno en % sin FTP no se puede pasar: devuelve null. */
export function tramosEnVatios(entreno, ftp) {
  if (entreno.unidad === 'ftp' && !ftp) return null;
  const pasar = (v) => (entreno.unidad === 'w' ? v : enLaOtra(v, 'ftp', ftp));
  return tramos(entreno).map((t) => ({ ...t, desde: pasar(t.desde), hasta: pasar(t.hasta) }));
}

export class Erg {
  /**
   * esperando: suelto hasta que se pedalee, y el entreno no avanza.
   * normal: a por los vatios. aliviando: cadencia muy baja, se quita dureza. terminado: suelto.
   */
  estado = 'esperando';
  intensidad = 100;
  milisegundos = 0; // por dónde va el entreno
  factor = 1; // cuánto se corrige al rodillo para que los pedales marquen lo pedido
  enEspera = false; // el bloque se queda donde está, con sus vatios, y se sigue rodando
  dispares = false; // los dos medidores no se parecen en nada
  #fila;
  #tope;
  #actual = SUELTO; // el objetivo, ya con la subida progresiva
  #suave = true; // viene de estar suelto
  #ultimo = null;
  #desde = {};
  #medias = null; // { orden, pedales, rodillo, segundos }

  constructor(fila, tope) {
    this.#fila = fila;
    this.#tope = tope;
  }

  get total() {
    const t = this.#fila.at(-1);
    return (t.inicio + t.segundos) * 1000;
  }

  get indice() {
    const s = this.milisegundos / 1000;
    return this.#fila.findLastIndex((t) => t.inicio <= s);
  }

  /** El entreno entero, tramo a tramo. */
  get fila() { return this.#fila; }
  get tramo() { return this.#fila[this.indice]; }
  /** Ahora mismo no hay vatios que pedir: el rodillo tiene que hacer de carretera llana. */
  get libre() { return this.estado === 'normal' && Boolean(this.tramo.libre); }
  get siguiente() { return this.#fila[this.indice + 1]; }

  /** Milisegundos que le quedan al tramo. */
  get queda() {
    const { inicio, segundos } = this.tramo;
    return Math.max(0, (inicio + segundos) * 1000 - this.milisegundos);
  }

  /** Una potencia del entreno con la intensidad y los topes puestos. */
  ajustar(vatios) {
    return Math.round(acotar((vatios * this.intensidad) / 100, MINIMO, this.#tope));
  }

  /** Los vatios que tocan ahora mismo, sin contar subidas progresivas ni correcciones. */
  get objetivo() {
    if (this.estado === 'terminado') return SUELTO;
    const { inicio, segundos, desde, hasta } = this.tramo;
    const parte = acotar((this.milisegundos / 1000 - inicio) / segundos, 0, 1);
    return this.ajustar(desde + (hasta - desde) * parte);
  }

  cambiarIntensidad(pasos) {
    this.intensidad = acotar(this.intensidad + pasos * INTENSIDAD.paso, INTENSIDAD.min, INTENSIDAD.max);
  }

  saltar() {
    if (this.estado === 'terminado') return;
    const { siguiente } = this;
    this.enEspera = false;
    this.milisegundos = siguiente ? siguiente.inicio * 1000 : this.total;
    if (!siguiente) this.estado = 'terminado';
  }

  /** Al cambiar quién manda, lo aprendido ya no vale. */
  olvidarCorreccion() {
    this.factor = 1;
    this.dispares = false;
    this.#medias = null;
  }

  /** Suelta las piernas. Para volver hay que pedalear, y se sube poco a poco. */
  soltar() {
    if (this.estado !== 'terminado') this.estado = 'esperando';
    this.#actual = SUELTO;
    this.#suave = true;
    this.#desde = {};
  }

  /**
   * Un paso más. Devuelve los vatios que hay que pedirle al rodillo.
   * lectura: { enMarcha, vatios, cadencia, rodillo?, corregir }. Los datos que no lleguen, undefined.
   * Con `corregir`, `vatios` son los de los pedales y `rodillo` lo que dice el rodillo.
   */
  paso(ahora, lectura) {
    const ms = this.#ultimo === null ? 0 : acotar(ahora - this.#ultimo, 0, SALTO_MAXIMO);
    this.#ultimo = ahora;
    if (!lectura.enMarcha) {
      this.soltar();
      return SUELTO;
    }
    this.#mirarPiernas(ahora, lectura);
    if (this.estado === 'esperando') return SUELTO;

    if (this.estado !== 'terminado') {
      if (!this.enEspera) this.milisegundos += ms;
      if (this.milisegundos >= this.total) {
        this.milisegundos = this.total;
        this.estado = 'terminado';
      }
    }
    if (this.estado === 'aliviando' && this.tramo.libre) this.estado = 'normal';
    if (this.libre) {
      // Al salir de aquí se vuelve a subir desde suelto, poco a poco
      this.#actual = SUELTO;
      this.#suave = true;
      delete this.#desde.estable;
      return SUELTO;
    }
    const { objetivo } = this;
    if (this.estado === 'terminado') {
      this.#acercar(SUELTO, ms / 1000);
      return Math.round(this.#actual);
    }
    if (this.estado === 'aliviando') {
      this.#actual = Math.max(Math.min(SUELTO, objetivo), objetivo / 2);
      this.#suave = true;
    } else {
      this.#acercar(objetivo, ms / 1000);
      if (lectura.corregir) this.#comparar(ahora, ms / 1000, lectura, objetivo);
    }
    this.orden = Math.round(acotar(this.#actual * (lectura.corregir ? this.factor : 1), MINIMO, this.#tope));
    return this.orden;
  }

  /** Cuánto hace que se cumple algo sin interrupción, en milisegundos. */
  #lleva(clave, seCumple, ahora) {
    if (!seCumple) { delete this.#desde[clave]; return -1; }
    this.#desde[clave] ??= ahora;
    return ahora - this.#desde[clave];
  }

  #mirarPiernas(ahora, { vatios, cadencia }) {
    if (this.estado === 'terminado') return;
    const parado = this.#lleva('parado', cadencia < 15 || vatios < 10, ahora);
    const lento = this.#lleva('lento', cadencia < CADENCIA_ATASCO, ahora);
    // Sin sensor de cadencia solo se sabe si hay vatios
    const pedalea = this.#lleva('pedalea', cadencia === undefined ? vatios >= 20 : cadencia >= CADENCIA_BUENA, ahora);
    if (this.estado !== 'esperando' && parado >= PARADO) this.soltar();
    else if (this.estado === 'normal' && lento >= 2000 && !this.tramo.libre && this.objetivo > 2 * SUELTO) this.estado = 'aliviando';
    else if (this.estado !== 'normal' && pedalea >= 1000) this.estado = 'normal';
  }

  #acercar(objetivo, segundos) {
    const subida = this.#suave ? Math.min(SUBIDA, Math.max(10, objetivo / ARRANQUE)) : SUBIDA;
    this.#actual = acotar(objetivo, this.#actual - BAJADA * segundos, this.#actual + subida * segundos);
    if (this.#actual === objetivo) this.#suave = false;
  }

  /**
   * Compara lo pedido con lo que marcan los pedales, en un rato estable, y ajusta el factor para que
   * marquen justo el objetivo. Va en proporción, así vale igual para una serie que para el descanso.
   */
  #comparar(ahora, segundos, { vatios, rodillo, cadencia }, objetivo) {
    const estable = this.#actual === objetivo && vatios > 30 && !(cadencia < CADENCIA_BUENA);
    if (this.#lleva('estable', estable, ahora) < ASENTARSE || !this.orden || !segundos) return;
    const m = (this.#medias ??= { orden: this.orden, pedales: vatios, rodillo, segundos: 0 });
    const peso = 1 - Math.exp(-segundos / PROMEDIO);
    m.orden += (this.orden - m.orden) * peso;
    m.pedales += (vatios - m.pedales) * peso;
    if (rodillo !== undefined) m.rodillo = m.rodillo === undefined ? rodillo : m.rodillo + (rodillo - m.rodillo) * peso;
    m.segundos += segundos;
    if (m.segundos < MUESTRA_MINIMA) return;
    this.dispares = m.rodillo > 0 && Math.max(m.rodillo / m.pedales, m.pedales / m.rodillo) > DISPARIDAD;
    const quiere = this.dispares ? 1 : acotar(m.orden / m.pedales, CORRECCION.min, CORRECCION.max);
    const salto = VELOCIDAD_CORRECCION * segundos;
    this.factor = acotar(quiere, this.factor - salto, this.factor + salto);
  }
}
