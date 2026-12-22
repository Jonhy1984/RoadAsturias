// La copia de seguridad: un archivo con las salidas, los entrenos propios, los perfiles y los ajustes de este Chrome.
import { guardar as guardarEntreno, propios } from '../entrenos/almacen.js';
import { leerEntreno } from '../entrenos/modelo.js';
import { leerPerfiles, traerPerfiles } from '../perfiles/almacen.js';
import * as almacen from './almacen.js';
import { leerSalida } from './modelo.js';

const FORMATO = 'copia de RoadAsturias';
const VERSION = 1;
const ENTRENOS = 'roadasturias.entrenos';
const PERFILES = 'roadasturias.perfiles';
const NUESTRO = /^roadasturias\./;

/** Las partes del archivo, una por salida, para no montar un texto gigante en la memoria. */
export function escribirCopia({ fecha, ajustes, salidas }) {
  const cabeza = JSON.stringify({ formato: FORMATO, version: VERSION, fecha, ajustes });
  return [`${cabeza.slice(0, -1)},"salidas":[\n`, ...salidas.map((s, i) => (i ? ',\n' : '') + JSON.stringify(s)), '\n]}\n'];
}

/** Comprueba la copia entera antes de tocar nada. Devuelve { ajustes, entrenos, perfiles, salidas }. */
export function leerCopia(texto) {
  let dato;
  try { dato = JSON.parse(texto); } catch { throw new Error('No es una copia de RoadAsturias, o está cortada'); }
  if (dato?.formato !== FORMATO || !Array.isArray(dato.salidas)) throw new Error('No es una copia de RoadAsturias');
  if (dato.version !== VERSION) throw new Error('Es de otra versión del programa');
  const ajustes = Object.entries(dato.ajustes ?? {}).filter(([clave, valor]) => NUESTRO.test(clave) && typeof valor === 'string');
  const deEntrenos = ajustes.find(([clave]) => clave === ENTRENOS);
  let entrenos;
  try { entrenos = JSON.parse(deEntrenos?.[1] ?? '[]'); } catch { throw new Error('Los entrenos de la copia están estropeados'); }
  let perfiles;
  try { perfiles = leerPerfiles(ajustes.find(([clave]) => clave === PERFILES)?.[1]); } catch { throw new Error('Los perfiles de la copia están estropeados'); }
  return {
    ajustes: ajustes.filter(([clave]) => clave !== ENTRENOS && clave !== PERFILES),
    perfiles,
    entrenos: entrenos.map((e) => ({ ...leerEntreno(e), id: String(e.id) })),
    salidas: dato.salidas.map(leerSalida),
  };
}

export async function hacerCopia() {
  const salidas = [];
  for (const { id, estado } of await almacen.listar()) {
    if (estado === 'terminada') salidas.push(await almacen.leer(id));
  }
  const ajustes = Object.fromEntries(Object.entries(localStorage).filter(([clave]) => NUESTRO.test(clave)));
  const partes = escribirCopia({ fecha: new Date().toISOString(), ajustes, salidas });
  return { archivo: new Blob(partes, { type: 'application/json' }), cuantas: salidas.length };
}

/** Añade lo que falte. Lo que ya hay en este Chrome no se borra ni se pisa. */
export async function recuperarCopia(texto) {
  const { ajustes, entrenos, perfiles, salidas } = leerCopia(texto);
  const yaEstan = new Set(propios().map((e) => e.id));
  const nuevos = entrenos.filter((e) => !yaEstan.has(e.id));
  const cuantas = await almacen.traer(salidas);
  nuevos.forEach(guardarEntreno);
  const personas = traerPerfiles(perfiles);
  for (const [clave, valor] of ajustes) if (localStorage.getItem(clave) === null) localStorage.setItem(clave, valor);
  return { salidas: cuantas, repetidas: salidas.length - cuantas, entrenos: nuevos.length, perfiles: personas };
}
