// Hacer un entreno: elegirlo, mandar en el rodillo mientras dura y enseñar por dónde va.
import { cuentaDe } from '../intervals/cuenta.js';
import { leerFtp, perfilActual } from '../perfiles/almacen.js';
import { deSerie, propios } from './almacen.js';
import { Erg, INTENSIDAD, SUELTO, topeVatios, tramosEnVatios } from './erg.js';
import { CuentaAtras, queViene } from './cuenta-atras.js';
import { barras, claseZona, miniatura } from './grafico.js';
import { CARPETAS, TIPOS, duracion, formatoDuracion, porZonas, zona } from './modelo.js';
import { agrupar, donde, porDelante } from './pasos.js';
import { Seguir } from '../cuestas/seguir.js';
import { formatoTiempo } from '../sesion.js';

const $ = (id) => document.getElementById(id);
const ENTRE_ORDENES = 500;
const TIRON = 20; // si hay que bajar más que esto, no se espera
const LIBRE = 'libre';
const CABEN = { sinCruce: 14, conCruce: 4 }; // renglones de la lista; con el cuadro de elegir delante hay menos sitio
const ENTRADA = 6; // segundos en que un tramo libre coge la dureza de la marcha que se lleve

const nombreTramo = (t) => (t.series > 1 ? `Serie ${t.serie} de ${t.series}` : t.tipo === 'series' ? 'Serie' : t.libre ? 'Tramo libre' : TIPOS[t.tipo] ?? 'Descanso');

export class Marcha {
  entreno = null; // el elegido
  erg = null; // solo mientras se hace
  dibujo = null; // el entreno que se está haciendo, para dibujarlo fuera de aquí: ver #trozos
  #registrar;
  #alCambiar;
  #serie = null;
  #ftp;
  #orden = { vatios: null, hora: -Infinity }; // vatios es LIBRE cuando se le ha pedido que haga de llano
  #tramo = null; // el que se está midiendo: { t, suma, segundos }
  #ultimo = 0;
  #llano = null; // en un tramo libre con cambio virtual, quien hace que las marchas pesen
  #cuenta;
  #grupos = [];
  #pintados = ''; // qué hay en la lista de pasos, para no rehacerla sin motivo
  #apunte; // el aviso pendiente de apuntar la intensidad

  constructor({ registrar, alCambiar }) {
    this.#registrar = registrar;
    this.#alCambiar = alCambiar;
    this.#cuenta = new CuentaAtras(alCambiar);
    $('elegir').addEventListener('click', () => this.#abrirLista());
    $('cambiar-entreno').addEventListener('click', () => this.#abrirLista());
    $('quitar-entreno').addEventListener('click', () => this.elegir(null));
    $('entreno-pista').addEventListener('click', () => $('elegir').click()); // el calendario también escucha ese
    $('lista-sin').addEventListener('click', () => { $('lista-entrenos').close(); this.elegir(null); });
    $('cerrar-lista').addEventListener('click', () => $('lista-entrenos').close());
    $('menos').addEventListener('click', () => this.#intensidad(-1));
    $('mas').addEventListener('click', () => this.#intensidad(1));
    $('saltar').addEventListener('click', () => {
      this.#registrar(`Salto: ${nombreTramo(this.erg.tramo)}`);
      this.erg.saltar();
      this.#alCambiar();
    });
    $('esperar').addEventListener('click', () => {
      this.erg.enEspera = !this.erg.enEspera;
      this.#registrar(`${nombreTramo(this.erg.tramo)}: ${this.erg.enEspera ? 'en espera' : 'sigue'}`);
      this.#alCambiar();
    });
    // El entreno y el FTP se cambian en otra pestaña
    addEventListener('storage', () => { if (!this.erg) this.refrescar(); });
  }

  // ---------- Antes ----------

  async #abrirLista() {
    const lista = $('entrenos-posibles');
    let aviso = '';
    let mios = [];
    try { mios = propios(); } catch (error) { aviso = error.message; }
    try { this.#serie ??= await deSerie(); } catch { aviso = 'No he podido cargar los entrenos de serie.'; }
    const orden = Object.keys(CARPETAS);
    const deCarpeta = (a, b) => orden.indexOf(a.carpeta) - orden.indexOf(b.carpeta) || a.nombre.localeCompare(b.nombre, 'es', { numeric: true });
    lista.replaceChildren(...[...mios.sort(deCarpeta), ...[...(this.#serie ?? [])].sort(deCarpeta)].map((entreno) => {
      const boton = document.createElement('button');
      boton.type = 'button';
      const nombre = document.createElement('strong');
      nombre.textContent = entreno.nombre;
      const datos = document.createElement('small');
      datos.textContent = `${CARPETAS[entreno.carpeta]} · ${formatoDuracion(duracion(entreno))} · ${entreno.id ? 'vuestro' : 'de serie'}`;
      boton.append(nombre, datos, miniatura(entreno, leerFtp()));
      boton.addEventListener('click', () => {
        $('lista-entrenos').close();
        this.elegir(entreno);
      });
      const fila = document.createElement('li');
      fila.append(boton);
      return fila;
    }));
    $('lista-aviso').textContent = aviso;
    $('lista-sin').hidden = !this.entreno;
    if (!$('lista-entrenos').open) $('lista-entrenos').showModal();
  }

  elegir(entreno) {
    this.entreno = entreno;
    this.refrescar();
  }

  /** Vuelve a mirar el entreno y el FTP: han cambiado, o rueda otra persona. */
  refrescar() {
    if (this.entreno?.id) {
      try { this.entreno = propios().find((e) => e.id === this.entreno.id) ?? null; } catch { /* se queda el que había */ }
    }
    // Los de Intervals son de una persona: si ya no rueda ella, fuera
    if (this.entreno?.evento && cuentaDe(perfilActual()?.nombre)?.atleta !== this.entreno.evento.atleta) this.entreno = null;
    this.#ftp = leerFtp();
    this.#dibujar();
    this.#alCambiar();
  }

  /** Por qué no se puede empezar el entreno elegido, o null si se puede. */
  impedimento({ rodillo }) {
    if (!this.entreno) return null;
    if (!tramosEnVatios(this.entreno, this.#ftp)) return 'Este entreno va en % y me falta tu FTP. Ponlo en Mis datos, desde el menú.';
    return rodillo ? null : 'Para hacer un entreno tiene que estar conectado el rodillo.';
  }

  /** Empieza el entreno elegido. El mando del rodillo ya tiene que estar cogido. */
  empezar(ahora) {
    const tope = topeVatios(this.#ftp);
    this.erg = new Erg(tramosEnVatios(this.entreno, this.#ftp), tope);
    this.#orden = { vatios: null, hora: -Infinity };
    this.#ultimo = ahora;
    this.#tramo = null;
    this.#grupos = agrupar(this.erg.fila);
    this.dibujo = this.#trozos();
    this.#pintados = '';
    this.#registrar(`Entreno «${this.entreno.nombre}», tope ${tope} W`);
  }

  // ---------- Durante ----------

  /** datos: { rodillo (el aparato), enMarcha, conPedales, vatios, cadencia, vatiosRodillo }. Con cambio virtual, también { caja, peso, velocidadRodillo } */
  actualizar(ahora, { rodillo, conPedales, vatiosRodillo, ...datos }) {
    if (!this.erg) return;
    const vatios = this.erg.paso(ahora, { ...datos, rodillo: vatiosRodillo, corregir: conPedales });
    this.#medir(ahora, datos);
    if (!rodillo.mandando) { this.#orden.vatios = null; return; }
    if (this.erg.libre && datos.caja) {
      this.#llano ??= new Seguir({ plazo: ENTRADA });
      this.#llano.paso(ahora, { ...datos, rodillo, pendiente: 0 });
      this.#orden = { vatios: LIBRE, hora: ahora };
      return;
    }
    this.#llano = null;
    if (this.erg.libre) {
      if (this.#orden.vatios !== LIBRE) rodillo.pedirPendiente(0);
      this.#orden = { vatios: LIBRE, hora: ahora };
      return;
    }
    // Lo primero que se pide, y al volver de un tramo libre, va sin esperar
    const cambio = Number.isFinite(this.#orden.vatios) ? vatios - this.#orden.vatios : -Infinity;
    const espera = ahora - this.#orden.hora;
    if (!cambio || (espera < ENTRE_ORDENES && cambio > -TIRON) || (Math.abs(cambio) < 2 && espera < 5000)) return;
    this.#orden = { vatios, hora: ahora };
    rodillo.pedirVatios(vatios);
  }

  /** Lo que pide ahora el entreno: { vatios, queda: segundos del tramo, luego: vatios del siguiente }. Sin vatios si el tramo es libre o aún no se pedalea. */
  get plan() {
    const { erg } = this;
    if (!erg || erg.estado === 'terminado') return null;
    const { siguiente } = erg;
    return { vatios: erg.estado === 'esperando' || erg.libre ? null : erg.objetivo, queda: erg.queda / 1000, luego: siguiente && !siguiente.libre ? erg.ajustar(siguiente.desde) : null };
  }

  /** El tramo del entreno en el que se está, si hay entreno y no se ha acabado. */
  get bloque() { return this.erg && this.erg.estado !== 'terminado' ? this.erg.tramo : undefined; }

  /** Hecho entero, o saltado lo que quedaba. */
  get terminado() { return this.erg?.estado === 'terminado'; }

  /** Cierra el entreno y lo quita, como si no se hubiera elegido ninguno. */
  quitar() {
    this.acabar();
    this.entreno = null;
  }

  acabar() {
    this.#cerrarTramo();
    this.erg = null;
    this.dibujo = null;
    this.#dibujar();
  }

  #intensidad(pasos) {
    this.erg.cambiarIntensidad(pasos);
    // Se apunta al dejar de pulsar, para no llenar el informe
    clearTimeout(this.#apunte);
    const { intensidad } = this.erg;
    this.#apunte = setTimeout(() => this.#registrar(`Intensidad al ${intensidad} %`), 1500);
    this.#alCambiar();
  }

  /** Para el informe: si cada tramo ha salido a los vatios pedidos. */
  #medir(ahora, { enMarcha, vatios }) {
    const segundos = Math.min(ahora - this.#ultimo, 5000) / 1000;
    this.#ultimo = ahora;
    const { tramo, estado } = this.erg;
    if (estado === 'terminado') { this.#cerrarTramo(); return; }
    if (this.#tramo?.t !== tramo) {
      this.#cerrarTramo();
      this.#tramo = { t: tramo, hecho: 0, pedido: 0, segundos: 0 };
    }
    if (!enMarcha || estado === 'esperando' || vatios === undefined) return;
    this.#tramo.hecho += vatios * segundos;
    this.#tramo.pedido += this.erg.objetivo * segundos;
    this.#tramo.segundos += segundos;
  }

  #cerrarTramo() {
    const m = this.#tramo;
    this.#tramo = null;
    if (!m || m.segundos < 1) return;
    const media = (suma) => Math.round(suma / m.segundos);
    if (m.t.libre) {
      this.#registrar(`${nombreTramo(m.t)}, libre: hechos ${media(m.hecho)} W en ${Math.round(m.segundos)} s`);
      return;
    }
    this.#registrar(`${nombreTramo(m.t)}: pedidos ${media(m.pedido)} W, hechos ${media(m.hecho)} W en ${Math.round(m.segundos)} s, corrección ${((this.erg.factor - 1) * 100).toFixed(1)} %`);
  }

  // ---------- Pantalla ----------

  /** El gráfico se dibuja una vez; mientras se rueda solo se mueve la marca. */
  #dibujar() {
    const { entreno } = this;
    if (!entreno) return;
    const fila = tramosEnVatios(entreno, this.#ftp);
    const unidad = fila ? 'w' : 'ftp';
    const trozos = fila ?? tramosEnVatios({ ...entreno, unidad: 'w' });
    const techo = Math.max(...trozos.map((t) => Math.max(t.desde, t.hasta)), this.#ftp ?? 0) * 1.05;
    $('perfil').replaceChildren(barras(trozos, duracion(entreno), techo, 1, unidad, this.#ftp));
    $('entreno-nombre').textContent = entreno.nombre;
    const tope = topeVatios(this.#ftp);
    const recortados = (fila ?? []).filter((t) => !t.libre && Math.max(t.desde, t.hasta) > tope).length;
    $('entreno-datos').textContent = [
      formatoDuracion(duracion(entreno)),
      this.#ftp && entreno.unidad === 'ftp' && `calculado para un FTP de ${this.#ftp} W`,
      entreno.evento && `de Intervals${entreno.ftp ? `, con los vatios de un FTP de ${entreno.ftp} W${this.#ftp && this.#ftp !== entreno.ftp ? ` (en tu perfil hay ${this.#ftp})` : ''}` : ''}`,
      entreno.unidad === 'w' && !entreno.evento && 'en vatios fijos, los mismos para cualquiera',
      recortados && `lo que pase de ${tope} W se queda en ${tope}`,
    ].filter(Boolean).join(' · ');
    $('entreno-notas').textContent = entreno.notas ?? '';
  }

  /** Los pasos que caben en esos renglones, desde el de ahora: { grupos: [{ veces, pasos: [{ tiempo, vatios, color, ahora }] }], mas }. */
  #renglones(cual, paso, caben) {
    const { erg } = this;
    const { grupos, mas } = porDelante(this.#grupos, cual, caben);
    return {
      mas,
      grupos: grupos.map((g, i) => ({ veces: g.veces, pasos: g.pasos.map((t, k) => {
        const [desde, hasta] = [erg.ajustar(t.desde), erg.ajustar(t.hasta)];
        return {
          tiempo: formatoDuracion(t.segundos), vatios: t.libre ? 'libre' : desde === hasta ? `${desde} W` : `${desde} a ${hasta} W`,
          color: claseZona(t.libre ? undefined : zona(Math.max(desde, hasta), 'w', this.#ftp)), ahora: !i && k === paso,
        };
      }) })),
    };
  }

  /** El entreno para quien lo enseñe fuera de esta página (js/tele.js), o null. */
  paraLaTele(caben) {
    const { erg } = this;
    if (!erg) return null;
    const fin = erg.estado === 'terminado';
    const { cual, paso } = donde(this.#grupos, erg.indice);
    return { ...(fin ? { grupos: [], mas: 0 } : this.#renglones(cual, paso, caben)), hecho: erg.milisegundos / erg.total };
  }

  /** El entreno entero, en trozos de un color: [[inicio, fin, alto al empezar, alto al acabar, color]], todo de 0 a 1. */
  #trozos() {
    const { fila, total } = this.erg;
    const techo = Math.max(...fila.map((t) => Math.max(t.desde, t.hasta)), this.#ftp ?? 0) * 1.05;
    const parte = (n) => Math.round(n * 10000) / 10000;
    return fila.flatMap((t) => porZonas(t, 'w', this.#ftp)).map((t) => [parte(t.inicio * 1000 / total), parte((t.inicio + t.segundos) * 1000 / total), parte(t.desde / techo), parte(t.hasta / techo), claseZona(t.zona)]);
  }

  /** Rodando por una carretera con sitio: el paso de ahora, en el centro, y la lista de los que vienen. */
  #pintarPaso(fin) {
    const { erg } = this;
    const { tramo, indice, intensidad } = erg;
    const { cual, paso, vuelta } = donde(this.#grupos, indice);
    const { veces } = this.#grupos[cual];
    $('paso-objetivo').textContent = [$('objetivo').textContent, $('objetivo-unidad').textContent].filter(Boolean).join(' ');
    $('paso-objetivo').parentElement.className = $('objetivo').parentElement.className;
    $('paso-nombre').textContent = !fin && veces > 1 && !tramo.series ? `${nombreTramo(tramo)} ${vuelta} de ${veces}` : $('tramo-nombre').textContent;
    $('paso-queda').textContent = $('tramo-queda').textContent;
    $('paso-hecho').style.width = fin ? '100%' : `${(1 - erg.queda / 1000 / tramo.segundos) * 100}%`;

    const caben = $('cruce').hidden ? CABEN.sinCruce : CABEN.conCruce;
    const pintados = fin ? '' : [cual, paso, intensidad, caben].join(' ');
    if (pintados === this.#pintados) return;
    this.#pintados = pintados;
    const { grupos, mas } = fin ? { grupos: [], mas: 0 } : this.#renglones(cual, paso, caben);
    const nodo = (etiqueta, clase, ...dentro) => { const n = document.createElement(etiqueta); n.className = clase; n.append(...dentro); return n; };
    const renglones = grupos.map((g) => nodo('li', '', ...(g.veces > 1 ? [Object.assign(nodo('span', 'veces', `${g.veces} ×`), { style: `grid-row: 1 / span ${g.pasos.length}` })] : []), ...g.pasos.map(({ tiempo, vatios, color, ahora }) => (
      nodo('div', `${color}${ahora ? ' ahora' : ''}`, nodo('span', '', tiempo), nodo('b', '', vatios))))));
    if (mas) renglones.push(nodo('li', 'mas', `+${mas} más`));
    $('entreno-pasos').replaceChildren(...renglones);
  }

  pintar(sesion, { tomando }) {
    const { entreno, erg } = this;
    const parada = sesion.estado === 'parada' && !tomando;
    $('elegir').hidden = Boolean(entreno) || !parada;
    $('entreno').hidden = !entreno;
    $('cambiar-entreno').hidden = !parada;
    $('quitar-entreno').hidden = !parada;
    $('entreno-datos').hidden = Boolean(erg);
    $('entreno-explica').hidden = !entreno?.notas;
    $('ahora').hidden = !erg;
    $('entreno-tiempos').hidden = !erg || erg.estado === 'terminado';
    $('paso').hidden = !erg;
    $('hecho').style.width = erg ? `${(erg.milisegundos / erg.total) * 100}%` : '0';
    const corre = erg && !erg.enEspera && sesion.estado === 'en marcha' && !['esperando', 'terminado'].includes(erg.estado);
    this.#cuenta.seguir(corre ? { tramo: erg.tramo, queda: erg.queda, viene: queViene(erg.siguiente, (v) => erg.ajustar(v)) } : null);
    if (!erg) return;

    const { tramo, siguiente, estado } = erg;
    const fin = estado === 'terminado';
    const libre = !fin && Boolean(tramo.libre);
    $('objetivo').textContent = fin ? SUELTO : libre ? 'Libre' : erg.objetivo;
    $('objetivo-unidad').textContent = libre ? '' : 'W';
    $('objetivo').parentElement.className = `objetivo ${claseZona(libre ? undefined : zona(fin ? SUELTO : erg.objetivo, 'w', this.#ftp))}`;
    $('tramo-nombre').textContent = fin ? '¡Entreno hecho!' : nombreTramo(tramo);
    // Hacia arriba, para que llegue a 00:00 justo al cambiar
    $('tramo-queda').textContent = fin ? '' : formatoTiempo(Math.ceil(erg.queda / 1000) * 1000);
    $('entreno-queda').textContent = formatoTiempo(Math.ceil((erg.total - erg.milisegundos) / 1000) * 1000);
    const luego = siguiente && `${nombreTramo(siguiente)}, ${formatoDuracion(siguiente.segundos)} ${siguiente.libre ? 'sin vatios fijos' : `a ${erg.ajustar(siguiente.desde)}${siguiente.desde === siguiente.hasta ? '' : ` a ${erg.ajustar(siguiente.hasta)}`} W`}`;
    $('luego').textContent = fin ? 'Rueda suelto lo que quieras y dale a Parar.' : `Luego: ${luego || 'se acabó'}`;
    $('ahora').classList.toggle('fin', fin);
    this.#pintarPaso(fin);
    $('intensidad').textContent = `${erg.intensidad} %`;
    $('menos').disabled = fin || erg.intensidad <= INTENSIDAD.min;
    $('mas').disabled = fin || erg.intensidad >= INTENSIDAD.max;
    $('saltar').disabled = $('esperar').disabled = fin;
    $('esperar').setAttribute('aria-pressed', erg.enEspera && !fin);
    $('esperar').firstChild.data = erg.enEspera && !fin ? 'Seguir' : 'Esperar';
    const pista = sesion.estado !== 'en marcha' ? 'En pausa: el rodillo está suelto.'
      : estado === 'esperando' ? 'Dale a los pedales y arranco. Subo la dureza poco a poco.'
        : estado === 'aliviando' ? 'Vas atrancado: te quito dureza. Sube la cadencia por encima de 50.'
          : erg.enEspera ? 'Bloque en espera.'
            : erg.dispares ? 'Los pedales y el rodillo marcan vatios muy distintos. No corrijo nada: mira el informe.'
              : (!fin && tramo.texto) || '';
    if ($('pista').textContent !== pista) $('pista').textContent = pista;
  }
}
