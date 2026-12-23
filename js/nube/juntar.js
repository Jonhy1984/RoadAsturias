// Juntar lo de este ordenador con lo de Drive. Sin pantalla, sin red y sin almacén.
//
// Se comparan tres cosas: lo de aquí, lo de Drive y cómo estaba todo la última vez que se juntó (la base). Así se
// sabe quién ha cambiado qué, sin fiarse del reloj de ningún ordenador.

/** Dos datos iguales, aunque sus campos vengan en otro orden. */
export function iguales(a, b) {
  if (a === b) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || !a || !b || Array.isArray(a) !== Array.isArray(b)) return false;
  const claves = Object.keys(a);
  return claves.length === Object.keys(b).length && claves.every((c) => Object.hasOwn(b, c) && iguales(a[c], b[c]));
}

/**
 * El perfil, dato a dato. Devuelve { perfil, dudas }: en las dudas están los datos que han cambiado en los dos sitios
 * y no coinciden, y en el perfil llevan lo de aquí. Un dato vacío no le gana nunca a uno puesto si no hay base.
 */
export function juntarPerfil({ base, aqui, drive }) {
  const perfil = {};
  const dudas = [];
  for (const dato of new Set([...Object.keys(aqui), ...Object.keys(drive)])) {
    const [a, d, b] = [aqui, drive, base].map((p) => p?.[dato] ?? null);
    const manda = iguales(a, d) || d === null && !base ? a
      : a === null && !base || base && iguales(a, b) ? d
        : base && iguales(d, b) ? a : undefined;
    if (manda === undefined) dudas.push(dato);
    perfil[dato] = manda === undefined ? a : manda;
  }
  return { perfil, dudas };
}

/**
 * Los entrenos, por su id. Lo borrado en un lado se borra en el otro, salvo que allí se haya cambiado después.
 * Si el mismo se ha cambiado en los dos, se quedan los dos: idNuevo da el id del de Drive.
 */
export function juntarEntrenos({ base = [], aqui, drive, idNuevo }) {
  const [deBase, deDrive] = [base, drive].map((lista) => new Map(lista.map((e) => [e.id, e])));
  const deAqui = new Set(aqui.map((e) => e.id));
  const juntos = [];
  for (const a of aqui) {
    const [d, b] = [deDrive.get(a.id), deBase.get(a.id)];
    if (!d) { if (!b || !iguales(a, b)) juntos.push(a); }
    else if (iguales(a, d) || (b && iguales(d, b))) juntos.push(a);
    else if (b && iguales(a, b)) juntos.push(d);
    else juntos.push(a, { ...d, id: idNuevo(), nombre: `${d.nombre} (el de Drive)` });
  }
  for (const d of drive) {
    if (!deAqui.has(d.id) && !(deBase.has(d.id) && iguales(d, deBase.get(d.id)))) juntos.push(d);
  }
  return juntos;
}

/**
 * Qué hacer con cada salida.
 * aqui, drive y base: Map de id a huella, que cambia si cambia la ficha. borradasAqui y borradasDrive: Set de ids.
 * aqui solo lleva las que tocan: las de esta persona y las que ya estén en su Drive.
 */
export function repartirSalidas({ base, aqui, drive, borradasAqui, borradasDrive }) {
  const plan = { subir: [], bajar: [], cambiarAqui: [], cambiarDrive: [], borrarAqui: [], borrarDrive: [] };
  for (const [id, huella] of aqui) {
    if (borradasDrive.has(id)) { if (base.has(id)) plan.borrarAqui.push(id); }
    else if (!drive.has(id)) plan.subir.push(id);
    else if (drive.get(id) !== huella) plan[base.get(id) === huella ? 'cambiarAqui' : 'cambiarDrive'].push(id);
  }
  for (const id of drive.keys()) {
    if (borradasAqui.has(id) || borradasDrive.has(id)) plan.borrarDrive.push(id);
    else if (!aqui.has(id)) plan.bajar.push(id);
  }
  return plan;
}
