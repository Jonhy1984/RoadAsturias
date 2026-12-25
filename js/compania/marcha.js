// La marcha que suena en casa del Facherito: una banda de pueblo por unos altavoces viejos. Compuesta para el juego; no copia ninguna.
const TIEMPO = 60 / 112; // segundos por negra
const VOLUMEN = 0.05; // de 1: de fondo
const ADELANTO = 0.35; // segundos de música que se dejan apuntados
const [LEJOS, CERCA] = [150, 18]; // metros: donde empieza a oírse y donde suena entera

/** La melodía, de dos en dos tiempos: [nota, tiempos]. Las notas, en semitonos desde el fa de en medio; null es silencio. */
const MELODIA = [
  [[7, 0.5], [12, 0.5], [16, 0.75], [19, 0.25]], [[14, 0.5], [12, 0.5], [9, 1]], [[5, 0.5], [9, 0.5], [12, 0.75], [10, 0.25]], [[11, 0.5], [9, 0.5], [7, 1]],
  [[4, 0.25], [7, 0.25], [12, 0.5], [16, 0.5], [19, 0.5]], [[17, 0.75], [16, 0.25], [14, 1]], [[11, 0.5], [14, 0.5], [17, 0.5], [16, 0.5]], [[12, 1], [null, 1]],
  [[9, 0.5], [9, 0.25], [9, 0.25], [12, 0.5], [9, 0.5]], [[8, 0.5], [11, 0.5], [16, 1]], [[9, 0.5], [9, 0.25], [9, 0.25], [14, 0.5], [12, 0.5]], [[11, 0.5], [7, 0.5], [7, 1]],
  [[12, 0.5], [16, 0.5], [19, 0.75], [16, 0.25]], [[17, 0.5], [14, 0.5], [9, 1]], [[7, 0.5], [11, 0.5], [14, 0.5], [11, 0.5]], [[12, 0.5], [12, 0.25], [12, 0.25], [12, 0.5], [null, 0.5]],
];
/** El acorde de cada compás: el bajo y las dos notas del contratiempo. */
const ACORDES = { fa: [0, 4, 7], re: [-3, 0, 5], sib: [5, 9, 12], do: [-5, 4, 10], sol: [2, 5, 9], la: [4, 8, 11] };
const BAJOS = ['fa', 're', 'sib', 'do', 'fa', 'sol', 'do', 'fa', 're', 'la', 'sol', 'do', 'fa', 'sol', 'do', 'fa'];
const CACAREA = [7, 15]; // en estos compases, la gallina
const hercios = (n) => 349.23 * 2 ** (n / 12);

/** Todo lo que suena en una vuelta: [{ que, cuando, dura, nota }], en tiempos. */
export function partitura() {
  const lista = [];
  MELODIA.forEach((compas, i) => {
    let t = i * 2;
    for (const [nota, dura] of compas) { if (nota !== null) lista.push({ que: 'trompeta', cuando: t, dura, nota }); t += dura; }
    const [bajo, ...resto] = ACORDES[BAJOS[i]];
    for (const [k, nota] of [[0, bajo - 24], [1, (i % 2 ? bajo : resto[1] - 12) - 24]]) lista.push({ que: 'tuba', cuando: i * 2 + k, dura: 0.45, nota });
    for (const k of [0.5, 1.5]) for (const nota of resto) lista.push({ que: 'trompa', cuando: i * 2 + k, dura: 0.2, nota: nota - 12 });
    for (const k of [0, 0.5, 1, 1.25, 1.5, 1.75]) lista.push({ que: 'caja', cuando: i * 2 + k, dura: 0.08 });
    if (CACAREA.includes(i)) [1, 1.25, 1.5].forEach((k, n) => lista.push({ que: 'gallina', cuando: i * 2 + k, dura: n === 2 ? 0.4 : 0.16, nota: n === 2 ? 21 : 14 }));
  });
  return { notas: lista.sort((a, b) => a.cuando - b.cuando), largo: MELODIA.length * 2 };
}

const VOCES = { trompeta: ['sawtooth', 0.42], tuba: ['triangle', 0.95], trompa: ['square', 0.1], gallina: ['sawtooth', 0.5] };

/** Una nota en ese aparato de sonido, a la salida que se diga. También la usan las pruebas, para pasarla a un archivo. */
export function tocar(audio, salida, { que, dura, nota }, cuando) {
  const volumen = audio.createGain();
  volumen.connect(salida);
  const largo = dura * TIEMPO;
  if (que === 'caja') {
    const golpe = audio.createBufferSource();
    golpe.buffer = tocar.ruido ??= (() => { const b = audio.createBuffer(1, 2000, audio.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < d.length; i += 1) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2; return b; })();
    volumen.gain.value = 0.3;
    golpe.connect(volumen);
    golpe.start(cuando);
    return;
  }
  const [forma, fuerza] = VOCES[que];
  const tono = audio.createOscillator();
  tono.type = forma;
  tono.frequency.setValueAtTime(hercios(nota), cuando);
  // La gallina: cada «co» cae, y el último sube
  if (que === 'gallina') tono.frequency.exponentialRampToValueAtTime(hercios(nota + (dura > 0.3 ? 5 : -7)), cuando + largo);
  volumen.gain.setValueAtTime(0, cuando);
  volumen.gain.linearRampToValueAtTime(fuerza, cuando + 0.015);
  volumen.gain.setValueAtTime(fuerza * 0.8, cuando + largo * 0.7);
  volumen.gain.linearRampToValueAtTime(0, cuando + largo * 0.96);
  tono.connect(volumen);
  tono.start(cuando);
  tono.stop(cuando + largo);
}

/** Los altavoces: ni graves ni agudos. @returns el nodo por el que entra la música */
export function altavoz(audio, destino) {
  const [corta, quita] = [audio.createBiquadFilter(), audio.createBiquadFilter()];
  Object.assign(corta, { type: 'lowpass' }).frequency.value = 2600;
  Object.assign(quita, { type: 'highpass' }).frequency.value = 170;
  corta.connect(quita).connect(destino);
  return corta;
}

/** Lo fuerte que se oye a esos metros, de 0 a 1. */
export const seOye = (distancia) => { const t = Math.min(1, Math.max(0, (LEJOS - distancia) / (LEJOS - CERCA))); return t * t; };

export class Marcha {
  #audio = null;
  #volumen;
  #entrada;
  #partitura;
  #empieza = 0; // a qué hora empezó la vuelta que suena
  #siguiente = 0; // la nota que toca apuntar

  /** @param fuerza de 0 a 1. Se llama en cada imagen: va apuntando la música según hace falta */
  poner(fuerza) {
    if (!fuerza && !this.#audio) return;
    try {
      this.#audio ??= this.#montar();
      const audio = this.#audio;
      this.#volumen.gain.setTargetAtTime(VOLUMEN * fuerza, audio.currentTime, 0.2);
      if (!fuerza) { if (audio.state === 'running') audio.suspend(); return; }
      if (audio.state === 'suspended') audio.resume();
      const { notas, largo } = this.#partitura;
      const ahora = audio.currentTime;
      // Si la página se quedó parada, se sigue desde aquí en vez de soltarlo todo de golpe
      if (this.#empieza + notas[this.#siguiente].cuando * TIEMPO < ahora - 0.2) this.#empieza = ahora + 0.05 - notas[this.#siguiente].cuando * TIEMPO;
      for (;;) {
        const nota = notas[this.#siguiente];
        const cuando = this.#empieza + nota.cuando * TIEMPO;
        if (cuando > ahora + ADELANTO) break;
        tocar(audio, this.#entrada, nota, Math.max(ahora, cuando));
        this.#siguiente += 1;
        if (this.#siguiente === notas.length) { this.#siguiente = 0; this.#empieza += largo * TIEMPO; }
      }
    } catch { /* sin sonido se rueda igual */ }
  }

  #montar() {
    const audio = new AudioContext();
    this.#volumen = audio.createGain();
    this.#volumen.gain.value = 0;
    this.#volumen.connect(audio.destination);
    this.#entrada = altavoz(audio, this.#volumen);
    this.#partitura = partitura();
    this.#empieza = audio.currentTime + 0.1;
    return audio;
  }
}
