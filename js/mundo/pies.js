// El pie de cada puerto: dónde se pinta la salida, dónde va el cartel y dónde se pone quien cronometra. Solo números.
import { puertosDe } from './puertos.js';

const JUNTOS = 150; // metros: dos puertos que arrancan casi en el mismo sitio comparten la salida
const CARTELES = [-6, -14, -22, 10, 18, 26, 34, 42]; // metros de la línea al cartel, por orden de gusto; con menos, antes de llegar
const SEPARADOS = 14; // metros entre dos carteles
const [LADO, ORILLA] = [6.6, 4.9]; // metros del eje al cartel y a quien cronometra

/** Si en ese metro de la carretera se puede pintar o poner a alguien: ni rotondas, ni puentes, ni túneles. */
export function sirve(via, s, margen) {
  if (s < 30 || s > via.largo - 30 || via.enPuente(s, margen)) return false;
  if (via.saltoEn !== null && Math.abs(s - via.saltoEn) < 80 + margen) return false;
  return via.rotondas.every(({ s: [entra, sale] }) => s < entra - 14 - margen || s > sale + 14 + margen);
}

/** Un sitio en la orilla, de cara a quien sube: { x, y, z, giro }, o null si no se puede. */
function orilla(via, casas, s, sentido, lado, ancho) {
  if (!sirve(via, s, 0)) return null;
  const p = via.punto(s);
  const [x, , z] = via.junto(s, lado * sentido);
  const suelo = via.suelo(x, z);
  if (via.distancia(x, z, 30) < lado - 1 || casas.tocan(x, z, ancho) || Math.abs(suelo - p.y) > 1.6) return null;
  return { x, y: suelo, z, giro: p.rumbo + (sentido > 0 ? Math.PI : 0) + 0.12 };
}

/**
 * Los pies de esa carretera: [{ s, sentido, puertos, carteles: [{ x, y, z, giro, puerto }], crono: { x, y, z, giro } o null }].
 * «s» es el metro de la línea de salida; sentido 1 es subir yendo hacia delante.
 */
export function piesDe(via, casas = { tocan: () => false }) {
  const lista = [];
  const puestas = [...via.ficha.carteles, ...(via.ficha.cartelesVuelta ?? [])].map(([, s]) => s);
  for (const puerto of puertosDe(via)) {
    const sentido = puerto.vuelve ? -1 : 1;
    // Si el pie cae en una rotonda o en un puente, un poco más arriba
    let sube = 0;
    while (sube < puerto.largo / 4 && !sirve(via, puerto.pie + sentido * sube, 8)) sube += 4;
    const s = puerto.pie + sentido * sube;
    if (!sirve(via, s, 8)) continue;
    let pie = lista.find((p) => p.sentido === sentido && Math.abs(p.s - s) < JUNTOS);
    if (!pie) {
      pie = { s, sentido, puertos: [], carteles: [], crono: orilla(via, casas, s + sentido, sentido, ORILLA, 1) };
      lista.push(pie);
    }
    pie.puertos.push(puerto);
    for (const lejos of CARTELES) {
      const m = pie.s + sentido * lejos;
      const sitio = puestas.every((q) => Math.abs(q - m) >= SEPARADOS) && orilla(via, casas, m, sentido, LADO, 2.2);
      if (!sitio) continue;
      pie.carteles.push({ ...sitio, puerto });
      puestas.push(m);
      break;
    }
  }
  return lista;
}
