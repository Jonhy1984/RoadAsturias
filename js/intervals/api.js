// Hablar con Intervals.icu. Aquí no hay pantalla ni almacén: entra la clave y salen datos, o un error que se entiende.
// Cómo se le habla: forum.intervals.icu/t/intervals-icu-api-integration-cookbook/80090
// El «0» del camino quiere decir «el dueño de la clave».

const RAIZ = 'https://intervals.icu/api/v1';
const DIA = 24 * 3600 * 1000;

export class FalloIntervals extends Error {
  /** motivo: 'clave' | 'red' | 'limite' | 'otro' */
  constructor(motivo, mensaje) {
    super(mensaje);
    this.name = 'FalloIntervals';
    this.motivo = motivo;
  }
}

/** 2026-12-23, en hora de aquí. */
export function dia(milisegundos) {
  const d = new Date(milisegundos);
  const dos = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
}

/** Deja la clave limpia, o null si es imposible que lo sea. */
export function limpiarClave(texto) {
  const clave = String(texto ?? '').trim();
  return /^[\x21-\x7e]{8,100}$/.test(clave) ? clave : null;
}

/** Con dato, lo manda en JSON. */
async function pedir(clave, camino, { consulta = {}, espera = 20000, dato, ...opciones } = {}) {
  let respuesta;
  try {
    respuesta = await fetch(`${RAIZ}${camino}?${new URLSearchParams(consulta)}`, {
      ...opciones,
      ...(dato && { body: JSON.stringify(dato) }),
      headers: { Authorization: `Basic ${btoa(`API_KEY:${clave}`)}`, ...(dato && { 'Content-Type': 'application/json' }) },
      credentials: 'omit', // solo la clave: nada de la sesión que haya abierta en Chrome
      referrerPolicy: 'no-referrer',
      cache: 'no-store',
      signal: AbortSignal.timeout(espera),
    });
  } catch (error) {
    if (error.name === 'TimeoutError') throw new FalloIntervals('red', 'Intervals tarda demasiado en contestar');
    throw new FalloIntervals('red', 'No consigo hablar con Intervals. Puede ser el internet, o la clave');
  }
  if (respuesta.status === 401 || respuesta.status === 403) throw new FalloIntervals('clave', 'Intervals no acepta la clave');
  if (respuesta.status === 429) throw new FalloIntervals('limite', 'Intervals dice que le estoy preguntando demasiado. Prueba dentro de un rato');
  if (!respuesta.ok) throw new FalloIntervals('otro', `Intervals ha contestado con un error (${respuesta.status})`);
  try {
    return await respuesta.json();
  } catch {
    throw new FalloIntervals('otro', 'No entiendo lo que ha contestado Intervals');
  }
}

/** De quién es la clave: { atleta, nombre, ftp }. El FTP es el de rodillo, si lo tiene puesto; si no, el de bici. */
export async function quienEs(clave) {
  const dato = await pedir(clave, '/athlete/0');
  if (!dato?.id) throw new FalloIntervals('otro', 'No entiendo lo que ha contestado Intervals');
  const bici = (dato.sportSettings ?? []).find((s) => s.types?.includes('Ride'));
  return { atleta: String(dato.id), nombre: String(dato.name ?? dato.id), ftp: bici?.indoor_ftp || bici?.ftp || null };
}

/** Los entrenos del calendario, de hoy en adelante. Con los vatios ya calculados por Intervals. */
export async function calendario(clave, hoy, dias = 7) {
  const lista = await pedir(clave, '/athlete/0/events', {
    consulta: { oldest: dia(hoy), newest: dia(hoy + (dias - 1) * DIA), category: 'WORKOUT', resolve: 'true' },
  });
  if (!Array.isArray(lista)) throw new FalloIntervals('otro', 'No entiendo el calendario que ha mandado Intervals');
  return lista;
}

/** Los nombres de los entrenos que ya hay un día (2026-12-23). */
export async function entrenosDelDia(clave, fecha) {
  const lista = await pedir(clave, '/athlete/0/events', { consulta: { oldest: fecha, newest: fecha, category: 'WORKOUT' } });
  if (!Array.isArray(lista)) throw new FalloIntervals('otro', 'No entiendo el calendario que ha mandado Intervals');
  return lista.map((e) => String(e.name ?? ''));
}

/** Pone un entreno de rodillo en el calendario, escrito como los escribe Intervals. Devuelve los segundos que ha entendido. */
export async function ponerEntreno(clave, { fecha, nombre, texto }) {
  const evento = await pedir(clave, '/athlete/0/events', {
    method: 'POST',
    dato: { category: 'WORKOUT', type: 'Ride', indoor: true, start_date_local: `${fecha}T00:00:00`, name: nombre, description: texto },
  });
  if (!evento?.id) throw new FalloIntervals('otro', 'Intervals no confirma que lo haya guardado');
  return evento.moving_time ?? evento.workout_doc?.duration ?? 0;
}

/** Las actividades que ya hay en Intervals alrededor de un momento, con lo justo para reconocerlas. */
export async function actividadesCerca(clave, momento) {
  const lista = await pedir(clave, '/athlete/0/activities', {
    consulta: { oldest: dia(momento - DIA), newest: dia(momento + 2 * DIA), fields: 'id,name,start_date,elapsed_time,external_id' },
  });
  if (!Array.isArray(lista)) throw new FalloIntervals('otro', 'No entiendo las actividades que ha mandado Intervals');
  return lista;
}

/** Sube un FIT. Devuelve el id de la actividad. */
export async function subirFit(clave, archivo, { nombre, externo, evento }) {
  const cuerpo = new FormData();
  cuerpo.append('file', new Blob([archivo], { type: 'application/octet-stream' }), `${externo}.fit`);
  const respuesta = await pedir(clave, '/athlete/0/activities', {
    method: 'POST',
    body: cuerpo,
    espera: 60000,
    consulta: { name: nombre, external_id: externo, device_name: 'RoadAsturias', ...(evento && { paired_event_id: evento }) },
  });
  const id = respuesta?.activities?.[0]?.id ?? respuesta?.id;
  if (!id) throw new FalloIntervals('otro', 'Intervals no confirma que la haya guardado');
  return String(id);
}

/** Cómo ha ido una actividad: animo de 1 (fuerte) a 5 (débil), y esfuerzo de 1 a 10. */
export async function ponerSensacion(clave, id, { animo, esfuerzo }) {
  const hecho = await pedir(clave, `/activity/${encodeURIComponent(id)}`, {
    method: 'PUT',
    dato: { ...(animo && { feel: animo }), ...(esfuerzo && { icu_rpe: esfuerzo }) },
  });
  if ((animo && hecho.feel !== animo) || (esfuerzo && hecho.icu_rpe !== esfuerzo)) throw new FalloIntervals('otro', 'Intervals no confirma que lo haya guardado');
}
