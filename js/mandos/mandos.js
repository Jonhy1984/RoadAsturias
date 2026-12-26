// Manejar el programa sin ratón, con los Zwift Play y BikeControl, que manda teclas:
// cruceta, las flechas; A, Intro; B (atrás), la B; Y (cambiar de vista), la Y; palas y botones de cambiar, K e I.
// En los menús las flechas mueven un marco de botón en botón. Rodando, las flechas siguen siendo para las rotondas y las marchas,
// y el marco solo sale si se pide con A. Atrás nunca saca de la rodada.
import { alIr, pantalla } from '../pantallas.js';
import { cercano, vecino } from './vecino.js';

const $ = (id) => document.getElementById(id);
const RODANDO = ['indoor', 'ruta', 'velodromo'];
const OLVIDO = 8000; // milisegundos que dura el marco rodando si no se toca nada
const AL_REVES = { ArrowUp: 'ArrowDown', ArrowDown: 'ArrowUp', ArrowLeft: 'ArrowRight', ArrowRight: 'ArrowLeft' };
const PALAS = { k: 'mas', i: 'menos' };
const SE_ELIGE = 'button, a[href], input:not([type=hidden], [type=file]), select, textarea, summary';
/** Por dónde se empieza en cada sitio, en este orden. Si no hay nada de esto, por el primer botón. */
const PRIMERO = ['#seguir', '.posibles button', '.persona-posible', '#hoy', '.loseta', '#ir-carretera', '#empezar', '.principal'];
/** En lo que quita o borra solo se entra a propósito: el marco nunca cae ahí él solo. */
const CON_CUIDADO = '.parar, [id^=soltar], [id^=si-], #final-descartar, #ficha-quitar, #descartar';
/** Lo que se cierra con Atrás, de lo de más encima a lo de más abajo. */
const PREGUNTAS = ['#no-descartar', '#no-quitar', '#quedarse'];
const PANELES = '#carrera-elegir, #carrera-final';

const seVe = (e) => e.checkVisibility({ visibilityProperty: true }) && e.getBoundingClientRect().width > 0;
const esTexto = (e) => e.matches('textarea, input:not([type=radio], [type=checkbox], [type=range], [type=button], [type=submit])');
/** Lo que se ve de un control: los de elegir y marcar van escondidos, y lo que se ve es su letrero. */
const letrero = (e) => (e.matches('input, select') ? e.closest('label') : null) ?? e;

let marcado = null; // el control que tiene el marco
let caja = null; // dónde estaba, por si desaparece
let zona = null; // el cuadro o la pantalla en la que estaba
let pedaleaba = false; // en el último repaso
let conMando = false; // lo último que se ha tocado es el mando, y no el ratón
let porTabulador = false; // se está yendo de botón en botón con el tabulador, como en cualquier página
let escribiendo = null; // el campo en el que se ha entrado con A
let ajustando = null; // la lista o la barra en la que se ha entrado con A: las flechas le cambian el valor
let tocado = 0;
let vuelta = null; // de dónde se viene, { control, flecha }: con la flecha contraria se vuelve ahí
const recuerdo = new Map(); // el último de cada pantalla, para volver a él

/** El creador de entrenos y las salidas son páginas metidas dentro de esta. */
const hoja = () => [...document.querySelectorAll('iframe')].find(seVe) ?? null;

/** Dónde vale moverse ahora: un cuadro abierto, un panel o toda la pantalla. */
function alcance() {
  const dentro = hoja()?.contentDocument;
  const cuadro = [...document.querySelectorAll('dialog[open]')].at(-1) ?? dentro?.querySelector('dialog[open]');
  return cuadro ?? [...document.querySelectorAll(PANELES)].find(seVe) ?? document.body;
}

/** Para saber si se ha cambiado de sitio. La carretera a pantalla completa es otro. */
const sitio = (donde) => (donde !== document.body ? donde : document.body.classList.contains('en-ruta') ? 'carretera' : pantalla());

/** Rodando y mirando la carretera, la pista o los números, sin ningún cuadro delante. */
function pedaleando(donde) {
  return donde === document.body && RODANDO.includes(pantalla()) && document.body.classList.contains('rodando') && !$('pausar').hidden;
}

function controles(donde) {
  const lista = [...donde.querySelectorAll(SE_ELIGE)];
  const dentro = donde === document.body && hoja()?.contentDocument;
  if (dentro) lista.push(...dentro.querySelectorAll(SE_ELIGE));
  return lista.filter((e) => !e.matches(':disabled') && seVe(letrero(e)));
}

/** La caja de un control en la pantalla, también si está en una página de dentro. */
function cajaDe(control) {
  const { left, right, top, bottom } = letrero(control).getBoundingClientRect();
  const { x, y } = control.ownerDocument.defaultView.frameElement?.getBoundingClientRect() ?? { x: 0, y: 0 };
  return { left: left + x, right: right + x, top: top + y, bottom: bottom + y };
}

function dejarDeAjustar() {
  if (ajustando) letrero(ajustando).dataset.mando = '';
  ajustando = null;
}

function quitar() {
  dejarDeAjustar();
  vuelta = null;
  if (marcado) delete letrero(marcado).dataset.mando;
  marcado = null;
  escribiendo = null;
}

function marcar(control) {
  if (marcado !== control) {
    quitar();
    marcado = control;
    letrero(control).dataset.mando = '';
    // El foco solo en lo que se pulsa: en un campo, las letras del mando se escribirían
    const { activeElement } = document;
    if (control.matches('button, a, summary')) control.focus({ preventScroll: true });
    else {
      activeElement?.contentDocument?.activeElement?.blur();
      activeElement?.blur();
    }
    letrero(control).scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  caja = cajaDe(control);
  recuerdo.set(zona, control);
}

/** Pone el marco donde toque si no lo hay, o si el que lo tenía ya no está. Devuelve si lo ha puesto. */
function repasar() {
  const donde = alcance();
  const aqui = sitio(donde);
  const acabaDeSalir = !pedaleaba;
  pedaleaba = pedaleando(donde);
  // Al ponerse a rodar se quita, y si lo que se ha pulsado ya no está, no se busca otro
  if (pedaleaba && (acabaDeSalir || zona !== aqui || !marcado || !controles(donde).includes(marcado) || performance.now() - tocado > OLVIDO)) {
    zona = aqui;
    quitar();
    return false;
  }
  const lista = controles(donde);
  // Uno que se apaga un momento, como al cargar algo, no pierde el marco
  if (zona === aqui && marcado?.isConnected && seVe(letrero(marcado))) { caja = cajaDe(marcado); return false; }
  const vale = lista.filter((e) => !e.matches(CON_CUIDADO));
  const misma = zona === aqui && caja;
  zona = aqui;
  const deAntes = recuerdo.get(aqui);
  const primero = PRIMERO.map((cual) => vale.find((e) => e.matches(cual))).find(Boolean) ?? vale.find((e) => !e.closest('header, .cabecera')) ?? vale[0];
  const nuevo = misma ? vale[cercano(caja, vale.map(cajaDe))] : vale.includes(deAntes) && donde === document.body ? deAntes : primero;
  quitar();
  if (nuevo) marcar(nuevo);
  return true;
}

// ---------- Lo que hace cada botón ----------

/** Un valor más o uno menos en una lista o en una barra. */
function ajustar(control, pasos) {
  if (control.disabled) return;
  if (control.matches('select')) {
    const cual = Math.min(control.length - 1, Math.max(0, control.selectedIndex + pasos));
    if (cual === control.selectedIndex) return;
    control.selectedIndex = cual;
  } else if (pasos > 0) control.stepUp();
  else control.stepDown();
  for (const tipo of ['input', 'change']) control.dispatchEvent(new Event(tipo, { bubbles: true }));
}

function mover(flecha) {
  if (repasar() || !marcado) return;
  if (ajustando) {
    // En una lista, hacia abajo es la siguiente; en una barra, hacia arriba es más
    const deBarra = ajustando.matches('[type=range]');
    ajustar(ajustando, flecha === 'ArrowRight' || flecha === (deBarra ? 'ArrowUp' : 'ArrowDown') ? 1 : -1);
    return;
  }
  const lista = controles(alcance()).filter((e) => e !== marcado);
  const nuevo = vuelta?.flecha === flecha && lista.includes(vuelta.control) ? vuelta.control : lista[vecino(cajaDe(marcado), lista.map(cajaDe), flecha)];
  if (!nuevo) return;
  const antes = marcado;
  marcar(nuevo);
  vuelta = { control: antes, flecha: AL_REVES[flecha] };
}

function aceptar() {
  const donde = alcance();
  if (pedaleando(donde) && !marcado) { pedaleaba = true; zona = sitio(donde); marcar($('pausar')); return; }
  if (repasar() || !marcado) return;
  if (esTexto(marcado)) {
    escribiendo = marcado;
    marcado.focus();
    marcado.select?.();
  } else if (ajustando) dejarDeAjustar();
  else if (marcado.matches('select, [type=range]')) {
    ajustando = marcado;
    letrero(marcado).dataset.mando = 'ajustando';
  } else marcado.click();
}

const pulsar = (cual, donde = document) => {
  const boton = [...donde.querySelectorAll(cual)].find((e) => seVe(e) && !e.disabled);
  boton?.click();
  return Boolean(boton);
};

function atras() {
  if (ajustando) { dejarDeAjustar(); return; }
  const donde = alcance();
  if (pedaleando(donde)) { quitar(); return; }
  const dentro = donde === document.body ? hoja()?.contentDocument : null;
  if (PREGUNTAS.some((cual) => pulsar(cual, dentro ?? donde))) return;
  if (donde.matches('dialog')) {
    // Lo mismo que hace Chrome con Escape: el cuadro puede decir que no
    if (donde.dispatchEvent(new Event('cancel', { cancelable: true }))) donde.close();
    return;
  }
  if (donde !== document.body) { pulsar('#carrera-cerrar, #carrera-fin', donde); return; }
  if (dentro && pulsar('#volver', dentro)) return;
  // En pausa tampoco se sale: para eso está Parar
  if (document.body.classList.contains('rodando') && RODANDO.includes(pantalla())) return;
  if (document.body.classList.contains('en-ruta')) pulsar('#salir-carretera');
  else if (pantalla() === 'velodromo') pulsar('#salir-velodromo');
  else if (pantalla() === 'menu') { if (!document.body.classList.contains('rodando') && document.querySelector('.persona-posible')) pulsar('#quien'); }
  else pulsar('#volver');
}

function cambiarVista() {
  if (alcance() !== document.body) return;
  if (document.body.classList.contains('en-ruta')) $('camara-carretera').click();
  else if (pantalla() === 'velodromo') $('camara').click();
}

/** En un entreno, la intensidad; en sus tramos libres con cambio virtual y rodando libre, las marchas. */
function pala(cual) {
  if (!RODANDO.includes(pantalla()) || alcance().matches('dialog')) return;
  const marchas = $('marcha');
  const mandaElEntreno = !$('ahora').hidden && (marchas.hidden || marchas.classList.contains('sin-efecto'));
  if (mandaElEntreno) $(cual).click();
  else if (!marchas.hidden) $(`marcha-${cual}`).click();
}

// ---------- Las teclas ----------

function tecla(evento) {
  const { key, target } = evento;
  if (!key) return; // Chrome manda uno sin tecla al rellenar un campo solo
  if (key === 'Tab') { quitar(); conMando = false; porTabulador = true; return; }
  if (evento.ctrlKey || evento.metaKey || evento.altKey) return;
  const flecha = key.startsWith('Arrow');
  const letra = key.toLowerCase();
  if (!flecha && !['enter', 'b', 'y'].includes(letra) && !PALAS[letra]) return;
  const hacer = () => { evento.preventDefault(); evento.stopImmediatePropagation(); };

  if (target.matches?.(SE_ELIGE) && esTexto(target)) {
    if (escribiendo === target && key === 'Enter') { hacer(); escribiendo = null; target.blur(); return; }
    // Escribiendo, las letras son letras. En un número, arriba y abajo lo cambian
    if (!flecha || key === 'ArrowLeft' || key === 'ArrowRight' || target.matches('textarea, [type=number], [type=date]')) return;
  }
  // Rodando sin el marco puesto, las flechas son de las rotondas y de las marchas
  if (flecha && !marcado && pedaleando(alcance())) return;
  if (key === 'Enter' && porTabulador && target !== document.body) return;
  hacer();
  if (PALAS[letra]) { if (!evento.repeat) pala(PALAS[letra]); return; }
  if (evento.repeat && !flecha) return;
  if (letra === 'y') { cambiarVista(); return; }
  tocado = performance.now();
  conMando = true;
  porTabulador = false;
  escribiendo = null;
  if (flecha) mover(key);
  else if (key === 'Enter') aceptar();
  else atras();
  // Lo pulsado puede haber cambiado de pantalla o haber abierto un cuadro
  if (!escribiendo) setTimeout(seguirElFoco);
}

/** Tras pulsar algo: si el programa ha llevado el foco a otro sitio, el marco va detrás. */
function seguirElFoco() {
  if (repasar() || !marcado) return;
  const foco = marcado.ownerDocument.activeElement;
  if (foco !== marcado && foco.matches(SE_ELIGE) && controles(alcance()).includes(foco)) marcar(foco);
}

/** Oye el teclado y el ratón de una página: esta o una de las de dentro. */
function escuchar(ventana) {
  ventana.addEventListener('keydown', tecla, true);
  ventana.addEventListener('pointerdown', () => { porTabulador = false; conMando = false; quitar(); }, true);
}
escuchar(window);
for (const marco of document.querySelectorAll('iframe')) marco.addEventListener('load', () => escuchar(marco.contentWindow));

alIr(() => { if (conMando) setTimeout(repasar); });
// Hay botones que aparecen o se van solos: al conectar un aparato, al cortarse, al llegar una lista
setInterval(() => { if (conMando && !escribiendo) repasar(); }, 250);

/** Para pruebas/mandos.mjs: a qué botones de lo que se ve no se llega con la cruceta. */
export function sinCamino() {
  const lista = controles(alcance());
  const cajas = lista.map(cajaDe);
  const vistos = new Set([lista.indexOf(marcado)]);
  for (const uno of vistos) {
    for (const flecha of ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']) {
      const otro = vecino(cajas[uno], cajas, flecha);
      if (otro >= 0) vistos.add(otro);
    }
  }
  return lista.filter((e, i) => !vistos.has(i)).map((e) => e.id || e.name || e.textContent.trim());
}
