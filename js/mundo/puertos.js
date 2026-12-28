// Los puertos de una carretera, en los dos sentidos: dónde está el pie y dónde la cima. Solo números.
// La ficha dice en «sitios» cómo se llama cada alto y más o menos dónde está: la cima es lo más alto que haya por allí,
// salvo que diga en «altos» ([puerto, metro]) dónde se corona de verdad.
// Si solo se cronometra por un lado, en «solo» ([puerto, vuelve]).
// El pie, el que diga la ficha, en «pies» ([puerto, metro, vuelve]) o en «sitios», o, si no lo dice, donde empieza la cuesta de verdad.
import { COGER } from './recorrido.js';

const CIMAS = /^(Alto|Collada|Mirador|Puerto|El Pedroso|Lago Ercina)/;
const NO_CUENTAN = ['Alto de San Esteban', 'Alto de Buenos Aires']; // Jonathan los quiere como carretera normal, y El Infanzón también: ni salida, ni fantasma, ni cuadro de la subida
const PIES = /^(Pie|Subida)|pie de/;
const COMO_SE_LLAMA = { 'Lago Ercina': 'Los Lagos' };
const MINIMO = 80; // metros de desnivel: lo que suba menos no es un puerto, es un repecho
const CORTO = 800; // metros de largo
const CERCA = 800; // hasta dónde puede quedar la cima del metro que dice la ficha
const guardados = new WeakMap();

const mismaPieza = (via, i, j) => via.saltos.every((salto) => (i > salto) === (j > salto));

/** Lo más alto que hay cerca del punto «i». */
function cimaDe(via, i) {
  const { y } = via.ficha;
  let cima = i;
  for (let j = Math.max(0, i - Math.round(CERCA / via.paso)); j <= Math.min(y.length - 1, i + CERCA / via.paso); j += 1) {
    if (y[j] > y[cima] && mismaPieza(via, i, j)) cima = j;
  }
  return cima;
}

/** La cima, sin que caiga dentro de una rotonda: ahí la carretera se corta y se da la vuelta por el aro. */
function fueraDeRotonda(via, s, vuelve) {
  const r = via.rotondas.find(({ s: [a, b] }) => s > a - COGER && s < b + COGER);
  if (!r) return s;
  return vuelve ? r.s[1] + COGER : r.s[0] - COGER;
}

/** El último punto, yendo de la cima para abajo, antes de que la carretera vuelva a subir de verdad. */
function masAbajo(via, cima, hacia) {
  const { y } = via.ficha;
  let bajo = cima;
  for (let i = cima; i >= 0 && i < y.length; i -= hacia) {
    if (!mismaPieza(via, cima, i)) break;
    if (y[i] < y[bajo]) bajo = i;
    if (y[i] > y[bajo] + Math.max(40, 0.1 * (y[cima] - y[bajo]))) break;
  }
  return bajo;
}

/** Quita lo llano del principio: el pie es el punto desde el que más puerto sale, contando lo que sube y lo que empina. */
function dondeEmpina(via, cima, bajo, hacia) {
  const { y } = via.ficha;
  let [pie, nota] = [null, 0];
  for (let i = bajo; Math.abs(cima - i) * via.paso >= CORTO; i += hacia) {
    const suya = Math.max(0, y[cima] - y[i]) ** 2 / (Math.abs(cima - i) * via.paso);
    if (suya > nota) [pie, nota] = [i, suya];
  }
  return pie;
}

/**
 * Los puertos de esa carretera: [{ nombre, vuelve, pie, cima, largo, desnivel, lado }].
 * desnivel es hasta lo más alto, aunque se corone algo después.
 * pie y cima son metros de la carretera; con «vuelve» se sube hacia atrás, así que el pie es el mayor.
 * lado es dónde queda el pie visto desde la cima, en metros [al este, al sur]: dice por qué vertiente se sube, también
 * si la misma carretera sale en otra ficha.
 */
export function puertosDe(via) {
  if (guardados.has(via)) return guardados.get(via);
  const { sitios, x, y, z } = via.ficha;
  const indice = (s) => Math.min(y.length - 1, Math.round(s / via.paso));
  const lista = [];
  for (const [nombre, s] of sitios.filter(([n]) => CIMAS.test(n) && !NO_CUENTAN.includes(n))) {
    const solo = via.ficha.solo?.find(([n]) => n === nombre)?.[1];
    for (const vuelve of [false, true]) {
      if (solo !== undefined && vuelve !== solo) continue;
      const alto = cimaDe(via, indice(s));
      const bajo = masAbajo(via, alto, vuelve ? -1 : 1);
      const dicha = via.ficha.altos?.find(([n]) => n === nombre);
      const cima = dicha ? indice(dicha[1]) : alto;
      let pie = dondeEmpina(via, alto, bajo, vuelve ? -1 : 1);
      if (pie === null) continue;
      if (!vuelve) {
        const escritos = sitios.filter(([n, m]) => PIES.test(n) && !CIMAS.test(n) && indice(m) >= bajo && indice(m) < alto).map(([, m]) => indice(m));
        if (escritos.length) pie = escritos.reduce((a, b) => (Math.abs(b - pie) < Math.abs(a - pie) ? b : a));
      }
      const puesto = via.ficha.pies?.find(([n, , v]) => n === nombre && v === vuelve);
      if (puesto) pie = indice(puesto[1]);
      const desnivel = Math.max(y[cima], y[alto]) - y[pie];
      if (desnivel < MINIMO) continue;
      const [a, b] = [pie * via.paso, fueraDeRotonda(via, cima * via.paso, vuelve)];
      lista.push({
        nombre: COMO_SE_LLAMA[nombre] ?? nombre, vuelve, pie: a, cima: b, largo: Math.abs(b - a), desnivel,
        lado: [Math.round(x[pie] - x[cima]), Math.round(z[pie] - z[cima])],
      });
    }
  }
  guardados.set(via, lista);
  return lista;
}

/** El puerto que se está subiendo en ese metro de la carretera, o null. */
export function puertoEn(via, s, vuelve) {
  return puertosDe(via).find((p) => p.vuelve === vuelve && (vuelve ? s <= p.pie && s >= p.cima : s >= p.pie && s <= p.cima)) ?? null;
}
