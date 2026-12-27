// El oído: Chrome pasa a texto lo que dices. Escucha en un solo idioma cada vez, así que hay que decirle en cuál.
const PAUSA = 2200; // milisegundos callado para dar por acabada la frase: en otro idioma se piensa más
const ANDROID = /android/i;

export class FalloOido extends Error {
  /** motivo: 'no-hay' | 'permiso' | 'micro' | 'red' */
  constructor(motivo, mensaje) {
    super(mensaje);
    this.name = 'FalloOido';
    this.motivo = motivo;
  }
}

const FALLOS = {
  'not-allowed': ['permiso', 'Chrome no me deja usar el micrófono. Dale permiso en el candado, junto a la dirección'],
  'service-not-allowed': ['permiso', 'Chrome no me deja usar el micrófono. Dale permiso en el candado, junto a la dirección'],
  'audio-capture': ['micro', 'No encuentro ningún micrófono'],
  network: ['red', 'Chrome necesita internet para entenderte, y no llega'],
};

export class Oido {
  #Clase = globalThis.SpeechRecognition ?? globalThis.webkitSpeechRecognition;

  get hay() { return Boolean(this.#Clase); }

  /**
   * Escucha hasta que te calles. Devuelve lo que has dicho, o '' si no has dicho nada.
   * @param idioma 'en-GB' o 'es-ES'
   * @param espera milisegundos que se da para empezar a hablar
   * @param alOir (texto) lo que va entendiendo
   */
  escuchar({ idioma = 'en-GB', espera = 9000, alOir = () => {}, signal } = {}) {
    if (!this.hay) return Promise.reject(new FalloOido('no-hay', 'Este navegador no sabe escuchar. Abre la página en Chrome'));
    signal?.throwIfAborted();
    return new Promise((listo, fallo) => {
      let firme = ''; // lo de las veces anteriores: en el móvil Chrome se para solo a cada frase
      let ahora = '';
      let acabado = false;
      let reloj;
      let oreja;
      const dicho = () => `${firme} ${ahora}`.replace(/\s+/g, ' ').trim();
      const cerrar = () => { acabado = true; clearTimeout(reloj); signal?.removeEventListener('abort', cortar); };
      const acabar = () => { if (acabado) return; cerrar(); oreja.abort(); listo(dicho()); };
      const romper = (error) => { if (acabado) return; cerrar(); oreja.abort(); fallo(error); };
      const cortar = () => romper(signal.reason);
      const contar = (ms) => { clearTimeout(reloj); reloj = setTimeout(acabar, ms); };
      const abrir = () => {
        oreja = new this.#Clase();
        Object.assign(oreja, { lang: idioma, interimResults: true, continuous: !ANDROID.test(navigator.userAgent), maxAlternatives: 1 });
        oreja.onresult = ({ results }) => {
          if (acabado) return;
          ahora = [...results].map((r) => r[0].transcript).join(' ');
          if (!dicho()) return;
          alOir(dicho());
          contar(PAUSA);
        };
        oreja.onerror = ({ error }) => { if (FALLOS[error]) romper(new FalloOido(...FALLOS[error])); };
        // Se para sola de vez en cuando: mientras quede tiempo, se vuelve a abrir
        oreja.onend = () => {
          if (acabado) return;
          [firme, ahora] = [dicho(), ''];
          setTimeout(() => { if (!acabado) try { abrir(); } catch { acabar(); } }, 150);
        };
        oreja.start();
      };
      signal?.addEventListener('abort', cortar, { once: true });
      contar(espera);
      try { abrir(); } catch { romper(new FalloOido('micro', 'El micrófono no arranca')); }
    });
  }
}
