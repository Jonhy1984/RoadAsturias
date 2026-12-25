// Los altos de una carretera, sacados de su perfil: dónde están, desde qué lado se suben y cuánto.
import { suave } from './carretera.js';

const REPECHO = 60; // metros que hay que volver a bajar para que un alto cuente como otro
const CERCA = 800; // metros que puede haber del punto más alto a donde se corona
const SUBIDA = 12000; // el desnivel se mira en los últimos 12 km: lo de antes es el camino hasta el puerto

/** Los altos y los valles de un trozo de perfil, por orden: [{ i, alto }]. */
function vaivenes(y, desde, hasta) {
  const puntos = [];
  let [min, max] = [desde, desde];
  let sentido = 0; // 1 subiendo, -1 bajando
  for (let i = desde; i <= hasta; i += 1) {
    if (y[i] > y[max]) max = i;
    if (y[i] < y[min]) min = i;
    if (sentido >= 0 && y[max] - y[i] > REPECHO) {
      if (!sentido) puntos.push({ i: desde, alto: false });
      puntos.push({ i: max, alto: true });
      [sentido, min] = [-1, i];
    } else if (sentido <= 0 && y[i] - y[min] > REPECHO) {
      puntos.push({ i: min, alto: false });
      [sentido, max] = [1, i];
    }
  }
  if (sentido) puntos.push({ i: sentido > 0 ? max : min, alto: sentido > 0 });
  return puntos;
}

/**
 * Las subidas de una carretera: [{ s, sentido, sube, remate }]. «s» es el metro del alto.
 * Sentido 1 es subir yendo hacia delante; -1, volviendo. Un puerto con dos vertientes sale dos veces.
 * «sube» es el desnivel y «remate», lo que se sube en el último kilómetro.
 * @param minimo metros de desnivel para que cuente
 */
export function subidas(via, minimo = 140) {
  const { y } = via.ficha;
  const lista = [];
  const hasta = Math.round(SUBIDA / via.paso);
  const kilometro = Math.round(1000 / via.paso);
  // Donde la carretera salta de un sitio a otro empieza otro perfil
  // Si la ficha dice dónde se corona de verdad, ahí
  const corona = (s) => via.ficha.altos?.find(([, q]) => Math.abs(q - s) < CERCA)?.[1] ?? s;
  const cortes = [-1, ...[...via.saltos].sort((a, b) => a - b), y.length - 1];
  for (let k = 1; k < cortes.length; k += 1) {
    const puntos = vaivenes(y, cortes[k - 1] + 1, cortes[k]);
    puntos.forEach(({ i, alto }, n) => {
      if (!alto) return;
      for (const [valle, sentido] of [[puntos[n - 1], 1], [puntos[n + 1], -1]]) {
        if (!valle) continue;
        const largo = Math.abs(i - valle.i);
        const antes = (cuanto) => y[i - sentido * cuanto];
        let pie = Infinity;
        for (let m = 1; m <= Math.min(largo, hasta); m += 1) pie = Math.min(pie, antes(m));
        const sube = y[i] - pie;
        const remate = y[i] - antes(Math.min(largo, kilometro));
        // Una cuesta corta que acaba en llano no es un puerto
        if (sube >= minimo && (sube >= 200 || remate >= 25)) lista.push({ s: corona(i * via.paso), sentido, sube, remate });
      }
    });
  }
  return lista;
}

/** Lo grande que es un puerto, de 0 (una cuesta de 150 metros) a 1 (de 700 para arriba). */
export const categoria = ({ sube }) => suave(150, 700, sube);
