// Los rivales: muchos ciclistas de madera dibujados de una tacada. Un solo muñeco hace de molde: se pone en la
// postura de cada uno, se apunta dónde queda cada pieza y la tarjeta gráfica las repite todas juntas.
import * as T from '../terceros/three.module.min.js';
import { RIVALES } from '../carreras/rivales.js';
import { iluminar } from '../mundo/ambiente.js';
import { crearAroRueda } from '../mundo/neon.js';
import { apoyada, punto } from '../mundo/pista.js';
import { Ciclista, leerMallas } from './ciclista.js';
import { LETRA, tebeo, TINTA } from './piezas.js';
import { aligerar, estampado, lienzo } from './torno.js';

const [COLUMNAS, FILAS] = [4, 6];
/** Más cerca de la cámara que esto, un ciclista solo estorba. Y hasta TAPA metros, si se pone justo en medio. */
const PEGADO = 3;
const TAPA = 5;
const NADA = new T.Matrix4().makeScale(0, 0, 0);

/** Todos los maillots en una lámina, cada uno en su cuadro, con el nombre a la espalda. */
function pintarMaillots() {
  const [w, h] = [512, 256];
  const c = lienzo(w * COLUMNAS, h * FILAS);
  const l = c.getContext('2d');
  RIVALES.forEach(([nombre, uno, dos, dibujo], i) => {
    l.save();
    l.translate((i % COLUMNAS) * w, Math.floor(i / COLUMNAS) * h);
    l.beginPath();
    l.rect(0, 0, w, h);
    l.clip();
    l.fillStyle = uno;
    l.fillRect(0, 0, w, h);
    l.fillStyle = dos;
    if (dibujo === 'banda') l.fillRect(0, h * 0.52, w, h * 0.2);
    if (dibujo === 'mitad') l.fillRect(0, h * 0.55, w, h);
    if (dibujo === 'aros') for (const y of [0.52, 0.66, 0.8]) l.fillRect(0, h * y, w, h * 0.06);
    if (dibujo === 'rayas') for (let x = 0; x < w; x += 64) l.fillRect(x, h * 0.52, 26, h);
    // Se pinta mirando desde dentro: las letras van del revés
    l.translate(w * 0.75, h * 0.36);
    l.scale(-1, 1);
    l.font = `900 46px ${LETRA}`;
    l.textAlign = 'center';
    l.lineWidth = 9;
    l.lineJoin = 'round';
    l.strokeStyle = uno === '#1b1e24' || uno === '#17324d' ? '#1b1e24' : '#17324d';
    l.strokeText(nombre.toUpperCase(), 0, 0, 170);
    l.fillStyle = '#fffdf6';
    l.fillText(nombre.toUpperCase(), 0, 0, 170);
    l.restore();
  });
  return estampado(c);
}

/** El maillot de cada uno sale de su cuadro de la lámina. */
function telaDeMaillots() {
  const tela = new T.MeshStandardMaterial({ roughness: 0.3, map: pintarMaillots() });
  tela.onBeforeCompile = (programa) => {
    programa.vertexShader = `attribute vec2 cuadro;\n${programa.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>
      vMapUv = (vMapUv * vec2(0.996, 0.992) + vec2(0.002, 0.004) + cuadro) / vec2(${COLUMNAS}.0, ${FILAS}.0);`)}`;
  };
  tela.customProgramCacheKey = () => 'maillots';
  return tela;
}

export const cargarRivales = (carpeta = 'modelos/') => leerMallas(carpeta, 'casco-ligero');

export class Peloton {
  grupo = new T.Group();
  #piezas = [];
  #aros = [];
  #campo = new T.Frustum();
  #vision = new T.Matrix4();
  #vistoDesdeOjo = new T.Vector3();
  #bola = new T.Sphere(new T.Vector3(), 1.1);

  /** @param mallas lo que devuelve cargarRivales() */
  constructor(modelo, mallas, luz) {
    this.molde = new Ciclista(modelo, { mallas, maillot: telaDeMaillots() });
    this.molde.grupo.rotation.order = 'YXZ';
    for (const rueda of [this.molde.trasera, this.molde.delantera]) {
      const aro = crearAroRueda(0.306);
      aro.userData.aro = true;
      rueda.add(aro);
    }
    const total = RIVALES.length;
    this.corredores = RIVALES.map(([nombre], i) => ({ nombre, estado: Ciclista.quieto(i * 1.7), inclinacion: 0 }));
    const cuadros = new T.InstancedBufferAttribute(new Float32Array(RIVALES.flatMap((_, i) => [i % COLUMNAS, FILAS - 1 - Math.floor(i / COLUMNAS)])), 2);
    const tintes = RIVALES.map(([, uno, dos]) => ({ maillot: new T.Color(uno), casco: new T.Color(dos), bici: new T.Color(dos) }));
    // El tebeo se comparte con el resto de la pista: aquí hace falta uno aparte, que se repite y se tiñe
    const copias = new Map([[tebeo, new T.MeshToonMaterial({ vertexColors: true, gradientMap: tebeo.gradientMap })]]);
    this.molde.grupo.traverse((pieza) => {
      if (!pieza.isMesh) return;
      const material = copias.get(pieza.material) ?? pieza.material;
      let forma = pieza.geometry.userData.rejilla ? aligerar(pieza.geometry) : pieza.geometry;
      if (material === this.molde.traje.maillot) {
        forma = forma.clone();
        forma.setAttribute('cuadro', cuadros);
      }
      const { tinte, aro } = pieza.userData;
      const muchas = new T.InstancedMesh(forma, aro ? material : iluminar(material, luz, true), total);
      muchas.frustumCulled = false;
      muchas.receiveShadow = pieza.receiveShadow;
      muchas.instanceMatrix.setUsage(T.DynamicDrawUsage);
      if (tinte) tintes.forEach((t, i) => muchas.setColorAt(i, t[tinte]));
      if (aro) this.#aros.push(muchas);
      this.#piezas.push([pieza, muchas]);
      this.grupo.add(muchas);
    });
    this.manchas = new T.InstancedMesh(
      new T.CircleGeometry(1, 20).rotateX(-Math.PI / 2).scale(0.3, 1, 0.95),
      new T.MeshBasicMaterial({ color: TINTA, transparent: true, opacity: 0.34, depthWrite: false }),
      total,
    );
    this.manchas.frustumCulled = false;
    this.grupo.add(this.manchas);
  }

  ponerAmbiente(nombre, reflejos, brillo) {
    this.molde.barnizar(reflejos, brillo);
    for (const aro of this.#aros) aro.visible = nombre === 'noche';
  }

  /**
   * @param marcha por cada rival {{ sitio, carril, velocidad, metros, cadencia, vatios, dePie }}, o null si no está en la pista
   * @param ojo la cámara, ya colocada: lo que no ve no se pinta
   * @param desdeLaBici si se mira con los ojos del ciclista: ahí hay que ver la rueda que se lleva delante
   */
  mover(dt, marcha, ojo, desdeLaBici = false) {
    ojo.updateMatrixWorld();
    this.#campo.setFromProjectionMatrix(this.#vision.multiplyMatrices(ojo.projectionMatrix, ojo.matrixWorldInverse));
    const { molde, manchas } = this;
    const { grupo } = molde;
    const llana = new T.Object3D();
    llana.rotation.order = 'YXZ';
    marcha.forEach((m, i) => {
      if (!m) {
        for (const muchas of [manchas, ...this.#piezas.map(([, p]) => p)]) muchas.setMatrixAt(i, NADA);
        return;
      }
      const corredor = this.corredores[i];
      const p = punto(m.sitio);
      const { sitio, rumbo, cuesta } = apoyada(m.sitio, m.carril);
      grupo.position.set(...sitio);
      const justa = Math.atan((m.velocidad ** 2 * p.curvatura) / 9.81);
      const meta = Math.max(justa, p.peralte * 0.55 * Math.min(1, p.curvatura * 21));
      corredor.inclinacion += (meta - corredor.inclinacion) * Math.min(1, dt * 4);
      grupo.rotation.set(-cuesta, rumbo, -corredor.inclinacion);
      molde.estado = corredor.estado;
      molde.mover(dt, { ...m, giro: Math.min(1, p.curvatura * 21) });
      this.#bola.center.copy(grupo.position).y += 0.8;
      const relativo = this.#vistoDesdeOjo.copy(this.#bola.center).applyMatrix4(ojo.matrixWorldInverse);
      const estorba = !desdeLaBici && relativo.length() < (Math.abs(relativo.x) < 0.45 ? TAPA : PEGADO);
      const visible = !estorba && this.#campo.intersectsSphere(this.#bola);
      llana.position.copy(grupo.position).y += 0.03;
      llana.rotation.set(-cuesta, rumbo, -p.peralte);
      llana.updateMatrix();
      if (visible) grupo.updateMatrixWorld(true);
      for (const [pieza, muchas] of this.#piezas) muchas.setMatrixAt(i, visible ? pieza.matrixWorld : NADA);
      manchas.setMatrixAt(i, visible ? llana.matrix : NADA);
    });
    for (const muchas of [manchas, ...this.#piezas.map(([, m]) => m)]) {
      muchas.count = marcha.length;
      muchas.instanceMatrix.needsUpdate = true;
    }
  }
}
