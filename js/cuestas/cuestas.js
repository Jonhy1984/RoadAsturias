// Rodar con cuestas: mandar la pendiente al rodillo mientras dura y enseñar por dónde se va.
import { Dureza } from './dureza.js';
import { LARGO, TRAMOS, siluetaDe, tramoEn } from './perfil.js';

const $ = (id) => document.getElementById(id);
const ENTRE_ORDENES = 500;

const conComa = (n) => n.toLocaleString('es-ES', { maximumFractionDigits: 1 });
const nombre = ({ pendiente }) => (pendiente > 0 ? `Subida del ${conComa(pendiente)} %` : pendiente < 0 ? `Bajada del ${conComa(-pendiente)} %` : 'Llano');

export class Cuestas {
  elegida = false;
  dureza = null; // solo mientras se rueda
  #registrar;
  #alCambiar;
  #orden = { pendiente: null, hora: -Infinity };
  #medida = null; // el tramo que se está midiendo, para el informe
  #ultimo = 0;

  constructor({ registrar, alCambiar }) {
    this.#registrar = registrar;
    this.#alCambiar = alCambiar;
    $('elegir-cuestas').addEventListener('click', () => this.#elegir(true));
    $('quitar-cuestas').addEventListener('click', () => this.#elegir(false));
    this.#dibujar();
  }

  #elegir(si) {
    this.elegida = si;
    this.#alCambiar();
  }

  /** La pendiente de la carretera en ese metro. Sin cuestas en marcha, llano. */
  pendienteEn(metros) {
    return this.dureza ? tramoEn(metros)?.pendiente ?? 0 : 0;
  }

  /** El mando del rodillo ya tiene que estar cogido. */
  empezar(ahora) {
    this.dureza = new Dureza();
    this.#orden = { pendiente: null, hora: -Infinity };
    this.#medida = null;
    this.#ultimo = ahora;
    this.#registrar('Prueba de cuestas');
  }

  /** datos: { rodillo (el aparato), enMarcha, metros, velocidad (m/s), vatios, cadencia, velocidadRodillo (km/h) } */
  actualizar(ahora, datos) {
    if (!this.dureza) return;
    const { rodillo, enMarcha, metros, vatios, cadencia } = datos;
    const pendiente = this.dureza.paso(ahora, { enMarcha, pendiente: this.pendienteEn(metros), vatios, cadencia });
    this.#medir(ahora, datos);
    if (!rodillo.mandando) { this.#orden.pendiente = null; return; }
    const suelta = pendiente === 0 && !enMarcha; // esto no espera
    if (pendiente === this.#orden.pendiente || (ahora - this.#orden.hora < ENTRE_ORDENES && !suelta)) return;
    this.#orden = { pendiente, hora: ahora };
    rodillo.pedirPendiente(pendiente);
  }

  acabar() {
    this.#cerrarMedida();
    this.dureza = null;
  }

  /** Para el informe: qué se ha pedido y qué ha salido en cada tramo. Solo cuenta con la dureza ya puesta. */
  #medir(ahora, { enMarcha, metros, velocidad, vatios, cadencia, velocidadRodillo }) {
    const segundos = Math.min(ahora - this.#ultimo, 5000) / 1000;
    this.#ultimo = ahora;
    const tramo = tramoEn(metros);
    if (this.#medida && this.#medida.tramo !== tramo) this.#cerrarMedida();
    if (!tramo || !enMarcha || this.dureza.actual !== tramo.pendiente || this.dureza.estado !== 'normal') return;
    this.#medida ??= { tramo, sumas: {} };
    for (const [clave, valor] of Object.entries({ vatios, cadencia, velocidad: velocidad * 3.6, velocidadRodillo })) {
      if (valor === undefined) continue;
      const s = (this.#medida.sumas[clave] ??= { total: 0, segundos: 0 });
      s.total += valor * segundos;
      s.segundos += segundos;
    }
  }

  #cerrarMedida() {
    if (!this.#medida) return;
    const { tramo, sumas } = this.#medida;
    this.#medida = null;
    const media = (clave, unidad) => (sumas[clave]?.segundos ? `${conComa(sumas[clave].total / sumas[clave].segundos)} ${unidad}` : `sin ${unidad}`);
    this.#registrar(`${nombre(tramo)}: ${media('vatios', 'W')}, ${media('cadencia', 'rpm')}, ${media('velocidad', 'km/h')} en el programa y ${media('velocidadRodillo', 'km/h')} en el rodillo`);
  }

  // ---------- Pantalla ----------

  #dibujar() {
    const puntos = siluetaDe(TRAMOS);
    const alto = Math.max(...puntos.map(([, y]) => y));
    const linea = puntos.map(([m, y]) => `${((m / LARGO) * 1000).toFixed(1)},${(92 - (y / alto) * 80).toFixed(1)}`).join('L');
    $('cuestas-monte').setAttribute('d', `M${linea}L1000,100L0,100Z`);
    $('cuestas-datos').textContent = `${conComa(LARGO / 1000)} km inventados, para estrenar: subidas del 2, del 4 y del 6 % y una bajada.`;
  }

  pintar({ estado, libre, metros, velocidad }) {
    const { dureza, elegida } = this;
    $('elegir-cuestas').hidden = elegida || !libre;
    $('cuestas').hidden = !elegida;
    $('quitar-cuestas').hidden = !libre;
    $('cuestas-datos').hidden = Boolean(dureza);
    $('cuestas-ahora').hidden = !dureza;
    $('cuestas-hecho').style.width = dureza ? `${Math.min(100, (metros / LARGO) * 100)}%` : '0';
    if (!dureza) return;
    const tramo = tramoEn(metros);
    const siguiente = tramo && TRAMOS[TRAMOS.indexOf(tramo) + 1];
    $('cuestas-pendiente').textContent = conComa(tramo?.pendiente ?? 0);
    $('cuestas-velocidad').textContent = Math.round(velocidad * 3.6);
    $('cuestas-tramo').textContent = tramo ? `${nombre(tramo)}: quedan ${Math.ceil((tramo.inicio + tramo.metros - metros) / 10) * 10} m` : '¡Cuestas hechas!';
    $('cuestas-luego').textContent = !tramo ? 'Rueda suelto lo que quieras y dale a Parar.' : siguiente ? `Luego: ${nombre(siguiente).toLowerCase()}` : 'Luego: se acabó';
    const pista = estado !== 'en marcha' ? 'En pausa: el rodillo está sin cuesta.'
      : dureza.estado === 'esperando' ? 'Dale a los pedales. La cuesta entra poco a poco.'
        : `El rodillo va por el ${conComa(dureza.actual)} %`;
    if ($('cuestas-pista').textContent !== pista) $('cuestas-pista').textContent = pista;
  }
}
