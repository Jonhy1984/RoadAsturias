// Pedales, rodillo y banda de mentira. Fabrican los mismos bytes que los de verdad, para probar sin pedalear.
import { Aparato } from './aparato.js';

const DURACION_CORTE = 8000;

const vatiosReales = (segundo) => 180 + 25 * Math.sin(segundo / 9);

// Una pedalada por paquete, a unas 88 por minuto
function paquetePedales(segundo) {
  const vista = new DataView(new ArrayBuffer(8));
  vista.setUint16(0, 0b100000, true); // con datos de biela
  vista.setInt16(2, Math.round(vatiosReales(segundo) + 8 * Math.random()), true);
  vista.setUint16(4, segundo & 0xffff, true);
  vista.setUint16(6, (segundo * 698) & 0xffff, true);
  return ['Potencia', vista];
}

// El rodillo marca algo menos que los pedales, para que se distingan
function paqueteRodillo(segundo) {
  const vatios = Math.round(vatiosReales(segundo) * 0.95 + 8 * Math.random());
  const cadencia = Math.round(88 + 4 * Math.sin(segundo / 7));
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
    this.intento = 1;
    this.registrar('corte simulado');
    this.ponerEstado('reconectando');
    this.#vuelta = setTimeout(() => this.#arrancar(), DURACION_CORTE);
  }
}
