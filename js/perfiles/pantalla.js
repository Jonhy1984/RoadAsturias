// Elegir quién rueda: las tarjetas de la portada, el botón de arriba y la ventana con los datos de cada uno.
import { moverCambio, quitarCambio } from '../cambio/ajuste.js';
import { moverCuenta, quitarCuenta } from '../intervals/cuenta.js';
import { FichaIntervals } from '../intervals/ficha.js';
import { moverCuaderno, quitarCuaderno } from '../grupeta/cuaderno.js';
import { moverEnlace, quitarEnlace } from '../nube/enlaces.js';
import { cambiarPersona, listar } from '../salidas/almacen.js';
import { ir } from '../pantallas.js';
import { limpiarNombre } from '../salidas/modelo.js';
import {
  cambiarPerfil, crearPerfil, deAntes, elegirPerfil, leerPeso, munecoDe, pegaPerfil, perfilActual, perfiles, quitarPerfil,
} from './almacen.js';

const $ = (id) => document.getElementById(id);
const retrato = (muneco, cual = 'busto') => `imagenes/muneco-${muneco}-${cual}.webp`;
/** Un número escrito en la ficha: null si está vacío y NaN si no se entiende. */
const leido = (id) => ($(id).validity.badInput ? NaN : $(id).value === '' ? null : Number($(id).value));

export class Quien {
  #alCambiar;
  #elegido = false; // si se ha dicho quién es desde que se abrió la página
  #editando = null; // el perfil que se está cambiando; null si es nuevo
  #intervals = new FichaIntervals();
  #huerfanas = 0; // salidas sin nombre que se ofrecen al primer perfil

  constructor({ alCambiar }) {
    this.#alCambiar = alCambiar;
    $('quien').addEventListener('click', () => (perfiles().length ? ir('portada') : this.#abrirFicha(null)));
    $('mis-datos').addEventListener('click', () => this.abrirDatos());
    $('sin-perfil').addEventListener('click', () => ir('menu'));
    $('cerrar-quien').addEventListener('click', () => $('dialogo-quien').close());
    $('otra-persona').addEventListener('click', () => this.#abrirFicha(null));
    for (const opcion of document.querySelectorAll('[name=ficha-muneco]')) opcion.addEventListener('change', () => this.#pintarMuneco());
    $('ficha-quitar').addEventListener('click', () => { $('seguro-quitar').hidden = false; $('no-quitar').focus(); });
    $('no-quitar').addEventListener('click', () => { $('seguro-quitar').hidden = true; });
    $('si-quitar').addEventListener('click', () => this.#quitar());
    $('ficha-persona').addEventListener('submit', (evento) => {
      evento.preventDefault();
      this.#guardar();
    });
    // Se ha podido crear o cambiar un perfil en otra pestaña, o al recuperar una copia
    addEventListener('storage', () => this.#pintarTarjetas());
    this.#pintarTarjetas();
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

  /** Las tarjetas de la portada, una por persona. */
  #pintarTarjetas() {
    const lista = perfiles();
    $('sin-perfil').hidden = lista.length > 0;
    $('otra-persona').textContent = lista.length ? '+ Otra persona' : 'Crear mi perfil';
    $('otra-persona').classList.toggle('principal', !lista.length);
    $('personas-posibles').replaceChildren(...lista.map(({ nombre }) => {
      const muneco = munecoDe(nombre);
      const foto = document.createElement('img');
      foto.src = retrato(muneco);
      foto.alt = '';
      const titulo = document.createElement('strong');
      titulo.textContent = nombre;
      const entrar = document.createElement('span');
      entrar.textContent = 'Entrar';
      const elegir = document.createElement('button');
      elegir.type = 'button';
      elegir.className = 'persona-posible';
      elegir.append(foto, titulo, entrar);
      elegir.addEventListener('click', () => this.#elegir(nombre));
      const cambiar = document.createElement('button');
      cambiar.type = 'button';
      cambiar.className = 'discreto';
      cambiar.textContent = 'Mis datos';
      cambiar.setAttribute('aria-label', `Los datos de ${nombre}`);
      cambiar.addEventListener('click', () => this.#abrirFicha(perfiles().find((p) => p.nombre === nombre)));
      const fila = document.createElement('li');
      fila.dataset.muneco = muneco;
      fila.append(elegir, cambiar);
      return fila;
    }));
  }

  #enseñar() {
    if (!$('dialogo-quien').open) $('dialogo-quien').showModal();
  }

  #elegir(nombre) {
    try { elegirPerfil(nombre); } catch { /* sin sitio en el disco: vale para esta vez si ya era el último */ }
    this.#elegido = true;
    $('dialogo-quien').close();
    this.#pintarTarjetas();
    this.#alCambiar();
    ir('menu');
  }

  #pintarMuneco() {
    const { value } = document.querySelector('[name=ficha-muneco]:checked');
    $('ficha-foto').src = retrato(value, 'entero');
    $('ficha-lado').dataset.muneco = value;
  }

  async #abrirFicha(perfil) {
    this.#editando = perfil;
    this.#huerfanas = 0;
    const primero = !perfil && !perfiles().length;
    const antes = primero ? deAntes() : {};
    // Sin perfiles, lo que hay guardado es de alguien: se ofrece, y quien lo rellena decide
    if (primero) this.#huerfanas = await listar().then((l) => l.filter((f) => f.persona === null).length, () => 0);
    const { nombre = '', ftp, manda, peso = primero ? leerPeso() : null, estatura } = perfil ?? antes;
    $('quien-titulo').textContent = perfil ? 'Mis datos' : primero ? 'Tu perfil' : 'Otra persona';
    $('ficha-nombre').value = nombre;
    $('ficha-ftp').value = ftp ?? '';
    $('ficha-peso').value = peso ?? '';
    $('ficha-estatura').value = estatura ?? '';
    const muneco = perfil ? munecoDe(nombre) : primero ? 1 : 2;
    for (const opcion of document.querySelectorAll('[name=ficha-muneco]')) opcion.checked = Number(opcion.value) === muneco;
    this.#pintarMuneco();
    for (const opcion of document.querySelectorAll('[name=ficha-manda]')) opcion.checked = opcion.value === manda;
    $('ficha-antes').hidden = !antes.ftp;
    $('ficha-huerfanas').hidden = !this.#huerfanas;
    $('ficha-adoptar').checked = true;
    $('ficha-cuantas').textContent = this.#huerfanas === 1
      ? 'La salida que ya hay guardada sin nombre es mía' : `Las ${this.#huerfanas} salidas que ya hay guardadas sin nombre son mías`;
    $('ficha-aviso').textContent = '';
    $('seguro-quitar').hidden = true;
    $('ficha-quitar').hidden = !perfil || perfiles().length < 2;
    this.#intervals.abrir(perfil?.nombre ?? null);
    this.#enseñar();
    if (!perfil) $('ficha-nombre').focus();
  }

  async #guardar() {
    const datos = {
      nombre: limpiarNombre($('ficha-nombre').value),
      ftp: leido('ficha-ftp'),
      peso: leido('ficha-peso'),
      estatura: leido('ficha-estatura'),
      muneco: Number(document.querySelector('[name=ficha-muneco]:checked').value),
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
        moverCambio(anterior, datos.nombre);
        moverCuaderno(anterior, datos.nombre);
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
      $('dialogo-quien').close();
      this.#pintarTarjetas();
      this.#alCambiar();
    }
  }

  #quitar() {
    const { nombre } = this.#editando;
    const suyo = this.perfil?.nombre === nombre;
    try {
      quitarPerfil(nombre);
      quitarCuenta(nombre);
      quitarEnlace(nombre);
      quitarCambio(nombre);
      quitarCuaderno(nombre);
    } catch (error) {
      $('ficha-aviso').textContent = error.message;
      return;
    }
    $('dialogo-quien').close();
    this.#pintarTarjetas();
    if (suyo) { this.#elegido = false; ir('portada'); }
    this.#alCambiar();
  }

  /** parada: si no se está rodando. A media salida no se cambia de persona. */
  pintar({ parada }) {
    const { perfil } = this;
    const texto = perfil?.nombre ?? 'Crea tu perfil';
    if ($('quien-nombre').textContent !== texto) $('quien-nombre').textContent = texto;
    const foto = perfil ? retrato(munecoDe(perfil.nombre)) : '';
    if ($('quien-foto').getAttribute('src') !== foto) $('quien-foto').setAttribute('src', foto);
    $('quien-foto').hidden = $('quien-cambiar').hidden = $('mis-datos').hidden = !perfil;
    for (const id of ['quien', 'mis-datos']) {
      $(id).disabled = !parada;
      $(id).title = parada ? '' : 'Para cambiar esto, primero dale a Parar';
    }
  }
}
