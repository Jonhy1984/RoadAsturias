// El sonido, hecho por cuentas: soplido para el viento, el río, las ruedas y la lluvia; un zumbido para la rueda libre; la cadena, a golpes de diente, y pájaros. Ni un archivo.
export class Sonido {
  #audio = null;
  #voces;
  #pajaro = 0;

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
    this.#voces = { viento: voz('bandpass', 400, 0.6), rio: voz('bandpass', 900, 0.35), ruedas: voz('lowpass', 210, 0.5), lluvia: voz('highpass', 2600, 0.3), cadena: this.#cadena(a, voz('bandpass', 3600, 2.2)), libre: { zumbido, fuerza } };
    this.#audio = a;
  }

  /** La cadena: un roce que sube y baja al paso de los dientes del plato. */
  #cadena(a, { filtro, fuerza }) {
    const [dientes, hondo] = [a.createOscillator(), a.createGain()];
    dientes.type = 'triangle';
    hondo.gain.value = 0;
    dientes.connect(hondo).connect(fuerza.gain);
    dientes.start();
    return { filtro, fuerza, dientes, hondo };
  }

  /** Un trino: tres o cuatro notas que suben y bajan, a un lado u otro. */
  #trinar(a) {
    const [nota, fuerza, lado] = [a.createOscillator(), a.createGain(), a.createStereoPanner()];
    const [grave, veces, suave] = [2300 + Math.random() * 2200, 2 + Math.floor(Math.random() * 5), 0.006 + Math.random() * 0.016];
    lado.pan.value = Math.random() * 1.6 - 0.8;
    fuerza.gain.value = 0;
    nota.connect(fuerza).connect(lado).connect(a.destination);
    let t = a.currentTime + 0.05;
    for (let k = 0; k < veces; k += 1) {
      const dura = 0.05 + Math.random() * 0.09;
      nota.frequency.setValueAtTime(grave * (0.9 + Math.random() * 0.3), t);
      nota.frequency.exponentialRampToValueAtTime(grave * (0.8 + Math.random() * 0.6), t + dura);
      fuerza.gain.setValueAtTime(0, t);
      fuerza.gain.linearRampToValueAtTime(suave, t + dura * 0.3);
      fuerza.gain.linearRampToValueAtTime(0, t + dura);
      t += dura + 0.03 + Math.random() * 0.07;
    }
    nota.start();
    nota.stop(t + 0.1);
  }

  callar() { this.#audio?.suspend(); }

  /** @param velocidad en m/s; pedalea: si no, suena la rueda libre; rio: metros hasta el agua; cadencia, para la cadena; llueve: con lluvia callan los pájaros */
  mover({ velocidad, pedalea, rio, cadencia = 0, llueve = false }) {
    if (this.#audio?.state !== 'running') return;
    const t = this.#audio.currentTime;
    const { viento, rio: agua, libre, ruedas, lluvia, cadena } = this.#voces;
    viento.fuerza.gain.setTargetAtTime(Math.min(0.22, (velocidad / 14) ** 2 * 0.16), t, 0.3);
    viento.filtro.frequency.setTargetAtTime(260 + velocidad * 45, t, 0.3);
    agua.fuerza.gain.setTargetAtTime(0.09 / (1 + Math.max(0, rio) / 12), t, 0.5);
    libre.zumbido.frequency.setTargetAtTime(Math.max(1, (velocidad / 2.1) * 36), t, 0.05);
    ruedas.fuerza.gain.setTargetAtTime(Math.min(0.12, velocidad * (llueve ? 0.014 : 0.008)), t, 0.2);
    ruedas.filtro.frequency.setTargetAtTime((llueve ? 420 : 150) + velocidad * 14, t, 0.2);
    lluvia.fuerza.gain.setTargetAtTime(llueve ? 0.05 : 0, t, 0.6);
    // 50 dientes de plato: tantos roces por segundo como dientes pasan
    cadena.dientes.frequency.setTargetAtTime(Math.max(1, (cadencia / 60) * 50), t, 0.1);
    for (const [g, v] of [[cadena.fuerza.gain, 0.007], [cadena.hondo.gain, 0.007]]) g.setTargetAtTime(pedalea ? v : 0, t, 0.08);
    if (!llueve && t > this.#pajaro) { if (this.#pajaro) this.#trinar(this.#audio); this.#pajaro = t + 0.8 + Math.random() * 4.5; }
    libre.fuerza.gain.setTargetAtTime(pedalea || velocidad < 0.6 ? 0 : 0.02, t, 0.05);
  }
}
