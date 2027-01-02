// El ciclista, con la luz de la demo: le llegan las sombras de los árboles, el filo de luz y el reflejo del cielo que haya.
import * as T from '../../js/terceros/three.module.min.js';
import { HORNO, LUCES, VIVA } from './glsl.js';
import { cargarJinete, Jinete } from './jinete.js';

/** Lo que se refleja en el barniz: el cielo de ese momento, y debajo asfalto y prau. */
function crearReflejos(pintor, panorama) {
  const sala = new T.Scene();
  sala.add(new T.Mesh(new T.SphereGeometry(10, 24, 16), new T.ShaderMaterial({ uniforms: { panorama: { value: panorama } }, side: T.BackSide, vertexShader: 'varying vec3 v; void main() { v = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec3 v; uniform sampler2D panorama; void main() { vec3 d = normalize(v); float y = max(d.y, 0.03); vec3 c = textureLod(panorama, d.xz / (1.0 + y) * 0.5 + 0.5, 0.0).rgb; c = min(c * c * 4.6, 2.5); gl_FragColor = vec4(mix(vec3(0.11, 0.12, 0.075), c, smoothstep(-0.05, 0.08, d.y)), 1.0); }' })));
  const taller = new T.PMREMGenerator(pintor);
  const { texture } = taller.fromScene(sala, 0.03);
  taller.dispose();
  return texture;
}

export class Ciclista {
  grupo = new T.Group();
  calidad = 'top';
  pie = { value: 0 };
  sombras = [];
  #vestidos = new Set();
  #reflejos = new Map();

  constructor(modelo, pintor, materiales, escenaSombras) {
    Object.assign(this, { materiales, pintor });
    this.grupo.rotation.order = 'YXZ';
    this.quien = new Jinete(modelo);
    this.grupo.add(this.quien.grupo);
    const { sombra } = this.quien;
    sombra.material = new T.ShaderMaterial({ side: T.DoubleSide, vertexShader: '#include <common>\n#include <skinning_pars_vertex>\nvoid main() {\n#include <skinbase_vertex>\n#include <begin_vertex>\n#include <skinning_vertex>\n#include <project_vertex>\n}', fragmentShader: 'void main() { gl_FragColor = vec4(1.0); }' });
    sombra.matrixAutoUpdate = false;
    sombra.matrixWorldAutoUpdate = false;
    sombra.matrixWorld = this.quien.grupo.matrixWorld;
    this.sombras = [sombra];
    escenaSombras.add(sombra);
  }

  /** A un material de three.js le suma la sombra de los árboles, la horneada y el filo de luz. */
  #alumbrar(m) {
    if (this.#vestidos.has(m)) return;
    this.#vestidos.add(m);
    const { u } = this.materiales;
    const antes = m.onBeforeCompile;
    m.onBeforeCompile = (p, pintor) => {
      antes.call(m, p, pintor);
      Object.assign(p.uniforms, u, { pie: this.pie });
      p.vertexShader = `varying vec3 enMundo;\n${p.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nenMundo = (modelMatrix * vec4(transformed, 1.0)).xyz;')}`;
      p.fragmentShader = `varying vec3 enMundo; uniform float pie;\n${HORNO}${VIVA}${LUCES}${p.fragmentShader
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
          float solAqui = sombraViva(enMundo + solDir * 0.035);
          #ifdef HORNEADA
            solAqui *= SOL_HORNEADO(mirarHorno(enCapa(enMundo.xz - solDir.xz * max(enMundo.y - pie, 0.0) / solDir.y)));
          #endif
          reflectedLight.directDiffuse *= solAqui; reflectedLight.directSpecular *= solAqui;
          #ifdef TUNEL
            int cualT; float bajoT = enTunel(enMundo, cualT); solAqui *= 1.0 - bajoT; vec3 nT = inverseTransformDirection(normal, viewMatrix);
            reflectedLight.directDiffuse *= 1.0 - bajoT; reflectedLight.directSpecular *= 1.0 - bajoT; reflectedLight.indirectDiffuse *= 1.0 - 0.93 * bajoT; reflectedLight.indirectSpecular *= 1.0 - 0.9 * bajoT;
            if (bajoT > 0.0) reflectedLight.directDiffuse += diffuseColor.rgb * (deLamparas(enMundo, nT, cualT) + 0.03) * bajoT;
          #endif
          #ifdef NOCHE
            reflectedLight.directDiffuse += diffuseColor.rgb * deNoche(enMundo, inverseTransformDirection(normal, viewMatrix));
          #endif
          #ifdef USE_CLEARCOAT
            clearcoatSpecularDirect *= solAqui;
          #endif
          #ifdef USE_SHEEN
            sheenSpecularDirect *= solAqui;
          #endif`)
        .replace('#include <opaque_fragment>', `
          #ifdef TUNEL
            #define BAJO_T bajoT
          #else
            #define BAJO_T 0.0
          #endif
          #ifdef BORDE
            { vec3 mira = normalize(cameraPosition - enMundo); float b = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 2.6);
              outgoingLight += (cieloLuz * 0.4 * (1.0 - BAJO_T) + solColor * solAqui * pow(max(dot(-mira, solDir), 0.0), 2.0) * 0.8) * b * 0.25; }
          #endif
          #include <opaque_fragment>`)}`;
    };
    this.materiales.apuntar(m, ['HORNEADA', 'SUAVE', 'BORDE', 'TELA', 'TUNEL', 'NOCHE']);
  }

  /** Lo que se refleja en gafas, casco y bici. @param clave para no repetir los ya hechos; fuerza: lo que alumbra ese cielo */
  reflejar(clave, panorama, fuerza = 0.6) {
    if (!this.#reflejos.has(clave)) this.#reflejos.set(clave, crearReflejos(this.pintor, panorama));
    this.reflejo = { envMap: this.#reflejos.get(clave), envMapIntensity: fuerza };
    for (const m of this.#vestidos) Object.assign(m, this.reflejo);
  }

  /** Cuánto luce ese reflejo: de noche, casi nada. */
  brillar(fuerza) {
    if (!this.reflejo || Math.abs(this.reflejo.envMapIntensity - fuerza) < 0.004) return;
    this.reflejo.envMapIntensity = fuerza;
    for (const m of this.#vestidos) m.envMapIntensity = fuerza;
  }

  /** @param calidad 'top', 'media' o 'cutre' */
  elegir(calidad) {
    this.calidad = calidad;
    this.quien.vestir(calidad, (m) => { Object.assign(m, this.reflejo); this.#alumbrar(m); });
    this.quien.verDesdeDentro(this.dentro);
    this.grupo.updateMatrixWorld(true);
  }

  dentro = false;
  verDesdeDentro(si) { this.dentro = si; this.quien.verDesdeDentro(si); }
  mover(dt, datos) { this.quien.mover(dt, datos); }
  alejar(d) { this.quien.alejar(d); }
}
export { cargarJinete };
