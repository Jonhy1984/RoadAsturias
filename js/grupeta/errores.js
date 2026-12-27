// Unos cuantos fallos típicos de quien habla español, para que las respuestas de mentira también corrijan algo.
// Con Claude de verdad esto no se usa: los fallos los mira él.
// Los hay de dos clases: los que están mal y los que están bien pero suenan a español traducido, que son los de NATURAL.
// [lo que se busca, cómo se arregla, por qué, si es gordo y se dice al momento]
const EDAD = 'La edad va con «be», no con «have».';
const LISTA = [
  [/\bI have (\d+|[a-z]+(?:[- ][a-z]+)?) years( old)?\b/i, 'I\'m $1 years old', EDAD, true],
  [/\b(he|she) has (\d+|[a-z]+(?:[- ][a-z]+)?) years( old)?\b/i, '$1\'s $2 years old', EDAD, true],
  [/\bI am agree\b|\bI'm agree\b/i, 'I agree', '«Agree» ya es el verbo: no lleva «am».', true],
  [/\bpeople is\b/i, 'people are', '«People» es plural.', true],
  [/\b(he|she|it) don't\b/i, '$1 doesn\'t', 'Con he, she o it, «doesn\'t».', true],
  [/\bI didn't (went|saw|did|had|was|bought|ate|came|made|took)\b/i, (_, v) => `I didn't ${{ went: 'go', saw: 'see', did: 'do', had: 'have', was: 'be', bought: 'buy', ate: 'eat', came: 'come', made: 'make', took: 'take' }[v.toLowerCase()]}`, 'Después de «didn\'t», el verbo sin pasado.', true],
  [/\bdepends? of\b/i, 'depends on', 'Siempre «depend on».', false],
  [/\bmarried with\b/i, 'married to', '«Married to» alguien.', false],
  [/\bexplain me\b/i, 'explain to me', '«Explain» pide «to»: explain something to somebody.', false],
  [/\bmore (easy|cheap|big|fast|old|happy|nice|hard)\b/i, (_, a) => ({ easy: 'easier', happy: 'happier', big: 'bigger', nice: 'nicer' })[a.toLowerCase()] ?? `${a}er`, 'Los adjetivos cortos llevan «-er», no «more».', false],
  [/\bin (monday|tuesday|wednesday|thursday|friday|saturday|sunday)s?\b/i, (t) => t.replace(/^in/i, 'on'), 'Los días van con «on».', false],
  [/\b(enjoy|avoid|finish) to (\w+)/i, (_, v, a) => `${v} ${a.replace(/e$/, '')}ing`, 'Detrás de enjoy, avoid o finish, «-ing».', false],
  [/\b(informations|advices|furnitures|homeworks)\b/i, (t) => t.replace(/s$/i, ''), 'No se cuenta: no lleva plural.', false],
  [/\bI (?:have|'ve) (?:\w+ )?(been|gone|seen|done|bought|eaten) (.{0,30})\byesterday\b/i, (_, v, x) => `I ${{ been: 'was', gone: 'went', seen: 'saw', done: 'did', bought: 'bought', eaten: 'ate' }[v.toLowerCase()]} ${x}yesterday`, 'Con «yesterday», pasado simple.', false],
];

const NATURAL = [
  [/\bmake a party\b/i, 'throw a party', 'Las fiestas se «tiran»: throw a party.'],
  [/\b(?:very|really|so) tired\b/i, 'knackered', 'Entre amigos, «knackered» o «worn out».'],
  [/\b(?:I passed it|I've passed it|I pass it) (?:very|really) (?:good|well)\b|\bwe passed it (?:very|really) (?:good|well)\b/i, 'I had a great time', '«Pasárselo bien» es «have a great time».'],
  [/\bstay with (my|some|a) friends?\b/i, 'meet up with $1 friends', '«Quedar con» es «meet up with». «Stay with» es dormir en su casa.'],
  [/\bit gives me the same\b|\bit's the same for me\b/i, 'I don\'t mind', '«Me da igual» es «I don\'t mind».'],
  [/\bI want that you (\w+)\b/i, 'I want you to $1', '«Quiero que tú…» es «I want you to…».'],
  [/\bpostpone it\b/i, 'put it off', 'Hablando, «put it off». «Postpone» es más de oficina.'],
  [/\btolerate\b/i, 'put up with', 'Hablando se dice «put up with».'],
  [/\b(?:I )?return(?:ed)? (?:to )?home\b/i, 'I got back home', 'Hablando, «get back home».'],
  [/\bencountered\b/i, 'came across', 'Encontrarte algo por casualidad: «come across».'],
  [/\bhow do you say\b/i, 'what\'s the word for', 'Un nativo pregunta «what\'s the word for…?».'],
  [/\bin my opinion, I think\b/i, 'if you ask me,', 'Con uno basta. Suena suelto: «if you ask me».'],
  [/\bit rained very much\b|\bit was raining very much\b/i, 'it was pouring down', 'Llover a cántaros: «pour down».'],
];

/** Los fallos que hay en esa frase: [{ tipo, dijiste, mejor, porque, gordo }]. */
export function mirar(frase) {
  const buscar = (lista, tipo) => lista.flatMap(([busca, arreglo, porque, gordo = false]) => (
    busca.test(frase) ? [{ tipo, dijiste: frase, mejor: frase.replace(busca, arreglo), porque, gordo }] : []));
  return [...buscar(LISTA, 'fallo'), ...buscar(NATURAL, 'natural')];
}
