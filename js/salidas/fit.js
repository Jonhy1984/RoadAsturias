// Convierte una salida en un archivo FIT de actividad, el que entienden Garmin, Strava e Intervals.
// Formato: developer.garmin.com/fit/protocol y developer.garmin.com/fit/file-types/activity
import { calorias, enFila, resumir } from './modelo.js';

const EPOCA_FIT = 631065600; // 31-12-1989, en segundos: desde ahí cuenta el tiempo el FIT

// Tipos de dato: [código, bytes, valor que significa «sin dato»]
const ENUM = [0x00, 1, 0xff];
const U8 = [0x02, 1, 0xff];
const U16 = [0x84, 2, 0xffff];
const U32 = [0x86, 4, 0xffffffff];
const S32 = [0x85, 4, 0x7fffffff];
const U32Z = [0x8c, 4, 0];
const TEXTO = [0x07, 13, 0]; // «RoadAsturias» y el cero del final
const TITULO = [0x07, 80, 0]; // con acentos, que ocupan dos, y el cero del final

// Mensajes que se usan: su número y, de cada campo, su número y su tipo
const MENSAJES = {
  archivo: [0, { tipo: [0, ENUM], fabricante: [1, U16], producto: [2, U16], serie: [3, U32Z], creado: [4, U32], nombre: [8, TEXTO] }],
  aparato: [23, { hora: [253, U32], indice: [0, U8], fabricante: [2, U16], producto: [4, U16], nombre: [27, TEXTO] }],
  // El entreno que se hizo. De aquí saca Intervals el nombre de la actividad; Garmin no le hace caso y pone el suyo
  entreno: [26, { deporte: [4, ENUM], pasos: [6, U16], nombre: [8, TITULO] }],
  suceso: [21, { hora: [253, U32], suceso: [0, ENUM], tipo: [1, ENUM] }],
  punto: [20, { hora: [253, U32], pulso: [3, U8], cadencia: [4, U8], metros: [5, U32], velocidad: [6, U16], vatios: [7, U16] }],
  puntoConAltura: [20, { hora: [253, U32], altura: [2, U16], pulso: [3, U8], cadencia: [4, U8], metros: [5, U32], velocidad: [6, U16], vatios: [7, U16] }],
  puntoConMapa: [20, { hora: [253, U32], lat: [0, S32], lon: [1, S32], altura: [2, U16], pulso: [3, U8], cadencia: [4, U8], metros: [5, U32], velocidad: [6, U16], vatios: [7, U16] }],
  vuelta: [19, {
    indice: [254, U16], hora: [253, U32], suceso: [0, ENUM], tipo: [1, ENUM], inicio: [2, U32], transcurrido: [7, U32], rodado: [8, U32],
    metros: [9, U32], kcal: [11, U16], velocidad: [13, U16], maxVelocidad: [14, U16], pulso: [15, U8], maxPulso: [16, U8], cadencia: [17, U8], maxCadencia: [18, U8], vatios: [19, U16], maxVatios: [20, U16],
    motivo: [24, ENUM], deporte: [25, ENUM], modalidad: [39, ENUM], julios: [41, U32],
  }],
  sesion: [18, {
    indice: [254, U16], hora: [253, U32], suceso: [0, ENUM], tipo: [1, ENUM], inicio: [2, U32], deporte: [5, ENUM], modalidad: [6, ENUM],
    transcurrido: [7, U32], rodado: [8, U32], metros: [9, U32], kcal: [11, U16], velocidad: [14, U16], maxVelocidad: [15, U16], pulso: [16, U8], maxPulso: [17, U8], cadencia: [18, U8], maxCadencia: [19, U8],
    vatios: [20, U16], maxVatios: [21, U16], desnivel: [22, U16], primeraVuelta: [25, U16], vueltas: [26, U16], motivo: [28, ENUM], julios: [48, U32],
    animo: [192, U8], esfuerzo: [193, U8], // workout_feel y workout_rpe, los que apunta un reloj Garmin
  }],
  actividad: [34, { hora: [253, U32], rodado: [0, U32], sesiones: [1, U16], tipo: [2, ENUM], suceso: [3, ENUM], tipoSuceso: [4, ENUM], horaLocal: [5, U32] }],
};

// Valores de los listados del FIT
const DESARROLLO = 255; // fabricante sin número propio: Garmin los reparte solo a empresas
const CICLISMO = 2;
const INTERIOR = 6; // indoor_cycling: rodillo a secas
const VIRTUAL = 58; // virtual_activity: rodillo con kilómetros de mentira, como los de Zwift
const CRONO = 0; // suceso: el cronómetro
const EN_MARCHA = 0;
const FIN = 1;
const PARADO = 4;

const TABLA_CRC = [0x0000, 0xcc01, 0xd801, 0x1400, 0xf001, 0x3c00, 0x2800, 0xe401, 0xa001, 0x6c00, 0x7800, 0xb401, 0x5000, 0x9c01, 0x8801, 0x4400];

function crc(bytes) {
  let suma = 0;
  for (const byte of bytes) {
    for (const mitad of [byte & 15, byte >> 4]) suma = (suma >> 4) ^ TABLA_CRC[suma & 15] ^ TABLA_CRC[mitad];
  }
  return [suma & 255, suma >> 8];
}

class Escritor {
  #bytes = [];
  #definidos = [];

  #numero(valor, largo) {
    for (let i = 0; i < largo; i += 1) this.#bytes.push(Math.floor(valor / 256 ** i) & 255);
  }

  poner(clave, valores) {
    const [numero, campos] = MENSAJES[clave];
    let local = this.#definidos.indexOf(clave);
    if (local < 0) {
      local = this.#definidos.push(clave) - 1;
      this.#bytes.push(0x40 | local, 0, 0); // definición, con los números empezando por el byte pequeño
      this.#numero(numero, 2);
      this.#bytes.push(Object.keys(campos).length);
      for (const [campo, [codigo, largo]] of Object.values(campos)) this.#bytes.push(campo, largo, codigo);
    }
    this.#bytes.push(local);
    for (const [nombre, [, tipo]] of Object.entries(campos)) {
      const [, largo, vacio] = tipo;
      const valor = valores[nombre];
      if (tipo === TEXTO || tipo === TITULO) {
        // Con encodeInto no se parte una letra por la mitad
        const letras = new Uint8Array(largo);
        new TextEncoder().encodeInto(valor, letras.subarray(0, -1));
        this.#bytes.push(...letras);
      }
      // Lo que se pase del tope se queda en el tope, para que no se lea como «sin dato»
      else this.#numero(valor === null ? vacio : tipo === U32Z || tipo === S32 ? valor : Math.min(Math.max(0, valor), vacio - 1), largo);
    }
  }

  cerrar() {
    const largo = this.#bytes.length;
    const cabecera = [14, 0x20, 2195 & 255, 2195 >> 8, largo & 255, (largo >> 8) & 255, (largo >> 16) & 255, largo >>> 24, 0x2e, 0x46, 0x49, 0x54];
    cabecera.push(...crc(cabecera));
    const todo = new Uint8Array(cabecera.length + largo + 2);
    todo.set(cabecera);
    todo.set(this.#bytes, cabecera.length);
    todo.set(crc(todo.subarray(0, -2)), todo.length - 2);
    return todo;
  }
}

/** Número de serie a partir del id, para que dos salidas distintas no parezcan la misma. */
function serieDe(id) {
  let serie = 7;
  for (const letra of id) serie = (Math.imul(serie, 31) + letra.charCodeAt(0)) >>> 0;
  return serie || 1;
}

// El FIT lleva los metros en centímetros y la velocidad en milímetros por segundo
const aCentimetros = (metros) => (metros === null ? null : Math.round(metros * 100));
// La altura va en quintos de metro, contados desde 500 metros bajo el mar
const aQuintos = (altura) => (altura === null ? null : Math.round((altura + 500) * 5));
// La posición va en semicírculos: media vuelta al mundo son 2^31
const aSemicirculos = (grados) => (grados === null ? null : Math.round((grados / 180) * 2 ** 31));
const aMilimetros = (velocidad) => (velocidad === null ? null : Math.round(velocidad * 1000));

/** Cómo ha ido, del 0 al 100. Nuestro ánimo va del 1, lo mejor, al 5; en el FIT, lo mejor es 100. El esfuerzo va de diez en diez. */
const aCien = ({ animo, esfuerzo } = {}) => ({ animo: animo ? (5 - animo) * 25 : null, esfuerzo: esfuerzo ? esfuerzo * 10 : null });

/** @param desfase minutos de la hora local respecto a la universal, el día de la salida */
export function crearFit({ ficha, trozos }, desfase = -new Date(ficha.inicio).getTimezoneOffset()) {
  const fila = enFila(trozos);
  const cero = Math.floor(ficha.inicio / 1000) - EPOCA_FIT;
  const inicio = cero + fila[0].segundo;
  const fin = cero + fila.at(-1).segundo + 1; // el último punto también dura un segundo
  const transcurrido = (fin - inicio) * 1000;
  const rodado = Math.min(ficha.duracion, transcurrido);
  const { vatios, maxVatios, cadencia, maxCadencia, pulso, maxPulso, julios, metros, maxVelocidad, desnivel = null } = resumir(trozos);
  const cuentas = {
    indice: 0, hora: fin, tipo: FIN, inicio, transcurrido, rodado, deporte: CICLISMO, modalidad: metros === null ? INTERIOR : VIRTUAL,
    metros: aCentimetros(metros),
    velocidad: metros === null || !rodado ? null : aMilimetros((metros * 1000) / rodado),
    maxVelocidad: aMilimetros(maxVelocidad),
    vatios, maxVatios, cadencia, maxCadencia, pulso, maxPulso, julios, kcal: calorias(julios),
  };

  // Las salidas de antes de la 0.44 y las que no van por una carretera no llevan mapa
  const clase = fila.some((p) => p.lat !== null) ? 'puntoConMapa' : desnivel === null ? 'punto' : 'puntoConAltura';
  const fit = new Escritor();
  const nombre = 'RoadAsturias';
  fit.poner('archivo', { tipo: 4, fabricante: DESARROLLO, producto: 0, serie: serieDe(ficha.id), creado: inicio, nombre });
  fit.poner('aparato', { hora: inicio, indice: 0, fabricante: DESARROLLO, producto: 0, nombre });
  if (ficha.entreno) fit.poner('entreno', { deporte: CICLISMO, pasos: 0, nombre: ficha.entreno });
  fila.forEach((punto, i) => {
    const hora = cero + punto.segundo;
    const anterior = fila[i - 1];
    if (punto.tramo !== anterior?.tramo) {
      if (anterior) fit.poner('suceso', { hora: cero + anterior.segundo + 1, suceso: CRONO, tipo: PARADO });
      fit.poner('suceso', { hora, suceso: CRONO, tipo: EN_MARCHA });
    }
    fit.poner(clase, { hora, lat: aSemicirculos(punto.lat), lon: aSemicirculos(punto.lon), altura: aQuintos(punto.altura), vatios: punto.vatios, cadencia: punto.cadencia, pulso: punto.pulso, metros: aCentimetros(punto.metros), velocidad: aMilimetros(punto.velocidad) });
  });
  fit.poner('suceso', { hora: fin, suceso: CRONO, tipo: PARADO });
  fit.poner('vuelta', { ...cuentas, suceso: 9, motivo: 7 });
  fit.poner('sesion', { ...cuentas, ...aCien(ficha.sensacion), suceso: 8, motivo: 0, desnivel, primeraVuelta: 0, vueltas: 1 });
  fit.poner('actividad', { hora: fin, rodado, sesiones: 1, tipo: 0, suceso: 26, tipoSuceso: FIN, horaLocal: fin + desfase * 60 });
  return fit.cerrar();
}
