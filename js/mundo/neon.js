// Lo que solo se enciende de noche: las tiras de neón, los focos con su haz, las estrellas y los flashes de la grada.
import * as T from '../terceros/three.module.min.js';
import { en, juntar, tubo } from '../dibujo/piezas.js';
import { junto, VUELTA } from './pista.js';

export const ROSA = '#ff2f8a';
export const TURQUESA = '#3ff0dc';
const CALIDO = '#ffdca8';
const TORRES = 14;

const azar = (a, b) => { const s = Math.sin(a * 57.3 + b * 191.9) * 43758.5453; return s - Math.floor(s); };

/** Color más vivo que el blanco: el revelado lo convierte en resplandor. */
const encendido = (tono, fuerza) => new T.MeshBasicMaterial({ color: new T.Color(tono).multiplyScalar(fuerza), side: T.DoubleSide, fog: false });

/** Haces de luz: conos huecos que se suman a lo de detrás, más fuertes cerca del foco. */
function materialHaz() {
  return new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide,
    vertexShader: `varying float alto; varying vec3 n, ojo, tinte;
      void main() {
        alto = uv.y; tinte = instanceColor;
        vec4 p = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
        n = normalMatrix * mat3(instanceMatrix) * normal; ojo = -p.xyz;
        gl_Position = projectionMatrix * p;
      }`,
    fragmentShader: `varying float alto; varying vec3 n, ojo, tinte;
      void main() {
        // En el filo de abajo «alto» puede pasarse de cero, y algunas tarjetas sacaban ahí un aro negro
        if (alto < 0.01) discard;
        float f = pow(abs(dot(normalize(n), normalize(ojo))), 2.2);
        gl_FragColor = vec4(tinte * f * pow(alto, 1.7), 1.0);
      }`,
  });
}

function crearHaces(lista) {
  const cono = new T.CylinderGeometry(0.02, 1, 1, 28, 1, true).translate(0, -0.5, 0);
  const haces = new T.InstancedMesh(cono, materialHaz(), lista.length);
  const arriba = new T.Vector3(0, 1, 0);
  const apuntar = (i, de, a, ancho) => {
    const eje = de.clone().sub(a);
    const largo = eje.length();
    haces.setMatrixAt(i, new T.Matrix4().compose(de, new T.Quaternion().setFromUnitVectors(arriba, eje.normalize()), new T.Vector3(ancho, largo, ancho)));
  };
  lista.forEach(({ de, a, ancho, tono, fuerza }, i) => {
    apuntar(i, de, a, ancho);
    haces.setColorAt(i, new T.Color(tono).multiplyScalar(fuerza));
  });
  haces.frustumCulled = false;
  return { haces, apuntar };
}

const PARPADEO = `uniform float reloj; attribute vec2 fase; varying float brillo;`;

function crearPuntos(sitios, { tono, tamano, brillo, reloj, redondo }) {
  const forma = new T.BufferGeometry();
  forma.setAttribute('position', new T.Float32BufferAttribute(sitios, 3));
  forma.setAttribute('fase', new T.Float32BufferAttribute(sitios.map((_, i) => azar(i, 3)).slice(0, (sitios.length / 3) * 2), 2));
  const puntos = new T.Points(forma, new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { reloj, tono: { value: new T.Color(tono) } },
    vertexShader: `${PARPADEO} void main() { vec4 p = modelViewMatrix * vec4(position, 1.0); brillo = ${brillo}; gl_PointSize = ${tamano}; gl_Position = projectionMatrix * p; }`,
    fragmentShader: `uniform vec3 tono; varying float brillo; void main() { float r = length(gl_PointCoord - 0.5); gl_FragColor = vec4(tono * brillo * smoothstep(0.5, ${redondo}, r), 1.0); }`,
  }));
  puntos.frustumCulled = false;
  return puntos;
}

/**
 * @param arrastrar la herramienta de hacer tiras que siguen la pista
 * @param borde lado y alto del filo de la madera en cada metro
 * @param gente sitios de los espectadores, para los flashes
 */
export function crearNeon({ arrastrar, borde, gente, material }) {
  const grupo = new T.Group();
  const reloj = { value: 0 };
  const tira = (perfil, tono, fuerza) => grupo.add(new T.Mesh(arrastrar({ perfil, color: () => '#ffffff' }), encendido(tono, fuerza)));
  // Por dentro, en el suelo; en la valla, y dos aros altos por detrás de la grada
  tira(() => [[-1.24, 0.02], [-1.13, 0.02]], ROSA, 4.5);
  tira((s) => { const [l, a] = borde(s); return [[l + 0.0, a + 1.03], [l - 0.02, a + 1.11]]; }, TURQUESA, 3.6);
  const LEJOS = 14.6;
  tira(() => [[LEJOS, 8.6], [LEJOS, 8.95]], ROSA, 3);
  tira(() => [[LEJOS, 10.3], [LEJOS, 10.5]], TURQUESA, 2.8);

  const postes = [];
  const bombillas = [];
  const lista = [];
  for (let n = 0; n < TORRES; n += 1) {
    const s = ((n + 0.5) * VUELTA) / TORRES;
    const [x, , z] = junto(s, LEJOS + 0.15);
    postes.push(tubo([x, 0, z], [x, 12.4, z], 0.09, '#4a4f78', 6));
    const [bx, , bz] = junto(s, LEJOS - 0.6);
    bombillas.push([new T.SphereGeometry(0.3, 12, 8), '#ffffff', en(bx, 12.4, bz)]);
    const [ax, , az] = junto(s + 3, 2);
    lista.push({ de: new T.Vector3(bx, 12.4, bz), a: new T.Vector3(ax, 0.4, az), ancho: 3, tono: [CALIDO, TURQUESA, CALIDO, ROSA][n % 4], fuerza: 0.2 });
  }
  grupo.add(new T.Mesh(juntar(postes), material), new T.Mesh(juntar(bombillas), encendido('#fff0d8', 7)));
  // Cuatro cañones que barren el cielo
  const CANONES = 4;
  for (let n = 0; n < CANONES; n += 1) {
    const [x, , z] = junto((n + 0.3) * (VUELTA / CANONES), 30);
    lista.push({ de: new T.Vector3(x, 0, z), a: new T.Vector3(x, 90, z), ancho: 9, tono: n % 2 ? ROSA : TURQUESA, fuerza: 0.3 });
  }
  const { haces, apuntar } = crearHaces(lista);
  grupo.add(haces);

  const estrellas = [];
  for (let i = 0; i < 700; i += 1) {
    const a = azar(i, 1) * Math.PI * 2;
    const y = 0.1 + azar(i, 2) * 0.88;
    const r = Math.sqrt(1 - y * y);
    estrellas.push(Math.sin(a) * r * 700, y * 700, Math.cos(a) * r * 700);
  }
  const cielo = crearPuntos(estrellas, { tono: '#e6ecff', tamano: '2.0 + 2.6 * fase.x * fase.x', brillo: '0.35 + 0.9 * fase.y + 0.25 * sin(reloj * (1.0 + fase.x * 2.0) + fase.y * 40.0)', reloj, redondo: '0.1' });
  const flashes = crearPuntos(gente.filter((_, i) => azar(i, 5) < 0.4).flatMap(([x, y, z]) => [x, y + 1.35, z]), {
    tono: '#eaf2ff', tamano: '260.0 / max(1.0, -p.z)', brillo: '7.0 * pow(max(0.0, sin(reloj * (0.5 + fase.x) + fase.y * 80.0)), 220.0)', reloj, redondo: '0.0',
  });
  grupo.add(cielo, flashes);

  function mover(dt) {
    reloj.value += dt;
    for (let n = 0; n < CANONES; n += 1) {
      const { de } = lista[TORRES + n];
      const a = reloj.value * 0.22 * (n % 2 ? -1 : 1) + n * 1.7;
      apuntar(TORRES + n, de, new T.Vector3(de.x + Math.sin(a) * 45, 88, de.z + Math.cos(a) * 45), 8);
    }
    haces.instanceMatrix.needsUpdate = true;
  }
  return { grupo, mover };
}

/** Bombillas de verbena por el alero del hórreo. */
export function crearVerbena({ lado, alto }) {
  const luces = [];
  for (let cara = 0; cara < 4; cara += 1) {
    const gira = en(0, 0, 0, { gy: (cara * Math.PI) / 2 });
    for (let i = 0; i < 9; i += 1) {
      const t = i / 9;
      const cuelga = Math.abs(Math.sin(t * Math.PI * 3)) * 0.18;
      luces.push([new T.SphereGeometry(0.065, 8, 6), '#ffffff', gira.clone().multiply(en(lado * (2 * t - 1), alto - 0.05 - cuelga, lado))]);
    }
  }
  return new T.Mesh(juntar(luces), encendido('#ffb84d', 4));
}

/** Un aro de luz para cada llanta. */
export const crearAroRueda = (radio) => {
  const aro = new T.Mesh(juntar([-0.026, 0.026].map((x) => [new T.TorusGeometry(radio, 0.0055, 5, 48).rotateY(Math.PI / 2), '#ffffff', en(x, 0, 0)])), encendido(TURQUESA, 3.2));
  aro.visible = false;
  return aro;
};
