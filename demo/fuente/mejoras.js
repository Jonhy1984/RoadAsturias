// Las listas de Jonathan, con lo que hace cada cosa en llano. Solo textos, qué va puesto en cada conjunto y en qué grupo se mide.

/**
 * vivo: se enciende y se apaga rodando. cargar: hay que volver a cargar la página. siempre: va dentro, sin interruptor.
 * pon: el #define que lleva en los sombreadores, si lleva.
 */
// El descarte por oclusión estuvo aquí hasta el 31-12-2026: en sus tres equipos no ahorraba, y en uno estorbaba 10,8 ms.
export const FPS = [
  { id: 'camara', nombre: 'Descarte por cámara', texto: 'No pinta lo que queda detrás o fuera de la pantalla.', como: 'vivo' },
  { id: 'lotes', nombre: 'Dibujado por lotes', texto: 'Pide todos los árboles iguales de una vez, no uno a uno.', como: 'vivo' },
  { id: 'niveles', nombre: 'Nivel de detalle', texto: 'De cerca, árbol y hierba con todo; de lejos, más sencillos.', como: 'vivo' },
  { id: 'impostores', nombre: 'Impostores planos', texto: 'El árbol lejano es una foto plana que te mira siempre.', como: 'vivo' },
  { id: 'horneada', nombre: 'Luz horneada', texto: 'Sombras y cielo calculados una vez al cargar. Apagada, la sombra solo llega a 35 metros y se recalcula en cada imagen.', como: 'vivo', pon: 'HORNEADA' },
  { id: 'reserva', nombre: 'Reserva de objetos', texto: 'Reutiliza la memoria en vez de pedirla y tirarla. Quita tirones, no sube los FPS.', como: 'vivo' },
  { id: 'encoger', nombre: 'Cuantización de mallas', texto: 'Las formas ocupan menos memoria.', como: 'cargar' },
  { id: 'hoja', nombre: 'Hoja de texturas', texto: 'Fotos de árboles y carteles en una sola lámina.', como: 'siempre' },
  { id: 'sacudida', nombre: 'Sacudida de árbol', texto: 'Quita del programa el código que no se usa. Se nota al cargar, no rodando.', como: 'siempre' },
  { id: 'audio', nombre: 'Síntesis de audio', texto: 'Viento, río y rueda libre hechos por cuentas, sin archivos. No da FPS.', como: 'sonido' },
  { id: 'genera', nombre: 'Generación procedural', texto: 'Hierba, flores, helechos y hojas que nacen de una regla. Llena el campo, pero pesa: apagada, quedan solo mechones en la cuneta.', como: 'vivo' },
];

export const GRAFICAS = [
  { id: 'ruido', nombre: 'Ruido procedural', texto: 'Manchas en praos y asfalto, para que no se repita el dibujo.', pon: 'RUIDOSO' },
  { id: 'normales', nombre: 'Mapa de normales', texto: 'Relieve en asfalto, grava, corteza, tejas y agua.', pon: 'RELIEVE' },
  { id: 'rugosidad', nombre: 'Mapa de rugosidad', texto: 'Unas cosas brillan y otras no: mira la pintura de la carretera y el río a contraluz.', pon: 'RUGOSO' },
  { id: 'hueco', nombre: 'Oclusión ambiental', texto: 'Oscurece los rincones: bajo los árboles y al pie de las casas.', pon: 'HUECOS' },
  { id: 'suaves', nombre: 'Sombras direccionales suaves', texto: 'El borde de las sombras, difuminado.', pon: 'SUAVE' },
  { id: 'translucida', nombre: 'Dispersión subsuperficial', texto: 'La luz atraviesa hojas y hierba a contraluz.', pon: 'TRANSLUZ' },
  { id: 'reflejo', nombre: 'Reflejo planar', texto: 'La orilla se refleja en el Sella.', pon: 'REFLEJO' },
  { id: 'causticas', nombre: 'Cáusticas de agua', texto: 'La red de luz en el fondo, en la orilla del río.', pon: 'CAUSTICAS' },
  { id: 'filo', nombre: 'Luz de borde Fresnel', texto: 'Un filo de luz en el contorno del ciclista y los árboles.', pon: 'BORDE' },
  { id: 'niebla', nombre: 'Niebla volumétrica', texto: 'Jirones de bruma sobre el río.' },
  { id: 'brillo', nombre: 'Resplandor emisivo', texto: 'Halo en lo que más brilla: destellos del agua, ventanas y farolas.' },
  { id: 'aces', nombre: 'Mapeo de tonos ACES', texto: 'El color de cine: ni blancos quemados ni negros planos.' },
].map((m) => ({ ...m, como: 'vivo' }));

/** Lo nuevo de la versión top. La hora dorada y la lluvia no están aquí: son botones aparte. */
export const TOP = [
  { id: 'detalle', nombre: 'Geometría detallada', texto: 'Lo menudo de las casas, de cerca: marcos, balcones, canalones, macetas.' },
  { id: 'vecinos', nombre: 'Gente y animales', texto: 'Vecinos por los pueblos, ganado en los praos y algún bicho en el monte. Todos andan y se mueven.' },
  { id: 'tupida', nombre: 'Hierba tupida', texto: 'Una mata cada palmo. Apagada, hay menos matas y más anchas: el prao se ve igual de lleno y pesa menos.' },
  { id: 'pradera', nombre: 'Hierba hasta lejos', texto: 'La hierba llega a 95 metros. Apagada, a menos de 30.' },
  { id: 'erosion', nombre: 'Ruido de erosión', texto: 'Regueros y peñas en los montes, como los que abre el agua.', pon: 'EROSION' },
  { id: 'olas', nombre: 'Olas procedurales', texto: 'El río se mueve, con olas de varios tamaños y algo de espuma.', pon: 'OLAS' },
  { id: 'tela', nombre: 'Simulación de tela', texto: 'Ropa tendida y banderas que mueve el viento, y el maillot aleteando.', pon: 'TELA' },
  { id: 'capas', nombre: 'Materiales en capas', texto: 'Humedad, churretes y musgo en las casas; tierra y goma en el asfalto.', pon: 'CAPAS' },
  { id: 'emisivo', nombre: 'Mapas emisivos', texto: 'Ventanas, escaparates y farolas dan luz. Se nota en la tarde dorada y con lluvia.', pon: 'EMISIVO' },
  { id: 'hdri', nombre: 'Cielo HDRI', texto: 'Una foto de cielo de 360 grados pone los reflejos y, sin nubes de volumen, también el fondo.' },
  { id: 'dispersion', nombre: 'Dispersión atmosférica', texto: 'El azul del cielo y de lo lejano, calculado como en el aire de verdad.', pon: 'DISPERSA' },
  { id: 'nubes', nombre: 'Nubes volumétricas', texto: 'Nubes con bulto, que avanzan y dan sombra en los montes.', pon: 'NUBES' },
  { id: 'altura', nombre: 'Niebla de altura', texto: 'Niebla posada en lo bajo del valle.', pon: 'ALTURA' },
  { id: 'rayos', nombre: 'Luz volumétrica', texto: 'Los rayos de sol que se cuelan entre los árboles.' },
  { id: 'particulas', nombre: 'Partículas en la gráfica', texto: 'Polen, polvo y hojas en el aire.' },
  { id: 'movimiento', nombre: 'Desenfoque de movimiento', texto: 'Lo que pasa deprisa por los lados se ve corrido. El ciclista, no.' },
  { id: 'color', nombre: 'Corrección de color', texto: 'El toque final de una película: sombras frías, luces cálidas.' },
].map((m) => ({ ...m, como: 'vivo' }));

export const TODAS = [...FPS, ...GRAFICAS, ...TOP];
const conjunto = (vale) => Object.fromEntries(TODAS.filter((m) => m.como === 'vivo').map((m) => [m.id, vale(m)]));

export const CONJUNTOS = {
  todo: { nombre: 'Todo', texto: 'Las tres listas', pone: conjunto(() => true) },
  // La generación procedural es de la lista de los FPS, pero aquí llena el campo de hierba y pesa más: fuera de lo ligero
  fps: { nombre: 'Ligero', texto: 'Lo que ahorra trabajo, sin maquillaje ni campo lleno', pone: conjunto((m) => FPS.includes(m) && m.id !== 'genera') },
};

/** Los tres acabados del entorno. A la media le falta lo que más pesó y menos lucía al medir sus tres equipos el 30-12-2026; buscan 30 FPS sin quitar la hierba. */
export const ENTORNOS = {
  top: { nombre: 'Top', pone: CONJUNTOS.todo.pone },
  media: { nombre: 'Media', pone: { ...CONJUNTOS.todo.pone, tupida: false, reflejo: false, tela: false, movimiento: false, brillo: false, niebla: false, causticas: false } },
  cutre: { nombre: 'Cutre', pone: { ...CONJUNTOS.fps.pone, genera: true, vecinos: true, hdri: true, dispersion: true, aces: true, color: true } },
};
/** Los tres acabados del ciclista. No tocan nada del entorno. */
export const CICLISTAS = { top: { nombre: 'Top' }, media: { nombre: 'Media' }, cutre: { nombre: 'Cutre' } };

/** Para medir por familias lo que da imagen: lo que ahorra trabajo va aparte, que no hay nada que quitar. */
export const GRUPOS = {
  suelo: { nombre: 'Hierba y casas menudas', de: ['genera', 'tupida', 'pradera', 'detalle'] },
  materiales: { nombre: 'Materiales', de: ['ruido', 'normales', 'rugosidad', 'hueco', 'translucida', 'filo', 'capas', 'emisivo', 'erosion'] },
  agua: { nombre: 'Agua', de: ['reflejo', 'causticas', 'olas'] },
  aire: { nombre: 'Cielo y aire', de: ['niebla', 'rayos', 'altura', 'dispersion', 'nubes', 'hdri'] },
  mueve: { nombre: 'Lo que se mueve', de: ['vecinos', 'tela', 'particulas'] },
  acabado: { nombre: 'Acabado de imagen', de: ['suaves', 'brillo', 'aces', 'color', 'movimiento'] },
};
/** Lo que da imagen: lo que se puntúa y lo que se puede quitar para ir más ligero. */
export const LUCIDAS = Object.values(GRUPOS).flatMap((g) => g.de);

/** Los #define que llevan los sombreadores con esas mejoras puestas. */
export const enSombreadores = (pone) => Object.fromEntries(TODAS.filter((m) => m.pon && pone[m.id]).map((m) => [m.pon, 1]));
