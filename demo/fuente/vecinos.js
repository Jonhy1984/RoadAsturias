// Personas y animales: se cargan de un archivo aparte, se reparten por el tramo y se mueven. Los andares vienen ya calculados:
// aquí solo se mezclan dos pasos seguidos y se mandan a la tarjeta, que dobla las mallas. Todos los iguales, en un solo pedido.
import * as T from '../../js/terceros/three.module.min.js';
import { VERTICE_VECINO } from './materiales.js';
import { complementos, repartir } from './reparto.js';

const FILAS = 176; // los que caben a la vez delante de la cámara
const CUPO = 40; // copias de uno mismo a la vez
const NIVELES = [16, 42]; // metros a los que se pasa al detalle siguiente
const ENTRA = 45; // metros en los que se va formando quien aparece a lo lejos
const LEJANO = 3; // el corro de los que aún no han acabado de entrar
const [SOMBRA, FUNDIDO] = [60, 0.35]; // metros con sombra; segundos en pasar de un movimiento a otro
const [GIRA, TRAS] = [2 * Math.PI, 8];

/** Lee el archivo: primero la ficha de cada uno y detrás los números. */
export function leerFichas(datos) {
  const largo = new DataView(datos).getUint32(0, true);
  return { fichas: JSON.parse(new TextDecoder().decode(new Uint8Array(datos, 4, largo))), desde: 4 + largo };
}

export async function cargarVecinos(carpeta) {
  const r = await fetch(`${carpeta}vecinos.bin.gz`);
  if (!r.ok) throw new Error(`No se pudo descargar la gente (${r.status})`);
  const datos = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  return { ...leerFichas(datos), datos, carpeta };
}

/** Varias copias de una misma forma, cada una con su sitio, su fila de poses y sus colores. */
class Corro extends T.Mesh {
  cuantas = 0;

  constructor(base, material, matriz, orden = 0) {
    const g = new T.InstancedBufferGeometry();
    for (const [n, a] of Object.entries(base.attributes)) g.setAttribute(n, a);
    g.setIndex(base.index);
    super(g, material);
    this.matrixAutoUpdate = false;
    this.matrix.copy(matriz);
    this.matrixWorld.copy(matriz);
    this.frustumCulled = false;
    this.renderOrder = orden;
    this.layers.set(1); // fuera del reflejo del río
    this.datos = ['a0', 'a1', 'a2', 'a3', ...(material.defines.COLGADO ? ['cuelga'] : [])].map((n) => { const a = new T.InstancedBufferAttribute(new Float32Array(CUPO * (n === 'cuelga' ? 3 : 4)), n === 'cuelga' ? 3 : 4).setUsage(T.DynamicDrawUsage); g.setAttribute(n, a); return a; });
  }

  meter(quien, cuelga) {
    if (this.cuantas >= CUPO) return;
    const k = this.cuantas;
    const [a0, a1, a2, a3, a4] = this.datos;
    a0.setXYZW(k, quien.x, quien.y, quien.z, quien.giro);
    a1.setXYZW(k, quien.fila, quien.escala, quien.cuesta[0], quien.cuesta[1]);
    a2.setXYZW(k, ...quien.arriba);
    a3.setXYZW(k, ...quien.abajo);
    if (a4) a4.setXYZ(k, ...cuelga);
    this.cuantas += 1;
  }

  subir() {
    this.geometry.instanceCount = this.cuantas;
    this.visible = this.cuantas > 0;
    if (this.visible) for (const a of this.datos) a.needsUpdate = true;
  }
}

export class Vecinos {
  grupo = new T.Group();
  total = 0;
  #libres = Array.from({ length: FILAS }, (_, k) => FILAS - 1 - k);
  #esfera = new T.Sphere();
  #turno = 0;

  constructor(cargado, materiales, sitio) {
    const { fichas, desde, datos, carpeta } = cargado;
    this.sitio = sitio;
    this.poses = new T.DataTexture(new Float32Array(FILAS * 36 * 3 * 4), 36 * 3, FILAS, T.RGBAFormat, T.FloatType);
    const nada = new T.DataTexture(new Uint8Array([0, 0, 255, 255]), 1, 1);
    nada.needsUpdate = true;
    const sombra = (mas = {}) => materiales.crear('SOMBRA', { vertice: VERTICE_VECINO, side: T.DoubleSide, transparent: true, depthFunc: T.LessDepth, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, defines: { SOMBRA_SUELO: 1, ...mas }, uniforms: { poses: { value: this.poses }, fuerza: this.fuerza } });
    const deSombra = sombra();
    const foto = (ruta) => { const t = new T.TextureLoader().load(ruta); return Object.assign(t, { flipY: false, anisotropy: 4, colorSpace: T.NoColorSpace }); };
    this.clases = {};
    for (const [nombre, f] of Object.entries(fichas)) {
      const puntos = new T.InterleavedBuffer(new Int16Array(datos, desde + f.puntos, f.cuantos * 12), 12);
      const chico = new T.InterleavedBuffer(new Int8Array(datos, desde + f.puntos, f.cuantos * 24), 24);
      const grande = new T.InterleavedBuffer(new Uint8Array(datos, desde + f.puntos, f.cuantos * 24), 24);
      const dibujo = new T.InterleavedBuffer(new Uint16Array(datos, desde + f.puntos, f.cuantos * 12), 12);
      const de = (b, n, o, normal = true) => new T.InterleavedBufferAttribute(b, n, o, normal);
      const atributos = { position: de(puntos, 3, 0), nor: de(chico, 4, 8), uv: de(dibujo, 2, 6), huesos: de(grande, 4, 16, false), pesos: de(grande, 4, 20) };
      const base = (k) => ({ attributes: atributos, index: new T.BufferAttribute(new Uint16Array(datos, desde + f.niveles[k][0], f.niveles[k][1]), 1) });
      const matriz = new T.Matrix4().makeScale(...f.medio).setPosition(...f.centro);
      const material = materiales.crear('VECINO', { vertice: VERTICE_VECINO, side: T.DoubleSide, dibujo: foto(`${carpeta}${nombre}.webp`), uniforms: { poses: { value: this.poses }, mascara: { value: f.mascara ? foto(`${carpeta}${nombre}_m.webp`) : nada }, medias: { value: new T.Vector2(...(f.medias ?? [0.2, 0.2])) } } });
      const corros = [0, 1, 2].map((k) => new Corro(base(k), material, matriz));
      corros.push(new Corro(base(2), this.#lejano(materiales, material), matriz, 7));
      const alSuelo = new Corro(base(1), deSombra, matriz, 5);
      for (const [n, c] of Object.entries(f.clips)) Object.assign(c, { nombre: n, dura: c.pasos / c.fps, A: new Int16Array(datos, desde + c.en, c.pasos * f.huesos * 12) });
      this.clases[nombre] = { ...f, corros, alSuelo };
      this.grupo.add(...corros, alSuelo);
    }
    // Boinas, paraguas y bastones: piezas sueltas que cuelgan de un hueso
    this.complementos = Object.fromEntries(Object.entries(complementos()).map(([n, { malla, hueso, de }]) => {
      const geo = new T.BufferGeometry();
      const { matriz } = malla.cerrar(geo);
      const cuantos = geo.attributes.position.count;
      const fijo = (v) => new T.BufferAttribute(new Uint8Array(cuantos * 4).map((_, i) => (i % 4 ? 0 : v)), 4, v === 255);
      geo.setAttribute('huesos', fijo(hueso));
      geo.setAttribute('pesos', fijo(255));
      geo.setAttribute('uv', new T.BufferAttribute(new Float32Array(cuantos * 2), 2));
      // El hueco de estas piezas no es «recortar»
      const nor = geo.attributes.nor.array;
      for (let k = 3; k < nor.length; k += 4) nor[k] = 0;
      const claro = new T.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
      const todo = new T.DataTexture(new Uint8Array([255, 0, 255, 255]), 1, 1);
      claro.needsUpdate = true;
      todo.needsUpdate = true;
      const material = materiales.crear('VECINO', { vertice: VERTICE_VECINO, side: T.DoubleSide, dibujo: claro, defines: { COLGADO: 1 }, uniforms: { poses: { value: this.poses }, mascara: { value: todo }, medias: { value: new T.Vector2(1, 1) } } });
      const corro = new Corro(geo, material, matriz);
      const lejano = new Corro(geo, this.#lejano(materiales, material), matriz, 7);
      const alSuelo = new Corro(geo, sombra({ COLGADO: 1 }), matriz, 5);
      this.grupo.add(corro, lejano, alSuelo);
      return [n, { corro, lejano, alSuelo, de }];
    }));
    const { vecinos, bancos } = (sitio.repartir ?? repartir)(sitio, this.clases);
    // Sobre los mismos objetos: el perro tiene que seguir viendo a su dueño
    this.todos = vecinos.map((v) => Object.assign(v, { fila: -1, arriba: v.arriba ?? [0, 0, 0, 0], abajo: v.abajo ?? [0, 0, 0, 0], cuesta: [0, 0], t: v.azar() * 20, ritmo: 0.92 + 0.16 * v.azar(), clase: this.clases[v.quien] }));
    for (const v of this.todos) { this.#poner(v, v.hace); this.#pisar(v); }
    this.grupo.add(bancos);
  }

  fuerza = { value: 0.62 };
  alcance = { value: 250 };

  /** La misma pintura, pero que se va formando según se acerca. */
  #lejano(materiales, { uniforms, defines }) {
    const { poses, mascara, medias, dibujo } = uniforms;
    return materiales.crear('VECINO', { vertice: VERTICE_VECINO, side: T.DoubleSide, dibujo: dibujo.value, transparent: true, defines: { ...(defines.COLGADO && { COLGADO: 1 }), LEJANO: 1, ENTRA: ENTRA.toFixed(1) }, uniforms: { poses, mascara, medias, alcance: this.alcance } });
  }

  #poner(v, clip) {
    const c = v.clase.clips[clip] ?? v.clase.clips.quieta;
    if (v.clip === c) return;
    if (v.clip && v.fila >= 0) { v.viejo = this.poses.image.data.slice(v.fila * 432, v.fila * 432 + v.clase.huesos * 12); v.funde = 0; }
    v.clip = c;
  }

  /** Lo asienta en el suelo que tenga debajo, y apunta la cuesta para la sombra. */
  #pisar(v) {
    const { via } = this.sitio;
    const suelo = (x, z) => (v.andaPor ? v.y : via.suelo(x, z));
    if (!v.fijo) v.y = v.andaPor ? this.sitio.alto(v.s, v.lado) : via.suelo(v.x, v.z) - 0.02;
    v.cuesta[0] = v.fijo ? 0 : (suelo(v.x + 0.5, v.z) - suelo(v.x - 0.5, v.z));
    v.cuesta[1] = v.fijo ? 0 : (suelo(v.x, v.z + 0.5) - suelo(v.x, v.z - 0.5));
  }

  /** Qué hace cada uno. @param rueda a cuántos metros por segundo pasa el ciclista */
  #vivir(v, dt, p, llueve, d) {
    v.falta = (v.falta ?? 0) - dt;
    if (v.clase.tipo === 'persona') {
      v.oculta = llueve && v.hace === 'sentada';
      // Los que miran la carretera animan cuando se acerca el ciclista
      const delante = (v.x - p.x) * Math.sin(p.rumbo) + (v.z - p.z) * Math.cos(p.rumbo);
      const anima = v.anima && !llueve && d < 42 && delante > -TRAS;
      if (v.andaPor) {
        const paso = (v.clase.clips.anda.anda * v.escala * v.ritmo) * dt * v.va;
        v.s += paso;
        if (v.s < v.andaPor[0] || v.s > v.andaPor[1]) { v.va *= -1; v.s = Math.min(v.andaPor[1], Math.max(v.andaPor[0], v.s)); }
        const { via } = this.sitio;
        [v.x, , v.z] = via.junto(v.s, v.lado);
        const meta = via.punto(v.s).rumbo + (v.va > 0 ? 0 : Math.PI);
        v.giro += Math.atan2(Math.sin(meta - v.giro), Math.cos(meta - v.giro)) * Math.min(1, dt * 3);
        this.#pisar(v);
        this.#poner(v, llueve ? 'andaParaguas' : 'anda');
      } else this.#poner(v, llueve ? 'paraguas' : anima ? v.anima : v.hace);
      v.lleva = llueve ? 'paraguas' : v.complemento;
      return;
    }
    if (v.con) {
      // El perro que va con alguien
      const { con } = v;
      const { via } = this.sitio;
      [v.x, , v.z] = via.junto(con.s + 0.5 * con.va, con.lado + 0.65 * v.aparte);
      Object.assign(v, { y: con.y, giro: con.giro });
      v.compas = (con.clase.clips.anda.anda * con.escala * con.ritmo) / (v.clip.anda ?? 1) / v.escala;
      this.#poner(v, 'anda');
      return;
    }
    if (!v.radio || v.falta > 0) {
      if (!v.meta) return;
      // Va andando a otra mata
      const [dx, dz] = [v.meta[0] - v.x, v.meta[1] - v.z];
      const lejos = Math.hypot(dx, dz);
      const giro = Math.atan2(dx, dz) - v.giro;
      const corto = Math.atan2(Math.sin(giro), Math.cos(giro));
      v.giro += Math.sign(corto) * Math.min(Math.abs(corto), dt * 0.9);
      const paso = v.clase.clips.anda.anda * v.escala * v.ritmo * dt;
      v.x += Math.sin(v.giro) * paso;
      v.z += Math.cos(v.giro) * paso;
      this.#pisar(v);
      if (lejos > 0.5 && !this.sitio.estorba(v.x + Math.sin(v.giro) * v.clase.largo * 0.6, v.z + Math.cos(v.giro) * v.clase.largo * 0.6)) return;
      v.meta = null;
      v.falta = 0;
    }
    // Toca otra cosa: casi siempre, comer; a ratos mira, y a veces cambia de sitio
    const suerte = v.azar();
    v.meta = null;
    if (suerte < 0.24) {
      const [a, r] = [v.azar() * GIRA, v.radio * Math.sqrt(v.azar())];
      v.meta = [v.casa[0] + Math.sin(a) * r, v.casa[1] + Math.cos(a) * r];
      v.falta = 14;
      this.#poner(v, 'anda');
    } else {
      this.#poner(v, suerte < 0.45 ? 'quieta' : v.hace);
      v.falta = 6 + v.azar() * 14;
    }
  }

  /** La postura de ahora, a su fila. */
  #posar(v, dt) {
    const { A, pasos, fps } = v.clip;
    const n = v.clase.huesos * 12;
    const f = (v.t * fps) % pasos;
    const [i, u] = [Math.floor(f), f % 1];
    const [a, b] = [i * n, ((i + 1) % pasos) * n];
    const { data } = this.poses.image;
    const d = v.fila * 432;
    const [g0, g1, m0, m1] = [(1 - u) / 16000, u / 16000, (1 - u) / 6000, u / 6000];
    for (let k = 0; k < n; k += 4) {
      for (let e = 0; e < 3; e += 1) data[d + k + e] = A[a + k + e] * g0 + A[b + k + e] * g1;
      data[d + k + 3] = A[a + k + 3] * m0 + A[b + k + 3] * m1;
    }
    if (!v.viejo) return;
    v.funde += dt / FUNDIDO;
    if (v.funde >= 1) { v.viejo = null; return; }
    for (let k = 0; k < n; k += 1) data[d + k] = v.viejo[k] + (data[d + k] - v.viejo[k]) * v.funde;
  }

  #soltar(v) { if (v.fila >= 0) { this.#libres.push(v.fila); v.fila = -1; v.viejo = null; } }

  /** @param alcance metros a los que se dejan de ver; p: dónde va el ciclista */
  mover(dt, ojo, tronco, p, { llueve, alcance }) {
    this.alcance.value = alcance;
    this.fuerza.value = llueve ? 0.2 : 0.62; // con el cielo cubierto casi no hay sombra
    this.#turno += 1;
    for (const c of Object.values(this.clases)) { for (const q of c.corros) q.cuantas = 0; c.alSuelo.cuantas = 0; }
    for (const c of Object.values(this.complementos)) { c.corro.cuantas = 0; c.lejano.cuantas = 0; c.alSuelo.cuantas = 0; }
    this.total = 0;
    let cambia = false;
    this.todos.forEach((v, k) => {
      const d = Math.hypot(v.x - ojo.position.x, v.z - ojo.position.z);
      if (d > alcance + 30) { this.#soltar(v); return; }
      this.#vivir(v, dt, p, llueve, d);
      v.t += dt * v.ritmo * (v.compas ?? 1);
      this.#esfera.center.set(v.x, v.y + v.clase.alto * 0.5, v.z);
      this.#esfera.radius = Math.max(v.clase.alto, v.clase.largo) * 0.8 + 1.5;
      if (v.oculta || d > alcance || !tronco.intersectsSphere(this.#esfera)) { this.#soltar(v); return; }
      const nueva = v.fila < 0;
      if (nueva) { if (!this.#libres.length) return; v.fila = this.#libres.pop(); }
      // De lejos basta con moverlos una de cada tres imágenes, o de cada seis
      const cada = d < 30 ? 1 : d < 90 ? 3 : 6;
      if (nueva || (this.#turno + k) % cada === 0) { this.#posar(v, dt * cada); cambia = true; }
      const { corros, alSuelo } = v.clase;
      const entrando = d > alcance - ENTRA;
      const nivel = entrando ? LEJANO : NIVELES.filter((m) => d * this.finura > m).length;
      corros[nivel].meter(v);
      if (d < SOMBRA) alSuelo.meter(v);
      const pieza = this.complementos[v.lleva];
      if (pieza) {
        const suyo = { ...v, arriba: v.tono ?? [0.12, 0.12, 0.13, 1] };
        (entrando ? pieza.lejano : pieza.corro).meter(suyo, v.clase[pieza.de]);
        if (d < SOMBRA) pieza.alSuelo.meter(suyo, v.clase[pieza.de]);
      }
      this.total += 1;
    });
    if (cambia) this.poses.needsUpdate = true;
    for (const c of Object.values(this.clases)) { for (const q of c.corros) q.subir(); c.alSuelo.subir(); }
    for (const c of Object.values(this.complementos)) { c.corro.subir(); c.lejano.subir(); c.alSuelo.subir(); }
  }

  finura = 1;
}
