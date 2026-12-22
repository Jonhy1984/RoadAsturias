// El mando del rodillo: pedirle vatios o una pendiente. Servicio Fitness Machine (FTMS) del Bluetooth SIG:
// punto de control (0x2AD9), estado (0x2ADA) y vatios admitidos (0x2AD8).

import { BICI, DENSIDAD_AIRE } from '../fisica/velocidad.js';

const PUNTO_DE_CONTROL = 0x2ad9;
const ESTADO = 0x2ada;
const VATIOS_ADMITIDOS = 0x2ad8;

const PEDIR_MANDO = 0x00;
const REINICIAR = 0x01;
const FIJAR_VATIOS = 0x05;
const EMPEZAR = 0x07;
const SIMULAR = 0x11;
const RESPUESTA = 0x80;
const MANDO_PERDIDO = 0xff;

const FALLOS = { 2: 'no conoce esa orden', 3: 'dato no válido', 4: 'no ha podido', 5: 'no deja mandar' };
const LIMITE_RESPUESTA = 3000;
const INTENTOS = 3;

const esperar = (ms) => new Promise((listo) => setTimeout(listo, ms));

export function ordenVatios(vatios) {
  const orden = new DataView(new ArrayBuffer(3));
  orden.setUint8(0, FIJAR_VATIOS);
  orden.setInt16(1, vatios, true);
  return new Uint8Array(orden.buffer);
}

/** La carretera que tiene que imitar el rodillo. La norma no deja decirle el peso de quien pedalea. */
export function ordenPendiente(pendiente) {
  const orden = new DataView(new ArrayBuffer(7));
  orden.setUint8(0, SIMULAR);
  orden.setInt16(1, 0, true); // sin viento
  orden.setInt16(3, Math.round(pendiente * 100), true);
  orden.setUint8(5, Math.round(BICI.roce * 10000));
  orden.setUint8(6, Math.round(0.5 * DENSIDAD_AIRE * BICI.aire * 100));
  return new Uint8Array(orden.buffer);
}

export class Mando {
  activo = false;
  #punto = null;
  #rango = { min: 0, max: 2000 };
  #respuestas = new Map(); // orden → quién espera la contestación
  #quiere = null; // { texto, bytes }
  #puesto = null; // el texto de la última que ha aceptado
  #enviando = false;
  #encolar;
  #registrar;

  /** encolar: hace las operaciones Bluetooth de una en una, que Chrome no admite dos a la vez. */
  constructor({ encolar, registrar }) {
    this.#encolar = encolar;
    this.#registrar = registrar;
  }

  async tomar(servidor) {
    const servicio = await this.#encolar(() => servidor.getPrimaryService('fitness_machine'));
    this.#punto = await this.#encolar(() => servicio.getCharacteristic(PUNTO_DE_CONTROL));
    this.#punto.addEventListener('characteristicvaluechanged', this.#alResponder);
    await this.#encolar(() => this.#punto.startNotifications());
    await this.#opcional('vatios admitidos', async () => {
      const canal = await this.#encolar(() => servicio.getCharacteristic(VATIOS_ADMITIDOS));
      const vista = await this.#encolar(() => canal.readValue());
      const [min, max] = [vista.getInt16(0, true), vista.getInt16(2, true)];
      if (max > min) this.#rango = { min, max };
      this.#registrar(`admite de ${min} a ${max} W`);
    });
    await this.#opcional('estado', async () => {
      const canal = await this.#encolar(() => servicio.getCharacteristic(ESTADO));
      canal.addEventListener('characteristicvaluechanged', () => {
        if (this.activo && canal.value.getUint8(0) === MANDO_PERDIDO) this.#perder('otra aplicación ha cogido el mando');
      });
      await this.#encolar(() => canal.startNotifications());
    });
    await this.#ordenar([PEDIR_MANDO]);
    // Si ya estaba en marcha contesta que no puede, y no pasa nada
    await this.#opcional('empezar', () => this.#ordenar([EMPEZAR]));
    if (!this.#punto) throw new Error('se ha cortado mientras tanto');
    this.activo = true;
    this.#registrar('mando cogido');
  }

  /** Vale siempre la última: si llegan varias mientras contesta, las de en medio no se mandan. */
  pedir(vatios) {
    const dentro = Math.min(this.#rango.max, Math.max(this.#rango.min, Math.round(vatios)));
    this.#quiere = { texto: `${dentro} W`, bytes: ordenVatios(dentro) };
    this.#enviar();
  }

  /** Lo mismo, pero en vez de vatios, una pendiente en %. */
  pedirPendiente(pendiente) {
    this.#quiere = { texto: `una cuesta del ${pendiente} %`, bytes: ordenPendiente(pendiente) };
    this.#enviar();
  }

  /** Deja las piernas sueltas y devuelve el mando. No falla: si no se puede, se anota. */
  async soltar(vatios) {
    if (!this.activo) return;
    this.activo = false;
    try {
      // Si iba siguiendo una cuesta, suelto es en llano
      await this.#ordenar(this.#quiere?.bytes[0] === SIMULAR ? ordenPendiente(0) : ordenVatios(vatios));
      await this.#ordenar([REINICIAR]);
      this.#registrar('mando devuelto');
    } catch (error) {
      this.#registrar(`no he podido devolver el mando (${error.message})`);
    }
  }

  /** La conexión se ha cerrado: aquí ya no hay nada que hacer. */
  anular() {
    this.activo = false;
    this.#punto?.removeEventListener('characteristicvaluechanged', this.#alResponder);
    this.#punto = null;
  }

  async #enviar() {
    if (this.#enviando) return;
    this.#enviando = true;
    let fallos = 0;
    while (this.activo && this.#quiere.texto !== this.#puesto) {
      const { texto, bytes } = this.#quiere;
      try {
        await this.#ordenar(bytes);
        this.#puesto = texto;
        fallos = 0;
      } catch (error) {
        fallos += 1;
        if (!this.activo) break;
        this.#registrar(`no acepta ${texto} (${error.message})`);
        if (fallos >= INTENTOS) this.#perder('no acepta las órdenes');
        else await esperar(300);
      }
    }
    this.#enviando = false;
  }

  #perder(motivo) {
    this.activo = false;
    this.#registrar(`mando perdido: ${motivo}`);
  }

  async #opcional(nombre, hacer) {
    try { await hacer(); } catch (error) { this.#registrar(`${nombre}: ${error.message}`); }
  }

  /** Manda una orden y espera a que el rodillo la confirme. */
  #ordenar(bytes) {
    const [codigo] = bytes;
    return this.#encolar(async () => {
      let reloj;
      const respuesta = new Promise((listo, fallo) => {
        this.#respuestas.set(codigo, (resultado) => {
          if (resultado === 1) listo();
          else fallo(new Error(`el rodillo ${FALLOS[resultado] ?? `contesta ${resultado}`}`));
        });
        reloj = setTimeout(() => fallo(new Error('el rodillo no contesta')), LIMITE_RESPUESTA);
      });
      respuesta.catch(() => {}); // si falla antes la escritura, este error ya no le importa a nadie
      try {
        await this.#punto.writeValueWithResponse(Uint8Array.from(bytes));
        await respuesta;
      } finally {
        clearTimeout(reloj);
        this.#respuestas.delete(codigo);
      }
    });
  }

  #alResponder = ({ target }) => {
    const vista = target.value;
    if (vista.byteLength < 3 || vista.getUint8(0) !== RESPUESTA) return;
    this.#respuestas.get(vista.getUint8(1))?.(vista.getUint8(2));
  };
}
