// Las pinturas de la demo: suelo, asfalto, arcén, sólidos (árboles y casas), agua e impostores.
import * as T from '../../js/terceros/three.module.min.js';
import { HORNO, LUCES, MATERIA, RUIDO, VIVA } from './glsl.js';

export const SOL = { giro: 0.42, alto: 0.56 }; // de dónde viene: casi del sur y bajo, como una mañana de invierno
/** Metros entre los que un detalle de árbol se funde con el siguiente. */
export const FUNDIDO = { cerca: [24, 46], medio: [86, 112] };
export const TOPE = 1.5; // los colores se guardan en 8 bits como raíz de c / TOPE

const lineal = (c, k = 1) => { const t = new T.Color(c); return new T.Vector3(t.r * k, t.g * k, t.b * k); };

export function uniformes() {
  const h = Math.cos(SOL.alto);
  const de = (value) => ({ value });
  return {
    solDir: de(new T.Vector3(Math.sin(SOL.giro) * h, Math.sin(SOL.alto), Math.cos(SOL.giro) * h)),
    solColor: de(lineal('#ffdfae', 4.3 / Math.PI)), cieloLuz: de(lineal('#d3e8ff', 1.75 / Math.PI)), sueloLuz: de(lineal('#a4b676', 1.5 / Math.PI)),
    nieblaColor: de(lineal('#cfe4ea')), nieblaFuerza: de(0.000075), reloj: de(0),
    horno: de(null), tinteSuelo: de(null), alturas: de(null), plano: de(null), rejilla: de(new T.Vector4()), rejillaN: de(new T.Vector2()),
    viva: de(null), aViva: de(new T.Matrix4()), vivaPaso: de(0.001),
    laminas: de(null), manchas: de(null), panorama: de(null),
    espejo: de(null), aEspejo: de(new T.Matrix4()), hayEspejo: de(0), nivel: de(0),
    atlas: de(null), ramas: de(null), fotos: de(null), fotosR: de(null),
  };
}

/** A lo lejos, primero aparece la foto del árbol encima y luego se va el árbol: así no se ve el cambio. a1.w: 3, el árbol; 4, la foto. */
const FUNDIR = `
  #ifdef FUNDE
    float lejania = distance(a0.xyz, cameraPosition); funde = a1.w < 2.5 ? 1.0 : a1.w < 3.5 ? 1.0 - smoothstep(${((FUNDIDO.medio[0] + FUNDIDO.medio[1]) / 2).toFixed(1)}, ${FUNDIDO.medio[1].toFixed(1)}, lejania) : smoothstep(${FUNDIDO.medio[0].toFixed(1)}, ${((FUNDIDO.medio[0] + FUNDIDO.medio[1]) / 2).toFixed(1)}, lejania);
  #endif`;

/** Lo que crece una rama principal cuando las extras no se ven, para que la copa abulte lo mismo. */
export const CRECE = 1.42;
/** Las ramas de más encogen hasta desaparecer según se aleja el árbol, y las principales crecen para tapar el hueco. */
const HOJEAR = `
  #ifdef HOJAS
    float lejosR = smoothstep(${FUNDIDO.cerca.map((m) => m.toFixed(1)).join()}, distance(a0.xyz, cameraPosition)); int deR = int(tinte.a * 255.0 / 40.0 + 0.5);
    if (deR == 2 || deR == 6) { p.xyz = eje + (p.xyz - eje) * (deR == 2 ? mix(1.0, ${CRECE}, lejosR) : 1.0 - lejosR);
      p.xyz += vec3(sin(reloj * 1.3 + a0.x + eje.y * 2.0), 0.5 * sin(reloj * 1.9 + eje.x * 3.0), sin(reloj * 1.1 + a0.z + eje.x * 2.0)) * 0.035 * length(p.xyz - eje); }
  #endif`;

const VERTICE = `
attribute vec4 nor; attribute vec4 tinte;
#ifdef LOTE
  attribute vec4 a0; attribute vec4 a1; attribute vec4 a2;
#endif
#ifdef HOJAS
  attribute vec3 eje; uniform float reloj;
#endif
varying vec3 P; varying vec3 N; varying vec4 C; varying vec2 uvM; varying float hueco;
#ifdef FUNDE
  varying float funde;
#endif
void main() {
  vec4 p = modelMatrix * vec4(position, 1.0); ${HOJEAR}
  vec3 n = nor.xyz; C = vec4(tinte.rgb * tinte.rgb * ${TOPE}, tinte.a); hueco = nor.w; uvM = uv;
  #ifdef LOTE
    float s = sin(a0.w), c = cos(a0.w); vec3 t = a1.xyx;
    p.xyz *= t; n /= t; p.xyz = vec3(c * p.x + s * p.z, p.y, c * p.z - s * p.x) + a0.xyz; n = vec3(c * n.x + s * n.z, n.y, c * n.z - s * n.x);
    C.rgb *= a2.rgb * a2.rgb * ${TOPE};
  #endif
  P = p.xyz; N = n; gl_Position = projectionMatrix * viewMatrix * p;
  ${FUNDIR}
}`;

const CABEZA = `
varying vec3 P; varying vec3 N; varying vec4 C; varying vec2 uvM; varying float hueco;
#ifdef FUNDE
  varying float funde;
#endif
uniform highp sampler2DArray laminas; uniform sampler2D dibujo, atlas, ramas;
${HORNO}${VIVA}${LUCES}${RUIDO}${MATERIA}
float rug = 0.92, tapa = 1.0;
/** Pega una lámina: relieve en los ejes U y V, rugosidad y tono. */
vec3 pegar(float capa, vec2 p, vec3 U, vec3 V, float fuerza, float tono, inout vec3 alb) {
  vec4 q = texture(laminas, vec3(p, capa)); rug = q.b; alb *= mix(1.0, q.a * 2.0, tono);
  #ifdef RELIEVE
    vec2 g = (q.rg * 2.0 - 1.0) * fuerza; return U * g.x + V * g.y;
  #else
    return vec3(0.0);
  #endif
}
#ifdef REAL
  uniform highp sampler2DArray fotos, fotosR;
  /** Pega una foto: su dibujo respecto a su color medio, para teñirla con el color de cada sitio, y su relieve. */
  vec3 foto(int capa, vec2 p, vec3 U, vec3 V, float fuerza, inout vec3 alb) {
    vec3 media = capa == 0 ? vec3(0.277, 0.26, 0.247) : capa == 1 ? vec3(0.36, 0.272, 0.128) : capa == 2 ? vec3(0.187, 0.082, 0.031) : vec3(0.152, 0.126, 0.076);
    vec3 q = texture(fotos, vec3(p, float(capa))).rgb; alb *= q * q / media; vec4 r = texture(fotosR, vec3(p, float(capa))); rug = r.b;
    #ifdef RELIEVE
      vec2 g = (r.rg * 2.0 - 1.0) * fuerza; return U * g.x - V * g.y;
    #else
      return vec3(0.0);
    #endif
  }
#endif
#if defined(RELIEVE) || defined(RUGOSO) || defined(RUIDOSO)
  #define CON_LAMINAS
#endif
const vec3 X = vec3(1, 0, 0), Y = vec3(0, 1, 0), Z = vec3(0, 0, 1);
`;

const CUERPOS = {
  SUELO: `
    vec4 q = enCapa(P.xz); vec4 h = mirarHorno(q); vec3 alb = C.rgb; float nieve = C.a;
    #ifdef CERCANO
      if (q.z >= 0.0) { alb = texture(tinteSuelo, vec3(alBorde(q.xy, 256.0), q.z)).rgb; alb *= alb; }
    #endif
    alb *= texture2D(dibujo, uvM).rgb;
    float lejos = distance(P, cameraPosition);
    #ifdef RUIDOSO
      float m = mancha(P.xz, 9.0) * 0.55 + mancha(P.zx, 41.0) * 0.45; alb *= 0.6 + 0.8 * m; alb = mix(alb, alb * vec3(1.18, 1.02, 0.7), smoothstep(0.52, 0.8, mancha(P.xz + 70.0, 23.0)) * 0.7);
    #endif
    #ifdef REAL
      alb = natural(alb); vec3 llana = alb; vec3 g = foto(1, P.xz / 2.3, X, Z, 1.1, alb); float junto = smoothstep(120.0, 15.0, lejos);
      alb = mix(llana, alb, 0.35 + 0.55 * junto); n = normalize(n + g * junto); rug = 0.96;
    #elif defined(CON_LAMINAS)
      if (lejos < 260.0) n = normalize(n + pegar(2.0, P.xz / 3.1, X, Z, 0.8, 0.4, alb) * smoothstep(260.0, 60.0, lejos));
      rug = 0.96;
    #endif
    float hue = 1.0;
    #ifdef HUECOS
      hue = h.b;
    #endif
    float sol = sombraViva(P);
    #ifdef HORNEADA
      sol *= SOL_HORNEADO(h);
    #endif
    alb = mix(alb, vec3(5.5), nieve);
    c = iluminar(alb, n, v, sol, hue, rug, 0.0);`,
  ASFALTO: `
    vec4 h = mirarHorno(enCapa(P.xz)); vec3 alb = texture2D(dibujo, uvM).rgb;
    float pinta = smoothstep(0.55, 0.8, alb.g);
    #ifdef RUIDOSO
      alb *= mix(vec3(1.0), vec3(0.72, 0.705, 0.68) + 0.5 * mancha(P.xz, 5.0) , 1.0 - pinta * 0.7);
    #endif
    #ifdef REAL
      float lejos = distance(P, cameraPosition); float gris = dot(alb, vec3(0.3, 0.6, 0.1)); vec3 a = mix(vec3(1.0, 0.985, 0.95) * gris * 0.62, vec3(0.62, 0.61, 0.58), pinta); vec3 llana = a;
      vec3 g = foto(0, P.xz / 3.1, X, Z, 1.2, a); alb = mix(a, mix(llana, a, 0.35), pinta); n = normalize(n + g * smoothstep(60.0, 12.0, lejos) * (1.0 - 0.6 * pinta)); rug = mix(rug, 0.6, pinta);
    #elif defined(CON_LAMINAS)
      float lejos = distance(P, cameraPosition);
      n = normalize(n + pegar(0.0, P.xz / 0.85, X, Z, mix(1.25, 0.4, pinta) * smoothstep(90.0, 20.0, lejos), mix(0.6, 0.15, pinta), alb)); rug = mix(rug * 0.9, 0.55, pinta);
    #endif
    float hue = 1.0;
    #ifdef HUECOS
      hue = h.b;
    #endif
    float sol = sombraViva(P);
    #ifdef HORNEADA
      sol *= SOL_HORNEADO(h);
    #endif
    c = iluminar(alb, n, v, sol, hue, rug, 0.0);`,
  ARCEN: `
    vec4 h = mirarHorno(enCapa(P.xz)); vec3 alb = C.rgb; float verde = C.a;
    #ifdef REAL
      vec3 a = vec3(0.27, 0.245, 0.205); vec3 r = foto(2, P.xz / 1.9, X, Z, 1.2, a); a = mix(vec3(dot(a, vec3(0.3, 0.6, 0.1))), a, 0.5); vec3 b = natural(alb); vec3 r2 = foto(1, P.xz / 2.3, X, Z, 1.1, b); alb = mix(a, b, verde); n = normalize(n + mix(r, r2, verde));
    #elif defined(CON_LAMINAS)
      vec3 g = alb; vec3 r = pegar(1.0, P.xz / 1.7, X, Z, 1.0, 1.0, g); alb = mix(g * 1.05, alb * texture2D(dibujo, uvM).rgb, verde); n = normalize(n + r * (1.0 - verde));
    #else
      alb *= texture2D(dibujo, uvM).rgb;
    #endif
    #ifdef RUIDOSO
      alb *= 0.78 + 0.44 * mancha(P.xz, 3.0);
    #endif
    float hue = 1.0;
    #ifdef HUECOS
      hue = h.b;
    #endif
    float sol = sombraViva(P);
    #ifdef HORNEADA
      sol *= SOL_HORNEADO(h);
    #endif
    c = iluminar(alb, n, v, sol, hue, rug, 0.0);`,
  // El canal alfa del color dice de qué es cada trozo: 0 liso, 1 tronco, 2 hoja, 3 pared, 4 teja, 5 cristal
  SOLIDO: `
    vec3 alb = C.rgb; int de = int(C.a * 255.0 / 40.0 + 0.5); float hoja = 0.0; float hue = 1.0;
    #ifdef HUECOS
      hue = hueco;
    #endif
    #ifdef HOJAS
      if (de == 2 || de == 6) {
        vec4 r = texture2D(ramas, uvM); float mip = max(0.0, log2(max(length(dFdx(uvM)), length(dFdy(uvM))) * 1024.0)); r.a *= 1.0 + mip * 0.14;
        tapa = clamp((r.a - 0.5) / max(fwidth(r.a), 0.08) + 0.5, 0.0, 1.0); if (tapa < 0.12) discard; alb *= r.rgb * 1.45; de = 2; if (!gl_FrontFacing) n = normalize(mix(-n, n, 0.75));
      }
    #endif
    if (de == 2) { hoja = 1.0; rug = 0.9;
      // En la foto de los árboles lejanos el tinte de cada uno se pone después: ahí se apaga entonces
      #ifndef HOJA_HORNO
        alb = natural(alb);
        #ifdef REAL
          alb *= 0.9;
        #endif
      #endif
    }
    #ifdef REAL
      else if (de == 1) { vec3 U = normalize(cross(Y, n) + 1e-4); alb = mix(vec3(dot(alb, vec3(0.3, 0.6, 0.1))), alb, 0.6) * 0.8; n = normalize(n + foto(3, vec2(dot(P, U), P.y) / 1.1, U, -Y, 1.4, alb)); }
    #endif
    #ifdef CON_LAMINAS
      else if (de == 1) { vec3 U = normalize(cross(Y, n) + 1e-4); alb *= vec3(0.9, 0.82, 0.75); n = normalize(n + pegar(3.0, vec2(dot(P, U) * 0.9, P.y * 0.5), U, Y, 1.3, 1.0, alb)); }
      else if (de >= 3) {
        vec3 U = abs(n.y) > 0.98 ? X : normalize(cross(Y, n)); vec3 V = cross(n, U); vec2 p = vec2(dot(P, U), dot(P, V));
        if (de == 5) rug = 0.12;
        else if (de == 4) n = normalize(n + pegar(5.0, vec2(p.x, -p.y * 0.8) / 1.3, U, -V, 1.1, 1.0, alb));
        else n = normalize(n + pegar(4.0, p / 2.6, U, V, 0.6, 0.75, alb));
      }
    #endif
    c = iluminar(alb, n, v, sombraViva(P), hue, rug, hoja);
    c = filo(c, n, v, hue, hoja > 0.0 ? alb * 1.6 : vec3(1.0));`,
  AGUA: `
    float lejos = distance(P, cameraPosition); vec3 alb = C.rgb * texture2D(dibujo, uvM - vec2(0.0, reloj * 0.075)).rgb;
    float sol = sombraViva(P); vec4 q = enCapa(P.xz); vec4 h = mirarHorno(q);
    #ifdef HORNEADA
      sol *= SOL_HORNEADO(h);
    #endif
    vec2 r = vec2(0.0);
    #ifdef RELIEVE
      r = (texture(laminas, vec3(uvM * vec2(3.1, 1.6) - vec2(0.0, reloj * 0.11), 2.0)).rg + texture(laminas, vec3(uvM.yx * vec2(2.3, 4.7) + vec2(reloj * 0.07, 0.0), 2.0)).rg - 1.0);
      n = normalize(vec3(r.x * 0.16, 1.0, r.y * 0.16));
    #endif
    c = alb * (ambiente(n.y) + solColor * max(dot(n, solDir), 0.0) * sol);
    #if defined(CAUSTICAS) || defined(REFLEJO)
      // Lo que se ve dentro del agua: verde oscuro en lo hondo
      c = mix(c, vec3(0.018, 0.085, 0.082) * (0.5 + 0.8 * sol), 0.72);
    #endif
    #ifdef CAUSTICAS
      float hondo = q.z < 0.0 ? 9.0 : P.y - mirarAltura(q);
      if (hondo < 2.2 && lejos < 220.0) {
        // El fondo, con la red de luz que dibuja el sol al pasar por las olas
        vec2 f = P.xz + r * 0.25 - v.xz / max(v.y, 0.25) * max(hondo, 0.0) * 0.6; vec4 g = texture(laminas, vec3(f / 2.1, 1.0));
        vec2 e = f * 0.55; float t = reloj * 0.55; float red = 1.0;
        for (int i = 0; i < 2; i++) { e += vec2(sin(e.y * 1.7 + t), cos(e.x * 1.5 - t * 0.8)) * 0.6; float w = abs(sin(e.x * 2.1 + t * 0.7) + cos(e.y * 2.3 - t * 0.6)); red *= smoothstep(0.0, 0.75, w); }
        vec3 fondo = vec3(0.34, 0.29, 0.19) * (0.4 + 1.2 * g.a);
        fondo *= cieloLuz * 0.6 + solColor * sol * (0.42 + 1.7 * (1.0 - red) * smoothstep(0.0, 0.25, hondo));
        c = mix(c, fondo * vec3(0.72, 1.0, 0.86), exp(-max(hondo, 0.0) * 1.5));
      }
    #endif
    #ifdef REFLEJO
      float nv = max(dot(n, v), 0.0); float F = 0.03 + 0.97 * pow(1.0 - nv, 4.0);
      vec3 refl = cieloLuz * 1.1;
      if (hayEspejo > 0.5) { vec4 e = aEspejo * vec4(P.x, nivel, P.z, 1.0); refl = texture2D(espejo, clamp(e.xy / e.w + r * vec2(0.014, 0.04) * min(1.0, 30.0 / lejos), 0.002, 0.998)).rgb; }
      c = mix(c, refl, F);
    #endif
    #ifdef RUGOSO
      vec3 hh = normalize(solDir + v); vec2 br = texture(laminas, vec3(uvM * vec2(9.0, 5.0) + vec2(reloj * 0.05, -reloj * 0.2), 2.0)).rg - 0.5;
      vec3 nb = normalize(vec3(br.x * 0.5 + r.x * 0.1, 1.0, br.y * 0.5 + r.y * 0.1)); c += solColor * sol * pow(max(dot(nb, hh), 0.0), 420.0) * 7.0;
    #endif`,
  CHAPA: `
    vec4 t = texture2D(atlas, uvM); c = iluminar(t.rgb * t.rgb * 2.0, n, v, sombraViva(P), 1.0, 0.5, 0.0) + t.rgb * t.rgb * 0.3;`,
  IMPOSTOR: `
    vec4 t = texture2D(atlas, uvM); if (t.a < 0.2) discard; t.rgb /= t.a; tapa = clamp((t.a - 0.42) / max(fwidth(t.a), 0.1) + 0.5, 0.0, 1.0);
    c = t.rgb * t.rgb * 2.0 * natural(C.rgb);`,
};

const fragmento = (cual) => `${cual === 'AGUA' ? 'uniform sampler2D espejo; uniform mat4 aEspejo; uniform float hayEspejo, nivel;' : ''}${CABEZA}
void main() {
  #ifdef FUNDE
    if (funde < 0.02) discard;
  #endif
  vec3 n = normalize(N), v = normalize(cameraPosition - P), c;
  ${CUERPOS[cual]}
  #ifdef HOJA_HORNO
    gl_FragColor = vec4(sqrt(clamp(c * 0.5, 0.0, 1.0)), 1.0);
  #else
    #ifdef FUNDE
      tapa *= funde;
    #endif
    gl_FragColor = vec4(enNiebla(c, distance(P, cameraPosition)), tapa);
  #endif
}`;

/** Los letreros planos que dan siempre la cara: cada árbol lejano es uno, con la foto que toca según desde dónde se mira. */
const VERTICE_IMPOSTOR = `
attribute vec4 a0; attribute vec4 a1; attribute vec4 a2; uniform vec4 fichas[4]; uniform float vistas;
varying vec3 P; varying vec3 N; varying vec4 C; varying vec2 uvM; varying float hueco;
#ifdef FUNDE
  varying float funde;
#endif
void main() {
  vec4 f = fichas[int(a1.z + 0.5)]; vec2 mira = a0.xz - cameraPosition.xz; float a = atan(mira.x, mira.y); vec2 lado = normalize(vec2(mira.y, -mira.x) + 1e-5);
  // Ancho, alto y pie de la foto, en metros
  vec3 p = a0.xyz + vec3(-lado.x, 0.0, -lado.y) * position.x * f.x * a1.x + vec3(0.0, (position.y * f.y + f.z) * a1.y, 0.0);
  float cual = mod(floor(a / 6.2831853 * vistas + 0.5) + vistas, vistas);
  uvM = vec2((cual + position.x + 0.5) / vistas, (f.w + position.y) / 4.0);
  P = p; N = vec3(0, 1, 0); C = vec4(a2.rgb * a2.rgb * ${TOPE}, 0.0); hueco = 1.0; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
  ${FUNDIR}
}`;

/** Guarda todas las pinturas, para ponerles y quitarles mejoras a la vez. */
export class Materiales {
  todos = new Set();
  #puestas = {};

  constructor() { this.u = uniformes(); }

  crear(cual, { dibujo = null, defines = {}, vertice = cual === 'IMPOSTOR' ? VERTICE_IMPOSTOR : VERTICE, uniforms = {}, ...resto } = {}) {
    return this.apuntar(new T.ShaderMaterial({ uniforms: { ...this.u, dibujo: { value: dibujo }, ...uniforms }, vertexShader: vertice, fragmentShader: fragmento(cual), defines, ...resto }));
  }

  /** Para las que llegan hechas de fuera. */
  apuntar(m) {
    m.userData.propios = { ...m.defines };
    m.defines = { ...m.userData.propios, ...this.#puestas };
    this.todos.add(m);
    return m;
  }

  /** @param puestas los #define de las mejoras encendidas */
  poner(puestas) {
    this.#puestas = puestas;
    for (const m of this.todos) {
      m.defines = { ...m.userData.propios, ...puestas };
      m.needsUpdate = true;
    }
  }
}
