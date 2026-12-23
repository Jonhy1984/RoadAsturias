// La casa de la familia en «Mis datos»: se trae de un archivo y se queda en el perfil. Sus nombres y su sitio no están en el código.
import { leerCasa } from '../mundo/casa/datos.js';
import { cambiarPerfil, perfiles } from './almacen.js';

const $ = (id) => document.getElementById(id);

export class FichaCasa {
  #nombre = null;

  constructor() {
    $('casa-traer').addEventListener('click', () => $('casa-archivo').click());
    $('casa-archivo').addEventListener('change', () => this.#traer());
    $('casa-quitar').addEventListener('click', () => this.#poner(null, 'Casa quitada.'));
  }

  /** @param nombre el del perfil, o null si aún no existe */
  abrir(nombre) {
    this.#nombre = nombre;
    $('ficha-casa').hidden = !nombre;
    this.#pintar('');
  }

  async #traer() {
    const [archivo] = $('casa-archivo').files;
    $('casa-archivo').value = '';
    if (!archivo) return;
    const quien = this.#nombre;
    let casa = null;
    try { casa = JSON.parse(await archivo.text()); } catch { /* se dice abajo */ }
    if (quien !== this.#nombre) return;
    if (leerCasa(casa)) this.#poner(casa, 'Casa puesta. La verás al rodar.');
    else this.#pintar('Ese archivo no es el de la casa.');
  }

  #poner(casa, nota) {
    try {
      cambiarPerfil(this.#nombre, { casa });
      this.#pintar(nota);
    } catch (error) { this.#pintar(`No se ha guardado: ${error.message}`); }
  }

  #pintar(nota) {
    const casa = leerCasa(perfiles().find((p) => p.nombre === this.#nombre)?.casa);
    $('casa-nota').textContent = nota || (casa ? `Casa de la familia: ${casa.rotulo || 'puesta'}` : '');
    $('casa-traer').textContent = casa ? 'Cambiar la casa' : 'Traer la casa de la familia';
    $('casa-quitar').hidden = !casa;
  }
}
