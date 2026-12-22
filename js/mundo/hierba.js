// La hierba del prau, mata a mata, y sus flores. Solo se dibuja la que queda cerca del ciclista.
import * as T from '../terceros/three.module.min.js';
import { bola, en, geometria, juntar } from '../dibujo/piezas.js';
import { iluminar } from './ambiente.js';
import { junto, VUELTA } from './pista.js';

const TROZOS = 20;
const MATAS = 1000;
const FLORES = 34;
const ALCANCE = 46;
const PRINCIPIO = 1.3; // metros hacia dentro desde la línea negra: donde acaba la banda azul

const azar = (a, b) => { const s = Math.sin(a * 91.7 + b * 263.3) * 43758.5453; return s - Math.floor(s); };

/** Una mata: siete briznas, oscuras abajo y claras en la punta. Miran arriba para llevar la misma luz que el suelo. */
function crearMata() {
  const [posiciones, normales, colores] = [[], [], []];
  const abajo = new T.Color('#3f8a34');
  const puntas = ['#86c24a', '#6fb144', '#9acb55'].map((c) => new T.Color(c));
  for (let i = 0; i < 7; i += 1) {
    const a = i * 0.95;
    const [cx, cz] = [Math.cos(i * 2.1) * 0.13, Math.sin(i * 2.1) * 0.13];
    const alto = 0.2 + azar(i, 1) * 0.14;
    const cae = 0.06 + azar(i, 2) * 0.09;
    const punta = puntas[i % 3];
    posiciones.push(cx - Math.cos(a) * 0.022, 0, cz - Math.sin(a) * 0.022, cx + Math.cos(a) * 0.022, 0, cz + Math.sin(a) * 0.022, cx - Math.sin(a) * cae, alto, cz + Math.cos(a) * cae);
    for (const c of [abajo, abajo, punta]) { normales.push(0, 1, 0); colores.push(c.r, c.g, c.b); }
  }
  return geometria(posiciones, normales, colores);
}

const crearFlor = () => juntar([
  bola(0.035, '#ffd23f', en(0, 0.3, 0), 5), bola(0.03, '#ffd23f', en(0.1, 0.23, 0.05), 5), bola(0.03, '#fffdf6', en(-0.08, 0.26, 0.09), 5),
]);

export function crearHierba(luz) {
  const reloj = { value: 0 };
  const material = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
  material.onBeforeCompile = (programa) => {
    programa.uniforms.reloj = reloj;
    // Las normales no se dan la vuelta por detrás: la hierba lleva la luz del suelo
    programa.fragmentShader = programa.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;');
    programa.vertexShader = `uniform float reloj;\n${programa.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vec3 raiz = instanceMatrix[3].xyz;
      // Se mece con el aire y encoge a lo lejos, para que no aparezca de golpe
      transformed.xz += vec2(0.35, 0.2) * position.y * sin(reloj * 1.8 + raiz.x * 0.35 + raiz.z * 0.22) * 0.5;
      transformed *= 1.0 - smoothstep(${(ALCANCE - 20).toFixed(1)}, ${(ALCANCE - 4).toFixed(1)}, distance(raiz.xz, cameraPosition.xz));`)}`;
  };
  material.customProgramCacheKey = () => 'hierba';
  iluminar(material, luz);
  const grupo = new T.Group();
  const [mata, flor] = [crearMata(), crearFlor()];
  const trozos = [];
  const largo = VUELTA / TROZOS;
  for (let n = 0; n < TROZOS; n += 1) {
    const plantar = (forma, cuantas, semilla) => {
      const matas = new T.InstancedMesh(forma, material, cuantas);
      for (let i = 0; i < cuantas; i += 1) {
        const lado = -PRINCIPIO - 0.12 - azar(i, semilla + 1) ** 1.7 * 13;
        const [x, , z] = junto((n + azar(i, semilla)) * largo, lado);
        const t = 0.75 + azar(i, semilla + 2) * 0.75;
        matas.setMatrixAt(i, en(x, -0.01, z, { gy: azar(i, semilla + 3) * 6.3, sx: t, sy: t, sz: t }));
      }
      matas.computeBoundingSphere();
      grupo.add(matas);
      return matas;
    };
    const [x, , z] = junto((n + 0.5) * largo, -6);
    trozos.push({ x, z, piezas: [plantar(mata, MATAS, n * 10), plantar(flor, FLORES, n * 10 + 5)] });
  }
  function mover(dt, ciclista) {
    reloj.value += dt;
    for (const { x, z, piezas } of trozos) {
      const cerca = Math.hypot(x - ciclista.x, z - ciclista.z) < ALCANCE + 6;
      for (const p of piezas) p.visible = cerca;
    }
  }
  return { grupo, mover };
}
