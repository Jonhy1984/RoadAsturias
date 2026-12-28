// El sonido, hecho por cuentas: soplido para el viento y el río, y un zumbido para la rueda libre. Ni un archivo.
export class Sonido {
  #audio = null;
  #voces;

  /** Los navegadores solo dejan sonar después de que alguien pulse algo. */
  encender() {
    if (this.#audio) { this.#audio.resume(); return; }
    const a = new AudioContext();
    const soplido = a.createBuffer(1, a.sampleRate * 3, a.sampleRate);
    const d = soplido.getChannelData(0);
    let antes = 0;
    for (let i = 0; i < d.length; i += 1) { antes = antes * 0.6 + (Math.random() * 2 - 1) * 0.4; d[i] = antes; }
    const voz = (tipo, frecuencia, q) => {
      const [fuente, filtro, fuerza] = [a.createBufferSource(), a.createBiquadFilter(), a.createGain()];
      Object.assign(fuente, { buffer: soplido, loop: true });
      filtro.type = tipo;
      filtro.frequency.value = frecuencia;
      filtro.Q.value = q;
      fuerza.gain.value = 0;
      fuente.connect(filtro).connect(fuerza).connect(a.destination);
      fuente.start(0, Math.random() * 2);
      return { filtro, fuerza };
    };
    const zumbido = a.createOscillator();
    const [agudo, fuerza] = [a.createBiquadFilter(), a.createGain()];
    zumbido.type = 'sawtooth';
    agudo.type = 'highpass';
    agudo.frequency.value = 1800;
    fuerza.gain.value = 0;
    zumbido.connect(agudo).connect(fuerza).connect(a.destination);
    zumbido.start();
    this.#voces = { viento: voz('bandpass', 400, 0.6), rio: voz('bandpass', 900, 0.35), libre: { zumbido, fuerza } };
    this.#audio = a;
  }

  callar() { this.#audio?.suspend(); }

  /** @param velocidad en m/s; pedalea: si no, suena la rueda libre; rio: metros hasta el agua */
  mover({ velocidad, pedalea, rio }) {
    if (this.#audio?.state !== 'running') return;
    const t = this.#audio.currentTime;
    const { viento, rio: agua, libre } = this.#voces;
    viento.fuerza.gain.setTargetAtTime(Math.min(0.22, (velocidad / 14) ** 2 * 0.16), t, 0.3);
    viento.filtro.frequency.setTargetAtTime(260 + velocidad * 45, t, 0.3);
    agua.fuerza.gain.setTargetAtTime(0.09 / (1 + Math.max(0, rio) / 12), t, 0.5);
    libre.zumbido.frequency.setTargetAtTime(Math.max(1, (velocidad / 2.1) * 36), t, 0.05);
    libre.fuerza.gain.setTargetAtTime(pedalea || velocidad < 0.6 ? 0 : 0.02, t, 0.05);
  }
}
