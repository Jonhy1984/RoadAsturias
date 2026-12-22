// Enseña el velódromo detrás de los números y lleva la cuenta de velocidad y vueltas.
import { anotar, medidas, rodada } from './app.js';
import { PESO_DE_EJEMPLO } from './fisica/velocidad.js';
import { VUELTA } from './mundo/pista.js';
import { guardarPeso, leerFtp, leerPeso } from './perfiles/almacen.js';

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
  vista.mover(Math.min(milisegundos / 1000, 0.1), { ...datos, ftp, sitio: rodada.sitio, velocidad: rodada.velocidad, metros });
  vista.pintar();
  vista.vigilarFluidez(milisegundos);
}

async function entrar() {
  const boton = $('ir-velodromo');
  if (!vista) {
    boton.disabled = true;
    boton.textContent = 'Montando la pista…';
    try {
      // El 3D se carga solo si se usa: así la página de datos sigue igual de ligera
      const [{ Vista }, { cargarModelo }] = await Promise.all([import('./dibujo/vista.js'), import('./dibujo/ciclista.js')]);
      vista = await Vista.crear($('mundo'), await cargarModelo(), ambiente, anotar);
      anotar(`Velódromo abierto, tarjeta gráfica: ${vista.tarjeta}`);
    } catch (error) {
      anotar(`Velódromo: ${error.name}: ${error.message}`);
      boton.textContent = 'El velódromo no arranca';
      boton.title = 'El motivo está en Detalles técnicos. Los datos y las conexiones siguen funcionando.';
      return;
    }
    boton.disabled = false;
    boton.textContent = 'Velódromo';
  }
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

function pintarPeso() {
  $('peso').value = rodada.peso ?? '';
  $('peso-ejemplo').textContent = rodada.peso ? '' : `(uso ${PESO_DE_EJEMPLO} de ejemplo)`;
}

$('ir-velodromo').addEventListener('click', entrar);
$('salir-velodromo').addEventListener('click', salir);
$('ambiente').addEventListener('click', () => {
  ambiente = ambiente === 'dia' ? 'noche' : 'dia';
  vista.ponerAmbiente(ambiente);
  $('ambiente').textContent = LUZ[ambiente];
  try { localStorage.setItem(AMBIENTE, ambiente); } catch { /* sin memoria, se queda para esta vez */ }
});
$('camara').addEventListener('click', () => { $('camara').textContent = `Cámara: ${vista.cambiarCamara()}`; });
$('peso').addEventListener('change', () => {
  // Se queda solo en este ordenador, en el perfil de quien rueda
  try { guardarPeso(Number.parseFloat($('peso').value.replace(',', '.'))); } catch (error) { anotar(`Peso sin guardar: ${error.message}`); }
  rodada.peso = leerPeso();
  pintarPeso();
});
addEventListener('resize', () => { if (abierto) vista.medir(innerWidth, innerHeight); });

// Los metros siguen contando aunque se esté mirando la pantalla de datos
setInterval(() => {
  const { estado } = rodar(performance.now());
  ftp = leerFtp();
  // Con el cronómetro parado puede haber cambiado quién rueda
  if (estado === 'parada' && leerPeso() !== rodada.peso) {
    rodada.peso = leerPeso();
    pintarPeso();
  }
}, 1000);
$('ambiente').textContent = LUZ[ambiente];
pintarPeso();
