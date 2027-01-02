// Rodar por una carretera: elegirla, saber por dónde se va, que el rodillo note sus cuestas y enseñarlo en los datos.
import { Seguir } from '../cuestas/seguir.js';
import { LIMITE } from '../cuestas/dureza.js';
import { cargarCarretera } from '../mundo/carretera.js';
import { Recorrido } from '../mundo/recorrido.js';
import { pasaPorGijon } from '../mundo/encaje-gijon.js';
import { pasaPorMadera } from '../mundo/encaje-madera.js';
import { enElMapa } from '../mundo/posicion.js';
import { puertoEn } from '../mundo/puertos.js';
import { Red, SALIDAS } from '../mundo/red.js';
import { RUTAS } from '../mundo/rutas.js';
import { rampas, trazoDe } from './altimetria.js';
import { hacia, silueta } from './camino.js';
import { Cruce } from './cruce.js';
import { Fantasma } from './fantasma.js';
import { CartelFantasma } from './cartel-fantasma.js';
import { Libre } from './libre.js';

const $ = (id) => document.getElementById(id);
const conComa = (n, d = 1) => (Math.round(n * 10 ** d) / 10 ** d + 0).toLocaleString('es-ES', { minimumFractionDigits: d, maximumFractionDigits: d });
const LIBRE = 'Rodar libre';
// Para dar la vuelta se frena: a cuánto se gira, en m/s, y los que se quitan por segundo hasta llegar a eso
const [GIRANDO, FRENA] = [3, 3];
const escribir = (id, texto) => { if ($(id).textContent !== texto) $(id).textContent = texto; };

export class Ruta {
  /** La elegida: { nombre, via, recorrido } o, rodando libre, { nombre, libre }. Si no hay, null. */
  elegida = null;
  /** En qué metro del recorrido se empieza. */
  inicio = 0;
  #seguir = null; // solo mientras se rueda y manda la cuesta
  #rodando = false;
  #parado = null; // metro del recorrido en el que se le dio a Parar
  #medida = null; // el kilómetro que se está midiendo, para el informe
  #ultimo = 0;
  #perfil = null; // de qué es el perfil que está dibujado
  /** Uno mismo otro día, en los puertos. */
  fantasma;
  #cartel = new CartelFantasma();
  #cruce;
  /** La red de carreteras, para saber adónde lleva cada salida. Null si no se ha podido traer. */
  red = null;
  #salida = 0; // cuál de las SALIDAS, rodando libre
  /** Si está pasando algo en la carretera que no se pueda dejar a medias. Lo pone en-ruta.js, que es quien lo sabe. */
  ocupada = () => false;
  #registrar;
  #alCambiar;

  constructor({ registrar, alCambiar }) {
    this.#registrar = registrar;
    this.#alCambiar = alCambiar;
    this.fantasma = new Fantasma({ registrar });
    $('cambiar-ruta').addEventListener('click', () => this.abrirLista());
    $('cerrar-rutas').addEventListener('click', () => $('lista-rutas').close());
    $('ruta-desde').addEventListener('change', () => {
      const valor = Number($('ruta-desde').value);
      if (this.elegida.libre) { this.#salirLibre(valor); return; }
      this.inicio = valor;
      this.#parado = null;
      alCambiar();
    });
    this.#cruce = new Cruce({
      marcar: (cual) => { this.elegida.libre.marcar(cual); alCambiar(); },
      mover: (pasos) => { this.elegida.libre.mover(pasos); alCambiar(); },
    });
  }

  // ---------- Antes ----------

  abrirLista() {
    escribir('rutas-aviso', '');
    const boton = (titulo, explica, alPulsar) => {
      const b = document.createElement('button');
      b.type = 'button';
      const nombre = document.createElement('strong');
      nombre.textContent = titulo;
      const datos = document.createElement('small');
      datos.textContent = explica;
      b.append(nombre, datos);
      b.addEventListener('click', alPulsar);
      const fila = document.createElement('li');
      fila.append(b);
      return fila;
    };
    $('rutas-posibles').replaceChildren(
      boton(LIBRE, 'Sales de donde quieras y en cada rotonda eliges por dónde seguir. Todas las carreteras están unidas.', () => this.#elegirLibre()),
      ...RUTAS.map((ruta) => boton(ruta.nombre, `${ruta.hasta}. ${ruta.km} km, ${ruta.como ?? 'ida y vuelta'}. ${ruta.alto}`, () => this.#elegir(ruta))),
    );
    if (!$('lista-rutas').open) $('lista-rutas').showModal();
  }

  #elegir({ nombre, archivo, realista = false }) {
    return this.#traer(nombre, archivo, async () => {
      const [via, red] = await Promise.all([cargarCarretera(archivo), this.#traerRed().catch((error) => {
        // Sin ella se rueda igual: solo faltan los nombres de las salidas en el minimapa
        this.#registrar(`Minimapa: ${error.message}`);
        return null;
      })]);
      this.red = red;
      this.elegida = { nombre, archivo, via, recorrido: new Recorrido(via) };
      this.inicio = 0;
      this.#parado = null;
      this.#ponerGraficos(realista, pasaPorGijon(via), pasaPorMadera(via));
      this.#dibujar();
    });
  }

  /** La lista de gráficos, solo donde hay algo que elegir. */
  #ponerGraficos(entera, gijon, madera = false) {
    $('ruta-graficos').hidden = $('ruta-tiempo').hidden = !entera && !gijon;
    $('graficos-donde').hidden = entera || !gijon;
    escribir('graficos-donde', madera ? 'realista de Gijón a lo alto de La Madera' : 'realista solo en Gijón');
  }

  #elegirLibre() {
    return this.#traer(LIBRE, LIBRE, async () => {
      this.red = await this.#traerRed();
      await this.#ponerLibre(SALIDAS[0]);
      $('ruta-desde').replaceChildren(...SALIDAS.map(([sitio], i) => new Option(sitio, i)));
      $('ruta-desde').value = '0';
    });
  }

  async #traerRed() {
    // «no-cache»: que no se quede con la red de antes de añadir una carretera
    const respuesta = await fetch('carreteras/red/red.json', { cache: 'no-cache' });
    if (!respuesta.ok) throw new Error(`No se pudo descargar la red (${respuesta.status})`);
    return new Red(await respuesta.json());
  }

  async #ponerLibre(salida) {
    const libre = new Libre(this.red, { cargar: cargarCarretera, registrar: this.#registrar });
    await libre.preparar(this.red.salida(salida));
    if (this.#rodando) return; // se ha empezado mientras se traía: ya no se cambia
    this.elegida = { nombre: LIBRE, libre, get recorrido() { return libre.camino; } };
    this.inicio = 0;
    this.#parado = null;
    this.#ponerGraficos(false, true, true);
    escribir('ruta-nombre', LIBRE);
  }

  /** Cambia de punto de salida. */
  async #salirLibre(cual) {
    const antes = this.#salida;
    $('ruta-desde').disabled = true;
    escribir('ruta-pega', `Trayendo ${SALIDAS[cual][0]}…`);
    try {
      await this.#ponerLibre(SALIDAS[cual]);
      this.#salida = cual;
      escribir('ruta-pega', '');
    } catch (error) {
      this.#registrar(`Rodar libre: ${error.message}`);
      escribir('ruta-pega', `No he podido traer ${SALIDAS[cual][0]}. Mira si hay internet y prueba otra vez.`);
      $('ruta-desde').value = antes;
    }
    $('ruta-desde').disabled = false;
    this.#alCambiar();
  }

  /** Trae lo elegido en la lista y la cierra. Si no se puede, lo dice y deja elegir otra vez. */
  async #traer(nombre, apunte, hacer) {
    const botones = $('rutas-posibles').querySelectorAll('button');
    for (const b of botones) b.disabled = true;
    escribir('rutas-aviso', `Trayendo ${nombre}…`);
    try {
      await hacer();
      this.#salida = 0;
      escribir('ruta-pega', '');
      $('lista-rutas').close();
    } catch (error) {
      this.#registrar(`Ruta ${apunte}: ${error.message}`);
      escribir('rutas-aviso', `No he podido traer ${nombre}. Mira si hay internet y prueba otra vez.`);
      for (const b of botones) b.disabled = false;
    }
    this.#alCambiar();
  }

  // ---------- Por dónde se va ----------

  /** Metro del recorrido en el que se está. Al acabar la vuelta se empieza otra. Sin rodar, donde se paró o la salida. */
  sitio(metros) {
    if (!this.#rodando) return this.#parado ?? this.inicio;
    const { libre, recorrido } = this.elegida;
    return libre ? Math.min(metros, recorrido.largo) : (this.inicio + metros) % recorrido.largo;
  }

  /** La carretera de la que son los metros «s» de ese metro del recorrido. */
  #via(m) {
    const { libre, recorrido } = this.elegida;
    return libre ? recorrido.pieza(m).via : recorrido.via;
  }

  punto(metros) { return this.elegida.recorrido.punto(this.sitio(metros)); }

  /** La pendiente en ese metro, en %. Sin ruta en marcha, llano. */
  pendienteEn(metros) { return this.elegida && this.#rodando ? this.punto(metros).pendiente : 0; }

  /** Lo que se apunta en la salida. Sin ruta en marcha, nada. */
  apunte(metros) {
    if (!this.#rodando) return {};
    const p = this.punto(metros);
    return { ruta: this.elegida.nombre, altura: p.y, ...enElMapa(this.#via(this.sitio(metros)).ficha, p), subidas: this.fantasma.subidas };
  }

  // ---------- Dar la vuelta ----------

  get rodando() { return this.#rodando; }

  /** Metro en el que se empezaría a girar, dejando sitio para frenar. */
  #dondeGira(metros, velocidad) { return this.sitio(metros) + Math.max(0, velocidad ** 2 - GIRANDO ** 2) / (2 * FRENA) + velocidad * 0.3 + 1; }

  /** Por qué no se puede dar la vuelta ahora, o null si se puede. */
  pegaParaVolver(metros, velocidad) {
    const { libre } = this.elegida;
    if (!libre) return 'Solo se da la vuelta rodando libre.';
    if (this.ocupada()) return 'Ahora no. Prueba en un momento.';
    return libre.camino.media(this.sitio(metros)) ? 'Ya estás dando la vuelta.' : libre.pegaParaVolver(this.#dondeGira(metros, velocidad));
  }

  /** Da la vuelta un poco más adelante. Devuelve hacia dónde se va, o null si ahí no se puede. */
  darLaVuelta(metros, velocidad) {
    if (this.pegaParaVolver(metros, velocidad)) return null;
    const { libre } = this.elegida;
    const m = this.#dondeGira(metros, velocidad);
    this.fantasma.darLaVuelta(m, this.#via(m), libre.camino.punto(m));
    libre.darLaVuelta(m);
    this.#alCambiar();
    return libre.camino.destino;
  }

  /** A cuánto se puede ir en ese metro, en m/s: al ir a dar la vuelta se frena. */
  topeEn(metros) {
    const m = this.#rodando && this.elegida.libre ? this.sitio(metros) : 0;
    const media = m && this.elegida.libre.camino.media(m);
    return media ? Math.sqrt(GIRANDO ** 2 + 2 * FRENA * Math.max(0, media.inicio - m)) : Infinity;
  }

  // ---------- Durante ----------

  /** Si se está mandando la cuesta al rodillo. */
  get mandando() { return this.#seguir !== null; }

  /**
   * @param conEntreno en el rodillo manda el entreno, y la cuesta solo cambia la velocidad
   * @param quien de quién es el fantasma: { persona, simulada, cual }
   */
  empezar(ahora, { conEntreno, quien }) {
    this.elegida.libre?.volver();
    this.#rodando = true;
    this.fantasma.empezar(quien);
    this.#seguir = conEntreno ? null : new Seguir();
    this.#medida = null;
    this.#ultimo = ahora;
    const desde = this.elegida.libre ? SALIDAS[this.#salida][0] : `el km ${conComa(this.inicio / 1000)}`;
    this.#registrar(`Ruta «${this.elegida.nombre}», desde ${desde}${conEntreno ? ', con entreno' : ''}`);
  }

  /** Se ha acabado el entreno y se sigue rodando: desde aquí manda la cuesta, y entra poco a poco, igual que al salir sin entreno. */
  mandar() {
    this.#seguir = new Seguir();
    this.#registrar('Entreno acabado: ahora manda la cuesta');
  }

  /** datos: los mismos que las cuestas de prueba, y el tiempo del cronómetro */
  actualizar(ahora, datos) {
    if (!this.#rodando) return;
    this.elegida.libre?.avanzar(datos.metros);
    const punto = this.punto(datos.metros);
    const { pendiente } = punto;
    this.fantasma.actualizar(ahora, this.#via(this.sitio(datos.metros)), punto, datos);
    this.#seguir?.paso(ahora, { ...datos, pendiente });
    this.#medir(ahora, pendiente, datos);
  }

  /** @param metros los rodados al parar */
  acabar(metros) {
    if (!this.#rodando) return;
    this.#parado = this.sitio(metros);
    this.#cerrarMedida();
    this.#seguir = null;
    this.fantasma.acabar();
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
    escribir('ruta-nombre', nombre);
    const { sitios } = via.ficha;
    $('ruta-desde').replaceChildren(...sitios.map(([sitio, s]) => {
      const m = Math.round(recorrido.alPasar(s));
      return new Option(m ? `${sitio}, km ${conComa(m / 1000)}` : sitio, m);
    }));
    $('ruta-desde').value = '0';
  }

  /** De qué va el dibujo del perfil: el puerto que se está subiendo o, si no, la etapa. */
  #tramo(m) {
    const { recorrido } = this.elegida;
    if (this.#rodando) {
      const p = recorrido.punto(m);
      const via = this.#via(m);
      const puerto = puertoEn(via, p.s, p.vuelve);
      if (puerto) {
        const { nombre, pie, cima, largo } = puerto;
        const falta = Math.abs(cima - p.s);
        const sube = Math.max(0, via.punto(cima).y - p.y);
        return {
          clave: puerto, rampas: rampas(via, puerto), hecho: Math.abs(p.s - pie) / largo, hacia: nombre,
          datos: `km ${conComa((largo - falta) / 1000)} de ${conComa(largo / 1000)}`, queda: `quedan ${conComa(falta / 1000)} km, +${conComa(sube, 0)} m`,
        };
      }
    }
    return this.#etapa(m);
  }

  /** La ruta entera o, rodando libre, el tramo hasta la próxima rotonda. */
  #etapa(m) {
    const { libre, recorrido } = this.elegida;
    if (!libre) return { clave: recorrido, inicio: 0, largo: recorrido.largo, hecho: m / recorrido.largo, hacia: hacia(recorrido, m), datos: `km ${conComa(m / 1000)} de ${conComa(recorrido.largo / 1000)}` };
    const clave = libre.camino.tramo(m);
    const { inicio, largo, opcion } = clave;
    return { clave, inicio, largo, hecho: Math.max(0, (m - inicio) / largo), hacia: `hacia ${opcion.destino}`, datos: `quedan ${conComa((inicio + largo - Math.max(m, inicio)) / 1000)} km` };
  }

  #dibujarPerfil({ clave, inicio, largo, rampas: cuestas = [] }) {
    if (this.#perfil === clave) return;
    this.#perfil = clave;
    const { recorrido } = this.elegida;
    const { monte, colores } = cuestas.length ? { colores: cuestas.map((rampa) => ({ d: trazoDe(rampa), fondo: rampa.fondo })) } : silueta({ largo, punto: (m) => recorrido.punto(inicio + m) });
    // En su ficha y, a pantalla completa, dentro del mapa
    for (const [caja, donde] of [['ruta', 'ruta'], ['minimapa', 'mapa']]) {
      $(caja).classList.toggle('subida', cuestas.length > 0);
      $(`${donde}-rampas`).replaceChildren(...colores.map(({ d, fondo }) => {
        const trazo = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        trazo.setAttribute('d', d);
        trazo.setAttribute('fill', fondo);
        return trazo;
      }));
      $(`${donde}-porcentajes`).replaceChildren(...cuestas.map(({ pendiente, letra }) => {
        const numero = document.createElement('span');
        numero.textContent = conComa(pendiente, 0);
        numero.style.color = letra;
        return numero;
      }));
      if (monte) $(`${donde}-monte`).setAttribute('d', monte);
    }
  }

  /** datos: { estado, libre, metros, velocidad } */
  pintar({ estado, libre, metros, velocidad }) {
    const { elegida } = this;
    $('ruta').hidden = !elegida;
    const rodando = this.#rodando;
    const { oferta, decidido } = (rodando && elegida?.libre) || {};
    this.#cruce.pintar(oferta?.aLaVista && oferta.pregunta ? oferta : null, decidido);
    this.#cartel.pintar(rodando ? this.fantasma : null, metros, { antes: libre });
    if (!elegida) return;
    $('cambiar-ruta').hidden = !libre;
    $('ruta-antes').hidden = !libre;
    $('ruta-ahora').hidden = !rodando;
    const { recorrido } = elegida;
    const m = this.sitio(metros);
    const p = recorrido.punto(m);
    const tramo = this.#tramo(m);
    this.#dibujarPerfil(tramo);
    for (const donde of ['ruta', 'mapa']) $(`${donde}-hecho`).style.width = `${tramo.hecho * 100}%`;
    escribir('ruta-datos', tramo.datos);
    escribir('ruta-queda', tramo.queda ?? '');
    escribir('mapa-hacia', tramo.hacia.replace(/^Alto del /, 'El ').replace(/^Alto de (la )?/, (_, la) => (la ? 'La ' : '')));
    escribir('mapa-queda', tramo.queda?.replace('quedan ', '').replace(', ', ' · ') ?? '');
    // Rodando libre no hay final, y a la rotonda ya lo dice el letrero del mapa. La altura, solo en los puertos
    escribir('mapa-datos', [!elegida.libre && tramo.datos, tramo.queda && `altura ${conComa(p.y, 0)} m`].filter(Boolean).join(' · '));
    escribir('ruta-hacia', tramo.hacia);
    for (const id of ['ruta-pendiente', 'ruta-cuesta', 'pildora-cuesta']) escribir(id, conComa(p.pendiente));
    escribir('ruta-velocidad', conComa(rodando ? velocidad * 3.6 : 0, 0));
    const dureza = this.#seguir?.dureza;
    const pista = !rodando ? ''
      : estado !== 'en marcha' ? 'En pausa: el rodillo está suelto.'
        : !dureza ? ''
          : dureza.estado === 'esperando' ? 'Dale a los pedales. La cuesta entra poco a poco.'
            : dureza.topada ? `El rodillo no sube más: se queda en el ${LIMITE.max} %.` : '';
    escribir('ruta-pista', pista);
    escribir('lado-pista', pista);
  }
}
