// Lo que dice cada ciclista de la carretera. Para añadir una frase, se escribe una línea más entre comillas y con su coma.
// Salen al azar y ninguna se repite hasta haber dicho todas las suyas (de eso se encarga memoria.js).
//
// siempre: valen en cualquier sitio. cuesta: solo salen subiendo.
// Mejor cortas: se leen dando pedales. Ni nombres de personas de verdad ni marcas.

export const FRASES = {
  // ---------- Los pros: te adelantan ----------
  'Tadeo Pochacar': {
    siempre: [
      '¿Qué tal, tío? Yo hoy voy de descanso', '¡Bonita bici! ¿Pesa?', 'Luego doy otra vuelta y te vuelvo a ver', 'Perdona, ¿la meta es por aquí?',
      'Ataqué hace 80 kilómetros. ¿Viene alguien?', '¿Me haces una foto? Tranquilo, voy soltado', 'Voy a saludar a los de delante. ¡Chao!',
      'Este maillot destiñe si llueve', 'Yo de mayor quiero ser como tú', '¿Vas calentando? Yo también',
      'Me dijeron que aquí se come bien. Voy con prisa', 'Hoy solo son 200. De paseo',
    ],
    cuesta: ['¿Esto es un puerto? Creí que era un badén', 'Sube, sube, que arriba hay vistas', 'Voy en el plato grande por no cambiar', 'Te esperaría, pero me enfrío'],
  },
  'Yonás Vinagreta': {
    siempre: [
      'Yo no sudo. Aliño', 'Perdona, ¿la pescadería?', 'Hoy comí 47 gramos de arroz. Me pasé', 'Tengo 38 pulsaciones. Estoy nervioso',
      'Mi equipo ya sabe a qué hora llegas', '¿Hablar? Gasta vatios', 'Lo tengo todo en una hoja de cálculo. Tú sales', 'Voy dos segundos tarde. Qué vergüenza',
      'Aceite en la cadena, vinagre en las piernas', 'Peso menos que tu bidón',
    ],
    cuesta: ['¿Esto ya era el puerto?', 'Al 15 % es cuando descanso', 'Qué raro, no me duele nada', 'A mí las cuestas me dan sueño'],
  },
  'Mateo Van der Pum': {
    siempre: [
      '¡Aparta, que llego tarde al barro!', '¡PUM! Ya está', '¿Frenos? ¿Para qué?', 'Asfalto… qué aburrido', 'Salté una vaca. Ella tan tranquila',
      '¿Curva? Yo no vi ninguna curva', 'Mi abuelo ya iba más rápido que tú', 'Si no llueve, no salgo', '¿Un caleyu? ¡Por ahí, por ahí!', 'Ataco ahora y pregunto después',
      'Hoy no me manché. Día perdido',
    ],
    cuesta: ['¡Con el plato grande y a lo loco!', 'Esto no es subida, es un bache largo', '¡Arriba y sin mirar!'],
  },
  'Guau Van Tarde': {
    siempre: [
      'Voy a por agua. ¿Queréis algo?', 'Llevo siete bidones y ninguno es mío', 'Quedé segundo. Otra vez', '¿Te pongo a rueda? Es la costumbre',
      'Hoy trabajo para el equipo. Y mañana, y pasado', 'Llego tarde, pero llego', '¿Alguien pidió una barrita?', 'Gano yo en cuanto me dejen',
      'Tiro yo, tranquilo. Siempre tiro yo', 'El jefe quiere un café. ¿Hay chigre cerca?',
    ],
    cuesta: ['Con siete kilos de agua sube cualquiera', 'Subo, reparto y bajo a por más', '¿Queda mucho? Se me calienta el agua'],
  },
  'Remoto Evenepoco': {
    siempre: [
      '¡Corto el aire como un quesu!', 'No soy bajo, soy aerodinámico', '¿Me ves? Pues ya no', 'Contra el reloj gano yo. El reloj llora',
      'Agáchate, hombre, que frenas el viento', '¿Quién me tapa? ¡Ah, nadie!', 'Voy tan agachado que veo hormigues', 'Me fui solo y no me echaron de menos',
      'El sillín más bajo de España', 'Yo a rueda no voy, que no veo',
    ],
    cuesta: ['Aquí arriba el aire es para altos', 'De mi tamaño, la cuesta es más larga', 'Subo sentado. ¿O estoy de pie?'],
  },
  'Primo Rogelio': {
    siempre: [
      'Yo antes saltaba en esquí. Menos cansado', '¡Hola, primo!', 'Me caí tres veces y aún voy primero', 'Tranquilo, que lo bueno viene al final',
      'La clave es no pensar. Lo llevo muy bien', 'Bien. Todo bien. Muy bien', '¿Aquí se puede aterrizar?', 'Me levanté con el pie derecho. El izquierdo pedalea', 'Yo no ataco: me voy sin querer',
      'Saludos a la familia, primo',
    ],
    cuesta: ['Subir está bien. Lo mío era bajar volando', 'Desde aquí, un buen salto y en La Pola', 'Trescientos metros y esprinto. O no'],
  },
  'Enric Más o Menos': {
    siempre: [
      '¿Que cómo voy? Más o menos', 'Quedé cuarto. Más o menos', 'Atacaré… o no. Ya veremos', '¿Llueve? Más o menos', 'Hoy gano. Bueno, más o menos', 'Voy primero de los míos',
      'Mañana sí que sí. Más o menos', 'Voy a rueda de alguien, no sé de quién', 'El plan es bueno. Las piernas, más o menos', 'Faltan diez kilómetros. Más o menos',
    ],
    cuesta: ['Esto es al 10 %. Más o menos', 'En la próxima curva ataco. O en la otra', 'Bajando voy peor. Más o menos'],
  },
  'Juan Ayuno': {
    siempre: [
      'Salí en ayunas. El martes', '¿Eso que huele es una fabada?', 'No me hables de comida, por favor', 'El nutricionista me sigue en coche', 'Hoy me toca media manzana. La pequeña',
      'Cambio la bici por un cachopo', 'Me comí el dorsal', 'He visto un prau y me pareció ensalada', 'Mañana tengo día de hidratos: un macarrón', '¿Te vas a acabar esa barrita?',
    ],
    cuesta: ['Subo rápido porque arriba hay un bar', 'Con el estómago vacío floto', 'Si me caigo, que sea en una pumarada'],
  },
  'Mikel Anda': {
    siempre: [
      '¡Anda! ¿Tú por aquí?', '¡Anda, anda, qué bien vas!', 'Hoy me encuentro bien. Cuidado', '¡Anda! Me dejé el bidón en casa', 'Libre. Voy libre', 'Yo soy de ir a mi aire',
      '¡Anda! ¿Ya empezó la carrera?', 'Este año sí. Lo noto', '¡Anda, si vas en bici!', 'Hoy disfruto. Mañana ya sufriré',
    ],
    cuesta: ['¡Anda, una cuesta! Por fin', 'Manos abajo y que sea lo que sea', 'Cuanto peor es la rampa, mejor me cae'],
  },
  'Tomás Pincho': {
    siempre: [
      'Bajando no me coge ni la policía', '¿Pinchaste? No, Pincho soy yo', 'Un pincho de tortilla y sigo', 'Las curvas se hacen con la rodilla y con fe', 'Hoy monte, mañana carretera y el lunes, siesta',
      '¿Eso era un quitamiedos? Pues no me lo quitó', 'Me aburro si no derrapo', 'Yo no trazo: me caigo con estilo', 'Llevo ruedas de barro. Nadie lo nota', '¡Paso por fuera! ¡No, por dentro!',
    ],
    cuesta: ['Subo solo para poder bajar', 'Arriba me esperas tú, abajo te espero yo', '¿Falta mucho para lo divertido?'],
  },
  'Egan Primaveral': {
    siempre: [
      'Yo vengo de 2.600 metros. Aquí sobra aire', 'Qué verde tan bonito, parece mi casa', '¡Hágale, parcero, que va muy bien!', 'Me levanto a las cuatro. Por gusto', '¿Un tintico y seguimos?',
      'Con calma, que el puerto no se mueve', 'Aquí respiro por turnos: hoy solo un pulmón', 'Hasta las vacas animan. Qué tierra', 'Buena rodada, vecino', '¿Orbayu? Eso allá es sol',
    ],
    cuesta: ['¿Esto es lo alto? Allá es el sótano', 'Suave, suave, que falta la buena', 'En mi pueblo por aquí se va a la escuela'],
  },
  'Demi Volandera': {
    siempre: [
      '¡Ánimo, que vas guapísimo!', '¿Te empujo?', 'Voy tarde a la meta', 'No es rosa: es color «hasta luego»', 'Te dejo mi rueda diez segundos. Nueve…', 'Vuelo bajo por si hay radares',
      '¡Sonríe, que ya queda menos!', 'Hoy vengo a disfrutar. Vosotros, no sé', 'Dos etapas hoy, que mañana llueve', '¿Oyes eso? Es mi cadena. No suena',
    ],
    cuesta: ['¡Venga, que esto es una rampina!', 'Yo aquí despliego las alas', 'Cuesta arriba se me ve más tiempo. Aprovecha'],
  },
  'Lota Copetín': {
    siempre: [
      '¡Esprint hasta la señal! Gané', 'Un copetín y vuelvo', 'Piedras, barro, viento… mi lunes', '¿Quién llega primero al bar?', 'Yo no freno, lo dejo para el postre', 'Hoy gané a un tractor',
      'Tengo prisa: hay podio y luego merienda', '¡Codos fuera, que paso!', 'Me gusta el adoquín. El plano me empalaga', 'Si oyes un trueno, soy yo cambiando',
    ],
    cuesta: ['Esto lo subo por cabezona', 'Yo peso, pero empujo', 'Que quiten la cuesta y verás'],
  },
  'Paulina Ferrán-Pedal': {
    siempre: [
      'Monte, barro, carretera… me falta el mar', '¡Allez, allez! Que significa «venga, ho»', 'Lo dejé, volví y gané', '¿Esa bici tiene cambio? ¡Úsalo!', 'Yo entreno en silencio. Bueno, casi',
      'He ganado en todo menos al parchís', 'Hoy pruebo ruedas. Las tuyas también', 'Perdona, creí que estabas parado', 'Un croissant y nos vamos. Vale, dos', 'La cabeza fría y las piernas también',
    ],
    cuesta: ['Muy bien, ahora sin manos', 'En la subida pienso en la bajada', 'Ligera de equipaje y de paciencia'],
  },

  // ---------- Los de casa ----------
  'Falo, todo nuevo': {
    siempre: [
      'La bici pesa seis kilos. Yo, noventa y ocho', 'Yo es que ayer hice 200', 'El maillot encogió al lavarlo. Dos veces', 'El casco es aero. Lo demás, no', 'Me falta probar otra bici. La buena, digo',
      'Pasa, pasa, que voy probando el sillín', 'Mil euros en ruedas y mira', 'No voy lento: amortizo el paisaje', 'Mi mujer cree que costó 300. Chsss', 'Con el potenciómetro nuevo se sufre mejor',
      'Hoy es que hace aire. Siempre hace aire',
    ],
    cuesta: ['Si llego arriba, me compro otra', 'Quité la pegatina del cuadro para pesar menos', '¡Pero si pagué por ir más rápido!'],
  },
  'Selmo, 75 años': {
    siempre: [
      'Voy a por el pan y vuelvo', '¿Tas malu o vas así siempre?', 'Esta bici ye de cuando la mili', 'Yo cambios nun tengo. Ganes, sí', '¿Pa qué quies tanta pantallina?', 'Aparta, guaje, que tengo la pota al fuego',
      'Con setenta ya andaba yo así', 'La boina ye aerodinámica. Mírala', 'Traigo berces. ¿Quies una?', 'Nun corro, ye que voy tarde a misa', 'A la vuelta paso otra vez. Saluda',
      'Tú lo que tienes ye falta de potaxe',
    ],
    cuesta: ['¡Venga, ho, que ye llano!', 'Por aquí subía yo la vaca', 'Esto antes yera más pindio', '¿Paro y t’espero? Nun, que se me quema'],
  },
  'Vati Medidor': {
    siempre: [
      'No puedo hablar, estoy en zona 2', 'Me pasas porque yo quiero', 'Hoy toca 143 vatios. Ni uno más', 'Si no lo grabo, no cuenta', '¿A cuánto vas? No me lo digas. Sí, dímelo',
      'Acabo de perder 0,3 de media por hablarte', 'Mi reloj dice que hoy descanse', 'Llevo un sensor hasta en el bocadillo', 'Tengo la forma en 71,4. Es buenísimo. Creo', 'Un momento, que calibro',
      'Según esto, llegué hace diez minutos', 'Adelántame, pero sin alterarme el pulso',
    ],
    cuesta: ['¡La cuesta me sacó de zona!', 'Esto son 412 metros verticales de disgusto', 'El gráfico sube. Yo menos'],
  },
  'Marisa la eléctrica': {
    siempre: [
      'Va sin motor, ¿eh?', '¿Que qué zumba? Un abejorro', 'Me queda un 12 % de piernas', 'Esto gordo es el bocadillo', '¿Enchufe? ¿Qué enchufe?', 'Yo es que desayuno fuerte. A 220',
      'Hoy cargué bien. De hidratos, digo', 'Voy en modo eco. O sea, hablando', 'Si llueve, no me toques', 'Todo piernas. Y una cosina pequeña', '¿Hay chigre con enchufe por aquí?',
    ],
    cuesta: ['No subo yo, sube la ilusión', 'Qué raro, cuanto más sube, menos sudo', 'Modo turbo. ¡Digo, ganas!'],
  },
  'Nel el viajero': {
    siempre: [
      'Salí de Cádiz. En marzo', 'Llevo la tienda, el fogón y una silla', '¿Queda mucho para Francia?', 'Hoy ducha. O río, ya veremos', 'El GPS se me murió en Zamora', 'Pesa 43 kilos. Sin contar los chorizos',
      'Yo prisa la dejé en casa', 'Cada pueblo, un amigo y un bocadillo', '¿Conoces un prau llano para dormir?', 'Iba a Santiago. Me despisté', 'Pasa, que yo voy parando en todas',
      'La banderina es para que me vea mi madre',
    ],
    cuesta: ['¿Quién metió la sartén de hierro? Ah, yo', 'Subo de lado y de memoria', 'Llego mañana. Guardadme sitio'],
  },
  'Aquilina, tri': {
    siempre: [
      'Esto es para calentar. Luego nado', 'Guardo piernas para correr', '¿Dónde dejé las zapatillas?', 'Dos deportes más y a comer', 'Se me empañan las gafas. Son las de nadar', 'Hoy transición: de la cama a la bici',
      'Nado mal, pero corro peor', 'Si paro, tengo que correr. No paro', 'Debajo llevo el neopreno. Error', '¿Tú solo haces uno? Qué descanso', 'Aún huelo a cloro',
    ],
    cuesta: ['En el agua no había cuestas', 'Yo entrené para llano. Llano y mojado', 'Si la subo corriendo, ¿cuenta doble?'],
  },
  'Covi la del pan': {
    siempre: [
      'Voy a repartir. ¡Que se enfría!', '¿Una barra? Está recién hecha', 'No me adelantes, que me robas migas', 'Llevo tres hogazas y un bollo preñáu', 'El bollo era para Selmo. Era', 'Si me sigues, es por el olor',
      'La mejor aerodinámica: una cesta delante', 'Me levanto a las tres. Tú sabrás', 'Pan de escanda, que da vatios', 'A ti te hace falta un bocadillo', 'Cuidado con los baches, que son los picos',
    ],
    cuesta: ['¡Hoy el pan llega tostado!', 'Para subir, pan. Para bajar, también', 'Me como una barra y sube menos peso'],
  },
  'Chus el friolero': {
    siempre: [
      'Por si orbaya', 'Llevo tres camisetas y un periódico', 'En agosto también refresca', 'Mi madre me vio salir. Por eso la bufanda', 'Fai un cutu que escaraballa el pelleyu', 'Yo no sudo: me cuezo',
      'Quítate de la sombra, que da frío', 'Se me va a enfriar la espalda', 'Si abro la cremallera, me constipo', 'Traigo guantes de repuesto. De lana', 'Donde hay nube, hay chaparrón',
    ],
    cuesta: ['Ahora sí que me sobra algo. No, nada', 'Subo por entrar en calor', 'Arriba hay nieve seguro. En junio'],
  },
  Pelayín: {
    siempre: [
      '¿Falta mucho? ¿Y ahora?', '¡Señor, le gira la rueda!', 'Mi hermano va más rápido. Tiene seis', '¿Por qué respiras así?', '¡Te gané! ¿Otra?', 'Mi padre se quedó atrás. Lejos', '¿Tú cuántos años tienes? ¿Tantos?',
      'Merendé dos veces', 'El molinillo me empuja', 'Tengo deberes, pero no se lo digas a nadie', '¿Quieres que te enseñe a cambiar?', 'De mayor quiero ser vaca',
    ],
    cuesta: ['¿Esto es una cuesta? Ah', '¿Te bajas ya? Mi güela se baja aquí', '¡Mira, sin manos y subiendo!'],
  },
  'Toño el de les excuses': {
    siempre: [
      'Es que ayer cené tarde', 'Llevo la rueda baja. Las dos', 'Yo es que vengo del trabajo', 'Hoy iba sin ganas. Y sin piernas', 'El cambio va mal. Desde 2009', 'Me pasas porque me da el sol',
      'Esta bici no es la mía. La mía es peor', 'Tengo aquí una cosa en el gemelo', 'Me dejó hecho polvo la siesta', 'Pasa, pasa, que estoy recuperando. Del año pasado', 'Si no fuera por el viento…',
      'Hoy tocaba suave. Siempre toca suave',
    ],
    cuesta: ['Yo soy más de llano. De llano corto', 'Paro a mirar el paisaje. Otra vez', 'Es que se me salió la cadena. Casi'],
  },
  'Monchu el de la grava': {
    siempre: [
      'El asfalto es una pista mal cuidada', 'Conozco un atajo. Son 40 más', 'Vengo por lo marrón', '¿Presión? Uno y medio, que flote', 'Llevo café, molinillo y tetera', 'Esto no es barro, es carácter',
      'Me perdí a propósito', '¿Eso es un camín? ¡Voy!', 'Hoy crucé tres ríos y una boda', 'Barba larga, desarrollo corto', 'Si la bici está limpia, no fuiste',
    ],
    cuesta: ['Por el camino de cabras se sube mejor', 'Aquí me bajo y digo que es aventura', 'Si patina, es que vas bien'],
  },
  'Sor Pedala': {
    siempre: [
      'Paz, hermano, y buen desarrollo', 'Rezaré por tus piernas', 'Voy a maitines. Tarde', 'La paciencia es virtud. La velocidad, también', 'No juzgo, pero te adelanto', 'Llevo rosquilles del convento',
      'El Señor aprieta. Yo también', 'Hoy hice voto de no frenar', 'Que la cuesta te sea leve', 'Con hábito y sin excusas', 'La madre superiora va delante. No la cojo',
    ],
    cuesta: ['El camino al cielo es así de pindio', 'Esto descuenta purgatorio', 'Ofrécelo, hijo, ofrécelo'],
  },
  'Gelu, de la peña': {
    siempre: [
      '¿Paramos en el próximo chigre?', 'Ponte a rueda, que cortamos el aire', 'Salimos a rodar y volvemos rodando', 'Aquí se queda a las nueve. Se sale a las diez', 'Entrenamos el codo. El de la sidra', 'Hoy tocan series: de culinos',
      'Yo marco el ritmo hasta el bar', 'El reglamento de la peña: nadie llega sin hambre', '¿Tú pagas la segunda ronda?', 'Quinientos metros y chigre. ¡Esprint!', 'El café con porra cuenta como avituallamiento',
    ],
    cuesta: ['Arriba hay sidra. Me lo dijo un primo', 'Que nadie hable, que me ahogo', 'El que llegue primero, que vaya pidiendo'],
  },
  'Luzdivina, de la peña': {
    siempre: [
      'Hoy salimos suave. Mentira', 'El último paga el café', 'A estos dos los traje yo a rueda', 'Tira tú un poco, que hablo con Pin', 'Si me sigues, aprende: aquí no se lloriquea', '¿Eres nuevo? Pues hoy pagas',
      'La que manda va detrás, vigilando', 'Llevo la cuenta de quién no tira', 'Media de 30. En el coche, a la vuelta', 'Aquí nadie se queda. Bueno, Gelu', 'La foto, en movimiento, que si paramos no arrancan',
    ],
    cuesta: ['¡Arriba esos cachopos!', 'En la cuesta se ve quién cenó', 'Callad y pedalead, que es por vuestro bien'],
  },
  'Pin, de la peña': {
    siempre: [
      'Yo ya pensaba en el cachopo', 'La bota va llena. Por poco tiempo', '¿Quién trajo el mapa? ¿Nadie? Perfecto', 'Yo voy a rueda desde 1987', 'Hoy vine por el postre', 'Llevo parche, bomba y navaja. Y queso',
      'Me jubilé para esto. Y para comer', 'Si frenamos a la vez, hay desgracia', '¿Eso era el chigre? ¡Vuelta, vuelta!', 'Un traguín y seguimos', 'A mi edad no se ataca: se insinúa',
    ],
    cuesta: ['Subid vosotros, yo cuido la bota', 'De aquí a arriba hay tres siestas', 'Más despacio, que llevo líquidos'],
  },
};

/** Los dichos de toda la vida, y alguno de bici. Los sueltan los de casa de vez en cuando. */
export const DICHOS = {
  // Buscados en colecciones de refranes asturianos: los pone cada una a su manera, y aquí van recortados para que quepan
  deSiempre: [
    'Con fabes y sidrina, nun fai falta gasolina', 'Al platu vendrás, arbeyu', 'Barriga farta quier gaita', 'El que tropieza y nun cai, adelanta terreno', 'Pa esi viaxe nun faen falta alforxes',
    'Quien tien arte va a cualquier parte', 'Dios y el cuchu pueden muncho, sobre too el cuchu', 'Predicar nun ye dar trigo', 'Pal últimu carru nunca falta cuchu', 'Al que quier bailar, pocu son y basta',
    'Alábate, boroña, que nun hai quien te coma', 'El que nun madruga, ya cenó', 'Nun hai fiesta sin tarascu', 'En toles cases cuecen fabes', 'El que va de romería, pésa-y al otru día', 'Ye más llistu que la fame',
  ],
  deBici: [
    'Con pote y con pan, les piernes van', 'Quien baxa cantando, xube llorando', 'Bici nueva, piernes vieyes', 'Cuesta que ves, cuesta que yá ta ehí', 'Nun hai cuesta sin chigre, nin chigre sin cuesta',
    'Orbayu pela mañana, bici embarrada', 'Más tira un cachopu que dos bidones', 'El que va a rueda, tarde llega al aire', 'Pa xubir, fabes; pa baxar, frenos', 'Si preguntes cuánto falta, falta muncho',
    'Llanu en Asturies, mentira o sidra', 'Quien muncho mira los vatios, nun ve les vaques',
  ],
};
