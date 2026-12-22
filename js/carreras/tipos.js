// Lo que cambia de una carrera a otra en la pantalla: cómo se crea, qué se avisa y qué pone el marcador.
import { Eliminacion } from './eliminacion.js';
import { Puntuacion, PUNTOS, PUNTOS_POR_VUELTA } from './puntuacion.js';
import { RIVALES } from './rivales.js';

export const nombre = (corredor) => (corredor.tu ? 'Tú' : RIVALES[corredor.numero][0]);
const metros = (falta) => Math.ceil(falta / 10) * 10;
const puntos = (cuantos) => `${cuantos} ${Math.abs(cuantos) === 1 ? 'punto' : 'puntos'}`;

/**
 * - noticia(novedad, carrera): el aviso amarillo
 * - marcador(carrera): { puesto, falta, apuro }
 * - final(carrera, orden, puesto): { titulo, coletilla }
 * - tabla(carrera): la clasificación en marcha, si la lleva
 * - detalle(corredor): lo que acompaña a cada uno en el podio
 */
export const TIPOS = {
  eliminacion: {
    nombre: 'eliminación',
    reglas: 'Cada dos vueltas, el último en cruzar la meta se va a casa. Gana quien quede.',
    consejo: 'Cada dos vueltas cae el último.',
    minutos: { 7: 6, 23: 19 },
    crear: (opciones) => new Eliminacion(opciones),
    noticia: (cae, { vivos }) => `¡Fuera ${nombre(cae)}! Quedáis ${vivos.length}.`,
    marcador({ vivos, tu, meta }) {
      const puesto = vivos.indexOf(tu) + 1;
      const falta = metros(meta - tu.sitio);
      const apuro = puesto === vivos.length;
      return {
        puesto: `${puesto}.º de ${vivos.length}`,
        apuro,
        falta: falta <= 0 ? 'Has cruzado. A ver quién cae…'
          : vivos.length === 2 ? `Final: gana el primero en ${falta} m`
            : apuro ? `¡Vas último! Te vas a casa en ${falta} m`
              : `El último cae en ${falta} m`,
      };
    },
    final: (carrera, orden, puesto) => ({
      titulo: puesto <= 3 ? null : `Eliminado: ${puesto}.º de ${orden.length}`,
      coletilla: puesto === orden.length ? 'El primero en llegar a la ducha.' : `Has dejado atrás a ${orden.length - puesto}.`,
    }),
  },

  puntuacion: {
    nombre: 'puntuación',
    reglas: `Esprint cada diez vueltas: ${PUNTOS.slice(0, -1).join(', ')} y ${PUNTOS.at(-1)} puntos. El último vale doble, y doblar al pelotón, ${PUNTOS_POR_VUELTA}.`,
    consejo: 'Un esprint cada diez vueltas.',
    minutos: { 30: 13, 60: 26 },
    crear: (opciones) => new Puntuacion(opciones),
    noticia({ que, corredor, orden, numero }, { tu }) {
      if (que === 'ganada') return corredor.tu ? `¡Vuelta ganada! +${PUNTOS_POR_VUELTA} puntos` : `${nombre(corredor)} gana una vuelta: +${PUNTOS_POR_VUELTA}`;
      if (que === 'perdida') return corredor.tu ? `Te han doblado: −${PUNTOS_POR_VUELTA}. ¡Cógete a la rueda!` : null;
      const mio = orden.indexOf(tu) + 1;
      if (mio > PUNTOS.length) return `Esprint ${numero}: ${mio}.º, sin puntos. Gana ${nombre(orden[0])}.`;
      return `Esprint ${numero}: ${orden.slice(0, PUNTOS.length).map((c, i) => `${i + 1}.º ${nombre(c)}`).join(' · ')}`;
    },
    marcador(carrera) {
      const { tabla, tu, meta, vivos, ultimo, esprint, esprints } = carrera;
      const falta = metros(meta - carrera.avance(tu));
      const cual = ultimo ? 'Último esprint, puntos dobles' : `Esprint ${esprint} de ${esprints}`;
      const cerca = falta <= 500 ? ` · vas ${vivos.indexOf(tu) + 1}.º` : '';
      return {
        puesto: `${tabla.indexOf(tu) + 1}.º · ${puntos(tu.puntos)}`,
        apuro: false,
        falta: falta <= 0 ? (carrera.repartido ? 'Puntos repartidos. ¡A respirar!' : 'Has cruzado. Contando puntos…') : `${cual}, en ${falta} m${cerca}`,
      };
    },
    tabla: ({ tabla }) => tabla,
    detalle: (c) => puntos(c.puntos),
    final: (carrera, orden, puesto) => ({
      titulo: puesto <= 3 ? null : `${puesto}.º de ${orden.length}, con ${puntos(carrera.tu.puntos)}`,
      coletilla: puesto === orden.length ? 'Alguien tenía que cerrar el pelotón.' : `Has dejado atrás a ${orden.length - puesto}.`,
    }),
  },
};
