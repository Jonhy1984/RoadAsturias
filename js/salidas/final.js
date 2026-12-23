// Lo que se ofrece al terminar: subir la salida a Intervals y descargar el FIT.
import { cuentaDe } from '../intervals/cuenta.js';
import { enlace, pegaSubir, subirSalida } from '../intervals/subir.js';
import { formatoTiempo } from '../sesion.js';
import * as almacen from './almacen.js';
import { descargarFit } from './descargar.js';

const $ = (id) => document.getElementById(id);

export class Final {
  #ficha = null;
  #registrar;
  #alSubir;
  #duda = false; // ha dicho que hay otra a la misma hora

  constructor({ registrar, alSubir }) {
    this.#registrar = registrar;
    this.#alSubir = alSubir;
    $('final-subir').addEventListener('click', () => this.#subir());
    $('final-fit').addEventListener('click', async () => {
      try {
        const nombre = descargarFit(await almacen.leer(this.#ficha.id));
        this.#decir(`Descargado ${nombre}. Está en tu carpeta de Descargas.`);
      } catch (error) { this.#decir(`No ha salido bien: ${error.message}.`); }
    });
    $('final-cerrar').addEventListener('click', () => this.cerrar());
  }

  abrir(ficha) {
    this.#ficha = ficha;
    this.#duda = false;
    const { resumen: r } = ficha;
    $('final-datos').textContent = [
      formatoTiempo(ficha.duracion),
      (r.metros ?? null) !== null && `${(r.metros / 1000).toLocaleString('es-ES', { maximumFractionDigits: 1 })} km`,
      r.vatios !== null && `${r.vatios} W de media`,
    ].filter(Boolean).join(' · ');
    $('final-enlace').hidden = true;
    $('final-subir').hidden = false;
    $('final-subir').textContent = 'Subir a Intervals';
    const pega = pegaSubir(ficha);
    $('final-subir').disabled = Boolean(pega);
    this.#decir(pega ?? '');
    $('final').hidden = false;
  }

  cerrar() {
    this.#ficha = null;
    $('final').hidden = true;
  }

  /** Puede haber conectado la cuenta con el panel delante. */
  repasar() {
    if (!this.#ficha || !$('final-subir').disabled || !cuentaDe(this.#ficha.persona) || pegaSubir(this.#ficha)) return;
    if ($('final-subir').dataset.subiendo) return;
    this.abrir(this.#ficha);
  }

  async #subir() {
    const ficha = this.#ficha;
    const boton = $('final-subir');
    boton.disabled = true;
    boton.dataset.subiendo = 'si';
    this.#decir('Subiendo…');
    let texto;
    let id;
    let duda = false;
    try {
      const r = await subirSalida(ficha.id, { aunqueHaya: this.#duda });
      if (r.estado === 'duda') {
        duda = true;
        texto = `En Intervals ya hay «${r.otra}» a esa misma hora. Si subo esta, el entreno contará dos veces.`;
      } else {
        id = r.id;
        texto = r.estado === 'estaba' ? 'Ya estaba en Intervals.' : 'Subida. Si también llevas el FIT a Garmin, mira que en Intervals no salga repetida.';
      }
      this.#registrar(`Intervals: ${r.estado}`);
    } catch (error) {
      texto = `No ha subido: ${error.message}. La salida sigue guardada aquí: puedes probar otra vez, ahora o desde Salidas.`;
      this.#registrar(`Intervals: no ha subido (${error.message})`);
    }
    if (id) this.#alSubir();
    delete boton.dataset.subiendo;
    if (this.#ficha !== ficha) return; // ya se ha cerrado o es otra salida
    this.#duda = duda;
    boton.disabled = false;
    boton.hidden = Boolean(id);
    boton.textContent = duda ? 'Subirla igualmente' : 'Subir a Intervals';
    $('final-enlace').hidden = !id;
    if (id) $('final-enlace').href = enlace(id);
    this.#decir(texto);
  }

  #decir(texto) { $('final-nota').textContent = texto; }
}
