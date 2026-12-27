// Pone al día este ordenador y el Drive de una persona: su perfil, los entrenos y sus salidas.
//
// En Drive hay un archivo «perfil.json» y uno por salida, «salida-<id>.json», con la huella de su ficha en las
// propiedades para no tener que bajarlo si no ha cambiado. El cuaderno de la grupeta va en otro, «grupeta.json»: así un ordenador
// con el programa sin actualizar no lo borra al escribir el perfil. La clave de Intervals no va: se pone en cada ordenador.
// Primero se escribe en Drive, luego aquí y al final se apunta cómo ha quedado: si se corta a medias, basta repetir.
import { leerEntreno } from '../entrenos/modelo.js';
import { ponerTodos, propios } from '../entrenos/almacen.js';
import { moverCambio } from '../cambio/ajuste.js';
import { cuadernoDe, entender, guardarCuaderno, juntarCuadernos, moverCuaderno } from '../grupeta/cuaderno.js';
import { moverCuenta } from '../intervals/cuenta.js';
import { cambiarPerfil, crearPerfil, leerPerfiles, perfiles } from '../perfiles/almacen.js';
import * as almacen from '../salidas/almacen.js';
import { leerSalida, limpiarNombre, mismoNombre } from '../salidas/modelo.js';
import { borradas, enlaceDe, guardarEnlace, moverEnlace, olvidarBorradas, personaDe } from './enlaces.js';
import { iguales, juntarEntrenos, juntarPerfil, repartirSalidas } from './juntar.js';

const PERFIL = 'perfil.json';
const GRUPETA = 'grupeta.json';
const DE_LA_GRUPETA = 'cuaderno de la grupeta de RoadAsturias';
const FORMATO = 'perfil de RoadAsturias';
const VERSION = 1;
const nombreDe = (id) => `salida-${id}.json`;
const idDe = (nombre) => /^salida-(.+)\.json$/.exec(nombre)?.[1];

/** Cambia si cambia algo de la ficha que se pueda tocar después de rodar. Corta: las propiedades de Drive admiten poco. */
async function huellaDe({ persona = null, sensacion = null, intervals = null }) {
  const texto = JSON.stringify([persona, sensacion?.animo ?? null, sensacion?.esfuerzo ?? null, intervals?.id ?? null]);
  const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texto)));
  return [...bytes.slice(0, 8)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Lo que hay en Drive, comprobado antes de tocar nada, o null si está sin estrenar. */
function leerPerfilDrive(dato) {
  if (dato?.formato !== FORMATO) throw new Error('No entiendo el perfil que hay en ese Drive. No lo toco');
  if (dato.version !== VERSION) throw new Error('El perfil de ese Drive es de una versión más nueva del programa. Recarga la página con Ctrl + F5');
  const [perfil] = leerPerfiles(JSON.stringify([dato.perfil]));
  if (!perfil) throw new Error('El perfil de ese Drive no tiene nombre. No lo toco');
  return {
    perfil,
    entrenos: (dato.entrenos ?? []).map((e) => ({ ...leerEntreno(e), id: String(e.id) })),
    borradas: (dato.borradas ?? []).map(String),
  };
}

/** Qué perfil de aquí va con esta cuenta. Devuelve el nombre, o null si hay que crearlo. */
async function emparejar({ persona, cuenta, enDrive, preguntar }) {
  const suyo = personaDe(cuenta.id);
  const elegido = persona ?? (suyo && perfiles().find((p) => mismoNombre(p.nombre, suyo))?.nombre);
  if (persona && suyo && !mismoNombre(suyo, persona)) throw new Error(`Esa cuenta de Google es la de ${suyo}. Cada uno tiene que entrar con la suya`);
  const enlace = enlaceDe(elegido);
  if (enlace && enlace.cuenta !== cuenta.id) throw new Error(`${elegido} va con otra cuenta de Google (${enlace.correo}). Entra con esa`);
  if (!enDrive) {
    if (!elegido) {
      throw new Error(`En ese Drive todavía no hay ningún perfil. Cierra esto, ${perfiles().length ? 'entra con tu tarjeta' : 'crea el tuyo'} y pulsa arriba «Guardar en Drive»`);
    }
    return elegido;
  }
  const { nombre } = enDrive.perfil;
  if (!elegido) return perfiles().find((p) => mismoNombre(p.nombre, nombre))?.nombre ?? null;
  if (enlace || mismoNombre(elegido, nombre)) return elegido;
  const si = await preguntar({ tipo: 'misma', aqui: elegido, drive: nombre });
  if (!si) throw new Error('Vale, no he tocado nada');
  return elegido;
}

async function renombrar(de, a) {
  if (perfiles().some((p) => p.nombre !== de && mismoNombre(p.nombre, a))) throw new Error(`Aquí ya hay otro perfil que se llama ${a}. Cámbiale el nombre a uno de los dos`);
  await almacen.cambiarPersona(de, a);
  cambiarPerfil(de, { nombre: a });
  moverCuenta(de, a);
  moverEnlace(de, a);
  moverCambio(de, a);
  moverCuaderno(de, a);
}

/** El cuaderno de la grupeta. Se junta solo, sin preguntar. Devuelve cómo queda. */
async function juntarGrupeta({ drive, archivo, nombre, base }) {
  const dato = archivo && await drive.leer(archivo.id);
  // De una versión más nueva: ni se toca ni se rompe lo demás
  if (dato && (dato.formato !== DE_LA_GRUPETA || dato.version !== VERSION)) return { base };
  const enDrive = dato ? entender(dato.cuaderno) : null;
  const aqui = cuadernoDe(nombre);
  const cuaderno = juntarCuadernos({ base: enDrive ? base : undefined, aqui, drive: enDrive });
  const vacio = iguales(cuaderno, entender(null));
  if (!iguales(cuaderno, enDrive) && !(vacio && !enDrive)) await drive.escribir({ id: archivo?.id, nombre: GRUPETA, dato: { formato: DE_LA_GRUPETA, version: VERSION, cuaderno } });
  return { base: cuaderno, guardar: iguales(cuaderno, aqui) ? null : cuaderno };
}

/**
 * @param drive   un Drive ya con permiso
 * @param persona el perfil que está puesto, o null para traer el que haya en ese Drive
 * @param preguntar async ({ tipo: 'misma', aqui, drive }) => boolean
 *                  async ({ tipo: 'dudas', dudas, aqui, drive }) => 'aqui' | 'drive' | null
 * @param contar  (texto) => void, para ir diciendo por dónde va
 * @returns {{ nombre, nuevo, subidas, bajadas, sinNombre }}
 */
export function ponerAlDia(opciones) {
  // Con dos pestañas a la vez se pisarían
  return navigator.locks.request('roadasturias.drive', { ifAvailable: true }, (cerrojo) => {
    if (!cerrojo) throw new Error('Ya se está poniendo al día en otra pestaña');
    return alDia(opciones);
  });
}

async function alDia({ drive, persona = null, preguntar, contar = () => {} }) {
  contar('Mirando qué hay en tu Drive…');
  const cuenta = await drive.cuenta();
  const archivos = await drive.listar();
  const archivoPerfil = archivos.find((a) => a.name === PERFIL);
  const enDrive = archivoPerfil ? leerPerfilDrive(await drive.leer(archivoPerfil.id)) : null;
  let nombre = await emparejar({ persona, cuenta, enDrive, preguntar });
  const nuevo = nombre === null;
  // Si han vaciado el Drive, lo de la última vez ya no cuenta: se vuelve a subir todo y no se borra nada
  const enlace = enDrive ? enlaceDe(nombre) : undefined;

  // ---------- Perfil y entrenos ----------
  const aqui = perfiles().find((p) => p.nombre === nombre);
  let perfil = aqui ?? enDrive.perfil;
  if (aqui && enDrive) {
    // Al estrenar el enlace ya se ha dicho que es la misma persona: vale el nombre de Drive
    const deAqui = enlace ? aqui : { ...aqui, nombre: enDrive.perfil.nombre };
    const junto = juntarPerfil({ base: enlace?.perfil, aqui: deAqui, drive: enDrive.perfil });
    perfil = junto.perfil;
    if (junto.dudas.length) {
      const vale = await preguntar({ tipo: 'dudas', dudas: junto.dudas, aqui: deAqui, drive: enDrive.perfil });
      if (!vale) throw new Error('Vale, no he tocado nada');
      if (vale === 'drive') for (const dato of junto.dudas) perfil[dato] = enDrive.perfil[dato] ?? null;
    }
  }
  // El nombre, antes que las salidas: así suben ya con el bueno
  if (!nuevo && perfil.nombre !== nombre) await renombrar(nombre, perfil.nombre);
  nombre = perfil.nombre;
  const entrenosAqui = propios();
  const entrenos = juntarEntrenos({ base: enlace?.entrenos, aqui: entrenosAqui, drive: enDrive?.entrenos ?? [], idNuevo: () => crypto.randomUUID() });

  // ---------- Salidas ----------
  const enArchivo = new Map(); // el primero de cada una; si hubiera repetidos, el resto sobra
  for (const archivo of archivos) {
    const id = idDe(archivo.name);
    if (id && !enArchivo.has(id)) enArchivo.set(id, archivo);
  }
  const base = new Map(Object.entries(enlace?.salidas ?? {}));
  const fichas = (await almacen.listar()).filter((f) => f.estado === 'terminada' && !f.simulada);
  const suyas = fichas.filter((f) => enArchivo.has(f.id) || base.has(f.id) || mismoNombre(f.persona, nombre));
  const huellas = new Map(await Promise.all(suyas.map(async (f) => [f.id, await huellaDe(f)])));
  const borradasDrive = new Set(enDrive?.borradas);
  const borradasAqui = borradas();
  const plan = repartirSalidas({
    base, aqui: huellas, borradasAqui, borradasDrive, drive: new Map([...enArchivo].map(([id, a]) => [id, a.appProperties?.huella])),
  });

  let hechas = 0;
  const cuantas = plan.subir.length + plan.cambiarDrive.length + plan.bajar.length + plan.cambiarAqui.length;
  const avanzar = () => { hechas += 1; contar(`Salidas: ${hechas} de ${cuantas}…`); };
  for (const id of [...plan.subir, ...plan.cambiarDrive]) {
    avanzar();
    const salida = await almacen.leer(id);
    if (!salida) continue; // la acaban de borrar en otra pestaña
    await drive.escribir({ id: enArchivo.get(id)?.id, nombre: nombreDe(id), dato: salida, propiedades: { huella: huellas.get(id) } });
  }
  for (const id of plan.bajar) {
    avanzar();
    const salida = leerSalida(await drive.leer(enArchivo.get(id).id));
    if (salida.ficha.id !== id) throw new Error('Hay una salida estropeada en ese Drive');
    await almacen.traer([salida]);
    huellas.set(id, await huellaDe(salida.ficha));
  }
  for (const id of plan.cambiarAqui) {
    avanzar();
    const { ficha } = leerSalida(await drive.leer(enArchivo.get(id).id));
    await almacen.cambiarFicha(id, { persona: ficha.persona, sensacion: ficha.sensacion, intervals: ficha.intervals });
    huellas.set(id, await huellaDe(ficha));
  }
  contar('Terminando…');
  const deGrupeta = await juntarGrupeta({ drive, archivo: archivos.find((a) => a.name === GRUPETA), nombre, base: enlace?.grupeta });
  const fuera = [...new Set([...borradasDrive, ...[...borradasAqui].filter((id) => base.has(id))])];
  const paraDrive = { formato: FORMATO, version: VERSION, perfil, entrenos, borradas: fuera };
  const igual = enDrive && iguales(enDrive, { perfil, entrenos, borradas: fuera });
  if (!igual) await drive.escribir({ id: archivoPerfil?.id, nombre: PERFIL, dato: paraDrive });
  // Lo borrado se quita después de apuntarlo: si se corta aquí, otro ordenador ya no lo vuelve a subir
  for (const id of plan.borrarDrive) await drive.borrar(enArchivo.get(id).id);

  // ---------- Dejarlo aquí ----------
  for (const id of plan.borrarAqui) await almacen.borrar(id);
  if (nuevo) crearPerfil(perfil);
  else if (!iguales(perfil, aqui)) cambiarPerfil(nombre, perfil);
  if (!iguales(entrenos, entrenosAqui)) ponerTodos(entrenos);
  if (deGrupeta.guardar) guardarCuaderno(nombre, deGrupeta.guardar);
  for (const id of [...plan.borrarAqui, ...plan.borrarDrive]) huellas.delete(id);
  guardarEnlace(nombre, { cuenta: cuenta.id, correo: cuenta.correo, perfil, entrenos, salidas: Object.fromEntries(huellas), ...(deGrupeta.base && { grupeta: deGrupeta.base }) });
  olvidarBorradas(plan.borrarDrive);
  return {
    nombre, nuevo, subidas: plan.subir.length, bajadas: plan.bajar.length,
    sinNombre: fichas.filter((f) => !limpiarNombre(f.persona)).length,
  };
}
