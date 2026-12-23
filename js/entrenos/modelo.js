// Qué es un entreno: la ficha, sus límites y las cuentas. Sin pantalla ni almacén.
//
// { version, nombre, carpeta, unidad: 'ftp' | 'w', bloques: [...] }, y cada bloque es uno de:
//   { tipo: 'calentamiento' | 'calma', segundos, desde, hasta }
//   { tipo: 'series', repeticiones, segundos, valor, descanso: { segundos, valor } }
//   { tipo: 'constante', segundos, valor }
// Las potencias van todas en la unidad del entreno: % de FTP o vatios.

export const VERSION = 1;

export const CARPETAS = {
  recuperacion: 'Recuperación',
  fondo: 'Fondo',
  tempo: 'Tempo',
  sweetspot: 'Sweet spot',
  umbral: 'Umbral',
  vo2: 'VO2 máx',
  anaerobico: 'Anaeróbico',
  otros: 'Otros',
};

export const TIPOS = {
  calentamiento: 'Calentamiento',
  constante: 'Rodaje tortura',
  series: 'Series',
  calma: 'Vuelta a la calma',
};

/**
 * Zonas por intensidad, en % de FTP. Las seis primeras y sus colores son las de Zwift
 * (zwiftinsider.com/power-zone-colors). La séptima, el rojo oscuro, es nuestra.
 */
export const ZONAS = [
  { desde: 0, nombre: 'menos de 60 %' },
  { desde: 60, nombre: '60 a 75 %' },
  { desde: 76, nombre: '76 a 89 %' },
  { desde: 90, nombre: '90 a 104 %' },
  { desde: 105, nombre: '105 a 118 %' },
  { desde: 119, nombre: '119 a 150 %' },
  { desde: 151, nombre: 'más de 150 %' },
];

export const LIMITES = {
  ftp: { min: 20, max: 300 },
  w: { min: 20, max: 1500 },
  segundos: { min: 1, max: 6 * 3600 },
  entreSeries: { min: 0, max: 3600 },
  repeticiones: { min: 1, max: 99 },
  fichaFtp: { min: 50, max: 600 },
  bloques: 50,
  nombre: 60,
};

const esRampa = (tipo) => tipo === 'calentamiento' || tipo === 'calma';
export const encajar = (n, { min, max }) => Math.min(max, Math.max(min, Math.round(n)));
export const dentro = (n, { min, max }) => Number.isInteger(n) && n >= min && n <= max;

// ---------- Crear ----------

/** Bloque nuevo con valores de partida. Con unidad en vatios hace falta el FTP. */
export function bloqueNuevo(tipo, unidad = 'ftp', ftp) {
  const bloque = {
    calentamiento: { tipo, segundos: 600, desde: 50, hasta: 75 },
    constante: { tipo, segundos: 2700, valor: 70 },
    series: { tipo, repeticiones: 4, segundos: 300, valor: 100, descanso: { segundos: 180, valor: 50 } },
    calma: { tipo, segundos: 600, desde: 65, hasta: 40 },
  }[tipo];
  return unidad === 'w' ? convertirBloque(bloque, (v) => encajar((v * (ftp ?? 200)) / 100, LIMITES.w)) : bloque;
}

export function entrenoNuevo(carpeta = 'otros') {
  return {
    version: VERSION,
    nombre: '',
    carpeta,
    unidad: 'ftp',
    bloques: ['calentamiento', 'series', 'calma'].map((tipo) => bloqueNuevo(tipo)),
  };
}

// ---------- Comprobar ----------

function numero(valor, limites, que) {
  if (!dentro(valor, limites)) throw new Error(`${que} tiene que estar entre ${limites.min} y ${limites.max}`);
  return valor;
}

function leerBloque(dato, unidad) {
  const potencia = (v) => numero(v, LIMITES[unidad], 'La potencia');
  const segundos = numero(dato?.segundos, LIMITES.segundos, 'La duración en segundos');
  // Hasta la versión 0.7 el rodaje a ritmo constante se llamaba descanso
  const tipo = dato.tipo === 'descanso' ? 'constante' : dato.tipo;
  if (esRampa(tipo)) return { tipo, segundos, desde: potencia(dato.desde), hasta: potencia(dato.hasta) };
  if (tipo === 'constante') return { tipo, segundos, valor: potencia(dato.valor) };
  if (tipo === 'series') {
    return {
      tipo,
      repeticiones: numero(dato.repeticiones, LIMITES.repeticiones, 'El número de series'),
      segundos,
      valor: potencia(dato.valor),
      descanso: {
        segundos: numero(dato.descanso?.segundos, LIMITES.entreSeries, 'El descanso en segundos'),
        valor: potencia(dato.descanso.valor),
      },
    };
  }
  throw new Error('Hay un bloque de un tipo que no conozco');
}

/** Devuelve una copia limpia de una ficha venida de fuera, o falla explicando por qué. */
export function leerEntreno(dato) {
  if (!dato || typeof dato !== 'object' || !Array.isArray(dato.bloques)) throw new Error('No es un entreno de RoadAsturias');
  if (dato.version !== VERSION) throw new Error('Es de otra versión del programa');
  if (!Object.hasOwn(LIMITES, dato.unidad) || !['ftp', 'w'].includes(dato.unidad)) throw new Error('No dice si va en vatios o en % de FTP');
  if (!dato.bloques.length || dato.bloques.length > LIMITES.bloques) throw new Error(`Tiene que tener entre 1 y ${LIMITES.bloques} bloques`);
  const nombre = typeof dato.nombre === 'string' ? dato.nombre.trim().slice(0, LIMITES.nombre) : '';
  if (!nombre) throw new Error('No tiene nombre');
  return {
    version: VERSION,
    nombre,
    carpeta: Object.hasOwn(CARPETAS, dato.carpeta) ? dato.carpeta : 'otros',
    unidad: dato.unidad,
    bloques: dato.bloques.map((bloque) => leerBloque(bloque, dato.unidad)),
  };
}

// ---------- Cuentas ----------

/**
 * El entreno en fila, trozo a trozo, tal como se va a pedalear:
 * { bloque, tipo, inicio, segundos, desde, hasta, serie?, series? }.
 * El tipo es el del bloque, y 'descanso' en los huecos entre series.
 * Entre series hay descanso; después de la última, no: se pasa al bloque siguiente.
 * Los que vienen de Intervals traen la fila ya hecha. Sus tramos pueden llevar además un texto para quien
 * pedalea, y «libre»: sin vatios pedidos, con desde y hasta solo para dibujarlo.
 */
export function tramos({ bloques, fila: hecha }) {
  if (hecha) return hecha;
  const fila = [];
  let inicio = 0;
  const poner = (bloque, tipo, segundos, desde, hasta = desde, extra = {}) => {
    if (!segundos) return;
    fila.push({ bloque, tipo, inicio, segundos, desde, hasta, ...extra });
    inicio += segundos;
  };
  bloques.forEach((b, i) => {
    if (esRampa(b.tipo)) poner(i, b.tipo, b.segundos, b.desde, b.hasta);
    else if (b.tipo === 'constante') poner(i, b.tipo, b.segundos, b.valor);
    else {
      for (let serie = 1; serie <= b.repeticiones; serie += 1) {
        poner(i, 'series', b.segundos, b.valor, b.valor, { serie, series: b.repeticiones });
        if (serie < b.repeticiones) poner(i, 'descanso', b.descanso.segundos, b.descanso.valor);
      }
    }
  });
  return fila;
}

export function duracion(entreno) {
  return tramos(entreno).reduce((total, t) => total + t.segundos, 0);
}

function convertirBloque(b, pasar) {
  if (esRampa(b.tipo)) return { ...b, desde: pasar(b.desde), hasta: pasar(b.hasta) };
  if (b.tipo === 'constante') return { ...b, valor: pasar(b.valor) };
  return { ...b, valor: pasar(b.valor), descanso: { ...b.descanso, valor: pasar(b.descanso.valor) } };
}

/** Pasa una potencia de una unidad a la otra. Sin FTP no se puede: devuelve undefined. */
export function enLaOtra(valor, unidad, ftp) {
  if (!ftp) return undefined;
  return Math.round(unidad === 'ftp' ? (valor * ftp) / 100 : (valor * 100) / ftp);
}

const porcentaje = (valor, unidad, ftp) => (unidad === 'ftp' ? valor : (valor * 100) / ftp);

/** Zona de una potencia, de 1 a 7. En vatios y sin FTP no se sabe: devuelve undefined. */
export function zona(valor, unidad, ftp) {
  if (unidad === 'w' && !ftp) return undefined;
  const redondo = Math.round(porcentaje(valor, unidad, ftp));
  return ZONAS.findLastIndex((z) => redondo >= z.desde) + 1;
}

/** Parte un tramo por donde cambia de zona: una rampa puede pasar por varias. */
export function porZonas(tramo, unidad, ftp) {
  const { desde, hasta, inicio, segundos } = tramo;
  const cortes = [0, 1];
  if (desde !== hasta && (unidad === 'ftp' || ftp)) {
    const [a, b] = [desde, hasta].map((v) => porcentaje(v, unidad, ftp));
    cortes.push(...ZONAS.map((z) => (z.desde - a) / (b - a)).filter((p) => p > 0 && p < 1));
    cortes.sort((x, y) => x - y);
  }
  const potencia = (p) => desde + (hasta - desde) * p;
  return cortes.slice(1).map((fin, i) => ({
    inicio: inicio + segundos * cortes[i],
    segundos: segundos * (fin - cortes[i]),
    desde: potencia(cortes[i]),
    hasta: potencia(fin),
    zona: tramo.libre ? undefined : zona(potencia((cortes[i] + fin) / 2), unidad, ftp),
  }));
}

/** El mismo entreno en la otra unidad, redondeado y dentro de los límites. */
export function cambiarUnidad(entreno, unidad, ftp) {
  if (unidad === entreno.unidad) return entreno;
  if (!ftp) throw new Error('Sin FTP no se puede pasar de una unidad a otra');
  const pasar = (v) => encajar(enLaOtra(v, entreno.unidad, ftp), LIMITES[unidad]);
  return { ...entreno, unidad, bloques: entreno.bloques.map((b) => convertirBloque(b, pasar)) };
}

export function formatoDuracion(segundos) {
  const horas = Math.floor(segundos / 3600);
  const minutos = Math.floor(segundos / 60) % 60;
  const resto = segundos % 60;
  return [horas && `${horas} h`, minutos && `${minutos} min`, resto && `${resto} s`].filter(Boolean).join(' ') || '0 min';
}
