// La pantalla: une los aparatos, el cronómetro y lo que se ve.
import { PEDALES, PULSO, RODILLO } from './conexion/aparatos.js';
import { AparatoBluetooth } from './conexion/bluetooth.js';
import { A_TIRONES, CON_HUECOS, FLUIDO } from './conexion/ritmo.js';
import { AparatoSimulado } from './conexion/simulado.js';
import { Cambio } from './cambio/cambio.js';
import { Cuestas } from './cuestas/cuestas.js';
import { Seguir } from './cuestas/seguir.js';
import { Calendario } from './intervals/calendario.js';
import { Marcha } from './entrenos/marcha.js';
import { SUELTO } from './entrenos/erg.js';
import { PantallaNube } from './nube/pantalla.js';
import { ir, pantalla } from './pantallas.js';
import { guardarManda, leerFantasma, leerFtp, leerManda, leerPeso } from './perfiles/almacen.js';
import { Quien } from './perfiles/pantalla.js';
import { Rodada } from './rodada.js';
import { BICI, EN_CARRETERA } from './fisica/velocidad.js';
import { DarLaVuelta } from './ruta/dar-la-vuelta.js';
import { Ruta } from './ruta/ruta.js';
import { recuperar } from './salidas/almacen.js';
import { Final } from './salidas/final.js';
import { Grabadora } from './salidas/grabadora.js';
import { Informes } from './informes.js';
import { latir } from './latido.js';
import { Sesion, formatoTiempo } from './sesion.js';
import { Suavizado } from './suavizado.js';
import { Tele } from './tele.js';

const $ = (id) => document.getElementById(id);
const sesion = new Sesion();
/** Velocidad y metros. Avanza aquí, a la vez que se guarda la salida, y el velódromo la dibuja. */
export const rodada = new Rodada(performance.now(), leerPeso());
const registro = [];
const informes = new Informes({ almacen: localStorage, abierta: Date.now(), version: $('version').textContent, navegador: navigator.userAgent });
let informeAnterior = null; // el que se está mirando en Detalles técnicos, si no es el de ahora
let simulando = false;
let aparatos = {};
let recibia = {};
let ritmoAnterior = FLUIDO;
let aviso = null; // { tipo: 'corte' | 'info', texto, corteDe? }
let pantallaDespierta = null;
let tomando = false; // pidiendo el mando al rodillo
let intentado = false; // si ya se ha pedido en esta conexión
const marcha = new Marcha({ registrar: anotar, alCambiar: actualizar });
const cuestas = new Cuestas({ registrar: anotar, alCambiar: actualizar });
/** La carretera por la que se va, si se ha elegido una. */
export const ruta = new Ruta({ registrar: anotar, alCambiar: actualizar });
/** El cambio, normal o virtual, y cuánto se notan las cuestas. */
const cambio = new Cambio({ registrar: anotar, alCambiar: actualizar });
new DarLaVuelta({ ruta, rodada, enMarcha: () => sesion.estado === 'en marcha' });
let enPantalla = new Suavizado(); // los vatios que se ven
let llano = null; // con cambio virtual, sin entreno ni cuestas también hay que mandar: si no, las marchas no pesarían
const quien = new Quien({ alCambiar: cambiarPersona });
const calendario = new Calendario({ elegir: elegirDelCalendario, conectar: () => quien.abrirDatos(), registrar: anotar });
const nube = new PantallaNube({ registrar: anotar, persona: () => quien.perfil?.nombre ?? null, alTraer: (nombre) => quien.poner(nombre) });
const final = new Final({
  registrar: anotar,
  alSubir: () => calendario.caducar(),
  alCerrar: () => { if (sesion.estado === 'parada') nube.callando(); },
  alDescartar: () => {
    aviso = { tipo: 'info', texto: 'Salida descartada: no se ha guardado.' };
    actualizar();
  },
});
const tele = new Tele();
let persona; // el nombre de quien rueda, si hay perfiles y se ha dicho

const FRASES = {
  pedales: { nombre: 'los pedales', perdido: 'Se han perdido los pedales.', reintento: 'Intento recuperarlos solo.', vuelta: 'Han vuelto los pedales.' },
  rodillo: { nombre: 'el rodillo', perdido: 'Se ha perdido el rodillo.', reintento: 'Intento recuperarlo solo.', vuelta: 'Ha vuelto el rodillo.' },
  pulso: { nombre: 'la banda de pulso', perdido: 'Se ha perdido la banda de pulso.', reintento: 'Intento recuperarla solo.', vuelta: 'Ha vuelto la banda de pulso.' },
};

export function anotar(texto) {
  registro.push(`${new Date().toLocaleTimeString('es-ES')}  ${texto}`);
  if (registro.length > 1000) registro.shift();
  informes.poner(registro);
  if (!informeAnterior) $('registro').textContent = registro.join('\n');
}

function crearAparatos(Clase) {
  for (const aparato of Object.values(aparatos)) aparato.desconectar();
  aparatos = {};
  recibia = {};
  ritmoAnterior = FLUIDO;
  const avisos = { cambio: actualizar, registro: anotar };
  aparatos = {
    pedales: new Clase(PEDALES, avisos),
    rodillo: new Clase(RODILLO, avisos),
    pulso: new Clase(PULSO, avisos),
  };
}

// ---------- De dónde sale cada dato ----------

// Se elige a mano, como en Zwift. Si lo elegido se corta no se cambia a lo otro: se queda sin
// dato, para no mezclar dos medidores sin avisar.
let manda = leerManda();

function elegirQuienManda(clave) {
  sesion.pausar(performance.now());
  aviso = null;
  if (!quien.falta) {
    try { guardarManda(clave); } catch (error) { aviso = { tipo: 'corte', texto: error.message }; }
  }
  ponerManda(clave);
  actualizar();
}

function ponerManda(clave) {
  manda = clave;
  enPantalla = new Suavizado();
  anotar(`Los vatios los mandan ${clave === 'pedales' ? 'los pedales' : 'el rodillo'}`);
  marcha.erg?.olvidarCorreccion();
  // Si no mandan, los pedales no pintan nada conectados
  if (clave === 'rodillo') aparatos.pedales.desconectar();
}

// ---------- Quién rueda ----------

/** Pone el FTP y los vatios de quien se haya elegido. El nombre no va al informe, que se copia y se pega fuera. */
function cambiarPersona() {
  persona = quien.perfil?.nombre;
  cambio.poner(persona);
  if (persona && leerManda() !== manda) ponerManda(leerManda());
  marcha.refrescar();
}

/** Con el cronómetro parado, manda lo que diga el almacén: se ha podido cambiar en otra pestaña. */
function vigilarPersona() {
  if (sesion.estado === 'parada' && !tomando && quien.perfil?.nombre !== persona) cambiarPersona();
}

/** Lo de hoy se hace en Entreno indoor, salvo que se elija ya dentro de otro sitio. */
function elegirDelCalendario(entreno) {
  marcha.elegir(entreno);
  if (pantalla() === 'menu') ir('indoor');
}

function mandaEnCadencia(ahora) {
  if (manda === 'rodillo') return 'rodillo';
  const { pedales } = aparatos;
  const sinCadencia = pedales.recibiendo(ahora) && pedales.valor('cadencia', ahora) === undefined;
  return sinCadencia ? 'rodillo' : 'pedales';
}

// ---------- Vigilancia ----------

function revisarCortes(ahora) {
  for (const [clave, aparato] of Object.entries(aparatos)) {
    const recibe = aparato.recibiendo(ahora);
    if (recibia[clave] && !recibe && aparato.estado !== 'desconectado') {
      const pausada = sesion.corte(ahora);
      anotar(`CORTE de ${FRASES[clave].nombre}${pausada ? `, sesión en pausa en ${formatoTiempo(sesion.milisegundos)}` : ''} (${aparato.resumenEnlace(ahora)})`);
      anotar(`${aparato.ficha.nombre}: datos por segundo en los últimos 20 s: ${aparato.ritmo.segundoASegundo(ahora, 20).join(' ')}`);
      aviso = {
        tipo: 'corte',
        corteDe: clave,
        texto: `${FRASES[clave].perdido}${pausada ? ' Sesión en pausa.' : ''} ${FRASES[clave].reintento}`,
      };
    } else if (!recibia[clave] && recibe && aviso?.corteDe === clave) {
      anotar(FRASES[clave].vuelta);
      aviso = { tipo: 'info', texto: `${FRASES[clave].vuelta}${sesion.estado === 'pausada' ? ' Dale a Seguir cuando quieras.' : ''}` };
    }
    recibia[clave] = recibe;
  }
}

const PALABRAS_RITMO = {
  0: 'rodillo sin datos',
  [CON_HUECOS]: 'rodillo con huecos',
  [A_TIRONES]: 'rodillo a tirones',
  [FLUIDO]: 'rodillo fluido',
};

/** De 0 (no llega nada) a 3 (fluido), o null si el rodillo no está conectado. */
function ritmoRodillo(ahora) {
  const { rodillo } = aparatos;
  if (rodillo.estado === 'desconectado' || rodillo.estado === 'conectando') return null;
  return rodillo.recibiendo(ahora) && rodillo.cuenta.paquetes ? rodillo.ritmo.nivel(ahora) : 0;
}

function revisarRitmo(ahora) {
  const nivel = ritmoRodillo(ahora) ?? FLUIDO;
  if (nivel === ritmoAnterior) return;
  ritmoAnterior = nivel;
  if (nivel === 0) return; // ya queda apuntado como corte
  const { ritmo } = aparatos.rodillo;
  anotar(`Ritmo: ${PALABRAS_RITMO[nivel]}${nivel < FLUIDO ? ` (hueco de ${(ritmo.mayorHueco(ahora) / 1000).toFixed(1)} s)` : ''}`);
}

/** Una línea por minuto con todos, para ver si los tirones son de uno o de todos a la vez. */
function apuntarMinuto(ahora) {
  const partes = Object.values(aparatos)
    .filter((a) => a.recibiendo(ahora))
    .map((a) => `${a.ficha.nombre.toLowerCase()} ${a.ritmo.porSegundo(ahora, 60000).toFixed(1)}/s, hueco ${(a.ritmo.mayorHueco(ahora, 60000) / 1000).toFixed(1)} s`);
  if (partes.length) anotar(`Último minuto: ${partes.join(' · ')}`);
}

// ---------- El mando del rodillo ----------

/** Pide el mando. Devuelve si lo tiene, y si no, lo explica. */
async function tomarMando() {
  const { rodillo } = aparatos;
  if (rodillo.mandando) return true;
  const { estado } = sesion;
  tomando = true;
  actualizar();
  try {
    await rodillo.tomarMando();
    return true;
  } catch (error) {
    anotar(`No consigo el mando del rodillo (${error.message})`);
    // Si mientras tanto se ha dado a Parar, ya da igual
    if (aviso?.tipo !== 'corte' && sesion.estado === estado) {
      aviso = { tipo: 'corte', texto: 'El rodillo no me deja mandar. Cierra Zwift y la app de Wahoo si están abiertas, y prueba otra vez.' };
    }
    return false;
  } finally {
    tomando = false;
    actualizar();
  }
}

/** ¿Se está mandando en el rodillo? Con un entreno, con las cuestas de prueba, con las de una carretera o con el cambio virtual. */
function mandamos() { return Boolean(marcha.erg || cuestas.dureza || ruta.mandando || llano); }

/** Con un entreno o unas cuestas a medias, si el rodillo deja de obedecer se pausa, y al reconectar se le pide el mando otra vez. */
function vigilarMando(ahora) {
  const { rodillo } = aparatos;
  if (!rodillo.recibiendo(ahora)) { intentado = false; return; }
  if (!mandamos() || rodillo.mandando || tomando) return;
  if (sesion.estado === 'en marcha') {
    sesion.pausar(ahora);
    intentado = true;
    aviso = { tipo: 'corte', texto: 'El rodillo ha dejado de obedecerme. Sesión en pausa. Mira que no esté abierto Zwift y dale a Seguir.' };
  } else if (!intentado && sesion.estado === 'pausada') {
    intentado = true;
    tomarMando();
  }
}

/** Deja el rodillo suelto y da por acabado el entreno o las cuestas, sin olvidar lo que se había elegido. */
function acabarMando() {
  if (!mandamos()) return Promise.resolve();
  if (marcha.erg) marcha.acabar();
  cuestas.acabar();
  ruta.acabar(rodada.metros);
  llano = null;
  if (cambio.caja) anotar(cambio.caja.resumen());
  return aparatos.rodillo.soltarMando(SUELTO);
}

// ---------- Guardar la salida ----------

const grabadora = new Grabadora({
  alGuardar: (ficha) => {
    anotar(`Salida guardada: ${formatoTiempo(ficha.duracion)}`);
    if (sesion.estado === 'parada' && aviso?.tipo !== 'corte') {
      aviso = { tipo: 'info', texto: `Salida guardada: ${formatoTiempo(ficha.duracion)} rodados, ${ficha.cortes} ${ficha.cortes === 1 ? 'corte' : 'cortes'}. La tienes en Mis salidas.` };
      final.abrir(ficha);
      actualizar();
    }
  },
  alFallar: (error) => {
    anotar(`No se puede guardar la salida (${error.name}: ${error.message})`);
    aviso = { tipo: 'corte', texto: 'Chrome no me deja guardar la salida. No cierres esta pestaña: sigo intentándolo.' };
  },
});

/** Lo que se apunta en la salida cada segundo. */
function medidasSalida(ahora) {
  const { pulso } = aparatos;
  return {
    vatios: aparatos[manda].valor('vatios', ahora),
    cadencia: aparatos[mandaEnCadencia(ahora)].valor('cadencia', ahora),
    pulso: pulso.valor('contacto', ahora) === false ? undefined : pulso.valor('pulso', ahora),
    fuente: manda,
    simulada: simulando,
    ftp: leerFtp() ?? null,
    persona: persona ?? null,
    entreno: marcha.erg ? marcha.entreno.nombre : null,
    ...ruta.apunte(rodada.metros),
    evento: (marcha.erg && marcha.entreno.evento) || null,
  };
}

async function recuperarAMedias() {
  try {
    for (const ficha of await recuperar()) {
      const texto = `La última vez se cortó sin darle a Parar. He recuperado la salida: ${formatoTiempo(ficha.duracion)}. La tienes en Mis salidas.`;
      anotar(texto);
      aviso ??= { tipo: 'info', texto };
    }
  } catch (error) {
    anotar(`No se pueden mirar las salidas guardadas (${error.name}: ${error.message})`);
  }
  actualizar();
}

/** Cómo es la carretera en el sitio en el que se está. */
function camino() {
  const { metros } = rodada;
  return { enRuta: Boolean(ruta.elegida), tope: ruta.topeEn(metros), pendiente: ruta.elegida ? ruta.pendienteEn(metros) : cuestas.pendienteEn(metros) };
}

function actualizar() {
  if (!aparatos.rodillo) return;
  vigilarPersona();
  const ahora = performance.now();
  revisarCortes(ahora);
  revisarRitmo(ahora);
  vigilarMando(ahora);
  sesion.avanzar(ahora);
  const medidas = medidasSalida(ahora);
  const marchas = { caja: cambio.caja, peso: rodada.pesoUsado, velocidadRodillo: aparatos.rodillo.valor('velocidad', ahora), bici: ruta.elegida ? EN_CARRETERA : BICI };
  marcha.actualizar(ahora, {
    ...marchas,
    rodillo: aparatos.rodillo,
    enMarcha: sesion.estado === 'en marcha',
    conPedales: manda === 'pedales',
    vatios: medidas.vatios,
    cadencia: medidas.cadencia,
    vatiosRodillo: aparatos.rodillo.valor('vatios', ahora),
  });
  // Por una carretera, al acabar el entreno se sigue rodando sin él. En los demás sitios no hay cuesta que poner: se queda suelto
  if (marcha.terminado && ruta.rodando) {
    marcha.quitar();
    ruta.mandar();
  }
  // En la pista y en las carreras, como siempre
  rodada.avanzar(ahora, { vatios: ruta.elegida ? aparatos[manda].empuje(ahora) : medidas.vatios, estado: sesion.estado, ...camino() });
  const lectura = {
    rodillo: aparatos.rodillo,
    enMarcha: sesion.estado === 'en marcha',
    metros: rodada.metros,
    velocidad: rodada.velocidad,
    tiempo: sesion.milisegundos,
    vatios: medidas.vatios,
    cadencia: medidas.cadencia,
    parte: cambio.parte,
    ...marchas,
  };
  cuestas.actualizar(ahora, lectura);
  ruta.actualizar(ahora, lectura);
  llano?.paso(ahora, { ...lectura, pendiente: 0 });
  grabadora.seguir(ahora, sesion, { ...medidas, metros: rodada.metros, velocidad: rodada.velocidad });
  pintar(ahora);
}

// ---------- Pantalla ----------

function textoEstado(aparato, ahora) {
  switch (aparato.estado) {
    case 'conectando': return aparato.intento > 1 ? `Conectando, intento ${aparato.intento}…` : 'Conectando…';
    case 'reconectando': return `${aparato.ficha.nombre}: reconectando, intento ${aparato.intento}…`;
    case 'conectado':
      if (!aparato.recibiendo(ahora)) return `${aparato.ficha.nombre}: no llegan datos`;
      if (aparato.valor('contacto', ahora) === false) return 'La banda no nota la piel: humedécela';
      return `Conectado: ${aparato.nombreReal}`;
    default: return 'Sin conectar';
  }
}

function pintarDato(id, valor) {
  $(id).textContent = valor === undefined ? '--' : Math.round(valor);
}

function textoOrigen(clave) {
  return clave === 'pedales' ? 'de los pedales' : 'del rodillo';
}

/** Cómo va la salida hasta ahora. @param piernas el reparto, o false si no se mide */
function pintarSalida(piernas) {
  const { medias } = grabadora;
  $('salida-ahora').hidden = !medias;
  const datos = medias && {
    vatios: medias.vatios, normalizada: medias.normalizada, pulso: medias.pulso, cadencia: medias.cadencia,
    velocidad: sesion.milisegundos > 0 ? ((rodada.metros / sesion.milisegundos) * 3600).toFixed(1).replace('.', ',') : null,
    desnivel: medias.desnivel,
  };
  for (const [clave, valor] of Object.entries(datos ?? {})) {
    $(`media-${clave}`).textContent = valor ?? '--';
    // Sin banda o sin cuestas, su hueco sobra. Los vatios van siempre
    $(`media-${clave}`).parentElement.hidden = valor === null && !['vatios', 'normalizada'].includes(clave);
  }
  // Y en la pantalla de la carretera (rodar.css)
  $('lado-media').textContent = datos?.vatios ?? '--';
  $('lado-normalizada').textContent = datos?.normalizada ?? '--';
  $('pildora-desnivel').textContent = datos?.desnivel ?? '0';
  $('salida-linea').textContent = [
    datos && `Media ${datos.vatios ?? '--'} W`, datos && `Normalizada ${datos.normalizada ?? '--'} W`, piernas && `Izq/Der ${piernas}`,
  ].filter(Boolean).join(' · ');
}

function pintar(ahora) {
  const { rodillo, pulso } = aparatos;
  const deCadencia = mandaEnCadencia(ahora);
  const mide = aparatos[manda];
  pintarDato('vatios', enPantalla.pasar(ahora, mide.valor('vatios', ahora) && mide.empuje(ahora), marcha.bloque));
  $('paso-vatios').textContent = $('vatios').textContent;
  pintarDato('cadencia', aparatos[deCadencia].valor('cadencia', ahora));
  // Solo con un medidor que mire las dos piernas
  const { balance } = aparatos[manda];
  $('balance').hidden = !balance.loMide;
  const reparto = aparatos[manda].recibiendo(ahora) && balance.piernas(ahora);
  const piernas = reparto ? `${reparto.izquierda}/${reparto.derecha}` : '--';
  $('balance-cuanto').textContent = piernas;
  pintarSalida(balance.loMide && piernas);
  $('origen-vatios').textContent = textoOrigen(manda);
  $('origen-cadencia').textContent = textoOrigen(deCadencia);
  const otros = manda === 'pedales' ? rodillo.valor('vatios', ahora) : undefined;
  $('comparar').textContent = otros === undefined ? '' : ` (el rodillo marca ${Math.round(otros)})`;
  const nivel = ritmoRodillo(ahora);
  $('ritmo').hidden = nivel === null;
  if (nivel !== null) {
    $('ritmo').dataset.nivel = nivel;
    $('ritmo-texto').textContent = PALABRAS_RITMO[nivel];
  }
  pintarDato('pulso', pulso.valor('contacto', ahora) === false ? undefined : pulso.valor('pulso', ahora));

  document.querySelector(`[name=manda][value=${manda}]`).checked = true;
  for (const [clave, aparato] of Object.entries(aparatos)) {
    const sobra = clave === 'pedales' && manda === 'rodillo';
    const suelto = aparato.estado === 'desconectado';
    const caja = $(`caja-${clave}`);
    caja.dataset.estado = aparato.estado === 'conectado' && !aparato.recibiendo(ahora) ? 'mudo' : aparato.estado;
    $(`estado-${clave}`).textContent = sobra ? 'No hacen falta: manda el rodillo' : textoEstado(aparato, ahora);
    $(`conectar-${clave}`).hidden = !suelto || sobra;
    $(`todos-${clave}`).hidden = !suelto || simulando || sobra;
    $(`soltar-${clave}`).hidden = suelto;
  }

  for (const id of ['tiempo', 'pildora-tiempo']) $(id).textContent = formatoTiempo(sesion.milisegundos);
  $('cortes').textContent = sesion.cortes;
  $('empezar').hidden = sesion.estado !== 'parada';
  $('pausar').hidden = sesion.estado !== 'en marcha';
  $('seguir').hidden = sesion.estado !== 'pausada';
  $('parar').hidden = sesion.estado === 'parada';
  marcha.pintar(sesion, { tomando });
  const libre = sesion.estado === 'parada' && !tomando;
  cuestas.pintar({ estado: sesion.estado, libre, metros: rodada.metros, velocidad: rodada.velocidad });
  ruta.pintar({ estado: sesion.estado, libre, metros: rodada.metros, velocidad: rodada.velocidad });
  $('que-hacer').hidden = !libre || Boolean(marcha.entreno) || cuestas.elegida;
  if (ruta.elegida) $('elegir-cuestas').hidden = true;
  // A media salida no se cambia de recorrido. La pista es llana: con cuestas no pinta nada
  const enRuta = Boolean(ruta.elegida);
  $('ir-ruta').disabled = !libre && !enRuta;
  $('ir-indoor').disabled = !libre && enRuta;
  $('ir-velodromo').disabled = !libre && (enRuta || cuestas.elegida);
  $('ir-grupeta').disabled = !libre;
  $('menu-rodando').hidden = libre;
  $('entreno-pista').hidden = !libre;
  $('entreno-pista').textContent = marcha.entreno ? `Entreno: ${marcha.entreno.nombre}` : 'Entreno';
  document.body.classList.toggle('rodando', sesion.estado !== 'parada');
  document.body.classList.toggle('con-entreno', Boolean(marcha.entreno) || enRuta || cuestas.elegida);
  quien.pintar({ parada: libre });
  cambio.pintar({ libre, sinEfecto: Boolean(marcha.erg && !marcha.erg.libre) });
  nube.pintar({ parada: libre });
  if (libre) calendario.mirar(persona);
  const conRodillo = aparatos.rodillo.recibiendo(ahora);
  const listo = aparatos[manda].recibiendo(ahora) && !tomando;
  const impedimento = sesion.estado !== 'parada' ? null
    : quien.falta ? 'Antes de empezar, dime en la portada quién va a rodar.' : marcha.impedimento({ rodillo: conRodillo })
      ?? ((cuestas.elegida || ruta.elegida) && !conRodillo ? 'Para notar las cuestas tiene que estar conectado el rodillo.' : null)
      ?? (cambio.caja && !conRodillo ? 'Con el cambio virtual tiene que estar conectado el rodillo.' : null);
  $('empezar').disabled = !listo || impedimento !== null;
  $('empezar').textContent = tomando ? 'Avisando al rodillo…' : persona ? `Empezar como ${persona}` : 'Empezar';
  $('seguir').disabled = !listo || (mandamos() && !conRodillo);
  $('impedimento').textContent = impedimento ?? (sesion.estado === 'parada' && !listo && !tomando && !document.body.classList.contains('velodromo') ? 'No llegan vatios. Conecta los aparatos y podrás empezar.' : '');
  $('falta-conectar').hidden = tomando || (listo && (conRodillo || !(marcha.entreno || cuestas.elegida || enRuta || cambio.caja)));

  const caja = $('aviso');
  const texto = aviso?.texto ?? '';
  if (caja.textContent !== texto) caja.textContent = texto;
  caja.hidden = !texto;
  caja.dataset.tipo = aviso?.tipo ?? '';

  $('simulado').hidden = !simulando;
  $('simular').hidden = simulando || Object.values(aparatos).some((a) => a.estado !== 'desconectado');
  tele.contar(sesion.estado, marcha);
}

/** Al entrar en un sitio, quita lo que era de otro. Rodando no toca nada. */
export function preparar(pantalla) {
  if (sesion.estado !== 'parada' || tomando) return;
  if (['indoor', 'velodromo'].includes(pantalla)) ruta.elegida = null;
  if (['ruta', 'velodromo'].includes(pantalla)) cuestas.elegida = false;
  pintar(performance.now());
}

/** Quita el recado que hubiera. Los de cortes se quedan. Solo repinta: tras montar el 3D los datos llegan tarde y parecería un corte. */
export function olvidarAviso() {
  if (aviso?.tipo === 'info') aviso = null;
  pintar(performance.now());
}

/** Pone al día el Drive de quien rueda, sin molestar: solo si ya había entrado. */
export const guardarEnDrive = () => nube.callando();

/** Lo que se está midiendo ahora mismo, para quien lo quiera dibujar. */
export function medidas(ahora = performance.now()) {
  return {
    vatios: aparatos[manda].valor('vatios', ahora),
    cadencia: aparatos[mandaEnCadencia(ahora)].valor('cadencia', ahora),
    estado: sesion.estado,
    tomando,
    ...camino(),
    conEntreno: Boolean(marcha.entreno),
    plan: marcha.plan,
  };
}

// ---------- Conectar ----------

function explicarError(error, clave) {
  if (error.name === 'NotFoundError') {
    return /adapter|not available/i.test(error.message)
      ? 'Chrome no encuentra el Bluetooth de este PC. Mira que esté encendido en Windows.'
      : null; // ha cerrado la ventana sin elegir: no es un fallo
  }
  if (error.name === 'SecurityError' || error.name === 'NotAllowedError') {
    return 'Chrome no deja usar el Bluetooth en esta página. Mira el permiso en el candado, junto a la dirección.';
  }
  if (clave === 'pedales') {
    return 'No he podido conectar los pedales. Dales unas vueltas para despertarlos, cierra la app de Favero y prueba otra vez.';
  }
  return `No he podido conectar ${FRASES[clave].nombre}. Cierra Zwift y la app de Wahoo si están abiertas, y prueba otra vez.`;
}

async function conectar(clave, opciones) {
  const aparato = aparatos[clave];
  aviso = null;
  if (!simulando && !navigator.bluetooth) {
    aviso = { tipo: 'corte', texto: 'Este navegador no sabe hablar por Bluetooth. Abre la página en Chrome, en el PC.' };
    actualizar();
    return;
  }
  try {
    await aparato.elegir(opciones);
    mantenerPantalla();
  } catch (error) {
    anotar(`${aparato.ficha.nombre}: ${error.name}: ${error.message}`);
    const texto = explicarError(error, clave);
    aviso = texto && { tipo: 'corte', texto };
  }
  actualizar();
}

async function soltar(clave) {
  sesion.pausar(performance.now());
  if (aviso?.corteDe === clave) aviso = null;
  // Antes de irse, que no se quede frenado
  if (clave === 'rodillo') await aparatos.rodillo.soltarMando(SUELTO);
  aparatos[clave].desconectar();
  actualizar();
}

/** Evita que la pantalla se apague mientras se pedalea sin tocar el ratón. */
async function mantenerPantalla() {
  if (!navigator.wakeLock || document.visibilityState !== 'visible') return;
  if (pantallaDespierta && !pantallaDespierta.released) return;
  if (Object.values(aparatos).every((a) => a.estado === 'desconectado')) return;
  try {
    pantallaDespierta = await navigator.wakeLock.request('screen');
  } catch (error) {
    anotar(`No puedo mantener la pantalla encendida (${error.message})`);
  }
}

// ---------- Botones ----------

for (const clave of Object.keys(FRASES)) {
  $(`conectar-${clave}`).addEventListener('click', () => conectar(clave));
  $(`todos-${clave}`).addEventListener('click', () => conectar(clave, { todos: true }));
  $(`soltar-${clave}`).addEventListener('click', () => soltar(clave));
}

for (const opcion of document.querySelectorAll('[name=manda]')) {
  opcion.addEventListener('change', () => elegirQuienManda(opcion.value));
}

function accion(id, hacer) {
  $(id).addEventListener('click', () => {
    aviso = null;
    hacer(performance.now());
    actualizar();
  });
}
accion('empezar', async (ahora) => {
  if (marcha.entreno || cuestas.elegida || ruta.elegida || cambio.caja) {
    if (!await tomarMando()) return;
    ahora = performance.now();
    if (!aparatos[manda].recibiendo(ahora)) { aparatos.rodillo.soltarMando(SUELTO); return; }
    if (marcha.entreno) marcha.empezar(ahora);
    else if (cuestas.elegida) cuestas.empezar(ahora);
    else if (!ruta.elegida) llano = new Seguir();
    if (ruta.elegida) ruta.empezar(ahora, { conEntreno: Boolean(marcha.entreno), quien: { persona: persona ?? null, simulada: simulando, cual: leerFantasma() } });
  }
  final.cerrar();
  sesion.empezar(ahora);
  mantenerPantalla();
  anotar('Sesión empezada');
  actualizar();
});
accion('pausar', (ahora) => { sesion.pausar(ahora); anotar('Pausa a mano'); });
accion('seguir', async () => {
  if (mandamos() && !await tomarMando()) return;
  if (sesion.estado !== 'pausada') return;
  sesion.seguir(performance.now());
  anotar('Sesión reanudada');
  actualizar();
});
accion('parar', (ahora) => {
  sesion.parar(ahora);
  acabarMando();
  const resumen = `${formatoTiempo(sesion.milisegundos)} rodados, ${sesion.cortes} ${sesion.cortes === 1 ? 'corte' : 'cortes'}`;
  anotar(`Sesión parada: ${resumen}`);
  for (const aparato of Object.values(aparatos)) {
    if (aparato.estado === 'conectado') aparato.registrar(aparato.resumenEnlace(ahora));
  }
  aviso = { tipo: 'info', texto: `Sesión parada: ${resumen}.` };
});

accion('simular', () => {
  sesion.parar(performance.now());
  acabarMando();
  simulando = true;
  crearAparatos(AparatoSimulado);
  for (const clave of Object.keys(aparatos)) {
    if (clave !== 'pedales' || manda === 'pedales') conectar(clave);
  }
});
accion('cortar', () => aparatos[manda].simularCorte());
let pedaleando = true;
$('piernas').addEventListener('click', () => {
  pedaleando = !pedaleando;
  AparatoSimulado.pedalear(pedaleando);
  $('piernas').textContent = pedaleando ? 'Dejar de pedalear' : 'Volver a pedalear';
});
$('salir-simulado').addEventListener('click', () => location.reload());

/** Los informes de otras veces, para copiarlos aunque se cerrara la página. */
{
  const cuando = (ms) => new Date(ms).toLocaleString('es-ES', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const anteriores = informes.anteriores();
  $('que-informe').append(...anteriores.map(({ desde, hasta }, i) => new Option(`${cuando(desde)}, ${Math.max(1, Math.round((hasta - desde) / 60000))} min`, i)));
  $('que-informe').parentElement.hidden = !anteriores.length;
  $('que-informe').addEventListener('change', () => {
    informeAnterior = anteriores[$('que-informe').value] ?? null;
    $('registro').textContent = (informeAnterior?.lineas ?? registro).join('\n');
  });
}
$('copiar').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText((informeAnterior ?? informes).texto);
    $('copiar').textContent = 'Copiado';
  } catch {
    getSelection().selectAllChildren($('registro'));
    $('copiar').textContent = 'Seleccionado: pulsa Ctrl+C';
  }
  setTimeout(() => { $('copiar').textContent = 'Copiar informe'; }, 3000);
});

document.addEventListener('visibilitychange', () => {
  anotar(document.visibilityState === 'visible' ? 'Página a la vista' : 'Página en segundo plano');
  mantenerPantalla();
  grabadora.guardarYa();
  informes.repasar(Date.now(), { ya: true });
});
addEventListener('pagehide', () => {
  grabadora.guardarYa();
  informes.repasar(Date.now(), { ya: true });
});

// Cerrar a medias dejaría el rodillo como estuviera
addEventListener('beforeunload', (evento) => { if (mandamos() && !simulando) evento.preventDefault(); });
addEventListener('pagehide', () => { 
  if (marcha.erg) aparatos.rodillo.pedirVatios(SUELTO);
  if (cuestas.dureza || ruta.mandando || llano) aparatos.rodillo.pedirPendiente(0);
});

let ultimoRepaso = performance.now();
let ultimoMinuto = performance.now();
function repasar() {
  const ahora = performance.now();
  const parada = ahora - ultimoRepaso;
  if (parada > 3000 && document.visibilityState === 'visible') anotar(`La página ha estado ${(parada / 1000).toFixed(1)} s parada`);
  ultimoRepaso = ahora;
  if (!simulando && Object.values(aparatos).some((a) => a.estado === 'conectado')) informes.empezar();
  informes.repasar(Date.now());
  if (ahora - ultimoMinuto >= 60000) {
    ultimoMinuto = ahora;
    apuntarMinuto(ahora);
    mantenerPantalla(); // por si el móvil la soltó por su cuenta, como al andar justo de batería
  }
  for (const aparato of Object.values(aparatos)) aparato.vigilar();
  actualizar();
}
setInterval(repasar, 1000);
// Con otra página delante, Chrome acaba dejando los relojes en una vez por minuto. Mandando en el rodillo no puede ser
latir(() => {
  if (sesion.estado === 'parada') return;
  if (performance.now() - ultimoRepaso >= 1000) repasar();
  else actualizar();
});

crearAparatos(AparatoBluetooth);
anotar('Página abierta');
navigator.bluetooth?.getAvailability?.().then((hay) => anotar(`Bluetooth en este PC: ${hay ? 'sí' : 'no o apagado'}`));
actualizar();
recuperarAMedias();
