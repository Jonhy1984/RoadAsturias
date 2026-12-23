// El fantasma: el muñeco de quien rueda, en transparente y azulado, un metro a su izquierda.
import * as T from '../terceros/three.module.min.js';
import { Levantarse } from '../fisica/levantarse.js';

const LADO = -1.15; // metros a la derecha del ciclista: negativo, hacia el centro de la carretera
const [PEGADO, APARTADO] = [1.6, 4]; // metros a la cámara entre los que se va borrando, para no taparlo todo al pasar

/** Tapa lo suyo de detrás sin pintar nada: si no, se le verían los huesos por dentro. */
const molde = new T.MeshBasicMaterial({ colorWrite: false, transparent: true, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2 });

/** Una copia del material, desteñida hacia el azul y con el borde más claro. */
function enFantasma(material, fuerza) {
  const copia = material.clone();
  Object.assign(copia, { transparent: true, depthWrite: false });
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
  #fuerza = { value: 1 };
  #levantarse = new Levantarse();
  #antes = null; // los metros que llevaba, para mover las ruedas

  /** @param muneco un ciclista solo para él; cual, el 1 o el 2 */
  constructor(muneco, cual) {
    Object.assign(this, { muneco, cual, grupo: muneco.grupo });
    this.grupo.rotation.order = 'YXZ';
    const copias = new Map();
    const mallas = [];
    this.grupo.traverse((o) => { if (o.isMesh) mallas.push(o); });
    for (const malla of mallas) {
      const { material } = malla;
      malla.castShadow = malla.receiveShadow = false;
      // La línea de tinta, en transparente, solo ensucia
      if (material.side === T.BackSide) { malla.visible = false; continue; }
      if (!copias.has(material)) copias.set(material, enFantasma(material, this.#fuerza));
      malla.material = copias.get(material);
      malla.renderOrder = 2;
      const tapa = new T.Mesh(malla.geometry, molde);
      tapa.renderOrder = 1;
      malla.add(tapa);
    }
  }

  /**
   * @param sitio metro del recorrido en el que va
   * @param datos {{ metros, velocidad, vatios, cadencia, ftp }} los de aquel día en ese momento
   * @param ojo dónde está la cámara
   */
  mover(dt, recorrido, sitio, { metros, velocidad, vatios, cadencia, ftp }, ojo) {
    const p = recorrido.punto(sitio);
    const { grupo } = this;
    grupo.visible = true;
    grupo.position.set(...recorrido.junto(sitio, LADO));
    const inclinacion = T.MathUtils.clamp(Math.atan((velocidad ** 2 * p.curvatura) / 9.81), -0.5, 0.5);
    grupo.rotation.set(-Math.atan(p.pendiente / 100), p.rumbo, -inclinacion);
    const andado = this.#antes === null ? 0 : Math.min(5, Math.max(0, metros - this.#antes));
    this.#antes = metros;
    this.muneco.mover(dt, { metros: andado, cadencia, vatios, dePie: this.#levantarse.mirar(dt, vatios, cadencia, ftp), giro: T.MathUtils.clamp(p.curvatura * 21, -1, 1) });
    this.#fuerza.value = T.MathUtils.smoothstep(ojo.distanceTo(grupo.position), PEGADO, APARTADO);
  }
}
