// Quién rueda: el FTP de cada persona y qué manda en sus vatios. Vive en este Chrome y no sale de él.
//
// Perfil: { nombre, ftp: número o null, manda: 'pedales' | 'rodillo', peso?: kilos o null, estatura?: centímetros o null,
// muneco?: 1 o 2, fantasma?: 'mejor' | 'ultima' | 'no', casa?: la de la familia, como en mundo/casa/datos.js }. El nombre es también la llave: es lo que llevan apuntado las salidas (el campo persona).
import { LIMITES, dentro } from '../entrenos/modelo.js';
import { leerCasa as casaBuena } from '../mundo/casa/datos.js';
import { limpiarNombre, mismoNombre } from '../salidas/modelo.js';

const PERFILES = 'roadasturias.perfiles';
const ELEGIDO = 'roadasturias.perfil';
// Lo que había antes de los perfiles. Se usa mientras no haya ninguno, y no se borra nunca:
// así se puede volver a una versión anterior sin perderlo.
const FTP = 'roadasturias.ftp';
const MANDA = 'roadasturias.manda';
const PESO = 'roadasturias.peso'; // solo si no hay perfiles
const FANTASMA = 'roadasturias.fantasma'; // solo si no hay perfiles

const ftpBueno = (ftp) => (dentro(ftp, LIMITES.fichaFtp) ? ftp : null);
const pesoBueno = (peso) => (peso >= 30 && peso <= 200 ? peso : null);
const estaturaBuena = (cm) => (cm >= 100 && cm <= 230 ? cm : null);
const mandaBueno = (manda) => (manda === 'rodillo' ? 'rodillo' : 'pedales');

/** Lee una lista de perfiles en texto. Falla si no la entiende. Respeta los datos que no conozca. */
export function leerPerfiles(texto) {
  const lista = [];
  for (const dato of JSON.parse(texto ?? '[]')) {
    const nombre = limpiarNombre(dato.nombre);
    if (!nombre || lista.some((p) => mismoNombre(p.nombre, nombre))) continue;
    lista.push({ ...dato, nombre, ftp: ftpBueno(dato.ftp), manda: mandaBueno(dato.manda) });
  }
  return lista;
}

/** Todos, por orden de llegada. Se lee cada vez, por si se cambia algo en otra pestaña. */
export function perfiles() {
  try { return leerPerfiles(localStorage.getItem(PERFILES)); } catch { return []; }
}

/** Aplica un cambio sobre lo que haya guardado en este momento. */
function escribir(cambio) {
  let lista;
  try {
    lista = leerPerfiles(localStorage.getItem(PERFILES));
  } catch {
    throw new Error('No entiendo los perfiles guardados en este Chrome. No los toco, para no estropearlos.');
  }
  const nueva = cambio(lista);
  try {
    localStorage.setItem(PERFILES, JSON.stringify(nueva));
  } catch {
    throw new Error('Chrome no me deja guardar. Puede que no quede sitio o que sea una ventana de incógnito.');
  }
}

/** El último elegido. Si solo hay uno, ese. */
export function perfilActual() {
  const lista = perfiles();
  return lista.find((p) => p.nombre === localStorage.getItem(ELEGIDO)) ?? (lista.length === 1 ? lista[0] : undefined);
}

export function elegirPerfil(nombre) {
  localStorage.setItem(ELEGIDO, nombre);
}

/** Por qué no valen estos datos, o null. anterior es el nombre que tenía, si ya existía. */
export function pegaPerfil({ nombre, ftp, manda, peso = null, estatura = null }, anterior) {
  if (!limpiarNombre(nombre)) return 'Falta el nombre.';
  if (perfiles().some((p) => p.nombre !== anterior && mismoNombre(p.nombre, nombre))) return `Ya hay un perfil que se llama ${nombre}.`;
  if (ftp !== null && ftpBueno(ftp) === null) return `El FTP tiene que ser un número entero entre ${LIMITES.fichaFtp.min} y ${LIMITES.fichaFtp.max} W. Si no lo sabes, déjalo vacío.`;
  if (peso !== null && pesoBueno(peso) === null) return 'El peso tiene que estar entre 30 y 200 kg. Si no quieres ponerlo, déjalo vacío.';
  if (estatura !== null && estaturaBuena(estatura) === null) return 'La estatura va en centímetros, entre 100 y 230. Si no quieres ponerla, déjala vacía.';
  if (!['pedales', 'rodillo'].includes(manda)) return 'Falta decir qué manda en los vatios.';
  return null;
}

export function crearPerfil(datos) {
  escribir((lista) => [...lista, datos]);
}

export function cambiarPerfil(nombre, datos) {
  const elegido = perfilActual()?.nombre === nombre;
  escribir((lista) => lista.map((p) => (p.nombre === nombre ? { ...p, ...datos } : p)));
  if (elegido && datos.nombre) elegirPerfil(datos.nombre);
}

export function quitarPerfil(nombre) {
  escribir((lista) => lista.filter((p) => p.nombre !== nombre));
}

/** Añade los que falten. Los que ya están se quedan como están. Devuelve cuántos eran nuevos. */
export function traerPerfiles(traidos) {
  const nuevos = traidos.filter((t) => !perfiles().some((p) => mismoNombre(p.nombre, t.nombre)));
  if (nuevos.length) escribir((lista) => [...lista, ...nuevos]);
  return nuevos.length;
}

/** El muñeco de cada perfil. Si no lo ha elegido, el primero que llegó lleva el 1 y los demás, el 2. */
export function munecoDe(nombre) {
  const lista = perfiles();
  const sitio = lista.findIndex((p) => p.nombre === nombre);
  return [1, 2].includes(lista[sitio]?.muneco) ? lista[sitio].muneco : sitio > 0 ? 2 : 1;
}

/** El muñeco de quien rueda. */
export const munecoActual = () => munecoDe(perfilActual()?.nombre);

/** El FTP y quién mandaba antes de que hubiera perfiles. */
export function deAntes() {
  return { ftp: ftpBueno(Number(localStorage.getItem(FTP))), manda: localStorage.getItem(MANDA) };
}

export function leerFtp() {
  return (perfiles().length ? perfilActual()?.ftp : deAntes().ftp) ?? undefined;
}

export function guardarFtp(ftp) {
  if (perfiles().length) {
    const actual = perfilActual();
    if (actual) cambiarPerfil(actual.nombre, { ftp: ftp ?? null });
  } else if (ftp === undefined) localStorage.removeItem(FTP);
  else localStorage.setItem(FTP, ftp);
}

export function leerManda() {
  return mandaBueno(perfiles().length ? perfilActual()?.manda : deAntes().manda);
}

export function guardarManda(manda) {
  if (perfiles().length) {
    const actual = perfilActual();
    if (actual) cambiarPerfil(actual.nombre, { manda });
  } else localStorage.setItem(MANDA, manda);
}

/** Los kilos de quien rueda, o null si no los ha puesto. */
export function leerPeso() {
  return pesoBueno(perfiles().length ? perfilActual()?.peso : Number(localStorage.getItem(PESO)));
}

/** Lo que no sea un peso razonable cuenta como no haberlo puesto. */
export function guardarPeso(peso) {
  const bueno = pesoBueno(peso);
  if (perfiles().length) {
    const actual = perfilActual();
    if (actual) cambiarPerfil(actual.nombre, { peso: bueno });
  } else if (bueno === null) localStorage.removeItem(PESO);
  else localStorage.setItem(PESO, bueno);
}

/** La casa de la familia de quien rueda, o null si no tiene ninguna. */
export const leerCasa = () => casaBuena(perfilActual()?.casa);

/** Contra quién se corre en los puertos: la mejor subida, la última o nadie. */
export function leerFantasma() {
  const cual = perfiles().length ? perfilActual()?.fantasma : localStorage.getItem(FANTASMA);
  return ['ultima', 'no'].includes(cual) ? cual : 'mejor';
}

export function guardarFantasma(cual) {
  if (perfiles().length) {
    const actual = perfilActual();
    if (actual) cambiarPerfil(actual.nombre, { fantasma: cual });
  } else localStorage.setItem(FANTASMA, cual);
}
