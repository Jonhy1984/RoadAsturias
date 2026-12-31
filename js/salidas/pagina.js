// La página de salidas: el historial, el detalle de cada una y la copia de seguridad.
import { formatoTiempo } from '../sesion.js';
import * as almacen from './almacen.js';
import { hacerCopia, recuperarCopia } from './copia.js';
import { descargar, descargarFit, sello } from './descargar.js';
import { pintarGrafica } from './grafica.js';
import { mediasDe } from './medias.js';
import { ANIMOS, calorias, limpiarNombre, mismoNombre } from './modelo.js';
import { cuentaDe } from '../intervals/cuenta.js';
import { apuntarBorrada, olvidarBorradas } from '../nube/enlaces.js';
import { enlace, subirSalida, yaSubida } from '../intervals/subir.js';
import { perfilActual, perfiles } from '../perfiles/almacen.js';

const $ = (id) => document.getElementById(id);
const TODAS = Symbol('todas');
let fichas = [];
let filtro; // de quién se ven: un nombre, null las que no tienen, o TODAS
let abierta = null; // la salida que se está viendo: { ficha, trozos }

function crear(etiqueta, propiedades = {}, ...hijos) {
  const nodo = Object.assign(document.createElement(etiqueta), propiedades);
  nodo.append(...hijos);
  return nodo;
}

function avisar(texto, { malo = false, deshacer, boton = 'Deshacer' } = {}) {
  $('aviso').hidden = !texto;
  $('aviso').dataset.tipo = malo ? 'corte' : 'info';
  $('aviso-texto').textContent = texto;
  $('deshacer').hidden = !deshacer;
  $('deshacer').textContent = boton;
  $('deshacer').onclick = deshacer ?? null;
}

/** Hace algo que puede fallar y, si falla, lo cuenta. */
async function intentar(hacer) {
  try {
    await hacer();
  } catch (error) {
    avisar(`No ha salido bien: ${error.message}.`, { malo: true });
  }
}

// ---------- Textos ----------

const cuando = (inicio, opciones) => new Date(inicio).toLocaleString('es-ES', opciones);
const fecha = (inicio) => cuando(inicio, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const hora = (inicio) => cuando(inicio, { hour: '2-digit', minute: '2-digit' });
const mayuscula = (texto) => texto[0].toUpperCase() + texto.slice(1);
const con = (valor, unidad) => (valor === null ? '--' : `${valor.toLocaleString('es-ES')} ${unidad}`);
const decimales = (n, cuantos) => n.toLocaleString('es-ES', { minimumFractionDigits: cuantos, maximumFractionDigits: cuantos });
const kilometros = (metros) => `${decimales(metros / 1000, 2)} km`;
const porHora = (velocidad) => `${decimales(velocidad * 3.6, 1)} km/h`;
/** Cómo dijo que le había ido: [lo grande, lo pequeño]. */
function textoSensacion({ animo, esfuerzo }) {
  const costo = esfuerzo && `Esfuerzo: ${esfuerzo} de 10`;
  return animo ? [ANIMOS[animo - 1], costo ?? ''] : [costo, ''];
}
/** Las salidas de antes de la 0.15 no guardaban los metros. */
const conMetros = ({ resumen }) => (resumen.metros ?? null) !== null;
const kilojulios = (julios) => (julios === null ? null : Math.round(julios / 1000));

function textoFuente(fuentes) {
  if (fuentes.length > 1) return 'De los pedales y del rodillo, a ratos';
  return fuentes[0] === 'pedales' ? 'De los pedales' : 'Del rodillo';
}

function etiquetas(ficha) {
  return [
    ficha.persona && crear('span', { className: 'etiqueta', textContent: ficha.persona }),
    ficha.simulada && crear('span', { className: 'etiqueta mentira', textContent: 'De mentira, del simulador' }),
    ficha.interrumpida && crear('span', { className: 'etiqueta', textContent: 'Recuperada de un corte' }),
  ].filter(Boolean);
}

// ---------- Historial ----------

function bajarFit(salida) {
  avisar(`Descargado ${descargarFit(salida)}. Está en tu carpeta de Descargas.`);
}

async function subir(id, opciones) {
  avisar('Subiendo a Intervals…');
  const r = await subirSalida(id, opciones);
  if (r.estado === 'duda') {
    avisar(`En Intervals ya hay «${r.otra}» a esa misma hora. Si subo esta, el entreno contará dos veces.`, {
      boton: 'Subirla igualmente', deshacer: () => intentar(() => subir(id, { aunqueHaya: true })),
    });
    return;
  }
  avisar([r.estado === 'estaba' ? 'Ya estaba en Intervals.' : 'Subida a Intervals.', r.pega].filter(Boolean).join(' '));
  await refrescar();
  if (abierta?.ficha.id === id) {
    abierta = await almacen.leer(id);
    pintarSubir();
  }
}

/** El enlace a la actividad si ya está en Intervals. Se abre en otra pestaña. */
const aIntervals = (id) => crear('a', { href: enlace(id), target: '_blank', rel: 'noopener', textContent: 'En Intervals ✓' });

async function borrar(id) {
  const salida = await almacen.leer(id);
  await almacen.borrar(id);
  apuntarBorrada(id);
  await refrescar();
  avisar(`Borrada la salida del ${fecha(salida.ficha.inicio)}.`, {
    deshacer: () => intentar(async () => {
      await almacen.traer([salida]);
      olvidarBorradas([id]);
      await refrescar();
      avisar('Recuperada. Aquí no ha pasado nada.');
    }),
  });
  $('deshacer').focus();
}

function fila(ficha) {
  const titulo = `${mayuscula(fecha(ficha.inicio))}, ${hora(ficha.inicio)}`;
  if (ficha.estado === 'abierta') {
    return crear('li', { className: 'caja' }, crear('div', { className: 'abrir' },
      crear('strong', { textContent: titulo }), crear('span', { className: 'etiqueta', textContent: 'Rodando ahora mismo' })));
  }
  const { resumen: r } = ficha;
  const datos = [
    [formatoTiempo(ficha.duracion), 'rodados'], ...(conMetros(ficha) ? [[kilometros(r.metros), '']] : []), [con(r.vatios, 'W'), 'de media'], [con(r.pulso, 'ppm'), 'de media'], [con(kilojulios(r.julios), 'kJ'), 'de trabajo'], [con(calorias(r.julios), 'kcal'), ''],
  ];
  const abrir = crear('button', { type: 'button', className: 'abrir' },
    crear('span', { className: 'cabeza' }, crear('strong', { textContent: titulo }), ...etiquetas(ficha)),
    crear('span', { className: 'datos' }, ...datos.map(([valor, que]) => crear('span', {}, crear('b', { textContent: valor }), ` ${que}`))));
  abrir.addEventListener('click', () => intentar(() => ver(ficha.id)));
  const accion = (texto, clase, hacer) => {
    const boton = crear('button', { type: 'button', className: clase, textContent: texto });
    boton.setAttribute('aria-label', `${texto} de ${titulo}`);
    boton.addEventListener('click', () => intentar(hacer));
    return boton;
  };
  return crear('li', { className: 'caja' }, abrir, crear('div', { className: 'mandos' },
    accion('Descargar FIT', '', async () => bajarFit(await almacen.leer(ficha.id))),
    ...(yaSubida(ficha) ? [aIntervals(yaSubida(ficha))]
      : !ficha.simulada && cuentaDe(ficha.persona) ? [accion('Subir a Intervals', '', () => subir(ficha.id))] : []),
    accion('Borrar', 'discreto', () => borrar(ficha.id))));
}

async function refrescar() {
  fichas = await almacen.listar();
  // Al llegar se ven las de quien rueda, si tiene alguna
  const actual = perfilActual()?.nombre;
  if (filtro === undefined && fichas.length) filtro = actual && suyas(actual).length ? actual : TODAS;
  pintarLista();
}

/** Los nombres que hay, sin repetir: primero los perfiles y luego los que solo salgan en alguna salida. */
function nombres() {
  const deSalidas = fichas.map((f) => f.persona).filter(Boolean).sort((a, b) => a.localeCompare(b, 'es'));
  return [...perfiles().map((p) => p.nombre), ...deSalidas]
    .filter((n, i, todos) => todos.findIndex((x) => mismoNombre(x, n)) === i);
}

const suyas = (quien) => (quien === TODAS ? fichas : fichas.filter((f) => mismoNombre(f.persona, quien)));

function pintarLista() {
  const grupos = [...nombres().map((n) => [n, n]), [null, 'Sin nombre'], [TODAS, 'Todas']]
    .filter(([quien]) => typeof quien === 'string' || suyas(quien).length);
  // El grupo que se estaba viendo puede haberse quedado sin salidas o sin nombre
  if (filtro !== undefined && !grupos.some(([quien]) => quien === filtro)) filtro = TODAS;
  const ver = filtro === undefined ? TODAS : filtro;
  $('de-quienes').replaceChildren(...(fichas.length && nombres().length ? grupos : []).map(([quien, texto]) => {
    const boton = crear('button', { type: 'button' }, texto, crear('span', { className: 'cuantos', textContent: suyas(quien).length }));
    boton.setAttribute('aria-pressed', quien === ver);
    boton.addEventListener('click', () => {
      filtro = quien;
      avisar('');
      pintarLista();
      $('de-quienes').querySelector('[aria-pressed=true]').focus();
    });
    return boton;
  }));
  $('lista').replaceChildren(...suyas(ver).map(fila));
  $('vacia').hidden = suyas(ver).length > 0;
  $('vacia').textContent = typeof ver === 'string'
    ? `${ver} no tiene ninguna salida todavía.`
    : 'Ni una salida todavía. Dale a Empezar en cualquiera de los sitios para rodar y aparecerá aquí sola al Parar.';
}

// ---------- Detalle ----------

function pintarPersonas() {
  const { ficha } = abierta;
  $('personas').replaceChildren(...nombres().map((nombre) => {
    const suya = mismoNombre(nombre, ficha.persona);
    const boton = crear('button', { type: 'button', textContent: nombre });
    boton.setAttribute('aria-pressed', suya);
    boton.addEventListener('click', () => intentar(() => ponerPersona(suya ? null : nombre)));
    return boton;
  }));
}

function pintarSubir() {
  const { ficha } = abierta;
  const id = yaSubida(ficha);
  $('subir').hidden = ficha.simulada || Boolean(id);
  $('ya-subida').hidden = !id;
  if (id) $('ya-subida').href = enlace(id);
}

async function ponerPersona(persona) {
  const { ficha } = abierta;
  await almacen.ponerPersona(ficha.id, persona);
  ficha.persona = persona;
  await refrescar();
  pintarPersonas();
  pintarSubir();
}

$('otra').addEventListener('submit', (evento) => {
  evento.preventDefault();
  const nombre = limpiarNombre($('nombre').value);
  if (!nombre) return;
  $('nombre').value = '';
  // Si solo cambia en mayúsculas o tildes, es la misma persona
  const igual = nombres().find((n) => mismoNombre(n, nombre));
  intentar(() => ponerPersona(igual ?? nombre));
});

function enseñar(detalle) {
  $('historial').hidden = detalle;
  $('detalle').hidden = !detalle;
  scrollTo(0, 0);
}

async function ver(id) {
  abierta = await almacen.leer(id);
  const { ficha } = abierta;
  const { resumen: r } = ficha;
  avisar('');
  $('titulo').textContent = `${mayuscula(fecha(ficha.inicio))}, ${hora(ficha.inicio)}`;
  const cuentas = [
    ['Tiempo', formatoTiempo(ficha.duracion), `${ficha.cortes} ${ficha.cortes === 1 ? 'corte' : 'cortes'}${ficha.interrumpida ? ', recuperada de un corte' : ''}`],
    ...(conMetros(ficha) ? [['Distancia', kilometros(r.metros), `Media ${porHora(ficha.duracion ? (r.metros * 1000) / ficha.duracion : 0)}. Máxima ${porHora(r.maxVelocidad)}`]] : []),
    ...((r.desnivel ?? null) !== null ? [['Desnivel', `${r.desnivel.toLocaleString('es-ES')} m`, ficha.ruta === 'Rodar libre' ? 'Subidos rodando libre' : `Subidos por ${ficha.ruta}`]] : []),
    ['Vatios medios', con(r.vatios, 'W'), `Máximo ${con(r.maxVatios, 'W')}. ${textoFuente(r.fuentes)}`],
    ['Normalizada', con(mediasDe(abierta.trozos).normalizada, 'W'), 'Los ratos fuertes pesan más que en la media'],
    ['Pulso', con(r.pulso, 'ppm'), `Máximo ${con(r.maxPulso, 'ppm')}`],
    ['Cadencia', con(r.cadencia, 'rpm'), `Máxima ${con(r.maxCadencia, 'rpm')}. La media no cuenta los ratos sin pedalear`],
    ['Trabajo', con(kilojulios(r.julios), 'kJ'), 'Vatios por tiempo'],
    ['Calorías', con(calorias(r.julios), 'kcal'), 'Las que gasta el cuerpo, calculadas con los vatios'],
    ...(ficha.sensacion ? [['Sensaciones', ...textoSensacion(ficha.sensacion)]] : []),
  ];
  $('cuentas').replaceChildren(...cuentas.map(([que, valor, nota]) => crear('div', {},
    crear('dt', { textContent: que }), crear('dd', { textContent: valor }), crear('dd', { className: 'pequeño', textContent: nota }))));
  $('colores').textContent = [
    ficha.simulada && 'Son datos de mentira, del simulador.',
    ficha.ftp ? `Colores según el FTP que había puesto ese día (${ficha.ftp} W), por ratos de 30 segundos.` : 'Sin colores: ese día no había un FTP puesto.',
    abierta.trozos.at(-1).tramo > 0 && 'Las rayas de puntos son las pausas.',
  ].filter(Boolean).join(' ');
  pintarPersonas();
  pintarSubir();
  enseñar(true);
  pintarGrafica($('grafica'), abierta);
  $('titulo').focus({ preventScroll: true });
}

$('fit').addEventListener('click', () => intentar(() => bajarFit(abierta)));
$('subir').addEventListener('click', () => intentar(() => subir(abierta.ficha.id)));
$('volver').addEventListener('click', () => {
  abierta = null;
  avisar('');
  enseñar(false);
});

// ---------- Copia de seguridad ----------

$('copiar').addEventListener('click', () => intentar(async () => {
  const { archivo, cuantas } = await hacerCopia();
  const nombre = `RoadAsturias_copia_${sello(Date.now())}.json`;
  descargar(archivo, nombre);
  avisar(`Copia hecha, con ${cuantas} ${cuantas === 1 ? 'salida' : 'salidas'}: ${nombre}. Está en Descargas; llévala a otro sitio, que en el mismo PC no salva de mucho.`);
}));

$('recuperar').addEventListener('click', () => $('archivo').click());
$('archivo').addEventListener('change', () => intentar(async () => {
  const [archivo] = $('archivo').files;
  const texto = await archivo.text();
  $('archivo').value = '';
  const { salidas, repetidas, entrenos, perfiles: personas } = await recuperarCopia(texto);
  await refrescar();
  avisar([
    `Copia recuperada: ${salidas} ${salidas === 1 ? 'salida nueva' : 'salidas nuevas'} y ${entrenos} ${entrenos === 1 ? 'entreno nuevo' : 'entrenos nuevos'}.`,
    personas && `${personas === 1 ? 'Un perfil nuevo' : `${personas} perfiles nuevos`}.`,
    repetidas && `${repetidas} ${repetidas === 1 ? 'salida ya estaba y se queda' : 'salidas ya estaban y se quedan'} como ${repetidas === 1 ? 'estaba' : 'estaban'}.`,
  ].filter(Boolean).join(' '));
}));

// ---------- Volver y arrancar ----------

document.documentElement.classList.toggle('dentro', window.parent !== window); // en el menú ya hay título y botón de volver

$('rodar').addEventListener('click', (evento) => {
  // Si se abrió desde la pantalla de rodar, se vuelve a esa pestaña, que tiene el Bluetooth conectado
  if (!window.opener || window.opener.closed) return;
  evento.preventDefault();
  window.opener.focus();
  window.close();
});

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') intentar(refrescar);
});

intentar(async () => {
  await almacen.recuperar();
  await refrescar();
  // Pide a Chrome que no tire los datos si anda justo de disco. Puede decir que no.
  await navigator.storage?.persist?.();
});
