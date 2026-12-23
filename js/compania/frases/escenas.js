// Las conversaciones, y lo que se dice cuando hay carrera: el escapado y el pelotón que le persigue.

/** Unos hablan y otros contestan: [quién, qué dice], por orden. Quién, con la primera palabra de su nombre basta. */
export const RESPUESTAS = {
  tandem: [
    [['Paco', '¿Estás pedaleando?'], ['Adela', '¿Y tú estás frenando?']],
    [['Paco', 'A la derecha, ¿no?'], ['Adela', 'A la izquierda. Como hace tres pueblos'], ['Paco', 'Entonces, recto']],
    [['Adela', 'No veo nada. Solo tu culo'], ['Paco', 'Pues disfruta del paisaje']],
    [['Paco', '¡Qué bien vamos!'], ['Adela', 'Vamos no. VOY']],
    [['Adela', '¿Quién tuvo la idea del tándem?'], ['Paco', 'Tú'], ['Adela', 'Mentira. Pero no frenes']],
    [['Paco', 'Bache'], ['Adela', '¡AVISA ANTES!'], ['Paco', 'Hubo bache']],
    [['Adela', 'Te dije que mearas antes de salir'], ['Paco', 'Eso fue hace seis kilómetros']],
    [['Paco', 'Noto que esto pesa'], ['Adela', 'Piensa bien lo próximo que vas a decir']],
    [['Adela', '¿Tú oyes un ruido?'], ['Paco', 'Eres tú, cariño'], ['Adela', 'Hoy cenas solo']],
    [['Paco', 'Cambio de piñón'], ['Adela', 'Y yo de marido, si sigues así']],
    [['Adela', 'Llevamos veinte años juntos'], ['Paco', '¿En el tándem?'], ['Adela', 'A mí se me hizo así de largo']],
    [['Paco', 'Si paramos en ese chigre, invito'], ['Adela', '¡Ahora sí que pedaleas!']],
    [['Adela', '¿Me quieres?'], ['Paco', 'Claro'], ['Adela', 'Pues agáchate, que me da el viento']],
    [['Paco', 'Saluda, que nos adelantan'], ['Adela', 'Saluda tú, que yo estoy trabajando']],
    [['Adela', '¿Trajiste el bocadillo?'], ['Paco', '¿No lo traías tú?'], ['Adela', '…']],
    [['Paco', 'Me duelen las piernas'], ['Adela', '¿De qué, si van solas?']],
    [['Adela', 'Mi hermana tiene coche'], ['Paco', 'Tu hermana no ve vacas'], ['Adela', 'Mi hermana es feliz']],
    [['Paco', 'Uno, dos, uno, dos…'], ['Adela', 'Como vuelvas a contar, me bajo']],
    [['Paco', '¡Que vamos quintos!'], ['Adela', '¿De cuántos?'], ['Paco', 'No preguntes']],
    [['Adela', '¿Y si cambiamos de sitio?'], ['Paco', 'Tú atrás haces una gran labor']],
  ],
  'Peña El Chigre': [
    [['Gelu', '¿Cuánto falta?'], ['Luzdivina', 'Lo mismo que hace un minuto'], ['Pin', 'Entonces, mucho']],
    [['Pin', 'Yo ya llego comido'], ['Luzdivina', 'Llevamos cuatro kilómetros'], ['Pin', 'Es que comí cuatro veces']],
    [['Luzdivina', 'Relevos cortos'], ['Gelu', '¿Y descansos largos?']],
    [['Gelu', 'Hoy ataco'], ['Pin', '¿A quién?'], ['Gelu', 'A una de calamares']],
    [['Pin', '¿Alguien tiene un bidón?'], ['Gelu', 'De agua, no']],
    [['Luzdivina', '¿Quién va el último?'], ['Pin', 'Depende de por dónde mires']],
    [['Gelu', 'Esta ruta tiene cuatro puertos'], ['Luzdivina', 'Cuatro bares'], ['Gelu', 'Pues eso']],
    [['Pin', 'Se me hace la hora del vermú'], ['Luzdivina', 'Son las nueve'], ['Pin', 'En Canarias, las ocho']],
    [['Luzdivina', '¡Grupo, a treinta!'], ['Gelu', '¿Años?'], ['Luzdivina', 'Por hora']],
    [['Gelu', '¿Echamos un esprint?'], ['Pin', 'Échalo tú y nos cuentas']],
  ],
  'Les Xanes': [
    [['Maruxa', '¿Oísteis eso?'], ['Sabel', 'Un cuélebre'], ['Carmina', 'Mis tripas, neñes']],
    [['Sabel', 'Os cuento un secreto'], ['Carmina', 'Lo sabemos'], ['Maruxa', 'Nos lo contaste ayer']],
    [['Carmina', '¿Quién tira ahora?'], ['Maruxa', 'Sabel'], ['Sabel', '¡Yo tiré en marzo!']],
    [['Maruxa', 'Me encantó esta cuesta'], ['Sabel', 'Pues desencántala']],
    [['Sabel', '¿Vamos bien por aquí?'], ['Maruxa', 'Vamos guapísimas'], ['Carmina', 'No preguntó eso']],
    [['Carmina', 'Agua'], ['Maruxa', '¿Quieres?'], ['Carmina', 'No, que hay un charco']],
    [['Maruxa', 'Ese de atrás va callado'], ['Sabel', 'Es que va sin aire']],
    [['Sabel', 'Hoy duermo como un tronco'], ['Carmina', 'Y roncas como la sierra']],
    [['Carmina', 'A las dos hay que estar en casa'], ['Sabel', '¿De qué día?']],
    [['Maruxa', 'Tengo una idea'], ['Carmina', 'No'], ['Maruxa', '¡Si no la dije!']],
  ],
  'Los Jubilaos': [
    [['Olegario', '¿Qué hora es?'], ['Genaro', '¿Tienes prisa?'], ['Olegario', 'No. Por saber qué me salto']],
    [['Senén', '¿Trajiste el dominó?'], ['Olegario', '¿EL QUÉ?'], ['Senén', '¡QUE SÍ, QUE SON LAS DOCE!']],
    [['Genaro', 'Hay obra en La Pola'], ['Olegario', '¡Haberlo dicho! ¡A relevos!']],
    [['Olegario', 'Esto antes era un prau'], ['Senén', 'Y antes, otro prau']],
    [['Senén', 'Me duele la cadera'], ['Genaro', '¿La buena o la nueva?']],
    [['Genaro', '¿Tomaste la pastilla?'], ['Senén', '¿Cuál?'], ['Genaro', 'La de la memoria']],
    [['Olegario', 'De joven subía esto sin manos'], ['Genaro', 'Y sin bici, que yo te vi']],
    [['Senén', 'Ese de ahí va muy rápido'], ['Olegario', 'Es que todavía cotiza']],
    [['Genaro', '¿Paramos?'], ['Olegario', 'Ya estamos parados'], ['Genaro', 'Por eso iba tan bien']],
    [['Olegario', 'Mañana, a la misma hora'], ['Senén', '¿A cuál?'], ['Olegario', 'A la que salga']],
  ],
  'La despedida': [
    [['Guille', '¿Falta mucho?'], ['Berto', 'Para la boda, tres días'], ['Guille', '¡Para el bar!']],
    [['Dani', 'Tengo calor'], ['Lolo', 'Quítate la vaca'], ['Dani', 'Debajo no llevo nada']],
    [['Lolo', '¿Quién lleva el dinero?'], ['Berto', 'El novio'], ['Guille', '¿Qué dinero?']],
    [['Berto', '¡Foto de grupo!'], ['Lolo', 'Sales con capa en la boca']],
    [['Dani', 'Muuu'], ['Guille', '¿Eso es sí o no?'], ['Dani', 'Es que me aprieta el culotte']],
    [['Guille', '¿Esto se lo contamos a ella?'], ['Berto', 'Lo del pitu, no'], ['Lolo', '¡Ni se os ocurra!']],
    [['Lolo', 'Me dejé las plumas en la gasolinera'], ['Dani', 'Yo, la dignidad']],
    [['Berto', '¡Un brindis por el novio!'], ['Guille', 'Es agua'], ['Berto', 'Pues medio brindis']],
    [['Guille', '¿Por qué no fuimos a cenar?'], ['Berto', 'Esto hace grupo'], ['Dani', 'Esto hace ampollas']],
    [['Dani', '¿Quién va el primero?'], ['Lolo', 'El pitu. Siempre madruga']],
  ],
};

/** El que va escapado, con el pelotón detrás. */
export const ESCAPADO = [
  '¿A cuánto vienen? ¡Dime que lejos!', 'Si preguntan, me fui por la otra', '¡No me has visto! ¡Yo no estoy!', 'Llevo cien kilómetros solo. Hablo con el bidón',
  '¿Los oyes? ¡Yo los oigo!', 'Diles que pinchaste tú', '¡Hoy llego! Llevo diciéndolo toda la vida', 'Me escapé en la salida. Mala idea',
  '¿Cuántos son? No, no me lo digas', 'Tírales unas chinchetas. Es broma. ¿O no?', 'Solo quiero salir en la tele', 'Tengo minuto y medio. O segundo y medio',
  '¡Entretenlos! Háblales de tu bici', 'Me dejan ir porque les doy pena', '¡Aguanta, corazón, que queda poco!',
];

/** Al pasar el pelotón hablan el primero y el último. */
export const PELOTON = {
  primero: [
    '¡Aviso! Viene gente', '¿Has visto pasar a uno con mucha prisa?', '¡A tu izquierda! Y a tu izquierda otra vez', 'Perdona, venimos en grupo. ¿Hay mesa?',
    '¡Ese de delante no llega!', '¡Paso, que traemos hambre!', '¿Te sumas? Sale barato', 'Buenos días. Somos seis y vamos tarde', '¿Cuánto nos saca? ¿Mucho? ¡Vaya!',
    '¡Ojo, que vamos sin intermitente!', 'Tranquilo, que cabemos todos', 'Se nos escapó uno. ¿Es tuyo?',
  ],
  ultimo: [
    'Soy el último. Ya puedes salir', 'Dicen que a rueda se va cómodo. Mienten', '¡Esperad! ¡Que se me cayó el bidón!', '¿Van muy rápido o soy yo?',
    'Yo cierro. ¿Apago la luz?', 'Yo no persigo a nadie: me llevan', 'Ya está, ya pasamos. Circule', 'Si se paran, avísame', 'Aquí atrás se está muy a gusto. Mentira',
    'Diles que frenen un poquito, anda', '¿Ese de delante iba solo? Qué envidia', 'Llevo tres horas viendo el mismo culotte',
  ],
};
