// El botón de pantalla completa. Hay uno en cada sitio, y todos hacen y dicen lo mismo.
// Chrome la quita solo al pulsar Escape y al abrir la lista de aparatos Bluetooth: no se puede evitar.
import { anotar } from './app.js';

const botones = [...document.querySelectorAll('.completa')];
const aTope = matchMedia('(display-mode: fullscreen)');

function pintar() {
  const puesta = Boolean(document.fullscreenElement);
  const texto = puesta ? 'Salir de pantalla completa' : 'Pantalla completa';
  for (const boton of botones) {
    // Si se ha puesto con F11, solo F11 la quita: el botón no haría nada
    boton.hidden = !document.fullscreenEnabled || (aTope.matches && !puesta);
    boton.title = texto;
    boton.setAttribute('aria-label', texto);
    const letrero = boton.querySelector('span');
    if (letrero) letrero.textContent = texto;
    boton.querySelector('path').setAttribute('d', puesta ? 'M18 6v12H6M30 6v12h12M18 42V30H6M30 42V30h12' : 'M6 18V6h12M42 18V6H30M6 30v12h12M42 30v12H30');
  }
}

async function cambiar() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
  } catch (error) {
    anotar(`Pantalla completa: ${error.message}`);
  }
}

for (const boton of botones) boton.addEventListener('click', cambiar);
document.addEventListener('fullscreenchange', pintar);
aTope.addEventListener('change', pintar);
pintar();
