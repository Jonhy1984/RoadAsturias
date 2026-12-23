// La red de carreteras: qué rotondas se unen, por dónde y en qué fichas está cada tramo. Es lo que deja elegir en los cruces.
//
// carreteras/red/red.json lo escribe herramientas/red.mjs leyendo todas las fichas. Lleva una lista de caminos:
//   { de, a, metros, sube, baja, rotulos: [en «de», en «a»], angulos: [en «de», en «a»], pasa, fichas: [[archivo, sDe, sA], …],
//     puntas: [en «de», en «a»] }
//   «sube» y «baja» son los metros de desnivel yendo de «de» a «a». El rótulo es lo que pone la flecha de esa salida, o null.
//   «pasa» son los sitios que hay por el camino, en orden. El ángulo dice por qué lado sale de la rotonda, o null si ahí no hay rotonda. sDe y sA son los metros de esa ficha en cada punta: si sDe es mayor, en esa ficha el camino se recorre hacia atrás.
//   «puntas» es el dibujo de los primeros 3,5 km por cada punta, para el minimapa: x, z, x, z… en metros desde el centro de la rotonda.
import { COGER } from './recorrido.js';

/** De un ángulo cualquiera, el giro. Volver casi por donde se vino es siempre por la izquierda, que es como se hace en una rotonda. */
const giroDe = (a) => { const giro = Math.atan2(Math.sin(a), Math.cos(a)); return giro > 2.8 ? giro - Math.PI * 2 : giro; };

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

/**
 * De dónde se puede salir a rodar libre: [cómo se llama, a qué rotonda se llega, por qué carretera, cuántos metros antes].
 * La carretera por la que se llega es la más recta y llana.
 */
export const SALIDAS = [
  ['Gijón', 'El Molinón', 'Escalera 1', Infinity],
  ['La Villa', 'La Villa', 'La Campa', 1000],
  ['Avilés', 'Avilés', 'Gijón', 1000],
  ['La Pola', 'La Pola', 'Gijón', 1000],
  ['Langreo', 'Langreo', 'Santo Emiliano', 1000],
  ['Arriondas', 'Arriondas', 'La Pola', 1000],
  ['Pola de Lena', 'Pola de Lena', 'Mieres', 1000],
];

/** El primer puerto que se sube, sin lo de «Alto de». */
export const alto = (pasa) => { const puerto = pasa.find((n) => n.startsWith('Alto ')); return puerto && corto(puerto); };

/** «Alto de la Colladiella» se queda en «La Colladiella». */
const corto = (n) => n.replace(/^Alto del /, 'El ').replace(/^Alto (de )?/, '').replace(/^l/, 'L');

/** «La Granda» y «Granda» se confunden en un cartel, aunque sean dos sitios. */
const sinArticulo = (n) => n.replace(/^(El|La|Los|Las) /, '');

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
        giro: atras ? -Math.PI : Number.isFinite(angulo) && Number.isFinite(entrada) ? giroDe(angulo - entrada - Math.PI) : 0,
      };
    }));
    // Lo que pone la flecha; si hay varios caminos por esa salida, lo que los distinga
    const nombres = lista.map(({ rotulo, destino, pasa }) => [rotulo, destino, alto(pasa), pasa[0] && corto(pasa[0])]);
    const suyos = nombres.map((mios, i) => mios.filter((n, k) => n && nombres.every((otros, j) => j === i || otros[k] !== n)));
    lista.forEach((o, i) => { o.nombre = o.atras ? 'Dar la vuelta' : suyos[i][0] ?? o.destino; });
    // Si dos solo se distinguen en el artículo, uno pasa a llamarse por lo siguiente que tenga suyo
    lista.forEach((o, i) => {
      const seConfunde = (n) => lista.some((otra) => otra !== o && sinArticulo(otra.nombre) === sinArticulo(n));
      if (!o.atras && seConfunde(o.nombre)) o.nombre = suyos[i].find((n) => !seConfunde(n)) ?? o.nombre;
    });
    return lista.sort((a, b) => a.atras - b.atras || a.giro - b.giro);
  }

  /**
   * A qué otros sitios lleva una opción, del más cercano al más lejano: lo que se podrá elegir en la rotonda siguiente y,
   * siguiendo de frente, en las de después. Es la letra pequeña del cartel, así que son pocos.
   * @param sin nombres que no hay que repetir: los de las otras flechas de la rotonda
   */
  masAlla(opcion, sin = [], cuantos = 3) {
    const sale = opcion.vuelve ? opcion.camino.a : opcion.camino.de;
    const nombres = [];
    const vistos = new Set([sale]);
    let va = opcion;
    while (va && nombres.length < cuantos && !vistos.has(va.destino)) {
      vistos.add(va.destino);
      const siguen = this.opciones(va.destino, va).filter((o) => !o.atras && !vistos.has(o.destino)).sort((a, b) => Math.abs(a.giro) - Math.abs(b.giro));
      for (const o of siguen) {
        const nombre = o.nombre.replace(/^Cruce de /, '');
        if (![opcion.nombre, ...sin, ...nombres].includes(nombre)) nombres.push(nombre);
      }
      va = siguen.find((o) => Math.abs(o.giro) < Math.PI / 4);
    }
    return nombres.slice(0, cuantos);
  }

  /** El camino que lleva esa ficha en su metro «s», y si se recorre de «a» a «de» yendo hacia donde se va. Null si ahí no hay ninguno. */
  enFicha(archivo, s, vuelve) {
    for (const camino of this.caminos) {
      const ficha = camino.fichas.find(([nombre, de, a]) => nombre === archivo && s > Math.min(de, a) - 1 && s < Math.max(de, a) + 1);
      if (ficha) return { camino, vuelve: vuelve !== ficha[2] < ficha[1] };
    }
    return null;
  }

  /** Una de las SALIDAS, como opción: el final de una carretera, para llegar a la rotonda y elegir allí. */
  salida([, sitio, desde, ultimos]) {
    const sale = this.opciones(sitio).find((o) => o.nombre === desde);
    return { ...sale, vuelve: !sale.vuelve, destino: sitio, ultimos: Math.min(ultimos, sale.metros), pasa: [] };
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
