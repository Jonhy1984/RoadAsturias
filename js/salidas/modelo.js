// Qué es una salida guardada: la ficha, sus puntos y las cuentas. Sin pantalla ni almacén.
//
// Ficha: { version, id, inicio, estado: 'abierta' | 'terminada', duracion, cortes, persona, simulada,
//          ftp, interrumpida, resumen, entreno?, evento?, ruta?, subidas?, intervals?, sensacion? }
//   inicio en milisegundos de reloj; duracion en milisegundos de cronómetro (sin pausas).
//   persona es el nombre del perfil de quien rueda, o el que se le ponga después, o null si no se ha dicho.
//   ftp es el que había puesto en este Chrome ese día, para los colores, o null.
//   entreno es el nombre del que se estaba haciendo, si lo había. evento, si venía del calendario de Intervals, es
//   { id, atleta }, para emparejarlos al subirla. ruta es el nombre de la carretera por la que se fue, si la había.
//   subidas son los puertos subidos enteros, para el fantasma: ver subidas.js.
//   intervals está cuando ya se ha subido: { id, atleta }.
//   sensacion es cómo ha ido, si se ha dicho: { animo?, esfuerzo? }, con los números de ANIMOS y ESFUERZOS.
//   interrumpida: se cortó sin darle a Parar (cuelgue, luz, pestaña cerrada) y se ha recuperado.
// Trozos: { n, tramo, fuente: 'pedales' | 'rodillo', puntos }, de como mucho un minuto.
//   El tramo sube de uno en uno con cada pausa, y la fuente es la que mandaba en los vatios.
//   Cada punto es [segundo desde el inicio, vatios, cadencia, pulso, metros, velocidad, altura, latitud, longitud], con null donde no
//   llegó dato. Los metros son los que van desde el inicio y la velocidad, en metros por segundo. Las salidas
//   de antes de la 0.15 no llevan ninguno de los dos. La altura, en metros, solo va si se rodó por una carretera.
//   Y desde la 0.44, también la latitud y la longitud, en grados: por dónde se iba en el mapa de verdad.

export const VERSION = 1;
export const PUNTOS_POR_TROZO = 60;
export const LARGO_NOMBRE = 30;

/** Cómo te has sentido, del 1 al 5, como en Intervals: el 1 es lo mejor (forum.intervals.icu/t/123020). */
export const ANIMOS = ['Como un tiro', 'Bien', 'Normal', 'Flojo', 'Fundido'];
/** Lo que ha costado. En Intervals se llama RPE. */
export const ESFUERZOS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export function fichaNueva({ id, inicio, simulada = false, ftp = null, persona = null, entreno = null, evento = null, ruta = null }) {
  return {
    version: VERSION, id, inicio, estado: 'abierta', duracion: 0, cortes: 0,
    persona, simulada, ftp, interrumpida: false, resumen: null,
    ...(entreno && { entreno }), ...(evento && { evento }), ...(ruta && { ruta }),
  };
}

/** Deja un nombre presentable, o null si no hay nada. */
export function limpiarNombre(texto) {
  return String(texto ?? '').trim().replace(/\s+/g, ' ').slice(0, LARGO_NOMBRE) || null;
}

/** Si solo cambia en mayúsculas o tildes, es la misma persona. */
export function mismoNombre(a, b) {
  return a === b || (Boolean(a && b) && a.localeCompare(b, 'es', { sensitivity: 'base' }) === 0);
}

/** Los puntos en fila, con el segundo de cronómetro (sin pausas) en el que cayó cada uno. */
export function enFila(trozos) {
  const fila = [];
  let tramo;
  let quitar = 0; // segundos parados hasta aquí
  for (const trozo of trozos) {
    for (const [segundo, vatios, cadencia, pulso, metros = null, velocidad = null, altura = null, lat = null, lon = null] of trozo.puntos) {
      if (trozo.tramo !== tramo) {
        const anterior = fila.at(-1);
        quitar = anterior ? segundo - anterior.crono - 1 : segundo;
        tramo = trozo.tramo;
      }
      fila.push({ segundo, crono: segundo - quitar, tramo, fuente: trozo.fuente, vatios, cadencia, pulso, metros, velocidad, altura, lat, lon });
    }
  }
  return fila;
}

function media(valores) {
  return valores.length ? Math.round(valores.reduce((a, b) => a + b, 0) / valores.length) : null;
}
const UMBRAL = 2; // metros que hay que subir seguidos para que cuenten, y no sumar ondulaciones
const ATAJO = 30; // metros de altura de un punto al siguiente que no se pueden pedalear: es un túnel atajo, que lleva a otro sitio

/** Metros subidos en total, o null si no hay alturas. */
export function desnivel(alturas) {
  if (!alturas.length) return null;
  let total = 0;
  let [bajo, alto] = [alturas[0], alturas[0]];
  let antes = bajo;
  for (const y of alturas) {
    // Lo que cambia la altura en el túnel ni se sube ni se baja
    if (Math.abs(y - antes) > ATAJO) [bajo, alto] = [bajo + y - antes, alto + y - antes];
    antes = y;
    if (y > alto) alto = y;
    else if (alto - y >= UMBRAL || y < bajo) {
      if (alto - bajo >= UMBRAL) total += alto - bajo;
      [bajo, alto] = [y, y];
    }
  }
  return Math.round(total + (alto - bajo >= UMBRAL ? alto - bajo : 0));
}
/**
 * Las kilocalorías que gasta el cuerpo para hacer ese trabajo. Salen casi las mismas que kilojulios: una kcal son 4,18 kJ,
 * pero de cada cuatro que se queman solo llega una a los pedales. Es la cuenta de siempre en ciclismo, no una medida.
 */
export const calorias = (julios) => (julios === null ? null : Math.round(julios / 1000));
const maximo = (valores) => valores.reduce((a, b) => Math.max(a, b), -Infinity);

/** Medias, máximos y trabajo. La media de cadencia no cuenta los ratos sin dar pedales. */
export function resumir(trozos) {
  const fila = enFila(trozos);
  const de = (clave) => fila.map((p) => p[clave]).filter((v) => v !== null);
  const [vatios, cadencia, pulso, metros, velocidad, altura] = ['vatios', 'cadencia', 'pulso', 'metros', 'velocidad', 'altura'].map(de);
  const tope = (valores) => (valores.length ? maximo(valores) : null);
  return {
    vatios: media(vatios),
    maxVatios: tope(vatios),
    cadencia: media(cadencia.filter((c) => c > 0)),
    maxCadencia: tope(cadencia),
    pulso: media(pulso),
    maxPulso: tope(pulso),
    // Un vatio durante un segundo es un julio
    julios: vatios.length ? vatios.reduce((a, b) => a + b, 0) : null,
    metros: tope(metros),
    maxVelocidad: tope(velocidad), // en metros por segundo
    ...(altura.length && { desnivel: desnivel(altura) }),
    fuentes: [...new Set(trozos.filter((t) => t.puntos.length).map((t) => t.fuente))],
  };
}

// ---------- Comprobar lo que viene de una copia ----------

const entero = (n, min, max) => Number.isInteger(n) && n >= min && n <= max;
const decimal = (n, max) => n === null || (Number.isFinite(n) && n >= 0 && n <= max);
const SEGUNDOS_MAXIMOS = 7 * 24 * 3600;

function leerTrozo(trozo, n) {
  const fallo = new Error('Tiene datos estropeados');
  if (!Array.isArray(trozo?.puntos) || !trozo.puntos.length || !entero(trozo.tramo, 0, 1e6)) throw fallo;
  if (!['pedales', 'rodillo'].includes(trozo.fuente)) throw fallo;
  const puntos = trozo.puntos.map((punto) => {
    if (!Array.isArray(punto) || !entero(punto[0], 0, SEGUNDOS_MAXIMOS)) throw fallo;
    const datos = [1, 2, 3].map((i) => punto[i] ?? null);
    if (datos.some((v) => v !== null && !entero(v, -32768, 65534))) throw fallo;
    if (punto.length <= 4) return [punto[0], ...datos];
    const [metros, velocidad] = [punto[4] ?? null, punto[5] ?? null];
    if (!decimal(metros, 1e7) || !decimal(velocidad, 60)) throw fallo;
    const altura = punto[6] ?? null;
    if (altura !== null && !(Math.abs(altura) < 9000)) throw fallo;
    const sitio = altura === null ? [] : punto.slice(7, 9);
    if (sitio.length && !(sitio.length === 2 && Math.abs(sitio[0]) <= 90 && Math.abs(sitio[1]) <= 180)) throw fallo;
    return [punto[0], ...datos, metros, velocidad, ...(altura === null ? [] : [altura]), ...sitio];
  });
  return { n, tramo: trozo.tramo, fuente: trozo.fuente, puntos };
}

const textoCorto = (texto) => (typeof texto === 'string' && texto ? texto.slice(0, 120) : null);
/** Un par { id, atleta } de Intervals, o null si no lo es. */
const deIntervals = (dato, tipo) => (typeof dato?.id === tipo && typeof dato.atleta === 'string' ? { id: dato.id, atleta: dato.atleta } : null);

function leerSensacion(dato) {
  const animo = entero(dato?.animo, 1, ANIMOS.length) && dato.animo;
  const esfuerzo = ESFUERZOS.includes(dato?.esfuerzo) && dato.esfuerzo;
  return animo || esfuerzo ? { ...(animo && { animo }), ...(esfuerzo && { esfuerzo }) } : null;
}

/** Limpia las subidas de una ficha venida de fuera. Una estropeada se quita: la salida sigue valiendo sin ella. */
function leerSubidas(lista) {
  const numero = (n, max) => Number.isFinite(n) && n >= 0 && n <= max;
  return (Array.isArray(lista) ? lista : [])
    .filter((s) => typeof s?.puerto === 'string' && s.puerto && Array.isArray(s.lado) && s.lado.length === 2 && s.lado.every((n) => Math.abs(n) < 1e6)
      && numero(s.pie, 1e7) && numero(s.cima, 1e7) && s.cima > s.pie && numero(s.largo, 1e6) && s.largo > 0 && numero(s.tiempo, 7 * 24 * 3600e3) && s.tiempo > 0)
    .map(({ puerto, lado, largo, pie, cima, tiempo, cuentas }) => ({ puerto: puerto.slice(0, 120), lado, largo, pie, cima, tiempo, ...(numero(cuentas, 1000) && { cuentas }) }));
}

/** Devuelve { ficha, trozos } limpios a partir de una salida venida de fuera, o falla explicando por qué. */
export function leerSalida(dato) {
  const ficha = dato?.ficha;
  if (!ficha || !Array.isArray(dato.trozos)) throw new Error('No es una salida de RoadAsturias');
  if (ficha.version !== VERSION) throw new Error('Es de otra versión del programa');
  if (typeof ficha.id !== 'string' || !ficha.id || !entero(ficha.inicio, 1, 8e15)) throw new Error('No dice cuándo fue');
  const trozos = dato.trozos.map(leerTrozo);
  const segundos = trozos.flatMap((t) => t.puntos.map((p) => p[0]));
  if (!segundos.length) throw new Error('No tiene datos');
  const metros = trozos.flatMap((t) => t.puntos.map((p) => p[4] ?? null)).filter((m) => m !== null);
  const tramos = trozos.map((t) => t.tramo);
  const desordenado = (lista, mal) => lista.some((v, i) => i > 0 && mal(lista[i - 1], v));
  if (desordenado(segundos, (a, b) => b <= a) || desordenado(tramos, (a, b) => b < a) || desordenado(metros, (a, b) => b < a)) throw new Error('Tiene datos desordenados');
  return {
    ficha: {
      ...fichaNueva({
        id: ficha.id,
        inicio: ficha.inicio,
        simulada: ficha.simulada === true,
        ftp: entero(ficha.ftp, 1, 2000) ? ficha.ftp : null,
        entreno: textoCorto(ficha.entreno),
        evento: deIntervals(ficha.evento, 'number'),
        ruta: textoCorto(ficha.ruta),
      }),
      estado: 'terminada',
      duracion: ficha.duracion >= 0 && ficha.duracion <= SEGUNDOS_MAXIMOS * 1000 ? ficha.duracion : enFila(trozos).length * 1000,
      cortes: entero(ficha.cortes, 0, 1e6) ? ficha.cortes : 0,
      persona: limpiarNombre(ficha.persona),
      interrumpida: ficha.interrumpida === true,
      resumen: resumir(trozos),
      ...(leerSubidas(ficha.subidas).length && { subidas: leerSubidas(ficha.subidas) }),
      ...(deIntervals(ficha.intervals, 'string') && { intervals: deIntervals(ficha.intervals, 'string') }),
      ...(leerSensacion(ficha.sensacion) && { sensacion: leerSensacion(ficha.sensacion) }),
    },
    trozos,
  };
}
