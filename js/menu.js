// El menú: qué se prepara al entrar en cada sitio.
import { olvidarAviso, preparar, ruta } from './app.js';
import { RUTAS } from './mundo/rutas.js';
import { alIr, ir, pantalla } from './pantallas.js';

const $ = (id) => document.getElementById(id);

for (const destino of ['indoor', 'ruta', 'conexiones', 'entrenos', 'salidas', 'grupeta']) {
  $(`ir-${destino}`).addEventListener('click', () => ir(destino));
}
for (const boton of document.querySelectorAll('.a-conexiones')) boton.addEventListener('click', () => ir('conexiones'));
$('cuantas-rutas').textContent = `${RUTAS.length} rutas con sus puertos`;

alIr((nueva, desde) => {
  if (desde !== 'portada') olvidarAviso();
  preparar(nueva);
  if (nueva === 'ruta' && !ruta.elegida) ruta.abrirLista();
  // El editor se queda abierto por debajo, por si hay algo a medio hacer. Las salidas se leen cada vez.
  if (nueva === 'entrenos' && !$('hoja-entrenos').getAttribute('src')) $('hoja-entrenos').src = 'entrenos.html';
  if (nueva === 'salidas') $('hoja-salidas').contentWindow.location.replace('salidas.html');
});

// Sin carretera no hay nada que ver en esa pantalla
$('lista-rutas').addEventListener('close', () => { if (pantalla() === 'ruta' && !ruta.elegida) ir('menu'); });
