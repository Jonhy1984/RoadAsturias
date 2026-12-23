// La cuenta de Intervals de cada perfil: { clave, atleta, nombre }. Vive en este Chrome y en ningún sitio más.
//
// La clave abre la cuenta entera, así que va aparte de los perfiles y con un nombre que no empieza por
// «roadasturias.»: la copia de seguridad se lleva todo lo que empiece así, y esto no debe salir de aquí.
import { mismoNombre } from '../salidas/modelo.js';

export const CUENTAS = 'intervals-roadasturias';

function leer() {
  try {
    const dato = JSON.parse(localStorage.getItem(CUENTAS) ?? '{}');
    return Object.fromEntries(Object.entries(dato).filter(([, c]) => typeof c?.clave === 'string' && typeof c.atleta === 'string'));
  } catch { return {}; }
}

function escribir(cuentas) {
  try {
    if (Object.keys(cuentas).length) localStorage.setItem(CUENTAS, JSON.stringify(cuentas));
    else localStorage.removeItem(CUENTAS);
  } catch {
    throw new Error('Chrome no me deja guardar. Puede que no quede sitio o que sea una ventana de incógnito.');
  }
}

/** La cuenta de una persona, o undefined si no la ha conectado. */
export function cuentaDe(persona) {
  return Object.entries(leer()).find(([nombre]) => persona && mismoNombre(nombre, persona))?.[1];
}

/** De qué perfil es ya esa cuenta de Intervals, o undefined. */
export function duenoDe(atleta) {
  return Object.entries(leer()).find(([, c]) => c.atleta === atleta)?.[0];
}

export function quitarCuenta(persona) {
  escribir(Object.fromEntries(Object.entries(leer()).filter(([nombre]) => !mismoNombre(nombre, persona))));
}

export function guardarCuenta(persona, { clave, atleta, nombre }) {
  const dueno = duenoDe(atleta);
  if (dueno && !mismoNombre(dueno, persona)) throw new Error(`Esa cuenta de Intervals ya es la de ${dueno}. Cada uno tiene que poner la suya.`);
  quitarCuenta(persona);
  escribir({ ...leer(), [persona]: { clave, atleta, nombre } });
}

/** El perfil ha cambiado de nombre: su cuenta va detrás. */
export function moverCuenta(de, a) {
  const cuenta = cuentaDe(de);
  if (!cuenta || de === a) return;
  quitarCuenta(de);
  escribir({ ...leer(), [a]: cuenta });
}
