// La página de la demo: arranque, bucle de dibujo y botones. No guarda nada en el navegador: lo elegido va en la dirección.
import { CAMARAS, Escena, LLEGADA, SALIDA } from './escena.js';
import { encoger, peso } from './mallas.js';
import { Cronometro, informe, medirTodo, SITIOS, tarjeta } from './medidor.js';
import { CICLISTAS, ENTORNOS, FPS, GRAFICAS, LUCIDAS, TODAS, TOP } from './mejoras.js';
import { LUCES } from './natural.js';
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
const PRENDAS = { maillot: 'Maillot', claro: 'Turquesa', culote: 'Culote', casco: 'Casco', bici: 'Bici', franja: 'Letras de la bici', zapato: 'Zapatillas' };
const jinete = {
  calidad: pedido.get('ciclista') in CICLISTAS ? pedido.get('ciclista') : 'top',
  colores: Object.fromEntries((pedido.get('colores') ?? '').split(',').map((c) => c.split('-')).filter(([k, c]) => k in PRENDAS && /^[0-9a-f]{6}$/.test(c)).map(([k, c]) => [k, `#${c}`])),
};
const tiempo = { hora: pedido.get('luz') === 'tarde' ? 'tarde' : 'manana', llueve: pedido.get('lluvia') === 'si' };
/** Lo que Jonathan ya ha dicho que no puede faltar: la hierba. Si la puntúa, manda su nota. */
const SABIDAS = { genera: 3 };
/** Las notas de quien mira, en el orden de LUCIDAS: un número por efecto, y 0 el que falta. */
const notas = Object.fromEntries([...(pedido.get('notas') ?? '')].map((n, k) => [LUCIDAS[k], Number(n)]).filter(([id, n]) => id && n >= 1 && n <= 3));

function direccion({ pone: q = pone, ciclista = jinete.calidad } = {}) {
  const sin = Object.keys(q).filter((id) => !q[id]);
  if (!estado.suena) sin.push('audio');
  if (!encoger.si) sin.push('encoger');
  const d = new URLSearchParams();
  if (sin.length) d.set('sin', sin.join(','));
  if (ritmo.pedido !== 'auto') d.set('fps', ritmo.pedido);
  if (ciclista !== 'top') d.set('ciclista', ciclista);
  if (tiempo.hora !== 'manana') d.set('luz', tiempo.hora);
  if (tiempo.llueve) d.set('lluvia', 'si');
  if (Object.keys(jinete.colores).length) d.set('colores', Object.entries(jinete.colores).map(([k, c]) => `${k}-${c.slice(1)}`).join(','));
  if (Object.keys(notas).length) d.set('notas', LUCIDAS.map((id) => notas[id] ?? 0).join(''));
  return `${location.pathname}${d.size ? `?${d.toString().replaceAll('%2C', ',')}` : ''}`;
}
const enDireccion = () => history.replaceState(null, '', direccion());

function medirLienzo() {
  const lienzo = $('lienzo');
  const puntos = Math.min(devicePixelRatio || 1, 1.5);
  escena.medir(Math.max(8, Math.round(lienzo.clientWidth * puntos)), Math.max(8, Math.round(lienzo.clientHeight * puntos)));
  escena.imagen.medir(ritmo.escala);
}

const boton = (id, texto, donde, alPulsar) => {
  const b = Object.assign(document.createElement('button'), { type: 'button', id, textContent: texto });
  b.addEventListener('click', alPulsar);
  $(donde).append(b);
};
const siguiente = (lista, uno) => lista[(lista.indexOf(uno) + 1) % lista.length];
/** Con qué acabado coincide lo que hay puesto en el entorno, si coincide con alguno. */
const entorno = () => Object.keys(ENTORNOS).find((id) => Object.entries(ENTORNOS[id].pone).every(([m, si]) => pone[m] === si));

function aplicar() {
  escena.poner(pone);
  ritmo.olvidar();
  for (const [id, si] of Object.entries(pone)) $(`m-${id}`).checked = si;
  const cual = entorno();
  $('entorno').textContent = `Entorno: ${cual ? ENTORNOS[cual].nombre.toLowerCase() : 'a tu gusto'}`;
  for (const id of Object.keys(ENTORNOS)) $(`e-${id}`).setAttribute('aria-pressed', String(id === cual));
  enDireccion();
}

const ponerEntorno = (id) => { Object.assign(pone, ENTORNOS[id].pone); aplicar(); };

function vestir(calidad) {
  jinete.calidad = calidad;
  escena.elegirCiclista(calidad);
  ritmo.olvidar();
  $('ciclista').textContent = `Ciclista: ${CICLISTAS[calidad].nombre.toLowerCase()}`;
  for (const id of Object.keys(CICLISTAS)) $(`c-${id}`).setAttribute('aria-pressed', String(id === calidad));
  enDireccion();
}

function contarTiempo() {
  $('luz').textContent = `Luz: ${LUCES[tiempo.hora].nombre.toLowerCase()}`;
  $('lluvia').textContent = `Lluvia: ${tiempo.llueve ? 'sí' : 'no'}`;
}

/** Cambia la hora o la lluvia. Al mover el sol se calculan otra vez todas las sombras: mientras, se espera con el telón echado. */
async function ponerTiempo(hora, llueve) {
  if (escena.horneando || estado.midiendo) return;
  $('telon').classList.add('echado');
  $('espera').textContent = 'Cambiando la luz…';
  estado.quieto = true;
  await new Promise((listo) => { setTimeout(listo, 520); });
  try {
    await escena.ponerTiempo(hora, llueve, (parte) => { $('espera').textContent = `Cambiando la luz, ${Math.round(parte * 100)} %`; });
    Object.assign(tiempo, { hora, llueve });
    $('espera').textContent = '';
  } catch (error) {
    console.error(error);
    $('espera').textContent = 'No ha llegado el cielo nuevo. Mira la conexión y vuelve a pulsar.';
  }
  estado.quieto = false;
  antes = performance.now();
  ritmo.olvidar();
  contarTiempo();
  enDireccion();
  $('telon').classList.remove('echado');
}

function montarCiclista() {
  for (const [id, c] of Object.entries(CICLISTAS)) boton(`c-${id}`, c.nombre, 'ciclistas', () => vestir(id));
  for (const [id, c] of Object.entries(ENTORNOS)) boton(`e-${id}`, c.nombre, 'entornos', () => ponerEntorno(id));
  $('ciclista').addEventListener('click', () => vestir(siguiente(Object.keys(CICLISTAS), jinete.calidad)));
  $('entorno').addEventListener('click', () => ponerEntorno(siguiente(Object.keys(ENTORNOS), entorno())));
  $('luz').addEventListener('click', () => ponerTiempo(tiempo.hora === 'manana' ? 'tarde' : 'manana', tiempo.llueve));
  $('lluvia').addEventListener('click', () => ponerTiempo(tiempo.hora, !tiempo.llueve));
  for (const [id, unidad] of [['vatios', 'W'], ['cadencia', 'rpm']]) {
    $(id).addEventListener('input', () => { estado[id] = Number($(id).value); $(`cuanto-${id}`).textContent = `${$(id).value} ${unidad}`; });
  }
  $('postura').addEventListener('change', () => { estado.postura = $('postura').value; });
  const { quien } = escena.ciclista;
  for (const [k, nombre] of Object.entries(PRENDAS)) {
    const rotulo = document.createElement('label');
    const color = Object.assign(document.createElement('input'), { type: 'color', id: `t-${k}`, value: jinete.colores[k] ?? FABRICA[k] });
    color.addEventListener('input', () => { jinete.colores[k] = color.value; quien.pintarColores(jinete.colores); });
    color.addEventListener('change', enDireccion);
    rotulo.append(color, nombre);
    $('prendas').append(rotulo);
  }
  $('fabrica').addEventListener('click', () => { jinete.colores = {}; quien.pintarColores({}); for (const k of Object.keys(PRENDAS)) $(`t-${k}`).value = FABRICA[k]; enDireccion(); });
  quien.pintarColores(jinete.colores);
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
  $('lista-top').append(...TOP.map(fila));
  $('m-audio').checked = estado.suena;
  $('m-encoger').checked = encoger.si;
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
  $('rapida').addEventListener('click', () => medir(true));
  $('completa').addEventListener('click', () => medir(false));
  $('notar').addEventListener('click', notar);
  $('dejar').addEventListener('click', () => { estado.midiendo = false; });
  $('cerrar').addEventListener('click', () => $('informe').close());
  $('poner-mejor').addEventListener('click', () => { Object.assign(pone, mejor.pone); vestir(mejor.ciclista); aplicar(); $('informe').close(); });
  $('copiar').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText($('texto').value); $('copiar').textContent = 'Copiado'; } catch { $('texto').select(); $('copiar').textContent = 'Pulsa Ctrl+C'; }
  });
  addEventListener('resize', medirLienzo);
}

let mejor = null;

/** Rueda de verdad unos segundos, como al jugar, y cuenta las imágenes. */
function rodarDeVerdad(s, segundos, meta) {
  const suyo = new Ritmo(meta);
  escena.saltar(s);
  escena.imagen.medir(suyo.escala);
  return new Promise((listo) => {
    let [previa, principio, desde, cuantas] = [performance.now(), performance.now(), null, 0];
    const paso = (ahora) => {
      if (!estado.midiendo) { listo({ fps: 0, escala: 1 }); return; }
      if (desde !== null && ahora - desde > segundos * 1000) { listo({ fps: Math.round((cuantas * 1000) / (previa - desde)), escala: suyo.escala }); return; }
      requestAnimationFrame(paso);
      const ms = ahora - previa;
      if (!suyo.toca(ms)) return;
      previa = ahora;
      escena.mover(Math.min(0.1, ms / 1000), { velocidad: 9, pedalea: true });
      crono.empezar();
      escena.pintar();
      crono.acabar();
      if (suyo.imagen(ms, crono.leer())) escena.imagen.medir(suyo.escala);
      // Los primeros segundos se ajusta la nitidez y no cuentan
      if (desde === null && ahora - principio > 5000) desde = ahora;
      else if (desde !== null) cuantas += 1;
    };
    requestAnimationFrame(paso);
  });
}

async function medir(rapida) {
  if (estado.midiendo || escena.horneando) return;
  estado.midiendo = true;
  document.body.classList.add('midiendo');
  sonido.callar();
  const [s, camara] = [escena.s, escena.camara];
  escena.cambiarCamara(0);
  const lienzo = $('lienzo');
  const meta = Number($('meta').value);
  const empieza = performance.now();
  let sale = null;
  try {
    sale = await medirTodo(escena, { rapida, meta, notas: { ...SABIDAS, ...notas }, rodar: rodarDeVerdad, sigue: () => estado.midiendo, avisar: (parte, que) => {
      const queda = parte > 0.08 ? Math.ceil(((performance.now() - empieza) / parte) * (1 - parte) / 60000) : 0;
      $('midiendo').textContent = `Midiendo: ${que} (${Math.round(parte * 100)} %${queda ? `, quedan unos ${queda} min` : ''})`;
    } });
  } catch (error) { console.error(error); $('espera').textContent = `La prueba no ha acabado: ${error.message}`; }
  estado.midiendo = false;
  document.body.classList.remove('midiendo');
  escena.cambiarCamara(camara);
  escena.elegirCiclista(jinete.calidad);
  escena.saltar(s);
  escena.imagen.medir(ritmo.escala);
  aplicar();
  if (estado.suena) sonido.encender();
  antes = performance.now();
  if (!sale) return;
  mejor = sale.elegida;
  $('veredicto').textContent = `${sale.llega ? `A ${sale.meta} FPS llega` : `A ${sale.meta} FPS no llega ni quitando todo lo que pesa`}. Ciclista: ${CICLISTAS[mejor.ciclista].nombre.toLowerCase()}. ${sale.quitadas.length ? `Habría que quitar ${sale.quitadas.length} cosas.` : 'No hay que quitar nada.'}`;
  $('texto').value = informe(sale, gpu, lienzo.width, lienzo.height, `${location.origin}${direccion(mejor)}`);
  $('copiar').textContent = 'Copiar';
  $('informe').showModal();
  $('texto').setSelectionRange(0, 0);
  $('texto').scrollTop = 0;
  $('informe').scrollTop = 0;
}

/** Desde dónde se aprecia mejor cada efecto: metro, cámara. Lo que no está aquí, detrás de la bici y en el pueblo. */
const MIRADOR = { olas: [2300, 2], causticas: [2300, 2], reflejo: [2300, 2], niebla: [2250, 0], altura: [2250, 3], erosion: [1250, 3], dispersion: [1250, 3], nubes: [1250, 0], hdri: [1250, 0], translucida: [1850, 0], rayos: [1850, 0], suaves: [1850, 0], pradera: [1250, 0], genera: [1250, 0], filo: [1850, 0], particulas: [1850, 0] };

/** Enseña los efectos de uno en uno, con y sin, y apunta la nota. */
async function notar() {
  if (estado.midiendo || escena.horneando) return;
  document.body.classList.add('notando');
  const [s, camara, antesPone] = [escena.s, escena.camara, { ...pone }];
  Object.assign(pone, ENTORNOS.top.pone);
  escena.poner(pone);
  for (const [k, id] of LUCIDAS.entries()) {
    const m = TODAS.find((q) => q.id === id);
    const [donde, cam] = MIRADOR[id] ?? [880, 0];
    escena.cambiarCamara(cam);
    escena.saltar(donde);
    $('cual').textContent = `${k + 1} de ${LUCIDAS.length}. ${m.nombre}`;
    $('que-hace').textContent = m.texto;
    let con = true;
    const contar = () => { $('sin').textContent = con ? 'Verlo sin él' : 'Verlo con él'; $('ahora').textContent = con ? 'Lo estás viendo puesto' : 'Lo estás viendo quitado'; };
    contar();
    for (const n of [1, 2, 3]) $(`nota-${n}`).setAttribute('aria-pressed', String(notas[id] === n));
    const responde = await new Promise((listo) => {
      $('sin').onclick = () => { con = !con; escena.poner({ ...pone, [id]: con }); ritmo.olvidar(); contar(); };
      for (const n of [1, 2, 3]) $(`nota-${n}`).onclick = () => listo(n);
      $('saltar').onclick = () => listo(0);
      $('acabar').onclick = () => listo(null);
    });
    if (!con) escena.poner(pone);
    if (responde === null) break;
    if (responde) { notas[id] = responde; enDireccion(); }
  }
  document.body.classList.remove('notando');
  Object.assign(pone, antesPone);
  escena.cambiarCamara(camara);
  escena.saltar(s);
  aplicar();
  contarNotas();
}

const contarNotas = () => { const n = Object.keys(notas).length; $('cuantas-notas').textContent = n ? `Llevas ${n} de ${LUCIDAS.length} notas. Van en la dirección de la página: guárdala en favoritos para no perderlas.` : 'Sin notas, la prueba se guía por cuánto cambia la imagen al quitar cada cosa.'; };

let antes = 0;
let anotado = 0;
let trabajo = null;

function rodar(dt) {
  const quiere = estado.pausa ? 0 : estado.quiere;
  // Al pausar se deja rodar hasta parar, con la rueda libre sonando
  estado.velocidad += Math.max(-dt * 2.5, Math.min(dt * 2, quiere - estado.velocidad));
  const pedalea = !estado.pausa && estado.velocidad > 0.2 && estado.postura !== 'quieto' && estado.vatios > 0 && estado.cadencia > 0;
  escena.mover(dt, { velocidad: estado.velocidad, pedalea, cadencia: estado.cadencia, vatios: estado.vatios, ...postura() });
  sonido.mover({ velocidad: estado.velocidad, pedalea, cadencia: estado.cadencia, llueve: tiempo.llueve, rio: escena.aguaCerca?.d ?? 200 });
  $('telon').classList.toggle('echado', escena.s > LLEGADA - estado.velocidad * 0.6);
  if (escena.s > LLEGADA) escena.saltar(SALIDA);
}

function cuadro(ahora) {
  requestAnimationFrame(cuadro);
  if (estado.midiendo || estado.quieto || !estado.rueda) return;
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
  $('lienzo').addEventListener('webglcontextlost', () => fallo('La tarjeta gráfica ha dicho basta. Recarga la página y prueba con el entorno en «Cutre».'));
  await escena.montar((parte, texto) => { $('barra').value = parte; $('que').textContent = texto; });
  montarBotones();
  $('peso').textContent = `Formas: ${cifra(peso.ahora / 1048576)} MB${encoger.si ? `, en vez de ${cifra(peso.sinEncoger / 1048576)}` : ''}`;
  medirLienzo();
  aplicar();
  vestir(jinete.calidad);
  contarTiempo();
  contarNotas();
  if (tiempo.hora !== 'manana' || tiempo.llueve) { $('que').textContent = 'Poniendo la luz'; await escena.ponerTiempo(tiempo.hora, tiempo.llueve, (parte) => { $('barra').value = 0.9 + 0.1 * parte; }); }
  $('que').textContent = 'Preparando la primera imagen';
  escena.mover(0, { velocidad: 0, pedalea: false });
  escena.pintar();
  globalThis.demo = { escena, ritmo, estado, pone, aplicar, medirTodo, informe, peso, sitios: SITIOS };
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
