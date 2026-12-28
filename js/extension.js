// Hablar con la extensión de Chrome (carpeta extension/), si está puesta. Ella deja su versión en <html data-tele> y escucha los mensajes de esta ventana.
const YO = 'roadasturias';
const ELLA = 'roadasturias-extension';

/** La versión que hay puesta, o undefined. */
export const versionExtension = () => document.documentElement.dataset.tele;

export function decirle(mensaje) { postMessage({ de: YO, ...mensaje }, location.origin); }

/** hacer(mensaje), con cada cosa que diga. */
export function alDecir(hacer) {
  addEventListener('message', ({ source, origin, data }) => { if (source === window && origin === location.origin && data?.de === ELLA) hacer(data); });
}
