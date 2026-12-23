// Lo que dicen el muñeco y los vecinos. Para añadir, una línea más: salen al azar y sin repetir hasta que se acaban.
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
  [['v', '¿Y eso nun lleva motor?'], ['y', 'No, señor, va a pierna.'], ['v', 'Pues hailes con motor.'], ['y', 'Ya, ya lo sé.'], ['v', 'La mi nuera tien una y pasa cantando.']],
  [['v', '¿Comiste algo, fíu?'], ['y', 'Un gel hace una hora.'], ['v', '¿Un gel? ¿De ducha?'], ['y', 'Ye de comer.'], ['v', 'Anda, entra, que hay fabada.']],
  [['v', '¿Tas parao o tas roto?'], ['y', 'Toi descansando.'], ['v', 'Llevas ahí media mañana.'], ['y', 'Ye entrenamiento por intervalos.'], ['v', '¡Pues el intervalu ye bien llargu!']],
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
