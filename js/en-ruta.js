// Enseña la carretera elegida a pantalla completa, detrás de los números. Los metros y la velocidad los lleva la rodada.
import { anotar, medidas, rodada, ruta } from './app.js';
import { alIr, pantalla } from './pantallas.js';
import { leerFtp, munecoActual } from './perfiles/almacen.js';

const $ = (id) => document.getElementById(id);
const conComa = (n, d) => n.toLocaleString('es-ES', { minimumFractionDigits: d, maximumFractionDigits: d });
const escribir = (id, texto) => { if ($(id).textContent !== texto) $(id).textContent = texto; };

let vista = null;
let abierta = false;
let ultimaImagen = 0;
let metrosPintados = 0;
let sitioPintado = 0;
let ftp;

function imagen(ahora) {
  if (!abierta) return;
  requestAnimationFrame(imagen);
  const ms = ahora - ultimaImagen;
  ultimaImagen = ahora;
  const datos = medidas();
  rodada.avanzar(performance.now(), datos);
  const metros = Math.max(0, rodada.metros - metrosPintados);
  metrosPintados = rodada.metros;
  const rodado = ruta.sitio(rodada.metros);
  // Al empezar se sale de donde se haya elegido, y al dar la vuelta entera, otra vez del principio
  if (Math.abs(rodado - sitioPintado) > 100) vista.saltar();
  sitioPintado = rodado;
  const { vatios = 0, cadencia = 0 } = datos;
  vista.mover(Math.min(ms / 1000, 0.1), { rodado, velocidad: rodada.velocidad, vatios, cadencia, metros, ftp });
  vista.pintar();
  vista.vigilarFluidez(ms);
  // El mundo se monta en el rato que sobra entre imagen e imagen
  vista.montar(rodado, ms < 20 ? 4 : 2);
  escribir('velocidad', conComa(rodada.velocidad * 3.6, 0));
  escribir('distancia', conComa(rodada.metros / 1000, 2));
}

const montando = (parte) => { $('ir-carretera').textContent = `Montando la carretera… ${Math.round(parte * 100)} %`; };

async function entrar() {
  const { via, recorrido } = ruta.elegida;
  const inicio = () => ruta.sitio(rodada.metros);
  // Mientras se monta no se cambia nada
  for (const id of ['ir-carretera', 'cambiar-ruta', 'volver', 'ruta-desde']) $(id).disabled = true;
  montando(0);
  try {
    if (!vista) {
      // El 3D se carga solo si se usa: así la página de datos sigue igual de ligera
      const [{ VistaCarretera }, { cargarModelo }] = await Promise.all([import('./dibujo/vista-carretera.js'), import('./dibujo/ciclista.js')]);
      vista = await VistaCarretera.crear($('carretera'), via, await cargarModelo(), montando, { recorrido, inicio: inicio(), muneco: munecoActual() });
    } else if (vista.via !== via) await vista.ponerCarretera(via, montando, { recorrido, inicio: inicio() });
    else if (vista.faltaMundo(inicio())) await vista.preparar(inicio(), montando);
    await vista.ponerMuneco(munecoActual());
  } catch (error) {
    anotar(`Carretera: ${error.name}: ${error.message}`);
    escribir('ruta-pega', 'La carretera no se deja dibujar en este ordenador. Puedes rodarla igual desde aquí, con los números. El motivo está en Detalles técnicos.');
    return;
  } finally {
    for (const id of ['ir-carretera', 'cambiar-ruta', 'volver', 'ruta-desde']) $(id).disabled = false;
    $('ir-carretera').textContent = 'Ver la carretera';
  }
  escribir('ruta-pega', '');
  if (pantalla() !== 'ruta') return; // se ha ido con el botón Atrás mientras se montaba
  abierta = true;
  ftp = leerFtp();
  document.body.classList.add('velodromo', 'en-ruta');
  $('carretera').hidden = false;
  vista.medir(innerWidth, innerHeight);
  vista.saltar();
  metrosPintados = rodada.metros;
  ultimaImagen = performance.now();
  requestAnimationFrame(imagen);
}

function salir() {
  abierta = false;
  document.body.classList.remove('velodromo', 'en-ruta');
  $('carretera').hidden = true;
  anotar(`Carretera cerrada: ${vista.resumen}`);
}

$('ir-carretera').addEventListener('click', entrar);
$('salir-carretera').addEventListener('click', salir);
alIr(() => { if (abierta) salir(); });
$('camara-carretera').addEventListener('click', () => { $('camara-carretera').textContent = `Cámara: ${vista.cambiarCamara()}`; });
addEventListener('resize', () => { if (abierta) vista.medir(innerWidth, innerHeight); });
