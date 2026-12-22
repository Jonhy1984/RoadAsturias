// Dónde viven los entrenos: los propios y el FTP, en este Chrome; los de serie, en la carpeta entrenos/.
import { LIMITES, dentro, leerEntreno } from './modelo.js';

const ENTRENOS = 'roadasturias.entrenos';
const FTP = 'roadasturias.ftp';

/** Los propios, con su id. Se lee cada vez, por si hay otra pestaña abierta. */
export function propios() {
  const guardado = localStorage.getItem(ENTRENOS);
  if (!guardado) return [];
  try {
    return JSON.parse(guardado).map((dato) => ({ ...leerEntreno(dato), id: String(dato.id) }));
  } catch (error) {
    throw new Error(`No entiendo los entrenos guardados en este Chrome (${error.message}). No los toco, para no estropearlos.`);
  }
}

function escribir(lista) {
  try {
    localStorage.setItem(ENTRENOS, JSON.stringify(lista));
  } catch {
    throw new Error('Chrome no me deja guardar. Puede que no quede sitio o que sea una ventana de incógnito.');
  }
}

/** Guarda uno nuevo (sin id) o cambia el que ya estaba. Devuelve lo guardado. */
export function guardar(entreno) {
  const limpio = { ...leerEntreno(entreno), id: entreno.id ?? crypto.randomUUID() };
  escribir([...propios().filter((e) => e.id !== limpio.id), limpio]);
  return limpio;
}

export function borrar(id) {
  escribir(propios().filter((e) => e.id !== id));
}

/** Los que trae el programa. Añadir uno es añadir su archivo y apuntarlo en indice.json. */
export async function deSerie() {
  const leer = async (archivo) => {
    const respuesta = await fetch(new URL(`../../entrenos/${archivo}`, import.meta.url));
    if (!respuesta.ok) throw new Error(`${archivo}: ${respuesta.status}`);
    return respuesta.json();
  };
  const archivos = await leer('indice.json');
  return Promise.all(archivos.map(async (archivo) => leerEntreno(await leer(archivo))));
}

export function leerFtp() {
  const ftp = Number(localStorage.getItem(FTP));
  return dentro(ftp, LIMITES.fichaFtp) ? ftp : undefined;
}

export function guardarFtp(ftp) {
  if (ftp === undefined) localStorage.removeItem(FTP);
  else localStorage.setItem(FTP, ftp);
}
