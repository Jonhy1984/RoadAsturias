// La pantalla: une los aparatos, el cronómetro y lo que se ve.
import { PEDALES, PULSO, RODILLO } from './conexion/aparatos.js';
import { AparatoBluetooth } from './conexion/bluetooth.js';
import { AparatoSimulado } from './conexion/simulado.js';
import { Sesion, formatoTiempo } from './sesion.js';

const $ = (id) => document.getElementById(id);
const sesion = new Sesion();
const registro = [];
let simulando = false;
let aparatos = {};
let recibia = {};
let aviso = null; // { tipo: 'corte' | 'info', texto, corteDe? }
let pantallaDespierta = null;

const FRASES = {
  pedales: { nombre: 'los pedales', perdido: 'Se han perdido los pedales.', reintento: 'Intento recuperarlos solo.', vuelta: 'Han vuelto los pedales.' },
  rodillo: { nombre: 'el rodillo', perdido: 'Se ha perdido el rodillo.', reintento: 'Intento recuperarlo solo.', vuelta: 'Ha vuelto el rodillo.' },
  pulso: { nombre: 'la banda de pulso', perdido: 'Se ha perdido la banda de pulso.', reintento: 'Intento recuperarla solo.', vuelta: 'Ha vuelto la banda de pulso.' },
};

function anotar(texto) {
  registro.push(`${new Date().toLocaleTimeString('es-ES')}  ${texto}`);
  if (registro.length > 300) registro.shift();
  $('registro').textContent = registro.join('\n');
}

function crearAparatos(Clase) {
  for (const aparato of Object.values(aparatos)) aparato.desconectar();
  aparatos = {};
  recibia = {};
  const avisos = { cambio: actualizar, registro: anotar };
  aparatos = {
    pedales: new Clase(PEDALES, avisos),
    rodillo: new Clase(RODILLO, avisos),
    pulso: new Clase(PULSO, avisos),
  };
}

// ---------- De dónde sale cada dato ----------

/**
 * Los pedales mandan desde que se eligen hasta que se desconectan a mano. Si se cortan no se
 * cambia a los vatios del rodillo: se queda sin dato, para no mezclar dos medidores sin avisar.
 */
function mandaEnVatios() {
  return aparatos.pedales.estado === 'desconectado' ? 'rodillo' : 'pedales';
}

function mandaEnCadencia(ahora) {
  const { pedales } = aparatos;
  const sinCadencia = pedales.recibiendo(ahora) && pedales.valor('cadencia', ahora) === undefined;
  return sinCadencia ? 'rodillo' : mandaEnVatios();
}

// ---------- Vigilancia ----------

function revisarCortes(ahora) {
  for (const [clave, aparato] of Object.entries(aparatos)) {
    const recibe = aparato.recibiendo(ahora);
    if (recibia[clave] && !recibe && aparato.estado !== 'desconectado') {
      const pausada = sesion.corte(ahora);
      anotar(`CORTE de ${FRASES[clave].nombre}${pausada ? `, sesión en pausa en ${formatoTiempo(sesion.milisegundos)}` : ''}`);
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

function actualizar() {
  if (!aparatos.rodillo) return;
  const ahora = performance.now();
  revisarCortes(ahora);
  sesion.avanzar(ahora);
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
  if (aparatos[clave].estado === 'desconectado') return '';
  return clave === 'pedales' ? 'de los pedales' : 'del rodillo';
}

function pintar(ahora) {
  const { rodillo, pulso } = aparatos;
  const deVatios = mandaEnVatios();
  const deCadencia = mandaEnCadencia(ahora);
  pintarDato('vatios', aparatos[deVatios].valor('vatios', ahora));
  pintarDato('cadencia', aparatos[deCadencia].valor('cadencia', ahora));
  $('origen-vatios').textContent = textoOrigen(deVatios);
  $('origen-cadencia').textContent = textoOrigen(deCadencia);
  const otros = deVatios === 'pedales' ? rodillo.valor('vatios', ahora) : undefined;
  $('comparar').textContent = otros === undefined ? '' : ` (el rodillo marca ${Math.round(otros)})`;
  pintarDato('pulso', pulso.valor('contacto', ahora) === false ? undefined : pulso.valor('pulso', ahora));

  for (const [clave, aparato] of Object.entries(aparatos)) {
    const suelto = aparato.estado === 'desconectado';
    const caja = $(`caja-${clave}`);
    caja.dataset.estado = aparato.estado === 'conectado' && !aparato.recibiendo(ahora) ? 'mudo' : aparato.estado;
    $(`estado-${clave}`).textContent = textoEstado(aparato, ahora);
    $(`conectar-${clave}`).hidden = !suelto;
    $(`todos-${clave}`).hidden = !suelto || simulando;
    $(`soltar-${clave}`).hidden = suelto;
  }

  $('tiempo').textContent = formatoTiempo(sesion.milisegundos);
  $('cortes').textContent = sesion.cortes;
  $('empezar').hidden = sesion.estado !== 'parada';
  $('pausar').hidden = sesion.estado !== 'en marcha';
  $('seguir').hidden = sesion.estado !== 'pausada';
  $('parar').hidden = sesion.estado === 'parada';
  const listo = aparatos[deVatios].recibiendo(ahora);
  $('empezar').disabled = !listo;
  $('seguir').disabled = !listo;

  const caja = $('aviso');
  const texto = aviso?.texto ?? '';
  if (caja.textContent !== texto) caja.textContent = texto;
  caja.hidden = !texto;
  caja.dataset.tipo = aviso?.tipo ?? '';

  $('simulado').hidden = !simulando;
  $('simular').hidden = simulando || Object.values(aparatos).some((a) => a.estado !== 'desconectado');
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

function soltar(clave) {
  sesion.pausar(performance.now());
  if (aviso?.corteDe === clave) aviso = null;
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

function accion(id, hacer) {
  $(id).addEventListener('click', () => {
    aviso = null;
    hacer(performance.now());
    actualizar();
  });
}
accion('empezar', (ahora) => { sesion.empezar(ahora); anotar('Sesión empezada'); });
accion('pausar', (ahora) => { sesion.pausar(ahora); anotar('Pausa a mano'); });
accion('seguir', (ahora) => { sesion.seguir(ahora); anotar('Sesión reanudada'); });
accion('parar', (ahora) => {
  sesion.parar(ahora);
  const resumen = `${formatoTiempo(sesion.milisegundos)} rodados, ${sesion.cortes} ${sesion.cortes === 1 ? 'corte' : 'cortes'}`;
  anotar(`Sesión parada: ${resumen}`);
  aviso = { tipo: 'info', texto: `Sesión parada: ${resumen}.` };
});

accion('simular', () => {
  sesion.parar(performance.now());
  simulando = true;
  crearAparatos(AparatoSimulado);
  for (const clave of Object.keys(aparatos)) conectar(clave);
});
accion('cortar', () => aparatos[mandaEnVatios()].simularCorte());
$('salir-simulado').addEventListener('click', () => location.reload());

$('copiar').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(`RoadAsturias ${$('version').textContent}\n${navigator.userAgent}\n${registro.join('\n')}`);
    $('copiar').textContent = 'Copiado';
  } catch {
    getSelection().selectAllChildren($('registro'));
    $('copiar').textContent = 'Seleccionado: pulsa Ctrl+C';
  }
  setTimeout(() => { $('copiar').textContent = 'Copiar informe'; }, 3000);
});

document.addEventListener('visibilitychange', mantenerPantalla);
setInterval(() => {
  for (const aparato of Object.values(aparatos)) aparato.vigilar();
  actualizar();
}, 1000);

crearAparatos(AparatoBluetooth);
anotar('Página abierta');
navigator.bluetooth?.getAvailability?.().then((hay) => anotar(`Bluetooth en este PC: ${hay ? 'sí' : 'no o apagado'}`));
actualizar();
