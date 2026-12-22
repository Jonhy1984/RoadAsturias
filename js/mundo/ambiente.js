// El día y la noche del velódromo: el color del cielo, las luces y el mapa que dice cuánta luz cae en cada sitio.
import * as T from '../terceros/three.module.min.js';
import { junto, VUELTA } from './pista.js';

const color = (tono, fuerza = 1) => new T.Color(tono).multiplyScalar(fuerza);

export const AMBIENTES = {
  // Película de animación: sol bajo de tarde, sombras largas y montes entre bruma
  dia: {
    sol: { desde: new T.Vector3(0.42, 0.44, 0.79).normalize(), color: '#ffd9a0', fuerza: 3.3 },
    cielo: { arriba: '#b4d2f5', abajo: '#a08a5a', fuerza: 1.75 },
    contraluces: [['#ffb877', 0.3, [-6, 3, -1]], ['#bcd4ff', 0.9, [1.5, 4, -6]]],
    niebla: ['#c3cbe0', 0.0026],
    luz: { fuerza: 1, minimo: 0.5 },
    brillo: 0.42,
    revelado: { umbral: 1.15, resplandor: 0.32, exposicion: 0.96, color: 1.22, calido: 0.8, bordes: 0.2 },
  },
  // Noche con neón: casi todo a oscuras menos la pista, y dos contraluces de color
  noche: {
    sol: { desde: new T.Vector3(-0.35, 0.82, 0.45).normalize(), color: '#fff0d8', fuerza: 0.9 },
    cielo: { arriba: '#c9ccff', abajo: '#7a5fa8', fuerza: 1.15 },
    contraluces: [['#ff2f8a', 1.5, [-6, 3.5, 2]], ['#3ff0dc', 1.3, [6, 3, -2]]],
    niebla: ['#2a1650', 0.0034],
    luz: { fuerza: 2.1, minimo: 0.8 },
    brillo: 0.8,
    revelado: { umbral: 1.05, resplandor: 1.05, exposicion: 1.05, color: 1.08, calido: 0, bordes: 0.42 },
  },
};

// ---------- El mapa de luz: el velódromo visto desde arriba ----------

const ANCHO_MAPA = 160;
const LARGO_MAPA = 200;

/** Los mandos del mapa, comunes a todo lo que ilumina. */
export const crearLuz = () => ({ mapaLuz: { value: null }, fuerzaLuz: { value: 1 }, minimoLuz: { value: 0 } });

/** Hace que un material mire el mapa de luz del sitio donde está. Los juguetes nunca se quedan a oscuras del todo. */
export function iluminar(material, luz, juguete = false) {
  if (material.userData.iluminado) return material;
  material.userData.iluminado = true;
  const clave = `${material.customProgramCacheKey()}|luz${juguete}`;
  const antes = material.onBeforeCompile;
  material.onBeforeCompile = (programa, pintor) => {
    antes.call(material, programa, pintor);
    Object.assign(programa.uniforms, luz);
    programa.vertexShader = `varying vec2 enMapa;\n${programa.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      vec4 sitioMapa = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
        sitioMapa = instanceMatrix * sitioMapa;
      #endif
      sitioMapa = modelMatrix * sitioMapa;
      enMapa = vec2(sitioMapa.x / ${ANCHO_MAPA}.0 + 0.5, 0.5 - sitioMapa.z / ${LARGO_MAPA}.0);`)}`;
    programa.fragmentShader = `varying vec2 enMapa;\nuniform sampler2D mapaLuz;\nuniform float fuerzaLuz;\nuniform float minimoLuz;\n${programa.fragmentShader.replace(
      '#include <opaque_fragment>',
      `outgoingLight *= max(texture2D(mapaLuz, enMapa).rgb * fuerzaLuz, vec3(${juguete ? 'minimoLuz' : '0.0'}));\n#include <opaque_fragment>`,
    )}`;
  };
  material.customProgramCacheKey = () => clave;
  return material;
}

/** Las sombras largas de lo que no se mueve. Se calculan una sola vez, mirando desde arriba. */
export function hornearSombras(pintor, reciben, tapan, sol) {
  const escena = new T.Scene();
  escena.background = new T.Color(1, 1, 1);
  const enSombra = new T.ShadowMaterial({ color: new T.Color(0.40, 0.45, 0.62), side: T.DoubleSide, opacity: 1 });
  const fantasma = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: T.DoubleSide });
  const copiar = (objeto, material) => {
    const copia = objeto.isInstancedMesh ? new T.InstancedMesh(objeto.geometry, material, objeto.count) : new T.Mesh(objeto.geometry, material);
    if (objeto.isInstancedMesh) copia.instanceMatrix = objeto.instanceMatrix;
    objeto.updateWorldMatrix(true, false);
    copia.matrixAutoUpdate = false;
    copia.matrix.copy(objeto.matrixWorld);
    copia.frustumCulled = false;
    escena.add(copia);
    return copia;
  };
  for (const o of reciben) copiar(o, enSombra).receiveShadow = true;
  for (const raiz of tapan) raiz.traverse((o) => { if (o.isMesh && !o.material.transparent) copiar(o, fantasma).castShadow = true; });
  const foco = new T.DirectionalLight('#ffffff', 1);
  foco.position.copy(sol).multiplyScalar(150);
  foco.castShadow = true;
  foco.shadow.mapSize.set(4096, 4096);
  foco.shadow.bias = -0.0004;
  foco.shadow.normalBias = 0.06;
  Object.assign(foco.shadow.camera, { left: -75, right: 75, top: 75, bottom: -75, near: 1, far: 320 });
  escena.add(foco, foco.target);
  const arriba = new T.OrthographicCamera(-ANCHO_MAPA / 2, ANCHO_MAPA / 2, LARGO_MAPA / 2, -LARGO_MAPA / 2, 1, 200);
  arriba.position.set(0, 100, 0);
  arriba.up.set(0, 0, -1);
  arriba.lookAt(0, 0, 0);
  const destino = new T.WebGLRenderTarget(2048, 2048, { generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter });
  const anterior = pintor.getRenderTarget();
  pintor.setRenderTarget(destino);
  pintor.render(escena, arriba);
  pintor.setRenderTarget(anterior);
  foco.shadow.dispose();
  enSombra.dispose();
  fantasma.dispose();
  return destino.texture;
}

/** Los charcos de luz de la noche: focos cálidos en la madera, rosa por dentro y turquesa junto a la valla. */
export function pintarNoche() {
  const lienzo = document.createElement('canvas');
  const escala = 6.4;
  lienzo.width = ANCHO_MAPA * escala;
  lienzo.height = LARGO_MAPA * escala;
  const l = lienzo.getContext('2d');
  l.fillStyle = '#2f2e5e';
  l.fillRect(0, 0, lienzo.width, lienzo.height);
  l.setTransform(escala, 0, 0, escala, lienzo.width / 2, lienzo.height / 2);
  l.globalCompositeOperation = 'lighter';
  // Cada tira de neón se pinta en varias pasadas, de ancha y floja a estrecha y fuerte
  const tira = (lado, ancho, tono) => {
    l.strokeStyle = tono;
    for (let k = 1; k <= 6; k += 1) {
      l.lineWidth = (ancho * k) / 6;
      l.beginPath();
      for (let s = 0; s <= VUELTA; s += 1) {
        const [x, , z] = junto(s, lado);
        if (s) l.lineTo(x, z); else l.moveTo(x, z);
      }
      l.stroke();
    }
  };
  const charco = (x, z, radio, tono, fuerza) => {
    const [r, g, b] = tono;
    const mancha = l.createRadialGradient(x, z, 0, x, z, radio);
    mancha.addColorStop(0, `rgba(${r},${g},${b},${fuerza})`);
    mancha.addColorStop(0.55, `rgba(${r},${g},${b},${fuerza * 0.55})`);
    mancha.addColorStop(1, `rgba(${r},${g},${b},0)`);
    l.fillStyle = mancha;
    l.fillRect(x - radio, z - radio, radio * 2, radio * 2);
  };
  tira(2.4, 9, 'rgba(255,225,190,.045)');
  tira(-1.2, 5.5, 'rgba(255,36,140,.075)');
  tira(6.4, 4, 'rgba(40,235,215,.06)');
  tira(11, 7, 'rgba(120,70,255,.05)');
  for (let s = 0; s < VUELTA; s += VUELTA / 14) {
    const [x, , z] = junto(s, 2.2);
    charco(x, z, 9, [255, 232, 200], 0.42);
  }
  charco(3, 26, 13, [255, 190, 110], 0.5); // el hórreo
  for (const [x, z, tono] of [[-9, 14, [255, 70, 170]], [-12, -10, [70, 240, 225]], [7, 4, [120, 110, 255]], [9, -24, [255, 70, 170]], [-5, -31, [70, 240, 225]]]) charco(x, z, 12, tono, 0.4);
  const textura = new T.CanvasTexture(lienzo);
  textura.colorSpace = T.SRGBColorSpace;
  return textura;
}

// ---------- El cielo ----------

const RUIDO = `
  float azar(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float ruido(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(azar(i), azar(i + vec2(1, 0)), f.x), mix(azar(i + vec2(0, 1)), azar(i + vec2(1, 1)), f.x), f.y);
  }
  float nubes(vec2 p) { float a = 0.0, k = 0.5; for (int i = 0; i < 5; i++) { a += ruido(p) * k; p *= 2.1; k *= 0.5; } return a; }`;

const PINTURA_CIELO = {
  dia: `
    c = tramos(vec3(1.0, 0.76, 0.42), vec3(1.0, 0.58, 0.27), vec3(0.21, 0.48, 0.72), vec3(0.05, 0.21, 0.53), y);
    // Las nubes van en un techo plano: así se aprietan hacia el horizonte y no se ve costura
    vec2 q = d.xz / (y + 0.16) * 0.9;
    float n = smoothstep(0.50, 0.72, nubes(q + 3.0)) * smoothstep(0.03, 0.14, y);
    c = mix(c, mix(vec3(1.0, 0.51, 0.27), vec3(1.0, 0.89, 0.75), smoothstep(0.45, 0.75, nubes(q * 2.0 + 9.0))), n * 0.85);
    c += vec3(1.0, 0.35, 0.07) * pow(a, 6.0) * 0.28 + vec3(1.0, 0.6, 0.3) * pow(a, 60.0) * 1.1 + vec3(1.0, 0.8, 0.45) * smoothstep(0.9988, 0.9994, a) * 5.0;`,
  noche: `
    c = tramos(vec3(0.15, 0.025, 0.20), vec3(0.03, 0.012, 0.10), vec3(0.005, 0.007, 0.035), vec3(0.002, 0.003, 0.010), y);
    // Cortinas de luz del norte, para que el cielo no sea un agujero negro
    vec2 e = normalize(d.xz + 0.0001);
    float cortina = nubes(e * 4.0 + 2.0) * nubes(vec2(dot(e, vec2(9.0, 5.0)), y * 1.5));
    c += vec3(0.01, 0.40, 0.34) * smoothstep(0.16, 0.42, cortina) * smoothstep(0.05, 0.22, y) * smoothstep(0.8, 0.25, y) * 0.5;`,
};

/** Pinta el cielo una vez en las seis caras de un cubo; después sale gratis en cada imagen. */
export function pintarCielo(pintor, nombre) {
  const material = new T.ShaderMaterial({
    side: T.BackSide,
    uniforms: { sol: { value: AMBIENTES[nombre].sol.desde } },
    vertexShader: 'varying vec3 dir; void main() { dir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec3 dir; uniform vec3 sol; ${RUIDO}
      vec3 tramos(vec3 c0, vec3 c1, vec3 c2, vec3 c3, float y) {
        vec3 c = mix(c0, c1, smoothstep(0.0, 0.10, y));
        return mix(mix(c, c2, smoothstep(0.07, 0.32, y)), c3, smoothstep(0.3, 0.8, y));
      }
      void main() {
        vec3 d = normalize(dir); float y = max(d.y, 0.0); float a = max(dot(d, sol), 0.0); vec3 c;
        ${PINTURA_CIELO[nombre]}
        gl_FragColor = vec4(c, 1.0);
      }`,
  });
  const escena = new T.Scene();
  escena.add(new T.Mesh(new T.SphereGeometry(10, 48, 32), material));
  const destino = new T.WebGLCubeRenderTarget(768, { type: T.HalfFloatType });
  new T.CubeCamera(0.1, 20, destino).update(pintor, escena);
  material.dispose();
  return destino.texture;
}

/** Lo que se refleja en el barniz: ese cielo, el suelo y unos focos. */
export function crearReflejos(pintor, nombre, cielo) {
  const sala = new T.Scene();
  sala.background = cielo;
  const suelo = new T.Mesh(new T.CircleGeometry(30, 24).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: nombre === 'dia' ? '#8a6238' : '#1c1030' }));
  suelo.position.y = -4;
  sala.add(suelo);
  const focos = nombre === 'dia'
    ? [[-3, 7, 3.5, color('#ffefcf', 38)]]
    : [[-3, 7, 3.5, color('#fff0dc', 26)], [-8, 2.5, 0, color('#ff2f8a', 14)], [8, 2.5, 0, color('#3ff0dc', 12)]];
  for (const [x, y, z, tono] of focos) {
    const foco = new T.Mesh(new T.SphereGeometry(1.5, 16, 12), new T.MeshBasicMaterial({ color: tono }));
    foco.position.set(x, y, z);
    sala.add(foco);
  }
  const taller = new T.PMREMGenerator(pintor);
  const { texture } = taller.fromScene(sala, 0.03);
  taller.dispose();
  return texture;
}
