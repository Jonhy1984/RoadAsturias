// Los ciclistas de la demo, con la luz de la demo: el de madera del juego y el nuevo, en semirrealista o realista. Les llegan las sombras de los árboles y el filo de luz.
import * as T from '../../js/terceros/three.module.min.js';
import { crearMuneco } from '../../js/dibujo/munecos.js';
import { HORNO, LUCES, VIVA } from './glsl.js';
import { deSombra } from './horno.js';
import { cargarJinete, Jinete } from './jinete.js';

/** Lo que se refleja en el barniz: cielo arriba y prau abajo. */
function crearReflejos(pintor, cielo = null) {
  const sala = new T.Scene();
  const bola = new T.SphereGeometry(10, 24, 16);
  const [arriba, abajo, colores] = [new T.Color('#a9cfee'), new T.Color('#5d7a35'), []];
  const { position } = bola.attributes;
  for (let i = 0; i < position.count; i += 1) colores.push(...abajo.clone().lerp(arriba, T.MathUtils.smoothstep(position.getY(i), -2, 2)));
  bola.setAttribute('color', new T.Float32BufferAttribute(colores, 3));
  sala.add(new T.Mesh(bola, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })));
  if (cielo) {
    // El cielo que se ve, y debajo asfalto y prau
    const { uniforms } = cielo;
    sala.clear();
    sala.add(new T.Mesh(bola, new T.ShaderMaterial({ uniforms, side: T.BackSide, vertexShader: 'varying vec3 v; void main() { v = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: `varying vec3 v; uniform sampler2D panorama; void main() { vec3 d = normalize(v); float y = max(d.y, 0.03); vec3 c = textureLod(panorama, d.xz / (1.0 + y) * 0.5 + 0.5, 0.0).rgb; c = min(c * c * 4.6, 2.5); gl_FragColor = vec4(mix(vec3(0.11, 0.12, 0.075), c, smoothstep(-0.05, 0.08, d.y)), 1.0); }` })));
  }
  const taller = new T.PMREMGenerator(pintor);
  const { texture } = taller.fromScene(sala, 0.03);
  taller.dispose();
  return texture;
}

/** Los tres ciclistas en un solo grupo: se ve uno. El nuevo se descarga la primera vez que se pide. */
export class Ciclistas {
  grupo = new T.Group();
  estilo = 'madera';
  calidad = 'alta';
  pie = { value: 0 };
  sombras = [];
  #vestidos = new Set();
  #llega = null;
  #nuevos = new Set();

  constructor(modelo, pintor, materiales, escenaSombras) {
    Object.assign(this, { materiales, escenaSombras, pintor, reflejos: crearReflejos(pintor) });
    this.grupo.rotation.order = 'YXZ';
    const madera = crearMuneco(modelo, 1);
    madera.barnizar(this.reflejos);
    this.madera = madera;
    this.quien = madera;
    this.grupo.add(madera.grupo);
    madera.grupo.updateMatrixWorld(true);
    const oscuro = deSombra(false);
    this.sombrasMadera = [];
    madera.grupo.traverse((o) => {
      if (!o.isMesh) return;
      for (const m of [o.material].flat()) if (m.isMeshStandardMaterial || m.isMeshLambertMaterial || m.isMeshToonMaterial) this.#alumbrar(m);
      if (!o.castShadow) return;
      const s = new T.Mesh(o.geometry, oscuro);
      s.matrixAutoUpdate = false;
      s.matrixWorldAutoUpdate = false;
      s.matrixWorld = o.matrixWorld;
      s.frustumCulled = false;
      this.sombrasMadera.push(s);
    });
    this.#darSombra(this.sombrasMadera);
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
          float solAqui = sombraViva(enMundo + solDir * ${m.userData.margen ?? '0.015'});
          #ifdef HORNEADA
            solAqui *= SOL_HORNEADO(mirarHorno(enCapa(enMundo.xz - solDir.xz * max(enMundo.y - pie, 0.0) / solDir.y)));
          #endif
          reflectedLight.directDiffuse *= solAqui; reflectedLight.directSpecular *= solAqui;
          #ifdef USE_CLEARCOAT
            clearcoatSpecularDirect *= solAqui;
          #endif
          #ifdef USE_SHEEN
            sheenSpecularDirect *= solAqui;
          #endif`)
        .replace('#include <opaque_fragment>', `
          #ifdef BORDE
            { vec3 mira = normalize(cameraPosition - enMundo); float b = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 2.6);
              outgoingLight += (cieloLuz * 0.4 + solColor * solAqui * pow(max(dot(-mira, solDir), 0.0), 2.0) * 0.8) * b * ${m.userData.filo ?? '0.8'}; }
          #endif
          #include <opaque_fragment>`)}`;
    };
    this.materiales.apuntar(m);
  }

  #darSombra(lista) {
    this.escenaSombras.remove(...this.sombras);
    this.sombras = lista;
    this.escenaSombras.add(...lista);
  }

  /** El nuevo se descarga la primera vez que hace falta. */
  traer() {
    this.#llega ??= cargarJinete('modelos/').then((modelo) => { this.nuevo = new Jinete(modelo); }).catch((e) => { this.#llega = null; throw e; });
    return this.#llega;
  }

  /** Lo que se refleja en gafas, casco y bici. @param cielo la bola del cielo de verdad, o null para el de siempre */
  reflejar(cielo) {
    if (cielo && !this.reflejosReales) this.reflejosReales = crearReflejos(this.pintor, cielo.material);
    for (const m of this.#nuevos) { m.envMap = cielo ? this.reflejosReales : this.reflejos; m.needsUpdate = true; }
  }

  /** Para los que no son el de madera, antes hay que esperar a traer(). */
  elegir(estilo, calidad = this.calidad) {
    Object.assign(this, { estilo, calidad });
    if (estilo !== 'madera') {
      this.nuevo.vestir(estilo, calidad, (m) => {
        Object.assign(m.userData, { margen: '0.035', filo: estilo === 'semi' ? '0.8' : '0.25' });
        Object.assign(m, { envMap: this.reflejos, envMapIntensity: estilo === 'semi' ? 0.55 : 0.6 });
        this.#nuevos.add(m);
        this.#alumbrar(m);
      });
      const { sombra } = this.nuevo;
      if (!sombra.userData.lista) {
        sombra.userData.lista = true;
        sombra.material = new T.ShaderMaterial({ side: T.DoubleSide, vertexShader: '#include <common>\n#include <skinning_pars_vertex>\nvoid main() {\n#include <skinbase_vertex>\n#include <begin_vertex>\n#include <skinning_vertex>\n#include <project_vertex>\n}', fragmentShader: 'void main() { gl_FragColor = vec4(1.0); }' });
        sombra.matrixAutoUpdate = false;
        sombra.matrixWorldAutoUpdate = false;
        sombra.matrixWorld = this.nuevo.grupo.matrixWorld;
      }
    }
    this.quien = estilo === 'madera' ? this.madera : this.nuevo;
    this.grupo.clear();
    this.grupo.add(this.quien.grupo);
    this.#darSombra(estilo === 'madera' ? this.sombrasMadera : [this.nuevo.sombra]);
    this.quien.verDesdeDentro(this.dentro);
    this.grupo.updateMatrixWorld(true);
  }

  dentro = false;
  verDesdeDentro(si) { this.dentro = si; this.quien.verDesdeDentro(si); }
  mover(dt, datos) { this.quien.mover(dt, datos); }
  alejar(d) { this.quien.alejar?.(d); }
}
