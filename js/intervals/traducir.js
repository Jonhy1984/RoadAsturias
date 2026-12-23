// Pasa un entreno del calendario de Intervals a uno que se pueda pedalear aquí.
// Formato de allí: forum.intervals.icu/t/downloading-planned-workouts-from-the-api/93737
//
// No se guarda en la biblioteca, que es común: es de una persona y de un día. En vez de bloques trae ya la
// fila de tramos, para no perder nada por el camino: { nombre, carpeta, unidad: 'w', fila, ftp, notas, evento }.
import { LIMITES, encajar } from '../entrenos/modelo.js';

/** Lo que cuenta como bici. Lo demás del calendario (nadar, correr, pesas) no sale. */
const BICI = new Set(['Ride', 'VirtualRide', 'GravelRide', 'MountainBikeRide', 'TrackRide', 'Cyclocross', 'EBikeRide', 'EMountainBikeRide']);

const SUAVE = 0.7; // dentro de unas series, lo que no llegue a esta parte de lo más fuerte es descanso
const FLOJO = 0.5; // y fuera de ellas, lo que no pase de esta parte del FTP
const CALMA = 0.65;
const LARGO_NOMBRE = 120;

export const esBici = (evento) => BICI.has(evento?.type);

const numero = (n) => (Number.isFinite(n) ? n : undefined);

/** Los vatios de un paso: [desde, hasta]. Sin objetivo de vatios, undefined. */
function vatiosDe(paso, ftp) {
  const { _power: hecho, power: escrito } = paso;
  let dato = hecho;
  if (!dato && escrito) {
    const factor = { w: 1, '%ftp': ftp && ftp / 100 }[escrito.units];
    if (!factor) throw new Error('tiene vatios en una unidad que no conozco');
    dato = Object.fromEntries(['value', 'start', 'end'].filter((c) => numero(escrito[c]) !== undefined).map((c) => [c, escrito[c] * factor]));
  }
  if (!dato) return undefined;
  const [desde, hasta] = [numero(dato.start), numero(dato.end)];
  // Un rango (340-350 W) no es una rampa: se va al medio
  const medio = numero(dato.value) ?? (desde !== undefined && hasta !== undefined ? (desde + hasta) / 2 : undefined);
  const pareja = paso.ramp && desde !== undefined && hasta !== undefined ? [desde, hasta] : [medio, medio];
  if (pareja[0] === undefined) throw new Error('tiene un paso sin vatios claros');
  return pareja.map((v) => encajar(v, LIMITES.w));
}

function textoPulso({ _hr: hr }) {
  const [desde, hasta] = [numero(hr?.start) ?? numero(hr?.value), numero(hr?.end)];
  if (desde === undefined) return '';
  return hasta === undefined || hasta === desde ? `Pulso a ${Math.round(desde)}` : `Pulso de ${Math.round(desde)} a ${Math.round(hasta)}`;
}

/** Pone los pasos en fila, repitiendo los que haya que repetir. */
function aplanar(pasos, ftp, grupo, fila = []) {
  for (const paso of pasos) {
    if (paso.steps?.length) {
      const veces = Math.max(1, Math.round(paso.reps ?? 1));
      if (veces > LIMITES.repeticiones.max) throw new Error('tiene demasiadas repeticiones');
      const series = veces > 1 ? { series: veces, fuerte: Math.max(...paso.steps.filter((p) => !p.steps?.length).map((p) => (vatiosDe(p, ftp) ?? [Infinity])[0])) } : grupo;
      for (let serie = 1; serie <= veces; serie += 1) aplanar(paso.steps, ftp, veces > 1 ? { ...series, serie } : grupo, fila);
      continue;
    }
    const segundos = Math.round(paso.duration ?? 0);
    const pareja = paso.freeride || paso.maxeffort ? undefined : vatiosDe(paso, ftp);
    if (segundos <= 0) {
      if (paso.distance || pareja) throw new Error('tiene pasos por distancia o sin tiempo, y aquí se va por tiempo');
      continue; // un letrero suelto, sin nada que pedalear
    }
    const texto = [paso.text, !pareja && textoPulso(paso)].filter(Boolean).join('. ').trim();
    fila.push({ segundos, pareja, texto, grupo, paso });
  }
  return fila;
}

function tipoDe({ pareja, grupo, paso }, i, todos, ftp) {
  const fuerte = pareja ? Math.max(...pareja) : Infinity;
  if (grupo) return fuerte >= grupo.fuerte * SUAVE ? 'series' : 'descanso';
  if (paso.warmup || (i === 0 && pareja && pareja[1] > pareja[0])) return 'calentamiento';
  if (paso.cooldown || (i === todos.length - 1 && fuerte <= ftp * CALMA)) return 'calma';
  return fuerte <= ftp * FLOJO ? 'descanso' : 'constante';
}

/** Lo que haya escrito quien puso el entreno, sin las líneas que ya están en el gráfico. */
function notasDe(evento) {
  return String(evento.description ?? evento.workout_doc?.description ?? '')
    .split('\n').filter((linea) => !/^\s*(-\s|\d+\s*x\s*$)/i.test(linea)).join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

/** Devuelve el entreno, o falla diciendo por qué no se puede hacer aquí. */
export function traducir(evento, atleta) {
  const { workout_doc: doc } = evento;
  if (!doc?.steps?.length) throw new Error('no trae los pasos, solo el título');
  const ftp = numero(doc.ftp) || numero(evento.icu_ftp) || null;
  const pasos = aplanar(doc.steps, ftp);
  if (!pasos.length) throw new Error('no trae los pasos, solo el título');
  if (!pasos.some((p) => p.pareja)) throw new Error('no va por vatios, y sin eso el rodillo no sabe qué hacer');
  // Sin FTP, las etiquetas se ponen a partir de lo más fuerte
  const referencia = ftp ?? Math.max(...pasos.flatMap((p) => p.pareja ?? []));
  let inicio = 0;
  const fila = pasos.map((p, i) => {
    const tipo = tipoDe(p, i, pasos, referencia);
    const [desde, hasta] = p.pareja ?? [referencia, referencia]; // en lo libre, solo para dibujarlo
    const tramo = {
      bloque: i, tipo, inicio, segundos: p.segundos, desde, hasta,
      ...(tipo === 'series' && { serie: p.grupo.serie, series: p.grupo.series }),
      ...(!p.pareja && { libre: true }),
      ...(p.texto && { texto: p.texto }),
    };
    inicio += p.segundos;
    return tramo;
  });
  return {
    nombre: String(evento.name ?? '').trim().slice(0, LARGO_NOMBRE) || 'Entreno de Intervals',
    carpeta: 'otros', unidad: 'w', fila, ftp, notas: notasDe(evento),
    evento: { id: evento.id, atleta },
  };
}
