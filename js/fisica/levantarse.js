// Cuándo se pone de pie el ciclista. Es una suposición: por Bluetooth no llega si la persona va de pie.

/** Para quien no ha puesto su FTP. No es de nadie. */
const FTP_DE_EJEMPLO = 200;
const RATO = 4; // segundos que sigue de pie al aflojar, para que no suba y baje a cada momento

export class Levantarse {
  #media = null; // lo que se venía haciendo en el último medio minuto
  #queda = 0;

  /** Dice si toca ir de pie. Los umbrales van con lo que mueve cada uno. */
  mirar(dt, vatios, cadencia, ftp = FTP_DE_EJEMPLO) {
    this.#media ??= vatios;
    this.#media += (vatios - this.#media) * (1 - Math.exp(-dt / 25));
    this.#queda = Math.max(0, this.#queda - dt);
    const arranca = vatios > ftp && vatios > this.#media * 1.35;
    const esprinta = vatios > ftp * 1.5;
    const atrancado = vatios > ftp * 0.75 && cadencia < 62;
    if (cadencia <= 20) this.#queda = 0;
    else if (arranca || esprinta || atrancado) this.#queda = RATO;
    return this.#queda > 0;
  }
}
