// Los entrenos del calendario de Intervals: el botón con lo de hoy y la lista de la semana, dentro de «Elegir un entreno».
import { miniatura } from '../entrenos/grafico.js';
import { duracion, formatoDuracion } from '../entrenos/modelo.js';
import { leerFtp } from '../perfiles/almacen.js';
import { calendario, dia } from './api.js';
import { cuentaDe } from './cuenta.js';
import { CANAL } from './mandar.js';
import { esBici, traducir } from './traducir.js';

const $ = (id) => document.getElementById(id);
const CADUCA = 15 * 60 * 1000;
const REINTENTO = 2 * 60 * 1000;

/** Lo que manda Intervals, listo para enseñar: [{ fecha, nombre, hecho, entreno }] o, si no se puede hacer aquí, con pega. */
export function preparar(eventos, atleta) {
  return eventos.filter(esBici).map((evento) => {
    const cosa = { fecha: String(evento.start_date_local ?? '').slice(0, 10), nombre: evento.name || 'Entreno sin nombre', hecho: Boolean(evento.paired_activity_id) };
    try { return { ...cosa, entreno: traducir(evento, atleta) }; } catch (error) { return { ...cosa, pega: error.message }; }
  }).sort((a, b) => a.fecha.localeCompare(b.fecha));
}

function textoDia(fecha, hoy) {
  if (fecha === hoy) return 'Hoy';
  const texto = new Date(`${fecha}T12:00`).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric' });
  return texto[0].toUpperCase() + texto.slice(1);
}

export class Calendario {
  #elegir;
  #conectar;
  #registrar;
  #cuenta; // de quién es lo que hay aquí
  #lista = null; // null mientras no se haya podido leer
  #fallo = '';
  #cuando = -Infinity;
  #pidiendo = false;
  #dia = ''; // el día en que se leyó

  /** elegir(entreno): se va a hacer ese. conectar(): abrir los datos de quien rueda para poner su clave. */
  constructor({ elegir, conectar, registrar }) {
    this.#elegir = elegir;
    this.#conectar = conectar;
    this.#registrar = registrar;
    new BroadcastChannel(CANAL).addEventListener('message', () => this.caducar());
    $('hoy').addEventListener('click', () => this.#elegir(this.#deHoy().entreno));
    $('conectar-intervals').addEventListener('click', () => this.#conectar());
    for (const id of ['elegir', 'cambiar-entreno']) $(id).addEventListener('click', () => { this.#leer(); this.#pintarLista(); });
  }

  /** Se llama a menudo, con quien rueda. Solo pregunta a Intervals si hace falta. */
  mirar(persona) {
    const cuenta = cuentaDe(persona);
    if (cuenta?.clave !== this.#cuenta?.clave) {
      this.#cuenta = cuenta;
      this.#lista = null;
      this.#fallo = '';
      this.#cuando = -Infinity;
      this.#pintarLista();
    }
    const viejo = Date.now() - this.#cuando > (this.#fallo ? REINTENTO : CADUCA) || this.#dia !== dia(Date.now());
    if (cuenta && viejo && document.visibilityState === 'visible') this.#leer();
    this.#pintarHoy(persona);
  }

  /** Se ha subido una salida o se ha puesto un entreno: lo que hay aquí ya no vale. */
  caducar() { this.#cuando = -Infinity; }

  async #leer() {
    const cuenta = this.#cuenta;
    if (!cuenta || this.#pidiendo === cuenta) return;
    this.#pidiendo = cuenta;
    let lista = null;
    let fallo = '';
    try {
      lista = preparar(await calendario(cuenta.clave, Date.now()), cuenta.atleta);
    } catch (error) {
      fallo = error.message;
      this.#registrar(`Calendario de Intervals: ${error.message}`);
    }
    if (this.#pidiendo === cuenta) this.#pidiendo = false;
    if (this.#cuenta !== cuenta) return; // mientras contestaba ha cambiado quién rueda
    this.#lista = lista ?? this.#lista;
    this.#fallo = fallo;
    this.#cuando = Date.now();
    this.#dia = dia(Date.now());
    this.#pintarLista();
  }

  #deHoy() {
    const hoy = dia(Date.now());
    const suyos = (this.#lista ?? []).filter((e) => e.fecha === hoy && e.entreno);
    return suyos.find((e) => !e.hecho) ?? undefined;
  }

  #pintarHoy(persona) {
    const de = this.#deHoy();
    $('hoy').hidden = !de;
    const texto = de ? `${de.nombre} · ${formatoDuracion(duracion(de.entreno))}` : '';
    if ($('hoy-entreno').textContent !== texto) {
      $('hoy-entreno').textContent = texto;
      $('hoy-dibujo').replaceChildren(...(de ? [miniatura(de.entreno, leerFtp())] : []));
    }
    $('conectar-intervals').hidden = !persona || Boolean(this.#cuenta);
  }

  #pintarLista() {
    $('de-intervals').hidden = !this.#cuenta;
    if (!this.#cuenta) return;
    const hoy = dia(Date.now());
    $('intervals-aviso').textContent = this.#fallo ? `${this.#fallo}.${this.#lista ? ' Esto es lo último que leí.' : ''}`
      : !this.#lista ? 'Mirando tu calendario…' : this.#lista.length ? '' : 'Nada de bici en los próximos 7 días.';
    $('entrenos-intervals').replaceChildren(...(this.#lista ?? []).map(({ fecha, nombre, hecho, entreno, pega }) => {
      const boton = document.createElement('button');
      boton.type = 'button';
      const titulo = document.createElement('strong');
      titulo.textContent = nombre;
      const datos = document.createElement('small');
      datos.textContent = [textoDia(fecha, hoy), entreno && formatoDuracion(duracion(entreno)), hecho && 'ya hecho', pega && `aquí no se puede: ${pega}`].filter(Boolean).join(' · ');
      boton.append(titulo, datos);
      if (entreno) {
        boton.append(miniatura(entreno, leerFtp()));
        boton.addEventListener('click', () => {
          $('lista-entrenos').close();
          this.#elegir(entreno);
        });
      } else boton.disabled = true;
      const fila = document.createElement('li');
      fila.append(boton);
      return fila;
    }));
  }
}
