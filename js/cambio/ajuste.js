// Si se usa cambio normal o virtual, con qué marchas y cuánto se notan las cuestas:
// { virtual, tipo, platos, pinones, plato, pinon, dureza: de 0 a 100 }.
//
// Va por ordenador y por persona, y no viaja: el mismo perfil puede rodar aquí con un solo piñón y en otro sitio con
// los cambios de siempre. Por eso no está en el perfil, que va a Drive, y el nombre no empieza por «roadasturias.»,
// que es lo que se lleva la copia de seguridad.
import { mismoNombre } from '../salidas/modelo.js';
import { COG, DIENTES } from './marchas.js';

const CAMBIOS = 'cambio-roadasturias';

const diente = (n, cual) => Number.isInteger(n) && n >= DIENTES[cual].min && n <= DIENTES[cual].max;
const lista = (l, cual) => Array.isArray(l) && l.length > 0 && l.length <= DIENTES[cual].cuantos && l.every((n) => diente(n, cual));

/** Lo que haya guardado, entendido. Lo que no valga se queda en cambio normal. */
export function entender(dato) {
  const propio = lista(dato?.platos, 'platos') && lista(dato?.pinones, 'pinones');
  const { dureza } = dato ?? {};
  const plato = diente(dato?.plato, 'platos') ? dato.plato : null;
  return {
    virtual: dato?.virtual === true && plato !== null,
    tipo: dato?.tipo === 'propio' && propio ? 'propio' : 'zwift',
    platos: propio ? dato.platos : null,
    pinones: propio ? dato.pinones : null,
    plato,
    pinon: diente(dato?.pinon, 'pinones') ? dato.pinon : COG,
    dureza: dureza >= 0 && dureza <= 100 ? dureza : 100,
  };
}

function leer() {
  try { return Object.entries(JSON.parse(localStorage.getItem(CAMBIOS) ?? '{}')); } catch { return []; }
}

function escribir(todos) {
  try { localStorage.setItem(CAMBIOS, JSON.stringify(Object.fromEntries(todos))); } catch {
    throw new Error('Chrome no me deja guardar. Puede que no quede sitio o que sea una ventana de incógnito.');
  }
}

// Sin perfiles se guarda con el nombre vacío
const es = (persona) => ([nombre]) => nombre === (persona ?? '') || Boolean(persona && nombre && mismoNombre(nombre, persona));
const sin = (persona) => leer().filter((uno) => !es(persona)(uno));

export const cambioDe = (persona) => entender(leer().find(es(persona))?.[1]);

export function guardarCambio(persona, ajuste) { escribir([...sin(persona), [persona ?? '', ajuste]]); }

export function quitarCambio(persona) { if (leer().some(es(persona))) escribir(sin(persona)); }

/** El perfil ha cambiado de nombre: su cambio va detrás. */
export function moverCambio(de, a) {
  const suyo = leer().find(es(de));
  if (!suyo || de === a) return;
  escribir([...sin(de).filter((uno) => !es(a)(uno)), [a, suyo[1]]]);
}
