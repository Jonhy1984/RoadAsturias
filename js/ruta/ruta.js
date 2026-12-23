// Rodar por una carretera: elegirla, saber por dónde se va, que el rodillo note sus cuestas y enseñarlo en los datos.
import { Seguir } from '../cuestas/seguir.js';
import { LIMITE } from '../cuestas/dureza.js';
import { cargarCarretera } from '../mundo/carretera.js';
import { Recorrido } from '../mundo/recorrido.js';
import { RUTAS } from '../mundo/rutas.js';
import { hacia, silueta } from './camino.js';

const $ = (id) => document.getElementById(id);
const conComa = (n, d = 1) => (Math.round(n * 10 ** d) / 10 ** d + 0).toLocaleString('es-ES', { minimumFractionDigits: d, maximumFractionDigits: d });
const escribir = (id, texto) => { if ($(id).textContent !== texto) $(id).textContent = texto; };

export class Ruta {
  /** La elegida: { nombre, via, recorrido }, o null. */
  elegida = null;
  /** En qué metro del recorrido se empieza. */
  inicio = 0;
  #seguir = null; // solo mientras se rueda y manda la cuesta
  #rodando = false;
  #parado = null; // metro del recorrido en el que se le dio a Parar
  #medida = null; // el kilómetro que se está midiendo, para el informe
  #ultimo = 0;
  #registrar;
  #alCambiar;

  constructor({ registrar, alCambiar }) {
    this.#registrar = registrar;
    this.#alCambiar = alCambiar;
    $('elegir-ruta').addEventListener('click', () => this.#abrirLista());
    $('cambiar-ruta').addEventListener('click', () => this.#abrirLista());
    $('quitar-ruta').addEventListener('click', () => { this.elegida = null; alCambiar(); });
    $('cerrar-rutas').addEventListener('click', () => $('lista-rutas').close());
    $('ruta-desde').addEventListener('change', () => { this.inicio = Number($('ruta-desde').value); this.#parado = null; alCambiar(); });
  }

  // ---------- Antes ----------

  #abrirLista() {
    escribir('rutas-aviso', '');
    $('rutas-posibles').replaceChildren(...RUTAS.map((ruta) => {
      const boton = document.createElement('button');
      boton.type = 'button';
      const nombre = document.createElement('strong');
      nombre.textContent = ruta.nombre;
      const datos = document.createElement('small');
      datos.textContent = `${ruta.hasta}. ${ruta.km} km, ${ruta.como ?? 'ida y vuelta'}. ${ruta.alto}`;
      boton.append(nombre, datos);
      boton.addEventListener('click', () => this.#elegir(ruta));
      const fila = document.createElement('li');
      fila.append(boton);
      return fila;
    }));
    if (!$('lista-rutas').open) $('lista-rutas').showModal();
  }

  async #elegir({ nombre, archivo }) {
    const botones = $('rutas-posibles').querySelectorAll('button');
    for (const b of botones) b.disabled = true;
    escribir('rutas-aviso', `Trayendo ${nombre}…`);
    try {
      const via = await cargarCarretera(archivo);
      const recorrido = new Recorrido(via);
      this.elegida = { nombre, archivo, via, recorrido };
      this.inicio = 0;
      this.#parado = null;
      this.#dibujar();
      $('lista-rutas').close();
    } catch (error) {
      this.#registrar(`Ruta ${archivo}: ${error.message}`);
      escribir('rutas-aviso', `No he podido traer ${nombre}. Mira si hay internet y prueba otra vez.`);
      for (const b of botones) b.disabled = false;
    }
    this.#alCambiar();
  }

  // ---------- Por dónde se va ----------

  /** Metro del recorrido en el que se está. Al acabar la vuelta se empieza otra. Sin rodar, donde se paró o la salida. */
  sitio(metros) { return this.#rodando ? (this.inicio + metros) % this.elegida.recorrido.largo : this.#parado ?? this.inicio; }

  punto(metros) { return this.elegida.recorrido.punto(this.sitio(metros)); }

  /** La pendiente en ese metro, en %. Sin ruta en marcha, llano. */
  pendienteEn(metros) { return this.elegida && this.#rodando ? this.punto(metros).pendiente : 0; }

  /** Lo que se apunta en la salida. Sin ruta en marcha, nada. */
  apunte(metros) { return this.#rodando ? { ruta: this.elegida.nombre, altura: this.punto(metros).y } : {}; }

  // ---------- Durante ----------

  /** Si se está mandando la cuesta al rodillo. */
  get mandando() { return this.#seguir !== null; }

  /** @param conEntreno en el rodillo manda el entreno, y la cuesta solo cambia la velocidad */
  empezar(ahora, { conEntreno }) {
    this.#rodando = true;
    this.#seguir = conEntreno ? null : new Seguir();
    this.#medida = null;
    this.#ultimo = ahora;
    this.#registrar(`Ruta «${this.elegida.nombre}», desde el km ${conComa(this.inicio / 1000)}${conEntreno ? ', con entreno' : ''}`);
  }

  /** datos: los mismos que las cuestas de prueba */
  actualizar(ahora, datos) {
    if (!this.#rodando) return;
    const { pendiente } = this.punto(datos.metros);
    this.#seguir?.paso(ahora, { ...datos, pendiente });
    this.#medir(ahora, pendiente, datos);
  }

  /** @param metros los rodados al parar */
  acabar(metros) {
    if (!this.#rodando) return;
    this.#parado = this.sitio(metros);
    this.#cerrarMedida();
    this.#seguir = null;
    this.#rodando = false;
  }

  /** Para el informe: qué ha salido en cada kilómetro. */
  #medir(ahora, pendiente, { enMarcha, metros, velocidad, vatios, cadencia, velocidadRodillo }) {
    const segundos = Math.min(ahora - this.#ultimo, 5000) / 1000;
    this.#ultimo = ahora;
    const km = Math.floor(this.sitio(metros) / 1000);
    if (this.#medida && this.#medida.km !== km) this.#cerrarMedida();
    if (!enMarcha) return;
    this.#medida ??= { km, sumas: {} };
    for (const [clave, valor] of Object.entries({ pendiente, puesta: this.#seguir?.dureza.actual, vatios, cadencia, velocidad: velocidad * 3.6, velocidadRodillo })) {
      if (valor === undefined) continue;
      const s = (this.#medida.sumas[clave] ??= { total: 0, segundos: 0 });
      s.total += valor * segundos;
      s.segundos += segundos;
    }
  }

  #cerrarMedida() {
    if (!this.#medida) return;
    const { km, sumas } = this.#medida;
    this.#medida = null;
    const media = (clave, unidad) => (sumas[clave]?.segundos ? `${conComa(sumas[clave].total / sumas[clave].segundos)} ${unidad}` : `sin ${unidad}`);
    const puesta = sumas.puesta ? ` (en el rodillo, ${media('puesta', '%')})` : '';
    this.#registrar(`Km ${km + 1}: cuesta del ${media('pendiente', '%')}${puesta}, ${media('vatios', 'W')}, ${media('cadencia', 'rpm')}, ${media('velocidad', 'km/h')} en el programa y ${media('velocidadRodillo', 'km/h')} en el rodillo`);
  }

  // ---------- Pantalla ----------

  #dibujar() {
    const { nombre, via, recorrido } = this.elegida;
    $('ruta-monte').setAttribute('d', silueta(recorrido));
    escribir('ruta-nombre', nombre);
    const { sitios } = via.ficha;
    $('ruta-desde').replaceChildren(...sitios.map(([sitio, s]) => {
      const m = Math.round(recorrido.alPasar(s));
      return new Option(m ? `${sitio}, km ${conComa(m / 1000)}` : sitio, m);
    }));
    $('ruta-desde').value = '0';
  }

  /** datos: { estado, libre, metros, velocidad } */
  pintar({ estado, libre, metros, velocidad }) {
    const { elegida } = this;
    $('elegir-ruta').hidden = !libre;
    $('ruta').hidden = !elegida;
    if (!elegida) return;
    const rodando = this.#rodando;
    $('cambiar-ruta').hidden = !libre;
    $('quitar-ruta').hidden = !libre;
    $('ruta-antes').hidden = !libre;
    $('ruta-ahora').hidden = !rodando;
    const { recorrido } = elegida;
    const m = this.sitio(metros);
    const p = recorrido.punto(m);
    $('ruta-hecho').style.width = `${(m / recorrido.largo) * 100}%`;
    escribir('ruta-datos', `km ${conComa(m / 1000)} de ${conComa(recorrido.largo / 1000)}`);
    escribir('ruta-altura', conComa(p.y, 0));
    escribir('ruta-hacia', hacia(recorrido, m));
    for (const id of ['ruta-pendiente', 'ruta-cuesta']) escribir(id, conComa(p.pendiente));
    escribir('ruta-velocidad', conComa(rodando ? velocidad * 3.6 : 0, 0));
    const dureza = this.#seguir?.dureza;
    const pista = !rodando ? ''
      : estado !== 'en marcha' ? 'En pausa: el rodillo está suelto.'
        : !dureza ? 'En el rodillo manda el entreno. La cuesta solo cambia la velocidad.'
          : dureza.estado === 'esperando' ? 'Dale a los pedales. La cuesta entra poco a poco.'
            : p.pendiente > LIMITE.max ? `El rodillo no sube más: se queda en el ${LIMITE.max} %.` : '';
    escribir('ruta-pista', pista);
  }
}
