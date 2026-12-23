// Elegir quién rueda: el botón de arriba y la ventana con los perfiles.
import { moverCuenta, quitarCuenta } from '../intervals/cuenta.js';
import { FichaIntervals } from '../intervals/ficha.js';
import { moverEnlace, quitarEnlace } from '../nube/enlaces.js';
import { cambiarPersona, listar } from '../salidas/almacen.js';
import { limpiarNombre } from '../salidas/modelo.js';
import {
  cambiarPerfil, crearPerfil, deAntes, elegirPerfil, pegaPerfil, perfilActual, perfiles, quitarPerfil,
} from './almacen.js';

const $ = (id) => document.getElementById(id);
const textoFtp = ({ ftp }) => (ftp ? `FTP ${ftp} W` : 'sin FTP');

export class Quien {
  #alCambiar;
  #elegido = false; // si se ha dicho quién es desde que se abrió la página
  #editando = null; // el perfil que se está cambiando; null si es nuevo
  #intervals = new FichaIntervals();
  #huerfanas = 0; // salidas sin nombre que se ofrecen al primer perfil

  constructor({ alCambiar }) {
    this.#alCambiar = alCambiar;
    $('quien').addEventListener('click', () => this.abrir());
    $('cerrar-quien').addEventListener('click', () => $('dialogo-quien').close());
    $('otra-persona').addEventListener('click', () => this.#abrirFicha(null));
    $('ficha-volver').addEventListener('click', () => this.abrir());
    $('ficha-quitar').addEventListener('click', () => { $('seguro-quitar').hidden = false; $('no-quitar').focus(); });
    $('no-quitar').addEventListener('click', () => { $('seguro-quitar').hidden = true; });
    $('si-quitar').addEventListener('click', () => this.#quitar());
    $('ficha-persona').addEventListener('submit', (evento) => {
      evento.preventDefault();
      this.#guardar();
    });
  }

  /** Con varias personas, cada vez que se abre la página hay que decir quién es: el FTP de otro no vale. */
  get falta() {
    const lista = perfiles();
    return lista.length > 0 && (!perfilActual() || (lista.length > 1 && !this.#elegido));
  }

  /** El perfil de quien rueda, o undefined si no hay o falta decirlo. */
  get perfil() {
    return this.falta ? undefined : perfilActual();
  }

  /** Ya se sabe quién rueda sin preguntarlo: acaba de traer su perfil de Drive. */
  poner(nombre) { this.#elegir(nombre); }

  /** Directo a los datos de quien rueda. */
  abrirDatos() { this.#abrirFicha(this.perfil ?? null); }

  abrir() {
    const lista = perfiles();
    if (!lista.length) { this.#abrirFicha(null); return; }
    $('quien-titulo').textContent = '¿Quién va a rodar?';
    $('ficha-persona').hidden = true;
    $('personas-posibles').hidden = false;
    $('otra-persona').hidden = false;
    const actual = this.perfil?.nombre;
    $('personas-posibles').replaceChildren(...lista.map((perfil) => {
      const elegir = document.createElement('button');
      elegir.type = 'button';
      elegir.className = 'persona-posible';
      elegir.setAttribute('aria-pressed', perfil.nombre === actual);
      const nombre = document.createElement('strong');
      nombre.textContent = perfil.nombre;
      const datos = document.createElement('small');
      datos.textContent = `${textoFtp(perfil)} · vatios ${perfil.manda === 'pedales' ? 'de los pedales' : 'del rodillo'}`;
      elegir.append(nombre, datos);
      elegir.addEventListener('click', () => this.#elegir(perfil.nombre));
      const cambiar = document.createElement('button');
      cambiar.type = 'button';
      cambiar.className = 'discreto';
      cambiar.textContent = 'Cambiar datos';
      cambiar.setAttribute('aria-label', `Cambiar los datos de ${perfil.nombre}`);
      cambiar.addEventListener('click', () => this.#abrirFicha(perfil));
      const fila = document.createElement('li');
      fila.append(elegir, cambiar);
      return fila;
    }));
    this.#enseñar();
  }

  #enseñar() {
    if (!$('dialogo-quien').open) $('dialogo-quien').showModal();
  }

  #elegir(nombre) {
    try { elegirPerfil(nombre); } catch { /* sin sitio en el disco: vale para esta vez si ya era el último */ }
    this.#elegido = true;
    $('dialogo-quien').close();
    this.#alCambiar();
  }

  async #abrirFicha(perfil) {
    this.#editando = perfil;
    this.#huerfanas = 0;
    const primero = !perfil && !perfiles().length;
    const antes = primero ? deAntes() : {};
    // Sin perfiles, lo que hay guardado es de alguien: se ofrece, y quien lo rellena decide
    if (primero) this.#huerfanas = await listar().then((l) => l.filter((f) => f.persona === null).length, () => 0);
    const { nombre = '', ftp, manda } = perfil ?? antes;
    $('quien-titulo').textContent = perfil ? `Los datos de ${nombre}` : primero ? 'Tu perfil' : 'Otra persona';
    $('ficha-nombre').value = nombre;
    $('ficha-ftp').value = ftp ?? '';
    for (const opcion of document.querySelectorAll('[name=ficha-manda]')) opcion.checked = opcion.value === manda;
    $('ficha-antes').hidden = !antes.ftp;
    $('ficha-huerfanas').hidden = !this.#huerfanas;
    $('ficha-adoptar').checked = true;
    $('ficha-cuantas').textContent = this.#huerfanas === 1
      ? 'La salida que ya hay guardada sin nombre es mía' : `Las ${this.#huerfanas} salidas que ya hay guardadas sin nombre son mías`;
    $('ficha-aviso').textContent = '';
    $('seguro-quitar').hidden = true;
    $('ficha-quitar').hidden = !perfil || perfiles().length < 2;
    $('ficha-volver').hidden = primero;
    $('personas-posibles').hidden = true;
    $('otra-persona').hidden = true;
    $('ficha-persona').hidden = false;
    this.#intervals.abrir(perfil?.nombre ?? null);
    this.#enseñar();
    $('ficha-nombre').focus();
  }

  async #guardar() {
    const campo = $('ficha-ftp');
    const datos = {
      nombre: limpiarNombre($('ficha-nombre').value),
      ftp: campo.validity.badInput ? NaN : campo.value === '' ? null : Number(campo.value),
      manda: document.querySelector('[name=ficha-manda]:checked')?.value,
    };
    const anterior = this.#editando?.nombre;
    const pega = pegaPerfil(datos, anterior);
    $('ficha-aviso').textContent = pega ?? '';
    if (pega) return;
    $('ficha-guardar').disabled = true;
    try {
      if (!await this.#intervals.terminar()) return;
      // Primero las salidas: si eso falla, no se ha cambiado nada
      if (anterior !== datos.nombre) await cambiarPersona(anterior ?? datos.nombre, datos.nombre);
      if (this.#huerfanas && $('ficha-adoptar').checked) await cambiarPersona(null, datos.nombre);
      if (anterior) {
        cambiarPerfil(anterior, datos);
        moverCuenta(anterior, datos.nombre);
        moverEnlace(anterior, datos.nombre);
      } else crearPerfil(datos);
    } catch (error) {
      $('ficha-aviso').textContent = `No se ha guardado: ${error.message}`;
      return;
    } finally {
      $('ficha-guardar').disabled = false;
    }
    // Quien se acaba de crear es quien está delante. Al cambiar los datos de otro, no se le elige.
    if (!anterior) this.#elegir(datos.nombre);
    else {
      this.#alCambiar();
      this.abrir();
    }
  }

  #quitar() {
    const { nombre } = this.#editando;
    if (this.perfil?.nombre === nombre) this.#elegido = false;
    try {
      quitarPerfil(nombre);
      quitarCuenta(nombre);
      quitarEnlace(nombre);
    } catch (error) {
      $('ficha-aviso').textContent = error.message;
      return;
    }
    this.#alCambiar();
    this.abrir();
  }

  /** parada: si no se está rodando. A media salida no se cambia de persona. */
  pintar({ parada }) {
    const { perfil, falta } = this;
    const texto = perfil ? perfil.nombre : falta ? '¿Quién va a rodar?' : 'Crea tu perfil';
    if ($('quien-nombre').textContent !== texto) $('quien-nombre').textContent = texto;
    $('quien-datos').textContent = perfil ? textoFtp(perfil) : '';
    $('quien').classList.toggle('principal', !perfil);
    $('quien').disabled = !parada;
    $('quien').title = parada ? '' : 'Para cambiar de persona, primero dale a Parar';
  }
}
