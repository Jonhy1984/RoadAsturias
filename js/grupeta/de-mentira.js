// Las respuestas de mentira: hace de Claude sin internet y sin gastar, para probar todo lo demás.
// Se le habla igual que al de verdad (claude.js): seguir() va dando frases y resumir() dice qué se apunta al acabar.
import { companero } from './companeros.js';
import { fichaDe, NO_APUNTA } from './cuaderno.js';
import { mirar } from './errores.js';
import { METEN_BAZA, PALABRAS, REACCIONES, SALUDOS, TEMAS } from './guion.js';

const POCAS = 4; // palabras hasta las que una respuesta es corta
const COSAS_TUYAS = /\b(I have|I've got|I live|I work|I used to|I like|I love|I hate|my (?:wife|husband|son|daughter|brother|sister|mother|father|dog|cats?|job|house|car|bike|neighbou?r)|I'm (?:from|going|retired|learning|a|an))\b/i;
const sinTildes = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const esperar = (ms, signal) => new Promise((listo, fallo) => {
  signal?.throwIfAborted();
  const reloj = setTimeout(listo, ms);
  signal?.addEventListener('abort', () => { clearTimeout(reloj); fallo(signal.reason); }, { once: true });
});

export class DeMentira {
  deVerdad = false;
  #memoria;
  #azar;
  #tarda;
  #turno = null; // { dueño, tema, van, solos }
  #contadas = []; // pendientes que ya se han contado en esta charla
  #dejan = []; // y los que se dejan para otro día
  #recordado = false;

  /** @param memoria una Memoria, para no repetir temas. tarda: milisegundos que «piensa» */
  constructor({ memoria, azar = Math.random, tarda = 700 }) {
    this.#memoria = memoria;
    this.#azar = azar;
    this.#tarda = tarda;
  }

  empezar() {
    this.#turno = null;
    this.#contadas = [];
    this.#dejan = [];
    this.#recordado = false;
  }

  /** @param estado lo mismo que Claude.seguir(). Va dando { quien, texto } */
  async* seguir({ quienes, suceso, cuaderno, contexto = {}, escucha = false, signal }) {
    await esperar(this.#tarda, signal);
    if (suceso.tipo === 'saludo') {
      for (const quien of quienes) yield { quien, texto: SALUDOS[quien] };
      yield* this.#novedades(quienes[0], cuaderno);
      yield* this.#tema(quienes, contexto, quienes[0], escucha);
    } else if (suceso.tipo === 'palabra') yield* this.#palabra(this.#dueno(quienes), suceso.texto);
    else if (suceso.tipo === 'respuesta') yield* this.#contestar(quienes, suceso.texto, cuaderno, contexto);
    else yield* this.#solos(quienes, contexto, escucha);
  }

  #uno(lista) { return lista[Math.floor(this.#azar() * lista.length)]; }
  #dueno(quienes) { return quienes.includes(this.#turno?.quien) ? this.#turno.quien : quienes[0]; }

  /** Lo que dejó pendiente otro día, y lo siguiente que tiene que hacer. */
  * #novedades(quien, cuaderno) {
    const { recados } = companero(quien);
    const pendiente = fichaDe(cuaderno, quien).find((n) => n.tipo === 'pendiente');
    const cual = pendiente ? recados.findIndex(([falta]) => falta === pendiente.texto) : -1;
    if (cual >= 0) {
      this.#contadas.push({ id: pendiente.id, de: quien, fue: recados[cual][1] });
      yield { quien, texto: `Remember what I told you last time? ${recados[cual][1]}` };
    }
    const contados = fichaDe(cuaderno, quien).map((n) => n.texto);
    const toca = recados.find(([falta, fue], i) => i !== cual && !contados.includes(fue) && !contados.includes(falta));
    if (toca) {
      this.#dejan.push({ de: quien, tipo: 'pendiente', texto: toca[0] });
      yield { quien, texto: `And tomorrow's another day. ${toca[0]} I'll tell you how it goes.` };
    }
    const tuyo = quien !== NO_APUNTA && fichaDe(cuaderno, quien).filter((n) => n.tipo === 'tuyo').at(-1);
    if (tuyo && !this.#recordado) {
      this.#recordado = true;
      yield { quien, texto: `Oh, and you told me something the other day. ${tuyo.texto.replace(/^You said: /, '')} I haven't forgotten.` };
    }
  }

  * #tema(quienes, { pueblo = null }, quien = this.#uno(quienes), escucha = false) {
    const pueden = TEMAS[quien].filter((t) => pueblo || !t.abre.includes('{pueblo}'));
    const abre = this.#memoria.sacar(`inglés, ${quien}`, pueden.map((t) => t.abre));
    this.#turno = { quien, tema: pueden.find((t) => t.abre === abre), van: 0, solos: 0 };
    yield { quien, texto: abre.replace('{pueblo}', pueblo) };
    if (quienes.length > 1) yield this.#baza(quienes, quien);
    // En las series no se pregunta: se sigue la charla
    if (escucha) yield { quien, texto: this.#turno.tema.solo[this.#turno.solos++] };
  }

  #baza(quienes, tras) {
    const quien = this.#uno(quienes.filter((q) => q !== tras));
    return { quien, texto: this.#memoria.sacar(`inglés, baza de ${quien}`, METEN_BAZA[quien]).replace('{otro}', companero(tras).nombre) };
  }

  * #contestar(quienes, texto, cuaderno, contexto) {
    const quien = this.#dueno(quienes);
    const gordo = quien !== NO_APUNTA && mirar(texto).find((f) => f.gordo);
    if (gordo) yield { quien, texto: `Quick one: we say "${gordo.mejor}" Anyway!` };
    yield { quien, texto: this.#uno(REACCIONES[quien][texto.split(/\s+/).length <= POCAS ? 'corto' : 'largo']) };
    const { tema, van } = this.#turno ?? {};
    if (tema && van < tema.sigue.length) {
      this.#turno.van += 1;
      const otro = quienes.length > 1 && this.#azar() < 0.5 ? this.#baza(quienes, quien) : null;
      if (otro) yield otro;
      yield { quien, texto: tema.sigue[van] };
    } else yield* this.#tema(quienes, contexto, this.#otro(quienes, quien));
  }

  #otro(quienes, quien) { return quienes.length > 1 ? this.#uno(quienes.filter((q) => q !== quien)) : quien; }

  /** Nadie les contesta, o no se les puede contestar: siguen ellos. */
  * #solos(quienes, contexto, escucha) {
    const { quien, tema, solos } = this.#turno ?? {};
    if (!tema || !quienes.includes(quien) || solos >= tema.solo.length) { yield* this.#tema(quienes, contexto, this.#otro(quienes, quien ?? quienes[0]), escucha); return; }
    this.#turno.solos += 1;
    yield { quien, texto: tema.solo[solos] };
    if (quienes.length > 1) yield this.#baza(quienes, quien);
    if (!escucha && this.#turno.van < tema.sigue.length) yield { quien, texto: tema.sigue[this.#turno.van++] };
  }

  * #palabra(quien, texto) {
    const dicho = sinTildes(texto);
    const hallada = PALABRAS.find(([es]) => es.split('|').some((p) => new RegExp(`\\b${sinTildes(p)}\\b`).test(dicho)));
    if (!hallada) {
      yield { quien, texto: 'I don\'t know that one yet. These are pretend answers, and I only know a few words. The real Claude will know it.' };
      return;
    }
    const [, ingles, uso, uno, dos] = hallada;
    yield { quien, texto: `That's "${ingles}". ${uso}.` };
    yield { quien, texto: `For example: ${uno} Or: ${dos}` };
    yield { quien, texto: 'Now you. Give me a sentence with it.' };
  }

  /** Lo que se apunta al acabar: { fallos, notas, hechas }. */
  async resumir({ quienes, historia, signal }) {
    await esperar(this.#tarda, signal);
    const mias = historia.filter((h) => h.quien === 'yo').map((h) => h.texto);
    const fallos = mias.flatMap(mirar).filter((f, i, todos) => todos.findIndex((o) => o.mejor === f.mejor) === i).slice(0, 5);
    const conocidos = quienes.filter((q) => q !== NO_APUNTA);
    const tuyas = quienes.includes(NO_APUNTA) ? [] : mias.filter((t) => COSAS_TUYAS.test(t) && t.split(/\s+/).length > POCAS).slice(-3);
    return {
      fallos: fallos.map(({ dijiste, mejor, porque, tipo }) => ({ dijiste, mejor, porque, tipo })),
      notas: [
        ...this.#contadas.map(({ de, fue }) => ({ de, tipo: 'vida', texto: fue })),
        ...this.#dejan,
        ...tuyas.flatMap((t) => conocidos.map((de) => ({ de, tipo: 'tuyo', texto: `You said: "${t}"` }))),
      ],
      hechas: this.#contadas.map((c) => c.id),
    };
  }
}
