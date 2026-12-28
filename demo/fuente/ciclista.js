// El ciclista del juego, con la luz de la demo: le llegan las sombras de los árboles y el filo de luz.
import * as T from '../../js/terceros/three.module.min.js';
import { crearMuneco } from '../../js/dibujo/munecos.js';
import { HORNO, LUCES, VIVA } from './glsl.js';
import { deSombra } from './horno.js';

/** Lo que se refleja en el barniz: cielo arriba y prau abajo. */
function crearReflejos(pintor) {
  const sala = new T.Scene();
  const bola = new T.SphereGeometry(10, 24, 16);
  const [arriba, abajo, colores] = [new T.Color('#a9cfee'), new T.Color('#5d7a35'), []];
  const { position } = bola.attributes;
  for (let i = 0; i < position.count; i += 1) colores.push(...abajo.clone().lerp(arriba, T.MathUtils.smoothstep(position.getY(i), -2, 2)));
  bola.setAttribute('color', new T.Float32BufferAttribute(colores, 3));
  sala.add(new T.Mesh(bola, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })));
  const taller = new T.PMREMGenerator(pintor);
  const { texture } = taller.fromScene(sala, 0.03);
  taller.dispose();
  return texture;
}

export function crearCiclista(modelo, pintor, materiales) {
  const ciclista = crearMuneco(modelo, 1);
  ciclista.barnizar(crearReflejos(pintor));
  ciclista.grupo.rotation.order = 'YXZ';
  const { u } = materiales;
  const pie = { value: 0 };
  const alCompilar = (p) => {
    Object.assign(p.uniforms, u, { pie });
    p.vertexShader = `varying vec3 enMundo;\n${p.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nenMundo = (modelMatrix * vec4(transformed, 1.0)).xyz;')}`;
    p.fragmentShader = `varying vec3 enMundo; uniform float pie;\n${HORNO}${VIVA}${LUCES}${p.fragmentShader
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        float solAqui = sombraViva(enMundo + solDir * 0.015);
        #ifdef HORNEADA
          solAqui *= SOL_HORNEADO(mirarHorno(enCapa(enMundo.xz - solDir.xz * max(enMundo.y - pie, 0.0) / solDir.y)));
        #endif
        reflectedLight.directDiffuse *= solAqui; reflectedLight.directSpecular *= solAqui;`)
      .replace('#include <opaque_fragment>', `
        #ifdef BORDE
          { vec3 mira = normalize(cameraPosition - enMundo); float b = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 2.6);
            outgoingLight += (cieloLuz * 0.4 + solColor * solAqui * pow(max(dot(-mira, solDir), 0.0), 2.0) * 0.8) * b * 0.8; }
        #endif
        #include <opaque_fragment>`)}`;
  };
  const vestidos = new Set();
  const sombras = [];
  const oscuro = deSombra(false);
  ciclista.grupo.updateMatrixWorld(true);
  ciclista.grupo.traverse((o) => {
    if (!o.isMesh) return;
    for (const m of [o.material].flat()) {
      if (vestidos.has(m) || !(m.isMeshStandardMaterial || m.isMeshLambertMaterial || m.isMeshToonMaterial)) continue;
      vestidos.add(m);
      m.onBeforeCompile = alCompilar;
      materiales.apuntar(m);
    }
    if (!o.castShadow) return;
    const s = new T.Mesh(o.geometry, oscuro);
    s.matrixAutoUpdate = false;
    s.matrixWorldAutoUpdate = false;
    s.matrixWorld = o.matrixWorld;
    s.frustumCulled = false;
    sombras.push(s);
  });
  return { ciclista, sombras, pie };
}
