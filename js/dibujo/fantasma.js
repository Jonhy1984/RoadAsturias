// El fantasma: el muñeco de quien rueda, en transparente y azulado, un metro a su izquierda.
// No es otro muñeco, que pintarlo tarda más de un segundo: se pone al mismo en la postura del fantasma, se copia dónde
// queda cada pieza y se le deja como estaba. Por eso hay que moverlo antes que al ciclista.
import * as T from '../terceros/three.module.min.js';
import { Levantarse } from '../fisica/levantarse.js';
import { Ciclista } from './ciclista.js';

const LADO = -1.15; // metros a la derecha del ciclista: negativo, hacia el centro de la carretera
const [PEGADO, APARTADO] = [1.6, 4]; // metros a la cámara entre los que se va borrando, para no taparlo todo al pasar

/** Tapa lo suyo de detrás sin pintar nada: si no, se le verían los huesos por dentro. */
const tapon = new T.MeshBasicMaterial({ colorWrite: false, transparent: true, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2 });

/** Una copia del material, desteñida hacia el azul y con el borde más claro. */
function enFantasma(material, fuerza) {
  const copia = material.clone();
  Object.assign(copia, { transparent: true, colorWrite: true, depthWrite: false });
  copia.onBeforeCompile = (programa) => {
    programa.uniforms.fuerza = fuerza;
    const borde = material.isMeshBasicMaterial ? '0.5' : 'pow(1.0 - abs(dot(normalize(vViewPosition), normalize(normal))), 1.5)';
    programa.fragmentShader = `uniform float fuerza;\n${programa.fragmentShader.replace('#include <opaque_fragment>', `
      float borde = ${borde};
      outgoingLight = mix(outgoingLight, vec3(0.55, 0.9, 1.15), 0.5 + 0.4 * borde);
      diffuseColor.a = fuerza * mix(0.66, 1.0, borde);
      #include <opaque_fragment>`)}`;
  };
  copia.customProgramCacheKey = () => `fantasma${material.type}`;
  return copia;
}

export class FantasmaDibujado {
  grupo = new T.Group();
  #fuerza = { value: 1 };
  #levantarse = new Levantarse();
  #estado = Ciclista.quieto();
  #vuelo = 0; // el de la coleta, que no va en el estado
  #antes = null; // los metros que llevaba, para mover las ruedas
  #piezas = []; // [la del muñeco, las del fantasma]

  /** @param muneco el ciclista del que se copia */
  constructor(muneco) {
    this.muneco = muneco;
    this.grupo.visible = false;
    const copias = new Map();
    muneco.grupo.traverse((pieza) => {
      const { material, geometry } = pieza;
      // La línea de tinta, en transparente, solo ensucia
      if (!pieza.isMesh || material.side === T.BackSide) return;
      if (!copias.has(material)) copias.set(material, enFantasma(material, this.#fuerza));
      const suyas = [tapon, copias.get(material)].map((m, i) => {
        const malla = new T.Mesh(geometry, m);
        malla.matrixAutoUpdate = false;
        malla.frustumCulled = false;
        malla.renderOrder = i + 1;
        return malla;
      });
      this.grupo.add(...suyas);
      this.#piezas.push([pieza, suyas]);
    });
  }

  /**
   * @param sitio metro del recorrido en el que va
   * @param datos {{ metros, velocidad, vatios, cadencia, ftp }} los de aquel día en ese momento
   * @param ojo dónde está la cámara
   */
  mover(dt, recorrido, sitio, { metros, velocidad, vatios, cadencia, ftp }, ojo) {
    const p = recorrido.punto(sitio);
    const { muneco } = this;
    const { grupo, bici, coleta, estado } = muneco;
    const [ancho, vuelo] = [bici.scale.x, coleta?.vuelo];
    muneco.estado = this.#estado;
    bici.scale.x = 1;
    if (coleta) coleta.vuelo = this.#vuelo;

    grupo.position.set(...recorrido.junto(sitio, LADO));
    const inclinacion = T.MathUtils.clamp(Math.atan((velocidad ** 2 * p.curvatura) / 9.81), -0.5, 0.5);
    grupo.rotation.set(-Math.atan(p.pendiente / 100), p.rumbo, -inclinacion);
    const andado = this.#antes === null ? 0 : Math.min(5, Math.max(0, metros - this.#antes));
    this.#antes = metros;
    muneco.mover(dt, { metros: andado, cadencia, vatios, dePie: this.#levantarse.mirar(dt, vatios, cadencia, ftp), giro: T.MathUtils.clamp(p.curvatura * 21, -1, 1) });
    grupo.updateMatrixWorld(true);
    for (const [pieza, suyas] of this.#piezas) for (const malla of suyas) malla.matrix.copy(pieza.matrixWorld);
    this.grupo.visible = true;
    this.grupo.updateMatrixWorld(true);
    this.#fuerza.value = T.MathUtils.smoothstep(ojo.distanceTo(grupo.position), PEGADO, APARTADO);

    muneco.estado = estado;
    bici.scale.x = ancho;
    if (coleta) [this.#vuelo, coleta.vuelo] = [coleta.vuelo, vuelo];
  }
}
