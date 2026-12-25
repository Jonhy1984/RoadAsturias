// Las marchas del cambio virtual y qué cuesta hay que pedirle al rodillo para que cada una pese lo suyo.
//
// Con un solo piñón, la cadena no se mueve: lo que cambia es la dureza. Se calcula la fuerza que haría falta en
// una bici de verdad con esa marcha, a esa cadencia y en esa cuesta, y se busca la cuesta que hace que el rodillo,
// con el plato y el piñón que lleva puestos, pida la misma en los pedales.
import { BICI, resistencia } from '../fisica/velocidad.js';

/** Vueltas de rueda por pedalada de las 24 marchas de Zwift, según zwiftinsider.com/virtual-shifting (25-12-2026). */
export const ZWIFT = [
  0.75, 0.87, 0.99, 1.11, 1.23, 1.38, 1.53, 1.68, 1.86, 2.04, 2.22, 2.4,
  2.61, 2.82, 3.03, 3.24, 3.49, 3.74, 3.99, 4.24, 4.54, 4.84, 5.14, 5.49,
];
/** El piñón del Zwift Cog. */
export const COG = 14;
export const DIENTES = { platos: { min: 20, max: 70, cuantos: 3 }, pinones: { min: 9, max: 60, cuantos: 13 } };

const PERIMETRO = 2.1; // metros por vuelta de una rueda de carretera
const GRAVEDAD = 9.81;
const IGUALES = 1.03; // dos marchas que se lleven menos que esto son la misma
const CADENCIA_MINIMA = 40; // por debajo ya se está parando, y el cálculo no debe irse con ella

const conComa = (n) => n.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** De la más blanda a la más dura: { desarrollo, nombre }. Con platos y piñones propios se quitan las repetidas. */
export function marchasDe({ tipo, platos, pinones }) {
  if (tipo !== 'propio') return ZWIFT.map((desarrollo) => ({ desarrollo, nombre: conComa(desarrollo) }));
  return platos.flatMap((plato) => pinones.map((pinon) => ({ desarrollo: plato / pinon, nombre: `${plato}×${pinon}` })))
    .sort((a, b) => a.desarrollo - b.desarrollo)
    .reduce((lista, marcha) => (lista.length && marcha.desarrollo / lista.at(-1).desarrollo < IGUALES ? lista : [...lista, marcha]), []);
}

/** Lee «52, 36» o «11 12 13». Falla, diciendo por qué, si no lo entiende. cual: 'platos' o 'pinones'. */
export function leerDientes(texto, cual) {
  const { min, max, cuantos } = DIENTES[cual];
  const nombre = cual === 'platos' ? 'platos' : 'piñones';
  if (/\d\s*[-–]\s*\d/.test(texto)) throw new Error(`Pon los ${nombre} uno a uno, separados por comas. Con «11-34» no sé cuáles hay en medio.`);
  const numeros = (texto.match(/[^\s,;/]+/g) ?? []).map(Number);
  if (!numeros.length) throw new Error(`Faltan los ${nombre}.`);
  if (numeros.some((n) => !Number.isInteger(n) || n < min || n > max)) throw new Error(`Los ${nombre} tienen que ser números de dientes, entre ${min} y ${max}.`);
  const distintos = [...new Set(numeros)].sort((a, b) => a - b);
  if (distintos.length > cuantos) throw new Error(`Caben ${cuantos} ${nombre} como mucho.`);
  return distintos;
}

/**
 * La cuesta que hay que pedirle al rodillo, en %.
 * @param datos {{ pendiente: number, desarrollo: number, fisico: number, cadencia: number, peso: number, bici?: object }}
 * pendiente, la de la carretera; desarrollo, el de la marcha; fisico, plato entre piñón de los que mueven la cadena;
 * bici, la de velocidad.js con la que se hacen las cuentas de la velocidad: así lo que pesa la marcha cuadra con lo que se corre
 */
export function cuestaParaMarcha({ pendiente, desarrollo, fisico, cadencia, peso, bici = BICI }) {
  const porSegundo = (Math.max(cadencia, CADENCIA_MINIMA) / 60) * PERIMETRO;
  // La misma fuerza en el pedal, pasada de la rueda de mentira a la del rodillo
  const fuerza = (resistencia(porSegundo * desarrollo, peso, pendiente, bici) * desarrollo) / fisico;
  // El aire y el roce de su propia rueda ya los pone él
  const queda = fuerza - resistencia(porSegundo * fisico, peso, 0);
  const seno = Math.min(0.9, Math.max(-0.9, queda / ((peso + BICI.peso) * GRAVEDAD)));
  return Math.tan(Math.asin(seno)) * 100;
}

/** Lo que mide el rodillo de verdad: vueltas de rueda por pedalada. velocidad en km/h. */
export const desarrolloMedido = (velocidad, cadencia) => velocidad / 3.6 / ((cadencia / 60) * PERIMETRO);
