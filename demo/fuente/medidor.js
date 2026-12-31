// La prueba: cuánto pesa cada cosa suelta, por grupos y toda junta, cuánto cambia la imagen, y con eso, la mejor configuración para este PC.
import { CICLISTAS, CONJUNTOS, ENTORNOS, GRUPOS, LUCIDAS, TODAS } from './mejoras.js';

/** Qué tarjeta gráfica dice el navegador que hay. */
export function tarjeta(gl) {
  const pista = gl.getExtension('WEBGL_debug_renderer_info');
  const larga = String(gl.getParameter(pista ? pista.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  const nombre = /^ANGLE \([^,]+, (.+?)(?: Direct3D.*| \(0x.*|, .*)?\)$/.exec(larga)?.[1] ?? larga;
  return { nombre, larga, porCuentas: /swiftshader|llvmpipe|basic render/i.test(larga) };
}

/** Los milisegundos de tarjeta gráfica de cada imagen, donde el navegador los da. Llegan unas imágenes más tarde. */
export class Cronometro {
  #libres = [];
  #puestos = [];

  constructor(gl) {
    this.gl = gl;
    this.pieza = gl.getExtension('EXT_disjoint_timer_query_webgl2');
  }

  empezar() {
    if (!this.pieza) return;
    this.#ahora = this.#libres.pop() ?? this.gl.createQuery();
    this.gl.beginQuery(this.pieza.TIME_ELAPSED_EXT, this.#ahora);
  }

  #ahora = null;

  acabar() {
    if (!this.#ahora) return;
    this.gl.endQuery(this.pieza.TIME_ELAPSED_EXT);
    this.#puestos.push(this.#ahora);
    this.#ahora = null;
  }

  /** El último tiempo que haya llegado, o null. */
  leer() {
    const { gl, pieza } = this;
    let ms = null;
    while (this.#puestos.length && gl.getQueryParameter(this.#puestos[0], gl.QUERY_RESULT_AVAILABLE)) {
      const q = this.#puestos.shift();
      if (!gl.getParameter(pieza.GPU_DISJOINT_EXT)) ms = gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6;
      this.#libres.push(q);
    }
    return ms;
  }
}

const mediana = (l) => [...l].sort((a, b) => a - b)[Math.floor(l.length / 2)];
const media = (l) => l.reduce((a, b) => a + b, 0) / Math.max(1, l.length);
/** Dónde se mide: no pesan igual las casas, los árboles y el río. */
export const SITIOS = [{ nombre: 'pueblo', s: 930 }, { nombre: 'bosque', s: 1900 }, { nombre: 'río', s: 2300 }];
/** Lo que se apaga si en ese PC estorba en vez de ayudar: no cambia lo que se ve, o casi nada. */
const AYUDAS = ['reserva', 'camara', 'lotes', 'niveles', 'impostores', 'horneada'];
const QUITABLES = ['reserva'];
/** Lo que se queda siempre, pese lo que pese: Jonathan quiere 30 FPS con hierba, y la gente y los animales son el paisaje, no un adorno. */
export const FIJAS = ['genera', 'vecinos'];
const NITIDEZ = 0.65; // por debajo se ve borroso: ir a los FPS pedidos con menos puntos no cuenta como llegar
const nombreDe = (id) => TODAS.find((m) => m.id === id)?.nombre ?? id;

/** Lo que vale una cosa, de 1 a 3: la nota de quien mira y, si no la ha puesto, según lo que cambia la imagen. */
export const valorDe = ({ nota, cambia = 0 }) => nota ?? (cambia >= 2.5 ? 3 : cambia >= 0.7 ? 2 : 1);

/** De qué clase es cada efecto: según lo que pesa, lo que baila la medida y lo que vale. */
export function clasificar(m) {
  if (m.cuesta <= Math.max(m.baile, 0.4)) return 'gratis';
  const pesa = m.cuesta >= 1.5;
  const vale = valorDe(m);
  if (vale === 3) return pesa ? 'compensa' : 'gratis';
  if (pesa) return vale === 1 ? 'sobra' : 'justo';
  return vale === 1 ? 'sobra' : 'gratis';
}

/** En qué orden conviene quitar: primero, lo que más pesa para lo poco que vale. Lo que no pesa no se quita. */
export const ordenDeQuitar = (medidas) => medidas.filter((m) => m.cuesta > Math.max(m.baile * 0.7, 0.25)).sort((a, b) => b.cuesta / valorDe(b) ** 2 - a.cuesta / valorDe(a) ** 2);

const cumple = (r, meta) => r.fps >= meta * 0.95 && r.escala >= NITIDEZ;

/**
 * Rueda de verdad y va quitando lo que peor compensa hasta que todos los sitios van a la meta sin verse borrosos. Solo quita si rodando no llega: los milisegundos de la prueba salen inflados.
 * @param op sitios; cola: lo que se puede quitar, por orden; sacar(): quita lo primero de la cola; rodar(sitio): { fps, escala }; primero: lo rodado con todo puesto
 */
export async function buscarMejor({ sitios, cola, meta, sacar, rodar, avisar = () => {}, primero = null }) {
  let rodando = primero;
  if (!rodando) { rodando = []; for (const q of sitios) rodando.push(await rodar(q)); }
  while (cola.length && !rodando.every((r) => cumple(r, meta))) {
    // Se afina en el sitio que peor va, y luego se comprueban todos
    const apuro = (r) => (r.fps >= meta * 0.95 ? r.escala : (r.fps / meta) * 0.5);
    const peor = rodando.reduce((m, r, i) => (apuro(r) < apuro(rodando[m]) ? i : m), 0);
    let r = rodando[peor];
    while (cola.length && !cumple(r, meta)) {
      const falta = r.fps < meta * 0.95 ? 1000 / Math.max(1, r.fps) - 1000 / meta : (1000 / meta) * 0.12;
      let quita = 0;
      do { quita += cola[0].cuesta * 0.5; sacar(); } while (cola.length && quita < falta * 0.7);
      avisar();
      r = await rodar(sitios[peor]);
    }
    rodando = [];
    for (const [i, q] of sitios.entries()) rodando.push(i === peor ? r : await rodar(q));
  }
  return rodando;
}

/**
 * La prueba entera. Con cada cosa se hacen dos parejas seguidas en el mismo sitio, con y sin ella: si el PC se calienta, le toca a las dos por igual.
 * Lo que cambia de una pareja a la otra es lo que baila la medida.
 * @param op rapida: solo por grupos; meta: 60 o 30; notas: { id: 1 a 3 }; avisar(parte, texto); sigue(): false para dejarlo a medias;
 *   rodar(s, segundos): rueda de verdad y devuelve { fps, escala }; cuantas: imágenes por tanda
 */
export async function medirTodo(escena, { rapida = false, meta = 30, notas = {}, cuantas = rapida ? 5 : 7, sitios = SITIOS, avisar = () => {}, sigue = () => true, rodar = null } = {}) {
  const gl = escena.pintor.getContext();
  const punto = new Uint8Array(4);
  const reloj = escena.materiales.u.reloj;
  class Parada extends Error {}
  const una = () => {
    const antes = performance.now();
    escena.mover(1 / 60, { velocidad: 8, pedalea: true });
    escena.pintar();
    // Leer un punto obliga a esperar a que la tarjeta acabe de verdad
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, punto);
    return performance.now() - antes;
  };
  /** config: { pone, ciclista } */
  const poner = ({ pone, ciclista }) => { if (escena.ciclista.calidad !== ciclista) escena.elegirCiclista(ciclista); escena.poner(pone); };
  const tanda = async (config, s) => {
    if (!sigue()) throw new Parada();
    poner(config);
    escena.saltar(s);
    // Recién cambiado un efecto, la tarjeta tarda unas imágenes en cogerle el paso: no se mide hasta que dos seguidas salen iguales
    let previo = una();
    for (let k = 0; k < 8; k += 1) { const t = una(); const igual = Math.abs(t - previo) < previo * 0.12; previo = t; if (igual && k) break; }
    const tiempos = [];
    // En un PC lento bastan tres: si no, se haría eterno
    for (let gastado = 0; tiempos.length < 3 || (tiempos.length < cuantas && gastado < 450); gastado += tiempos.at(-1)) tiempos.push(una());
    await new Promise((listo) => { setTimeout(listo); });
    return mediana(tiempos);
  };
  const conjunto = async (config, veces = 1) => {
    const t = [];
    let [triangulos, llamadas] = [0, 0];
    for (let v = 0; v < veces; v += 1) for (const { s } of sitios) { t.push(await tanda(config, s)); triangulos += escena.cuentas.triangulos; llamadas += escena.cuentas.llamadas; }
    return { ms: media(t), porSitio: sitios.map((q, i) => ({ nombre: q.nombre, ms: media(t.filter((_, k) => k % sitios.length === i)) })), triangulos: triangulos / t.length, llamadas: llamadas / t.length };
  };
  const pareja = async (con, sin) => {
    const [difs, bailes] = [[], []];
    for (const { s } of sitios) {
      const [a, b, c, d] = [await tanda(con, s), await tanda(sin, s), await tanda(sin, s), await tanda(con, s)];
      difs.push((a - b + d - c) / 2);
      bailes.push((Math.abs(a - d) + Math.abs(b - c)) / 2);
    }
    return { cuesta: media(difs), baile: media(bailes), porSitio: difs };
  };
  // Una foto pequeña de lo que se ve, siempre desde el mismo sitio y a la misma hora, para comparar con y sin
  const mini = Object.assign(document.createElement('canvas'), { width: 192, height: 108 });
  const lapiz = mini.getContext('2d', { willReadFrequently: true });
  const hora = reloj.value;
  const foto = (config, s) => {
    poner(config);
    escena.saltar(s);
    reloj.value = hora;
    // El ciclista, siempre con la pierna en el mismo sitio: si no, pedalear cuenta como cambio
    escena.ciclista.quien.estado.fase = 0.6;
    una(); una();
    lapiz.drawImage(escena.pintor.domElement, 0, 0, 192, 108);
    return lapiz.getImageData(0, 0, 192, 108).data;
  };
  const distintas = (a, b) => { let t = 0; for (let k = 0; k < a.length; k += 4) t += Math.abs(a[k] - b[k]) + Math.abs(a[k + 1] - b[k + 1]) + Math.abs(a[k + 2] - b[k + 2]); return (t / (a.length * 0.75) / 255) * 100; };
  const cambio = (con, sin) => media(sitios.map(({ s }) => { const a = foto(con, s); return Math.max(0, distintas(a, foto(sin, s)) - distintas(a, foto(con, s))); }));

  const todo = { pone: CONJUNTOS.todo.pone, ciclista: 'top' };
  const quitando = (ids) => ({ ...todo, pone: { ...todo.pone, ...Object.fromEntries(ids.map((id) => [id, false])) } });
  const sale = { rapida, meta, tiempo: escena.luz, grupos: [], mejoras: [], ayudas: [], ciclistas: [], quitadas: [] };
  const empieza = performance.now();
  // Cuántas parejas hay que hacer, para decir por dónde va
  const total = Object.keys(GRUPOS).length + (rapida ? 0 : LUCIDAS.length + AYUDAS.length) + 2;
  let hechas = 0;
  const paso = (texto) => { avisar(Math.min(0.99, (hechas / total) * 0.68), texto); hechas += 1; };
  try {
    escena.imagen.medir(1);
    avisar(0, 'calentando motores');
    await conjunto(todo);
    sale.todo = await conjunto(todo, 2);
    sale.pelado = await conjunto({ pone: CONJUNTOS.fps.pone, ciclista: 'cutre' }, 2);
    for (const [id, g] of Object.entries(GRUPOS)) {
      paso(`grupo ${g.nombre.toLowerCase()}`);
      sale.grupos.push({ id, nombre: g.nombre, de: g.de, ...await pareja(todo, quitando(g.de)) });
    }
    for (const calidad of ['media', 'cutre']) {
      paso(`ciclista ${CICLISTAS[calidad].nombre.toLowerCase()}`);
      sale.ciclistas.push({ calidad, ...await pareja(todo, { ...todo, ciclista: calidad }), cambia: cambio(todo, { ...todo, ciclista: calidad }) });
    }
    if (rapida) {
      // Sin medir cada cosa, el peso del grupo se reparte entre lo que lleva dentro
      for (const g of sale.grupos) for (const id of g.de) { avisar(0.67, `cuánto luce ${nombreDe(id).toLowerCase()}`); sale.mejoras.push({ id, nombre: nombreDe(id), cuesta: g.cuesta / g.de.length, baile: g.baile / g.de.length, cambia: cambio(todo, quitando([id])), nota: notas[id], repartida: true }); }
    } else {
      for (const id of LUCIDAS) {
        paso(nombreDe(id));
        const sin = quitando([id]);
        sale.mejoras.push({ id, nombre: nombreDe(id), ...await pareja(todo, sin), cambia: cambio(todo, sin), nota: notas[id] });
      }
      for (const id of AYUDAS) { paso(nombreDe(id)); sale.ayudas.push({ id, nombre: nombreDe(id), ...await pareja(todo, quitando([id])) }); }
    }

    // La mejor para este PC: se parte de todo y se va quitando lo que peor compensa hasta que da el tiempo
    const tope = (1000 / meta) * 0.92;
    const elegida = { pone: { ...todo.pone }, ciclista: 'top' };
    for (const a of sale.ayudas) if (QUITABLES.includes(a.id) && a.cuesta > a.baile) { elegida.pone[a.id] = false; sale.quitadas.push(a.nombre); }
    const [m, c] = sale.ciclistas;
    const jinetes = [{ id: 'ciclista', a: 'media', nombre: 'Ciclista: de top a media', cuesta: m.cuesta, baile: m.baile, cambia: m.cambia, nota: 2 }, { id: 'ciclista', a: 'cutre', nombre: 'Ciclista: de media a cutre', cuesta: c.cuesta - m.cuesta, baile: c.baile, cambia: c.cambia, nota: 3 }];
    const cola = ordenDeQuitar([...sale.mejoras.filter((q) => !FIJAS.includes(q.id)), ...jinetes]);
    const sacar = () => {
      const q = cola.shift();
      if (!q) return false;
      if (q.id === 'ciclista') { if (elegida.ciclista === 'cutre') return true; elegida.ciclista = q.a; } else elegida.pone[q.id] = false;
      sale.quitadas.push(q.nombre);
      return true;
    };
    if (rodar) {
      const dar = async (config, sitio, segundos) => { if (!sigue()) throw new Parada(); poner(config); return { nombre: sitio.nombre, ...await rodar(sitio.s, segundos, meta) }; };
      sale.acabados = [];
      for (const [id, { nombre, pone }] of Object.entries(ENTORNOS)) {
        avisar(0.68 + sale.acabados.length * 0.04, `rodando con todo en ${nombre.toLowerCase()}`);
        const rodando = [];
        for (const q of sitios) rodando.push(await dar({ pone, ciclista: id }, q, 3));
        sale.acabados.push({ id, nombre, rodando });
      }
      let vez = 0;
      sale.rodando = await buscarMejor({ sitios, cola, meta, sacar, avisar: () => { vez += 1; avisar(Math.min(0.98, 0.8 + vez * 0.015), `buscando la mejor para este PC, ${sale.quitadas.length} cosas fuera`); }, rodar: (q) => dar(elegida, q, 4), primero: sale.acabados[0].rodando });
      sale.llega = sale.rodando.every((r) => cumple(r, meta));
      escena.imagen.medir(1);
      sale.elegida = { ...elegida, ms: (await conjunto(elegida)).ms };
    } else {
      let ahora = await conjunto(elegida);
      while (ahora.ms > tope && cola.length) { sacar(); ahora = await conjunto(elegida); }
      sale.elegida = { ...elegida, ms: ahora.ms };
      sale.llega = ahora.ms <= tope;
    }
    sale.minutos = (performance.now() - empieza) / 60000;
    return sale;
  } catch (error) {
    if (error instanceof Parada) return null;
    throw error;
  }
}

const ms = (n) => n.toFixed(1).replace('.', ',');
const signo = (n) => `${n > 0 ? '+' : ''}${ms(n)}`;

/** El informe para copiar y pegar. */
export function informe(sale, { nombre, larga }, ancho, alto, enlace = '') {
  const enTexto = (m) => `${m.nombre}: ${Math.abs(m.cuesta) <= m.baile ? 'no se nota' : m.cuesta > 0 ? 'cuesta' : 'ahorra'} (${signo(m.cuesta)} ms, baila ${ms(m.baile)})`;
  const conValor = (m) => `${m.repartida ? `${m.nombre}: ${signo(m.cuesta)} ms, repartidos del grupo` : enTexto(m)}, cambia la imagen un ${ms(m.cambia)} %${m.nota ? `, nota ${m.nota}` : ''}`;
  const lista = (cual) => sale.mejoras.filter((m) => clasificar(m) === cual).sort((a, b) => b.cuesta - a.cuesta).map((m) => m.nombre).join(', ') || 'nada';
  const fila = (que, c) => `${que}: ${ms(c.ms)} ms por imagen (${Math.round(1000 / c.ms)} FPS), ${Math.round(c.triangulos / 1000)} mil triángulos, ${Math.round(c.llamadas)} pedidos. ${c.porSitio.map((q) => `${q.nombre} ${ms(q.ms)}`).join(', ')}`;
  const { elegida } = sale;
  const fuera = Object.keys(elegida.pone).filter((id) => !elegida.pone[id]).map(nombreDe);
  return [`Demo del Sella, con gente y animales, prueba ${sale.rapida ? 'rápida' : 'completa'}`, `Tarjeta: ${nombre} (${larga})`, `Pantalla: ${ancho} x ${alto}`, `Luz: ${{ manana: 'mañana', tarde: 'tarde dorada', lluvia: 'lluvia' }[sale.tiempo] ?? sale.tiempo}${sale.minutos ? `. Ha tardado ${Math.round(sale.minutos)} min` : ''}`, '',
    fila('Todo puesto', sale.todo), fila('Lo mínimo', sale.pelado), '',
    'POR GRUPOS', ...sale.grupos.map(enTexto), '',
    'CICLISTA, frente al top (ocupa poca pantalla: lo que cambia, mejor a ojo)', ...sale.ciclistas.map((c) => `${CICLISTAS[c.calidad].nombre}: ${signo(-c.cuesta)} ms (baila ${ms(c.baile)}), cambia la imagen un ${ms(c.cambia)} %`), '',
    'UNO A UNO', ...[...sale.mejoras].sort((a, b) => b.cuesta - a.cuesta).map(conValor), '',
    ...(sale.ayudas.length ? ['LO QUE DEBERÍA AHORRAR', ...sale.ayudas.map(enTexto), ''] : []),
    ...(sale.acabados?.length ? ['LOS TRES ACABADOS, RODANDO (entorno y ciclista iguales)', ...sale.acabados.map((a) => `${a.nombre}: ${a.rodando.map((r) => `${r.nombre} ${r.fps} FPS con puntos al ${Math.round(r.escala * 100)} %`).join(', ')}`), ''] : []),
    `Pesa, pero aporta mucho: ${lista('compensa')}`, `Pesa y aporta algo: ${lista('justo')}`, `Pesa y aporta poco: ${lista('sobra')}`, `Casi no pesa: ${lista('gratis')}`, '',
    `LA MEJOR PARA ESTE PC, buscando ${sale.meta} FPS sin quitar la hierba ni la gente: ${sale.llega ? 'llega' : 'no llega'}`, `Ciclista: ${CICLISTAS[elegida.ciclista].nombre.toLowerCase()}`, `Quitado: ${fuera.join(', ') || 'nada'}`, `Con todos los puntos: ${ms(elegida.ms)} ms por imagen`,
    ...(sale.rodando ?? []).map((r) => `Rodando por el ${r.nombre}: ${r.fps} FPS, puntos al ${Math.round(r.escala * 100)} %`), ...(enlace ? [enlace] : [])].join('\n');
}
