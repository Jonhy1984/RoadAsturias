// Dónde viven las salidas: en la base de datos de este Chrome (IndexedDB). No salen de este ordenador.
import { mismoNombre, resumir } from './modelo.js';

const BASE = 'roadasturias-salidas';
const VERSION_BASE = 1;

/** Mientras se graba una salida se tiene cogido este cerrojo. Si está suelto, nadie la está grabando. */
export const cerrojo = (id) => `roadasturias.salida.${id}`;

let base = null;

function abrir() {
  base ??= new Promise((listo, fallo) => {
    const peticion = indexedDB.open(BASE, VERSION_BASE);
    peticion.onupgradeneeded = () => {
      peticion.result.createObjectStore('fichas', { keyPath: 'id' });
      peticion.result.createObjectStore('trozos', { keyPath: ['salida', 'n'] });
    };
    peticion.onsuccess = () => {
      const abierta = peticion.result;
      const soltar = () => { abierta.close(); base = null; };
      abierta.onversionchange = soltar;
      abierta.onclose = soltar;
      listo(abierta);
    };
    peticion.onerror = () => fallo(peticion.error);
  }).catch((error) => {
    base = null;
    throw error;
  });
  return base;
}

/** Todo lo que se haga dentro entra junto o no entra. 'strict' espera a que esté escrito en el disco. */
async function operar(modo, hacer) {
  const abierta = await abrir();
  return new Promise((listo, fallo) => {
    const operacion = abierta.transaction(['fichas', 'trozos'], modo, { durability: 'strict' });
    let resultado;
    operacion.oncomplete = () => listo(resultado);
    operacion.onabort = () => fallo(operacion.error ?? new Error('Chrome no ha podido guardar'));
    hacer(operacion.objectStore('fichas'), operacion.objectStore('trozos'), (valor) => { resultado = valor; });
  });
}

const trozosDe = (id) => IDBKeyRange.bound([id, 0], [id, Infinity]);

/** Guarda la ficha y los trozos nuevos o cambiados. */
export function guardar(ficha, trozos = []) {
  return operar('readwrite', (fichas, almacen) => {
    fichas.put(ficha);
    for (const trozo of trozos) almacen.put({ ...trozo, salida: ficha.id });
  });
}

/** Las fichas, de la más nueva a la más vieja. */
export async function listar() {
  const fichas = await operar('readonly', (almacen, _, devolver) => {
    almacen.getAll().onsuccess = (e) => devolver(e.target.result);
  });
  return fichas.sort((a, b) => b.inicio - a.inicio);
}

/** Una salida entera, { ficha, trozos }, o undefined si no está. */
export async function leer(id) {
  const salida = {};
  await operar('readonly', (fichas, trozos) => {
    fichas.get(id).onsuccess = (e) => { salida.ficha = e.target.result; };
    trozos.getAll(trozosDe(id)).onsuccess = (e) => {
      salida.trozos = e.target.result.map(({ salida: _, ...trozo }) => trozo);
    };
  });
  return salida.ficha && salida;
}

export function ponerPersona(id, persona) {
  return operar('readwrite', (fichas) => {
    fichas.get(id).onsuccess = (e) => { if (e.target.result) fichas.put({ ...e.target.result, persona }); };
  });
}

/** Apunta que ya está en Intervals: { id, atleta }. */
export function apuntarIntervals(id, intervals) {
  return operar('readwrite', (fichas) => {
    fichas.get(id).onsuccess = (e) => { if (e.target.result) fichas.put({ ...e.target.result, intervals }); };
  });
}

/** Cómo ha ido: { animo?, esfuerzo? }, o undefined para dejarlo sin decir. */
export function apuntarSensacion(id, sensacion) {
  return operar('readwrite', (fichas) => {
    fichas.get(id).onsuccess = (e) => {
      if (!e.target.result) return;
      const { sensacion: _, ...ficha } = e.target.result;
      fichas.put({ ...ficha, ...(sensacion && { sensacion }) });
    };
  });
}

/** Cambia lo que se puede tocar después de rodar. Lo que venga como undefined se quita. */
export function cambiarFicha(id, { persona, sensacion, intervals }) {
  return operar('readwrite', (fichas) => {
    fichas.get(id).onsuccess = (e) => {
      if (!e.target.result) return;
      const { sensacion: _, intervals: __, ...ficha } = e.target.result;
      fichas.put({ ...ficha, persona, ...(sensacion && { sensacion }), ...(intervals && { intervals }) });
    };
  });
}

/** Pasa todas las salidas de una persona a otro nombre. Con de = null, las que no tienen nombre. */
export function cambiarPersona(de, a) {
  return operar('readwrite', (fichas) => {
    fichas.getAll().onsuccess = (e) => {
      for (const ficha of e.target.result) {
        if (mismoNombre(ficha.persona, de) && ficha.persona !== a) fichas.put({ ...ficha, persona: a });
      }
    };
  });
}

export function borrar(id) {
  return operar('readwrite', (fichas, trozos) => {
    fichas.delete(id);
    trozos.delete(trozosDe(id));
  });
}

/** Mete salidas enteras, todas o ninguna. Las que ya estaban se quedan como están. Devuelve cuántas eran nuevas. */
export function traer(salidas) {
  return operar('readwrite', (fichas, almacen, devolver) => {
    let nuevas = 0;
    devolver(0);
    for (const { ficha, trozos } of salidas) {
      fichas.getKey(ficha.id).onsuccess = (e) => {
        if (e.target.result !== undefined) return;
        fichas.put(ficha);
        for (const trozo of trozos) almacen.put({ ...trozo, salida: ficha.id });
        nuevas += 1;
        devolver(nuevas);
      };
    }
  });
}

/** Cierra las salidas que se quedaron a medias (cuelgue, luz, pestaña cerrada). Devuelve sus fichas. */
export async function recuperar() {
  const abiertas = (await listar()).filter((f) => f.estado === 'abierta');
  if (!abiertas.length) return [];
  const cogidos = new Set((await navigator.locks.query()).held.map((c) => c.name));
  const recuperadas = [];
  for (const { id } of abiertas.filter((f) => !cogidos.has(cerrojo(f.id)))) {
    // Se vuelve a leer: pudo terminar bien entre la lista y la mirada a los cerrojos
    const salida = await leer(id);
    if (salida?.ficha.estado !== 'abierta') continue;
    if (!salida.trozos.length) {
      await borrar(id);
      continue;
    }
    const ficha = { ...salida.ficha, estado: 'terminada', interrumpida: true, resumen: resumir(salida.trozos) };
    await guardar(ficha);
    recuperadas.push(ficha);
  }
  return recuperadas;
}
