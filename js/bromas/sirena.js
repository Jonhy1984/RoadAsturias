// La sirena de la patrulla: dos notas, bajita y entrando poco a poco. Se puede callar con el botón, y se acuerda.
const CLAVE = 'roadasturias.sonido';
const VOLUMEN = 0.035; // de 1: que se oiga de fondo
const NOTAS = [660, 880];
const NOTA = 0.55; // segundos

export class Sirena {
  #audio = null;
  #tono;
  #volumen;
  #callada;

  constructor() { try { this.#callada = localStorage.getItem(CLAVE) === 'no'; } catch { this.#callada = false; } }

  get callada() { return this.#callada; }

  callar(si) {
    this.#callada = si;
    try { localStorage.setItem(CLAVE, si ? 'no' : 'si'); } catch { /* sin permiso: vale hasta cerrar la página */ }
    if (si) this.poner(0);
  }

  /** @param fuerza de 0 a 1 */
  poner(fuerza) {
    const suena = this.#callada ? 0 : fuerza;
    if (!suena && !this.#audio) return;
    try {
      this.#audio ??= this.#montar();
      const { currentTime: ahora } = this.#audio;
      this.#volumen.gain.setTargetAtTime(VOLUMEN * suena, ahora, 0.15);
      this.#tono.frequency.setTargetAtTime(NOTAS[Math.floor(ahora / NOTA) % 2], ahora, 0.02);
      if (suena && this.#audio.state === 'suspended') this.#audio.resume();
    } catch { this.#callada = true; } // sin sonido se rueda igual
  }

  #montar() {
    const audio = new AudioContext();
    this.#tono = audio.createOscillator();
    this.#volumen = audio.createGain();
    const suave = audio.createBiquadFilter();
    suave.frequency.value = 1400;
    this.#volumen.gain.value = 0;
    this.#tono.type = 'triangle';
    this.#tono.connect(suave).connect(this.#volumen).connect(audio.destination);
    this.#tono.start();
    return audio;
  }
}
