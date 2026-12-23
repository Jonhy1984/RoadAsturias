// Subir una salida a la cuenta de Intervals de quien la hizo, sin que salga dos veces.
import * as almacen from '../salidas/almacen.js';
import { crearFit } from '../salidas/fit.js';
import { actividadesCerca, ponerSensacion, subirFit } from './api.js';
import { cuentaDe } from './cuenta.js';

const MISMA = 0.5; // si se pisan en más de esta parte de la salida, es el mismo rato

export const enlace = (id) => `https://intervals.icu/activities/${encodeURIComponent(id)}`;

/** Si esa salida ya está subida a la cuenta de su dueño, el id que tiene allí. */
export function yaSubida({ persona, intervals }) {
  return intervals && cuentaDe(persona)?.atleta === intervals.atleta ? intervals.id : undefined;
}

/** Por qué no se puede subir, o null. */
export function pegaSubir(ficha) {
  if (ficha.simulada) return 'Es del simulador: a Intervals solo van las de verdad.';
  if (!ficha.persona) return 'Di antes de quién es la salida.';
  if (!cuentaDe(ficha.persona)) return `${ficha.persona} no tiene Intervals conectado. Se hace en la pantalla de rodar: el botón con el nombre, y Cambiar datos.`;
  return null;
}

/** Otra actividad de Intervals que ocupe el mismo rato, como la que haya grabado un Garmin a la vez. */
export function otraALaVez(lista, { inicio, duracion }) {
  const fin = inicio + duracion;
  return lista.find((a) => {
    const suyo = Date.parse(a.start_date);
    const pisan = Math.min(fin, suyo + (a.elapsed_time ?? 0) * 1000) - Math.max(inicio, suyo);
    return pisan > duracion * MISMA;
  });
}

/**
 * Devuelve { estado: 'subida' | 'estaba', id, pega? }, con pega si ha llegado la salida pero no cómo ha ido, o { estado: 'duda', otra: nombre } si hay otra a la misma hora:
 * entonces solo se sube llamando otra vez con aunqueHaya. Si algo va mal, falla explicándolo.
 */
export function subirSalida(id, { aunqueHaya = false } = {}) {
  // De una en una, aunque haya dos pestañas abiertas
  return navigator.locks.request(`roadasturias.subir.${id}`, async () => {
    const salida = await almacen.leer(id);
    if (!salida || salida.ficha.estado !== 'terminada') throw new Error('Esa salida no está terminada');
    const { ficha } = salida;
    const pega = pegaSubir(ficha);
    if (pega) throw new Error(pega.replace(/\.$/, ''));
    const subida = yaSubida(ficha);
    if (subida) return { estado: 'estaba', id: subida };

    const { clave, atleta } = cuentaDe(ficha.persona);
    const apuntar = async (suId, estado) => {
      await almacen.apuntarIntervals(id, { id: suId, atleta });
      try {
        if (ficha.sensacion) await ponerSensacion(clave, suId, ficha.sensacion);
        return { estado, id: suId };
      } catch (error) {
        return { estado, id: suId, pega: `Lo que no ha llegado es cómo te has sentido (${error.message}): apúntalo allí.` };
      }
    };
    // Si la otra vez se cortó justo al final, puede que ya esté
    const lista = await actividadesCerca(clave, ficha.inicio);
    const mia = lista.find((a) => a.external_id === id);
    if (mia) return apuntar(String(mia.id), 'estaba');
    const fila = salida.trozos.flatMap((t) => t.puntos);
    const otra = otraALaVez(lista, { inicio: ficha.inicio, duracion: (fila.at(-1)[0] + 1) * 1000 });
    if (otra && !aunqueHaya) return { estado: 'duda', otra: otra.name || 'una actividad' };

    const suId = await subirFit(clave, crearFit(salida), {
      nombre: ficha.entreno ?? ficha.ruta ?? 'RoadAsturias',
      externo: id,
      // El calendario es de una cuenta: si la salida ha cambiado de dueño, no se empareja
      evento: ficha.evento?.atleta === atleta ? ficha.evento.id : undefined,
    });
    return apuntar(suId, 'subida');
  });
}
