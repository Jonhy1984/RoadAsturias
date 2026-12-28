// Lo que se mide: cuánto trabaja la tarjeta gráfica rodando y cuánto cuesta o ahorra cada mejora, una a una.
import { CONJUNTOS, FPS, GRAFICAS } from './mejoras.js';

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
const CADA = 3;
export const SITIOS = [620, 1400, 2300];

/**
 * Mide con todo puesto y quitando cada mejora, siempre en los mismos sitios y con todos los puntos.
 * @param cuantas imágenes por sitio; avisar(parte de 0 a 1, texto); sigue(): false para dejarlo a medias
 */
export async function medirTodo(escena, { sitios = SITIOS, cuantas = 14, avisar = () => {}, sigue = () => true, solo = null } = {}) {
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
  const probar = async (pone) => {
    escena.poner(pone);
    const suma = { ms: 0, triangulos: 0, llamadas: 0 };
    for (const s of sitios) {
      escena.saltar(s);
      una(); una();
      await new Promise((listo) => { setTimeout(listo); });
      const tiempos = [];
      // En un PC lento bastan tres: si no, se haría eterno
      for (let gastado = 0; tiempos.length < 3 || (tiempos.length < cuantas && gastado < 500); gastado += tiempos.at(-1)) tiempos.push(una());
      suma.ms += mediana(tiempos) / sitios.length;
      suma.triangulos += escena.cuentas.triangulos / sitios.length;
      suma.llamadas += escena.cuentas.llamadas / sitios.length;
    }
    return suma;
  };
  const { todo } = CONJUNTOS;
  const vivas = [...FPS, ...GRAFICAS].filter((m) => m.como === 'vivo' && (!solo || solo.includes(m.id)));
  const pruebas = [...Object.entries(CONJUNTOS).map(([id, c]) => ({ id, nombre: c.nombre, pone: c.pone })),
    ...vivas.map((m) => ({ id: m.id, nombre: m.nombre, mejora: true, pone: { ...todo.pone, [m.id]: false } }))];
  const salen = [];
  const enteras = []; // «Todo», repetido cada pocas pruebas: un PC que se calienta no da siempre lo mismo
  escena.imagen.medir(1);
  await probar(todo.pone); // la primera vuelta calienta y no cuenta
  for (const [i, p] of pruebas.entries()) {
    if (!sigue()) return null;
    avisar(i / pruebas.length, p.nombre);
    if (i % CADA === 0) enteras.push(await probar(todo.pone));
    salen.push({ ...p, i, ...p.id === 'todo' ? enteras[0] : await probar(p.pone) });
  }
  enteras.push(await probar(todo.pone));
  const entera = (i) => { const [k, t] = [Math.floor(i / CADA), ((i % CADA) + 0.5) / CADA]; return enteras[k].ms * (1 - t) + enteras[k + 1].ms * t; };
  // Lo que cambia al ponerla: positivo cuesta, negativo ahorra
  const baile = Math.max(...enteras.map((e) => e.ms)) - Math.min(...enteras.map((e) => e.ms));
  return { baile, conjuntos: salen.filter((p) => !p.mejora), mejoras: salen.filter((p) => p.mejora).map((p) => ({ ...p, pone: undefined, cuesta: entera(p.i) - p.ms })) };
}

const ms = (n) => n.toFixed(1).replace('.', ',');

/** El informe para copiar y pegar. */
export function informe({ baile, conjuntos, mejoras }, { nombre, larga }, ancho, alto) {
  const enTexto = (m) => `${m.nombre}: ${m.cuesta >= 0 ? 'cuesta' : 'ahorra'} ${ms(Math.abs(m.cuesta))} ms`;
  return ['Demo del Sella, medida', `Tarjeta: ${nombre} (${larga})`, `Pantalla: ${ancho} x ${alto}`, '',
    ...conjuntos.map((c) => `${c.nombre}: ${ms(c.ms)} ms por imagen (${Math.round(1000 / c.ms)} FPS), ${Math.round(c.triangulos / 1000)} mil triángulos, ${Math.round(c.llamadas)} pedidos`), '',
    ...mejoras.map(enTexto), '', `Repitiendo lo mismo, el tiempo baila ${ms(baile)} ms: diferencias menores no dicen nada.`].join('\n');
}
