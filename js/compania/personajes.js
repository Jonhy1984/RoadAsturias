// Los ciclistas que se encuentran por la carretera y cómo van vestidos. Son de broma: nombres, equipos y maillots inventados.
// Añadir uno es añadir su ficha aquí y sus frases en frases.js.
//
// papel: a qué viene. «pro» te adelanta como un tiro, «gallo» te pasa sin despeinarse, «globero» va más despacio que tú,
//   «casa» es la otra persona de la casa, que te espera en la «cita» de la carretera (cita.js),
//   «vecino» es Gallo y «famoso», los que se aparecen de tarde en tarde: los dos se te ponen al lado (visitas.js),
//   «grupeta» rueda un rato contigo con los de su «grupo», «tandem» va en pareja y «parado» está en la cuneta, en su «pose».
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
  { nombre: 'Biniam Girando', maillot: [AZUL, NARANJA, 'flores', 'GIRANDO'], manga: AZUL, casco: NARANJA, bici: AZUL },
  { nombre: 'Jaspe Felpudo', maillot: ['#5b2a86', TURQUESA, 'rayas', 'FELPUDO'], manga: '#5b2a86', casco: '#5b2a86', bici: TURQUESA, cuerpo: [1.08, 1.05] },
  { nombre: 'Arnaldo De Lío', maillot: ['#b5202b', NEGRO, 'cuadros', 'DE LÍO'], manga: NEGRO, casco: '#b5202b', bici: NEGRO, cuerpo: [1.1, 1.1] },
  { nombre: 'Isaac del Torito', maillot: ['#f2f2f2', ROJO, 'pico', 'DEL TORITO'], manga: ROJO, casco: ROJO, bici: '#f2f2f2', lleva: ['cuernos'], talla: 0.97 },
  { nombre: 'Joao Almendra', maillot: ['#e6d3ad', '#7a5230', 'gotas', 'ALMENDRA'], manga: '#7a5230', casco: '#e6d3ad', bici: '#7a5230', lleva: ['bigote'], pelo: MORENO },
  { nombre: 'Carlos Rodillo', maillot: ['#ff5a3c', NOCHE, 'grafica', 'RODILLO'], manga: NOCHE, casco: NOCHE, bici: '#ff5a3c' },
  { nombre: 'Román Bardo', maillot: [TURQUESA, '#e8c060', 'pico', 'BARDO'], manga: TURQUESA, casco: '#e8c060', bici: TURQUESA, lleva: ['pluma'] },
  { nombre: 'Filipo Siempregana', maillot: [NOCHE, ROJO, 'aros', 'SIEMPREGANA'], manga: ROJO, casco: NOCHE, bici: NOCHE, lleva: ['colin'], talla: 1.07 },
  { nombre: 'Julián Alafila', maillot: [AZUL, BLANCO, 'rayo', '¡A LA FILA!'], manga: BLANCO, casco: AZUL, bici: BLANCO, lleva: ['barba'], pelo: MORENO, talla: 0.95 },
  { nombre: 'Magno Cortado', maillot: [ROSA, '#7a5230', 'banda', 'CORTADO'], manga: ROSA, casco: ROSA, bici: '#7a5230', lleva: ['bigote', 'cafe'], pelo: RUBIO },
  { nombre: 'Valentín Madrugas', maillot: ['#e9eef5', AZUL, 'mitad', 'MADRUGAS'], manga: '#e9eef5', casco: AZUL, bici: '#e9eef5', lleva: ['despertador'] },
  { nombre: 'Mads Pedrusco', maillot: ['#6b7280', AMARILLO, 'rayo', 'PEDRUSCO'], manga: '#6b7280', casco: AMARILLO, bici: '#6b7280', cuerpo: [1.12, 1.12], lleva: ['barba'], pelo: RUBIO },
  { nombre: 'Alejandro Valversiempre', maillot: ['#1b7a4b', BLANCO, 'gotas', 'VALVERSIEMPRE'], manga: '#1b7a4b', casco: BLANCO, bici: '#1b7a4b', lleva: ['barba'], pelo: CANAS },
  { nombre: 'Elisa Largo Borgoña', maillot: ['#7a1f3d', BLANCO, 'aros', 'LARGO BORGOÑA'], manga: BLANCO, casco: '#7a1f3d', bici: BLANCO, pelo: CASTANO, lleva: ['coleta'], talla: 1.05 },
  { nombre: 'Casia Nievedoma', maillot: ['#dff1fb', AZUL, 'copos', 'NIEVEDOMA'], manga: '#dff1fb', casco: '#dff1fb', bici: AZUL, pelo: RUBIO, lleva: ['coleta'] },
  { nombre: 'Mariana Vosotros', maillot: [AMARILLO, ROJO, 'mitad', 'VOSOTROS'], manga: ROJO, casco: AMARILLO, bici: ROJO, pelo: CASTANO, lleva: ['coleta'] },
  { nombre: 'Lorena Quevives', maillot: ['#111827', '#39d98a', 'rayo', '¡QUE VIVES!'], manga: '#39d98a', casco: '#39d98a', bici: '#111827', pelo: RUBIO, lleva: ['coleta'] },
  { nombre: 'Puka Piedras', maillot: ['#8fce6b', '#7a3ab8', 'cuadros', 'PIEDRAS'], manga: '#7a3ab8', casco: '#8fce6b', bici: '#7a3ab8', pelo: PELIRROJO, lleva: ['coleta'], talla: 0.94 },
  { nombre: 'Mavi Gracias', maillot: [NARANJA, BLANCO, 'flores', '¡GRACIAS!'], manga: NARANJA, casco: BLANCO, bici: NARANJA, pelo: MORENO, lleva: ['coleta'] },
  { nombre: 'Ana Van de Brega', maillot: ['#26408f', AMARILLO, 'banda', 'VAN DE BREGA'], manga: '#26408f', casco: AMARILLO, bici: '#26408f', pelo: CASTANO, lleva: ['coleta', 'llave'] },
  { nombre: 'Paulina Ferrán-Pedal', maillot: [BLANCO, CELESTE, 'gotas', 'FERRÁN-PEDAL'], manga: CELESTE, casco: CELESTE, bici: BLANCO, pelo: RUBIO, lleva: ['coleta'], talla: 0.94 },
];

/** La gente de un grupo, con lo que visten todos igual. */
const enGrupo = (grupo, uniforme, gente) => gente.map((uno) => ({ papel: 'grupeta', grupo, ...uniforme, ...uno }));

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
  { nombre: 'Kevin, pedido urgente', papel: 'gallo', maillot: ['#7c5cc4', AMARILLO, 'rayo', 'YA LLEGO'], manga: '#7c5cc4', casco: AMARILLO, bici: '#7c5cc4', lleva: ['mochilon'] },
  { nombre: 'Fonso, rey del segmentu', papel: 'gallo', maillot: ['#fc6b21', BLANCO, 'grafica', 'REY'], manga: '#fc6b21', casco: AMARILLO, bici: NEGRO, lleva: ['corona'] },
  { nombre: 'Marcelo el mecánicu', papel: 'globero', maillot: ['#3b5b8c', '#9aa3ad', 'banda', 'TALLER'], manga: '#3b5b8c', casco: '#9aa3ad', bici: '#9aa3ad', cuerpo: [1.1, 1.3], pelo: MORENO, lleva: ['bigote', 'llave'] },
  { nombre: 'Tere la que nun calla', papel: 'globero', maillot: [ROSA, AMARILLO, 'gotas', 'Y ENTÓS…'], manga: ROSA, casco: AMARILLO, bici: ROSA, pelo: RUBIO, lleva: ['coleta', 'timbre'] },
  { nombre: 'Don Evaristo, médicu', papel: 'globero', maillot: [BLANCO, TURQUESA, 'cruz', 'DIGA 33'], manga: BLANCO, casco: TURQUESA, bici: BLANCO, cuerpo: [1.05, 1.2], pelo: CANAS, lleva: ['barba', 'fonendo'] },
  { nombre: 'Rosaura, la de l’autoescuela', papel: 'globero', maillot: [AZUL, BLANCO, 'aros', 'EN PRÁCTICAS'], manga: AZUL, casco: BLANCO, bici: AZUL, pelo: CASTANO, lleva: ['coleta', 'placa'] },
  { nombre: 'Quico el gaiteru', papel: 'globero', maillot: [NEGRO, ROJO, 'chaleco', ''], manga: BLANCO, casco: NEGRO, bici: '#7a5230', pelo: CASTANO, lleva: ['bigote', 'gaita'] },
  { nombre: 'Benigna la ganadera', papel: 'gallo', maillot: [BLANCO, NEGRO, 'manchas', 'LECHE FRESCA'], manga: BLANCO, casco: '#7a5230', bici: '#7a5230', pelo: CANAS, lleva: ['coleta', 'cencerro', 'lecheres'] },
  { nombre: 'Xuan el mineru', papel: 'gallo', maillot: ['#374151', '#9aa3ad', 'reflectante', 'POZU'], manga: '#374151', casco: AMARILLO, bici: '#374151', cuerpo: [1.12, 1.15], pelo: MORENO, lleva: ['barba', 'lampara'] },
  { nombre: 'Piti el surfista', papel: 'globero', maillot: ['#2ec4d6', '#ffe14d', 'olas', 'RODILES'], manga: '#e2b27c', casco: '#ffe14d', bici: '#2ec4d6', pelo: RUBIO, lleva: ['mechones', 'tabla'] },
  { nombre: 'Olaya, 12 seguidores', papel: 'globero', maillot: ['#f9c5d8', MORADO, 'flores', 'SÍGUEME'], manga: '#f9c5d8', casco: MORADO, bici: '#f9c5d8', pelo: RUBIO, lleva: ['coleta', 'selfie'] },
  { nombre: 'Iker, de Bilbao', papel: 'gallo', maillot: [ROJO, BLANCO, 'rayas', 'DE BILBAO'], manga: ROJO, casco: ROJO, bici: BLANCO, cuerpo: [1.14, 1.15], talla: 1.06, pelo: MORENO, lleva: ['barba'] },
  { nombre: 'Borja, de Madrid', papel: 'globero', maillot: ['#5a1f8a', BLANCO, 'banda', 'SIN PLAYA'], manga: '#5a1f8a', casco: BLANCO, bici: '#d4af37' },
  { nombre: 'Helmut, de Hamburgo', papel: 'globero', maillot: ['#f7f0dc', '#e2382f', 'cuadros', 'SONNE'], manga: '#f08a7b', casco: '#f7f0dc', bici: '#e2382f', cuerpo: [1.12, 1.35], pelo: RUBIO, talla: 1.06, lleva: ['bigote', 'flotador'] },
  { nombre: 'Nicanor el pescador', papel: 'globero', maillot: ['#5f6f3a', '#c9b27c', 'cuadros', 'NUN PIQUEN'], manga: '#5f6f3a', casco: '#5f6f3a', bici: '#5f6f3a', pelo: CANAS, lleva: ['barba', 'cana'] },
  { nombre: 'Fina la del pote', papel: 'gallo', maillot: ['#d9480f', BLANCO, 'gotas', 'REPITE, FÍU'], manga: '#d9480f', casco: BLANCO, bici: '#d9480f', cuerpo: [1.15, 1.35], pelo: CANAS, lleva: ['coleta', 'pota'] },
  { nombre: 'Colás el novatu', papel: 'globero', maillot: ['#a7e08b', ROJO, 'gotas', 'PRIMER DÍA'], manga: '#a7e08b', casco: ROJO, bici: ROJO, lleva: ['ruedines', 'placa'] },

  // Los que van en grupo
  ...enGrupo('Peña El Chigre', { maillot: [VERDE, AMARILLO, 'botellas', 'PEÑA EL CHIGRE'], manga: VERDE }, [
    { nombre: 'Gelu, de la peña', casco: AMARILLO, bici: AMARILLO, cuerpo: [1.1, 1.25], pelo: CASTANO, lleva: ['bigote'] },
    { nombre: 'Luzdivina, de la peña', casco: BLANCO, bici: ROJO, pelo: MORENO, lleva: ['coleta'] },
    { nombre: 'Pin, de la peña', casco: ROJO, bici: BLANCO, cuerpo: [1.14, 1.5], pelo: '#d9d3c7', lleva: ['barba', 'bota'] },
  ]),
  ...enGrupo('Les Xanes', { maillot: ['#6d3fc0', '#8ef0d0', 'olas', 'LES XANES'], manga: '#6d3fc0', casco: '#8ef0d0' }, [
    { nombre: 'Maruxa, de Les Xanes', bici: '#8ef0d0', pelo: PELIRROJO, lleva: ['coleta', 'flor'] },
    { nombre: 'Sabel, de Les Xanes', bici: BLANCO, pelo: RUBIO, lleva: ['coleta', 'flor'] },
    { nombre: 'Carmina, de Les Xanes', bici: '#6d3fc0', pelo: CANAS, lleva: ['coleta', 'flor'], cuerpo: [1.08, 1.2] },
  ]),
  ...enGrupo('Los Jubilaos', { maillot: ['#1f3a5f', '#d9b25a', 'banda', 'YA NUN FICHO'], manga: '#1f3a5f', pelo: CANAS }, [
    { nombre: 'Olegario, jubiláu', casco: '#d9b25a', bici: '#8b949c', lleva: ['bigote'] },
    { nombre: 'Senén, jubiláu', bici: '#5d7f9e', lleva: ['boina', 'ojos', 'barba'], cuerpo: [1.1, 1.3] },
    { nombre: 'Genaro, jubiláu', casco: BLANCO, bici: '#1f3a5f', lleva: ['barba', 'timbre'] },
  ]),
  ...enGrupo('La despedida', {}, [
    { nombre: 'Guille, el noviu', maillot: [BLANCO, ROSA, 'flores', 'ME CASO'], manga: BLANCO, bici: BLANCO, pelo: MORENO, lleva: ['velo', 'barba'] },
    { nombre: 'Berto, el padrinu', maillot: [AZUL, ROJO, 'rayo', 'SÚPER BERTO'], manga: AZUL, casco: ROJO, bici: ROJO, lleva: ['capa'] },
    { nombre: 'Dani, disfrazáu de vaca', maillot: [BLANCO, NEGRO, 'manchas', 'MUUU'], manga: BLANCO, casco: BLANCO, bici: NEGRO, lleva: ['cuernos', 'cencerro'], cuerpo: [1.12, 1.4] },
    { nombre: 'Lolo, el pitu', maillot: [AMARILLO, NARANJA, 'pico', 'QUIQUIRIQUÍ'], manga: AMARILLO, casco: AMARILLO, bici: NARANJA, lleva: ['cresta'] },
  ]),
  // El tándem: primero quien lleva el manillar
  { nombre: 'Paco, el del tándem', papel: 'tandem', maillot: ['#c2410c', BLANCO, 'aros', 'YO CONDUZCO'], manga: '#c2410c', casco: BLANCO, bici: '#c2410c', pelo: MORENO, lleva: ['bigote', 'barraTandem'], cuerpo: [1.08, 1.25], sin: ['trasera'] },
  { nombre: 'Adela, la del tándem', papel: 'tandem', maillot: ['#c2410c', BLANCO, 'aros', 'YO PEDALEO'], manga: '#c2410c', casco: AMARILLO, bici: '#c2410c', pelo: RUBIO, lleva: ['coleta'], sin: ['delantera'] },

  // Los que están en la cuneta
  { nombre: 'Lin el pinchazos', papel: 'parado', pose: 'pinchazo', maillot: [AMARILLO, NEGRO, 'cuadros', 'OTRA VEZ'], manga: AMARILLO, casco: NEGRO, bici: AMARILLO, lleva: ['bomba'] },
  { nombre: 'Bruno sin cobertura', papel: 'parado', pose: 'movil', maillot: ['#0ea5e9', BLANCO, 'grafica', 'SIN WIFI'], manga: '#0ea5e9', casco: BLANCO, bici: '#0ea5e9', lleva: ['movil'] },
  { nombre: 'Nacho el perdíu', papel: 'parado', pose: 'mapa', maillot: ['#65a30d', BLANCO, 'rayo', '¿DÓNDE?'], manga: '#65a30d', casco: BLANCO, bici: '#65a30d', pelo: PELIRROJO, lleva: ['mapa', 'barba'] },
  { nombre: 'Pepón el del bocata', papel: 'parado', pose: 'bocata', maillot: ['#b45309', AMARILLO, 'gotas', 'MERIENDA'], manga: '#b45309', casco: AMARILLO, bici: '#b45309', cuerpo: [1.2, 1.6], lleva: ['bocata', 'bigote'] },
  { nombre: 'Rita la fotógrafa', papel: 'parado', pose: 'foto', maillot: ['#be185d', BLANCO, 'aros', 'SONRÍE'], manga: '#be185d', casco: BLANCO, bici: '#be185d', pelo: MORENO, lleva: ['coleta', 'camara'] },
];

// Ni a ellos ni a Gallo se les busca parecido: se les conoce por el oficio
const FAMOSOS = [
  { nombre: 'Rafa Nadar', maillot: ['#d2692e', BLANCO, 'aros', '¡OTRA BOLA!'], manga: '#d2692e', bici: '#d2692e', pelo: CASTANO, lleva: ['mechones', 'cinta', 'ojos', 'raqueta'] },
  { nombre: 'Marc Marquesina', maillot: ['#f04e23', NOCHE, 'rayo', 'A FONDO'], manga: NOCHE, casco: '#f04e23', bici: '#f04e23', lleva: ['integral', 'carenado'] },
  { nombre: 'Cristiano Rotonda', maillot: ['#b01e2e', VERDE, 'banda', '¡SUUUBE!'], manga: '#b01e2e', bici: VERDE, pelo: MORENO, lleva: ['mechones', 'ojos', 'balon'] },
  { nombre: 'Fernando Al Volante', maillot: ['#0f7c5c', CELESTE, 'pico', 'PLAN Z'], manga: '#0f7c5c', casco: CELESTE, bici: '#0f7c5c', lleva: ['integral', 'volante'] },
  { nombre: 'Kylian Embalado', maillot: ['#f7f7f2', AZUL, 'rayo', 'YA LLEGUÉ'], manga: '#f7f7f2', casco: AZUL, bici: AZUL, lleva: ['balon'] },
  { nombre: 'Miguelón Indudable', maillot: [AMARILLO, AZUL, 'mitad', 'SIN PRISA'], manga: AMARILLO, casco: AMARILLO, bici: AZUL, talla: 1.1, cuerpo: [1.08, 1.05], lleva: ['colin'] },
  { nombre: 'Leo Mesita', maillot: ['#bfe3f7', BLANCO, 'rayas', 'LA PELOTA'], manga: '#bfe3f7', bici: '#bfe3f7', talla: 0.93, pelo: CASTANO, lleva: ['mechones', 'ojos', 'barba', 'balon'] },
  { nombre: 'Pau Gasoil', maillot: ['#c8102e', AMARILLO, 'aros', 'SUPER 95'], manga: '#c8102e', casco: AMARILLO, bici: '#c8102e', talla: 1.2, pelo: CASTANO, lleva: ['barba', 'canasta'] },
  { nombre: 'Carlos Alcanzas', maillot: ['#f3f06a', TURQUESA, 'olas', '¡TE ALCANCÉ!'], manga: '#f3f06a', casco: TURQUESA, bici: TURQUESA, lleva: ['raqueta'] },
  { nombre: 'Perico Del Lado', maillot: [CELESTE, BLANCO, 'banda', 'LLEGO TARDE'], manga: CELESTE, bici: BLANCO, pelo: CASTANO, lleva: ['mechones', 'ojos', 'microfono'] },
  { nombre: 'Andrés Inisiesta', maillot: ['#7b1e3a', '#1d3f8f', 'rayas', 'MINUTO 116'], manga: '#1d3f8f', casco: BLANCO, bici: '#7b1e3a', talla: 0.95, lleva: ['almohada'] },
  { nombre: 'Usain Voltio', maillot: ['#1b7a4b', AMARILLO, 'rayo', '220 V'], manga: AMARILLO, casco: '#1b7a4b', bici: AMARILLO, talla: 1.08, lleva: ['chispa'] },
  { nombre: 'Mireia Del Monte', maillot: ['#1f6fb2', '#bff0ff', 'olas', 'CALLE 4'], manga: '#e2b27c', casco: ROJO, bici: '#1f6fb2', lleva: ['gorro', 'nadar'] },
  { nombre: 'Edurne Pasaba', maillot: ['#3a4a6b', BLANCO, 'pico', 'PASABA'], manga: '#3a4a6b', casco: NARANJA, bici: NARANJA, pelo: CASTANO, lleva: ['coleta', 'piolet'] },
  { nombre: 'Javi Gómez Joya', maillot: ['#141b2d', '#39d9c8', 'aros', 'NADO+BICI'], manga: '#e2b27c', casco: '#39d9c8', bici: '#39d9c8', lleva: ['nadar', 'colin'] },
  { nombre: 'Alberto Contable', maillot: ['#2f7d3b', BLANCO, 'cuadros', 'CON IVA'], manga: '#2f7d3b', casco: BLANCO, bici: '#2f7d3b', lleva: ['calculadora'] },
  { nombre: 'Jon Ramo', maillot: ['#e9f2e1', '#2f8f4e', 'cuadros', 'HOYO 9'], manga: '#e9f2e1', bici: '#2f8f4e', cuerpo: [1.14, 1.2], pelo: PELIRROJO, lleva: ['gorra', 'ojos', 'barba', 'palos'] },
  { nombre: 'Saúl Piragüioto', maillot: ['#ffb000', NOCHE, 'olas', 'AL SELLA'], manga: '#ffb000', casco: NOCHE, bici: '#ffb000', cuerpo: [1.14, 1.08], lleva: ['pala'] },
  { nombre: 'Carolina Pluma', maillot: ['#ff5d8f', BLANCO, 'pico', '¡AAAH!'], manga: '#ff5d8f', bici: BLANCO, pelo: CASTANO, casco: '#ff5d8f', lleva: ['coleta', 'raqueta', 'plumas'] },
  { nombre: 'Alexia Puntillas', maillot: ['#5b2a86', '#ff8a3c', 'rayas', 'DE PUNTILLAS'], manga: '#5b2a86', casco: '#ff8a3c', bici: '#5b2a86', pelo: RUBIO, lleva: ['coleta', 'balon'] },
  { nombre: 'Simona Volteretas', maillot: ['#d81e5b', '#ffd9ec', 'copos', 'UN DIEZ'], manga: '#d81e5b', bici: '#ffd9ec', talla: 0.88, pelo: MORENO, casco: '#d81e5b', lleva: ['coleta', 'lazo'] },
  { nombre: 'Valentino Rosca', maillot: ['#fff04d', AZUL, 'flores', '¡CIAO!'], manga: AZUL, casco: '#fff04d', bici: AZUL, lleva: ['integral', 'rosquilla'] },
  { nombre: 'Iker Casitas', maillot: ['#8bd34a', NEGRO, 'mitad', '¡LA TENGO!'], manga: '#8bd34a', casco: NEGRO, bici: NEGRO, lleva: ['guante', 'balon'] },
].map((p) => ({ papel: 'famoso', ...p }));

const EL_VECINO = { nombre: 'Gallo', papel: 'vecino', maillot: ['#d4af37', '#7a1f3d', 'pico', 'EL MEJOR'], manga: '#7a1f3d', casco: '#d4af37', bici: '#d4af37', cuerpo: [1.12, 1.2], lleva: ['medallas', 'copa'] };

// Quien comparte casa contigo, uno por muñeco. En la viñeta sale el nombre de su perfil, no este
const EN_CASA = [
  { nombre: 'De casa, 1', papel: 'casa', muneco: 1, pose: 'espera', maillot: ['#20252e', '#3f8fd0', 'gotas', ''], manga: '#20252e', casco: '#20252e', bici: '#20252e', lleva: ['barba'] },
  { nombre: 'De casa, 2', papel: 'casa', muneco: 2, pose: 'espera', maillot: ['#f2529f', '#7a3ab8', 'pico', ''], manga: '#7a3ab8', casco: '#f2529f', bici: '#fbf8f2', pelo: '#1c1719', lleva: ['coleta'] },
];

export const PERSONAJES = [...PROS.map((p) => ({ papel: 'pro', ...p })), ...DE_CASA, EL_VECINO, ...FAMOSOS, ...EN_CASA].map((p) => ({ cuerpo: [1, 1], talla: 1, pelo: CASTANO, casco: BLANCO, lleva: [], sin: [], ...p }));
