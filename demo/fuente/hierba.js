// La hierba, las flores y los helechos: no están guardados en ningún sitio. La tarjeta decide mata a mata, con una regla, cuál nace, cuánto mide y de qué color es.
// Van en cuadros alrededor de la cámara. Al avanzar, los de atrás pasan delante: siempre son los mismos.
import * as T from '../../js/terceros/three.module.min.js';
import { en } from '../../js/dibujo/piezas.js';
import { dado } from './azar.js';
import { HORNO, LUCES, MATERIA, VIVA } from './glsl.js';
import { ALTO_HIERBA } from './horno.js';
import { Lote, Malla } from './mallas.js';
import { TOPE } from './materiales.js';

/** Una mata: hojas que salen del mismo sitio y se abren. Cada punto es [x, y, z], con y de 0 a 1. */
function mata(hojas, tramos, ancho, abre, semilla) {
  const [p, i, azar] = [[], [], dado(semilla)];
  for (let h = 0; h < hojas; h += 1) {
    const a = h * 2.4 + azar();
    const [s, k] = [Math.sin(a), Math.cos(a)];
    const [r, alto, cae] = [0.03 + 0.12 * azar(), 0.62 + 0.38 * azar(), abre * (0.5 + azar())];
    const v = (d, y, w) => { p.push(k * (r + d) - s * w, y, s * (r + d) + k * w); return p.length / 3 - 1; };
    const [b1, b2] = [v(0, 0, -ancho), v(0, 0, ancho)];
    if (tramos === 1) { i.push(b1, b2, v(cae, alto, 0)); continue; }
    const [m1, m2, t] = [v(cae * 0.3, alto * 0.58, -ancho * 0.75), v(cae * 0.3, alto * 0.58, ancho * 0.75), v(cae, alto, 0)];
    i.push(b1, b2, m1, m1, b2, m2, m1, m2, t);
  }
  return { p, i };
}
function flor(petalos) {
  const [p, i] = [[], []];
  for (const [x, z, y0] of [[0, 0, 1], [0.17, 0.09, 0.86], [-0.12, 0.13, 0.78]]) {
    const b = p.length / 3;
    p.push(x - 0.006, 0, z, x + 0.006, 0, z, x, y0, z);
    i.push(b, b + 1, b + 2);
    const c = p.length / 3;
    p.push(x, y0 + 0.02, z);
    const vuelta = (k) => (k * 2 * Math.PI) / petalos;
    for (let k = 0; k < petalos; k += 1) p.push(x + Math.cos(vuelta(k)) * 0.055, y0 + 0.02 + 0.05 * Math.sin(vuelta(k)), z + Math.sin(vuelta(k)) * 0.055);
    for (let k = 0; k < petalos; k += 1) i.push(c, c + 1 + k, c + 1 + ((k + 1) % petalos));
  }
  return { p, i };
}
function helecho(trozos) {
  const [p, i, azar] = [[], [], dado(5)];
  for (let f = 0; f < 7; f += 1) {
    const a = f * 0.9 + 0.3 * azar();
    const [s, k, largo] = [Math.sin(a), Math.cos(a), 0.55 + 0.25 * azar()];
    for (let q = 0; q < trozos; q += 1) {
      // Hojas estrechas y con hueco entre ellas, como una pluma
      const [t, t2] = [0.14 + (q * 0.85) / trozos, 0.14 + (q * 0.85 + 0.5) / trozos];
      const [y, y2, w] = [Math.sin(t * 2.3), Math.sin(Math.min(1.25, t2) * 2.3), 0.2 * (1 - t) ** 0.8 + 0.015];
      for (const l of [-1, 1]) {
        const b = p.length / 3;
        p.push(k * largo * t, y, s * largo * t, k * largo * t2, y2, s * largo * t2, k * (largo * t2 + 0.05) - s * w * l, y2 - 0.08, s * (largo * t2 + 0.05) + k * w * l);
        i.push(b, b + 1, b + 2);
      }
    }
  }
  return { p, i };
}

// clase: 0 hierba, 1 flor, 2 helecho. Las matas de cada anillo salen desde «de» hasta «a» metros
// entra y sale: en cuántos metros crecen al empezar el anillo y se encogen al acabarlo, para que ninguna aparezca de golpe
const ANILLOS = [
  { nombre: 'cerca', clase: 0, forma: () => mata(4, 2, 0.02, 0.26, 3), paso: 0.33, lado: 8, de: 0, a: 17, sale: 8, gorda: 1.2 },
  { nombre: 'media', clase: 0, forma: () => mata(4, 1, 0.04, 0.34, 4), paso: 0.72, lado: 16, de: 8, a: 48, entra: 8, sale: 16, gorda: 1.9 },
  { nombre: 'lejos', clase: 0, forma: () => mata(3, 1, 0.1, 0.42, 5), paso: 1.7, lado: 32, de: 32, a: 95, entra: 16, sale: 35, gorda: 2.9 },
  { nombre: 'flores', clase: 1, forma: () => flor(5), puntos: 9, paso: 1.1, lado: 16, de: 0, a: 36, sale: 14, gorda: 1.1 },
  { nombre: 'helechos', clase: 2, forma: () => helecho(8), paso: 1.9, lado: 16, de: 0, a: 36, sale: 14, gorda: 1.25 },
];

// La rala: menos de la mitad de matas, más anchas y algo más altas. Las flores y los helechos valen para las dos
for (const a of ANILLOS.slice(0, 3)) ANILLOS.push({ ...a, rala: true, paso: a.paso * 1.5, gorda: a.gorda * 1.4, a: a.a * (a.nombre === 'cerca' ? 0.9 : 0.85) });

const VERTICE = `
attribute vec2 sitio; uniform vec2 origen; uniform vec4 anillo; uniform float gorda; uniform vec2 cambio;
varying vec3 luz, donde;
${HORNO}${VIVA}${LUCES}${MATERIA}
uniform sampler2D manchas;
float az(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
void main() {
  vec2 g = sitio + origen; vec2 p = (g + vec2(az(g), az(g + 71.0))) * anillo.x; vec4 q = enCapa(p); gl_Position = vec4(0.0, 0.0, 2.0, 1.0); luz = donde = vec3(0.0);
  if (q.z < 0.0) return;
  float d = distance(p, cameraPosition.xz); float t = az(g + 13.0); if (d > anillo.z || d < anillo.y) return;
  // Cada mata crece y mengua a su aire, dentro de los metros del cambio
  float crece = smoothstep(0.0, 0.6, (anillo.z - d) / cambio.y - t * 0.4) * smoothstep(0.0, 0.6, (d - anillo.y) / cambio.x - t * 0.4 + step(anillo.y, 0.01));
  if (crece < 0.02) return;
  vec4 h = mirarHorno(q); float alto = h.a * ${ALTO_HIERBA.toFixed(2)}; vec4 c = textureLod(tinteSuelo, vec3(alBorde(q.xy, 256.0), q.z), 0.0); c.rgb *= c.rgb; float bosque = step(0.65, c.a) * step(c.a, 0.85);
  if (alto < 0.05) return;
  float m = textureLod(manchas, p / 160.0, 0.0).r, m2 = textureLod(manchas, p.yx / 380.0, 0.0).r; float ancho = gorda; vec3 tono;
  float y = position.y;
  #if CLASE == 0
    if (bosque > 0.5 && t > 0.55) return;
    alto *= (0.55 + 0.9 * m) * (0.75 + 0.5 * az(g + 5.0)) * mix(1.0, 1.25, smoothstep(35.0, 60.0, d)); ancho *= 0.8 + 0.5 * az(g + 3.0); tono = c.rgb * (0.99 + 0.1 * t) * mix(vec3(0.58, 0.66, 0.55), vec3(1.16, 1.14, 0.95), y);
    #ifdef RUIDOSO
      tono *= 0.62 + 0.76 * m2; tono = mix(tono, tono * vec3(1.35, 1.1, 0.62), smoothstep(0.55, 0.85, m) * 0.7);
    #endif
  #elif CLASE == 1
    float corro = textureLod(manchas, p / 230.0 + 0.4, 0.0).r; if (corro < 0.58 || t > (corro - 0.52) * 2.2 || bosque > 0.5) return;
    alto = 0.26 + 0.2 * az(g + 5.0); int k = int(textureLod(manchas, p / 420.0 + 0.7, 0.0).r * 4.99);
    vec3 petalo = k == 0 ? vec3(1.0, 0.7, 0.04) : k == 1 ? vec3(0.95, 0.94, 0.86) : k == 2 ? vec3(1.0, 0.7, 0.04) : k == 3 ? vec3(0.9, 0.32, 0.52) : vec3(0.47, 0.32, 0.86);
    tono = gl_VertexID % POR_FLOR < 3 ? vec3(0.13, 0.3, 0.05) : petalo; ancho *= 1.0 + d / 45.0;
  #else
    float quiere = bosque > 0.5 ? 0.12 + 0.5 * m : step(0.4, c.a) * step(c.a, 0.6) * 0.4; if (t > quiere) return;
    alto = 0.32 + 0.26 * az(g + 5.0); ancho *= 0.95 + 0.6 * az(g + 3.0); tono = mix(vec3(0.07, 0.29, 0.05), vec3(0.2, 0.4, 0.06), az(g + 9.0)) * (0.65 + 0.5 * y);
  #endif
  #if CLASE != 1
    tono = natural(tono) * (0.8 + 0.5 * az(g + 33.0)); tono = mix(tono, dot(tono, vec3(0.4, 0.6, 0.0)) * vec3(1.5, 1.2, 0.62), step(0.86, az(g + 41.0)) * 0.7);
  #else
    tono *= 0.7;
  #endif
  #ifdef LLUEVE
    tono *= mix(1.0, 0.72, mojado);
  #endif
  alto *= crece * (1.0 - 0.5 * nevado); ancho *= 0.4 + 0.6 * crece;
  float a = az(g + 21.0) * 6.2832; vec2 k2 = vec2(cos(a), sin(a)); vec2 e = vec2(k2.x * position.x + k2.y * position.z, k2.x * position.z - k2.y * position.x) * ancho;
  // Una brisa, que mueve más la punta que el pie
  float brisa = sin(reloj * 1.7 + p.x * 0.21 + p.y * 0.13) * 0.6 + sin(reloj * 3.1 + p.x * 0.9) * 0.25; e += vec2(0.8, 0.45) * brisa * 0.16 * alto * y * y * step(d, 70.0);
  vec3 P = vec3(p.x + e.x, mirarAltura(q) - 0.03 + y * alto, p.y + e.y);
  float hue = 1.0;
  #ifdef HUECOS
    hue = h.b * mix(0.5, 1.0, y);
  #endif
  tono = mix(tono, vec3(0.72, 0.76, 0.82), nevado * smoothstep(0.1, 0.9, y) * 0.9);
  float sol = sombraViva(P);
  #ifdef HORNEADA
    sol *= SOL_HORNEADO(h);
  #endif
  vec3 v = normalize(cameraPosition - P); luz = tono * (ambiente(0.9) * hue + solColor * solDir.y * sol * mix(0.75, 1.1, y));
  #ifdef TRANSLUZ
    luz += tono * vec3(1.25, 1.15, 0.45) * solColor * sol * y * (0.1 + 0.75 * pow(max(dot(-v, solDir), 0.0), 3.0));
  #endif
  #ifdef NOCHE
    luz += tono * deNoche(P, vec3(0.0, 1.0, 0.0));
  #endif
  donde = P; gl_Position = projectionMatrix * viewMatrix * vec4(P, 1.0);
}`;
const FRAGMENTO = `varying vec3 luz, donde; ${LUCES} void main() { gl_FragColor = vec4(enNiebla(luz, donde), 1.0); }`;

export class Hierba {
  grupo = new T.Group();
  #anillos;
  #tronco = new T.Frustum();
  #m = new T.Matrix4();
  #caja = new T.Box3();

  constructor(materiales, via) {
    this.via = via;
    this.#anillos = ANILLOS.map((a) => {
      const { p, i } = a.forma();
      const n = Math.round(a.lado / a.paso);
      const paso = a.lado / n;
      const g = new T.InstancedBufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
      g.setIndex(i);
      g.setAttribute('sitio', new T.InstancedBufferAttribute(Uint8Array.from({ length: n * n * 2 }, (_, k) => (k % 2 ? Math.floor(k / 2 / n) : Math.floor(k / 2) % n)), 2));
      g.instanceCount = n * n;
      const material = materiales.apuntar(new T.ShaderMaterial({ side: T.DoubleSide, defines: { CLASE: a.clase, POR_FLOR: a.puntos ?? 1 }, uniforms: { ...materiales.u, origen: { value: new T.Vector2() }, anillo: { value: new T.Vector4(paso, a.de, a.a, 0) }, gorda: { value: a.gorda }, cambio: { value: new T.Vector2(a.entra ?? 1, a.sale) } }, vertexShader: VERTICE, fragmentShader: FRAGMENTO }));
      const cuadros = [];
      const grupo = this.grupo;
      return { ...a, n, material, cuadros, pedir(k) {
        // La reserva: un cuadro se crea la primera vez que hace falta y ya no se tira
        if (!cuadros[k]) {
          const m = new T.Mesh(g, material);
          Object.assign(m, { frustumCulled: false, matrixAutoUpdate: false, onBeforeRender: () => { material.uniforms.origen.value.copy(m.userData.origen); material.uniformsNeedUpdate = true; } });
          m.userData.origen = new T.Vector2();
          m.layers.set(1); // fuera del reflejo del río
          grupo.add(m);
          cuadros[k] = m;
        }
        return cuadros[k];
      } };
    });
  }

  /** Coloca los cuadros alrededor del ojo. Con «camara», solo los que se ven. «niveles»: matas más sencillas a lo lejos. «pradera»: hasta lejos. «tupida»: con todas las matas. */
  mover(ojo, { camara, niveles, pradera, tupida }, y) {
    this.#tronco.setFromProjectionMatrix(this.#m.multiplyMatrices(ojo.projectionMatrix, ojo.matrixWorldInverse));
    const { x: ox, z: oz } = ojo.position;
    for (const a of this.#anillos) {
      // Sin niveles de detalle, lo de cerca llega hasta donde lo de media distancia
      const hasta = (!niveles && !a.de ? 48 : a.a) * (pradera ? 1 : 0.6);
      if ((!pradera && a.nombre === 'lejos') || (!a.clase && tupida === Boolean(a.rala))) { for (const c of a.cuadros) if (c) c.visible = false; continue; }
      a.material.uniforms.anillo.value.z = hasta;
      const fuera = !niveles && a.nombre === 'media';
      let k = 0;
      if (!fuera) {
        const r = Math.ceil(hasta / a.lado);
        const [ci, cj] = [Math.floor(ox / a.lado), Math.floor(oz / a.lado)];
        for (let i = ci - r; i <= ci + r; i += 1) {
          for (let j = cj - r; j <= cj + r; j += 1) {
            const [x0, z0] = [i * a.lado, j * a.lado];
            const cerca = Math.hypot(Math.max(x0 - ox, 0, ox - x0 - a.lado), Math.max(z0 - oz, 0, oz - z0 - a.lado));
            const lejos = Math.hypot(Math.max(Math.abs(x0 - ox), Math.abs(x0 + a.lado - ox)), Math.max(Math.abs(z0 - oz), Math.abs(z0 + a.lado - oz)));
            if (cerca > hasta || lejos < a.de - 2) continue;
            this.#caja.min.set(x0 - 1, y - 30, z0 - 1);
            this.#caja.max.set(x0 + a.lado + 1, y + 45, z0 + a.lado + 1);
            if (camara && !this.#tronco.intersectsBox(this.#caja)) continue;
            const m = a.pedir(k);
            k += 1;
            m.visible = true;
            m.userData.origen.set(i * a.n, j * a.n);
          }
        }
      }
      for (; k < a.cuadros.length; k += 1) a.cuadros[k].visible = false;
    }
  }
}

const CUNETA = 96;
const PETALOS = ['#ffd23f', '#ffd23f', '#fffdf6', '#f08fb0'].map((c) => new T.Color(c));

/** Las cunetas de ahora, como en el juego 0.46: mechones guardados uno a uno, solo pegados a la carretera. */
export function* cunetasDeHoy(via, casas, material, tonos, [desde, hasta]) {
  const m = new Malla();
  const [bajo, punta] = [new T.Color(0.62, 0.68, 0.55), new T.Color(1.15, 1.15, 1)];
  for (let i = 0; i < 6; i += 1) {
    const a = i * 1.05;
    const [x, z, px, pz] = [Math.cos(a) * 0.1, Math.sin(a) * 0.1, -Math.sin(a) * 0.035, Math.cos(a) * 0.035];
    const b = m.puntos;
    m.punto([x - px, 0, z - pz], [0, 1, 0], bajo);
    m.punto([x + px, 0, z + pz], [0, 1, 0], bajo);
    m.punto([x * 2.6, 0.26 + 0.12 * (i % 3), z * 2.6], [0, 1, 0], punta);
    m.i.push(b, b + 1, b + 2);
  }
  const f = new Malla().meter(new T.IcosahedronGeometry(0.06, 0), '#ffffff', en(0, 0.34, 0));
  const grupo = new T.Group();
  const byte = (c) => [c.r, c.g, c.b].map((v) => Math.round(Math.sqrt(v / TOPE) * 255));
  for (let s0 = desde; s0 < hasta; s0 += CUNETA) {
    const azar = dado(s0 + 17);
    const [matas, flores] = [[], []];
    const meter = (lista, x, y, z, ancho, alto, tono) => lista.push([[x, y, z, azar() * 6], [ancho, alto, 0, 0], [...byte(tono), 255]]);
    for (let n = 0; n < 1150; n += 1) {
      const junto = n >= 950; // pegadas al asfalto, más bajas y seguidas
      const s = junto ? s0 + (((n - 950) >> 1) + azar()) * (CUNETA / 100) : s0 + azar() * CUNETA;
      const lado = (junto ? 4.35 + 0.8 * azar() : 5 + 13 * azar() ** 1.9) * (azar() < 0.5 ? -1 : 1);
      const [x, y, z] = via.junto(Math.min(s, via.largo), lado);
      const d = via.libre(x, z, 24);
      if (d < (junto ? 4.25 : 4.9) || casas.tocan(x, z, 0.3)) continue;
      const alto = junto ? y - 0.1 : Math.max(via.suelo(x, z), d < 8.6 ? y - 0.14 - ((d - 5.1) / 3.5) * 0.61 : -99) - 0.03;
      if (junto || azar() < 0.86) meter(matas, x, alto, z, 0.7 + azar() * 0.6, junto ? 0.35 + azar() * 0.45 : 0.55 + azar() * 0.7, tonos[Math.floor(azar() * tonos.length)]);
      else meter(flores, x, alto, z, 1, 0.7 + azar() * 0.5, PETALOS[Math.floor(azar() * 4)]);
    }
    const centro = new T.Vector3(...via.junto(Math.min(s0 + CUNETA / 2, via.largo), 0));
    for (const [malla, lista] of [[m, matas], [f, flores]]) {
      if (!lista.length) continue;
      const lote = new Lote(malla, material, lista.length);
      const datos = { a0: lista.flatMap((l) => l[0]), a1: lista.flatMap((l) => l[1]), a2: lista.flatMap((l) => l[2]) };
      for (let k = 0; k < lista.length; k += 1) lote.meter(datos, k);
      lote.subir();
      lote.layers.set(1);
      lote.userData.centro = centro;
      grupo.add(lote);
    }
    yield;
  }
  return grupo;
}
