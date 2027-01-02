// La luz horneada: al cargar, la tarjeta calcula una vez dónde da el sol, dónde queda tapado el cielo, de qué color es el suelo y qué hierba nace.
// Queda en láminas de 128 metros, vistas desde arriba. Rodando solo hay que mirarlas.
import * as T from '../../js/terceros/three.module.min.js';
import { FINCA, LADO, PRAOS, TIERRA } from './mundo.js';
import { CRECE, TOPE } from './materiales.js';

const [GRANDE, MEDIANA, CHICA] = [512, 256, 128]; // puntos por lado: luz, color y altura
const ALCANCE = 100; // metros a cada lado de la carretera
export const ALTO_HIERBA = 0.6; // metros, la más alta que cabe
const vec = (c) => `vec3(${[c.r, c.g, c.b].map((v) => v.toFixed(5)).join()})`;

// Donde la lámina de la rama es transparente no hay hoja ni sombra
const DE_HOJA = `varying vec4 C;
#ifdef HOJAS
  varying vec2 uvR; uniform sampler2D ramas;
#endif
`;
const SOLO_HOJA = `
#ifdef HOJAS
  if (int(C.a * 255.0 / 20.0 + 0.5) == 2 && texture2D(ramas, uvR).a < 0.4) discard;
#endif
`;

export const SITUAR = `
attribute vec4 nor; attribute vec4 tinte;
#ifdef LOTE
  attribute vec4 a0; attribute vec4 a1; attribute vec4 a2;
#endif
#ifdef HOJAS
  attribute vec3 eje; varying vec2 uvR;
#endif
varying vec3 P; varying vec4 C;
void main() {
  vec4 p = modelMatrix * vec4(position, 1.0);
  #ifdef HOJAS
    if (int(tinte.a * 255.0 / 20.0 + 0.5) == 2) p.xyz = eje + (p.xyz - eje) * ${CRECE}; uvR = uv;
  #endif
  C = vec4(tinte.rgb * tinte.rgb * ${TOPE}, tinte.a);
  #ifdef LOTE
    float s = sin(a0.w), c = cos(a0.w); p.xyz *= a1.xyx; p.xyz = vec3(c * p.x + s * p.z, p.y, c * p.z - s * p.x) + a0.xyz;
  #endif
  P = p.xyz;`;

/** Solo hondura, para los mapas de sombras. ramas: la lámina de las hojas, si las lleva. */
export const deSombra = (lote, ramas = null) => new T.ShaderMaterial({ side: T.DoubleSide, defines: { ...(lote && { LOTE: 1 }), ...(ramas && { HOJAS: 1 }) }, uniforms: { ramas: { value: ramas } }, vertexShader: `${SITUAR} gl_Position = projectionMatrix * viewMatrix * p; }`, fragmentShader: `${DE_HOJA} void main() { ${SOLO_HOJA} gl_FragColor = vec4(1.0); }` });

/** Un papel para sombras, que la tarjeta sabe comparar sola. */
export function papelDeSombras(lado) {
  const hondura = new T.DepthTexture(lado, lado, T.UnsignedIntType);
  Object.assign(hondura, { compareFunction: T.LessEqualCompare, minFilter: T.LinearFilter, magFilter: T.LinearFilter });
  return new T.WebGLRenderTarget(lado, lado, { format: T.RedFormat, depthTexture: hondura });
}
/** De metros del mapa a sitio en el papel de sombras, con su margen para que nada se dé sombra a sí mismo. */
export const alPapel = (camara, margen, destino = new T.Matrix4()) => destino.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5 - margen, 0, 0, 0, 1).multiply(camara.projectionMatrix).multiply(camara.matrixWorldInverse);

const DESDE_ARRIBA = `${SITUAR} gl_Position = vec4((P.xz - centro) / medio, (base - P.y) / 900.0, 1.0); }`;

const SUELO = `
uniform highp usampler2D usos; uniform vec4 deUsos; uniform sampler2D manchas;
float dado(int i, int j, int k) { uint n = (uint(i) * 73856093u) ^ (uint(j) * 19349663u) ^ (uint(k) * 83492791u); n += 0x6d2b79f5u; uint t = (n ^ (n >> 15)) * (1u | n); t = (t + (t ^ (t >> 7)) * (61u | t)) ^ t; return float(t ^ (t >> 14)) / 4294967296.0; }
float mancha(vec2 p, float tam) { return textureLod(manchas, p / (tam * 32.0), 0.0).r; }
#ifdef FOTO
  #define BAILA 6.0
  uniform sampler2D fotoCerca; uniform vec4 deCerca; vec3 deFoto(vec2 p) { vec3 c = textureLod(fotoCerca, (p - deCerca.xy) / deCerca.zw, 0.0).rgb; return c * c * 1.5; }
#else
  #define BAILA 34.0
#endif
int uso(vec2 p) { vec2 q = p + (vec2(mancha(p, 7.0), mancha(p.yx + 31.0, 7.0)) - 0.5) * BAILA; return int(texelFetch(usos, clamp(ivec2(floor((q - deUsos.xy) / deUsos.z + 0.5)), ivec2(0), textureSize(usos, 0) - 1), 0).r); }
/** Cuál es la finca y lo cerca que queda la linde. */
vec2 finca(vec2 p) {
  ivec2 a = ivec2(floor(p / ${FINCA}.0)); float d1 = 1e9, d2 = 1e9, cual = 0.0;
  for (int i = a.x - 1; i <= a.x + 1; i++) for (int j = a.y - 1; j <= a.y + 1; j++) {
    float d = distance((vec2(i, j) + 0.15 + 0.7 * vec2(dado(i, j, 1), dado(i, j, 2))) * ${FINCA}.0, p);
    if (d < d1) { d2 = d1; d1 = d; cual = floor(dado(i, j, 3) * 6.0); } else if (d < d2) d2 = d;
  }
  return vec2(cual, d2 - d1);
}
const vec3 PRAOS[6] = vec3[6](${PRAOS.map(vec).join()});
`;

const FONDO = `
varying vec3 P; varying vec4 C; uniform int modo; uniform float base, medio; uniform vec2 centro;
uniform highp sampler2DShadow solar; uniform mat4 aSolar; uniform sampler2D copas;
${SUELO}
float sol(vec3 p, float radio) {
  float s = 0.0; for (int i = 0; i < 28; i++) { float a = float(i) * 2.39996; vec3 q = p + vec3(cos(a), 0.0, sin(a)) * sqrt((float(i) + 0.5) / 28.0) * radio; s += texture(solar, (aSolar * vec4(q, 1.0)).xyz); } return s / 28.0;
}
float hueco(vec3 p) {
  float t = 0.0; for (int i = 0; i < 24; i++) {
    float a = float(i) * 2.39996, r = sqrt((float(i) + 0.3) / 24.0) * 5.0; vec2 q = p.xz + vec2(cos(a), sin(a)) * r;
    float alto = textureLod(copas, (q - centro) / (2.0 * 72.0) + 0.5, 0.0).r + base - p.y - 0.35; t += clamp(alto / (r + 1.6), 0.0, 1.0);
  } return 1.0 - 0.66 * t / 24.0;
}
/** Qué parte de lo que hay encima, a cinco metros a la redonda, es copa de árbol. Un edificio o un muro no cuentan: no sueltan hojas. */
float bajoArbol(vec3 p) {
  float t = 0.0; for (int i = 0; i < 24; i++) {
    float a = float(i) * 2.39996, r = sqrt((float(i) + 0.3) / 24.0) * 5.0; vec2 q = (p.xz + vec2(cos(a), sin(a)) * r - centro) / (2.0 * 72.0) + 0.5; vec2 c = textureLod(copas, q, 0.0).rg; t += step(0.5, c.g) * step(2.2, c.r + base - p.y);
  } return t / 24.0;
}
void main() {
  if (modo == 2) { gl_FragColor = vec4(P.y - base, bajoArbol(P), 0.0, 1.0); return; }
  float alto = 0.0, clase = 0.0; vec3 c = vec3(0.2);
  #if DE == 0 && defined(FOTO)
    // El color y lo que hay salen de la foto aérea: 4, al pie de un seto; 5, sin hierba
    int u = uso(P.xz); c = deFoto(P.xz); float ma = mancha(P.xz, 13.0); alto = 0.15 + 0.16 * ma; clase = 0.25;
    if (u == 1) { alto = 0.2; clase = 0.75; } else if (u == 2) alto = 0.09; else if (u == 3) alto = 0.28 + 0.2 * ma; else if (u == 4) { alto = 0.4; clase = 0.5; } else if (u == 5) { alto = 0.0; clase = 0.1; }
  #elif DE == 0
    int u = uso(P.xz); vec2 f = finca(P.xz); c = PRAOS[int(f.x)]; float linde = smoothstep(3.5, 0.5, f.y);
    // La siega va por fincas; en las lindes y bajo los árboles nadie corta
    float siega[6] = float[6](0.16, 0.32, 0.18, 0.38, 0.21, 0.27); alto = siega[int(f.x)]; clase = 0.25;
    if (u == 1) { c = mix(c, ${vec(TIERRA.bosque)}, 0.8); alto = 0.2; clase = 0.75; } else if (u == 2) { c = mix(c, ${vec(TIERRA.pueblo)}, 0.6); alto = 0.1; }
    else if (u == 3) { c = mix(c, ${vec(TIERRA.matorral)}, 0.35); alto = 0.42; } else if (u == 4) { c = mix(c, ${vec(TIERRA.cultivo)}, 0.6); alto = 0.24; }
    if (u != 1 && linde > 0.3) { alto = max(alto, 0.5 * linde); clase = 0.5; c *= 1.0 - 0.14 * linde; }
  #elif DE == 2
    float verde = C.a;
    #ifdef FOTO
      c = mix(C.rgb, deFoto(P.xz), smoothstep(0.15, 0.6, verde));
    #else
      c = mix(C.rgb, PRAOS[int(finca(P.xz).x)], smoothstep(0.15, 0.6, verde));
    #endif
    alto = smoothstep(0.25, 0.8, verde) * 0.36; clase = alto > 0.05 ? 1.0 : 0.0;
  #elif DE == 1
    c = vec3(0.21, 0.22, 0.25);
  #endif
  if (modo == 1) { gl_FragColor = vec4(sqrt(min(c, vec3(1.0))), clase); return; }
  gl_FragColor = vec4(sol(P, 0.12), sol(P, 0.55), hueco(P), alto / ${ALTO_HIERBA});
}`;

export class Horno {
  /** @param metros [desde, hasta] de la carretera que se va a rodar; fino: puntos por lado de la lámina de la luz */
  constructor(via, u, [desde, hasta], fino = GRANDE) {
    this.u = u;
    const capas = new Map();
    for (let s = desde; s <= hasta; s += 20) {
      const p = via.punto(s);
      for (const dx of [-ALCANCE, -50, 0, 50, ALCANCE]) for (const dz of [-ALCANCE, -50, 0, 50, ALCANCE]) {
        const [a, b] = [Math.floor((p.x + dx) / LADO), Math.floor((p.z + dz) / LADO)];
        if (!capas.has(`${a},${b}`)) capas.set(`${a},${b}`, { a, b });
      }
    }
    this.capas = [...capas.values()];
    const [a0, b0] = [Math.min(...this.capas.map((c) => c.a)), Math.min(...this.capas.map((c) => c.b))];
    const [na, nb] = [Math.max(...this.capas.map((c) => c.a)) - a0 + 1, Math.max(...this.capas.map((c) => c.b)) - b0 + 1];
    const plano = new Float32Array(na * nb * 4).fill(-1);
    this.capas.forEach((c, k) => {
      let [min, max] = [Infinity, -Infinity];
      for (let i = 0; i <= 16; i += 1) for (let j = 0; j <= 16; j += 1) { const y = via.esquina(c.a * 16 + i, c.b * 16 + j); min = Math.min(min, y); max = Math.max(max, y); }
      Object.assign(c, { min, max, x: (c.a + 0.5) * LADO, z: (c.b + 0.5) * LADO });
      plano.set([k, min, 0, 0], ((c.b - b0) * na + c.a - a0) * 4);
    });
    u.plano.value = Object.assign(new T.DataTexture(plano, na, nb, T.RGBAFormat, T.FloatType), { needsUpdate: true });
    u.rejilla.value.set(a0 * LADO, b0 * LADO, LADO, 0);
    u.rejillaN.value.set(na, nb);
    const n = this.capas.length;
    const papel = (lado, mas) => new T.WebGLArrayRenderTarget(lado, lado, n, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, generateMipmaps: false, ...mas });
    this.papeles = [papel(fino), papel(MEDIANA), papel(CHICA, { format: T.RGFormat, type: T.HalfFloatType })];
    [u.horno.value, u.tinteSuelo.value, u.alturas.value] = this.papeles.map((p) => p.texture);
    const { usos } = via.ficha;
    const deUsos = Object.assign(new T.DataTexture(via.datos.usos, usos.nx, usos.nz, T.RedIntegerFormat, T.UnsignedByteType), { internalFormat: 'R8UI', needsUpdate: true, unpackAlignment: 1 });
    this.solar = papelDeSombras(2048);
    this.copas = new T.WebGLRenderTarget(384, 384, { format: T.RGFormat, type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter });
    const comunes = { modo: { value: 0 }, base: { value: 0 }, medio: { value: 1 }, centro: { value: new T.Vector2() }, solar: { value: this.solar.depthTexture }, aSolar: { value: new T.Matrix4() }, copas: { value: this.copas.texture }, ramas: u.ramas, usos: { value: deUsos }, deUsos: { value: new T.Vector4(usos.x, usos.z, usos.paso, 0) }, manchas: u.manchas, fotoCerca: u.fotoCerca, deCerca: u.deCerca };
    const foto = via.ficha.tinte ? { FOTO: 1 } : {};
    this.comunes = comunes;
    const cabecera = 'uniform float base, medio; uniform vec2 centro;\n';
    const pintura = (de, mas) => new T.ShaderMaterial({ uniforms: comunes, defines: { DE: de, ...foto }, side: T.DoubleSide, vertexShader: cabecera + DESDE_ARRIBA, fragmentShader: FONDO, ...mas });
    this.pinturas = { suelo: pintura(0), asfalto: pintura(1), arcen: pintura(2), agua: pintura(3),
      // De las casas solo cuenta que ahí no nace hierba
      casa: pintura(3, { depthTest: false, transparent: true, blending: T.CustomBlending, blendSrc: T.ZeroFactor, blendDst: T.OneFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.ZeroFactor }) };
    const cenital = (lote, hojas) => new T.ShaderMaterial({ uniforms: comunes, defines: { ...(lote && { LOTE: 1 }), ...(hojas && { HOJAS: 1 }) }, side: T.DoubleSide, vertexShader: cabecera + DESDE_ARRIBA, fragmentShader: `${DE_HOJA} varying vec3 P; uniform float base; void main() { ${SOLO_HOJA} gl_FragColor = vec4(P.y - base, ${lote ? '1.0' : '0.0'}, 0.0, 1.0); }` });
    this.cenital = [cenital(false), cenital(true), cenital(true, true)];
    this.fondo = new T.Scene();
    this.fondo.matrixWorldAutoUpdate = false;
    this.camara = new T.OrthographicCamera(-1, 1, 1, -1, 1, 900);
  }

  /** Apunta una pieza del suelo, para verla desde arriba. */
  apuntar(pieza, clase) {
    const de = { suelo: 'suelo', asfalto: 'asfalto', arcen: 'arcen', agua: 'agua', casa: 'casa' }[clase];
    if (!de) return;
    const m = new T.Mesh(pieza.geometry, this.pinturas[de]);
    m.matrixAutoUpdate = false;
    m.matrixWorld = pieza.matrixWorld;
    m.frustumCulled = false; // la cámara de arriba se la inventa el sombreador
    Object.assign(m.userData, { de, caja: pieza.userData.caja });
    this.fondo.add(m);
  }

  /**
   * Hornea todas las capas, una por descanso. Se repite si cambia el sol.
   * @param sombras { escena, lotes, elegir(x0, x1, z0, z1) }: lo que da sombra, y cómo meter en los lotes los árboles de un trozo
   */
  * cocer(pintor, sombras, enSombra) {
    const { u, comunes: c, camara } = this;
    const color = pintor.getClearColor(new T.Color());
    const alfa = pintor.getClearAlpha();
    const sol = u.solDir.value;
    for (const [k, capa] of this.capas.entries()) {
      const [x0, x1, z0, z1] = [capa.x - LADO / 2, capa.x + LADO / 2, capa.z - LADO / 2, capa.z + LADO / 2];
      // Hacia el sol se mira más lejos: un árbol ladera arriba da sombra muy abajo
      const [sx, sz] = [sol.x * 110, sol.z * 110];
      sombras.elegir(x0 - 30 + Math.min(0, sx), x1 + 30 + Math.max(0, sx), z0 - 30 + Math.min(0, sz), z1 + 30 + Math.max(0, sz));
      // 1. Lo que ve el sol
      const lado = LADO * 0.76;
      Object.assign(camara, { left: -lado, right: lado, top: lado, bottom: -lado });
      camara.updateProjectionMatrix();
      const medioAlto = (capa.min + capa.max) / 2;
      camara.position.set(capa.x, medioAlto, capa.z).addScaledVector(sol, 450);
      camara.lookAt(capa.x, medioAlto, capa.z);
      camara.updateMatrixWorld();
      pintor.setClearColor('#000000', 0);
      pintor.setRenderTarget(this.solar);
      pintor.clear();
      pintor.render(sombras.escena, camara);
      alPapel(camara, 0.00035, c.aSolar.value);
      // 2. Lo que hay más alto en cada punto, visto desde el cielo
      Object.assign(c.base, { value: capa.min });
      c.centro.value.set(capa.x, capa.z);
      c.medio.value = 72;
      const antes = [];
      for (const o of sombras.escena.children) { antes.push([o, o.material, o.frustumCulled]); o.material = this.cenital[o.isLote ? (o.geometry.attributes.eje ? 2 : 1) : 0]; o.frustumCulled = false; }
      const oculto = sombras.escena.children.filter((o) => o.visible && o.userData.caja && (o.userData.caja.min.x > x1 + 8 || o.userData.caja.max.x < x0 - 8 || o.userData.caja.min.z > z1 + 8 || o.userData.caja.max.z < z0 - 8));
      for (const o of oculto) o.visible = false;
      pintor.setRenderTarget(this.copas);
      pintor.clear();
      pintor.render(sombras.escena, camara);
      for (const [o, material, corta] of antes) Object.assign(o, { material, frustumCulled: corta });
      for (const o of oculto) o.visible = true;
      // 3. El suelo: luz, color y altura
      for (const m of this.fondo.children) { const { min, max } = m.userData.caja; m.userData.toca = max.x > x0 - 1 && min.x < x1 + 1 && max.z > z0 - 1 && min.z < z1 + 1; }
      for (const [modo, papel] of this.papeles.entries()) {
        c.modo.value = modo;
        c.medio.value = (LADO / 2) * (papel.width / (papel.width - 1));
        for (const m of this.fondo.children) m.visible = m.userData.toca && (modo === 0 || (m.userData.de !== 'agua' && m.userData.de !== 'casa'));
        pintor.setRenderTarget(papel, k);
        pintor.clear();
        pintor.render(this.fondo, camara);
      }
      pintor.setRenderTarget(null);
      pintor.setClearColor(color, alfa);
      enSombra?.();
      yield (k + 1) / this.capas.length;
    }
  }
}
