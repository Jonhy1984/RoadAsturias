// Lo común a cualquier aparato, sea real o simulado: su estado y su último dato.

import { Balance } from './balance.js';
import { Ritmo } from './ritmo.js';

/** Más de este tiempo sin recibir nada cuenta como corte. */
export const SILENCIO_MAXIMO = 5000;
/** Un dato más viejo que esto deja paso al de la otra fuente. */
const DATO_FRESCO = 3000;
const SE_CALLA = 2000; // sin un solo paquete en este rato, ya no se pedalea

export class Aparato {
  estado = 'desconectado'; // desconectado, conectando, conectado o reconectando
  nombreReal = '';
  intento = 0;
  ultimoDato = -Infinity;

  /** @param avisos {{ cambio: () => void, registro: (texto: string) => void }} */
  constructor(ficha, avisos) {
    this.ficha = ficha;
    this.avisos = avisos;
    this.reiniciarLectura();
    this.empezarCuenta();
  }

  /** La cuenta sirve para el informe: distingue un corte seco de una señal que ya venía mal. */
  empezarCuenta() {
    this.cuenta = { desde: performance.now(), paquetes: 0, mayorHueco: 0, conVatios: null, cambioVatios: null, posibleCambio: null };
    this.ritmo = new Ritmo(performance.now());
  }

  resumenEnlace(ahora = performance.now()) {
    const { desde, paquetes, mayorHueco } = this.cuenta;
    if (!paquetes) return 'no llegó ningún dato';
    const s = (ms) => (ms / 1000).toFixed(1);
    const { conVatios, cambioVatios } = this.cuenta;
    const pedaleo = conVatios === null ? '' : `${conVatios ? 'con' : 'sin'} vatios desde hacía ${s(this.ultimoDato - cambioVatios)} s, `;
    return `${pedaleo}${s(ahora - desde)} s de enlace, ${paquetes} datos, último hace ${s(ahora - this.ultimoDato)} s, mayor hueco anterior ${s(mayorHueco)} s`;
  }

  reiniciarLectura() {
    this.lecturas = new Map();
    this.lectores = new Map(this.ficha.fuentes.map((f) => [f.id, f.crearLector()]));
    this.balance = new Balance();
    this.ftmsDaCadencia = false;
    this.sinCadenciaDesde = null; // desde cuándo hay vatios sin cadencia
  }

  registrar(texto) {
    this.avisos.registro(`${this.ficha.nombre}: ${texto}`);
  }

  ponerEstado(estado) {
    this.estado = estado;
    this.avisos.cambio();
  }

  recibir(idFuente, vista) {
    const ahora = performance.now();
    // Se avisa antes de anotar el dato nuevo, para que un hueco entre dos paquetes no pase inadvertido
    this.avisos.cambio();
    let dato;
    try {
      dato = this.lectores.get(idFuente)(vista, ahora);
    } catch (error) {
      this.registrar(`paquete ilegible de ${idFuente} (${error.message})`);
      return;
    }
    if (!this.lecturas.has(idFuente)) {
      const bytes = Array.from(new Uint8Array(vista.buffer, vista.byteOffset, vista.byteLength));
      this.registrar(`primer dato de ${idFuente}: ${JSON.stringify(dato)} [${bytes.map((b) => b.toString(16).padStart(2, '0')).join(' ')}]`);
    }
    if (dato.vatios !== undefined) this.anotarSiPedalea(dato.vatios > 0, ahora);
    if (idFuente === 'FTMS') {
      if (dato.cadencia > 0 && !this.ftmsDaCadencia) {
        this.ftmsDaCadencia = true;
        this.registrar('FTMS trae cadencia');
      }
      if (dato.vatios > 30 && !dato.cadencia) this.sinCadenciaDesde ??= ahora;
      else this.sinCadenciaDesde = null;
    }
    this.lecturas.set(idFuente, { ...dato, hora: ahora });
    this.balance.anotar(ahora, dato);
    if (this.cuenta.paquetes) this.cuenta.mayorHueco = Math.max(this.cuenta.mayorHueco, ahora - this.ultimoDato);
    this.cuenta.paquetes += 1;
    this.ritmo.anotar(ahora);
    this.ultimoDato = ahora;
    this.avisos.cambio();
  }

  /** Anota cuándo se empieza y se deja de pedalear. Un cero suelto no cuenta: hacen falta 2 segundos. */
  anotarSiPedalea(pedalea, ahora) {
    const { cuenta } = this;
    if (cuenta.conVatios === null) { cuenta.conVatios = pedalea; cuenta.cambioVatios = ahora; return; }
    if (pedalea === cuenta.conVatios) { cuenta.posibleCambio = null; return; }
    cuenta.posibleCambio ??= ahora;
    if (ahora - cuenta.posibleCambio < 2000) return;
    cuenta.conVatios = pedalea;
    cuenta.cambioVatios = cuenta.posibleCambio;
    cuenta.posibleCambio = null;
    this.registrar(pedalea ? 'empieza a marcar vatios' : 'deja de marcar vatios');
  }

  // Solo el rodillo obedece. Los demás aparatos se quedan con esto.
  get mandando() { return false; }
  async tomarMando() { throw new Error('este aparato no admite órdenes'); }
  pedirVatios() {}
  async soltarMando() {}

  /** Conectado no basta: hasta que no llega un dato por esta conexión, lo que hay es de la anterior. */
  recibiendo(ahora = performance.now()) {
    return this.estado === 'conectado' && this.cuenta.paquetes > 0 && ahora - this.ultimoDato <= SILENCIO_MAXIMO;
  }

  /**
   * Los vatios que empujan la bici en este momento. Hay pedales que, al parar las piernas, se callan en vez de mandar un cero,
   * y el último dato se quedaba empujando unos segundos más.
   */
  empuje(ahora = performance.now()) {
    return ahora - this.ultimoDato > SE_CALLA ? 0 : this.valor('vatios', ahora);
  }

  /** Último valor de 'vatios', 'cadencia', 'pulso' o 'contacto', o undefined si no hay. */
  valor(campo, ahora = performance.now()) {
    if (!this.recibiendo(ahora)) return undefined;
    let reserva;
    for (const { id } of this.ficha.fuentes) {
      const lectura = this.lecturas.get(id);
      if (!lectura || lectura[campo] === undefined) continue;
      if (ahora - lectura.hora > DATO_FRESCO) { reserva ??= lectura[campo]; continue; }
      // Un FTMS que solo ha dado cadencia 0 quizá no la mida: se mira antes la otra fuente
      if (id === 'FTMS' && campo === 'cadencia' && !this.ftmsDaCadencia) { reserva = lectura[campo]; continue; }
      return lectura[campo];
    }
    return reserva;
  }
}
