// El cuadro que sale al acercarse a una rotonda rodando libre: por dónde se puede seguir y qué está marcado.
// Se elige con el ratón o con las flechas del teclado, que es lo que manda un mando con BikeControl.
import { alto } from '../mundo/red.js';

const $ = (id) => document.getElementById(id);
const km = (m) => (m / 1000).toLocaleString('es-ES', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const escribir = (id, texto) => { if ($(id).textContent !== texto) $(id).textContent = texto; };

/** «a 350 m», «a 1,2 km». */
export const aCuanto = (metros) => `a ${metros < 1000 ? `${Math.round(metros / 50) * 50} m` : `${km(metros)} km`}`;

/** Adónde lleva una opción, para la letra pequeña. */
export function explicar({ nombre, destino, pasa, metros, sube }) {
  const puerto = alto(pasa);
  const hasta = [destino !== nombre && `hasta ${destino}`, puerto && puerto !== nombre && `por ${puerto}`].filter(Boolean).join(' ');
  return `${hasta ? `${hasta}: ` : ''}${km(metros)}\u00a0km, sube\u00a0${sube.toLocaleString('es-ES')}\u00a0m`;
}

export class Cruce {
  #opciones = null;
  #marcar;

  constructor({ marcar, mover }) {
    this.#marcar = marcar;
    addEventListener('keydown', (evento) => {
      const pasos = { ArrowLeft: -1, ArrowRight: 1 }[evento.key];
      if (!pasos || !this.#opciones || evento.target.closest?.('input, select, textarea, dialog[open]')) return;
      evento.preventDefault();
      mover(pasos);
    });
  }

  #boton(opcion, i) {
    const boton = document.createElement('button');
    boton.type = 'button';
    const flecha = document.createElement('i');
    flecha.style.rotate = `${opcion.giro}rad`;
    flecha.setAttribute('aria-hidden', 'true');
    const nombre = document.createElement('strong');
    nombre.textContent = opcion.nombre;
    const datos = document.createElement('small');
    datos.textContent = explicar(opcion);
    boton.append(flecha, nombre, datos);
    boton.addEventListener('click', () => this.#marcar(i));
    return boton;
  }

  /** @param oferta la de Libre, si toca elegir; decidido, lo que se acaba de coger: { sitio, opcion } */
  pintar(oferta, decidido) {
    $('cruce').hidden = !oferta && !decidido;
    const opciones = oferta?.opciones ?? null;
    if (opciones !== this.#opciones) {
      this.#opciones = opciones;
      $('cruce-opciones').replaceChildren(...(opciones ?? []).map((o, i) => this.#boton(o, i)));
    }
    if (oferta) {
      escribir('cruce-titulo', `${oferta.sitio}, ${aCuanto(oferta.metros)}`);
      [...$('cruce-opciones').children].forEach((b, i) => b.setAttribute('aria-pressed', i === oferta.marcada));
    } else if (decidido) escribir('cruce-titulo', `En ${decidido.sitio}: ${decidido.opcion.nombre}`);
  }
}
