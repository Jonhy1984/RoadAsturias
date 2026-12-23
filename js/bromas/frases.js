// Lo que dicen el muñeco y los vecinos. Para añadir, una línea más: salen al azar y sin repetir hasta que se acaban.
// Lo que cambia según el muñeco va entre llaves: «sol{u|a}» es «solu» para el 1 y «sola» para el 2.
// Todo inventado. El asturiano, sin repasar todavía por nadie que lo hable en casa.

export const ALIVIO = [
  '¡Ayyy, qué gustu!',
  'Yera esto o reventar.',
  'Menos peso pa la subida.',
  'Tranquilos, ye abono natural.',
  'Dos bidones entraron, dos bidones salen.',
  'Esto nun sal nos vatios por kilo, pero cuenta.',
  '¡Eh, nun miréis!',
  'Regando el prau, que falta-y facía.',
  'El culote con tirantes inventólu el demoniu.',
  'Si pasa alguien, toi mirando el paisaje.',
];

export const FOTO = [
  '¡Una fotina pa’l grupo!',
  'Espera, que salgo con los ojos cerraos.',
  'Otra, que en esta sal una vaca detrás.',
  'Si nun hay foto, nun hubo salida.',
  'Esta va de perfil. Del bueno.',
  'Con filtro, que llevo media hora sudando.',
  'Subiéndola: «Rodaje suave». ¡Ja!',
  'Que se vea la bici, que ye lo que costó perres.',
];

export const SIDRA = [
  '¡Va un culín!',
  'Hidratarse ye importante.',
  'Isotónico de la tierra.',
  'Ún más y sigo. Bueno, dos.',
  'Esto lleva manzana: cuenta como fruta.',
  'Echáu desde arriba, como mandan los cánones.',
  'Pa recuperar, lo mejor.',
  'El nutricionista nun tien por qué enterase.',
  '¡Y nin una gota fuera!',
];

/** ropa: camisa o blusa; bajo: pantalón o saya; lleva: lo que trae en la mano. */
export const VECINOS = [
  { nombre: 'El vecín d’arriba', mujer: false, ropa: '#3f6fa8', bajo: '#4a4f45', lleva: 'cachava' },
  { nombre: 'La vecina d’abajo', mujer: true, ropa: '#a8324a', bajo: '#3c4250', lleva: 'fesoria' },
  { nombre: 'El del tractor', mujer: false, ropa: '#b5532c', bajo: '#34558a', lleva: 'fesoria' },
  { nombre: 'La de la quesería', mujer: true, ropa: '#7a3f8f', bajo: '#4d4038', lleva: 'cachava' },
];

/** Cada charla, por orden: 'v' es el vecino y 'y', el muñeco. */
export const CHARLAS = [
  [['v', '¿Y tú de quién yes?'], ['y', 'De Gijón.'], ['v', 'Ya, pero ¿de quién?'], ['y', 'De mi madre, supongo.'], ['v', '¡Ah, home! Conozco-y la cara.']],
  [['v', '¿Vas pa arriba?'], ['y', 'Eso intento.'], ['v', 'Pues queda lo peor.'], ['y', 'Eso dijéronme abajo.'], ['v', 'Y abajo tenían razón.']],
  [['v', '¿Cuánto costó la bici?'], ['y', 'Menos de lo que piensas.'], ['v', 'Pienso que mil euros.'], ['y', 'Entós sí, menos. Menos de lo que… déjalo.'], ['v', 'Por eso compro yo una vaca, ¡y da leche!']],
  [['v', 'Va a llover.'], ['y', '¡Si ta el cielu azul!'], ['v', 'Duel-me la rodilla.'], ['y', 'A mí también, y nun llueve.'], ['v', 'Espera un poco, espera.']],
  [['v', '¿Y eso nun lleva motor?'], ['y', 'Qué va, va a pierna.'], ['v', 'Pues hailes con motor.'], ['y', 'Ya, ya lo sé.'], ['v', 'La mi nuera tien una y pasa cantando.']],
  [['v', '¿Comiste algo, fí{u|a}?'], ['y', 'Un gel hace una hora.'], ['v', '¿Un gel? ¿De ducha?'], ['y', 'Ye de comer.'], ['v', 'Anda, entra, que hay fabada.']],
  [['v', '¿Tas para{o|da} o tas rot{o|a}?'], ['y', 'Toi descansando.'], ['v', 'Llevas ahí media mañana.'], ['y', 'Ye entrenamiento por intervalos.'], ['v', '¡Pues el intervalu ye bien llargu!']],
  [['v', 'Yo de mozu subía esto en madreñes.'], ['y', '¿En bici?'], ['v', 'No, home, con la bici al hombro.'], ['y', '¿Y pa qué la llevabas?'], ['v', 'Pa bajar, ¡nun soy fatu!']],
  [['v', '¿Viste una vaca pinta?'], ['y', 'Vi unes cuarenta.'], ['v', 'Esta tien cara de pilla.'], ['y', 'Esa adelantóme na última curva.'], ['v', '¡Esa ye! Va fuerte, eh.']],
  [['v', '¿Y siempre vas con esos pantalones?'], ['y', 'Ye pa la aerodinámica.'], ['v', '¿A ocho por hora?'], ['y', 'Hoy hay viento en contra.'], ['v', 'Nun se mueve una fueya, ho.']],
  [['v', '¿A qué hora vuelves pa casa?'], ['y', 'Díxi que en una hora.'], ['v', '¿Y cuándo lo dixisti?'], ['y', 'Hace tres.'], ['v', 'Queda si quies, que la cena ya la perdiste.']],
  [['v', 'El mi primu también andaba en bici.'], ['y', '¿Y lo dejó?'], ['v', 'Dejólo la mujer.'], ['y', '¿La bici?'], ['v', 'No, a él. La bici quedóse-y.']],
];

export const PAJARAS = [
  '¿Quién apagó la luz?',
  'Veo pajarinos… y saben mi nombre.',
  '¡Un cachopu! ¡Mi reino por un cachopu!',
  'Mamá, ven a buscame.',
  'Toi bien. Toi bien. Nun toi bien.',
  'Les piernes marcharon pa casa.',
  '¿Esa vaca ta hablándome a mí?',
  'Dame un xel, un bocata… ¡o una silla!',
  'Vendo bici. Poco usada. Baratina.',
  'Si caigo, tiradme pa’l lao de la sombra.',
  '¿Falta mucho? No me lo digas.',
  'Tenía que haber desayunao dos veces.',
];

/** Tumbado arriba del puerto, o abrazado al mojón. */
export const RENDIDO = [
  'Dejáime aquí. Vivo aquí.',
  'Avisái a casa: llegué. Más o menos.',
  'Les nubes van más rápido que yo.',
  'Cinco minutos… o cinco meses.',
  '¿Hay ascensor pa bajar?',
];
export const MOJON = [
  '¡Te quiero, cima!',
  'Pensé que nun esistíes.',
  'Nun me sueltes nunca.',
  'Muac. Muac. ¡Muac!',
];

export const YOGA = [
  'Respiro… y nun me caigo.',
  'Postura del árbol. De la castañal, en concreto.',
  'Namasté, ho.',
  'Equilibrio interior, y agujetes exteriores.',
];

/** Rodando por lo alto de un puerto. */
export const CIMA = [
  '¡Toma ya, puertu!',
  '¡Esti ya ta nel saco!',
  '¿Y esto yera todo?',
  '¡Mamá, mírame, sin manos!',
  '¡Gané! Bueno, iba sol{u|a}.',
  '¡Que suene la gaita!',
  'Ahora, p’abajo, que ye gratis.',
];

// ---------- Al batir su propia marca en un puerto ----------

export const MEDICO = 'Un médico muy serio';
export const RECETA = ['Tranquil{u|a}, son vitamines.', 'Nun mires… ¡ya ta!', '¿Alergia a la fabada? ¿No? Pues p’adentro.', 'Yo nun tuve aquí.', 'Esto ye caldu de la mi güela.', 'Firma aquí. Bueno, mejor nun firmes.'];
export const PINCHAZO = ['¡AY! ¿Eso qué yera?', '¡Que yo la marca hícela a pan y chorizu!', '¡Ay, ay, ay! ¿De dónde salió esto?', '¡En esa cacha no, que ye la buena!'];
/** Un organismo que no existe. */
export const CONTROL = 'Control de la O.C.A.';
export const MUESTRA = ['Oficina de Controles Absurdos. ¡Sople, tosa y llene el bote!', '¿Esi tiempu ye suyu? Una muestra, por favor.', '¡Récord sospechosu! El bote, hasta la raya.', 'Vengo a mexar. Digo, a que mexe usté.'];
export const VEREDICTO = ['Positivu… en fabada. Circule.', 'Resultáu: 90 % sidra. Lo normal aquí.', 'Limpi{u|a}. Bueno, limpi{u|a}, lo que ye limpi{u|a}…', 'Dio positivu en cachopu. Tres veces.', 'Negativu. Pero dúchese.', 'Nivel de chorizu: ilegal en 14 países.'];

/** La nube que lo sigue: al empezar a mojarse y cuando para, con el chubasquero ya puesto. */
export const LLUEVE = ['¡Orbayu no, home, orbayu no!', '¿Pero nun daben sol?', '¡Solo me llueve a mí!', 'Quieta, que saco’l chubasqueru…', 'Acabo de lavar la bici. ¡Cómo no!'];
export const ESCAMPA = ['¡Pues ahora que lu puse!', '¡Cagüen la nube!', 'Ye que lo sabía.', '¿En serio? ¿EN SERIO?', 'Pues ahora nun lu quito.'];

export const GUELAS = ['La güela', 'La güela de la curva', 'Una güela preocupada'];
export const BOCADILLO = [
  '¡Come, que tas quedándote en nada!',
  '¡Toma, fí{u|a}, que ye de chorizu!',
  '¡Con ese cuerpu nun se sube a nada!',
  '¡Lleva-y otru a tu madre!',
  '¡Eso que lleves nun ye comida, ye pegamento!',
  '¡Y ponte una chaqueta!',
];
export const BOCADO = ['¡Grachiash, güela!', 'Mmm. Doping del bueno.', 'Esto sí que ye un avituallamiento.', 'Adiós, dieta. Fue bonito.', 'Ñam. +50 vatios. Mentira, pero ñam.'];

/** El del radar. {v} es la velocidad de verdad. */
export const AGENTE = 'El del radar';
export const RADAR = {
  lento: ['¡A {v} por hora! Multa, por hacer cola.', '¿{v} por hora? ¿Ta averi{áu|ada} o ye así?', 'A {v}. Adelantó{lu|la} a usté una babosa.', '{v} por hora: aparque o pedalee.'],
  normal: ['{v} por hora. Tire, tire, que hoy toi de buenes.', 'A {v}. ¿Lleva papeles la vaca? Digo, la bici.', '{v}. Ni pa multa nin pa foto.', 'Va a {v}. Sople aquí… ¡non, que se cae!'],
  rapido: ['¡{v} por hora y sin motor! ¿O lleva motor?', '¡A {v}! Pare, que quiero un autógrafo.', '{v} por hora. Esto nun lo cree nadie nel cuartel.', '¡{v}! La multa mándola enmarcada.'],
};

export const TRASGU = 'El trasgu';
export const TRASGADA = ['¡Arre, burr{u|a}!', '¡Más rápido, que me mareo!', 'Peso poco. Mentira.', '¡Mira, mamá, llévenme gratis!', 'Bajéte un piñón. O subí-telu. ¡Ji, ji!', '¿Falta mucho? ¿Falta mucho? ¿Falta mucho?', 'Escondíte les llaves de casa.'];
export const SACUDE = ['¡Fuera de ahí, bichu!', '¡Ya decía yo que pesaba!', '¿Quién anda ahí atrás?'];

/** Carteles seguidos en la orilla, uno detrás de otro. */
export const CARTELES = [
  ['CHIGRE A 200 M', 'CHIGRE A 100 M', 'CERRADO LOS MIÉRCOLES'],
  ['ÁNIMO', 'QUEDA POCO', '¡YE MENTIRA!'],
  ['SI ESTÁS CANSADO', 'IMAGINA A LA BICI', 'QUE TE LLEVA A TI'],
  ['CURSO DE ESCALADA', 'LECCIÓN 1', 'NUN MIRAR PA ARRIBA'],
  ['VACAS SUELTAS', 'CICLISTAS SUELTOS', 'TORNILLOS SUELTOS'],
  ['PERDISTE UN KILO', 'TA AQUÍ', '¿QUIES QUE TE LO GUARDE?'],
  ['ATENCIÓN', 'ESTE CARTEL', 'NUN DIZ NADA'],
  ['¿OYES ESO?', 'YE LA TU CADENA', 'PIDE ACEITE'],
  ['PROHIBIDO', 'PROHIBIR', 'LOS CACHOPOS'],
  ['DESPACIO: GÜELES', 'MÁS DESPACIO: GOCHOS', 'PARA: CHIGRE'],
];

/** Bajando a tope, después de tragarse una mosca. */
export const MOSCA = ['¡Puaj! Proteína.', '¡Cof, cof! ¡Taba viva!', 'Glup. Ya cené.', 'Avituallamiento sorpresa.', 'Sabía a mosca. Lo normal.'];

// ---------- Muy despacio cuesta arriba, y a tope cuesta abajo ----------

export const NOMBRES = {
  caracol: 'Un caracol', andarina: 'Una que va a por pan', carretilla: 'Uno con prisa', sofa: 'Uno muy cómodo',
  radar: 'Radar fijo', moto: 'La patrulla', patinete: 'La patrulla, recortada', helicoptero: 'Desde el helicóptero', ovni: 'Alguien muy de fuera',
};
export const DESPACIO = {
  caracol: ['Perdone, ¿me deja pasar?', 'Por la izquierda, gracias.', 'Yo llevo la casa encima, ¿y usted?', '¿Todo bien? Véo{lo parado|la parada}.'],
  telarana: ['¿Esto ye una telaraña?', 'Voy tan despacio que me salen telarañes.', 'Ya vive alguien na rueda.'],
  andarina: ['¡Buenos díes! Voy a por el pan y vuelvo.', '¿Quies que te traiga algo?', '¡Ánimo, fí{u|a}, que ya te espero arriba!', 'Yo esto súbolo fumando.'],
  carretilla: ['¿Súbote na carretilla?', '¡Quita, ho, que llevo cuchu!', '¡Paso, que voy cargáu!', 'Si quies, empúxote.'],
  buitres: ['Eses aves… ¿tán esperando algo?', '¡Que sigo viv{u|a}! Creo.', 'Muy bonitos los pajarracos. ¡Fuera!'],
  sofa: ['¡Siéntate, home, que hay sitiu!', 'Yo también taba subiendo. En marzo.', '¿Quies una manta?', 'Echen un partidu, ¿quedes?'],
};
export const DEPRISA = {
  mosca: MOSCA,
  radar: ['¡Flash! Guapo saliste.', '{v} por hora. Foto de carné: 3 culinos.', '¡Zas! A {v}. Sonríe na próxima.', 'Foto movida. Repita, por favor.'],
  moto: ['¡Arrime la bici a la derecha! O a donde pueda.', '¡Alto a la… bueno, cuando frene!', '¡Va usted a {v}! ¡Y sin intermitentes!', '¡Pare, que nun me da la moto!'],
  patinete: ['¡Alto! ¡Que me queda un 4 % de batería!', '¡Pare ahora, que en la cuesta arriba nun llego!', '¡Ti-no-ni, ti-no-ni! La sirena ta rota.', '¡A {v}! ¡Y yo con casco de obra!'],
  helicoptero: ['¡{El|La} del maillot! ¡Sí, usted! ¡A {v}!', '¡Ciclista, afloje! ¡Que se nos vuela la montera!', '¡Le lanzamos la multa! ¡Cójala al vuelo!', '¡Baje de {v} o llamamos a su madre!'],
  ovni: ['Terrícola, a {v} nun se pue abducir a nadie.', 'Buscamos vida inteligente. Siga, siga.', 'Llévanos al to chigre.', 'Nel nuestru planeta, eso ye ir despacio.'],
};
/** Cuando afloja a tiempo, y cuando no. */
export const PERDONADO = ['Por esta vez, pase. Pero invita a un culín.', 'Así me gusta. Circule.', 'Bueno, venga. Que hoy ye fiesta en Pola.', 'Queda avis{áu|ada}. Y guapa la bici.'];
export const MULTADO = ['Multa: 200 euros o 40 cachopos.', 'Tres puntos menos. De sutura, si sigue así.', 'Apuntada queda. A nombre de su suegra.', 'Multa por exceso de gravedad.', 'Quítole dos piñones del carné.'];

// ---------- Cuando ya se llevan horas ----------

export const SANITARIO = 'Los de la ambulancia';
export const PREGUNTA = [
  '¿Vas bien? ¿Necesites algo?', 'Perdona, ¿esi color de cara ye tuyu?', '¿Llevámoste? Que vamos pa allá igual.', 'Llamó una güela: que-y das pena.', '¿Cuántos dedos ves aquí? ¿Y vaques?',
  '¿Sabes qué día ye? ¿Y cómo te llames?', 'Nun ye por na, pero llevamos un rato detrás.',
];
export const RESPUESTA = [
  '¡Toi perfectamente! ¿Qué puertu ye esti?', 'Un culu nuevu, si tenéis.', '¿Tenéis cama? Pa probala, solo.', 'Toi bien. La que ta mal ye la cuesta.', '¿Lleváis fabada en vena?',
  'Tirái, tirái. Si caigo, ya vos llamo.', 'Nada, nada. Esta cara ye de serie.',
];

/** Lo que va diciendo solo, según los minutos que lleve pedaleados. Cada muñeco, lo suyo. */
export const A_SOLAS = {
  1: [
    [35, [
      'Ya calentaron les piernes. O dormiéronse.', 'Esti sillín ayer yera más blandu.', '¿Y si doy la vuelta? Ye un rodillo. Nun hay vuelta.', 'Bebo ahora o arrepiéntome luego.', 'Voy de cine. Que nadie mire los vatios.',
      'Había dicho una horina, ¿no?', 'Esto ye base. Base de qué, nun sé.', 'La cadena suena. ¿Eché aceite? Eché-y ganes.', 'Un poquitín más y meriendo.', 'Hoy ye de los díes buenos. Hasta ahora.',
    ]],
    [60, [
      'Una hora. El culu ya presentó una queja.', 'Me duele el culo. Por parte de los dos lados.', 'Luego toca limpiar la bici. Mejor sigo.', 'Si nun paro, nun tengo que limpiala.', 'La rodilla izquierda ta hablando con la derecha.',
      'Ya comí tolo que traía. Y eso que era pa luego.', '¿Quién me mandaría a mí?', 'Podía haberme dao por la petanca.', 'Los triatletas, por lo menos, cambien de dolor.', 'Llevo sal na cara pa un jamón.',
      'La bici ta llena de barru. Nun la miro.', 'Me pica justo donde nun llego.',
    ]],
    [100, [
      'El culu ya nun duele. Ya nun ta.', 'Cambio esti sillín por un sofá. A pelo.', 'Tengo los pies en otra comunidá autónoma.', 'La bici, que la limpie la lluvia. Pa algo vivimos aquí.', 'Limpiar la bici ye p’al domingu. El que sea.',
      'Toi cansáu hasta de les pestañes.', 'Si veo otra cuesta, lloro. Y viene una.', 'Huelo a gimnasio y a tristeza.', 'Un gel más y brillo na oscuridá.', 'La nevera ta sola. Pobrina.',
      '¿Esti ruidu ye la bici o soy yo?', 'Pienso en tortilla. Solo en tortilla.',
    ]],
    [150, [
      'Dos hores y pico. Ya soy parte de la bici.', 'Llamái a casa. Que calienten la fabada.', 'El sillín y yo ya somos familia.', 'Tengo cuádriceps en huelga indefinida.', 'Cuando baje, voy a andar como un vaqueru.',
      'La cadena llora. Yo tamién. Ye un dúo.', 'Esto ya nun ye deporte, ye cabezonería.', 'La bici, al lavaderu. Y yo detrás.', 'Vi la mi vida pasar. Había mucha cuesta.', 'Mañana nun me levanto ni pa quejame.',
      'Los gatos ya creerán que marché.', 'Al llegar, la bici duerme sucia. Y yo tamién.',
    ]],
  ],
  2: [
    [35, [
      'Ya entré en calor. Ahora, ¿cómo se sal?', 'Voy tan bien que da rabia.', '¿Quién puso esti sillín aquí? ¿Un enemigu?', 'Una canción más y paro. Mentira.', 'Esto cuenta pa toda la semana, ¿eh?',
      'La coleta ya va por libre.', 'Hoy ceno lo que quiera. Y repito.', 'Sigo guapa, ¿no? Bueno, sigo.', 'Yo venía a rodar suave. ¿Quién mintió?', 'Bebo agua, que luego hay lío.',
    ]],
    [60, [
      'Una hora. Que alguien avise a mi culo, que sigue aquí.', 'Me duele el culo en dos idiomas.', 'Luego hay que limpiar la bici. Habrá que tener agujetes.', 'La bici ta sucia. Yo tamién. Vamos a juego.', 'Si acabo, ducha de media hora. Mínimo.',
      '¿Y si digo que se fue la luz?', 'Tengo pelo en sitios donde nun lu tenía.', 'Les piernes piden vacaciones pagaes.', 'Alguien va a hacer hoy la cena, y nun soy yo.', 'Podía tar en el sofá con los gatos.',
      'Toi sudando hasta purpurina.', 'Vale, ahora sí que toi cansada.',
    ]],
    [100, [
      'Esti sillín ye una indirecta.', 'El culo pide el divorcio de la bici.', 'La bici que la limpie quien inventó les cuestes.', 'Toi cansada, pero con estilo.', 'Si alguien me dice «ya queda poco», muerdo.',
      'Nun siento los pies. Mejor.', 'Cambio medalla por chocolate.', 'Ya nun pedaleo, dejo caer les piernes.', 'Tengo fame de cosa con quesu.', 'El trapu y el cubu pueden esperar. Meses.',
      '¿Quién dijo que esto relajaba?', 'Voy a pedir un cojín de regalo.',
    ]],
    [150, [
      'Más de dos hores. Quiero un monumentu.', 'Llevo tanto aquí que ya recibo cartas.', 'Al bajar, que me traigan en brazos.', 'Mis piernes ya nun me contesten.', 'La bici limpia sola, ¿verdá? Decí que sí.',
      'Que nadie me hable hasta después de cenar.', 'El sillín ganó. Yo empaté.', 'Soy una máquina. Averiada, pero máquina.', 'Esto cuéntolo yo hasta en Navidá.', 'Nun ye agotamiento, ye brillo.',
      'Los gatos van a tener que darme de comer a mí.', 'Paro cuando me salga una pestaña nueva.',
    ]],
  ],
};

/** Lo que va sacando del bolsillo, cada vez más gordo: desde qué minuto pedaleado, qué es y lo que dice al comerlo. */
export const COMIDAS = [
  [12, 'galleta', ['Una galletina, que ye temprano.', 'Una y ya. Bueno, venía sola.', 'Galleta de emergencia. Emergencia: apetecíame.']],
  [26, 'gel', ['Gel de sabor a… gel.', 'Esto en casa nun lo comía ni a palos.', 'Ya tengo los dedos pegaos hasta el martes.']],
  [42, 'bizcocho', ['Bizcochu de casa. Cabía en el maillot, sí.', 'Lleva güevos: ye proteína.', 'Un cachu. Vale, enteru.']],
  [60, 'filete', ['Filetín a la plancha. Con la bici en marcha, ojo.', 'Faltaba-y un pocu de sal. Suda encima y listo.', 'Los pros comen arroz. Pobres.']],
  [80, 'cachopo', ['¡Un cachopu! En el bolsillo de atrás, calentín.', 'Esto sí que son carbohidratos… y todo lo demás.', 'Cachopu pa uno. Lo de compartir, otru día.']],
  [102, 'huevos', ['Güevos con patates. ¿Qué pasa? Toi en ruta.', '¿Alguien tien pan pa mojar?', 'Cuidao con las curves, que se me va la yema.']],
  [128, 'pota', ['La pota entera de fabes. Hoy ceno en marcha.', 'Fabada: propulsión trasera garantizada.', 'Lleva compangu. El compangu pesa. Merez la pena.']],
];

// ---------- Más cosas de la orilla ----------

export const GUAJES = 'Los guajes';
/** Según lo que tiren: un balón, una piedrina o un globo de agua. */
export const GUAJADA = {
  balon: ['¡Goool!', '¡Perdón! ¿Devuélvenos el balón?', '¡Fue Pelayo! ¡Fue él!', '¡Al palo! Digo, al casco.'],
  piedra: ['¡Diez puntos!', '¡Corre, corre, que se da la vuelta!', 'Yo nun fui, fue la gravedad.', '¡Taba apuntando al árbol!'],
  globo: ['¡Agua va! ¡Y fue!', '¡Pa refrescate, home!', '¡Quedaben tres! ¡Vuelve!', '¡Ducha gratis!'],
};
export const GOLPE = {
  balon: ['¡Penalti! ¡Eso ye penalti!', '¿Eso fue un balón?', 'De cabeza, y yo sin contrato.'],
  piedra: ['¡Clonc! Menos mal del casco.', '¡Que conozco a la tu madre!', '¿Quién me llama?'],
  globo: ['Bueno… pues taba fresquina.', '¡Ya me duchara al llegar!', 'Refrigeración líquida.'],
};

/** Con cariño: aquí al ciclista se le deja pasar siempre. */
export const PIQUETE = ['¡Abríi paso, que {esti ye de los nuestros|esta ye de les nuestres}!', '¡Tranquil{u|a}, fí{u|a}, que a ti pasámoste!', '¡Quitái les ruedes, que lleva prisa!', '¡Puxa la mina, y puxa tú!', '¡Pasa, home, y saluda en casa!'];
export const PIRAGUA = ['¿El Sella ye per ahí?', 'Esto en l’agua pesa menos.', 'Entreno pa’l descensu. Toi nel ascensu.', '¿Quies cambiar? Tú la piragua, yo la bici.'];
export const CACA = ['Dicen que da suerte.', '¡Gaviota! ¡Que lo vi!', 'Casco nuevo. Yera.', '¿Llueve? Nun ye lluvia.'];
