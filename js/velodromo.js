// Enseña el velódromo detrás de los números y lleva la cuenta de velocidad y vueltas.
import { anotar, medidas, rodada } from './app.js';
import { Carreras } from './carreras/pantalla.js';
import { VUELTA } from './mundo/pista.js';
import { alIr, ir, pantalla } from './pantallas.js';
import { leerFtp, leerPeso, munecoActual } from './perfiles/almacen.js';

const $ = (id) => document.getElementById(id);
const AMBIENTE = 'roadasturias.ambiente';
const LUZ = { dia: 'Luz: de día', noche: 'Luz: de noche' };

function leerAmbiente() {
  try { return localStorage.getItem(AMBIENTE) === 'noche' ? 'noche' : 'dia'; } catch { return 'dia'; }
}

let ftp = leerFtp();
let vista = null;
let abierto = false;
let ambiente = leerAmbiente();
let sitioPintado = 0;
let ultimaImagen = 0;

const conComa = (n, decimales) => n.toLocaleString('es-ES', { minimumFractionDigits: decimales, maximumFractionDigits: decimales });

function escribir(id, texto) {
  if ($(id).textContent !== texto) $(id).textContent = texto;
}

function rodar(ahora) {
  const datos = medidas(ahora);
  rodada.avanzar(ahora, datos);
  carreras.avanzar(ahora, datos.estado);
  escribir('velocidad', conComa(rodada.velocidad * 3.6, 0));
  escribir('distancia', conComa(rodada.metros / 1000, 2));
  escribir('vueltas', String(rodada.vueltas(VUELTA)));
  // Si la sesión está cortada o en pausa ya lo dice el aviso o el botón de seguir
  $('sin-vatios').hidden = datos.vatios !== undefined || !$('aviso').hidden;
  return datos;
}

function imagen(ahora) {
  if (!abierto) return;
  requestAnimationFrame(imagen);
  const milisegundos = ahora - ultimaImagen;
  ultimaImagen = ahora;
  const datos = rodar(performance.now());
  // Tras un salto a la meta no hay metros que girar
  const metros = Math.max(0, rodada.sitio - sitioPintado);
  sitioPintado = rodada.sitio;
  vista.mover(Math.min(milisegundos / 1000, 0.1), { ...datos, ftp, sitio: rodada.sitio, velocidad: rodada.velocidad, metros, carril: carreras.carril }, carreras.marcha());
  vista.pintar();
  vista.vigilarFluidez(milisegundos);
}

/** Los rivales se cargan solo para correr, y una vez. */
let rivales = null;
function traerRivales() {
  rivales ??= (async () => {
    const [{ cargarRivales }, { cargarModelo }] = await Promise.all([import('./dibujo/peloton.js'), import('./dibujo/ciclista.js')]);
    const [modelo, mallas] = await Promise.all([cargarModelo(), cargarRivales()]);
    await vista.ponerRivales(modelo, mallas);
  })();
  rivales.catch(() => { rivales = null; });
  return rivales;
}

/** Lo que impide tomar la salida, o null. Si el cronómetro está parado, lo pone en marcha. */
async function pegaDeCarrera() {
  const { conEntreno, estado } = medidas();
  if (conEntreno) return 'Tienes un entreno puesto y manda él en el rodillo. Quítalo abajo, en el botón «Entreno», y vuelve.';
  if (estado === 'pausada') return 'La sesión está en pausa. Dale antes a Seguir.';
  if (estado === 'parada') {
    if ($('empezar').disabled) return $('impedimento').textContent || 'No llegan vatios. Conecta los aparatos en Conexiones.';
    $('empezar').click();
    // Con el cambio virtual antes hay que pedirle el mando al rodillo, y tarda un poco
    while (medidas().estado === 'parada' && medidas().tomando) await new Promise((listo) => setTimeout(listo, 50));
    if (medidas().estado === 'parada') return 'El rodillo no me deja mandar. Prueba otra vez.';
  }
  return null;
}

const carreras = new Carreras({ rodada, traerRivales, pega: pegaDeCarrera, ftp: leerFtp, registrar: anotar });

let montando = false;
async function entrar() {
  if (montando) return;
  const muneco = munecoActual();
  if (vista?.muneco !== muneco) {
    montando = true;
    escribir('velodromo-estado', 'Montando la pista…');
    try {
      if (vista) await vista.ponerMuneco(muneco);
      else {
        // El 3D se carga solo si se usa: así lo demás sigue igual de ligero
        const [{ Vista }, { cargarModelo }] = await Promise.all([import('./dibujo/vista.js'), import('./dibujo/ciclista.js')]);
        vista = await Vista.crear($('mundo'), await cargarModelo(), ambiente, anotar, muneco);
        anotar(`Velódromo abierto, tarjeta gráfica: ${vista.tarjeta}`);
      }
    } catch (error) {
      anotar(`Velódromo: ${error.name}: ${error.message}`);
      escribir('velodromo-estado', 'No arranca. El motivo, en Conexiones, Detalles técnicos');
      return;
    } finally {
      montando = false;
    }
    escribir('velodromo-estado', 'Libre, con entreno o carrera');
    if (pantalla() !== 'menu') return; // mientras se montaba se ha ido a otro sitio
  }
  ir('velodromo');
}

function mostrar() {
  abierto = true;
  document.body.classList.add('velodromo');
  $('mundo').hidden = false;
  vista.medir(innerWidth, innerHeight);
  sitioPintado = rodada.sitio;
  ultimaImagen = performance.now();
  requestAnimationFrame(imagen);
}

function salir() {
  abierto = false;
  document.body.classList.remove('velodromo');
  $('mundo').hidden = true;
  anotar(`Velódromo cerrado: ${vista.resumen}`);
}

$('ir-velodromo').addEventListener('click', entrar);
$('salir-velodromo').addEventListener('click', () => ir('menu'));
alIr((nueva) => {
  if (nueva === 'velodromo') mostrar();
  else if (abierto) salir();
});
$('ambiente').addEventListener('click', () => {
  ambiente = ambiente === 'dia' ? 'noche' : 'dia';
  vista.ponerAmbiente(ambiente);
  $('ambiente').textContent = LUZ[ambiente];
  try { localStorage.setItem(AMBIENTE, ambiente); } catch { /* sin memoria, se queda para esta vez */ }
});
$('camara').addEventListener('click', () => { $('camara').textContent = `Cámara: ${vista.cambiarCamara()}`; });
addEventListener('resize', () => { if (abierto) vista.medir(innerWidth, innerHeight); });

// Los metros siguen contando aunque se esté mirando otra pantalla
setInterval(() => {
  const { estado } = rodar(performance.now());
  ftp = leerFtp();
  // Con el cronómetro parado puede haber cambiado quién rueda
  if (estado === 'parada') rodada.peso = leerPeso();
}, 1000);
$('ambiente').textContent = LUZ[ambiente];
