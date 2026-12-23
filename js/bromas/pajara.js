// Cuándo le da media pájara al muñeco. Va por los vatios y el FTP de cada uno. Es solo dibujo: no cambia la dureza ni lo que se guarda.

/**
 * El depósito, en segundos a FTP: se vacía al pasarse del FTP y se llena al ir por debajo, al mismo ritmo.
 * Con 60 da para 2 minutos a vez y media el FTP, para 5 a un 20 % por encima o para uno al doble. Es una elección, no una medida.
 */
const DEPOSITO = 60;
const DURA = 25; // segundos, como poco
const TOPE = 60; // y como mucho, aunque se siga apretando
const DESCANSO = 240; // hasta que puede dar otra
const LLEGA = 2.5; // segundos que tarda en notarse y en irse

export class Pajara {
  /** Lo mal que va, de 0 a 1. */
  fuerza = 0;
  /** Lo que queda en el depósito, de 1 a 0. */
  queda = 1;
  #dentro = 0; // segundos que lleva con ella; 0 es que no la hay
  #espera = 0;
  #alDar;

  /** @param alDar() se llama cuando le da */
  constructor({ alDar } = {}) { this.#alDar = alDar; }

  /**
   * Sin FTP no se sabe qué es mucho para cada uno, así que no hay pájara.
   * @param datos {{ vatios, ftp, enMarcha, objetivo }} objetivo: los vatios que pide el entreno, o null. Cumplir una serie no cansa: solo cuenta lo que la pase
   */
  avanzar(dt, { vatios = 0, ftp, enMarcha, objetivo = null }) {
    if (enMarcha && ftp) {
      // Con un 5 % de margen, que nadie clava los vatios
      const pasa = objetivo > ftp && vatios > ftp ? Math.max(0, vatios - objetivo * 1.05) : vatios - ftp;
      this.queda = Math.min(1, Math.max(0, this.queda - ((pasa / ftp) * dt) / DEPOSITO));
      this.#espera = Math.max(0, this.#espera - dt);
      if (this.#dentro) {
        this.#dentro += dt;
        if ((this.#dentro > DURA && vatios < ftp) || this.#dentro > TOPE) this.#acabar();
      } else if (!this.queda && !this.#espera) {
        this.#dentro = dt;
        this.#alDar?.();
      }
    } else if (this.#dentro) this.#acabar();
    const meta = this.#dentro ? 1 : 0;
    this.fuerza += Math.sign(meta - this.fuerza) * Math.min(Math.abs(meta - this.fuerza), dt / LLEGA);
  }

  #acabar() {
    this.#dentro = 0;
    this.#espera = DESCANSO;
    this.queda = Math.max(this.queda, 0.5);
  }

  /** Empieza otra salida: con el depósito lleno. */
  vaciar() {
    this.#dentro = 0;
    this.#espera = 0;
    this.queda = 1;
    this.fuerza = 0;
  }
}
