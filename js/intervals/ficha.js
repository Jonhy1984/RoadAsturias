// La parte de Intervals en los datos de cada persona: poner la clave, ver de quién es y quitarla.
import { limpiarClave, quienEs } from './api.js';
import { cuentaDe, guardarCuenta, quitarCuenta } from './cuenta.js';

const $ = (id) => document.getElementById(id);

export class FichaIntervals {
  #persona = null;
  #turno = 0; // para no hacer caso a respuestas de una ficha que ya no se está viendo

  constructor() {
    $('intervals-conectar').addEventListener('click', () => this.conectar());
    $('intervals-quitar').addEventListener('click', () => {
      try { quitarCuenta(this.#persona); } catch (error) { this.#avisar(error.message); return; }
      this.abrir(this.#persona);
    });
    $('intervals-clave').addEventListener('keydown', (evento) => {
      if (evento.key !== 'Enter') return;
      evento.preventDefault(); // que no guarde la ficha entera
      this.conectar();
    });
    $('intervals-ftp').addEventListener('click', () => {
      $('ficha-ftp').value = $('intervals-ftp').dataset.ftp;
      $('intervals-ftp').hidden = true;
      this.#avisar('Puesto arriba. Dale a Guardar.');
    });
    $('ficha-ftp').addEventListener('input', () => { $('intervals-ftp').hidden = true; });
  }

  /** persona: el nombre de un perfil que ya existe, o null si se está creando. */
  abrir(persona) {
    this.#persona = persona;
    this.#turno += 1;
    $('ficha-intervals').hidden = !persona;
    $('intervals-clave').value = '';
    $('intervals-ftp').hidden = true;
    this.#avisar('');
    if (!persona) return;
    const cuenta = cuentaDe(persona);
    this.#pintar(cuenta);
    if (cuenta) this.#comprobar(cuenta.clave);
  }

  /** Si hay una clave a medio poner, la conecta. Devuelve false si la hay y no vale. */
  async terminar() {
    return !this.#persona || !$('intervals-clave').value.trim() || this.conectar();
  }

  async conectar() {
    const persona = this.#persona;
    const clave = limpiarClave($('intervals-clave').value);
    if (!clave) { this.#avisar('Eso no parece una clave de Intervals. Cópiala entera, sin espacios.'); return false; }
    $('intervals-conectar').disabled = true;
    this.#avisar('Preguntando a Intervals…');
    try {
      const quien = await quienEs(clave);
      guardarCuenta(persona, { clave, ...quien });
      if (this.#persona === persona) {
        this.#pintar(cuentaDe(persona));
        $('intervals-clave').value = '';
        this.#avisar('');
        this.#ofrecerFtp(quien.ftp);
      }
      return true;
    } catch (error) {
      this.#avisar(error.message);
      return false;
    } finally {
      $('intervals-conectar').disabled = false;
    }
  }

  async #comprobar(clave) {
    const turno = this.#turno;
    try {
      const { ftp } = await quienEs(clave);
      if (turno === this.#turno) this.#ofrecerFtp(ftp);
    } catch (error) {
      if (turno === this.#turno) this.#avisar(error.message);
    }
  }

  #pintar(cuenta) {
    $('intervals-sin').hidden = Boolean(cuenta);
    $('intervals-con').hidden = !cuenta;
    $('intervals-quien').textContent = cuenta ? `Conectado con la cuenta de ${cuenta.nombre}.` : '';
  }

  /** El FTP de aquí y el de allí pueden no ser el mismo. Se ofrece, pero lo decide quien está delante. */
  #ofrecerFtp(ftp) {
    const distinto = Boolean(ftp) && Number($('ficha-ftp').value) !== ftp;
    $('intervals-ftp').hidden = !distinto;
    $('intervals-ftp').dataset.ftp = ftp ?? '';
    $('intervals-ftp').textContent = `Usar el FTP de Intervals: ${ftp} W`;
  }

  #avisar(texto) { $('intervals-nota').textContent = texto && !/[.…]$/.test(texto) ? `${texto}.` : texto; }
}
