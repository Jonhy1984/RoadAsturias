// Los otros ciclistas de la carretera. Un solo muñeco hace de molde, como en el pelotón del velódromo: se pone en la postura de
// cada uno, se apunta dónde queda cada pieza y la tarjeta gráfica las repite todas juntas. Solo cuesta lo que se ve.
import * as T from '../terceros/three.module.min.js';
import { PERSONAJES } from '../compania/personajes.js';
import { COMPANEROS } from '../grupeta/companeros.js';
import { ACCESORIOS } from './accesorios.js';
import { Ciclista, leerMallas } from './ciclista.js';
import { alargarLaMano, contarte, enLaCuneta, recoger, saludar } from './cuneta.js';
import { COLUMNAS, FILAS, TRIGIJON, pintarMaillots } from './maillots.js';
import { juntar, tebeo } from './piezas.js';
import { aligerar } from './torno.js';

/** Los que caben a la vez: un pelotón que pasa y los tres de tu grupeta. */
export const CABEN = 11;
const SIN_CASCO = ['boina', 'toca', 'velo', 'cinta', 'integral', 'gorro', 'gorra', 'microfono'];
const SIN_GAFAS = ['ojos', 'integral', 'nadar'];
const GAFAS = 'gafas';

/** El maillot de cada uno sale de su cuadro de la lámina. */
function telaDeMaillots(logo) {
  const tela = new T.MeshStandardMaterial({ roughness: 0.3, map: pintarMaillots(logo) });
  tela.onBeforeCompile = (programa) => {
    programa.vertexShader = `attribute vec2 cuadro;\n${programa.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>
      vMapUv = (vMapUv * vec2(0.996, 0.992) + vec2(0.002, 0.004) + cuadro) / vec2(${COLUMNAS}.0, ${FILAS}.0);`)}`;
  };
  tela.customProgramCacheKey = () => 'maillots-carretera';
  return tela;
}

const FICHAS = new Map([...PERSONAJES.map((p, i) => [p, i]), ...COMPANEROS.map((c) => [c.figura, TRIGIJON])].map(([p, i]) => [p, {
  cuadro: [i % COLUMNAS, FILAS - 1 - Math.floor(i / COLUMNAS)],
  tintes: Object.fromEntries([['maillot', p.manga], ['casco', p.casco], ['bici', p.bici], ['pelo', p.pelo]].map(([n, c]) => [n, new T.Color(c)])),
  cosas: new Set([...p.lleva, ...(p.lleva.some((c) => SIN_CASCO.includes(c)) ? [] : ['casco']), ...(p.lleva.some((c) => SIN_GAFAS.includes(c)) ? [] : [GAFAS])]),
  sin: new Set(p.sin),
  cuerpo: new T.Matrix4().makeScale(p.cuerpo[0], 1, p.cuerpo[1]),
}]));

export const cargarAcompanantes = (carpeta = 'modelos/') => leerMallas(carpeta, 'casco-ligero');

export class Acompanantes {
  grupo = new T.Group();
  #piezas = [];
  #campo = new T.Frustum();
  #vision = new T.Matrix4();
  #bola = new T.Sphere(new T.Vector3(), 1.4);
  #sitio = new T.Matrix4();

  /** @param mallas lo que devuelve cargarAcompanantes() */
  constructor(modelo, mallas, reflejos) {
    const molde = new Ciclista(modelo, { mallas, maillot: telaDeMaillots(modelo.logo), coleta: { pelo: new T.Color('#ffffff'), goma: new T.Color('#e2382f') } });
    this.molde = molde;
    molde.grupo.rotation.order = 'YXZ';
    molde.barnizar(reflejos);
    const copia = new T.MeshToonMaterial({ vertexColors: true, gradientMap: tebeo.gradientMap });
    for (const [nombre, { en, tinte, partes }] of Object.entries(ACCESORIOS)) {
      const malla = new T.Mesh(juntar(partes()), copia);
      malla.castShadow = true;
      Object.assign(malla.userData, { cosa: nombre, tinte });
      (en === 'mano' ? molde.lados[1].mano : molde[en]).add(malla);
    }
    for (const rueda of ['trasera', 'delantera']) molde[rueda].traverse((o) => { o.userData.rueda = rueda; });
    molde.coleta.raiz.traverse((o) => { o.userData.cosa = 'coleta'; });
    // La primera pieza de la coleta es la goma, que no se tiñe
    molde.coleta.raiz.traverse((o) => { if (o.isMesh && o !== molde.coleta.raiz.children[0]) o.userData.tinte = 'pelo'; });
    molde.grupo.traverse((pieza) => {
      if (!pieza.isMesh) return;
      const { userData } = pieza;
      if (pieza.geometry === mallas.casco) userData.cosa = 'casco';
      if (pieza.geometry === mallas.lente || pieza.geometry === mallas.plastico) userData.cosa = GAFAS;
      const material = pieza.material === tebeo ? copia : pieza.material;
      let forma = pieza.geometry.userData.rejilla ? aligerar(pieza.geometry) : pieza.geometry;
      const deMaillot = material === molde.traje.maillot;
      if (deMaillot) {
        forma = forma.clone();
        this.cuadros = new T.InstancedBufferAttribute(new Float32Array(CABEN * 2), 2).setUsage(T.DynamicDrawUsage);
        forma.setAttribute('cuadro', this.cuadros);
      }
      const muchas = new T.InstancedMesh(forma, material, CABEN);
      muchas.frustumCulled = false;
      muchas.castShadow = pieza.castShadow;
      muchas.receiveShadow = pieza.receiveShadow;
      muchas.instanceMatrix.setUsage(T.DynamicDrawUsage);
      const { tinte, cosa, rueda } = userData;
      if (tinte) muchas.setColorAt(0, new T.Color());
      this.#piezas.push({ pieza, muchas, tinte, cosa, rueda, deMaillot, delTronco: deMaillot || pieza.parent === molde.pelvis });
      this.grupo.add(muchas);
    });
  }

  /** Los pinta una vez sin que se vean, para que la tarjeta gráfica lo tenga ya todo. */
  estrenar(pintor, escena, ojo) {
    const nada = new T.Matrix4().makeScale(0, 0, 0);
    for (const { muchas } of this.#piezas) {
      muchas.setMatrixAt(0, nada);
      muchas.count = 1;
    }
    pintor.render(escena, ojo);
    this.mover(0, [], ojo);
  }

  /**
   * @param marcha los que hay, lo que devuelve Compania.colocados(). Su postura se guarda en cada uno, en «estado» y «vuelo»
   * @param ojo la cámara, ya colocada: a quien no ve no se le pinta
   */
  mover(dt, marcha, ojo) {
    ojo.updateMatrixWorld();
    this.#campo.setFromProjectionMatrix(this.#vision.multiplyMatrices(ojo.projectionMatrix, ojo.matrixWorldInverse));
    const { molde } = this;
    for (const p of this.#piezas) p.muchas.count = 0;
    for (const uno of marcha.slice(0, CABEN)) {
      const ficha = FICHAS.get(uno.quien);
      const { grupo } = molde;
      grupo.position.set(uno.x, uno.y, uno.z);
      grupo.rotation.set(-uno.cuesta, uno.rumbo, -uno.inclinacion);
      grupo.scale.setScalar(uno.quien.talla);
      uno.estado ??= Ciclista.quieto(uno.reloj);
      molde.estado = uno.estado;
      molde.coleta.vuelo = uno.vuelo ?? 0;
      recoger(molde);
      molde.mover(dt, uno);
      if (uno.quien.pose) enLaCuneta(molde, uno.quien.pose, uno.estado.reloj);
      if (uno.da && uno.junto) alargarLaMano(molde);
      if (uno.gesto > 0.01) contarte(molde, uno.gesto, uno.estado.reloj);
      if (uno.saluda > 0.01) saludar(molde, uno.saluda, uno.estado.reloj);
      uno.vuelo = molde.coleta.vuelo;
      this.#bola.center.copy(grupo.position).y += 0.9;
      if (!this.#campo.intersectsSphere(this.#bola)) continue;
      grupo.updateMatrixWorld(true);
      for (const { pieza, muchas, tinte, cosa, rueda, deMaillot, delTronco } of this.#piezas) {
        if ((cosa && !ficha.cosas.has(cosa) && !(uno.junto && uno.da === cosa)) || ficha.sin.has(rueda)) continue;
        const n = muchas.count;
        muchas.count += 1;
        muchas.setMatrixAt(n, delTronco ? this.#sitio.multiplyMatrices(pieza.matrixWorld, ficha.cuerpo) : pieza.matrixWorld);
        if (tinte) muchas.setColorAt(n, ficha.tintes[tinte]);
        if (deMaillot) this.cuadros.setXY(n, ...ficha.cuadro);
      }
    }
    for (const { muchas, tinte } of this.#piezas) {
      muchas.visible = muchas.count > 0;
      if (!muchas.visible) continue;
      muchas.instanceMatrix.needsUpdate = true;
      if (tinte) muchas.instanceColor.needsUpdate = true;
    }
    this.cuadros.needsUpdate = true;
  }
}
