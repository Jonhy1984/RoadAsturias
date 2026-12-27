// La pantalla de La grupeta: a quién llamas, la ficha de cada uno, tus fallos y cómo quieres que te acompañen.
import { guardarEnDrive } from '../app.js';
import { alIr, pantalla } from '../pantallas.js';
import { perfilActual } from '../perfiles/almacen.js';
import { ajustar, ajustes } from './ajustes.js';
import { probarClave } from './claude.js';
import { COMPANEROS, companero, nombres, retratoDe } from './companeros.js';
import { cambiarCuaderno, corregirNota, cuadernoDe, fallosDe, fichaDe, NO_APUNTA } from './cuaderno.js';
import { cuentaClaude, enDolares, gastar, guardarClave, limpiarClave, quitarClave } from './cuenta.js';
import { grupeta } from './grupeta.js';
import { listaDeFallos, textoResultado } from './panel.js';

const $ = (id) => document.getElementById(id);
const persona = () => perfilActual()?.nombre;
const crear = (que, datos = {}, ...dentro) => { const e = Object.assign(document.createElement(que), datos); e.append(...dentro); return e; };
const elegidos = new Set();

// ---------- La agenda ----------

$('companeros').append(...COMPANEROS.map((c) => {
  const elegir = crear('button', { type: 'button', className: 'companero' },
    crear('img', { src: retratoDe(c.id), alt: '' }), crear('strong', { textContent: c.nombre }), crear('small', { textContent: c.resumen }));
  elegir.dataset.id = c.id;
  elegir.setAttribute('aria-pressed', false);
  elegir.addEventListener('click', () => {
    if (!elegidos.delete(c.id)) elegidos.add(c.id);
    if (elegidos.size > 3) elegidos.delete([...elegidos][0]); // más de tres a la vez no hay quien los siga
    pintarElegidos();
  });
  const ficha = crear('button', { type: 'button', className: 'discreto', textContent: 'Su ficha' });
  ficha.setAttribute('aria-label', `La ficha de ${c.nombre}`);
  ficha.addEventListener('click', () => abrirFicha(c.id));
  return crear('li', {}, elegir, ficha);
}));

function pintarElegidos() {
  for (const boton of $('companeros').querySelectorAll('.companero')) boton.setAttribute('aria-pressed', elegidos.has(boton.dataset.id));
  const quienes = [...elegidos];
  $('grupeta-elegidos').textContent = quienes.length === 0 ? 'Elige a quién llamas: a uno, o hasta tres a la vez.'
    : quienes.includes(NO_APUNTA) ? 'Con Grace, lo que cuentes no se guarda.' : `Te enseñan: ${quienes.map((id) => companero(id).enseña.toLowerCase()).join(', ')}.`;
  $('grupeta-llamar').disabled = !quienes.length;
  $('grupeta-llamar').textContent = quienes.length ? `Llamar a ${nombres(quienes)}` : 'Llamar';
}
$('grupeta-llamar').addEventListener('click', () => grupeta.llamar([...elegidos]));

function pintarResultado() {
  const { resultado, charla, porApuntar } = grupeta;
  const hablando = charla.viva && grupeta.porTelefono;
  document.body.classList.toggle('al-telefono', hablando);
  const suyo = resultado?.porTelefono !== false ? resultado : null;
  $('grupeta-resultado').hidden = hablando || !(suyo || porApuntar);
  $('grupeta-resultado-nota').textContent = suyo ? textoResultado(suyo) : 'Mirando qué se puede mejorar…';
  $('grupeta-resultado-lista').replaceChildren(...listaDeFallos(suyo?.fallos ?? []));
  $('grupeta-otra-vez').hidden = !suyo?.pega;
}
let mirado; // el último resultado que se ha pintado
grupeta.alCambiar(() => {
  const ahora = `${grupeta.charla.viva} ${grupeta.porApuntar}`;
  if (mirado?.ahora === ahora && mirado.resultado === grupeta.resultado) return;
  // Acaba de apuntarse algo por teléfono: que llegue también a su Drive
  if (grupeta.resultado && grupeta.resultado !== mirado?.resultado && grupeta.resultado.porTelefono && !grupeta.resultado.pega) guardarEnDrive();
  mirado = { ahora, resultado: grupeta.resultado };
  pintarResultado();
});
$('grupeta-cerrar-resultado').addEventListener('click', () => { grupeta.olvidar(); grupeta.avisar(); });
$('grupeta-otra-vez').addEventListener('click', () => grupeta.apuntarOtraVez());

// ---------- La ficha de cada uno ----------

const APARTADOS = { vida: 'Su vida', pendiente: 'Lo que tiene pendiente', tuyo: 'Lo que le has contado tú' };

function abrirFicha(id) {
  const { nombre, de, enseña } = companero(id);
  $('companero-foto').src = retratoDe(id);
  $('companero-nombre').textContent = nombre;
  $('companero-de').textContent = `${de}. Te enseña: ${enseña.toLowerCase()}.`;
  $('companero-explica').textContent = id === NO_APUNTA ? 'Aquí solo está su vida. Lo que tú le cuentas no se guarda.' : 'Se rellena sola al acabar cada charla. Puedes corregir lo que quieras o borrarlo.';
  $('companero-pega').textContent = '';
  pintarNotas(id);
  if (!$('ficha-companero').open) $('ficha-companero').showModal();
}

function pintarNotas(id) {
  const ficha = fichaDe(cuadernoDe(persona()), id);
  const cambiar = (nota, texto) => {
    try { cambiarCuaderno(persona(), (cuaderno) => corregirNota(cuaderno, nota, texto)); } catch (error) { $('companero-pega').textContent = error.message; return; }
    if (!texto.trim()) pintarNotas(id);
  };
  $('companero-notas').replaceChildren(...Object.entries(APARTADOS).flatMap(([tipo, titulo]) => {
    const suyas = ficha.filter((n) => n.tipo === tipo);
    if (!suyas.length) return [];
    return [crear('h3', { textContent: titulo }), crear('ul', {}, ...suyas.map((nota) => {
      const texto = crear('textarea', { value: nota.texto, rows: 2, maxLength: 240, lang: 'en' });
      texto.setAttribute('aria-label', titulo);
      texto.addEventListener('change', () => cambiar(nota.id, texto.value));
      const borrar = crear('button', { type: 'button', className: 'discreto', textContent: 'Borrar' });
      borrar.addEventListener('click', () => cambiar(nota.id, ''));
      return crear('li', {}, texto, borrar);
    }))];
  }));
}
$('cerrar-companero').addEventListener('click', () => $('ficha-companero').close());

// ---------- Tus fallos ----------

function pintarFallos() {
  const fallos = fallosDe(cuadernoDe(persona()));
  $('fallos-nada').hidden = fallos.length > 0;
  $('fallos-lista').replaceChildren(...listaDeFallos(fallos, (id) => {
    cambiarCuaderno(persona(), (cuaderno) => { cuaderno.fallos[id] = null; });
    pintarFallos();
  }));
}
$('ver-fallos').addEventListener('click', () => { pintarFallos(); $('mis-fallos').showModal(); });
$('cerrar-fallos').addEventListener('click', () => $('mis-fallos').close());

// ---------- Cómo los quieres ----------

$('grupeta-tema').addEventListener('change', () => cambiarCuaderno(persona(), (cuaderno) => { cuaderno.clase = $('grupeta-tema').value; }));
for (const opcion of document.querySelectorAll('[name=grupeta-compania]')) opcion.addEventListener('change', () => ajustar({ compania: opcion.value === 'si' }));
for (const opcion of document.querySelectorAll('[name=grupeta-series]')) opcion.addEventListener('change', () => ajustar({ series: opcion.value }));

function pintarAjustes() {
  const { compania, series } = ajustes();
  document.querySelector(`[name=grupeta-compania][value=${compania ? 'si' : 'no'}]`).checked = true;
  document.querySelector(`[name=grupeta-series][value=${series}]`).checked = true;
  $('grupeta-tema').value = cuadernoDe(persona()).clase;
  const cuenta = cuentaClaude();
  $('grupeta-mentira').hidden = Boolean(cuenta);
  $('claude-sin').hidden = Boolean(cuenta);
  $('claude-quitar').hidden = !cuenta;
  $('grupeta-claude-estado').textContent = cuenta ? `Conectado. Gastado en este aparato: ${enDolares(cuenta.gastado)}` : 'Sin conectar';
}

async function conectar() {
  const clave = limpiarClave($('claude-clave').value);
  if (!clave) { $('claude-nota').textContent = 'Eso no parece una clave de Claude. Empieza por sk-ant- y se copia entera.'; return; }
  $('claude-conectar').disabled = true;
  $('claude-nota').textContent = 'Preguntando a Claude…';
  try {
    let gastado = 0;
    await probarClave(clave, (dolares) => { gastado = dolares; });
    guardarClave(clave);
    gastar(gastado);
    $('claude-clave').value = '';
    $('claude-nota').textContent = 'Hecho. Desde ahora contesta Claude de verdad.';
    pintarAjustes();
  } catch (error) {
    $('claude-nota').textContent = `${error.message}.`;
  } finally {
    $('claude-conectar').disabled = false;
  }
}
$('claude-conectar').addEventListener('click', conectar);
$('claude-clave').addEventListener('keydown', (evento) => { if (evento.key === 'Enter') conectar(); });
$('claude-quitar').addEventListener('click', () => { quitarClave(); $('claude-nota').textContent = ''; pintarAjustes(); });

grupeta.alCambiar(() => { if (pantalla() === 'grupeta' && !grupeta.charla.viva) pintarAjustes(); });
alIr((nueva) => {
  if (nueva !== 'grupeta') { if (grupeta.resultado) grupeta.olvidar(); return; }
  pintarElegidos();
  pintarAjustes();
  pintarResultado();
});
pintarElegidos();
