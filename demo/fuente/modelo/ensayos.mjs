// Para el taller del modelo: lee las articulaciones en reposo y escribe dónde va cada hueso en cada ensayo.
//   node ensayos.mjs reposo.json ensayos.json
import { readFileSync, writeFileSync } from 'node:fs';
import { colocar, ENSAYOS, HUESOS, PIEZAS_BICI } from '../esqueleto.js';
const reposo = JSON.parse(readFileSync(process.argv[2]));
writeFileSync(process.argv[3], JSON.stringify({ huesos: HUESOS, piezas: PIEZAS_BICI, ensayos: ENSAYOS.map((e) => colocar(reposo, e)) }));
