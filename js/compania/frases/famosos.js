// Los famosos que se aparecen de tarde en tarde. Son de broma: el nombre es inventado y las bromas, solo de su deporte. Nada de su
// vida, ni marcas, ni equipos de verdad.
// saluda: al llegar. dice: lo suyo. anima: cuando vas sufriendo o llevas mucho. corta: si vas a tope, 34 letras como mucho. adios: al irse.
export const FAMOSOS = {
  'Rafa Nadar': {
    saluda: ['¡Hola! ¿Está libre este lado de la pista?', 'Buenas. Coloco los bidones y te hablo', 'Perdón, me coloco bien el culote y estoy'],
    dice: [
      'El bidón, con la etiqueta mirando al manillar. Siempre', 'Esta carretera es tierra batida. O lo parece', 'Un puerto se gana punto a punto. Bueno, curva a curva', 'Yo a la vaca le devolvería el saque', 'No piso la raya blanca. Manías mías',
      '¿Quién va ganando, tú o la cuesta?', 'Aquí no hay juez de silla, solo sillín', 'Le he dado un revés a una mosca. Entró', 'Cinco horas en una pista… esto son dos juegos', 'He traído raqueta por si llueven manzanas',
    ],
    anima: ['Cuando crees que no puedes más, queda otra bola', 'No pienses en la cima. Piensa en esta pedalada', 'Sufrir también se entrena. Y tú lo estás haciendo muy bien', 'La cuesta también se cansa. Aguanta una más', 'Aquí se ve quién es quién. Y tú estás aquí'],
    corta: ['¡Una bola más!', '¡Aguanta, que cae!', '¡Este punto es tuyo!'],
    adios: ['Me voy a restar. Tú, sigue sumando', 'Juego, set y repecho. ¡Hasta otra!'],
  },
  'Marc Marquesina': {
    saluda: ['¡Buenas! Buscaba la salida del circuito', '¿Se puede pasar por dentro? Ya he pasado', '¡Eh! Bonita trazada llevas'],
    dice: [
      '¿Y esto dónde se le da gas?', 'En esa curva yo toco el suelo con el codo. Tú no lo hagas', 'Llevo un rato buscando la sexta y solo hay piñones', 'He salvado una caída con la rodilla. Y con la ceja', 'Sin motor se oyen los pájaros. Qué cosa más rara',
      'Una marquesina es para esperar. Yo no sé esperar', 'He hecho un caballito y me ha seguido un caballo', '¿Dónde están los boxes? Quiero cambiar de piernas', 'Aquí las curvas tienen vacas. En los circuitos, no', 'Adelantar en la última curva, eso sí que es merendar',
    ],
    anima: ['Mira a la salida de la curva, que ahí vas a ir', 'Caerse no cuenta. Cuenta levantarse y dar pedales', 'Gas no hay, pero a ti te sobran ganas', 'Quedan pocas vueltas y vas en cabeza', 'Tú traza bien, que las piernas te siguen'],
    corta: ['¡A fondo hasta la meta!', '¡No cortes ahora!', '¡Vas en la pole!'],
    adios: ['Me voy, que me sacan la bandera', '¡Ráfagas! Bueno, no tengo faro'],
  },
  'Cristiano Rotonda': {
    saluda: ['¿Me has visto llegar? Vuelvo atrás y lo repito', 'Buenas. Sí, soy yo. Desde todos los lados', 'He dado tres vueltas a la rotonda para que me vieran'],
    dice: [
      'Yo las rotondas las remato de chilena', 'Subo saltando. Me quedo arriba un rato y luego bajo', 'Mira qué postura: piernas abiertas y a respirar', 'He celebrado llegar a la señal de ceda', 'Los abdominales también pedalean, si se lo pides',
      'De falta, por encima de la barrera, entra seguro', '¿Penalti? Yo lo tiro. ¿Puerto? También lo tiro', 'Me entreno hasta para echarme la siesta', 'Esa portilla la he visto y he pensado: gol', 'En cada rotonda dejo una vuelta de honor',
    ],
    anima: ['El trabajo no se ve, pero esta cuesta sí lo nota', 'Repite conmigo: hoy subo yo', 'Primero se cree, luego se sube', 'Minuto noventa. Aquí es donde salimos tú y yo', 'Nadie recuerda la cuesta. Recuerdan quién la subió'],
    corta: ['¡Es tu minuto noventa!', '¡Suuuube!', '¡Remata, remata!'],
    adios: ['Me voy a celebrarlo. No sé qué, pero algo', 'Salgo por la tercera. ¡Suuuuí!'],
  },
  'Fernando Al Volante': {
    saluda: ['¡Buenas! Aquí, un paisano. ¿Cómo van esas gomas?', '¿Me copias? Te veo bien de ritmo', 'Hombre, alguien que sabe trazar'],
    dice: [
      'Dile a mi ingeniero que los neumáticos están muertos', 'Le he puesto volante y ahora no sé dónde va el timbre', 'Aquí el alerón te lo pone el viento. Y de frente', 'En esta recta abro el alerón. Y el bocadillo', 'Parada en boxes: dos segundos. Con cachopo, dos horas',
      'Llevo la estrategia de siempre: ir más rápido', 'Me piden que ahorre. Yo solo ahorro en frenos', 'El plan A era llano. Vamos con el plan Z', 'Un asturiano no frena: deja de acelerar un poco', 'He salido decimoquinto y ya voy segundo. Tú, primero',
    ],
    anima: ['Los años no pesan: lo que pesa es la cuesta', 'Queda carrera. Mientras queda carrera, se pelea', 'Guarda un poco de goma y remata arriba', 'Nadie te esperaba tan arriba, y mírate', 'Tranquilidad y ritmo. Los puntos se dan en la cima'],
    corta: ['¡Aprieta, que hay hueco!', '¡Modo ataque, ya!', '¡Última vuelta, vamos!'],
    adios: ['Entro en boxes. Cambio y corto', 'Me voy, que me espera la formación'],
  },
  'Kylian Embalado': {
    saluda: ['¡Perdón, es que no sé ir despacio!', '¿Ibas o venías? Yo ya he ido y venido', 'He arrancado en Gijón hace un minuto'],
    dice: [
      'Me dan el balón al espacio. Y el espacio es Asturias', 'Una vez me vi la espalda de lo rápido que iba', '¿Fuera de juego? Si iba detrás de una vaca', 'La banda es la cuneta, ¿no? Pues por ahí me voy', 'Regateé a un tractor. Aún me está buscando',
      'Cruzo los brazos para celebrar y me voy a la zanja', 'Tengo dos velocidades: rápido y ya he llegado', 'En esta bajada me sobra media bici', 'El árbitro pitó. Yo ya estaba en la ducha', 'Con botas de tacos los pedales van raros',
    ],
    anima: ['Arranca corto y no mires quién viene', 'Una carrera más. Siempre queda una carrera más', 'Lo difícil era empezar. Eso ya lo hiciste', 'Tienes otro cambio de ritmo. Búscalo', 'Cuando los demás frenan, tú empiezas'],
    corta: ['¡Al espacio!', '¡Corre, que no te cogen!', '¡Otra arrancada!'],
    adios: ['Me voy. De hecho, ya me fui', '¡Desmarque! Nos vemos arriba'],
  },
  'Miguelón Indudable': {
    saluda: ['Buenas. Aquí, dando un paseo', 'Hola. Voy sentado, no te asustes', 'Buen día. Qué bien se rueda por aquí'],
    dice: [
      'Yo no ataco. Voy a mi ritmo y se va quedando gente', 'Quince puntitos más por hora y ya estaría', 'Tengo los pulmones grandes. Aviso antes de suspirar', 'Hoy voy tranquilo. A cincuenta, o así', 'Las contrarrelojes son como la siesta: no hay prisa',
      'Me preguntan qué siento. Pues fresquito', 'Respira hondo. Deja algo de aire para los demás', 'Se gana sin decir nada. Y sin despeinarse', '¿Esto es puerto? Creí que era falso llano', 'Un plátano, un sillín y a pensar en mis cosas',
    ],
    anima: ['No lo fuerces. El ritmo bueno es el que aguantas', 'Sentado y constante. Así caen todos los puertos', 'Vas mejor de lo que crees. Se te ve en los hombros', 'Hoy sufres tú, mañana sufre la cuesta', 'Respira por abajo. Verás cómo entra más'],
    corta: ['Tranquilo el ritmo. Vas bien', 'Respira. Lo tienes', 'Constante. Ya cae'],
    adios: ['Bueno, tiro un poco. Sin atacar, ¿eh?', 'Hala, a seguir. Que vaya bien'],
  },
  'Leo Mesita': {
    saluda: ['Hola. Perdón, venía mirando al suelo', 'Buenas. Yo es que hablo poco', 'Hola. ¿La pelota es tuya?'],
    dice: [
      'Con la izquierda pedaleo mejor', 'Salí a caminar y acabé regateando a cuatro', 'La pelota no se despega. Ni en las bajadas', 'Entre la vaca y la valla había un hueco. Pasé', 'Esa curva la metí por la escuadra',
      'Voy pegado al suelo: me da menos el viento', 'Me pusieron el diez. Yo pedía un piñón del treinta', 'Voy andando hasta que dejo de ir andando', 'Una mesita, un mate y a ver pasar ciclistas', 'Le hice un caño a un hórreo. Tiene cuatro patas, es fácil',
    ],
    anima: ['Tranqui. El hueco aparece cuando menos lo esperás', 'Una más. Las lindas llegan al final', 'Vos seguí tocando el pedal, que sale', 'También perdí muchas. Después salió', 'No mirés la cuesta. Mirá el hueco'],
    corta: ['¡Dale, dale, dale!', '¡Una más, dale!', '¡Seguí, que sale!'],
    adios: ['Me voy por la izquierda. Como siempre', 'Chau. Fue lindo'],
  },
  'Pau Gasoil': {
    saluda: ['¡Buenas! ¿Qué tiempo hace ahí abajo?', 'Hola. Agacha, que paso el brazo', 'Buenas. ¿Has visto una bici de mi talla?'],
    dice: [
      'Con fabes y sidrina no fai falta gasoil', 'Llevo el sillín a la altura de la canasta', 'Desde aquí ya veo la cima. Y el mar', 'Me he dado con una nube. Era baja', 'He encestado en un hórreo. De tres',
      'Las rodillas me saludan en cada pedalada', 'Yo no subo puertos: levanto el brazo y los toco', 'Esa señal de altura máxima iba por mí', 'Rebote ofensivo de un bache. Falta en ataque', 'Pedí una talla más y me dieron una escalera',
    ],
    anima: ['Último cuarto. Aquí mandan las ganas', 'Los tiros se fallan. Las cuestas, si sigues, no', 'Equipo somos tú, la bici y yo. Y defendemos bien', 'Respira en el tiempo muerto y vuelve a la pista', 'Los grandes también dudan. Y luego saltan'],
    corta: ['¡Último cuarto, vamos!', '¡Arriba, arriba!', '¡Dentro, y suma!'],
    adios: ['Me voy, que tapo el sol', 'Dos pasos y me fui. Tres serían falta'],
  },
  'Carlos Alcanzas': {
    saluda: ['¡Buenas! ¡Te alcancé!', '¡Eh! ¿Echamos un punto?', 'Hola, hola. Qué ganas de cuesta traía'],
    dice: [
      'Le hice una dejada a un bache. No llegó', 'Me río hasta cuando fallo. Es por ventilar', 'Una derecha, una dejada y una siesta', 'Corro tanto que recojo mis propias bolas', 'Esa rampa pide un globo. Allá va',
      'Cabeza, corazón y un bocadillo', 'He sacado tan fuerte que he pinchado', 'La red está en la cuneta. Cuidado', '¿Bola dentro? Ha pisado la raya. La blanca', 'Subo a la red y resulta que la red es un puerto',
    ],
    anima: ['¡Disfruta, que esto es lo que querías!', 'Con una sonrisa pesa menos. Prueba', 'El punto más largo es el que mejor sabe', 'Fallas una y vas a por la siguiente. Venga', 'Cabeza, corazón y otra pedalada'],
    corta: ['¡Vamos, vamos, vamos!', '¡Sonríe y aprieta!', '¡A por ella!'],
    adios: ['¡Me voy, que me toca sacar!', '¡Hasta el próximo set!'],
  },
  'Perico Del Lado': {
    saluda: ['Me pongo al lado, que para eso me llamo así', '¡Hombre! ¿Llego tarde? Es que me entretuve', 'Buenas. ¿La salida no era a y media?'],
    dice: [
      'Un día llegué tarde a una salida. Lo bueno se hace esperar', 'Yo ataco en la cuesta y pregunto en la cima', 'Desde la cabina esto parecía más llano', 'Atento, que el pelotón viene cortado. Como la leche', 'El ciclismo es sencillo: subir, sufrir y contarlo',
      'En mis tiempos el pulsómetro era el dedo', 'Aquel de rojo va muy bien. ¿Quién es? Da igual', 'Con frío hay que meter un periódico. Mejor, el de hoy', 'Te lo retransmito: ahora vas tú. Y ahora también', 'Esa vaca la conozco. Estaba ya en mi época',
    ],
    anima: ['Atención, que esto se rompe por delante. ¡Y eres tú!', 'La cara la llevamos todos así. Lo que cuenta es seguir', 'Si te duele a ti, imagina a los que vienen detrás', 'Sube con lo que tengas, que arriba nadie pregunta', 'Mira qué pedaleo. Yo esto lo pondría en la tele'],
    corta: ['¡Que se va, que se va!', '¡Ataque bueno este!', '¡Vaya piernas, madre!'],
    adios: ['Os dejo, que damos paso a la publicidad', 'Me voy ya, que luego llego tarde'],
  },
  'Andrés Inisiesta': {
    saluda: ['Buenas. Perdón si te molesto', 'Hola. Pasaba por aquí en diagonal', 'Buenas tardes. ¿Te viene bien ahora?'],
    dice: [
      'Hay goles que valen una siesta. De las largas', 'Me la llevo pegadita al pie. Y al pedal', 'Era el minuto ciento dieciséis y tenía sueño', 'La calma también marca goles. Tarda, pero marca', 'Un pasito para acá, otro para allá y ya estás arriba',
      'Me regateé sin querer. Me pedí perdón', 'El hueco estaba ahí. Solo había que esperarlo', 'Hablo bajito para no despertar a las ovejas', 'Con buen queso manchego y cabrales, partido igualado', 'Yo la toco y me voy. Con la cuesta, igual',
    ],
    anima: ['Espera, espera… Ahora. Ahora es la tuya', 'En la prórroga también se gana. Yo sé algo de eso', 'No hace ruido, pero lo estás haciendo muy bien', 'Sin prisa. Lo bueno llega casi al final', 'Dale con el alma, que las piernas van detrás'],
    corta: ['Ahora. Es la tuya', '¡Minuto 116, dale!', 'Bien, muy bien. Sigue'],
    adios: ['Me voy a echar la siesta. Bajito, ¿eh?', 'Gracias por el ratito. De verdad'],
  },
  'Usain Voltio': {
    saluda: ['¡Buenas! He venido corriendo. Con la bici en brazos', '¿Cien metros más? Son los míos', '¡Hola! ¿Esto dura más de diez segundos?'],
    dice: [
      'Yo entreno nueve segundos y me voy a comer', 'Señalo al cielo y sale una nube. Asturias funciona así', 'Tanta corriente llevo que enciendo farolas', 'En el metro cincuenta ya voy mirando a la grada', 'Esto tiene kilómetros. Con «kilo» delante. Qué horror',
      'Mi contador va en voltios', '¿Salida nula? La vaca se movió antes', 'Celebro primero y corro después. Ahorra tiempo', 'Un puerto son cien metros muchas veces', 'Me dio calambre un pastor eléctrico. Se disculpó él',
    ],
    anima: ['Piensa solo en cien metros. Y luego, en otros cien', 'Suelta los hombros. Se corre con la cara relajada', 'No mires el tiempo. Haz que el tiempo te mire a ti', 'Tienes chispa. Solo hay que apretar el interruptor', 'La meta no se mueve. Tú sí'],
    corta: ['¡Cien metros más!', '¡Alta tensión!', '¡Suelta la chispa!'],
    adios: ['Listos… ¡ya!', 'Me voy. Si parpadeas, no me ves'],
  },
  'Mireia Del Monte': {
    saluda: ['¡Buenas! ¿Esta calle está libre?', 'Hola. Me habían dicho que era piscina', 'Buenas. Con este orbayu casi puedo entrenar'],
    dice: [
      'Vengo del monte, pero nado mejor de lo que subo', 'Me sale el estilo mariposa hasta con el manillar', 'Ochocientos metros dentro del agua. Con boina, novecientos', 'Con lo que llueve aquí me ahorro la piscina', 'Hago el viraje en la rotonda. Con voltereta',
      'Lo malo del cloro es que no lo hay de sabor a sidra', 'En el Sella no hay calles, pero hay truchas de juez', 'La bici flota fatal. Lo he comprobado', 'Cada tres pedaladas, respiro. Costumbre', 'Voy por la calle cuatro. Tú, por la nacional',
    ],
    anima: ['Los últimos metros se hacen sin aire y con ganas', 'Un largo más. Ya habrá tiempo de flotar', 'Lo que cuesta ahora, luego lo cuentas tú', 'Brazada a brazada se llega. Aquí, pedal a pedal', 'Aprieta los dientes y desliza, que llevas la bici fina'],
    corta: ['¡Toca la pared, vamos!', '¡Último largo!', '¡No pares de batir!'],
    adios: ['Me tiro al río. ¡Hasta luego!', 'Me voy, que se me seca el gorro'],
  },
  'Edurne Pasaba': {
    saluda: ['Hola. Nada, que pasaba por aquí', 'Buenas. ¿El campo base es este?', '¿Subes? Yo te acompaño un trozo'],
    dice: [
      'Yo lo que no baja de ocho mil lo llamo bordillo', 'Aquí hay oxígeno de sobra. Qué lujo', 'He plantado una bandera en la rotonda, por costumbre', 'Me traje la cuerda por si la cuesta se pone tonta', 'Con mal tiempo se espera en la tienda. O en la sidrería',
      'El Urriellu me saludó. Yo a él, también', 'La cima es la mitad. La otra mitad es bajar a cenar', 'Un piolet va muy bien para el queso', 'He visto huellas grandes. Eran de madreñas', 'Catorce me parecieron pocos y vine al Angliru',
    ],
    anima: ['Pasito corto y sin mirar arriba. Así se suben todas', 'La montaña no se mueve. Tú, sí', 'Descansa en cada pedalada. Se puede', 'Llegar es que hoy no te has dado la vuelta', 'A mí también me pesaban las piernas. Y mira'],
    corta: ['¡Un paso más!', '¡La cima ya te ve!', '¡No mires arriba, sube!'],
    adios: ['Tiro para arriba, que se nubla', 'Bueno, yo ya he pasado'],
  },
  'Javi Gómez Joya': {
    saluda: ['¡Buenas! Vengo del agua. ¿Y tú?', '¡Hombre, alguien del gremio! ¿Series o paseo?', 'Hola. ¿La transición es por aquí?'],
    dice: [
      'Nadar, pedalear, correr y buscar dónde aparqué', 'En la transición pierdo un calcetín. Siempre el mismo', 'Lo mejor del triatlón es que solo cansa tres veces', 'Me puse el casco antes que el bañador. Por la norma', 'El cuarto deporte es quitarse el neopreno',
      'Hoy tocaba correr, pero vi la bici tan sola…', 'Con el dorsal puesto duermo mejor', 'La vaselina va antes. Lo aprendí después', '¿Drafting permitido? Pues me pongo aquí', 'En T dos salí corriendo con el casco puesto. Me quedaba bien',
    ],
    anima: ['Guarda algo, que siempre queda correr. Hoy no: ¡tira!', 'Aquí es donde se gana la carrera a pie', 'Piernas pesadas, cabeza ligera. Así se acaban', 'Quien hace tres deportes no se rinde en uno', 'Esto ya lo has hecho mojado y con arena. Está hecho'],
    corta: ['¡A por la T2!', '¡Que ya huele a meta!', '¡Fuerte, y luego sueltas!'],
    adios: ['Me bajo aquí, que me toca correr', '¡Nos vemos en la transición!'],
  },
  'Alberto Contable': {
    saluda: ['Buenas. Te estaba contando las pedaladas', 'Hola. ¿Tienes factura de ese esfuerzo?', 'Buenas. Vengo a cuadrar la etapa'],
    dice: [
      'Ataco en cada puerto. Desgrava', 'Me pongo de pie y bailo. Sale en el balance', 'Llevas mil doscientas pedaladas y una en negativo', 'La cuesta, al debe. La bajada, al haber', 'He disparado al aire con el dedo y cayó un recibo',
      'De sobra te quedan dos piñones. Los llevo apuntados', 'El sufrimiento se amortiza en cuatro años', 'Un puerto fuera de categoría lleva recargo', 'Esta rampa no cuadra. La he sumado tres veces', 'Atacar a cien de meta sale caro, pero luce',
    ],
    anima: ['Estás invirtiendo. Los intereses se cobran arriba', 'Cuando ya no salen las cuentas, se ataca', 'Querer es poder. Y tú, por lo que veo, quieres', 'He mirado los números: llegas. Y con saldo', 'Te queda más en la cuenta de lo que crees'],
    corta: ['¡De pie y a bailar!', '¡Las cuentas salen!', '¡Ataca, que hay saldo!'],
    adios: ['Me voy, que cierra el trimestre', 'Te mando el resumen. Con IVA'],
  },
  'Jon Ramo': {
    saluda: ['¡Aúpa! ¿Has visto una bola blanca?', 'Buenas. ¿Esto es el hoyo nueve?', 'Hola. Silencio, que alguien va a sacar'],
    dice: [
      'Qué buen césped. Y viene con vacas incluidas', 'Par cuatro. Con esta cuesta, par cuarenta', 'Se me fue la bola a Cantabria. Con efecto', 'He metido la bola en una madreña. Hoyo en uno', 'Le pedí consejo al de la bolsa. Me dijo: baja piñón',
      'Esto lo subo con el hierro siete', 'Los búnkeres aquí los llaman playas', 'Tengo buen balanceo, sobre todo si me duermo', 'Ventolera del nordeste: apunto a Llanes y cae en Pravia', 'Llevo catorce palos y ninguno pedalea',
    ],
    anima: ['Olvida el golpe anterior. Solo cuenta este', 'Un hoyo cada vez. Y este ya casi lo tienes', 'Hombros sueltos, cabeza quieta y adelante', 'Quien falla y sigue acaba jugando bien', 'Tienes el viento en contra y la bola en la bandera'],
    corta: ['¡Aúpa, que entra!', '¡A la bandera!', '¡Un golpe más!'],
    adios: ['Paso al siguiente hoyo. ¡Agur!', 'Me voy a buscar la bola'],
  },
  'Saúl Piragüioto': {
    saluda: ['¡Buenas! ¿El Sella queda para allá?', 'Hola. Se me secó el río y vine en bici', '¡Hola! ¿Te molesta si remo?'],
    dice: [
      'Remo por la izquierda y la bici se va a la derecha', 'Doscientos metros en piragua y a comer', 'En agosto bajo el Sella con dos mil amigos', 'La pala no cabe en el portabidones. Ya lo miré', 'Tengo los brazos fuertes. Las piernas las llevo de adorno',
      'Me puse el chaleco por si hay charcos', 'Si llueve dos días más, saco la canoa', 'Aparqué la piragua en doble fila', 'Con este viento en popa ni pedaleo', 'He volcado en una fuente. No se lo digas a nadie',
    ],
    anima: ['Palada larga y sin parar. Así llega todo a la orilla', 'Los últimos cincuenta metros se reman con el corazón', 'A favor de corriente rema cualquiera. Tú vas en contra', 'Aprieta el abdomen y tira, que esto avanza', 'Lo que hoy es cuesta mañana es río abajo'],
    corta: ['¡Palada, palada!', '¡A la orilla ya!', '¡Rema, rema, rema!'],
    adios: ['Me echo al agua. ¡Nos vemos en Ribadesella!', 'Voy con la corriente. ¡Hasta luego!'],
  },
  'Carolina Pluma': {
    saluda: ['¡Buenas! ¿Has visto pasar un volante? El de plumas', '¡Hola! Oye, qué bien te mueves', '¡Aaah! Perdón, es que grito al llegar'],
    dice: [
      'Mi volante no lleva claxon. Lleva plumas', 'He rematado una castaña. Aún está subiendo', 'En bádminton no llueve. Ni hay cabras', 'Grito en cada punto. Las ovejas ya me contestan', 'Un gallo me pidió el volante. Dice que es su primo',
      'Con viento no se juega. Se pedalea, por lo visto', 'Salto, remato y caigo en el sillín. Casi siempre', 'La red la uso para las manzanas', 'Una dejada bien hecha es como un descenso', 'Pesa cinco gramos y me tiene agotada',
    ],
    anima: ['Puedo porque pienso que puedo. Y tú también', 'Grita si hace falta. Aquí solo oyen les vaques', 'Caerse es parte del partido. Seguir, también', 'Punto a punto le das la vuelta a esto', 'Se entrena para días como este. Y es hoy'],
    corta: ['¡Grita y sube!', '¡Este punto, tuyo!', '¡Arriba esa pierna!'],
    adios: ['Me vuelo. ¡Literalmente!', '¡Cambio de campo! Hasta luego'],
  },
  'Alexia Puntillas': {
    saluda: ['Hola. Vengo de puntillas para no asustar', '¡Buenas! ¿Me la pasas?', 'Buenas. ¿Jugamos por dentro o por la cuneta?'],
    dice: [
      'La paro, miro y la mando a la otra ladera', 'En el centro del campo mando yo. En este prado, la vaca', 'Un pase de cuarenta metros, y con desnivel', 'He tirado una pared con un hórreo', 'Dos balones tengo en casa. De los que brillan',
      'Control orientado hacia la sidrería', 'La cuesta me entró fuerte. Tarjeta', 'Subo la banda aunque sea de gravilla', 'El rondo aquí lo hacen los buitres', 'Levanto la cabeza antes de recibir. Y antes del bache',
    ],
    anima: ['Levanta la cabeza. Se ve más cerca de lo que crees', 'Esto también es parte del partido. Y lo llevas bien', 'Volver cuesta, y luego vuelves mejor', 'Pide la bola. La cuesta es tuya', 'Los partidos se ganan cuando ya no apetece'],
    corta: ['¡Cabeza arriba!', '¡Pídela, es tuya!', '¡Vamos, equipo!'],
    adios: ['Me desmarco. ¡A por todas!', 'Me voy al primer palo'],
  },
  'Simona Volteretas': {
    saluda: ['¡Hola! He llegado de una voltereta', 'Buenas. ¿Se puede aterrizar aquí?', '¡Hola! ¿Qué nota le das a mi entrada?'],
    dice: [
      'Doble mortal en el sillín y clavé el pedal', 'La raya blanca es mi barra de equilibrio', 'Las curvas las hago con pirueta. Suman más', 'Un juez me dio un nueve. La vaca, un diez', 'Me quito la gravedad cuando subo. Prueba',
      'Tres giros y medio. Se me fue la cadena en el cuarto', 'Saludo a la grada. La grada son dos cabras', 'El tapiz de aquí es verde y muge', 'Aterrizar es fácil: el suelo siempre está', 'Llevo purpurina hasta en el piñón',
    ],
    anima: ['Respira y a tu ritmo. Tu ritmo también es valiente', 'No tiene que ser perfecto. Tiene que ser tuyo', 'La cabeza también pedalea. Dale un respiro y sigue', 'Lo difícil parece fácil justo después', 'Un impulso más y clavas la llegada'],
    corta: ['¡Impulso y arriba!', '¡Clávalo!', '¡Un diez, sigue así!'],
    adios: ['Salgo con mortal. ¡Tachán!', 'Saludo, giro y me voy'],
  },
  'Valentino Rosca': {
    saluda: ['¡Ciao! ¿Queda pasta para mí?', '¡Ciao, ciao! Me perdí en la última curva', '¡Buenas! Saco la pierna para frenar, no te asustes'],
    dice: [
      'Hablo con la bici antes de salir. Hoy no me contesta', 'Me pongo en cuclillas y le pido perdón a la cadena', 'Hice una rosca y me salió una rosquilla', 'Una vuelta de honor y dos cafés', 'Aquí en vez de grava ponen vacas. Bravo',
      'Adelanto por fuera, por dentro y por la panadería', 'La última vuelta es la que se recuerda. Y el postre', 'Vengo disfrazado de ciclista. ¿Cuela?', 'Con el cachopo yo haría un sidecar', 'Me falta ruido. Voy haciendo brum con la boca',
    ],
    anima: ['Piano, piano, y luego un poco menos piano', '¡Bravo! Con esa cara se ganan las carreras', 'La última curva es tuya. Guárdate un cambio', 'Diviértete, que el cronómetro no sabe', 'Los años son caballos. Ponlos a tirar'],
    corta: ['¡Bravo, bravo, dai!', '¡Forza, forza!', '¡Dai, que es tuya!'],
    adios: ['¡Ciao! Me voy haciendo eses', 'Arrivederci. Brum, brum'],
  },
  'Iker Casitas': {
    saluda: ['¡La tengo! Ah, que eres tú', 'Buenas. ¿Me pongo en el primer palo?', 'Hola. Cubro este lado, el otro es tuyo'],
    dice: [
      'Le paré un pedrisco a un castaño. Con el pie', 'Con guantes no atino con el cambio', 'Mano a mano con una cabra. Se la saqué', 'La barrera, un poco a la izquierda. ¡La del tren!', 'Un portero no pedalea: se coloca',
      'Esa portilla tiene buen marco. Yo la defendería', 'He despejado una niebla de puños', 'Grito «¡mía!» y viene todo el rebaño', 'A cero llevo la portería. El bidón, también', 'En los córners salgo. En las curvas, no',
    ],
    anima: ['Aguanta de pie hasta el final. Siempre llega la buena', 'Se para con lo que sea. Se sube igual', 'Tranquilidad. Aquí no pasa nada mientras tú estés', 'Una parada así vale un título. Y una pedalada, también', 'Que no te entre la duda. Yo cierro la puerta'],
    corta: ['¡Aguanta, aguanta!', '¡Esa es tuya!', '¡Bien, bien, otra!'],
    adios: ['Vuelvo a la portería, que me chutan', 'Saco en largo y me voy detrás'],
  },
};
