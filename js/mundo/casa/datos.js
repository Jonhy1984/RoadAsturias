// La casa de la familia: qué se lee del perfil de quien rueda. Aquí no hay ni nombres ni sitios, que esto lo puede leer cualquiera:
// van solo en el perfil, en «casa», y con él a su Drive. Sin ese dato no hay casa.
//
// casa: { rotulo, rotonda, dx, dz, giro, el, ella }
//   rotonda: el nombre de una; dx y dz, los metros de ella a la casa, al este y al sur; giro, hacia dónde mira, en radianes.
//   el y ella: { nombre, ropa, dentro, bajo, pelo, gorro, barba, gafas }: los colores, como '#aabbcc'. Con «dentro», la ropa es una chaqueta abierta
//   sobre un jersey de ese color. gorro, barba y gafas, uno de los de aquí abajo.
export const GORROS = ['gorra', 'boina', 'paja', 'corto', 'melena', 'coleta', 'mono', 'calvo', 'ondas'];
export const BARBAS = ['no', 'bigote', 'perilla'];
export const GAFAS = ['no', 'puestas', 'caidas'];
/** Lo que ocupa. */
export const MEDIDAS = { ancho: 28, fondo: 15, alto: 14 };
const LETRAS = 24;

const texto = (t) => (typeof t === 'string' ? t.replace(/\s+/g, ' ').trim().slice(0, LETRAS) : '');
const tinte = (c, si) => (/^#[0-9a-f]{6}$/i.test(c) ? c : si);

function persona(dato, { ropa, bajo, pelo, gorro, barba }) {
  const uno = (lista, que, si) => (lista.includes(que) ? que : si);
  return {
    nombre: texto(dato?.nombre), ropa: tinte(dato?.ropa, ropa), bajo: tinte(dato?.bajo, bajo), pelo: tinte(dato?.pelo, pelo),
    dentro: tinte(dato?.dentro, null), gorro: uno(GORROS, dato?.gorro, gorro), barba: uno(BARBAS, dato?.barba, barba), gafas: uno(GAFAS, dato?.gafas, 'no'),
  };
}

/** Los datos, limpios, o null si no hay casa o no se entienden. */
export function leerCasa(dato) {
  const { rotonda, dx, dz, giro } = dato ?? {};
  if (typeof rotonda !== 'string' || ![dx, dz, giro].every(Number.isFinite)) return null;
  return {
    rotulo: texto(dato.rotulo), rotonda, dx, dz, giro,
    el: persona(dato.el, { ropa: '#3f6fa8', bajo: '#3a4a63', pelo: '#d9d4c8', gorro: 'gorra', barba: 'bigote' }),
    ella: persona(dato.ella, { ropa: '#d8567a', bajo: '#5a4a78', pelo: '#8a5a34', gorro: 'melena', barba: 'no' }),
  };
}

/** La casa como un monumento más, con las medidas de esa carretera, o null si no pasa por delante. */
export function casaDe(via, datos) {
  const r = datos && via.rotondas.find(({ nombre }) => nombre === datos.rotonda);
  if (!r) return null;
  const [x, z] = [r.x + datos.dx, r.z + datos.dz];
  const { d, i } = via.linea.mirar(x, z, 60, via.alturas);
  if (d > 45 || d < MEDIDAS.fondo / 2 + 10.5 || i >= via.ficha.x.length) return null;
  return { que: 'casa', x, z, giro: datos.giro, cerca: d - MEDIDAS.fondo / 2, ...MEDIDAS, s: i * via.paso };
}
