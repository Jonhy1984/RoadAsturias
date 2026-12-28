// Subir una salida a Garmin con la extensión de Chrome: ella abre la página de importar, con la sesión que ya haya en ese Chrome, y pone el archivo.
// Garmin no lo ofrece para programas de fuera, así que puede dejar de ir. Para eso está el camino largo: descargar el archivo y abrir esa página.
import { alDecir, decirle, versionExtension } from './extension.js';
import { sello } from './salidas/descargar.js';
import { crearFit } from './salidas/fit.js';

export const PAGINA = 'https://connect.garmin.com/modern/import-data';
const PLAZO = 180000; // milisegundos: por si hay que entrar en Garmin

/** Por qué no se puede subir sola, o null. */
export function pegaGarmin(ficha) {
  if (ficha.simulada) return 'Es del simulador: a Garmin solo van las de verdad.';
  return versionExtension() ? null : 'Para subirla sola hace falta la extensión de Chrome en este ordenador. Está en Conexiones.';
}

function enTexto(bytes) {
  let texto = '';
  for (let i = 0; i < bytes.length; i += 8192) texto += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(texto);
}

let alAcabar = null;
alDecir(({ garmin }) => { if (garmin) alAcabar?.(garmin); });

/** Devuelve { estado: 'subida' | 'estaba' | 'no', detalle? }. No falla. */
export function subirAGarmin(salida) {
  return new Promise((listo) => {
    const plazo = setTimeout(() => alAcabar({ estado: 'no', detalle: 'la página de Garmin no ha contestado' }), PLAZO);
    alAcabar = (resultado) => { clearTimeout(plazo); alAcabar = null; listo(resultado); };
    decirle({ garmin: { nombre: `RoadAsturias_${sello(salida.ficha.inicio)}.fit`, datos: enTexto(new Uint8Array(crearFit(salida))) } });
  });
}
