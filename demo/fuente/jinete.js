// El ciclista nuevo: un cuerpo de una pieza con 28 huesos, y su bici con 7 más. Las piernas salen de la cadencia, y pies y manos no se sueltan de su sitio.
import * as T from '../../js/terceros/three.module.min.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { BICI, colocar, HUESOS, limitar, mezclar, pesos, PIEZAS_BICI, suave } from './esqueleto.js';
import { FABRICA, pintar, uniformesCiclista } from './pinturas.js';

const [CERCA, MEDIO] = [16, 55]; // metros hasta los que se usa cada detalle

/** Trae el modelo y la piel. Va comprimido: lo abre el propio navegador. */
export async function cargarJinete(carpeta = 'modelos/', escudo = '../modelos/trigijon.png') {
  const pedir = async (ruta) => { const r = await fetch(ruta); if (!r.ok) throw new Error(`No se pudo descargar ${ruta} (${r.status})`); return r; };
  const [datos, piel, logo] = await Promise.all([
    pedir(`${carpeta}ciclista.glb.gz`).then((r) => new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()),
    new T.TextureLoader().loadAsync(`${carpeta}piel.jpg`),
    new T.TextureLoader().loadAsync(escudo),
  ]);
  const { scene } = await new GLTFLoader().parseAsync(datos, '');
  Object.assign(piel, { colorSpace: T.SRGBColorSpace, flipY: true, anisotropy: 4 });
  Object.assign(logo, { colorSpace: T.SRGBColorSpace, anisotropy: 8 });
  const mallas = {};
  let huesos = null;
  scene.traverse((o) => {
    if (!o.isSkinnedMesh) return;
    const g = o.geometry;
    for (const [de, a] of [['_reposo', 'reposo'], ['_datos', 'datos'], ['_clase', 'clase']]) if (g.attributes[de]) { g.setAttribute(a, g.attributes[de]); g.deleteAttribute(de); }
    mallas[o.name] = { g, pesos: o.morphTargetInfluences?.length ?? 0 };
    huesos = o.skeleton;
  });
  return { mallas, inversas: huesos.boneInverses, nombres: huesos.bones.map((b) => b.name), piel, logo, ...scene.userData };
}

/** El orden de los huesos en el archivo. three.js quita los puntos de los nombres, así que se va por el orden y no por el nombre. */
const ORDEN = [...HUESOS, ...PIEZAS_BICI];

export class Jinete {
  grupo = new T.Group();
  estado = { fase: 0.6, cadencia: 0, esfuerzo: 0, alzado: 0, bajo: 0, reloj: 0, aire: 0, rodado: 0, sudor: 0, volante: 0, giro: 0 };
  u = uniformesCiclista();
  colores = {};
  mojado = 0; // con lluvia, por mucho que no sude
  #vestidos = new Map();
  #influencias = [];
  #cabeza = [];

  constructor(modelo) {
    this.modelo = modelo;
    this.huesos = ORDEN.map(() => { const b = new T.Bone(); b.matrixWorldAutoUpdate = false; return b; });
    this.esqueleto = new T.Skeleton(this.huesos, modelo.inversas);
    this.partes = {};
    this.grupo.rotation.order = 'YXZ';
    // La que da sombra: la de media distancia, sin más pintura
    this.sombra = this.#piel(modelo.mallas.medio.g, null);
  }

  #piel(g, material) {
    const m = new T.SkinnedMesh(g, material ?? undefined);
    m.bindMode = T.DetachedBindMode;
    m.bind(this.esqueleto, new T.Matrix4());
    m.frustumCulled = false;
    return m;
  }

  /**
   * Lo viste con un detalle. Lo ya hecho se guarda, para cambiar sin esperas.
   * @param calidad 'cutre', 'media' o 'top'; preparar(material): para sumarle la luz de la escena
   */
  vestir(calidad, preparar) {
    const clave = calidad;
    if (!this.#vestidos.has(clave)) {
      const { mallas, piel, clases, logo } = this.modelo;
      this.u.logo.value = logo;
      const pinta = pintar(this.u, { cutre: 0, media: 1, top: 2 }[calidad], piel, clases);
      const grupos = { cerca: new T.Group(), medio: new T.Group(), lejos: new T.Group() };
      for (const [nombre, { g }] of Object.entries(mallas)) {
        const [cual, de] = nombre.split(/_(.*)/);
        if (cual === 'cerca' && calidad !== 'top') continue; // 127 mil triángulos: solo para el top
        for (const m of [de ? pinta[de] : pinta.lejos].flat()) {
          preparar(m);
          const malla = this.#piel(g, m);
          if (malla.morphTargetInfluences) this.#influencias.push(malla.morphTargetInfluences);
          if (['casco', 'interior', 'correa', 'lente', 'montura', 'pelo'].includes(de)) this.#cabeza.push(malla);
          grupos[cual].add(malla);
        }
      }
      this.#vestidos.set(clave, grupos);
      this.grupo.add(...Object.values(grupos));
    }
    for (const [otra, grupos] of this.#vestidos) if (otra !== clave) for (const g of Object.values(grupos)) g.visible = false;
    this.sombra.geometry = this.modelo.mallas[calidad === 'top' ? 'medio' : 'lejos'].g;
    Object.assign(this, { calidad, partes: this.#vestidos.get(clave) });
    this.pintarColores();
  }

  /** @param colores { maillot, claro, franja, culote, casco, bici, zapato }: los que falten, de fábrica */
  pintarColores(colores = this.colores) {
    this.colores = colores;
    for (const [k, c] of Object.entries({ ...FABRICA, ...colores })) this.u[`u${k[0].toUpperCase()}${k.slice(1)}`]?.value.set(c);
  }

  /** Para mirar desde sus ojos. El gran angular encoge lo cercano: se ensancha todo un poco. */
  verDesdeDentro(si) {
    this.u.dentro.value = si ? 1 : 0;
    for (const m of this.#cabeza) m.visible = !si;
    this.grupo.scale.x = si ? 1.3 : 1;
  }

  /** Desde dónde se mira en «en tus ojos»: algo por detrás de los de verdad, para que se vean manillar y manos. @param v el vector donde se apunta */
  ojos(v) {
    const { elements: e } = this.huesos[ORDEN.indexOf('head')].matrixWorld;
    return v.set(e[12] * 0.3, e[13] + 0.17, e[14] - 0.22).applyMatrix4(this.grupo.matrixWorld);
  }

  /** Elige el detalle según lo lejos que quede. */
  alejar(d) {
    const cual = this.calidad !== 'top' ? (d < MEDIO * 0.6 ? 'medio' : 'lejos') : d < CERCA ? 'cerca' : d < MEDIO ? 'medio' : 'lejos';
    for (const [k, g] of Object.entries(this.partes)) g.visible = k === cual;
    this.nivel = cual;
  }

  /**
   * @param datos { metros, cadencia, vatios, dePie, bajo, giro, curva } cadencia: la del rodillo, en vueltas por minuto. giro: hacia dónde va la curva, de −1 a 1;
   *   bajo: acoplado; volante: cuánto gira la rueda, en radianes
   */
  mover(dt, { metros = 0, cadencia = 0, vatios = 0, dePie = false, bajo = false, giro = 0, volante = 0 }) {
    const e = this.estado;
    const acercar = (k, meta, segundos) => { e[k] = mezclar(meta, e[k], Math.exp(-dt / segundos)); };
    e.reloj += dt;
    acercar('cadencia', cadencia, 0.15);
    acercar('esfuerzo', limitar(vatios / 350, 0, 1.3), 1.2);
    acercar('giro', giro, 0.5);
    acercar('volante', volante, 0.2);
    e.alzado = limitar(e.alzado + (dePie ? dt : -dt) / 0.9, 0, 1);
    e.bajo = limitar(e.bajo + (bajo && !dePie ? dt : -dt) / 1.1, 0, 1);
    e.rodado += metros / BICI.rueda;
    const dando = limitar(e.cadencia / 45, 0, 1);
    if (cadencia > 3 || e.cadencia > 25) e.fase += (e.cadencia / 60) * Math.PI * 2 * dt;
    else {
      // Sin pedalear, los pies a la misma altura; en una curva cerrada, el de dentro arriba
      const quiere = Math.abs(e.giro) > 0.45 ? (e.giro > 0 ? Math.PI : 0) : Math.PI / 2;
      const vuelta = Math.abs(e.giro) > 0.45 ? Math.PI * 2 : Math.PI;
      acercar('fase', quiere + Math.round((e.fase - quiere) / vuelta) * vuelta, 0.35);
    }
    // Respira más hondo y más deprisa cuanto más aprieta; el sudor llega despacio y se va más despacio aún
    e.aire += dt * Math.PI * 2 * mezclar(0.28, 0.85, limitar(e.esfuerzo, 0, 1));
    const hondo = mezclar(0.35, 1, limitar(e.esfuerzo * 1.2, 0, 1));
    acercar('sudor', limitar((vatios - 110) / 190, 0, 1), vatios > 110 ? 25 : 60);
    this.u.sudor.value = Math.max(e.sudor, this.mojado);
    this.u.aire_.value = metros / Math.max(dt, 1e-3);
    this.#posar({ fase: e.fase, dando, alzado: suave(0, 1, e.alzado), bajo: suave(0, 1, e.bajo), esfuerzo: e.esfuerzo, respira: Math.sin(e.aire) * hondo, giro: e.giro, volante: e.volante, rodado: e.rodado });
  }

  #posar(postura) {
    const sitios = colocar(this.modelo.reposo, postura);
    ORDEN.forEach((n, k) => { const { R, Q } = sitios[n]; this.huesos[k].matrixWorld.set(R[0], R[1], R[2], Q[0], R[3], R[4], R[5], Q[1], R[6], R[7], R[8], Q[2], 0, 0, 0, 1); });
    const e = this.huesos;
    // El pecho se hincha un poco al respirar
    const hincha = 1 + 0.018 * (postura.respira + 1) * (0.4 + postura.esfuerzo);
    for (const n of ['spine02', 'spine01']) e[ORDEN.indexOf(n)].matrixWorld.scale(new T.Vector3(mezclar(1, hincha, 0.5), 1, hincha));
    // Los pliegues de cada momento de la pedalada, mezclados. Los trozos vienen ya calculados
    const w = pesos(postura);
    const { pliegues } = this.modelo;
    for (const lista of this.#influencias) for (let k = 0; k < lista.length; k += 1) lista[k] = pliegues.reduce((s, fila, i) => s + fila[k] * w[i], 0);
  }
}
