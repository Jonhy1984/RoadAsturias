// Lo común a cualquier aparato, sea real o simulado: su estado y su último dato.

/** Más de este tiempo sin recibir nada cuenta como corte. */
export const SILENCIO_MAXIMO = 5000;
/** Un dato más viejo que esto deja paso al de la otra fuente. */
const DATO_FRESCO = 3000;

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
  }

  reiniciarLectura() {
    this.lecturas = new Map();
    this.lectores = new Map(this.ficha.fuentes.map((f) => [f.id, f.crearLector()]));
    this.ftmsDaCadencia = false;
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
    if (idFuente === 'FTMS' && dato.cadencia > 0) this.ftmsDaCadencia = true;
    this.lecturas.set(idFuente, { ...dato, hora: ahora });
    this.ultimoDato = ahora;
    this.avisos.cambio();
  }

  recibiendo(ahora = performance.now()) {
    return this.estado === 'conectado' && ahora - this.ultimoDato <= SILENCIO_MAXIMO;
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
