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

/** El del archivo de una salida: con el entreno delante, si se hizo uno, y sin lo que Windows no deja poner. */
export function nombreFit({ entreno, inicio, simulada }) {
  const limpio = (entreno ?? '').replace(/[\\/:*?"<>|·\p{Cc}]+/gu, '-').replace(/\s+/g, ' ').slice(0, 80).replace(/^[\s.-]+|[\s.-]+$/g, '');
  return `${limpio || 'RoadAsturias'}_${sello(inicio)}${simulada ? '_simulador' : ''}.fit`;
}

/** Devuelve el nombre del archivo. */
export function descargarFit(salida) {
  const nombre = nombreFit(salida.ficha);
  descargar(new Blob([crearFit(salida)], { type: 'application/octet-stream' }), nombre);
  return nombre;
}
