// Los ciclistas que se encuentran por la carretera y cómo van vestidos. Son de broma: nombres, equipos y maillots inventados.
// Añadir uno es añadir su ficha aquí y sus frases en frases.js.
//
// papel: a qué viene. «pro» te adelanta como un tiro, «gallo» te pasa sin despeinarse, «globero» va más despacio que tú y
//   «grupeta» rueda un rato contigo.
// maillot: [fondo, segundo color, dibujo de maillots.js, letrero de la espalda]. manga, casco, bici y pelo son colores.
// lleva: cosas de accesorios.js, además de «coleta». cuerpo: [ancho, fondo] del tronco. talla: 1 es la tuya.

const [BLANCO, NEGRO, AMARILLO, ROJO, AZUL, NOCHE, VERDE, NARANJA, CELESTE, ROSA, MORADO, TURQUESA] =
  ['#fffdf6', '#1b1e24', '#ffd23f', '#e2382f', '#2a86e0', '#17324d', '#2f8f4e', '#f57c14', '#74c0fc', '#ff7eb6', '#7a3ab8', '#0f9d9a'];
const [RUBIO, CASTANO, MORENO, PELIRROJO, CANAS] = ['#d9ab58', '#5a3a24', '#1f1815', '#9a4a28', '#f1ede4'];

const PROS = [
  { nombre: 'Tadeo Pochacar', maillot: [BLANCO, NEGRO, 'mundial', 'POCHACAR'], manga: BLANCO, casco: BLANCO, bici: BLANCO, pelo: RUBIO, lleva: ['mechones'] },
  { nombre: 'Yonás Vinagreta', maillot: ['#ffe14d', NEGRO, 'gotas', 'VINAGRETA'], manga: NEGRO, casco: '#ffe14d', bici: NEGRO },
  { nombre: 'Mateo Van der Pum', maillot: ['#26408f', ROJO, 'rayo', 'VAN DER PUM'], manga: ROJO, casco: '#26408f', bici: ROJO },
  { nombre: 'Guau Van Tarde', maillot: [NEGRO, '#ffe14d', 'aros', 'VAN TARDE'], manga: '#ffe14d', casco: NEGRO, bici: NEGRO, lleva: ['bidones'] },
  { nombre: 'Remoto Evenepoco', maillot: ['#c9252c', '#e8c060', 'banda', 'EVENEPOCO'], manga: '#c9252c', casco: '#e8c060', bici: '#c9252c', talla: 0.93, lleva: ['barba'], pelo: MORENO },
  { nombre: 'Primo Rogelio', maillot: [VERDE, BLANCO, 'pico', 'ROGELIO'], manga: BLANCO, casco: VERDE, bici: VERDE },
  { nombre: 'Enric Más o Menos', maillot: ['#1d5fa8', BLANCO, 'mitad', 'MÁS O MENOS'], manga: '#1d5fa8', casco: BLANCO, bici: '#1d5fa8', lleva: ['barba'], pelo: MORENO },
  { nombre: 'Juan Ayuno', maillot: [BLANCO, VERDE, 'rayas', 'AYUNO'], manga: VERDE, casco: BLANCO, bici: VERDE },
  { nombre: 'Mikel Anda', maillot: ['#7fd0e8', '#c9252c', 'banda', '¡ANDA!'], manga: '#7fd0e8', casco: '#7fd0e8', bici: '#c9252c', lleva: ['barba'], pelo: CASTANO },
  { nombre: 'Tomás Pincho', maillot: [NARANJA, NOCHE, 'rayo', 'PINCHO'], manga: NOCHE, casco: NARANJA, bici: NARANJA, talla: 0.94 },
  { nombre: 'Egan Primaveral', maillot: ['#7a1f3d', ROSA, 'flores', 'PRIMAVERAL'], manga: '#7a1f3d', casco: ROSA, bici: '#7a1f3d' },
  { nombre: 'Demi Volandera', maillot: [ROSA, MORADO, 'mitad', 'VOLANDERA'], manga: MORADO, casco: ROSA, bici: MORADO, pelo: RUBIO, lleva: ['coleta'] },
  { nombre: 'Lota Copetín', maillot: [MORADO, AMARILLO, 'rayo', 'COPETÍN'], manga: AMARILLO, casco: MORADO, bici: AMARILLO, pelo: CASTANO, lleva: ['coleta'] },
  { nombre: 'Paulina Ferrán-Pedal', maillot: [BLANCO, CELESTE, 'gotas', 'FERRÁN-PEDAL'], manga: CELESTE, casco: CELESTE, bici: BLANCO, pelo: RUBIO, lleva: ['coleta'], talla: 0.94 },
];

const PENA = { papel: 'grupeta', maillot: [VERDE, AMARILLO, 'botellas', 'PEÑA EL CHIGRE'], manga: VERDE };
const DE_CASA = [
  { nombre: 'Falo, todo nuevo', papel: 'globero', maillot: [NARANJA, BLANCO, 'rayas', 'TALLA M'], manga: NARANJA, casco: NARANJA, bici: NEGRO, cuerpo: [1.2, 1.6], pelo: CASTANO, lleva: ['barba'] },
  { nombre: 'Selmo, 75 años', papel: 'gallo', maillot: ['#c9403a', '#7d1f22', 'cuadros', ''], manga: '#c9403a', bici: '#5d7f9e', pelo: CANAS, lleva: ['boina', 'ojos', 'bigote', 'caja'] },
  { nombre: 'Vati Medidor', papel: 'globero', maillot: [NOCHE, CELESTE, 'grafica', 'ZONA 2'], manga: NOCHE, casco: CELESTE, bici: CELESTE, lleva: ['pantallona'] },
  { nombre: 'Marisa la eléctrica', papel: 'gallo', maillot: [TURQUESA, AMARILLO, 'banda', 'SIN MOTOR'], manga: TURQUESA, casco: AMARILLO, bici: BLANCO, pelo: PELIRROJO, lleva: ['coleta', 'bateria'] },
  { nombre: 'Nel el viajero', papel: 'globero', maillot: ['#b7d968', '#2f6e3a', 'mitad', 'DESDE CÁDIZ'], manga: '#b7d968', casco: BLANCO, bici: '#2f6e3a', pelo: PELIRROJO, lleva: ['alforjas', 'barba'] },
  { nombre: 'Aquilina, tri', papel: 'globero', maillot: [NEGRO, '#ff5a3c', 'banda', 'NADO Y CORRO'], manga: '#e2b27c', casco: '#ff5a3c', bici: '#ff5a3c', pelo: MORENO, lleva: ['coleta', 'colin'] },
  { nombre: 'Covi la del pan', papel: 'globero', maillot: ['#ffb3c7', BLANCO, 'cuadros', 'PANADERÍA'], manga: '#ffb3c7', casco: BLANCO, bici: ROJO, pelo: RUBIO, lleva: ['coleta', 'cesta'], cuerpo: [1.05, 1.12] },
  { nombre: 'Chus el friolero', papel: 'globero', maillot: [AMARILLO, '#9aa3ad', 'reflectante', 'POR SI ORBAYA'], manga: AMARILLO, casco: AMARILLO, bici: '#5c677d', cuerpo: [1.18, 1.3], lleva: ['bufanda'] },
  { nombre: 'Pelayín', papel: 'gallo', maillot: [CELESTE, ROJO, 'aros', '8 AÑOS'], manga: ROJO, casco: ROJO, bici: AMARILLO, talla: 0.74, lleva: ['ojos', 'molinillo'] },
  { nombre: 'Toño el de les excuses', papel: 'globero', maillot: [ROJO, BLANCO, 'gotas', 'SALÍ TARDE'], manga: ROJO, casco: BLANCO, bici: ROJO, cuerpo: [1.12, 1.35], pelo: MORENO, lleva: ['bigote'] },
  { nombre: 'Monchu el de la grava', papel: 'globero', maillot: ['#8a6a48', '#e6d3ad', 'aros', 'POR LO MARRÓN'], manga: '#8a6a48', casco: '#e6d3ad', bici: '#6d7a4a', pelo: PELIRROJO, lleva: ['barba', 'bolsas'] },
  { nombre: 'Sor Pedala', papel: 'gallo', maillot: [NEGRO, BLANCO, 'habito', ''], manga: NEGRO, bici: NEGRO, lleva: ['toca', 'ojos', 'cesta'] },
  { ...PENA, nombre: 'Gelu, de la peña', casco: AMARILLO, bici: AMARILLO, cuerpo: [1.1, 1.25], pelo: CASTANO, lleva: ['bigote'] },
  { ...PENA, nombre: 'Luzdivina, de la peña', casco: BLANCO, bici: ROJO, pelo: MORENO, lleva: ['coleta'] },
  { ...PENA, nombre: 'Pin, de la peña', casco: ROJO, bici: BLANCO, cuerpo: [1.14, 1.5], pelo: '#d9d3c7', lleva: ['barba', 'bota'] },
];

export const PERSONAJES = [...PROS.map((p) => ({ papel: 'pro', ...p })), ...DE_CASA].map((p) => ({ cuerpo: [1, 1], talla: 1, pelo: CASTANO, casco: BLANCO, lleva: [], ...p }));
