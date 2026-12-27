import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';

const guardado = new Map();
globalThis.localStorage = {
  getItem: (clave) => guardado.get(clave) ?? null,
  setItem: (clave, valor) => { guardado.set(clave, String(valor)); },
  removeItem: (clave) => { guardado.delete(clave); },
};
const { COMPANEROS, sortear } = await import('../js/grupeta/companeros.js');
const c = await import('../js/grupeta/cuaderno.js');
const cuenta = await import('../js/grupeta/cuenta.js');
const { ajustes, ajustar } = await import('../js/grupeta/ajustes.js');
const { Charla } = await import('../js/grupeta/charla.js');
const { Claude, leerLinea, loQueCuesta, reglas } = await import('../js/grupeta/claude.js');
const { DeMentira } = await import('../js/grupeta/de-mentira.js');
const { EnBici } = await import('../js/grupeta/en-bici.js');
const { mirar } = await import('../js/grupeta/errores.js');
const { METEN_BAZA, REACCIONES, SALUDOS, TEMAS } = await import('../js/grupeta/guion.js');
const { repartirVoces, trocear } = await import('../js/grupeta/voz.js');
const { Memoria } = await import('../js/compania/memoria.js');

const CLAVE = `sk-ant-${'x'.repeat(40)}`; // inventada
const vacio = () => c.entender(null);
const nota = (texto, de = 'nigel', tipo = 'vida') => ({ de, tipo, texto, dia: '2026-01-01' });
let n = 0;
const datos = { dia: '2026-01-01', idNuevo: () => `n${n += 1}` };
beforeEach(() => { guardado.clear(); n = 0; });

// ---------- Quiénes son ----------

test('Los siete tienen todo lo que hace falta para hablar', () => {
  assert.equal(COMPANEROS.length, 7);
  for (const { id, vida, recados } of COMPANEROS) {
    assert.ok(vida.length >= 3 && recados.length >= 2, id);
    assert.ok(SALUDOS[id] && METEN_BAZA[id].length && REACCIONES[id].corto.length && REACCIONES[id].largo.length, id);
    for (const t of TEMAS[id]) assert.ok(`${t.abre} ${t.sigue}`.includes('?') && t.sigue.length === 2 && t.solo.length === 2, `${id}: ${t.abre}`);
  }
});

test('Al azar salen todos menos la examinadora, de uno a tres, y «el siguiente» es otro', () => {
  const memoria = new Memoria();
  const vistos = new Set();
  const cuantos = new Set();
  for (let i = 0; i < 300; i += 1) {
    const van = sortear(memoria, { menos: ['bruce'] });
    assert.equal(new Set(van).size, van.length);
    cuantos.add(van.length);
    van.forEach((id) => vistos.add(id));
  }
  assert.deepEqual([...cuantos].sort(), [1, 2, 3]);
  assert.deepEqual([...vistos].sort(), ['danny', 'grace', 'madison', 'nigel', 'siobhan']);
});

// ---------- El cuaderno ----------

test('Su vida y lo que le cuentas se apuntan; lo pendiente, cuando se cuenta, se borra', () => {
  const cuaderno = vacio();
  c.apuntar(cuaderno, ['nigel'], { notas: [nota('I have a cat now.'), nota('I must see the dentist.', 'nigel', 'pendiente'), nota('You said: "I have two cats"', 'nigel', 'tuyo'), nota('No está', 'bruce')] }, datos);
  const ficha = () => c.fichaDe(cuaderno, 'nigel').filter((x) => x.dia).map((x) => x.texto);
  assert.deepEqual(ficha(), ['I have a cat now.', 'I must see the dentist.', 'You said: "I have two cats"']);
  assert.ok(!c.fichaDe(cuaderno, 'bruce').some((x) => x.dia)); // no estaba
  c.apuntar(cuaderno, ['nigel'], { hechas: ['n2'], notas: [nota('The dentist was fine.'), nota('i have a cat now.')] }, datos);
  assert.deepEqual(ficha(), ['I have a cat now.', 'You said: "I have two cats"', 'The dentist was fine.']);
});

test('Lo que se cuenta delante de Grace no se guarda, tampoco dentro de un fallo', () => {
  const cuaderno = vacio();
  const fallos = c.apuntar(cuaderno, ['danny', 'grace'], { fallos: [{ tipo: 'natural', dijiste: 'un secreto', mejor: 'better', porque: '' }], notas: [nota('un secreto', 'danny', 'tuyo'), nota('un secreto', 'grace', 'tuyo'), nota('I had a night shift.', 'grace')] }, datos);
  assert.equal(fallos.length, 1); // se enseñan al colgar
  assert.ok(!JSON.stringify(cuaderno).includes('secreto'));
  assert.ok(c.fichaDe(cuaderno, 'grace').some((x) => x.texto === 'I had a night shift.'));
});

test('La ficha se corrige y se borra a mano, también lo de fábrica', () => {
  const cuaderno = vacio();
  c.corregirNota(cuaderno, 'nigel-0', 'I am 70.');
  c.corregirNota(cuaderno, 'nigel-1', '');
  const ficha = c.fichaDe(cuaderno, 'nigel');
  assert.equal(ficha.find((x) => x.id === 'nigel-0').texto, 'I am 70.');
  assert.ok(!ficha.some((x) => x.id === 'nigel-1'));
});

test('Cada perfil tiene su cuaderno, y va detrás si cambia de nombre', () => {
  c.cambiarCuaderno('Uno', (x) => { x.clase = 'travelling'; });
  c.cambiarCuaderno('Dos', (x) => { x.clase = 'food'; });
  c.moverCuaderno('Uno', 'Una');
  assert.deepEqual(['Uno', 'Una', 'Dos'].map((p) => c.cuadernoDe(p).clase), ['', 'travelling', 'food']);
  c.quitarCuaderno('Dos');
  assert.equal(c.cuadernoDe('Dos').clase, '');
  guardado.set('roadasturias.grupeta', '{roto');
  assert.deepEqual(c.cuadernoDe('Una'), vacio());
});

test('Dos ordenadores se juntan sin perder nada, y lo borrado no vuelve', () => {
  const con = (notas, clase = '') => ({ notas, fallos: {}, clase });
  const base = con({ a: nota('a'), b: nota('b'), d: nota('d') }, 'vieja');
  const aqui = con({ a: null, b: nota('b2'), c: nota('c'), d: nota('d') }, 'vieja');
  const drive = con({ a: nota('a'), b: nota('b'), d: null, e: nota('e') }, 'nueva');
  assert.deepEqual(c.juntarCuadernos({ base, aqui, drive }), con({ a: null, b: nota('b2'), d: null, e: nota('e'), c: nota('c') }, 'nueva'));
  // La primera vez, sin saber cómo estaba: se suma todo
  assert.deepEqual(c.juntarCuadernos({ aqui: con({ a: nota('a') }), drive: con({ b: nota('b') }, 'food') }), con({ b: nota('b'), a: nota('a') }, 'food'));
  assert.equal(c.juntarCuadernos({ aqui, drive: null }), aqui);
});

test('El cuaderno no crece sin fin', () => {
  const cuaderno = vacio();
  for (let i = 0; i < 50; i += 1) c.apuntar(cuaderno, ['nigel'], { notas: [nota(`Fact ${i}`)] }, datos);
  const suyas = c.fichaDe(cuaderno, 'nigel').filter((x) => x.dia);
  assert.equal(suyas.length, 30);
  assert.equal(suyas.at(-1).texto, 'Fact 49');
});

// ---------- La clave y los ajustes ----------

test('La clave no entra en la copia, y sin ella la compañía viene apagada', () => {
  assert.equal(ajustes().compania, false);
  assert.equal(cuenta.limpiarClave('hola'), null);
  cuenta.guardarClave(cuenta.limpiarClave(` ${CLAVE}\n`));
  cuenta.gastar(0.25);
  cuenta.guardarClave(CLAVE);
  assert.deepEqual(cuenta.cuentaClaude(), { clave: CLAVE, gastado: 0.25 });
  assert.equal(ajustes().compania, true);
  ajustar({ compania: false });
  assert.equal(ajustes().compania, false);
  // La copia de seguridad se lleva lo que empieza por «roadasturias.»
  assert.ok([...guardado].filter(([k]) => k.startsWith('roadasturias.')).every(([, v]) => !v.includes(CLAVE)));
  cuenta.quitarClave();
  assert.equal(cuenta.cuentaClaude(), null);
});

// ---------- Los fallos ----------

test('Distingue lo que está mal de lo que suena a español', () => {
  const [gordo] = mirar('I have 30 years');
  assert.deepEqual([gordo.tipo, gordo.mejor, gordo.gordo], ['fallo', 'I\'m 30 years old', true]);
  const [suave] = mirar('I want that you come');
  assert.deepEqual([suave.tipo, suave.mejor, suave.gordo], ['natural', 'I want you to come', false]);
  assert.deepEqual(mirar('I went to the beach with my dog'), []);
});

// ---------- Las voces ----------

test('A cada uno, una voz de su acento y su sexo', () => {
  const voz = (name, lang) => ({ name, lang });
  const [gb, gbf, us, es] = [voz('Google UK English Male', 'en-GB'), voz('Google UK English Female', 'en-GB'), voz('Google US English', 'en-US'), voz('Google español', 'es-ES')];
  const reparto = repartirVoces(COMPANEROS, [es, us, gb, gbf]);
  assert.equal(reparto.get('nigel'), gb);
  assert.equal(reparto.get('madison'), us);
  assert.equal(reparto.get('clarke'), gbf);
  assert.ok(![...reparto.values()].includes(es));
  assert.equal(repartirVoces(COMPANEROS, [es]).size, 0);
});

test('Las frases largas se parten sin comerse nada', () => {
  const larga = `${'word '.repeat(60)}end, and more. Short one! ${'x'.repeat(200)}`;
  const trozos = trocear(larga);
  assert.ok(trozos.every((t) => t.length <= 161));
  assert.equal(trozos.join('').replaceAll(' ', ''), larga.replaceAll(' ', ''));
  assert.deepEqual(trocear('Hi. How are you?'), ['Hi. How are you?']);
});

// ---------- Claude ----------

test('Lee quién dice cada línea', () => {
  const van = ['nigel', 'clarke'];
  assert.deepEqual(leerLinea('Mrs. Clarke: "Good afternoon."', van), { quien: 'clarke', texto: 'Good afternoon.' });
  assert.deepEqual(leerLinea('**nigel:** Ey up *grins*', van), { quien: 'nigel', texto: 'Ey up grins' });
  assert.deepEqual(leerLinea('And another thing: tea.', van, 'clarke'), { quien: 'clarke', texto: 'And another thing: tea.' });
  assert.equal(leerLinea('nigel: [laughs]', van), null);
});

test('Lo que cuesta, con los precios de Haiku', () => {
  assert.ok(Math.abs(loQueCuesta({ input_tokens: 1e6, output_tokens: 1e6, cache_read_input_tokens: 1e6, cache_creation_input_tokens: 1e6 }) - 0.735) < 1e-9);
  assert.equal(loQueCuesta(undefined), 0);
});

test('Claude sabe lo que tiene que saber de cada uno, y Grace no lleva lo tuyo', () => {
  const cuaderno = vacio();
  cuaderno.clase = 'third conditional';
  cuaderno.notas.x = nota('You have two cats.', 'nigel', 'tuyo');
  cuaderno.notas.y = nota('You are sad.', 'grace', 'tuyo');
  const texto = reglas({ quienes: ['nigel', 'grace'], nombre: 'Uno', cuaderno });
  for (const trozo of ['Geoffrey', 'two cats', 'third conditional', 'never like a teacher', 'translated into English', 'phrasal verbs']) assert.ok(texto.includes(trozo), trozo);
  assert.ok(!texto.includes('You are sad'));
  assert.ok(!texto.includes('Biscuit')); // Siobhan no está
});

/** Un Claude de mentira en la red: contesta a trozos, como el de verdad. */
function red(...respuestas) {
  const pedidos = [];
  globalThis.fetch = async (sitio, { headers, body, signal }) => {
    signal?.throwIfAborted();
    pedidos.push({ sitio, headers, cuerpo: JSON.parse(body) });
    const r = respuestas.shift();
    if (typeof r === 'number') return new Response(JSON.stringify({ error: { type: 'x', message: 'x' } }), { status: r });
    if (typeof r === 'object') return new Response(JSON.stringify({ stop_reason: 'end_turn', usage: { output_tokens: 1000 }, content: [{ type: 'text', text: JSON.stringify(r) }] }));
    const avisos = [{ type: 'message_start', message: { usage: { input_tokens: 1000, output_tokens: 1 } } }, ...r.match(/[^]{1,7}/g).map((text) => ({ type: 'content_block_delta', delta: { type: 'text_delta', text } })),
      { type: 'message_delta', delta: { stop_reason: 'end_turn' }, usage: { output_tokens: 1000 } }];
    return new Response(avisos.map((a) => `event: ${a.type}\ndata: ${JSON.stringify(a)}\n\n`).join(''));
  };
  return pedidos;
}
const todas = async (frases) => { const lista = []; for await (const f of frases) lista.push(f); return lista; };

test('Con Claude: va soltando las frases, recuerda lo dicho y cuenta lo gastado', async () => {
  const pedidos = red('nigel: Ey up!\ndanny: All right?', 'nigel: Lovely.');
  let gastado = 0;
  const claude = new Claude({ clave: CLAVE, alGastar: (d) => { gastado += d; } });
  const van = { quienes: ['nigel', 'danny'], cuaderno: vacio() };
  claude.empezar({ ...van, nombre: 'Uno' });
  assert.deepEqual(await todas(claude.seguir({ ...van, suceso: { tipo: 'saludo' }, contexto: { donde: 'On the phone.' } })), [{ quien: 'nigel', texto: 'Ey up!' }, { quien: 'danny', texto: 'All right?' }]);
  await todas(claude.seguir({ ...van, suceso: { tipo: 'respuesta', texto: 'Hello lads' }, contexto: { donde: 'On the phone.' } }));
  const { cuerpo, headers } = pedidos[1];
  assert.equal(cuerpo.model, 'claude-haiku-5-5');
  assert.equal(headers['x-api-key'], CLAVE);
  assert.deepEqual(cuerpo.messages.map((m) => m.role), ['user', 'assistant', 'user']);
  assert.equal(cuerpo.messages[1].content, 'nigel: Ey up!\ndanny: All right?');
  assert.equal(cuerpo.messages[2].content, 'Hello lads'); // el sitio no ha cambiado: no se repite
  assert.equal(cuerpo.system, pedidos[0].cuerpo.system); // si cambiara, se pagaría entero cada vez
  assert.ok(Math.abs(gastado - 0.0012) < 1e-9);
});

test('Si Claude falla, se sabe por qué y no se cobra', async () => {
  for (const [estado, motivo] of [[401, 'clave'], [402, 'saldo'], [429, 'limite'], [529, 'saturado'], [400, 'otro']]) {
    red(estado);
    const claude = new Claude({ clave: CLAVE, alGastar: () => assert.fail() });
    claude.empezar({ quienes: ['nigel'], cuaderno: vacio() });
    await assert.rejects(todas(claude.seguir({ quienes: ['nigel'], suceso: { tipo: 'saludo' } })), (e) => e.motivo === motivo && !e.message.includes(CLAVE));
  }
});

test('Con Grace, para apuntar no se manda lo que has dicho tú', async () => {
  const fallos = [{ tipo: 'natural', dijiste: 'x', mejor: 'y', porque: 'z' }];
  const pedidos = red({ fallos, notas: [], hechas: [] }, { fallos: [], notas: [{ de: 'grace', tipo: 'vida', texto: 'I had a shift.' }], hechas: [] });
  const historia = [{ quien: 'grace', texto: 'How are you?' }, { quien: 'yo', texto: 'un secreto' }];
  const r = await new Claude({ clave: CLAVE }).resumir({ quienes: ['grace'], historia, cuaderno: vacio() });
  assert.deepEqual([r.fallos, r.notas.length], [fallos, 1]);
  assert.ok(!JSON.stringify(pedidos[1].cuerpo).includes('secreto')); // la petición de la que salen las notas
});

// ---------- La charla ----------

/** Una charla con voz y oído de mentira. dices: lo que vas contestando; al acabarse, silencio. */
function montar({ dices = [], quienes = ['nigel'], porTelefono = true, cuaderno = vacio(), azar = () => 0, oido = {} } = {}) {
  const dichas = [];
  const escuchas = [];
  const charla = new Charla({
    cuaderno: () => cuaderno, respiro: { charla: 5, escucha: 5, solo: 5 },
    voz: { decir: async (frase, { signal, lento }) => { signal.throwIfAborted(); dichas.push({ ...frase, lento }); await new Promise((l) => { setTimeout(l, 1); }); signal.throwIfAborted(); } },
    oido: { escuchar: ({ idioma, signal }) => new Promise((listo, fallo) => {
      escuchas.push(idioma);
      signal.addEventListener('abort', () => fallo(signal.reason), { once: true });
      if (dices.length) setTimeout(() => listo(dices.shift()), 1);
    }), ...oido },
  });
  const cerebro = new DeMentira({ memoria: new Memoria({ azar }), azar, tarda: 1 });
  charla.empezar({ cerebro, quienes, nombre: 'Uno', porTelefono });
  vivas.push(charla);
  return { charla, cerebro, dichas, escuchas, cuaderno };
}
const vivas = [];
afterEach(() => vivas.splice(0).forEach((charla) => charla.acabar())); // si una falla, que no se quede hablando sola
const hasta = async (vale, que) => { for (let i = 0; i < 300; i += 1) { if (vale()) return; await new Promise((l) => { setTimeout(l, 10); }); } assert.fail(`No llega: ${que}`); };

test('Una llamada entera: saludan, preguntan, corrigen lo gordo al momento y al colgar se apunta', async () => {
  const { charla, cerebro, dichas, cuaderno } = montar({ dices: ['I have 30 years and I live in a small house', 'I want that you come to my house on Friday'] });
  await hasta(() => charla.historia.filter((h) => h.quien === 'yo').length === 2 && charla.estado === 'escuchando', 'dos respuestas');
  charla.acabar();
  assert.equal(dichas[0].texto, SALUDOS.nigel);
  assert.ok(dichas.some((d) => d.texto.startsWith('Quick one: we say "I\'m 30 years old')));
  assert.ok(!dichas.some((d) => d.texto.includes('I want you to come'))); // lo que no es gordo, al colgar
  const resumen = await cerebro.resumir({ quienes: ['nigel'], historia: charla.historia });
  const fallos = c.apuntar(cuaderno, ['nigel'], resumen, datos);
  assert.deepEqual(fallos.map((f) => f.tipo), ['fallo', 'natural']);
  // Otro día cuenta cómo le fue lo que dejó pendiente
  const pendiente = c.fichaDe(cuaderno, 'nigel').find((x) => x.tipo === 'pendiente');
  const [, fue] = COMPANEROS[0].recados.find(([falta]) => falta === pendiente.texto);
  const otroDia = montar({ cuaderno });
  await hasta(() => otroDia.charla.estado === 'escuchando', 'el otro día');
  otroDia.charla.acabar();
  assert.ok(otroDia.dichas.some((d) => d.texto.includes(fue)));
  assert.ok(otroDia.dichas.some((d) => d.texto.includes('you told me something'))); // y se acuerda de lo tuyo
});

test('«¿Cómo se dice?» escucha en español, y «No te pillé» repite despacio', async () => {
  const { charla, dichas, escuchas } = montar();
  await hasta(() => charla.estado === 'escuchando', 'que escuche');
  const ultima = dichas.at(-1).texto;
  charla.noTePille();
  await hasta(() => dichas.at(-1).lento && charla.estado === 'escuchando', 'que repita');
  assert.equal(dichas.at(-1).texto, ultima);
  charla.comoSeDice();
  await hasta(() => escuchas.at(-1) === 'es-ES', 'que escuche en español');
  charla.escribir('gotera'); // mientras tanto se puede escribir
  await hasta(() => escuchas.at(-1) === 'en-GB', 'que siga en inglés');
  charla.acabar();
  await new Promise((l) => { setTimeout(l, 30); });
  assert.equal(charla.estado, 'nada');
});

test('En las series solo hablan ellos, y con un cruce delante, nadie', async () => {
  const { charla, dichas, escuchas } = montar({ quienes: ['danny', 'bruce'], porTelefono: false });
  await hasta(() => charla.estado === 'escuchando', 'que escuche');
  charla.soloEscucha = true;
  await hasta(() => charla.estado !== 'escuchando', 'que cierre el micro');
  const [micros, antes] = [escuchas.length, dichas.length];
  await hasta(() => dichas.length > antes + 1, 'que sigan ellos');
  assert.equal(escuchas.length, micros);
  charla.frenada = true;
  await hasta(() => charla.estado === 'esperando', 'que esperen');
  const calladas = dichas.length;
  await new Promise((l) => { setTimeout(l, 60); });
  assert.equal(dichas.length, calladas);
  charla.callar(true);
  charla.frenada = false;
  await hasta(() => charla.estado === 'callados', 'que callen');
  charla.acabar();
});

test('Sin micrófono se avisa y se sigue', async () => {
  const pega = Object.assign(new Error('No encuentro ningún micrófono'), { name: 'FalloOido', motivo: 'micro' });
  const { charla } = montar({ oido: { escuchar: () => Promise.reject(pega) } });
  await hasta(() => charla.aviso, 'el aviso');
  assert.match(charla.aviso, /No encuentro ningún micrófono\. Mientras tanto, escríbeles/);
  charla.escribir('I am agree');
  await hasta(() => charla.historia.some((h) => h.texto.startsWith('Quick one')), 'que conteste a lo escrito');
  charla.acabar();
});

// ---------- En la bici ----------

test('Se ponen a tu lado, se apartan si viene alguien y paran contigo', () => {
  const camino = { largo: 1e6, punto: (m) => ({ x: 0, z: m, altura: 0, rumbo: 0, pendiente: 0, curvatura: 0 }), junto: (m, lado) => [lado, 0, m] };
  const bici = new EnBici();
  const tres = ['madison', 'danny', 'siobhan'].map((id) => COMPANEROS.find((x) => x.id === id));
  let rodado = 1000;
  const rodar = (segundos, velocidad = 8, otros = []) => {
    let lista;
    for (let t = 0; t < segundos; t += 0.05) {
      rodado += velocidad * 0.05;
      lista = bici.colocar(0.05, { rodado, velocidad, enMarcha: velocidad > 0, camino, otros, habla: 'madison' });
      // Ni te atraviesan a ti ni entre ellos: una bici ocupa medio metro de ancho y dos de largo
      const todos = [{ delante: 0, lado: 0 }, ...lista];
      todos.forEach((a, i) => todos.slice(i + 1).forEach((b) => assert.ok(Math.abs(a.delante - b.delante) > 1.5 || Math.abs(a.lado - b.lado) > 0.45, `se pisan: ${JSON.stringify([a.id, a.delante, a.lado, b.id, b.delante, b.lado])}`)));
    }
    return lista;
  };
  bici.poner(tres);
  let lista = rodar(30);
  assert.deepEqual(lista.map((u) => Math.round(u.delante)), [1, 4, 5]);
  assert.ok(lista[0].gesto > 0.9 && lista[1].gesto < 0.01);
  lista = rodar(20, 8, [{ papel: 'pro', delante: -10 }]);
  assert.ok(lista.every((u) => u.delante < -2));
  lista = rodar(20, 8);
  assert.ok(lista.every((u) => u.delante > 1));
  lista = rodar(3, 0);
  assert.ok(lista.every((u) => u.velocidad === 0));
  bici.poner([]);
  assert.equal(rodar(60).length, 0);
});
