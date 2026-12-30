// Lo que se mide: cuánto trabaja la tarjeta gráfica rodando y cuánto cuesta o ahorra cada mejora, una a una.
import { CALIDADES, CONJUNTOS, ESTILOS, FPS, GRAFICAS } from './mejoras.js';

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
const media = (l) => l.reduce((a, b) => a + b, 0) / l.length;
export const SITIOS = [620, 1400, 2300];

/**
 * Mide los tres conjuntos con el ciclista de madera, los ciclistas con cada calidad y, después, cada mejora: con ella, sin ella, sin ella y con ella, seguido y en el mismo sitio.
 * Así, si el PC se calienta o cambia de marcha, le toca a las dos por igual. Lo que cambia de una pareja a la otra es lo que baila la medida.
 * @param cuantas imágenes por tanda; avisar(parte de 0 a 1, texto); sigue(): false para dejarlo a medias
 */
export async function medirTodo(escena, { sitios = SITIOS, cuantas = 7, avisar = () => {}, sigue = () => true, solo = null, conCiclistas = !solo } = {}) {
  const gl = escena.pintor.getContext();
  const punto = new Uint8Array(4);
  const una = () => {
    const antes = performance.now();
    escena.mover(1 / 60, { velocidad: 8, pedalea: true });
    escena.pintar();
    // Leer un punto obliga a esperar a que la tarjeta acabe de verdad
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, punto);
    return performance.now() - antes;
  };
  const tanda = async (pone, s) => {
    escena.poner(pone);
    escena.saltar(s);
    una(); una(); una();
    const tiempos = [];
    // En un PC lento bastan tres: si no, se haría eterno
    for (let gastado = 0; tiempos.length < 3 || (tiempos.length < cuantas && gastado < 500); gastado += tiempos.at(-1)) tiempos.push(una());
    await new Promise((listo) => { setTimeout(listo); });
    return mediana(tiempos);
  };
  const { todo } = CONJUNTOS;
  const vivas = [...FPS, ...GRAFICAS].filter((m) => m.como === 'vivo' && (!solo || solo.includes(m.id)));
  escena.imagen.medir(1);
  const conjuntos = Object.entries(CONJUNTOS).map(([id, c]) => ({ id, nombre: c.nombre, pone: c.pone, tiempos: [], triangulos: 0, llamadas: 0 }));
  for (const vuelta of [0, 1, 2]) {
    for (const c of conjuntos) {
      if (!sigue()) return null;
      avisar(0, c.nombre);
      for (const s of sitios) {
        const t = await tanda(c.pone, s);
        if (!vuelta) continue; // la primera calienta y no cuenta
        c.tiempos.push(t);
        c.triangulos += escena.cuentas.triangulos / sitios.length / 2;
        c.llamadas += escena.cuentas.llamadas / sitios.length / 2;
      }
    }
  }
  // Cada ciclista con cada calidad. El «realista» lleva también su paisaje
  const ciclistas = [];
  if (conCiclistas) {
    for (const estilo of Object.keys(ESTILOS)) {
      for (const [calidad, { nombre, pone }] of Object.entries(CALIDADES)) {
        avisar(0, `ciclista ${ESTILOS[estilo].toLowerCase()}, calidad ${nombre.toLowerCase()}`);
        await escena.elegir(estilo, calidad);
        const tiempos = [];
        for (const s of [...sitios, ...sitios]) { if (!sigue()) return null; tiempos.push(await tanda(pone, s)); }
        ciclistas.push({ nombre: `${ESTILOS[estilo]}, calidad ${nombre.toLowerCase()}`, ms: media(tiempos) });
      }
    }
    await escena.elegir('madera', 'alta');
  }
  const mejoras = [];
  for (const [i, m] of vivas.entries()) {
    const [difs, bailes] = [[], []];
    avisar(i / vivas.length, m.nombre);
    for (const s of sitios) {
      if (!sigue()) return null;
      const sin = { ...todo.pone, [m.id]: false };
      const [a, b, c, d] = [await tanda(todo.pone, s), await tanda(sin, s), await tanda(sin, s), await tanda(todo.pone, s)];
      difs.push((a - b + d - c) / 2);
      bailes.push((Math.abs(a - d) + Math.abs(b - c)) / 2);
    }
    mejoras.push({ id: m.id, nombre: m.nombre, cuesta: media(difs), baile: media(bailes) });
  }
  return { conjuntos: conjuntos.map((c) => ({ ...c, ms: media(c.tiempos) })), ciclistas, mejoras };
}

const ms = (n) => n.toFixed(1).replace('.', ',');

/** El informe para copiar y pegar. */
export function informe({ conjuntos, ciclistas = [], mejoras }, { nombre, larga }, ancho, alto) {
  const enTexto = (m) => `${m.nombre}: ${Math.abs(m.cuesta) <= m.baile ? 'no se nota' : m.cuesta > 0 ? 'cuesta' : 'ahorra'} (${m.cuesta > 0 ? '+' : ''}${ms(m.cuesta)} ms, baila ${ms(m.baile)})`;
  return ['Demo del Sella, tercera versión, medida', `Tarjeta: ${nombre} (${larga})`, `Pantalla: ${ancho} x ${alto}`, '',
    ...conjuntos.map((c) => `${c.nombre}: ${ms(c.ms)} ms por imagen (${Math.round(1000 / c.ms)} FPS), ${Math.round(c.triangulos / 1000)} mil triángulos, ${Math.round(c.llamadas)} pedidos`), '',
    ...ciclistas.map((c) => `${c.nombre}: ${ms(c.ms)} ms (${Math.round(1000 / c.ms)} FPS)`), '',
    ...mejoras.map(enTexto)].join('\n');
}
