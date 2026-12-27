// El cuaderno de la grupeta: lo que cada uno ha contado de su vida, lo que tiene pendiente, lo que sabe de ti, tus fallos y qué toca en clase.
// Uno por perfil. Va en la copia de seguridad y, en un archivo aparte, a su Google Drive (nube/nube.js).
//
// { notas: { id: { de, tipo, texto, dia } | null }, fallos: { id: { dia, tipo, dijiste, mejor, porque } | null }, clase }
// tipo: 'vida' lo que ya es fijo, 'pendiente' lo que tiene por hacer, 'tuyo' lo que tú le contaste.
// En los fallos, 'fallo' es lo que está mal y 'natural', lo que está bien pero suena a español traducido.
// Un null es algo borrado: así, al juntarlo con otro ordenador, no vuelve. Lo de fábrica (companeros.js) no se guarda
// salvo que se corrija o se borre: lleva el nombre de su dueño y su número, como «nigel-0».
import { mismoNombre } from '../salidas/modelo.js';
import { iguales } from '../nube/juntar.js';
import { COMPANEROS, companero } from './companeros.js';

const CUADERNOS = 'roadasturias.grupeta';
const TIPOS = ['vida', 'pendiente', 'tuyo'];
const LARGO = 240; // letras de una nota
const CABEN = { tuyo: 25, vida: 30, pendiente: 6 }; // de cada tipo y persona
const FALLOS = 60;
/** Con ella delante no se apunta nada de lo que cuentes. */
export const NO_APUNTA = 'grace';

const corto = (texto) => String(texto ?? '').replace(/\s+/g, ' ').trim().slice(0, LARGO);

const fallo = ({ tipo, dijiste, mejor, porque }) => ({ tipo: tipo === 'natural' ? 'natural' : 'fallo', dijiste: corto(dijiste), mejor: corto(mejor), porque: corto(porque) });

/** Un cuaderno entendido. Lo que no valga, fuera. */
export function entender(dato) {
  const limpiar = (cosas, vale) => Object.fromEntries(Object.entries(cosas ?? {}).map(([id, cosa]) => [id, cosa === null ? null : vale(cosa)]).filter(([, cosa]) => cosa !== undefined));
  return {
    notas: limpiar(dato?.notas, (n) => (companero(n?.de) && TIPOS.includes(n.tipo) && corto(n.texto) ? { de: n.de, tipo: n.tipo, texto: corto(n.texto), dia: String(n.dia ?? '') } : undefined)),
    fallos: limpiar(dato?.fallos, (f) => (corto(f?.mejor) ? { dia: String(f.dia ?? ''), ...fallo(f) } : undefined)),
    clase: corto(dato?.clase),
  };
}

function leer() {
  try { return Object.entries(JSON.parse(localStorage.getItem(CUADERNOS) ?? '{}')); } catch { return []; }
}
function escribir(todos) {
  try { localStorage.setItem(CUADERNOS, JSON.stringify(Object.fromEntries(todos))); } catch {
    throw new Error('Chrome no me deja guardar. Puede que no quede sitio o que sea una ventana de incógnito.');
  }
}
// Sin perfiles se guarda con el nombre vacío
const es = (persona) => ([nombre]) => nombre === (persona ?? '') || Boolean(persona && nombre && mismoNombre(nombre, persona));
const sin = (persona) => leer().filter((uno) => !es(persona)(uno));

export const cuadernoDe = (persona) => entender(leer().find(es(persona))?.[1]);
export function guardarCuaderno(persona, cuaderno) { escribir([...sin(persona), [persona ?? '', entender(cuaderno)]]); }
export function quitarCuaderno(persona) { if (leer().some(es(persona))) escribir(sin(persona)); }
/** El perfil ha cambiado de nombre: su cuaderno va detrás. */
export function moverCuaderno(de, a) {
  const suyo = leer().find(es(de));
  if (!suyo || de === a) return;
  escribir([...sin(de).filter((uno) => !es(a)(uno)), [a, suyo[1]]]);
}
/** Lee el de ahora, lo cambia y lo guarda: así no se pisa lo que haya hecho otra pestaña. */
export function cambiarCuaderno(persona, cambio) {
  const cuaderno = cuadernoDe(persona);
  cambio(cuaderno);
  guardarCuaderno(persona, cuaderno);
}

const deFabrica = COMPANEROS.flatMap(({ id, vida }) => vida.map((texto, i) => [`${id}-${i}`, { de: id, tipo: 'vida', texto, dia: '' }]));

/** La ficha de uno: [{ id, tipo, texto, dia }], con lo de fábrica por delante. */
export function fichaDe(cuaderno, quien) {
  const todas = new Map(deFabrica);
  for (const [id, nota] of Object.entries(cuaderno.notas)) {
    if (nota) todas.set(id, nota);
    else todas.delete(id);
  }
  return [...todas].filter(([, n]) => n.de === quien).map(([id, { tipo, texto, dia }]) => ({ id, tipo, texto, dia }));
}

/** Los fallos, del más nuevo al más viejo. */
export const fallosDe = (cuaderno) => Object.entries(cuaderno.fallos).filter(([, f]) => f).map(([id, f]) => ({ id, ...f })).reverse();

export function corregirNota(cuaderno, id, texto) {
  const antes = cuaderno.notas[id] ?? new Map(deFabrica).get(id);
  if (antes) cuaderno.notas[id] = corto(texto) ? { ...antes, texto: corto(texto) } : null;
}

/**
 * Apunta lo que ha dejado una charla.
 * @param quienes los que estaban
 * @param resumen { notas: [{ de, tipo, texto }], hechas: [ids de pendientes que ya se han contado], fallos: [{ tipo, dijiste, mejor, porque }] }
 * @returns los fallos, también si no se guardan
 */
export function apuntar(cuaderno, quienes, resumen, { dia, idNuevo = () => crypto.randomUUID() }) {
  // Lo que se cuenta delante de Grace no se queda en ningún sitio, y un fallo lleva dentro lo que se dijo
  const callado = quienes.includes(NO_APUNTA);
  for (const id of resumen.hechas ?? []) if (cuaderno.notas[id]?.tipo === 'pendiente' && quienes.includes(cuaderno.notas[id].de)) cuaderno.notas[id] = null;
  for (const { de, tipo, texto } of resumen.notas ?? []) {
    if (!quienes.includes(de) || !TIPOS.includes(tipo) || !corto(texto) || (callado && tipo === 'tuyo')) continue;
    if (fichaDe(cuaderno, de).some((n) => n.texto.toLowerCase() === corto(texto).toLowerCase())) continue;
    cuaderno.notas[idNuevo()] = { de, tipo, texto: corto(texto), dia };
  }
  const fallos = (resumen.fallos ?? []).filter((f) => corto(f.mejor)).slice(0, 6).map((f) => ({ dia, ...fallo(f) }));
  if (!callado) for (const f of fallos) cuaderno.fallos[idNuevo()] = f;
  adelgazar(cuaderno);
  return fallos;
}

/** Para que no crezca sin fin: de cada montón se quedan los últimos. Lo de fábrica no cuenta. */
function adelgazar(cuaderno) {
  for (const { id: quien } of COMPANEROS) {
    for (const tipo of TIPOS) {
      const suyas = Object.entries(cuaderno.notas).filter(([, n]) => n?.de === quien && n.tipo === tipo);
      for (const [id] of suyas.slice(0, Math.max(0, suyas.length - CABEN[tipo]))) cuaderno.notas[id] = null;
    }
  }
  const fallos = Object.entries(cuaderno.fallos).filter(([, f]) => f);
  for (const [id] of fallos.slice(0, Math.max(0, fallos.length - FALLOS))) cuaderno.fallos[id] = null;
}

/** Una cosa entre lo de aquí, lo de Drive y cómo estaba. Si se ha tocado en los dos sitios, lo borrado manda, y si no, lo de aquí. */
function manda(a, d, b) {
  if (iguales(a, d) || d === undefined) return a;
  if (a === undefined) return d;
  if (b !== undefined && iguales(a, b)) return d;
  if (b !== undefined && iguales(d, b)) return a;
  return a === null || d === null ? null : a;
}

/** El de este ordenador y el de Drive en uno solo, sin preguntar nada. base: cómo quedó la última vez, o undefined. */
export function juntarCuadernos({ base, aqui, drive }) {
  if (!drive) return aqui;
  const juntar = (que) => Object.fromEntries([...new Set([...Object.keys(drive[que]), ...Object.keys(aqui[que])])]
    .map((id) => [id, manda(aqui[que][id], drive[que][id], base?.[que]?.[id])]));
  // La clase es un solo dato: vacío no le gana a uno puesto si no se sabe cómo estaba
  const clase = !base && !aqui.clase ? drive.clase : manda(aqui.clase, drive.clase, base?.clase);
  return { notas: juntar('notas'), fallos: juntar('fallos'), clase };
}
