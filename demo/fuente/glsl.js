// Los trozos de sombreado que comparten todas las cosas de la demo. Todo en coordenadas del mapa y con luz lineal.
// Cada mejora gráfica es un #define: apagada, ni se compila, así que lo que cuesta se mide de verdad.

/** Lo que se mira en las láminas horneadas: capas de 128 metros, y un plano que dice qué capa toca en cada sitio. */
export const HORNO = `
uniform highp sampler2DArray horno, tinteSuelo, alturas; uniform sampler2D plano; uniform vec4 rejilla; uniform vec2 rejillaN;
/** xy: sitio dentro de la capa; z: qué capa, o -1; w: altura de la que parte. */
vec4 enCapa(vec2 p) {
  vec2 q = (p - rejilla.xy) / rejilla.z; vec2 c = floor(q);
  if (c.x < 0.0 || c.y < 0.0 || c.x >= rejillaN.x || c.y >= rejillaN.y) return vec4(0.0, 0.0, -1.0, 0.0);
  vec2 d = texelFetch(plano, ivec2(c), 0).rg; return vec4(q - c, d);
}
vec2 alBorde(vec2 u, float n) { return (u * (n - 1.0) + 0.5) / n; }
/** Sol duro, sol suave, hueco (oclusión) y alto de la hierba. */
vec4 mirarHorno(vec4 q) { return q.z < 0.0 ? vec4(1.0, 1.0, 1.0, 0.0) : textureLod(horno, vec3(alBorde(q.xy, 512.0), q.z), 0.0); }
float mirarAltura(vec4 q) { return q.w + textureLod(alturas, vec3(alBorde(q.xy, 128.0), q.z), 0.0).r; }
#ifdef SUAVE
  #define SOL_HORNEADO(h) (h).g
#else
  #define SOL_HORNEADO(h) (h).r
#endif
`;

/** La sombra que se calcula en cada imagen: la de la bici y, sin luz horneada, la de todo lo que hay a 35 metros. */
export const VIVA = `
uniform highp sampler2DShadow viva; uniform mat4 aViva; uniform float vivaPaso;
float sombraViva(vec3 p) {
  #ifdef HOJA_HORNO
    return 1.0;
  #endif
  vec3 c = (aViva * vec4(p, 1.0)).xyz;
  if (min(c.x, c.y) < 0.004 || max(c.x, c.y) > 0.996 || c.z > 1.0) return 1.0;
  #ifdef SUAVE
    float s = 0.0;
    for (int i = 0; i < 9; i++) { float a = float(i) * 2.4; s += texture(viva, vec3(c.xy + vec2(cos(a), sin(a)) * sqrt(float(i) + 0.4) * vivaPaso * 0.75, c.z)); }
    return s / 9.0;
  #else
    return texture(viva, c);
  #endif
}
`;

export const LUCES = `
uniform vec3 solDir, solColor, cieloLuz, sueloLuz, nieblaColor; uniform float nieblaFuerza, reloj;
vec3 enNiebla(vec3 c, float d) { float f = d * nieblaFuerza; return mix(nieblaColor, c, exp(-f * f)); }
vec3 ambiente(float y) { return mix(sueloLuz, cieloLuz, y * 0.5 + 0.5); }
`;

export const MATERIA = `
/** Los verdes del dibujo, llevados a los del campo: menos vivos y más oscuros. */
vec3 natural(vec3 c) {
  #ifdef REAL
    float l = dot(c, vec3(0.3, 0.6, 0.1)); return mix(vec3(l), c, 0.68) * vec3(0.64, 0.55, 0.48);
  #else
    return c;
  #endif
}

/** alb: color; sol: cuánto le da, de 0 a 1; hueco: oclusión; rug: rugosidad; hoja: cuánta luz deja pasar. */
vec3 iluminar(vec3 alb, vec3 n, vec3 v, float sol, float hueco, float rug, float hoja) {
  float nl = max(dot(n, solDir), 0.0);
  vec3 c = alb * (ambiente(n.y) * hueco + solColor * nl * sol);
  #ifdef RUGOSO
    vec3 h = normalize(solDir + v); float nh = max(dot(n, h), 0.0), nv = max(dot(n, v), 0.0); float a = rug * rug; float a2 = a * a;
    float d = nh * nh * (a2 - 1.0) + 1.0; float lh = max(dot(solDir, h), 0.1);
    float f = 0.04 + 0.96 * pow(1.0 - nv, 5.0);
    c += solColor * sol * nl * 0.04 * a2 / (d * d * lh * lh * (rug * 4.0 + 2.0)) + cieloLuz * f * (1.0 - rug) * hueco;
  #endif
  #ifdef TRANSLUZ
    if (hoja > 0.0) c += alb * vec3(1.25, 1.15, 0.45) * solColor * sol * hoja * (0.22 + 0.9 * pow(max(dot(-v, solDir), 0.0), 3.0)) * (0.35 + 0.65 * hueco);
  #endif
  return c;
}
#ifdef BORDE
vec3 filo(vec3 c, vec3 n, vec3 v, float hueco, vec3 tinte) {
  float b = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 3.0);
  return c + (cieloLuz * 0.35 + solColor * 0.55 * pow(max(dot(-v, solDir), 0.0), 2.0)) * b * hueco * 0.55 * tinte;
}
#else
  #define filo(c, n, v, hueco, tinte) (c)
#endif
`;

/** Ruido barato: una lámina de manchas ya hecha, mirada a dos tamaños. */
export const RUIDO = `
uniform sampler2D manchas;
float mancha(vec2 p, float tam) { return texture2D(manchas, p / (tam * 32.0)).r; }
`;
