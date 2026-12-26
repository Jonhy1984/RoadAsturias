// Va guardando la salida mientras se rueda. Mira el cronómetro y apunta un punto por segundo.
import * as almacenDeChrome from './almacen.js';
import { Medias } from './medias.js';
import { PUNTOS_POR_TROZO, fichaNueva, resumir } from './modelo.js';

/** Lo que se perdería, como mucho, si se cuelga el PC. */
const CADA = 5000;

const redondo = (n) => (Number.isFinite(n) ? Math.round(n) : null);
const centesimas = (n) => (Number.isFinite(n) ? Math.round(n * 100) / 100 : null);
const grados = (n) => Math.round(n * 1e6) / 1e6; // a un palmo
const esperar = (ms) => new Promise((listo) => { setTimeout(listo, ms); });

function cogerCerrojo(nombre) {
  return new Promise((listo, fallo) => {
    navigator.locks.request(nombre, () => new Promise((soltar) => { listo(soltar); })).catch(fallo);
  });
}

class Grabacion {
  medias = new Medias();
  #trozos = [];
  #sinGuardar = new Set();
  #tramo = -1;
  #ultimoSegundo = -1;
  #ultimoGuardado;
  #guardando = null;
  #cerrojo;

  constructor(ahora, { simulada, ftp, persona, entreno, evento, ruta }, partes) {
    this.partes = partes;
    this.empieza = ahora;
    this.ficha = fichaNueva({ id: crypto.randomUUID(), inicio: Math.round(partes.reloj()), simulada, ftp, persona, entreno, evento, ruta });
    this.#ultimoGuardado = ahora;
    // Primero el cerrojo y después la ficha: así nadie la toma por una salida a medias
    this.#cerrojo = partes.cerrar(partes.almacen.cerrojo(this.ficha.id));
    this.#cerrojo.catch(() => {}); // el fallo se cuenta al guardar
  }

  tramoNuevo() { this.#tramo += 1; }

  apuntar(ahora, { vatios, cadencia, pulso, fuente, metros, velocidad, altura, lat, lon }) {
    // El reloj del PC puede saltar al ponerse en hora: solo se usa para el inicio
    const { inicio } = this.ficha;
    const segundo = Math.floor((inicio % 1000 + ahora - this.empieza) / 1000);
    if (segundo <= this.#ultimoSegundo) return;
    this.#ultimoSegundo = segundo;
    let trozo = this.#trozos.at(-1);
    if (!trozo || trozo.tramo !== this.#tramo || trozo.fuente !== fuente || trozo.puntos.length >= PUNTOS_POR_TROZO) {
      trozo = { n: this.#trozos.length, tramo: this.#tramo, fuente, puntos: [] };
      this.#trozos.push(trozo);
    }
    const punto = [segundo, redondo(vatios), redondo(cadencia), redondo(pulso), centesimas(metros), centesimas(velocidad), ...(altura === undefined ? [] : [centesimas(altura)]), ...(lat === undefined ? [] : [grados(lat), grados(lon)])];
    trozo.puntos.push(punto);
    this.medias.apuntar(punto);
    this.#sinGuardar.add(trozo);
  }

  guardarSiToca(ahora) {
    if (ahora - this.#ultimoGuardado < CADA) return;
    this.#ultimoGuardado = ahora;
    this.guardar();
  }

  /** Devuelve true si todo lo apuntado ha quedado en el disco. */
  guardar() {
    this.#guardando ??= this.#escribir().finally(() => { this.#guardando = null; });
    return this.#guardando;
  }

  async #escribir() {
    let trozos = [];
    try {
      await this.#cerrojo;
      trozos = [...this.#sinGuardar];
      this.#sinGuardar.clear();
      await this.partes.almacen.guardar(structuredClone(this.ficha), structuredClone(trozos));
      this.partes.bien();
      return true;
    } catch (error) {
      for (const trozo of trozos) this.#sinGuardar.add(trozo);
      this.partes.mal(error);
      return false;
    }
  }

  async terminar() {
    await this.#guardando;
    if (this.#trozos.length) {
      Object.assign(this.ficha, { estado: 'terminada', resumen: resumir(this.#trozos) });
      while (!(await this.guardar())) await esperar(this.partes.reintento);
    }
    (await this.#cerrojo.catch(() => null))?.();
    return this.#trozos.length ? this.ficha : null;
  }
}

export class Grabadora {
  #actual = null;
  #anterior = 'parada';
  #partes;
  #alGuardar;

  /**
   * @param avisos {{ alGuardar: (ficha) => void, alFallar: (error) => void }}
   * alFallar se llama una vez por racha de fallos; se sigue intentando solo.
   * Lo demás solo se cambia en las pruebas.
   */
  constructor({ alGuardar, alFallar, almacen = almacenDeChrome, cerrar = cogerCerrojo, reloj = Date.now, reintento = CADA }) {
    let fallando = false;
    this.#alGuardar = alGuardar;
    this.#partes = {
      almacen, cerrar, reloj, reintento,
      bien: () => { fallando = false; },
      mal: (error) => { if (!fallando) alFallar(error); fallando = true; },
    };
  }

  /**
   * Se llama a menudo, con el cronómetro y lo que se mide ahora mismo.
   * @param medidas {{ vatios?, cadencia?, pulso?, metros?, velocidad?, altura?, lat?, lon?, ruta?: string, subidas?: object[], fuente: 'pedales' | 'rodillo', simulada: boolean, ftp: number | null, persona: string | null, entreno?: string | null, evento?: { id: number, atleta: string } | null }}
   */
  seguir(ahora, sesion, medidas) {
    const { estado } = sesion;
    const cambia = estado !== this.#anterior;
    if (cambia && this.#anterior === 'parada') this.#actual = new Grabacion(ahora, medidas, this.#partes);
    this.#anterior = estado;
    const actual = this.#actual;
    if (!actual) return;
    actual.ficha.duracion = Math.round(sesion.milisegundos);
    actual.ficha.cortes = sesion.cortes;
    if (medidas.subidas?.length) actual.ficha.subidas = medidas.subidas;
    if (estado === 'en marcha') {
      if (cambia) actual.tramoNuevo();
      actual.apuntar(ahora, medidas);
      actual.guardarSiToca(ahora);
    } else if (estado === 'parada') {
      this.#actual = null;
      actual.terminar().then((ficha) => ficha && this.#alGuardar(ficha));
    } else if (cambia) {
      actual.guardar();
    }
  }

  /** Cómo va la salida que se está haciendo, o null si no hay ninguna. */
  get medias() { return this.#actual?.medias ?? null; }

  /** Para cuando se cierra o se esconde la página. */
  guardarYa() { this.#actual?.guardar(); }
}
