// Pedales, rodillo y banda de mentira. Fabrican los mismos bytes que los de verdad, para probar sin pedalear.
import { Aparato } from './aparato.js';

const DURACION_CORTE = 8000;

/** El rodillo marca algo menos que los pedales, para que se distingan. */
const MARCA_RODILLO = 0.95;
const TARDANZA = 1.5; // segundos que tarda el rodillo en acercarse a lo que se le pide

/** Las piernas de mentira, que pedales y rodillo comparten. */
const piernas = {
  pedaleando: true,
  orden: null, // los vatios que se le han pedido al rodillo, o null si va libre
  cuesta: 0, // la pendiente que se le ha pedido, en %
  vatios: 180,
  vueltas: 0,
  hora: 0,

  cadencia(segundo) { return this.pedaleando ? Math.round(88 + 4 * Math.sin(segundo / 7) - 3 * Math.max(0, this.cuesta)) : 0; },

  /** Lo que se hace de verdad. Lo mueve el rodillo, una vez por segundo. */
  mover(segundo) {
    const meta = !this.pedaleando ? 0 : this.orden === null ? 180 + 25 * Math.sin(segundo / 9) + 12 * this.cuesta : this.orden / MARCA_RODILLO;
    this.vatios = this.pedaleando ? this.vatios + (meta - this.vatios) * (1 - Math.exp(-1 / TARDANZA)) : 0;
  },
};
const temblor = () => (piernas.pedaleando ? 8 * Math.random() - 4 : 0);

// Una pedalada por paquete, a unas 88 por minuto
function paquetePedales() {
  if (piernas.pedaleando) { piernas.vueltas += 1; piernas.hora += 698; }
  const vista = new DataView(new ArrayBuffer(9));
  vista.setUint16(0, 0b100011, true); // con el reparto entre las piernas y con datos de biela, como los Assioma DUO
  vista.setInt16(2, Math.round(piernas.vatios + temblor()), true);
  vista.setUint8(4, piernas.pedaleando ? Math.round(2 * (52 + temblor() / 2)) : 100);
  vista.setUint16(5, piernas.vueltas & 0xffff, true);
  vista.setUint16(7, piernas.hora & 0xffff, true);
  return ['Potencia', vista];
}

function paqueteRodillo(segundo) {
  piernas.mover(segundo);
  const vatios = Math.round(piernas.vatios * MARCA_RODILLO + temblor());
  const cadencia = piernas.cadencia(segundo);
  const vista = new DataView(new ArrayBuffer(8));
  vista.setUint16(0, 0b1000100, true); // velocidad, cadencia y potencia
  vista.setUint16(2, 3150, true);
  vista.setUint16(4, cadencia * 2, true);
  vista.setInt16(6, vatios, true);
  return ['FTMS', vista];
}

function paquetePulso(segundo) {
  const pulso = Math.round(142 - 50 * Math.exp(-segundo / 60) + 2 * Math.sin(segundo / 5));
  return ['Pulso', new DataView(Uint8Array.of(0b110, pulso).buffer)];
}

const FABRICAS = { Pedales: paquetePedales, Rodillo: paqueteRodillo, Pulso: paquetePulso };

export class AparatoSimulado extends Aparato {
  #reloj = null;
  #vuelta = null;
  #segundo = 0;
  #mandando = false;

  static pedalear(si) { piernas.pedaleando = si; }

  get mandando() { return this.estado === 'conectado' && this.#mandando; }

  async tomarMando() {
    if (this.estado !== 'conectado') throw new Error('el rodillo no está conectado');
    this.#mandando = true;
    this.registrar('mando cogido');
  }

  pedirVatios(vatios) { if (this.mandando) piernas.orden = vatios; }

  pedirPendiente(pendiente) { if (this.mandando) piernas.cuesta = pendiente; }

  async soltarMando() {
    if (!this.#mandando) return;
    this.#mandando = false;
    piernas.orden = null;
    piernas.cuesta = 0;
    this.registrar('mando devuelto');
  }

  async elegir() {
    this.nombreReal = 'simulado';
    this.#arrancar();
  }

  #arrancar() {
    const fabricar = FABRICAS[this.ficha.nombre];
    const enviar = () => this.recibir(...fabricar(this.#segundo++));
    this.ultimoDato = performance.now();
    this.empezarCuenta();
    this.ponerEstado('conectado');
    enviar();
    this.#reloj = setInterval(enviar, 1000);
  }

  desconectar() {
    clearInterval(this.#reloj);
    clearTimeout(this.#vuelta);
    this.ponerEstado('desconectado');
  }

  vigilar() {}

  simularCorte() {
    if (this.estado !== 'conectado') return;
    clearInterval(this.#reloj);
    this.#mandando = false; // al volver hay que pedirlo otra vez, como con el de verdad
    this.intento = 1;
    this.registrar('corte simulado');
    this.ponerEstado('reconectando');
    this.#vuelta = setTimeout(() => this.#arrancar(), DURACION_CORTE);
  }
}
