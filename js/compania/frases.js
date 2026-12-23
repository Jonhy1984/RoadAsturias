// Todo lo que se dice por la carretera. Cada montón, en su archivo de la carpeta «frases».
// Salen al azar y ninguna se repite hasta haber dicho todas las suyas (de eso se encarga memoria.js).
//
// siempre: valen en cualquier sitio. cuesta: solo salen subiendo.
// Cortas, de 62 letras como mucho: se leen dando pedales. Ni nombres de personas de verdad ni marcas.
import { CASA } from './frases/casa.js';
import { CUADRILLAS } from './frases/cuadrillas.js';
import { PROS } from './frases/pros.js';

export { AHORA } from './frases/ahora.js';
export { DICHOS } from './frases/dichos.js';
export { FAMOSOS } from './frases/famosos.js';
export { REGALOS } from './frases/regalos.js';
export { ESCAPADO, PELOTON, RESPUESTAS } from './frases/escenas.js';

export const FRASES = { ...PROS, ...CASA, ...CUADRILLAS };
