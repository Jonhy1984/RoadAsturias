// La red de carreteras: qué rotondas se unen, por dónde y en qué fichas está cada tramo. Es lo que deja elegir en los cruces.
//
// carreteras/red/red.json lo escribe herramientas/red.mjs leyendo todas las fichas. Lleva una lista de caminos:
//   { de, a, metros, sube, baja, rotulos: [en «de», en «a»], angulos: [en «de», en «a»], pasa, fichas: [[archivo, sDe, sA], …] }
//   «sube» y «baja» son los metros de desnivel yendo de «de» a «a». El rótulo es lo que pone la flecha de esa salida, o null.
//   «pasa» son los sitios que hay por el camino, en orden. El ángulo dice por qué lado sale de la rotonda, o null si ahí no hay rotonda. sDe y sA son los metros de esa ficha en
//   cada punta: si sDe es mayor, en esa ficha el camino se recorre hacia atrás.
import { COGER } from './recorrido.js';

const derecho = (a) => Math.atan2(Math.sin(a), Math.cos(a));

/** Los tramos entre rotondas de una carretera: [{ nombre, s, rotonda }, { nombre, s, rotonda }]. */
export function tramosDe(via) {
  const { sitios, vuelta, cierra = 0, ramal } = via.ficha;
  const { rotondas } = via;
  const tramos = [];
  let desde = { nombre: sitios[0][0], s: 0, rotonda: null };
  // Una salida que se llama como su primera rotonda no es otro sitio: es un cabo suelto
  const cabo = rotondas[0]?.nombre === desde.nombre;
  const poner = (hasta) => { if (hasta.s > desde.s) tramos.push([desde, hasta]); };
  rotondas.forEach((rotonda, i) => {
    const { nombre } = rotonda;
    const final = rotonda.s[1] >= via.largo - 1;
    const arriba = i === ramal?.arriba;
    if (!(cabo && i === 0)) poner({ nombre, s: final || arriba ? rotonda.s[1] - COGER : rotonda.s[0] - COGER, rotonda });
    // De lo alto de un ramal no se sigue: la carretera continúa desde la rotonda de la que salía
    const sale = arriba ? rotondas[ramal.desde] : rotonda;
    desde = { nombre: sale.nombre, s: arriba ? (ramal.salto + 1) * via.paso + COGER : rotonda.s[1] + COGER, rotonda: sale };
  });
  if (vuelta) poner({ nombre: rotondas[cierra].nombre, s: via.largo - COGER, rotonda: rotondas[cierra] });
  return tramos;
}

export class Red {
  constructor({ caminos }) { this.caminos = caminos; }

  /** Todos los sitios de los que se puede salir. El primero, la escalera 1. */
  get sitios() {
    const todos = [...new Set(this.caminos.flatMap((c) => [c.de, c.a]))];
    const [salida, ...resto] = [...todos.filter((n) => /^Escalera/.test(n)), ...todos.filter((n) => !/^Escalera/.test(n)).sort((a, b) => a.localeCompare(b, 'es'))];
    return [salida, ...resto];
  }

  /**
   * Por dónde se puede salir de un sitio, de izquierda a derecha según se llega.
   * @param llega la opción por la que se viene, si se viene de alguna
   * Cada opción: { camino, vuelve (si se recorre de «a» a «de»), nombre, destino, pasa, metros, sube, giro, atras }.
   * El giro es 0 de frente, más hacia la derecha y menos hacia la izquierda.
   */
  opciones(sitio, llega = null) {
    const entrada = llega && llega.camino.angulos[llega.vuelve ? 0 : 1];
    const lista = this.caminos.flatMap((camino) => [false, true].filter((vuelve) => (vuelve ? camino.a : camino.de) === sitio).map((vuelve) => {
      const angulo = camino.angulos[vuelve ? 1 : 0];
      const atras = Boolean(llega) && llega.camino === camino && llega.vuelve !== vuelve;
      return {
        camino, vuelve, atras,
        rotulo: camino.rotulos[vuelve ? 1 : 0],
        destino: vuelve ? camino.de : camino.a,
        metros: camino.metros,
        pasa: vuelve ? [...camino.pasa].reverse() : camino.pasa,
        sube: vuelve ? camino.baja : camino.sube,
        giro: atras ? -Math.PI : Number.isFinite(angulo) && Number.isFinite(entrada) ? derecho(angulo - entrada - Math.PI) : 0,
      };
    }));
    // Lo que pone la flecha; si hay varios caminos por esa salida, lo que los distinga
    const nombres = lista.map(({ rotulo, destino, pasa }) => [rotulo, destino, pasa.find((n) => n.startsWith('Alto '))?.replace(/^Alto (de )?/, '').replace(/^l/, 'L'), pasa[0]]);
    lista.forEach((o, i) => {
      const suyo = nombres[i].findIndex((n, k) => n && nombres.every((otros, j) => j === i || otros[k] !== n));
      o.nombre = o.atras ? 'Dar la vuelta' : nombres[i][suyo] ?? o.destino;
    });
    return lista.sort((a, b) => a.atras - b.atras || a.giro - b.giro);
  }

  /** Lo que se hace si no se dice nada: seguir por la misma ficha o, si se acaba, lo más recto. */
  porDefecto(opciones, { archivo, s, vuelve }) {
    const siguen = opciones.filter((o) => !o.atras);
    const enFicha = (o) => o.camino.fichas.some(([nombre, de, a]) => {
      if (nombre !== archivo) return false;
      const [sale, llega] = o.vuelve ? [a, de] : [de, a];
      return llega < sale === vuelve && Math.abs(sale - s) < 400;
    });
    return siguen.find(enFicha) ?? siguen.sort((a, b) => Math.abs(a.giro) - Math.abs(b.giro))[0] ?? opciones[0];
  }
}

/** En qué ficha se rueda una opción: la que ya se tiene o, si no está en ella, la más corta. [archivo, sSale, sLlega] */
export function fichaDe({ camino, vuelve }, archivo) {
  const ficha = camino.fichas.find(([nombre]) => nombre === archivo) ?? camino.fichas[0];
  return vuelve ? [ficha[0], ficha[2], ficha[1]] : ficha;
}
