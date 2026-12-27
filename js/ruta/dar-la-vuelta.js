// Dar la vuelta en mitad de la carretera dejando apretada la flecha de abajo. Mientras se aprieta se ve cuánto falta, y si ahí no se puede, por qué.
import { pantalla } from '../pantallas.js';
import { Apretar } from './apretar.js';

const $ = (id) => document.getElementById(id);
const SE_LEE = 2500; // milisegundos que se queda el letrero al acabar

export class DarLaVuelta {
  #apretar = new Apretar();
  #ruta;
  #rodada;
  #cambio;
  #mirando = false;
  #marcha; // la que se llevaba antes de apretar
  #hasta = 0; // hasta cuándo se deja el letrero

  constructor({ ruta, rodada, cambio, enMarcha }) {
    Object.assign(this, { enMarcha });
    this.#ruta = ruta;
    this.#rodada = rodada;
    this.#cambio = cambio;
    addEventListener('keydown', (evento) => {
      if (evento.key !== 'ArrowDown' || evento.ctrlKey || evento.metaKey || evento.altKey || !this.#toca) return;
      if (document.querySelector('dialog[open]') || evento.target.closest?.('input, select, textarea')) return;
      evento.preventDefault();
      if (evento.repeat) return;
      if (this.#apretar.apretar(performance.now())) this.#marcha = cambio.caja?.cual;
      this.#mirar();
    });
    addEventListener('keyup', ({ key }) => { if (key === 'ArrowDown') this.#apretar.soltar(performance.now()); });
    addEventListener('blur', () => this.#apretar.soltar(performance.now()));
  }

  get #toca() { return pantalla() === 'ruta' && this.#ruta.rodando && this.enMarcha(); }

  #mirar() {
    if (this.#mirando) return;
    this.#mirando = true;
    const paso = () => {
      const ahora = performance.now();
      const parte = this.#toca ? this.#apretar.parte(ahora) : 0;
      if (parte) this.#avisar(parte, ahora);
      else if (ahora > this.#hasta) $('media-vuelta').hidden = true;
      this.#mirando = !this.#apretar.quieta(ahora) || !$('media-vuelta').hidden;
      if (this.#mirando) requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  }

  #avisar(parte, ahora) {
    const { metros, velocidad } = this.#rodada;
    const pega = this.#ruta.pegaParaVolver(metros, velocidad);
    const hacia = !pega && parte === 1 ? this.#ruta.darLaVuelta(metros, velocidad) : null;
    if (hacia) this.#cambio.volverA(this.#marcha); // los golpecitos también bajan marchas
    const caja = $('media-vuelta');
    caja.classList.toggle('no', Boolean(pega));
    caja.querySelector('p').textContent = pega ?? (hacia ? `Media vuelta, hacia ${hacia}` : 'Sigue apretando para dar la vuelta');
    caja.querySelector('.cuanto').hidden = Boolean(pega || hacia);
    caja.querySelector('i').style.width = `${parte * 100}%`;
    caja.hidden = false;
    this.#hasta = pega || hacia ? ahora + SE_LEE : ahora + 200;
  }
}
