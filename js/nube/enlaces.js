// Con qué cuenta de Google va cada perfil de este Chrome y cómo quedó todo la última vez que se juntó.
// Es de este ordenador y nada más: el nombre no empieza por «roadasturias.» para que no entre en la copia de seguridad.
import { mismoNombre } from '../salidas/modelo.js';

const ENLACES = 'drive-roadasturias';

/** { personas: { nombre: { cuenta, correo, perfil, entrenos, grupeta, salidas: { id: huella } } }, borradas: [ids] } */
function leer() {
  try {
    const { personas = {}, borradas = [] } = JSON.parse(localStorage.getItem(ENLACES) ?? '{}');
    return { personas, borradas };
  } catch { return { personas: {}, borradas: [] }; }
}

function escribir(cambio) {
  const dato = leer();
  cambio(dato);
  try { localStorage.setItem(ENLACES, JSON.stringify(dato)); } catch { throw new Error('Chrome no me deja guardar. Puede que no quede sitio'); }
}

const llave = (personas, persona) => Object.keys(personas).find((n) => persona && mismoNombre(n, persona));

export function enlaceDe(persona) {
  const { personas } = leer();
  return personas[llave(personas, persona)];
}

/** El perfil que va con esa cuenta de Google, o undefined. */
export const personaDe = (cuenta) => Object.entries(leer().personas).find(([, e]) => e.cuenta === cuenta)?.[0];

export function guardarEnlace(persona, enlace) {
  escribir(({ personas }) => {
    delete personas[llave(personas, persona)];
    personas[persona] = enlace;
  });
}

export function quitarEnlace(persona) {
  if (enlaceDe(persona)) escribir(({ personas }) => { delete personas[llave(personas, persona)]; });
}

/** El perfil ha cambiado de nombre: su enlace va detrás. */
export function moverEnlace(de, a) {
  const enlace = enlaceDe(de);
  if (!enlace || de === a) return;
  quitarEnlace(de);
  guardarEnlace(a, enlace);
}

/** Las salidas borradas a mano. Hay que decirlo: que falte una no quiere decir que se quisiera borrar. */
export const borradas = () => new Set(leer().borradas);

export function apuntarBorrada(id) {
  if (Object.values(leer().personas).some((e) => e.salidas?.[id])) escribir((dato) => { dato.borradas = [...new Set([...dato.borradas, id])]; });
}

export function olvidarBorradas(ids) {
  const fuera = new Set(ids);
  if (leer().borradas.some((id) => fuera.has(id))) escribir((dato) => { dato.borradas = dato.borradas.filter((id) => !fuera.has(id)); });
}
