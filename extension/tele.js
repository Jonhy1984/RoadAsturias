// En cualquier página: mientras se rueda en RoadAsturias, sus datos encima de lo que se ve. Sin salida en marcha no pinta nada.
// Va en la capa de arriba del todo del navegador (popover), que es lo único que se ve sobre un vídeo a pantalla completa.
const TAPA = [0.35, 0.55, 0.75, 0.9]; // lo que tapan los cuadros, de más transparente a menos
const CALLADA = 10000; // milisegundos sin noticias: RoadAsturias dice algo cada cuatro segundos
const MINIMO = [640, 340]; // en ventanitas no se pinta

let puerto = null;
let activa = false;
let datos = {};
let llego = 0; // cuándo se supo algo por última vez
let despierta = null;
let pantalla = null; // lo pintado, cuando hace falta

const crear = (etiqueta, clase = '', ...dentro) => { const n = document.createElement(etiqueta); n.className = clase; n.append(...dentro); return n; };
const escribir = (nodo, texto) => { if (nodo.textContent !== texto) nodo.textContent = texto; };

function montar() {
  const ancla = document.createElement('div');
  ancla.popover = 'manual';
  // En la propia etiqueta y con prisa, para que el estilo de la página no lo descoloque
  for (const [que, valor] of Object.entries({ position: 'fixed', inset: '0', width: '100vw', height: '100vh', 'max-width': 'none', 'max-height': 'none', margin: '0', padding: '0', border: '0', background: 'transparent', overflow: 'hidden', 'pointer-events': 'none', opacity: '1', visibility: 'visible', transform: 'none', filter: 'none', 'z-index': '2147483647' })) ancla.style.setProperty(que, valor, 'important');
  const sombra = ancla.attachShadow({ mode: 'closed' }); // la página no puede leer lo que hay dentro
  const hoja = new CSSStyleSheet();
  hoja.replaceSync(ESTILO);
  sombra.adoptedStyleSheets = [hoja];

  const p = { ancla };
  const boton = (texto, orden, clase = '') => { const b = crear('button', clase, texto); b.dataset.orden = orden; return b; };
  const cifra = (nombre, unidad) => { p[nombre] = crear('b'); return crear('div', '', p[nombre], ' ', crear('small', '', unidad)); };
  Object.assign(p, {
    objetivo: crear('b'), vatios: crear('div', 'vatios'), nombre: crear('small'), queda: crear('b'), hecho: crear('i', 'hecho'),
    numero: crear('b'), viene: crear('small'), texto: crear('div'), ir: boton('Volver a RoadAsturias', 'ir'), quitar: boton('Cerrar', 'quitar'),
    termina: crear('b'), lista: crear('div'), tiempo: crear('b'), pausar: boton('Pausar', 'pausar'), seguir: boton('Seguir', 'seguir'), parar: boton('Parar', 'parar', 'parar'), cristal: boton('', 'cristal', 'cristal'),
    barras: document.createElementNS('http://www.w3.org/2000/svg', 'svg'), pasado: crear('i', 'pasado'),
  });
  p.cristal.append(crear('i'));
  p.cristal.title = 'Más o menos transparente';
  p.barras.setAttribute('viewBox', '0 0 1000 100');
  p.barras.setAttribute('preserveAspectRatio', 'none');
  p.cajaObjetivo = crear('div', 'objetivo', crear('small', '', 'Objetivo'), p.objetivo);
  p.cajaQueda = crear('div', 'queda', p.nombre, p.queda);
  p.centro = crear('div', 'caja centro', p.cajaObjetivo, p.vatios, p.cajaQueda, p.hecho);
  p.cuenta = crear('div', 'caja cuenta', p.numero, p.viene);
  p.recado = crear('div', 'caja recado', p.texto, p.ir, p.quitar);
  p.pasos = crear('div', 'caja lado pasos', crear('div', 'linea', crear('small', '', 'Termina en'), p.termina), p.lista);
  const cifras = [cifra('cadencia', 'rpm'), cifra('pulso', 'ppm'), cifra('media', 'media'), cifra('normalizada', 'norm.'), cifra('marcha', 'marcha'), cifra('piernas', 'izq/der')];
  p.datos = crear('div', 'caja lado datos', crear('div', 'cifras', ...cifras), crear('div', 'linea', crear('small', '', 'Tiempo'), p.tiempo), crear('div', 'botones', p.pausar, p.seguir, p.parar, p.cristal));
  p.tira = crear('div', 'caja tira', p.barras, p.pasado);
  p.todo = crear('div', 'todo', p.centro, p.cuenta, p.recado, p.tira, p.pasos, p.datos);
  sombra.append(p.todo);

  chrome.storage.local.get('tapa').then(({ tapa }) => ponerTapa(tapa));
  ponerLetra();
  return p;
}

/** La misma letra que el juego. Va leída como datos, para que no la bloqueen las normas de la página. Si aun así no se deja, la de siempre. */
async function ponerLetra() {
  try {
    if ([...document.fonts].some((f) => f.family === 'RoadAsturias')) return;
    const letra = new FontFace('RoadAsturias', await (await fetch(chrome.runtime.getURL('baloo-2.woff2'))).arrayBuffer(), { weight: '400 800' });
    document.fonts.add(await letra.load());
  } catch { /* se lee igual */ }
}

const ponerTapa = (tapa) => pantalla?.todo.style.setProperty('--tapa', TAPA.includes(tapa) ? tapa : TAPA[1]);

/**
 * Los botones se miran por el sitio donde se pulsa, y antes que nadie: a pantalla completa Chrome no deja pulsar nada que no sea el propio vídeo.
 * Así, además, el reproductor no se entera y no se para.
 */
function mirarBotones(evento) {
  if (!pantalla || !evento.isTrusted) return;
  const { clientX: x, clientY: y } = evento.changedTouches?.[0] ?? evento;
  const suyo = [...pantalla.todo.querySelectorAll('button')].find((b) => { const c = b.getBoundingClientRect(); return c.width && x >= c.left && x <= c.right && y >= c.top && y <= c.bottom; });
  if (!suyo) return;
  evento.stopImmediatePropagation();
  if (evento.type === 'mousedown') evento.preventDefault(); // ni quitarle el teclado
  if (evento.type === 'click' && !suyo.disabled) pulsar(suyo.dataset.orden);
}

function pulsar(orden) {
  if (orden === 'cristal') {
    chrome.storage.local.get('tapa').then(({ tapa = TAPA[1] }) => {
      const nueva = TAPA[(TAPA.indexOf(tapa) + 1) % TAPA.length];
      chrome.storage.local.set({ tapa: nueva });
      ponerTapa(nueva);
    });
  } else if (orden === 'quitar') quitar();
  else if (orden === 'ir') {
    conectar();
    puerto?.postMessage({ orden });
    if (!activa) quitar();
  } else if (orden) puerto?.postMessage({ orden });
}

/** Lo pone encima de todo. Al entrar o salir de pantalla completa hay que volver a hacerlo. */
function subir() {
  const { ancla } = pantalla;
  if (!ancla.isConnected) document.documentElement.append(ancla);
  if (ancla.matches(':popover-open')) ancla.hidePopover();
  ancla.showPopover();
}

function quitar() {
  pantalla?.ancla.remove();
  pantalla = null;
}

function pintarLista({ grupos, mas }) {
  const texto = JSON.stringify([grupos, mas]);
  if (pantalla.pintada === texto) return;
  pantalla.pintada = texto;
  pantalla.lista.replaceChildren(...grupos.map(({ veces, pasos }) => crear('div', veces > 1 ? 'grupo series' : 'grupo',
    ...(veces > 1 ? [crear('span', 'veces', `${veces} ×`)] : []),
    crear('div', '', ...pasos.map(({ tiempo, vatios, color, ahora }) => crear('div', `paso ${color}${ahora ? ' ahora' : ''}`, crear('span', '', tiempo), crear('b', '', vatios)))))),
  ...(mas ? [crear('div', 'mas', `+${mas} más`)] : []));
}

function pintarTira(dibujo) {
  if (pantalla.dibujada === dibujo) return;
  pantalla.dibujada = dibujo;
  pantalla.barras.replaceChildren(...dibujo.map(([a, b, desde, hasta, color]) => {
    const barra = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    barra.setAttribute('class', color);
    barra.setAttribute('d', `M${a * 1000} 100V${100 - desde * 95}L${Math.max(a * 1000 + 0.5, b * 1000 - 0.7)} ${100 - hasta * 95}V100Z`);
    return barra;
  }));
}

function recado(texto, { corte = false, volver = false, cerrar = false } = {}) {
  const p = pantalla;
  p.recado.hidden = !texto;
  p.recado.classList.toggle('corte', corte);
  escribir(p.texto, texto ?? '');
  p.ir.hidden = !volver;
  p.quitar.hidden = !cerrar;
}

function pintar() {
  if (innerWidth < MINIMO[0] || innerHeight < MINIMO[1]) { quitar(); return; }
  const nueva = !pantalla;
  pantalla ??= montar();
  const p = pantalla;
  const { estado, entreno, aviso } = datos;
  const parada = estado === 'parada';
  p.centro.hidden = p.datos.hidden = parada;
  p.pasos.hidden = p.tira.hidden = p.cajaObjetivo.hidden = p.cajaQueda.hidden = p.hecho.hidden = parada || !entreno;
  p.centro.classList.toggle('solo', !entreno);
  p.todo.classList.toggle('con-tira', !parada && Boolean(entreno));
  for (const cual of ['vatios', 'cadencia', 'pulso', 'media', 'normalizada', 'marcha', 'piernas', 'tiempo']) escribir(p[cual], datos[cual] ?? '');
  for (const cual of ['marcha', 'piernas']) p[cual].parentElement.hidden = datos[cual] === null;
  p.pausar.hidden = estado !== 'en marcha';
  p.seguir.hidden = estado !== 'pausada';
  p.seguir.disabled = !datos.puedeSeguir;
  const cuenta = !parada && entreno?.cuenta;
  p.cuenta.hidden = !cuenta;
  if (cuenta) { escribir(p.numero, cuenta.numero); escribir(p.viene, cuenta.viene); }
  if (entreno) {
    p.cajaObjetivo.className = `objetivo ${entreno.color}`;
    for (const cual of ['objetivo', 'nombre', 'queda']) escribir(p[cual], entreno[cual]);
    escribir(p.termina, entreno.termina ?? 'Hecho');
    p.hecho.style.width = entreno.parte;
    pintarLista(entreno);
    if (datos.dibujo) pintarTira(datos.dibujo);
    p.pasado.style.width = `${entreno.hecho * 100}%`;
  }
  if (parada) recado(datos.perdida ? aviso.texto : /parada/.test(aviso?.texto) ? aviso.texto : `Salida parada. ${aviso?.texto ?? ''}`.trim(), { corte: aviso?.tipo === 'corte', volver: true, cerrar: true });
  else recado(aviso?.texto || entreno?.pista || (estado === 'pausada' ? 'En pausa.' : ''), { corte: aviso?.tipo === 'corte', volver: aviso?.tipo === 'corte' });
  if (nueva || !p.ancla.isConnected) subir();
}

/** Que no se apague la pantalla: RoadAsturias solo puede pedirlo mientras está a la vista. */
async function noDormir() {
  if (despierta && !despierta.released) return;
  try { despierta = await navigator.wakeLock?.request('screen'); } catch { /* esta página no deja */ }
}

// ---------- Con la extensión ----------

function conectar() {
  if (puerto) return;
  try { puerto = chrome.runtime.connect({ name: 'tele' }); } catch { quitar(); return; } // han quitado la extensión
  llego = Date.now();
  puerto.onMessage.addListener((mensaje) => {
    llego = Date.now();
    if (mensaje.perdida) {
      if (!pantalla) return;
      datos = { estado: 'parada', perdida: true, aviso: { tipo: 'corte', texto: 'Se ha perdido la página de RoadAsturias. Mira el rodillo.' } };
    } else datos = { ...datos, ...mensaje.datos };
    pintar();
    if (datos.estado !== 'parada') noDormir();
  });
  puerto.onDisconnect.addListener(() => { puerto = null; setTimeout(mirar, 300); });
}

/** Un reproductor metido en un recuadro pinta los suyos él, solo cuando se pone a pantalla completa; entonces la página de fuera los quita. */
function meToca() {
  if (document.visibilityState !== 'visible') return false;
  return window === top ? document.fullscreenElement?.tagName !== 'IFRAME' : Boolean(document.fullscreenElement);
}

/** Solo hay que estar al tanto con una salida en marcha y la página a la vista. */
function mirar() {
  if (activa && meToca()) conectar();
  else if (!meToca()) {
    puerto?.disconnect();
    puerto = null;
    datos = {};
    quitar();
  }
}

if (document.contentType === 'text/html') {
  chrome.storage.local.get('activa').then((guardado) => { activa = Boolean(guardado.activa); mirar(); });
  chrome.storage.onChanged.addListener(({ activa: cambio }) => { if (cambio) { activa = Boolean(cambio.newValue); mirar(); } });
  document.addEventListener('visibilitychange', mirar);
  addEventListener('pageshow', mirar);
  addEventListener('resize', () => { if (puerto && datos.estado) pintar(); });
  document.addEventListener('fullscreenchange', () => { mirar(); if (pantalla) subir(); });
  for (const tipo of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click', 'dblclick', 'touchstart', 'touchend']) addEventListener(tipo, mirarBotones, { capture: true, passive: false });
  setInterval(() => {
    if (pantalla && datos.estado && datos.estado !== 'parada' && Date.now() - llego > CALLADA) recado('RoadAsturias no contesta. Vuelve a su página y mira el rodillo.', { corte: true, volver: true });
  }, 1000);
}
