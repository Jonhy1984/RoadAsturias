// Entrar con Google. El permiso solo da acceso a la carpeta escondida de RoadAsturias, no al resto del Drive.
// Dura una hora y no se guarda en ningún sitio: al volver a abrir la página se pide otra vez.
// developers.google.com/identity/oauth2/web/guides/use-token-model
import { CLIENTE } from './ajustes.js';

const PERMISO = 'https://www.googleapis.com/auth/drive.appdata';
const MARGEN = 60 * 1000;
let libreria = null;
let permiso = null; // { ficha, caduca }

/** Descarga lo de Google. Se llama al abrir la ventana, para que al pulsar ya esté y Chrome no bloquee la suya. */
export function preparar() {
  libreria ??= new Promise((listo, fallo) => {
    const guion = document.createElement('script');
    guion.src = 'https://accounts.google.com/gsi/client';
    guion.onload = listo;
    guion.onerror = () => {
      guion.remove();
      libreria = null;
      fallo(new Error('No consigo hablar con Google. Mira el internet'));
    };
    document.head.append(guion);
  });
  return libreria;
}

/** El permiso si todavía vale, o undefined. */
export const vigente = () => (permiso && permiso.caduca - MARGEN > Date.now() ? permiso.ficha : undefined);
export const olvidar = () => { permiso = null; };

/** Abre la ventana de Google. Tiene que venir de una pulsación. correo: la cuenta de la última vez, si se sabe. */
export async function entrar(correo) {
  await preparar();
  return new Promise((listo, fallo) => {
    window.google.accounts.oauth2.initTokenClient({
      client_id: CLIENTE,
      scope: PERMISO,
      ...(correo ? { login_hint: correo, prompt: '' } : { prompt: 'select_account' }),
      callback: (r) => {
        if (r.error) { fallo(new Error('Google no ha dado el permiso')); return; }
        if (!r.scope?.split(' ').includes(PERMISO)) { fallo(new Error('Falta marcar la casilla del permiso en la ventana de Google')); return; }
        permiso = { ficha: r.access_token, caduca: Date.now() + Number(r.expires_in) * 1000 };
        listo(permiso.ficha);
      },
      error_callback: ({ type }) => fallo(new Error(type === 'popup_failed_to_open'
        ? 'Chrome ha bloqueado la ventana de Google. Dale permiso en la barra de direcciones y prueba otra vez'
        : 'Se ha cerrado la ventana de Google sin entrar')),
    }).requestAccessToken();
  });
}
