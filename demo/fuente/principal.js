// La página de la demo: arranque, bucle de dibujo y botones. No guarda nada en el navegador: lo elegido va en la dirección.
import { CAMARAS, Escena, LLEGADA, SALIDA } from './escena.js';
import { encoger, peso } from './mallas.js';
import { Cronometro, informe, medirTodo, tarjeta } from './medidor.js';
import { CALIDADES, CONJUNTOS, ESTILOS, FPS, GRAFICAS, TODAS } from './mejoras.js';
import { FABRICA } from './pinturas.js';
import { Ritmo } from './ritmo.js';
import { Sonido } from './sonido.js';

const $ = (id) => document.getElementById(id);
const pedido = new URLSearchParams(location.search);
const quitadas = new Set((pedido.get('sin') ?? '').split(',').filter(Boolean));
const pone = Object.fromEntries(TODAS.filter((m) => m.como === 'vivo').map((m) => [m.id, !quitadas.has(m.id)]));
const cifra = (n, d = 1) => n.toFixed(d).replace('.', ',');

const ritmo = new Ritmo(['60', '30'].includes(pedido.get('fps')) ? Number(pedido.get('fps')) : 'auto');
const sonido = new Sonido();
let escena;
let crono;
let gpu;
const estado = { rueda: false, pausa: false, midiendo: false, velocidad: 0, quiere: 28 / 3.6, suena: !quitadas.has('audio'), vatios: 180, cadencia: 85, postura: 'auto' };
/** Las prendas que se pueden pintar. */
const PRENDAS = { maillot: 'Maillot', claro: 'Pecho', franja: 'Franjas', culote: 'Culote', casco: 'Casco', bici: 'Bici', zapato: 'Zapatillas' };
const jinete = {
  estilo: pedido.get('ciclista') in ESTILOS ? pedido.get('ciclista') : 'madera',
  calidad: pedido.get('calidad') in CALIDADES ? pedido.get('calidad') : 'alta',
  colores: Object.fromEntries((pedido.get('colores') ?? '').split(',').map((c) => c.split('-')).filter(([k, c]) => k in PRENDAS && /^[0-9a-f]{6}$/.test(c)).map(([k, c]) => [k, `#${c}`])),
};

function enDireccion() {
  const sin = Object.keys(pone).filter((id) => !pone[id]);
  if (!estado.suena) sin.push('audio');
  if (!encoger.si) sin.push('encoger');
  const q = new URLSearchParams();
  if (sin.length) q.set('sin', sin.join(','));
  if (ritmo.pedido !== 'auto') q.set('fps', ritmo.pedido);
  if (jinete.estilo !== 'madera') q.set('ciclista', jinete.estilo);
  if (jinete.calidad !== 'alta') q.set('calidad', jinete.calidad);
  if (Object.keys(jinete.colores).length) q.set('colores', Object.entries(jinete.colores).map(([k, c]) => `${k}-${c.slice(1)}`).join(','));
  history.replaceState(null, '', `${location.pathname}${q.size ? `?${q}` : ''}`);
}

function medirLienzo() {
  const lienzo = $('lienzo');
  const puntos = Math.min(devicePixelRatio || 1, 1.5);
  escena.medir(Math.max(8, Math.round(lienzo.clientWidth * puntos)), Math.max(8, Math.round(lienzo.clientHeight * puntos)));
  escena.imagen.medir(ritmo.escala);
}

function aplicar() {
  escena.poner(pone);
  ritmo.olvidar();
  for (const [id, si] of Object.entries(pone)) $(`m-${id}`).checked = si;
  const igual = (c) => Object.entries(c.pone).every(([id, si]) => pone[id] === si);
  for (const [id, c] of Object.entries(CONJUNTOS)) $(`c-${id}`).setAttribute('aria-pressed', String(igual(c)));
  enDireccion();
}

/** Los botones y los colores, según el ciclista que se ve. */
function contarCiclista() {
  $('ciclista').textContent = `Ciclista: ${ESTILOS[jinete.estilo].toLowerCase()}`;
  for (const id of Object.keys(ESTILOS)) $(`e-${id}`).setAttribute('aria-pressed', String(id === jinete.estilo));
  for (const id of Object.keys(CALIDADES)) $(`q-${id}`).setAttribute('aria-pressed', String(id === jinete.calidad));
  const madera = jinete.estilo === 'madera';
  $('colores').hidden = madera;
  $('sin-colores').hidden = !madera;
  if (!madera) for (const k of Object.keys(PRENDAS)) $(`t-${k}`).value = jinete.colores[k] ?? FABRICA[jinete.estilo][k];
}

/** Cambia de ciclista o de calidad sin parar de rodar. Hasta que llega lo nuevo, sigue el de antes. */
async function vestir(estilo, calidad = jinete.calidad) {
  $('espera').textContent = 'Trayendo al ciclista…';
  $('ciclista').textContent = 'Ciclista: un momento…';
  try {
    if (!await escena.elegir(estilo, calidad)) return;
    Object.assign(jinete, { estilo, calidad });
    escena.ciclista.nuevo?.pintarColores(jinete.colores);
    $('espera').textContent = '';
    ritmo.olvidar();
    enDireccion();
  } catch (error) {
    console.error(error);
    $('espera').textContent = 'No ha llegado el ciclista. Mira la conexión y vuelve a pulsar.';
  }
  contarCiclista();
}

function montarCiclista() {
  const boton = (id, texto, donde, alPulsar) => {
    const b = Object.assign(document.createElement('button'), { type: 'button', id, textContent: texto });
    b.addEventListener('click', alPulsar);
    $(donde).append(b);
  };
  for (const [id, nombre] of Object.entries(ESTILOS)) boton(`e-${id}`, nombre, 'estilos', () => vestir(id));
  for (const [id, c] of Object.entries(CALIDADES)) boton(`q-${id}`, c.nombre, 'calidades', async () => { Object.assign(pone, c.pone); await vestir(jinete.estilo, id); aplicar(); });
  const estilos = Object.keys(ESTILOS);
  $('ciclista').addEventListener('click', () => vestir(estilos[(estilos.indexOf(jinete.estilo) + 1) % estilos.length]));
  for (const [id, unidad] of [['vatios', 'W'], ['cadencia', 'rpm']]) {
    $(id).addEventListener('input', () => { estado[id] = Number($(id).value); $(`cuanto-${id}`).textContent = `${$(id).value} ${unidad}`; });
  }
  $('postura').addEventListener('change', () => { estado.postura = $('postura').value; });
  for (const [k, nombre] of Object.entries(PRENDAS)) {
    const rotulo = document.createElement('label');
    const color = Object.assign(document.createElement('input'), { type: 'color', id: `t-${k}` });
    color.addEventListener('input', () => { jinete.colores[k] = color.value; escena.ciclista.nuevo.pintarColores(jinete.colores); });
    color.addEventListener('change', enDireccion);
    rotulo.append(color, nombre);
    $('prendas').append(rotulo);
  }
  $('fabrica').addEventListener('click', () => { jinete.colores = {}; escena.ciclista.nuevo.pintarColores({}); enDireccion(); contarCiclista(); });
  contarCiclista();
}

/** Cómo va encima de la bici. En automático lo deciden los vatios, la cadencia y la velocidad. */
function postura() {
  const { vatios, cadencia, velocidad, postura: cual } = estado;
  if (cual !== 'auto') return { dePie: cual === 'pie', bajo: cual === 'bajo' };
  return { dePie: vatios >= 320 || (vatios >= 230 && cadencia < 62), bajo: velocidad > 45 / 3.6 && vatios < 60 };
}

function fila(m) {
  const li = document.createElement('li');
  const rotulo = document.createElement('label');
  const textos = document.createElement('span');
  const [nombre, texto] = [document.createElement('b'), document.createElement('small')];
  nombre.textContent = m.nombre;
  texto.textContent = m.texto;
  textos.append(nombre, texto);
  if (m.como === 'siempre') {
    const marca = document.createElement('i');
    marca.textContent = 'Va dentro';
    rotulo.append(textos, marca);
  } else {
    const caja = document.createElement('input');
    Object.assign(caja, { type: 'checkbox', id: `m-${m.id}` });
    caja.setAttribute('role', 'switch');
    caja.addEventListener('change', () => {
      if (m.como === 'vivo') { pone[m.id] = caja.checked; aplicar(); }
      if (m.como === 'sonido') { estado.suena = caja.checked; if (estado.suena && estado.rueda) sonido.encender(); else sonido.callar(); enDireccion(); }
      if (m.como === 'cargar') { encoger.si = caja.checked; enDireccion(); location.reload(); }
    });
    rotulo.append(textos, caja);
  }
  li.append(rotulo);
  return li;
}

function montarBotones() {
  montarCiclista();
  $('lista-fps').append(...FPS.map(fila));
  $('lista-graficas').append(...GRAFICAS.map(fila));
  $('m-audio').checked = estado.suena;
  $('m-encoger').checked = encoger.si;
  for (const [id, c] of Object.entries(CONJUNTOS)) {
    const b = document.createElement('button');
    Object.assign(b, { type: 'button', id: `c-${id}`, textContent: c.nombre, title: c.texto });
    b.addEventListener('click', () => { Object.assign(pone, c.pone); aplicar(); });
    $('conjuntos').append(b);
  }
  $('camara').addEventListener('click', () => { $('camara').textContent = `Cámara: ${escena.cambiarCamara() && CAMARAS[escena.camara]}`; });
  $('pausa').addEventListener('click', () => { estado.pausa = !estado.pausa; $('pausa').textContent = estado.pausa ? 'Seguir' : 'Pausar'; });
  $('velocidad').addEventListener('input', () => { estado.quiere = Number($('velocidad').value) / 3.6; $('cuanto').textContent = `${$('velocidad').value} km/h`; });
  $('tope').value = String(ritmo.pedido);
  $('tope').addEventListener('change', () => { ritmo.pedir($('tope').value === 'auto' ? 'auto' : Number($('tope').value)); escena.imagen.medir(ritmo.escala); enDireccion(); });
  $('abrir').addEventListener('click', () => {
    const abierto = document.body.classList.toggle('con-panel');
    $('abrir').textContent = abierto ? 'Ocultar ajustes' : 'Ver ajustes';
    $('abrir').setAttribute('aria-expanded', String(abierto));
  });
  $('entera').addEventListener('click', () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.(); });
  $('medir').addEventListener('click', medir);
  $('dejar').addEventListener('click', () => { estado.midiendo = false; });
  $('cerrar').addEventListener('click', () => $('informe').close());
  $('copiar').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText($('texto').value); $('copiar').textContent = 'Copiado'; } catch { $('texto').select(); $('copiar').textContent = 'Pulsa Ctrl+C'; }
  });
  addEventListener('resize', medirLienzo);
}

async function medir() {
  if (estado.midiendo) return;
  estado.midiendo = true;
  document.body.classList.add('midiendo');
  sonido.callar();
  const [s, camara] = [escena.s, escena.camara];
  escena.cambiarCamara(0);
  const lienzo = $('lienzo');
  await escena.elegir('madera', 'alta');
  let sale = null;
  try {
    sale = await medirTodo(escena, { sigue: () => estado.midiendo, avisar: (parte, nombre) => { $('midiendo').textContent = `Midiendo: ${nombre} (${Math.round(parte * 100)} %)`; } });
  } catch (error) { console.error(error); $('espera').textContent = `La medida no ha acabado: ${error.message}`; }
  const [ancho, alto] = [lienzo.width, lienzo.height];
  estado.midiendo = false;
  document.body.classList.remove('midiendo');
  escena.cambiarCamara(camara);
  await vestir(jinete.estilo, jinete.calidad);
  escena.saltar(s);
  escena.imagen.medir(ritmo.escala);
  aplicar();
  if (estado.suena) sonido.encender();
  antes = performance.now();
  if (!sale) return;
  $('texto').value = informe(sale, gpu, ancho, alto);
  $('copiar').textContent = 'Copiar';
  $('informe').showModal();
}

let antes = 0;
let anotado = 0;
let trabajo = null;

function rodar(dt) {
  const quiere = estado.pausa ? 0 : estado.quiere;
  // Al pausar se deja rodar hasta parar, con la rueda libre sonando
  estado.velocidad += Math.max(-dt * 2.5, Math.min(dt * 2, quiere - estado.velocidad));
  const pedalea = !estado.pausa && estado.velocidad > 0.2 && estado.postura !== 'quieto' && estado.vatios > 0 && estado.cadencia > 0;
  escena.mover(dt, { velocidad: estado.velocidad, pedalea, cadencia: estado.cadencia, vatios: estado.vatios, ...postura() });
  sonido.mover({ velocidad: estado.velocidad, pedalea, rio: escena.aguaCerca?.d ?? 200 });
  $('telon').classList.toggle('echado', escena.s > LLEGADA - estado.velocidad * 0.6);
  if (escena.s > LLEGADA) escena.saltar(SALIDA);
}

function cuadro(ahora) {
  requestAnimationFrame(cuadro);
  if (estado.midiendo || !estado.rueda) return;
  const ms = ahora - antes;
  if (!ritmo.toca(ms)) return;
  antes = ahora;
  rodar(Math.min(0.1, ms / 1000));
  crono.empezar();
  escena.pintar();
  crono.acabar();
  const suyo = crono.leer();
  trabajo = suyo ?? trabajo;
  if (ritmo.imagen(ms, suyo)) escena.imagen.medir(ritmo.escala);
  if (ahora - anotado > 500) {
    anotado = ahora;
    $('fps').textContent = ritmo.imagenes || '…';
    $('detalle').textContent = [`Tope ${ritmo.tope}`, `puntos al ${Math.round(ritmo.escala * 100)} %`, trabajo !== null && `gráfica ${cifra(trabajo)} ms`].filter(Boolean).join(' · ');
    $('cuentas').textContent = `${cifra(escena.cuentas.triangulos / 1e6, 2)} millones de triángulos · ${escena.cuentas.llamadas} pedidos`;
  }
}

async function arrancar() {
  encoger.si = !quitadas.has('encoger');
  escena = new Escena($('lienzo'));
  const gl = escena.pintor.getContext();
  gpu = tarjeta(gl);
  $('tarjeta').textContent = gpu.nombre;
  $('tarjeta').title = gpu.larga;
  $('aviso').hidden = !gpu.porCuentas;
  crono = new Cronometro(gl);
  $('lienzo').addEventListener('webglcontextlost', () => fallo('La tarjeta gráfica ha dicho basta. Recarga la página y prueba con «Ligero».'));
  await escena.montar((parte, texto) => { $('barra').value = parte; $('que').textContent = texto; });
  montarBotones();
  $('peso').textContent = `Formas: ${cifra(peso.ahora / 1048576)} MB${encoger.si ? `, en vez de ${cifra(peso.sinEncoger / 1048576)}` : ''}`;
  medirLienzo();
  aplicar();
  if (jinete.estilo !== 'madera' || jinete.calidad !== 'alta') { $('que').textContent = 'Trayendo al ciclista'; await vestir(jinete.estilo); }
  $('que').textContent = 'Preparando la primera imagen';
  escena.mover(0, { velocidad: 0, pedalea: false });
  escena.pintar();
  globalThis.demo = { escena, ritmo, estado, pone, aplicar, medirTodo, peso };
  $('barra').hidden = true;
  $('que').textContent = 'Listo. Rueda sola, sin rodillo.';
  $('rodar').hidden = false;
  $('rodar').focus();
  $('rodar').addEventListener('click', () => {
    document.body.classList.remove('de-entrada');
    if (matchMedia('(min-width: 900px)').matches) $('abrir').click();
    if (estado.suena) sonido.encender();
    estado.rueda = true;
    antes = performance.now();
    requestAnimationFrame(cuadro);
  });
}

function fallo(texto) {
  document.body.classList.add('de-entrada');
  estado.rueda = false;
  $('rodar').hidden = true;
  $('barra').hidden = true;
  $('que').textContent = texto;
}

arrancar().catch((error) => { console.error(error); fallo(`No arranca: ${error.message}`); });
