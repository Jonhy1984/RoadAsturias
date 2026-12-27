// Cómo quieres a la grupeta en este aparato: si te acompaña rodando, qué hace en las series y cómo se oye.
import { cuentaClaude } from './cuenta.js';

const AJUSTES = 'roadasturias.grupeta-ajustes';

/** compania: true, false o, si no se ha dicho, solo con Claude de verdad: con respuestas de mentira cansarían. */
export function ajustes() {
  let dato = {};
  try { dato = JSON.parse(localStorage.getItem(AJUSTES) ?? '{}') ?? {}; } catch { /* estropeado: lo de fábrica */ }
  return {
    compania: typeof dato.compania === 'boolean' ? dato.compania : Boolean(cuentaClaude()),
    series: dato.series === 'silencio' ? 'silencio' : 'escuchar',
    subtitulos: dato.subtitulos !== false,
    velocidad: [0, 1, 2].includes(dato.velocidad) ? dato.velocidad : 1,
    volumen: dato.volumen >= 0 && dato.volumen <= 1 ? dato.volumen : 1,
  };
}

export function ajustar(cambio) {
  let dato = {};
  try { dato = JSON.parse(localStorage.getItem(AJUSTES) ?? '{}') ?? {}; } catch { /* se empieza de nuevo */ }
  try { localStorage.setItem(AJUSTES, JSON.stringify({ ...dato, ...cambio })); } catch { /* sin memoria, vale para esta vez */ }
}
