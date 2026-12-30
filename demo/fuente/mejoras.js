// Las dos listas de Jonathan, tal cual, con lo que hace cada cosa en llano. Solo textos y qué va puesto en cada conjunto.

/**
 * vivo: se enciende y se apaga rodando. cargar: hay que volver a cargar la página. siempre: va dentro, sin interruptor.
 * pon: el #define que lleva en los sombreadores, si lleva.
 */
export const FPS = [
  { id: 'camara', nombre: 'Descarte por cámara', texto: 'No pinta lo que queda detrás o fuera de la pantalla.', como: 'vivo', hoy: true },
  { id: 'oclusion', nombre: 'Descarte por oclusión', texto: 'No pinta lo que tapa un monte o una casa.', como: 'vivo', hoy: false },
  { id: 'lotes', nombre: 'Dibujado por lotes', texto: 'Pide todos los árboles iguales de una vez, no uno a uno.', como: 'vivo', hoy: true },
  { id: 'niveles', nombre: 'Nivel de detalle', texto: 'De cerca, árbol y hierba con todo; de lejos, más sencillos.', como: 'vivo', hoy: true },
  { id: 'impostores', nombre: 'Impostores planos', texto: 'El árbol lejano es una foto plana que te mira siempre.', como: 'vivo', hoy: false },
  { id: 'horneada', nombre: 'Luz horneada', texto: 'Sombras y cielo calculados una vez al cargar. Apagada, la sombra solo llega a 35 metros y se recalcula en cada imagen.', como: 'vivo', pon: 'HORNEADA', hoy: false },
  { id: 'reserva', nombre: 'Reserva de objetos', texto: 'Reutiliza la memoria en vez de pedirla y tirarla. Quita tirones, no sube los FPS.', como: 'vivo', hoy: true },
  { id: 'encoger', nombre: 'Cuantización de mallas', texto: 'Las formas ocupan menos memoria.', como: 'cargar', hoy: false },
  { id: 'hoja', nombre: 'Hoja de texturas', texto: 'Fotos de árboles y carteles en una sola lámina.', como: 'siempre' },
  { id: 'sacudida', nombre: 'Sacudida de árbol', texto: 'Quita del programa el código que no se usa. Se nota al cargar, no rodando.', como: 'siempre' },
  { id: 'audio', nombre: 'Síntesis de audio', texto: 'Viento, río y rueda libre hechos por cuentas, sin archivos. No da FPS.', como: 'sonido' },
  { id: 'genera', nombre: 'Generación procedural', texto: 'Hierba, flores, helechos y hojas que nacen de una regla. Llena el campo, pero pesa: apagada, vuelve el de hoy.', como: 'vivo', hoy: false },
];

export const GRAFICAS = [
  { id: 'ruido', nombre: 'Ruido procedural', texto: 'Manchas en praos y asfalto, para que no se repita el dibujo.', pon: 'RUIDOSO' },
  { id: 'normales', nombre: 'Mapa de normales', texto: 'Relieve en asfalto, grava, corteza, tejas y agua.', pon: 'RELIEVE' },
  { id: 'rugosidad', nombre: 'Mapa de rugosidad', texto: 'Unas cosas brillan y otras no: mira la pintura de la carretera y el río a contraluz.', pon: 'RUGOSO' },
  { id: 'hueco', nombre: 'Oclusión ambiental', texto: 'Oscurece los rincones: bajo los árboles y al pie de las casas.', pon: 'HUECOS' },
  { id: 'suaves', nombre: 'Sombras direccionales suaves', texto: 'El borde de las sombras, difuminado.', pon: 'SUAVE' },
  { id: 'translucida', nombre: 'Dispersión subsuperficial', texto: 'La luz atraviesa hojas y hierba a contraluz. Al muñeco no, que es de madera.', pon: 'TRANSLUZ' },
  { id: 'reflejo', nombre: 'Reflejo planar', texto: 'La orilla se refleja en el Sella.', pon: 'REFLEJO' },
  { id: 'causticas', nombre: 'Cáusticas de agua', texto: 'La red de luz en el fondo, en la orilla del río.', pon: 'CAUSTICAS' },
  { id: 'filo', nombre: 'Luz de borde Fresnel', texto: 'Un filo de luz en el contorno del ciclista y los árboles.', pon: 'BORDE' },
  { id: 'niebla', nombre: 'Niebla volumétrica', texto: 'Bruma sobre el río, con los rayos de sol entre los árboles.' },
  { id: 'brillo', nombre: 'Resplandor emisivo', texto: 'Halo en lo que más brilla. De día, solo los destellos del agua.' },
  { id: 'aces', nombre: 'Mapeo de tonos ACES', texto: 'El color de cine: ni blancos quemados ni negros planos.' },
].map((m) => ({ ...m, como: 'vivo', hoy: false }));

export const TODAS = [...FPS, ...GRAFICAS];
const conjunto = (vale) => Object.fromEntries(TODAS.filter((m) => m.como === 'vivo').map((m) => [m.id, vale(m)]));

export const CONJUNTOS = {
  todo: { nombre: 'Todo', texto: 'Las dos listas', pone: conjunto(() => true) },
  // La generación procedural es de la lista de los FPS, pero aquí llena el campo de hierba y pesa más: fuera de lo ligero
  fps: { nombre: 'Ligero', texto: 'Lo que ahorra trabajo, sin maquillaje ni campo lleno', pone: conjunto((m) => FPS.includes(m) && m.id !== 'genera') },
  hoy: { nombre: 'Como hoy', texto: 'Parecido al juego 0.46', pone: conjunto((m) => Boolean(m.hoy)) },
};

export const ESTILOS = { madera: 'Madera', semi: 'Semirrealista', realista: 'Realista' };

/** La calidad de golpe: el ciclista y el paisaje. En la baja, la hierba llega menos lejos y el ciclista usa la versión ligera. */
export const CALIDADES = {
  baja: { nombre: 'Baja', pone: { ...CONJUNTOS.fps.pone, oclusion: false, genera: true, aces: true } },
  media: { nombre: 'Media', pone: { ...CONJUNTOS.todo.pone, oclusion: false, brillo: false, niebla: false } },
  alta: { nombre: 'Alta', pone: CONJUNTOS.todo.pone },
};

/** Los #define que llevan los sombreadores con esas mejoras puestas. */
export const enSombreadores = (pone) => Object.fromEntries(TODAS.filter((m) => m.pon && pone[m.id]).map((m) => [m.pon, 1]));
