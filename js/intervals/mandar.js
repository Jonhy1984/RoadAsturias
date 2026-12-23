// La ventana para poner un entreno de la biblioteca en el calendario de Intervals de quien rueda.
import { duracion, formatoDuracion } from '../entrenos/modelo.js';
import { perfilActual } from '../perfiles/almacen.js';
import { dia, entrenosDelDia, ponerEntreno } from './api.js';
import { cuentaDe } from './cuenta.js';
import { escribirEntreno } from './escribir.js';

const $ = (id) => document.getElementById(id);
/** Por aquí se avisa a la pantalla de rodar, que está en otra pestaña, de que el calendario ha cambiado. */
export const CANAL = 'roadasturias.calendario';

export class Mandar {
  #entreno;
  #duda = false; // ha dicho que ese día ya hay uno igual
  #ocupado = false;
  #alMandar;

  /** alMandar(texto): ya está en el calendario. */
  constructor({ alMandar }) {
    this.#alMandar = alMandar;
    $('mandar-dia').addEventListener('input', () => { this.#duda = false; this.#pintar(''); });
    $('mandar-volver').addEventListener('click', () => $('mandar').close());
    $('mandar').addEventListener('cancel', (evento) => { if (this.#ocupado) evento.preventDefault(); });
    $('mandar-ficha').addEventListener('submit', (evento) => {
      evento.preventDefault();
      if (!this.#ocupado) this.#mandar();
    });
  }

  abrir(entreno) {
    this.#entreno = entreno;
    this.#duda = false;
    const persona = perfilActual()?.nombre;
    const cuenta = cuentaDe(persona);
    $('mandar-que').textContent = `${entreno.nombre} · ${formatoDuracion(duracion(entreno))}`;
    $('mandar-a').textContent = cuenta ? `Va al calendario de ${persona}.`
      : persona ? `${persona} no tiene Intervals conectado. Se hace en la pantalla de rodar, con el botón «Conectar Intervals».`
        : 'Di antes quién eres, en la pantalla de rodar: arriba, el botón con el nombre.';
    $('mandar-ftp').hidden = !cuenta || entreno.unidad !== 'ftp';
    $('mandar-cuando').hidden = !cuenta;
    $('mandar-hacer').hidden = !cuenta;
    const hoy = dia(Date.now());
    Object.assign($('mandar-dia'), { min: hoy, value: hoy });
    this.#pintar('');
    $('mandar').showModal();
  }

  #pintar(nota) {
    $('mandar-nota').textContent = nota;
    $('mandar-hacer').textContent = this.#ocupado ? 'Mandando…' : this.#duda ? 'Ponerlo igualmente' : 'Mandar';
    for (const id of ['mandar-hacer', 'mandar-volver', 'mandar-dia']) $(id).disabled = this.#ocupado;
  }

  async #mandar() {
    const { nombre } = this.#entreno;
    const fecha = $('mandar-dia').value;
    const cuenta = cuentaDe(perfilActual()?.nombre);
    if (!cuenta) { this.abrir(this.#entreno); return; }
    this.#ocupado = true;
    this.#pintar('');
    let nota = '';
    try {
      if (!this.#duda && (await entrenosDelDia(cuenta.clave, fecha)).includes(nombre)) {
        this.#duda = true;
        nota = 'Ese día ya tienes uno con ese nombre. Si lo mando, saldrá dos veces.';
      } else {
        const segundos = await ponerEntreno(cuenta.clave, { fecha, nombre, texto: escribirEntreno(this.#entreno) });
        new BroadcastChannel(CANAL).postMessage('cambiado');
        const cuando = new Date(`${fecha}T12:00`).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
        const pega = segundos !== duracion(this.#entreno) && ` Pero allí dice que dura ${formatoDuracion(segundos)} y aquí ${formatoDuracion(duracion(this.#entreno))}: míralo antes de hacerlo.`;
        $('mandar').close();
        this.#alMandar(`«${nombre}» está en tu Intervals, el ${cuando}.${pega || ''}`);
      }
    } catch (error) { nota = `No lo he mandado: ${error.message}.`; }
    this.#ocupado = false;
    this.#pintar(nota);
  }
}
