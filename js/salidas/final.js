// El cuadro que sale al terminar: cómo te has sentido y qué se hace con la salida, que ya está guardada.
// No sale nada de este ordenador si no se marca.
import { enlace, pegaSubir, subirSalida } from '../intervals/subir.js';
import { formatoTiempo } from '../sesion.js';
import { PAGINA, pegaGarmin, subirAGarmin } from '../garmin.js';
import * as almacen from './almacen.js';
import { descargarFit } from './descargar.js';
import { ANIMOS, ESFUERZOS } from './modelo.js';

const $ = (id) => document.getElementById(id);

export class Final {
  #ficha = null;
  #registrar;
  #alSubir;
  #alCerrar;
  #alDescartar;
  #sensacion = {}; // { animo?, esfuerzo? }
  #duda = false; // ha dicho que hay otra a la misma hora
  #ocupado = false;

  constructor({ registrar, alSubir, alCerrar, alDescartar }) {
    this.#registrar = registrar;
    this.#alSubir = alSubir;
    this.#alCerrar = alCerrar;
    this.#alDescartar = alDescartar;
    this.#escala('animo', ANIMOS.map((texto, i) => [i + 1, texto]));
    this.#escala('esfuerzo', ESFUERZOS.map((n) => [n, n]));
    $('final-intervals').addEventListener('change', () => { this.#duda = false; this.#pintar(); });
    for (const id of ['final-descargar', 'final-garmin']) $(id).addEventListener('change', () => this.#pintar());
    $('final-garmin-mano').addEventListener('click', () => this.#aMano());
    $('final-ficha').addEventListener('submit', (evento) => {
      evento.preventDefault();
      this.#hacer();
    });
    $('final-descartar').addEventListener('click', () => { $('seguro-descartar').hidden = false; $('no-descartar').focus(); });
    $('no-descartar').addEventListener('click', () => { $('seguro-descartar').hidden = true; });
    $('si-descartar').addEventListener('click', () => this.#descartar());
    $('final').addEventListener('cancel', (evento) => { if (this.#ocupado) evento.preventDefault(); });
    $('final').addEventListener('close', () => this.#cerrado());
  }

  abrir(ficha) {
    this.#ficha = ficha;
    this.#sensacion = {};
    this.#duda = false;
    const { resumen: r } = ficha;
    $('final-datos').textContent = [
      formatoTiempo(ficha.duracion),
      (r.metros ?? null) !== null && `${(r.metros / 1000).toLocaleString('es-ES', { maximumFractionDigits: 1 })} km`,
      r.vatios !== null && `${r.vatios} W de media`,
    ].filter(Boolean).join(' · ');
    const pega = pegaSubir(ficha);
    $('final-pega').textContent = pega ?? '';
    for (const id of ['final-intervals', 'final-garmin', 'final-descargar']) Object.assign($(id), { checked: false, disabled: false });
    $('final-intervals').disabled = Boolean(pega);
    const pegaDeGarmin = pegaGarmin(ficha);
    $('final-garmin-pega').textContent = pegaDeGarmin ?? '';
    $('final-garmin').disabled = Boolean(pegaDeGarmin);
    $('final-garmin-mano').hidden = ficha.simulada || !pegaDeGarmin;
    $('final-enlace').hidden = true;
    $('seguro-descartar').hidden = true;
    this.#decir('');
    this.#pintar();
    if (!$('final').open) $('final').showModal();
  }

  cerrar() { if ($('final').open) $('final').close(); }

  /** Una fila de botones de los que se queda pulsado uno, o ninguno. */
  #escala(que, opciones) {
    $(`final-${que}`).append(...opciones.map(([valor, texto]) => {
      const boton = Object.assign(document.createElement('button'), { type: 'button', textContent: texto, value: valor });
      boton.addEventListener('click', () => {
        this.#sensacion[que] = this.#sensacion[que] === valor ? undefined : valor;
        this.#pintar();
      });
      return boton;
    }));
  }

  /** Lo que está marcado y todavía no se ha hecho. */
  #falta(id) { return $(id).checked && !$(id).disabled; }

  #pintar() {
    const subida = !$('final-enlace').hidden;
    for (const que of ['animo', 'esfuerzo']) {
      for (const boton of $(`final-${que}`).querySelectorAll('button')) {
        boton.setAttribute('aria-pressed', Number(boton.value) === this.#sensacion[que]);
        boton.disabled = this.#ocupado || subida; // lo que se cambie después ya no llegaría a Intervals
      }
    }
    const [intervals, garmin, descargar] = ['final-intervals', 'final-garmin', 'final-descargar'].map((id) => this.#falta(id));
    const subir = intervals || garmin;
    // Marcados los dos, o ya subida a uno y marcado el otro
    $('final-repetida').hidden = !($('final-intervals').checked && $('final-garmin').checked && subir);
    const enGarmin = $('final-garmin').checked && $('final-garmin').disabled;
    const algoHecho = subida || enGarmin || $('final-descargar').disabled;
    $('final-hacer').textContent = this.#ocupado ? 'Subiendo…'
      : intervals && this.#duda ? 'Subirla igualmente'
        : subir ? (descargar ? 'Subir y descargar' : 'Subir')
          : descargar ? 'Descargar' : algoHecho ? 'Cerrar' : 'Solo guardarla';
    $('final-hacer').disabled = this.#ocupado;
    // Una vez subida, borrarla solo de aquí liaría más que otra cosa
    $('final-descartar').hidden = this.#ocupado || subida || enGarmin;
    if (this.#ocupado || subida || enGarmin) $('seguro-descartar').hidden = true;
  }

  #guardarSensacion(ficha) {
    const { animo, esfuerzo } = this.#sensacion;
    return almacen.apuntarSensacion(ficha.id, animo || esfuerzo ? { ...(animo && { animo }), ...(esfuerzo && { esfuerzo }) } : undefined);
  }

  async #hacer() {
    if (this.#ocupado) return;
    const ficha = this.#ficha;
    const [subir, garmin, descargar] = ['final-intervals', 'final-garmin', 'final-descargar'].map((id) => this.#falta(id));
    if (!subir && !garmin && !descargar) { this.cerrar(); return; }
    this.#ocupado = true;
    this.#pintar();
    const frases = [];
    try {
      await this.#guardarSensacion(ficha);
      if (descargar) {
        frases.push(`Descargado ${descargarFit(await almacen.leer(ficha.id))}. Está en tu carpeta de Descargas.`);
        $('final-descargar').disabled = true;
      }
      if (subir) {
        this.#decir([...frases, 'Subiendo a Intervals…'].join(' '));
        frases.push(await this.#subir(ficha));
      }
      if (garmin) {
        this.#decir([...frases, 'Subiendo a Garmin…'].join(' '));
        frases.push(await this.#aGarmin(ficha));
      }
    } catch (error) { frases.push(`No ha salido bien: ${error.message}.`); }
    this.#ocupado = false;
    this.#decir(frases.join(' '));
    this.#pintar();
  }

  /** Devuelve lo que hay que contar. Si no sale, deja a mano el otro camino. */
  async #aGarmin(ficha) {
    const { estado, detalle } = await subirAGarmin(await almacen.leer(ficha.id));
    this.#registrar(`Garmin: ${estado}${detalle ? ` (${detalle})` : ''}`);
    if (['subida', 'estaba'].includes(estado)) {
      $('final-garmin').disabled = true;
      return estado === 'subida' ? 'Subida a Garmin.' : 'Garmin dice que ya la tenía.';
    }
    $('final-garmin').checked = false;
    $('final-garmin-mano').hidden = false;
    return `No he podido confirmar que Garmin la tenga${detalle ? `: ${detalle}` : ''}. Mira en su página si está. Si no, usa «Descargar el FIT y abrir Garmin».`;
  }

  /** El camino largo: el archivo a Descargas y la página de Garmin abierta para soltarlo allí. */
  async #aMano() {
    open(PAGINA, '_blank', 'noopener');
    try {
      await this.#guardarSensacion(this.#ficha); // van dentro del archivo
      this.#decir(`Descargado ${descargarFit(await almacen.leer(this.#ficha.id))}. En la página de Garmin, arrástralo al recuadro y dale a importar.`);
    } catch (error) { this.#decir(`No he podido descargarla: ${error.message}.`); }
  }

  /** Devuelve lo que hay que contar. */
  async #subir(ficha) {
    let r;
    try {
      r = await subirSalida(ficha.id, { aunqueHaya: this.#duda });
    } catch (error) {
      this.#registrar(`Intervals: no ha subido (${error.message})`);
      return `No ha subido: ${error.message}. La salida sigue guardada aquí: puedes probar otra vez, ahora o desde Salidas.`;
    }
    this.#registrar(`Intervals: ${r.estado}`);
    this.#duda = r.estado === 'duda';
    if (this.#duda) return `En Intervals ya hay «${r.otra}» a esa misma hora. Si subo esta, el entreno contará dos veces.`;
    this.#alSubir();
    $('final-intervals').disabled = true;
    $('final-enlace').href = enlace(r.id);
    $('final-enlace').hidden = false;
    return [
      r.estado === 'estaba' ? 'Ya estaba en Intervals.' : 'Subida a Intervals.',
      r.pega,
      r.estado === 'subida' && $('final-descargar').checked && 'Si llevas el FIT a Garmin, mira que en Intervals no salga repetida.',
    ].filter(Boolean).join(' ');
  }

  /** Como si no se hubiera rodado: se borra lo que se ha ido guardando. */
  async #descartar() {
    const ficha = this.#ficha;
    try {
      await almacen.borrar(ficha.id);
    } catch (error) {
      this.#decir(`No la he podido borrar: ${error.message}.`);
      return;
    }
    this.#registrar('Salida descartada');
    this.#ficha = null; // ya no hay dónde apuntar las sensaciones
    this.cerrar();
    this.#alDescartar();
  }

  /** Se cierre como se cierre, lo que se haya dicho de cómo ha ido se queda apuntado. */
  #cerrado() {
    const ficha = this.#ficha;
    this.#ficha = null;
    if (!ficha) return;
    this.#guardarSensacion(ficha)
      .catch((error) => this.#registrar(`No se han guardado las sensaciones (${error.message})`))
      .then(() => this.#alCerrar?.());
  }

  #decir(texto) { $('final-nota').textContent = texto; }
}
