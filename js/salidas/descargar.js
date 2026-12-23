// Bajar archivos a la carpeta de Descargas.
import { crearFit } from './fit.js';

/** 2026-12-22_18-30, en hora de aquí, para los nombres de archivo. */
export function sello(milisegundos) {
  const d = new Date(milisegundos);
  const dos = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}_${dos(d.getHours())}-${dos(d.getMinutes())}`;
}

export function descargar(archivo, nombre) {
  const direccion = URL.createObjectURL(archivo);
  Object.assign(document.createElement('a'), { href: direccion, download: nombre }).click();
  setTimeout(() => URL.revokeObjectURL(direccion), 60000);
}

/** Devuelve el nombre del archivo. */
export function descargarFit(salida) {
  const nombre = `RoadAsturias_${sello(salida.ficha.inicio)}${salida.ficha.simulada ? '_simulador' : ''}.fit`;
  descargar(new Blob([crearFit(salida)], { type: 'application/octet-stream' }), nombre);
  return nombre;
}
