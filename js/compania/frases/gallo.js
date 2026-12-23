// Lo que cuenta Gallo, el vecino pesado. Cada fanfarronada se monta sobre la marcha con estas piezas, y luego viene la puntilla.
// Entre llaves va lo que cambia; lo rellena ../gallo.js. Una pieza más multiplica todo lo que puede decir.
// Las marchas, los sitios y las hazañas son inventados. Ni nombres de personas de verdad ni marcas.

/** { dice: maneras de contarlo, remata: puntillas que le pegan }. */
export const HAZANAS = {
  ruta: {
    dice: [
      '{Cuando} hice {ruta} a {media} de media', '{Ruta} me sale a {media}. Y hablando', '¿{Ruta}? {Cuando}, dos veces. A {media}', 'Iba a dormir la siesta y me salió {ruta} a {media}',
      '{Ruta}, {media} de media. Está apuntado', 'Yo {ruta} la hago a {media}. O a más', 'Mi peor tiempo en {ruta} es a {media}', '{Cuando}, {ruta}, a {media} y sin beber',
    ],
    remata: [
      'Con viento en contra. A la ida y a la vuelta', 'Y paré a por el pan', 'Con la rueda floja', 'Y no iba fino, ¿eh?', 'Sin calentar', 'El reloj no se lo creía', 'Luego fui a trabajar', 'Con vaqueros',
      'Y llevaba la compra', 'Me adelanté yo mismo', 'Un conductor me pidió calma', 'Y eso que me perdí', 'De noche y sin luz', 'Con un brazo dormido',
    ],
  },
  alto: {
    dice: [
      'Subí {alAlto} en {minutos} minutos', '{Cuando} subí {alAlto} con el plato grande', '¿{Alto}? Yo le quito los piñones y subo igual', 'Bajando {delAlto} me saltó un radar. Subiendo, dos',
      '{AlAlto} subo yo para bajar pulsaciones', 'En {alto} hay una curva con mi nombre', '{Cuando} subí {alAlto} {veces} veces seguidas', 'Me echaron {delAlto} por ir muy rápido',
    ],
    remata: [
      'Y arriba aún silbaba', 'Las vacas me aplaudieron', 'Sentado, claro', 'Lo tengo en vídeo. Salió movido', 'Sin sudar. Yo no sudo', 'Paré a mitad para no aburrirme', 'Y con mochila', 'La de los pinchos lo vio todo',
      'Es que no me gusta ir en coche', 'Fui a buscar cobertura', 'Me pareció corto', 'Bajé y pregunté dónde estaba el puerto',
    ],
  },
  ftp: {
    dice: [
      'La semana pasada mi FTP era {antes}. Ahora es {ftp}', 'Mi FTP es {ftp}. En ayunas', '{Ftp} de FTP. Y no me esforcé en el test', 'Me salió un FTP de {ftp}. Lo repetí por si acaso',
      'Tengo {ftp} de FTP. Sentado y tosiendo', '¿Tu FTP? No me lo digas. El mío es {ftp}', 'Hoy me levanté con {ftp} de FTP',
    ],
    remata: [
      'Y subiendo', 'Con el potenciómetro flojo', 'El aparato pidió la baja', 'Mi médico quiere estudiarlo', 'Y eso sin café', 'Dicen que es genético', 'Mi güelo tenía más', 'Lo redondeo para abajo, por humildad',
      'No lo digo por presumir', 'El entrenador se jubiló', 'En el pueblo ya hablan de eso', 'Con las chanclas puestas',
    ],
  },
  vatios: {
    dice: [
      'Anoche saqué {vatios} vatios {haciendo}', 'El pico lo tengo en {vatios} vatios. {Haciendo}', 'Hago {vatios} vatios {haciendo}', '¿{vatios} vatios? Eso lo saco yo {haciendo}',
    ],
    remata: [
      'Saltó el automático', 'Le di luz a todo el portal', 'Me llamaron de la eléctrica', 'Y no apretaba', 'Con la pierna mala', 'Tuve que parar por los vecinos', 'Se me fundió la bombilla', 'Fue sin querer',
    ],
  },
  rueda: {
    dice: [
      '{Cuando} rodé con {pro}', '{Pro} me llama para que le lleve a rueda', 'Me crucé con {pro}. Me pidió consejo', '{Pro} y yo, uña y carne', 'A {pro} le enseñé yo a bajar', 'Dejé tirado a {pro} en un repecho',
      '{Pro} no viene hoy porque sabe que vengo yo',
    ],
    remata: [
      'Me pidió que aflojara', 'Buen chaval. Le falta fondo', 'Le di dos consejos y un plátano', 'No le digas que te lo dije', 'Se quedó con mi número', 'Lloró un poco, pero bien', 'Le dejé ganar un esprint',
      'Iba a mi rueda y sufriendo', 'Lleva mi foto en el casco', 'Me quiere fichar. No me interesa',
    ],
  },
  marcha: {
    dice: [
      'Hice {marcha}. Quedé {puesto}', '{Cuando} gané {marcha}', 'En {marcha} me pusieron dorsal cero', 'A {marcha} ya no me dejan ir', '{Marcha} la acabé antes de que saliera', '¿Hiciste {marcha}? Yo la hago dos veces',
    ],
    remata: [
      'Y paré en todos los avituallamientos', 'El trofeo no cabe en casa', 'Me dieron un jamón. Ya no queda', 'La organización me pidió disculpas', 'Y salí el último', 'Cuando llegué aún ponían las vallas',
      'Con el dorsal del revés', 'Cinco mil inscritos. O cincuenta', 'Me hicieron una estatua. Pequeña', 'El segundo aún viene',
    ],
  },
  gane: {
    dice: ['Le gané un esprint a {victima}', '{Cuando} dejé atrás a {victima}', 'Hice llorar a {victima}. Deportivamente', 'Me piqué con {victima}. Pobre', '{Victima} me pidió la revancha. Le dije que otro día'],
    remata: [
      'Y miré para atrás, por educación', 'Ni me agaché', 'Aún me escribe', 'Me dio hasta pena', 'Se dedica a otra cosa ahora', 'Con una mano saludando', 'Hay testigos. Dos, y son mis primos', 'No me gusta hablar de ello',
      'Fue en llano, en cuesta y en la rotonda', 'Lo celebré con culines',
    ],
  },
  kom: {
    dice: [
      'Tengo el KOM {sitio}', 'Me quitaron el KOM {sitio}. Lo recuperé cenando', '{Cuando} hice {veces} KOM seguidos', 'El KOM {sitio} lleva mi nombre', 'Hice KOM {sitio} y no iba grabando', 'Me dieron el KOM {sitio} por aburrimiento',
    ],
    remata: [
      'Por once segundos. O minutos', 'Tengo la corona en la mesilla', 'Y con semáforo en rojo. Parado', 'El segundo es mi cuñado', 'Fui a sacar la basura', 'Está todo en internet. Búscalo. Bueno, no', 'Me escriben desde Australia',
      'Le puse un marco', 'El anterior era mío también', 'Y con lluvia',
    ],
  },
  cuerpo: {
    dice: [
      'En reposo tengo {pulso} pulsaciones', 'Peso {kilos} kilos. Todo músculo y razón', 'Entreno {horas} horas a la semana', 'Duermo {sueno} horas. El resto, recupero', 'Mi bici pesa {gramos} gramos. La sujeto para que no vuele',
      'Me midieron las piernas. No tenían metro',
    ],
    remata: [
      'El médico pensó que estaba muerto', 'Me lo dijo un fisio. De caballos', 'Y como de todo', 'Me estudian en Oviedo', 'Es de nacimiento', 'La báscula me aplaude', 'Dicen que exagero. Me quedo corto',
      'No lo pongas en duda, que me enfado', 'Es la sidra, que alimenta', 'Y eso que hoy no es mi día',
    ],
  },
  tu: {
    dice: ['¿Vas a {vas}? Yo a eso voy {facil}', 'A {vas} por hora yo voy {facil}', '{Vas} por hora… me suena. De cuando iba {facil}'],
    remata: ['Pero tú sigue, sigue', 'Cada uno a lo suyo', 'No te desanimes', 'Está muy bien para empezar', 'Lo digo con cariño', 'Todos fuimos novatos. Yo, no', 'Si quieres, te doy clases'],
  },
};

/** Puntillas que valen para todo. */
export const REMATES = [
  'Pregunta, pregunta por ahí', 'Y no es por presumir', 'Tengo pruebas. En casa', 'Que quede entre nosotros. O no', 'Te lo juro por mi rueda', 'Y me sobró media hora', 'Así, sin más', 'Pero bueno, no me gusta contarlo', 'Fácil, fácil',
  'Y al día siguiente, más', 'Lo sabe todo el pueblo', '¿Qué te parece? No contestes', 'Y eso que no había merendado', 'Lo normal en mí', 'Un día te lo cuento entero', '¿Te lo cuento otra vez?', 'Apúntalo, que luego se olvida', 'No me mires así',
];

export const PIEZAS = {
  cuando: ['ayer', 'el jueves', 'esta mañana', 'el domingo', 'en Reyes', 'anteayer', 'en agosto', 'antes de desayunar', 'el martes', 'el lunes', 'por San Mateo'],
  haciendo: ['abriendo un bote', 'subiendo la compra', 'tendiendo la ropa', 'dormido', 'buscando el mando', 'poniéndome los calcetines', 'escanciando', 'en el ascensor', 'pelando fabes', 'aparcando'],
  carrera: ['el Gran Fondo', 'la Marcha', 'la Clásica', 'el Desafío', 'la Nocturna', 'la Cronoescalada', 'la Vuelta', 'el Infierno', 'la Travesía'],
  deQue: ['del Cachopo', 'del Culín', 'de la Faba Loca', 'de los 101 Repechos', 'de la Boroña', 'del Orbayu', 'del Frixuelu', 'de la Madreña', 'del Quesu', 'de la Vaca Pinta', 'del Arbeyu', 'de la Peña Torcida', 'del Argayu', 'de la Panoya'],
  puesto: ['primero', 'primero y segundo', 'tercero, pero comiendo', 'segundo. El otro iba en moto', 'primero de mi calle', 'primero. Salí solo', 'primero, con bici prestada'],
  victima: ['un galgo', 'un autobús', 'un tractor cuesta abajo', 'una moto de reparto', 'mi sombra', 'un tren de cercanías', 'tres juveniles', 'un corzo', 'un campeón de no sé qué', 'un dron', 'un quad', 'toda una peña'],
  sitio: [
    'del garaje de casa', 'de la rampa del súper', 'del pasillo de casa', 'del ambulatorio', 'del aparcamiento', 'de la rotonda, por dentro', 'de la cola del pan', 'del camino a la fuente', 'del puente viejo', 'de la salida de misa',
    'del portal al contenedor', 'de la bajada al río',
  ],
  facil: ['marcha atrás', 'calentando', 'con el freno echado', 'con la compra', 'dormido', 'de paquete', 'de procesión', 'a buscar setas'],
};

export const GALLO = {
  // La primera vez que se le ve
  presenta: [
    ['¡Hombre, por fin! Soy Gallo. Te habrán hablado de mí', '¿No? Raro. Ahora te cuento yo'], ['Soy Gallo, el de aquí al lado. El bueno', 'Me pongo contigo, que así aprendes'], ['¿Tú por aquí? Yo soy Gallo, tu vecino', 'Con eso ya está todo dicho. Pero sigo'],
  ],
  // Cuando no hay cuentas pendientes
  llega: [
    '¡Vaya, qué casualidad! Te estaba buscando', '¡Hombre, tú! ¿Te conté lo del otro día?', 'Hazme sitio, que traigo novedades', '¿Ibas en silencio? Ya no', 'Te vi de lejos y dije: esto no lo sabe', 'Aflojo un poco y te hago compañía',
    '¿Otra vez por aquí? Yo ya vuelvo', 'Venía a tope, pero por ti freno', '¡Buenas! No te molesto. Bueno, un poco', 'Menos mal que me encuentras', '¿Tienes un minuto? Son veinte', 'Iba para casa, pero esto te interesa',
  ],
  // Si le ganaste la última vez: con una excusa detrás
  rencor: [
    '¡Tú! Lo del otro día no vale', 'No me hables. Bueno, háblame', 'Aún le doy vueltas a lo del otro día', '¿Qué, sigues celebrándolo? Pues fue suerte', 'Me han dicho que vas contando que me ganaste', 'Ni te saludo. ¡Hola!', 'El otro día te dejé, ¿eh?',
    'Vengo a aclarar una cosa', 'Lo he hablado con mis abogados', 'No duermo desde aquel día', 'Tú y yo tenemos algo pendiente', 'Enhorabuena. Me costó decirlo',
  ],
  excusas: [
    'Llevaba la rueda floja', 'Me picó un tábano', 'Estaba estrenando calcetines', 'Me daba el sol en un ojo', 'Iba pensando en otra cosa', 'Había cenado cabrales', 'Llevaba el freno rozando. Los dos', 'Era martes', 'Me llamaron por teléfono',
    'Venía de hacer doscientos', 'Se me soltó un cordón. Del otro pie', 'Aquel metro no era un metro', 'Te empujó el viento, que lo vi', 'Yo paré antes. Tú no te enteraste', 'Tenía el sillín un milímetro bajo', 'Mi bici estaba triste',
    'No había público', 'Me despistó una vaca. La pinta',
  ],
  // Si te ganó él
  crecido: [
    '¿Qué, ya se te pasó el disgusto?', 'Vengo a que me veas la espalda otra vez', '¡Si es mi rival favorito! El que pierde', 'Lo del otro día lo tengo en un marco', 'No se lo conté a nadie. A casi nadie', '¿Entrenaste? Se nota. Un poco',
    'Pensé que después de aquello dejabas la bici', 'Te firmo un autógrafo, si quieres', 'Hoy aflojo, que me das pena', 'En el chigre aún se habla de lo nuestro',
  ],
  // El marcador, a partir de dos piques: {tu} y {el} son las veces que ha ganado cada uno
  ganasTu: ['Vamos {tu} a {el}, pero yo cuento distinto', '{tu} a {el}. Lo borro y empezamos', 'Dicen que {tu} a {el}. Habladurías'],
  ganaEl: ['Vamos {el} a {tu}. No lo digo yo, lo dice todo el mundo', '{el} a {tu}. Lo llevo tatuado', 'Son {el} a {tu}. ¿Lo repito?'],
  empate: ['Vamos {tu} a {el}. Eso no puede quedar así', 'Empate a {tu}. Me da alergia'],
  reta: [
    'Va, un pique. {metros} metros, y ya', '¿Te atreves con {metros} metros? A tope', 'Mucho hablo yo. {metros} metros, tú y yo', '{metros} metros. El que pierda, que se calle', 'Te doy la revancha: {metros} metros', 'A ver esas piernas: {metros} metros',
    '¿Unos {metros} metros? Te dejo salir a la vez', 'Me aburro. ¡Pique de {metros} metros!', 'Esto se arregla en {metros} metros', '{metros} metros y te dejo en paz. Un rato',
  ],
  ya: ['¡YA!', '¡Ya, ya, ya!', '¡Tonto el último!', '¡Dale!', '¡Vamos allá!', '¡Quiquiri… YA!'],
  // A mitad del pique
  vaPerdiendo: ['¡Eh, eh, espera!', '¡Que aún no empecé!', '¡Eso es trampa!', '¡Afloja, hombre!', '¡Tengo flato!', '¡Me llaman, me llaman!', '¡El sillín!', '¡Uf! Estoy tomando medidas'],
  vaGanando: ['¡Se te ve pequeñín!', '¡Venga, que me enfrío!', '¡Y voy sin manos!', '¡Hola! ¿Sigues ahí?', '¡Mira, mamá!', '¡Aún no cambié de piñón!', '¡Quedan dos culines!', '¡Te espero arriba!'],
  // Al acabar: si ganas tú, si gana él, y si ni lo intentaste
  leGanaste: [
    'No contaba. Era de prueba', 'Fue foto finish. Gané yo', '¿Ya acabó? Creí que eran quinientos más', 'Te dejé ganar, que hoy vengo generoso', 'Me tiró el gemelo. El de la camisa', 'Vale. Pero yo iba hablando', 'Esto no sale de aquí, ¿eh?',
    'Que conste que freno mucho mejor', 'Voy a pedir el control de motores', 'Bah. En invierno no compito', 'Bien. Muy bien. Me voy a casa', 'Te llevaste lo peor de mí', 'Pues en los siguientes cien te gano', 'Se me fue el santo al cielo',
  ],
  teGane: [
    '¡Toma! ¿Lo viste? ¿Te lo repito?', 'Y eso que no apreté', 'Buen intento. Bonito, incluso', 'Otro para la colección', 'No te lo tomes a mal: soy muy bueno', 'Sube fotos, que yo salgo solo', '¡Gallo uno, mundo cero!', 'Mañana lo sabe todo el concejo',
    'Tienes futuro. Lejano, pero lo tienes', 'Me aplaudo yo, que hay poca gente', 'Esto hay que contarlo. Ya lo cuento yo', 'Si quieres, digo que estuvo reñido',
  ],
  niCaso: [
    '¿Ni lo intentas? Me lo apunto igual', 'Te rajaste. Lo entiendo', 'Eso es miedo. O zona dos', '¿Hola? ¡Que ya empezó! Bueno, ya acabó', 'Ganar solo también es ganar', 'Qué paciencia tienes. Y qué poca chispa', 'Lo dejamos en tablas. Mías',
    'Tú guarda, guarda. Ya me gastaré yo',
  ],
  vase: [
    'Me voy, que me esperan en tres sitios', 'Bueno, te dejo entrenar, si es que entrenas', 'Sigo yo solo, que contigo me enfrío', 'Ya te contaré el resto. Queda lo mejor', '¡Hala! Me voy a batir algo', 'Te llamo luego y te cuento otra vez',
    'Me quedaría, pero tengo un récord a las siete', 'Si alguien pregunta, iba muy rápido', 'Voy tirando. No intentes seguirme', 'Un placer. Para ti, digo', 'Adiós, que me sube el FTP', '¡Nos vemos! Bueno, tú a mí de espaldas',
  ],
  // Si aprietas de verdad mientras habla: corto y se va
  corta: ['Vale, vale, ya me callo', '¿Series? Yo ya las hice', 'Uy, vas serio. Luego te cuento', 'Te dejo sufrir, que es sano', 'Sigue, sigue. Ya hablaremos', 'No hace falta que corras tanto', '¿Es por algo que dije?', 'Bueno, bueno. Qué humos'],
};
