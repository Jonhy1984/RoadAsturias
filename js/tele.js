// Los datos del entreno para la extensión de Chrome, que los pinta encima de lo que se esté viendo (DAZN, Netflix…).
// Se cuenta lo mismo que ya está escrito en la pantalla, para que no haya dos versiones.
import { alDecir, decirle, versionExtension } from './extension.js';

const $ = (id) => document.getElementById(id);
const PASOS = 5; // renglones de la lista
const SIGO = 4000; // milisegundos: aunque no cambie nada, se dice algo, para que se sepa que esto sigue vivo
const ORDENES = ['pausar', 'seguir', 'parar']; // los botones que se pueden pulsar desde allí

const visto = (id) => ($(id).hidden ? null : $(id).textContent);

export class Tele {
  #dicho = '';
  #cuando = 0;
  #dibujo;
  #rodaba = false;

  constructor() {
    alDecir(({ orden }) => { if (ORDENES.includes(orden) && !$(orden).hidden && !$(orden).disabled) $(orden).click(); });
    const version = versionExtension();
    $('tele-estado').textContent = version ? `Extensión puesta en este Chrome (${version}).` : 'Hace falta una extensión de Chrome, una vez en cada ordenador.';
    $('tele-descargar').hidden = Boolean(version);
  }

  /** @param marcha el entreno, con su paraLaTele y su dibujo */
  contar(estado, marcha) {
    if (!versionExtension() || (estado === 'parada' && !this.#rodaba)) return;
    this.#rodaba = estado !== 'parada';
    const entreno = marcha.paraLaTele(PASOS);
    const datos = {
      estado,
      vatios: $('vatios').textContent, cadencia: $('cadencia').textContent, pulso: $('pulso').textContent,
      media: $('lado-media').textContent, normalizada: $('lado-normalizada').textContent,
      marcha: $('marcha').hidden ? null : $('marcha-cual').textContent, piernas: $('balance').hidden ? null : $('balance-cuanto').textContent,
      tiempo: $('tiempo').textContent, puedeSeguir: !$('seguir').disabled,
      aviso: $('aviso').hidden ? null : { texto: $('aviso').textContent, tipo: $('aviso').dataset.tipo },
      entreno: entreno && {
        ...entreno,
        objetivo: $('paso-objetivo').textContent, color: $('paso-objetivo').parentElement.className.replace('objetivo', '').trim(),
        nombre: $('paso-nombre').textContent, queda: $('paso-queda').textContent, parte: $('paso-hecho').style.width,
        termina: visto('entreno-tiempos') && $('entreno-queda').textContent, pista: $('pista').textContent,
        cuenta: $('cuenta-atras').hidden ? null : { numero: $('cuenta-numero').textContent, viene: $('cuenta-viene').textContent },
      },
    };
    const texto = JSON.stringify(datos);
    const ahora = performance.now();
    if (texto === this.#dicho && ahora - this.#cuando < SIGO) return;
    this.#dicho = texto;
    this.#cuando = ahora;
    // El dibujo es lo que más ocupa y no cambia en todo el entreno
    const nuevo = marcha.dibujo !== this.#dibujo;
    this.#dibujo = marcha.dibujo;
    decirle({ datos: nuevo ? { ...datos, dibujo: marcha.dibujo } : datos });
  }
}
