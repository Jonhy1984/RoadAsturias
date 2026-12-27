// Hablar con Claude de verdad, directo desde el navegador y con la clave de este aparato. Aquí no hay pantalla.
// Un solo Claude hace de todos: contesta con una línea por frase, «nigel: …», y se van diciendo según llegan.
// Cómo se le habla: platform.claude.com/docs/en/api/messages
import { COMPANEROS, companero } from './companeros.js';
import { fichaDe, NO_APUNTA } from './cuaderno.js';

const SITIO = 'https://api.anthropic.com/v1/messages';
const MODELO = 'claude-haiku-5-5';
// Dólares por millón de fichas: lo que entra, lo que se guarda para no repetirlo, lo que se relee y lo que sale (27-12-2026)
const PRECIO = { input_tokens: 0.1, cache_creation_input_tokens: 0.125, cache_read_input_tokens: 0.01, output_tokens: 0.5 };
const ESPERA = 30000;
const LARGO = 500; // fichas de cada respuesta: hablando, sobra

export class FalloClaude extends Error {
  /** motivo: 'clave' | 'saldo' | 'limite' | 'red' | 'saturado' | 'otro' */
  constructor(motivo, mensaje) {
    super(mensaje);
    this.name = 'FalloClaude';
    this.motivo = motivo;
  }
}

export const loQueCuesta = (uso) => Object.entries(PRECIO).reduce((total, [que, precio]) => total + ((uso?.[que] ?? 0) * precio) / 1e6, 0);

function falloDe(estado, tipo, mensaje = '') {
  if (estado === 401 || estado === 403) return new FalloClaude('clave', 'Claude no acepta la clave');
  if (estado === 402 || tipo === 'billing_error' || /credit balance/i.test(mensaje)) return new FalloClaude('saldo', 'Se ha acabado el saldo de Claude');
  if (estado === 429) return new FalloClaude('limite', 'Claude dice que le estoy preguntando demasiado, o que se ha llegado al tope de gasto');
  if (estado >= 500 || tipo === 'overloaded_error') return new FalloClaude('saturado', 'Claude está saturado ahora mismo');
  return new FalloClaude('otro', `Claude ha contestado con un error (${estado || tipo})`);
}

async function pedir(clave, cuerpo, signal) {
  let respuesta;
  // Solo hasta que empieza a contestar: después se lee al ritmo al que hablan, y eso puede ser largo
  const tope = new AbortController();
  const reloj = setTimeout(() => tope.abort(new DOMException('tarda', 'TimeoutError')), ESPERA);
  try {
    respuesta = await fetch(SITIO, {
      method: 'POST',
      headers: { 'x-api-key': clave, 'anthropic-version': '2026-10-21', 'content-type': 'application/json', 'anthropic-dangerous-direct-browser-access': 'true' },
      body: JSON.stringify({ model: MODELO, ...cuerpo }),
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      cache: 'no-store',
      signal: AbortSignal.any([signal, tope.signal].filter(Boolean)),
    });
  } catch (error) {
    if (signal?.aborted) throw signal.reason;
    throw new FalloClaude('red', error.name === 'TimeoutError' ? 'Claude tarda demasiado en contestar' : 'No consigo hablar con Claude. Mira el internet');
  } finally { clearTimeout(reloj); }
  if (respuesta.ok) return respuesta;
  const { type, message } = await respuesta.json().then((r) => r.error ?? {}, () => ({}));
  throw falloDe(respuesta.status, type, message);
}

const aTiempo = (promesa) => {
  let reloj;
  return Promise.race([promesa, new Promise((_, fallo) => { reloj = setTimeout(() => fallo(new FalloClaude('red', 'Claude se ha quedado a medias')), ESPERA); })]).finally(() => clearTimeout(reloj));
};

/** Los avisos que va mandando mientras escribe, uno a uno. */
async function* avisos(respuesta) {
  const lector = respuesta.body.pipeThrough(new TextDecoderStream()).getReader();
  let resto = '';
  try {
    for (;;) {
      const { done, value } = await aTiempo(lector.read());
      if (done) return;
      resto += value;
      const trozos = resto.split(/\r?\n/);
      resto = trozos.pop();
      for (const linea of trozos) if (linea.startsWith('data:')) yield JSON.parse(linea.slice(5));
    }
  } finally { lector.cancel().catch(() => {}); }
}

/** «nigel: Hello» → { quien, texto }. Lo que no lleve nombre es de quien estuviera hablando. */
export function leerLinea(linea, quienes, ultimo = quienes[0]) {
  const limpia = linea.replace(/[*_#`]/g, '').replace(/\[[^\]]*\]/g, '').trim();
  const [, nombre, dicho] = /^([A-Za-z. ]{2,14}):\s*(.*)$/.exec(limpia) ?? [];
  const quien = nombre && COMPANEROS.find((c) => [c.id, c.nombre.toLowerCase()].includes(nombre.trim().toLowerCase()))?.id;
  const texto = (quien ? dicho : limpia).replace(/^["“]|["”]$/g, '').trim();
  if (!texto) return null;
  return { quien: quienes.includes(quien) ? quien : ultimo, texto };
}

// ---------- Lo que se le cuenta ----------

/** Las reglas y quién está. No cambia en toda la charla: así solo se paga entero una vez. */
export function reglas({ quienes, nombre, cuaderno }) {
  const amigo = nombre ?? 'your mate';
  const gente = quienes.map((id) => {
    const c = companero(id);
    const ficha = fichaDe(cuaderno, id);
    const de = (tipo) => ficha.filter((n) => n.tipo === tipo).map((n) => `- ${n.dia && tipo === 'pendiente' ? `(said on ${n.dia}) ` : ''}${n.texto}`).join('\n') || '- (nothing yet)';
    return `## ${id} (${c.nombre})
${c.caracter}
Good at: ${c.especialidad}.
Facts already told in ${c.nombre}'s own words. They are fixed, never contradict them:
${de('vida')}
Left hanging last time. Say how it went, once, when it fits or if you are asked:
${de('pendiente')}${id === NO_APUNTA ? '' : `
What ${amigo} has told ${c.nombre} before. Ask about it now and then:
${de('tuyo')}`}`;
  }).join('\n\n');
  return `You write what ${quienes.length > 1 ? 'a few friends say' : 'a friend says'} out loud to ${amigo}, who is from Spain and learning English (level B2, preparing the B2.2 exam). You are all members of TriGijón, a triathlon club in Gijón, Asturias, and you all know about the English. A voice reads your lines aloud, usually while ${amigo} pedals on an indoor trainer.

# How you talk
- Like real people in the street or down the pub, never like a teacher or a textbook. Contractions, fillers, half sentences, teasing, everyday phrasal verbs and idioms, the way each person really speaks where they come from.
- Short turns: one to three sentences each, easy to follow by ear. No emojis, no lists, no stage directions, no Markdown.
- You bring up the subjects, ${amigo} never has to. Anything at all: neighbours, food, money, telly, animals, family, errands, silly what-ifs, news from your own lives. Sport is only a small part. Never repeat a subject.
- Ask a lot of questions, daft and rhetorical ones too, but only one for ${amigo} to answer at a time, at the very end. If the answer is short, pull the thread. When a subject runs dry, move on.
- You have lives of your own that move forward from day to day. New details are welcome as long as they fit the facts.${quienes.length > 1 ? '\n- Talk to each other as well: interrupt, disagree, wind each other up. Two to four lines per turn.' : ''}

# Helping ${amigo} sound native
- The goal is to stop sounding like Spanish translated into English. When something ${amigo} says is a serious mistake, or nobody would say it like that, say the natural version in passing, as a mate would ("we'd say 'I'm knackered'"), and carry on. One thing per turn at most. Leave the small stuff: it is gone over afterwards.${quienes.includes(NO_APUNTA) ? '\n- Grace never corrects anybody. She listens.' : ''}
- Drop in real phrasal verbs and expressions, and now and then explain one the way a friend would, with a quick example from your own life. Never as a lesson.
- If you are asked for a word, give it, say how people really use it, throw in a couple of examples and ask for a sentence with it.
- What ${amigo} says reaches you through speech recognition: ignore spelling, punctuation and odd words that sound like the right one. You cannot judge pronunciation, so don't mention it.
- No jargon about cycling or training English: everyday English is what is needed.${cuaderno.clase ? `\n- This is what they are doing in English class: ${cuaderno.clase}. Work it in naturally, without announcing it.` : ''}

# Who is here
${gente}

# Format
One line per turn of speech, starting with the id in lower case and a colon, like "${quienes[0]}: Morning!". Only these ids: ${quienes.join(', ')}. Nothing else.
Text in [square brackets] is the app telling you what is going on. Never read it out or mention it.`;
}

const SUCESOS = {
  saludo: () => '[You have just met up. Say hello and start a conversation.]',
  respuesta: (t) => t,
  silencio: () => '[No answer. Maybe out of breath. Carry on without making a point of it.]',
  escucha: () => '[A hard interval is on: your mate can only listen. Keep the talk going among yourselves or tell a story. Ask nothing that needs an answer.]',
  palabra: (t) => `[Your mate asks in Spanish how to say this in English: "${t}"]`,
};

/** Lo que ha pasado desde la última vez, y por dónde se va si ha cambiado. */
export const contarSuceso = ({ tipo, texto }, donde) => `${donde ? `[${donde}]\n` : ''}${SUCESOS[tipo](texto)}`;

const RESUMEN = {
  type: 'object',
  additionalProperties: false,
  required: ['fallos', 'notas', 'hechas'],
  properties: {
    fallos: { type: 'array', items: { type: 'object', additionalProperties: false, required: ['tipo', 'dijiste', 'mejor', 'porque'], properties: {
      tipo: { type: 'string', enum: ['fallo', 'natural'] }, dijiste: { type: 'string' }, mejor: { type: 'string' }, porque: { type: 'string' } } } },
    notas: { type: 'array', items: { type: 'object', additionalProperties: false, required: ['de', 'tipo', 'texto'], properties: {
      de: { type: 'string' }, tipo: { type: 'string', enum: ['vida', 'pendiente', 'tuyo'] }, texto: { type: 'string' } } } },
    hechas: { type: 'array', items: { type: 'string' } },
  },
};

const PEDIR_FALLOS = `fallos: 3 to 5 things LEARNER said, the ones worth learning, or fewer if there are not that many. Prefer "natural": correct or nearly correct English that sounds translated from Spanish. "fallo" is a real grammar or vocabulary mistake. dijiste: LEARNER's words. mejor: the whole sentence as a native would say it out loud. porque: one short, friendly line in Spanish, like a mate explaining it, no grammar jargon. Ignore spelling, punctuation, pronunciation and anything that looks like bad speech recognition.`;
const PEDIR_NOTAS = `notas: short sentences in English. "vida": new lasting facts a character told about their own life, in the first person. "pendiente": something a character said they have to do or are waiting for, in the first person. "tuyo": things LEARNER told them about their own life worth asking about another day, starting with "You". de: the id of the character it belongs to; for "tuyo", one note for each character who was there. Leave out small talk and anything already in the list. hechas: the ids of pending items whose outcome was told in this conversation; add that outcome as "vida".`;

export class Claude {
  deVerdad = true;
  #clave;
  #alGastar;
  #mensajes = [];
  #reglas = '';
  #donde = '';

  /** @param alGastar (dólares) cada vez que contesta */
  constructor({ clave, alGastar = () => {} }) {
    this.#clave = clave;
    this.#alGastar = alGastar;
  }

  empezar({ quienes, nombre, cuaderno }) {
    this.#mensajes = [];
    this.#donde = '';
    this.#reglas = reglas({ quienes, nombre, cuaderno });
  }

  #cobrar(uso) { if (uso) this.#alGastar(loQueCuesta(uso)); }

  /**
   * Lo siguiente que dicen. Va dando { quien, texto } según llega.
   * @param quienes los que están. suceso: { tipo, texto? }, de SUCESOS. contexto: { donde } por dónde se va, en inglés
   */
  async* seguir({ quienes, suceso, contexto = {}, signal }) {
    const donde = contexto.donde && contexto.donde !== this.#donde ? contexto.donde : '';
    const pregunta = { role: 'user', content: contarSuceso(suceso, donde) };
    const respuesta = await pedir(this.#clave, {
      max_tokens: LARGO, stream: true, thinking: { type: 'disabled' }, output_config: { effort: 'low' }, cache_control: { type: 'ephemeral' },
      system: this.#reglas, messages: [...this.#mensajes, pregunta],
    }, signal);
    const uso = {};
    const dichas = [];
    let [texto, ultimo, motivo] = ['', quienes[0], null];
    try {
      for await (const aviso of avisos(respuesta)) {
        if (aviso.type === 'error') throw falloDe(0, aviso.error?.type, aviso.error?.message);
        Object.assign(uso, aviso.message?.usage, aviso.usage);
        motivo = aviso.delta?.stop_reason ?? motivo;
        if (aviso.delta?.type !== 'text_delta') continue;
        texto += aviso.delta.text;
        const lineas = texto.split('\n');
        texto = lineas.pop();
        for (const linea of lineas) {
          const frase = leerLinea(linea, quienes, ultimo);
          if (!frase) continue;
          ultimo = frase.quien;
          dichas.push(frase);
          yield frase;
        }
      }
      // Si se ha quedado sin sitio, la última está a medias
      const ultima = motivo === 'end_turn' ? leerLinea(texto, quienes, ultimo) : null;
      if (ultima) { dichas.push(ultima); yield ultima; }
      if (!dichas.length) throw new FalloClaude('otro', motivo === 'refusal' ? 'De eso Claude no quiere hablar. Cambia de tema' : 'Claude no ha dicho nada');
    } catch (error) {
      if (signal?.aborted) throw signal.reason;
      throw error instanceof FalloClaude ? error : new FalloClaude('red', 'Se ha cortado mientras hablaba Claude');
    } finally {
      this.#cobrar(uso);
      // Solo lo que se ha llegado a decir. Si no se ha dicho nada, como si no se le hubiera preguntado
      if (dichas.length) {
        this.#mensajes.push(pregunta, { role: 'assistant', content: dichas.map((f) => `${f.quien}: ${f.texto}`).join('\n') });
        this.#donde = contexto.donde ?? this.#donde;
      }
    }
  }

  /** Lo que se apunta al acabar: { fallos, notas, hechas }. */
  async resumir({ quienes, historia, cuaderno, signal }) {
    const callado = quienes.includes(NO_APUNTA);
    const escrita = (lista) => lista.map((h) => `${h.quien === 'yo' ? 'LEARNER' : h.quien}: ${h.texto}`).join('\n');
    if (!callado) return this.#resumir(`${PEDIR_FALLOS}\n${PEDIR_NOTAS}`, escrita(historia), quienes, cuaderno, signal);
    // Con Grace, para apuntar no se manda nada de lo que has dicho tú: así no puede quedarse
    const suyo = historia.some((h) => h.quien === 'yo') ? await this.#resumir(`${PEDIR_FALLOS}\nnotas and hechas: leave them empty.`, escrita(historia), quienes, cuaderno, signal) : { fallos: [] };
    const deEllos = await this.#resumir(`fallos: leave it empty.\n${PEDIR_NOTAS} Never write "tuyo", and never mention LEARNER, or LEARNER's life or problems.`, escrita(historia.filter((h) => h.quien !== 'yo')), quienes, cuaderno, signal);
    return { ...deEllos, fallos: suyo.fallos };
  }

  async #resumir(encargo, charla, quienes, cuaderno, signal) {
    const sabido = quienes.flatMap((q) => fichaDe(cuaderno, q).map((n) => `${n.id} (${q}, ${n.tipo}): ${n.texto}`)).join('\n');
    const respuesta = await pedir(this.#clave, {
      max_tokens: 6000,
      output_config: { effort: 'medium', format: { type: 'json_schema', schema: RESUMEN } },
      system: `You take notes after a spoken conversation between somebody from Spain learning English (LEARNER) and some friends (${quienes.join(', ')}).\n${encargo}`,
      messages: [{ role: 'user', content: `<already_noted>\n${sabido}\n</already_noted>\n<conversation>\n${charla}\n</conversation>` }],
    }, signal);
    const dato = await respuesta.json();
    this.#cobrar(dato.usage);
    const texto = dato.stop_reason === 'end_turn' && dato.content.find((b) => b.type === 'text')?.text;
    try { return JSON.parse(texto); } catch { throw new FalloClaude('otro', 'No entiendo las notas que ha tomado Claude'); }
  }
}

/** Si la clave vale. Pregunta lo mínimo: no llega a costar ni una milésima de céntimo. */
export async function probarClave(clave, alGastar = () => {}) {
  const dato = await (await pedir(clave, { max_tokens: 5, thinking: { type: 'disabled' }, messages: [{ role: 'user', content: 'Say hi.' }] })).json();
  alGastar(loQueCuesta(dato.usage));
}
