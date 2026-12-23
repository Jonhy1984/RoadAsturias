// El botón de Drive y su ventana. Sin el alta de Google (ajustes.js) no se enseña nada.
import { mismoNombre } from '../salidas/modelo.js';
import { CLIENTE } from './ajustes.js';
import { Drive } from './drive.js';
import { enlaceDe } from './enlaces.js';
import { entrar, olvidar, preparar, vigente } from './google.js';
import { ponerAlDia } from './nube.js';

const $ = (id) => document.getElementById(id);
const DATOS = {
  ftp: ['FTP', (v) => `${v} W`], peso: ['Peso', (v) => `${v} kg`], estatura: ['Estatura', (v) => `${v} cm`],
  manda: ['Los vatios los mandan', (v) => (v === 'rodillo' ? 'el rodillo' : 'los pedales')], nombre: ['Nombre', (v) => v],
  fantasma: ['Fantasma', (v) => ({ mejor: 'mi mejor subida', ultima: 'la última subida', no: 'sin fantasma' })[v] ?? v],
  casa: ['Casa de la familia', (v) => v.rotulo || 'puesta'],
  muneco: ['Muñeco', (v) => (v === 2 ? 'el del maillot rosa y morado' : 'el del maillot negro')],
};
const cosas = (n, una, varias) => `${n} ${n === 1 ? una : varias}`;

/** Un dato para leerlo: «FTP: 240 W». Los que no se conozcan salen con su nombre de dentro. */
function textoDato(dato, valor) {
  const [titulo, escribir] = DATOS[dato] ?? [dato, String];
  return `${titulo}: ${valor === null || valor === undefined ? 'sin poner' : escribir(valor)}`;
}

export class PantallaNube {
  #registrar;
  #persona;
  #alTraer;
  #quien = null; // con qué perfil se ha abierto la ventana
  #dueno = null; // de quién es el permiso que hay ahora
  #alDia = null; // el perfil que ya se ha puesto al día desde que se abrió la página
  #ocupado = false;
  #responder = null;

  /** persona: () => nombre del perfil puesto, o null. alTraer: (nombre) => void, cuando ya está todo aquí. */
  constructor({ registrar, persona, alTraer }) {
    this.#registrar = registrar;
    this.#persona = persona;
    this.#alTraer = alTraer;
    $('nube').addEventListener('click', () => this.#abrir(persona()));
    $('traer-de-drive').addEventListener('click', () => this.#abrir(null));
    $('dialogo-nube').addEventListener('cancel', (evento) => { if (this.#ocupado) evento.preventDefault(); });
  }

  pintar({ parada }) {
    const persona = this.#persona();
    $('traer-de-drive').hidden = !CLIENTE;
    $('nube').hidden = !CLIENTE || !persona;
    $('nube').disabled = !parada || this.#ocupado;
    const texto = !enlaceDe(persona) ? 'Guardar en Drive' : this.#alDia === persona ? 'Drive: al día ✓' : 'Drive: ponerlo al día';
    if ($('nube-texto').textContent !== texto) $('nube-texto').textContent = texto;
  }

  /** Al acabar una salida, sin molestar: solo si ya se había entrado y el permiso sigue valiendo. */
  async callando() {
    const persona = this.#persona();
    this.#alDia = null;
    if (!CLIENTE || this.#ocupado || !persona || !enlaceDe(persona) || !vigente() || !mismoNombre(this.#dueno, persona)) return;
    this.#ocupado = true;
    try {
      const { nombre } = await ponerAlDia({ drive: new Drive(vigente()), persona, preguntar: async () => null });
      this.#alDia = nombre;
      this.#registrar('Drive: al día');
    } catch (error) {
      this.#fallo(error);
    } finally { this.#ocupado = false; }
  }

  #abrir(persona) {
    this.#quien = persona;
    $('nube-titulo').textContent = persona ? `${persona}, en Google Drive` : 'Traer tu perfil de Google Drive';
    $('nube-explica').hidden = false;
    this.#decir('');
    this.#botones(['Entrar con Google', () => this.#hacer(), 'principal'], ['Ahora no', () => $('dialogo-nube').close()]);
    preparar().catch((error) => this.#decir(`${error.message}.`));
    if (!$('dialogo-nube').open) $('dialogo-nube').showModal();
  }

  async #hacer() {
    const persona = this.#quien;
    this.#ocupado = true;
    this.#botones();
    this.#decir('Esperando a la ventana de Google…');
    try {
      // Cada persona, con su cuenta: el permiso de otra no vale
      const mio = persona && mismoNombre(this.#dueno, persona) && vigente();
      const permiso = mio || await entrar(enlaceDe(persona)?.correo);
      const r = await ponerAlDia({
        drive: new Drive(permiso), persona, preguntar: (que) => this.#preguntar(que), contar: (texto) => this.#decir(texto),
      });
      this.#dueno = r.nombre;
      this.#alDia = r.nombre;
      this.#registrar(`Drive: al día (${r.subidas} subidas, ${r.bajadas} bajadas)`);
      this.#ocupado = false;
      this.#alTraer(r.nombre);
      $('nube-explica').hidden = true;
      this.#decir([
        r.nuevo ? `Hola, ${r.nombre}. Ya tienes aquí tu perfil.` : 'Todo al día.',
        r.subidas && `${cosas(r.subidas, 'salida subida', 'salidas subidas')} a Drive.`,
        r.bajadas && `${cosas(r.bajadas, 'salida traída', 'salidas traídas')} a este ordenador.`,
        r.sinNombre && `${cosas(r.sinNombre, 'salida sin nombre se queda', 'salidas sin nombre se quedan')} solo aquí: dile de quién es en Salidas.`,
      ].filter(Boolean).join(' '));
      this.#botones(['Vale', () => $('dialogo-nube').close(), 'principal']);
    } catch (error) {
      this.#ocupado = false;
      this.#fallo(error);
      this.#decir(`${error.message}.`);
      this.#botones(['Probar otra vez', () => this.#hacer(), 'principal'], ['Cerrar', () => $('dialogo-nube').close()]);
    }
  }

  #fallo(error) {
    if (error.caducado) olvidar();
    this.#registrar(`Drive: ${error.message}`);
  }

  async #preguntar({ tipo, dudas, aqui, drive }) {
    const espera = new Promise((listo) => { this.#responder = listo; });
    const con = (valor) => () => { this.#botones(); this.#responder(valor); };
    if (tipo === 'misma') {
      this.#decir(`En ese Drive está el perfil de ${drive}, y aquí tienes puesto el de ${aqui}. ¿Es la misma persona? Si dices que sí, se juntan y se queda el nombre ${drive}.`);
      this.#botones(['Sí, júntalos', con(true), 'principal'], ['No, déjalo', con(false)]);
    } else {
      const resumen = (perfil) => dudas.map((d) => textoDato(d, perfil[d])).join(', ');
      this.#decir('Aquí y en Drive no pone lo mismo. ¿Cuál vale?');
      this.#botones([`Lo de este ordenador. ${resumen(aqui)}`, con('aqui')], [`Lo de Drive. ${resumen(drive)}`, con('drive')], ['Dejarlo como está', con(null)]);
    }
    return espera;
  }

  #decir(texto) { $('nube-nota').textContent = texto; }

  #botones(...lista) {
    $('nube-opciones').replaceChildren(...lista.map(([texto, hacer, clase = '']) => {
      const boton = Object.assign(document.createElement('button'), { type: 'button', textContent: texto, className: clase });
      boton.addEventListener('click', hacer);
      return boton;
    }));
  }
}
