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
vec4 mirarHorno(vec4 q) { return q.z < 0.0 ? vec4(1.0, 1.0, 1.0, 0.0) : textureLod(horno, vec3(alBorde(q.xy, float(textureSize(horno, 0).x)), q.z), 0.0); }
/** Cuánto árbol hay encima, de 0 a 1. */
float mirarArbol(vec4 q) { return textureLod(alturas, vec3(alBorde(q.xy, 128.0), q.z), 0.0).g; }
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

/** aireAzul y aireSol: el color del aire, a la sombra y mirando al sol. deBruma: densidad y nivel de la niebla del valle; deNube: tamaño, paso y fuerza de las sombras de las nubes. */
export const LUCES = `
uniform vec3 solDir, solColor, cieloLuz, sueloLuz, nieblaColor, aireAzul, aireSol; uniform float nieblaFuerza, reloj, turbio, mojado, llueve, nevado, gris; uniform vec2 deBruma; uniform vec3 deCielo;
vec3 aireHacia(float mira) { return aireAzul + aireSol * (0.10 + 0.9 * pow(max(mira, 0.0), 7.0)); }
/** Lo que se pierde y lo que se suma de aquí al punto p. */
vec3 enNiebla(vec3 c, vec3 p) {
  vec3 r = p - cameraPosition; float d = max(length(r), 0.01), mira = dot(r, solDir) / d;
  #ifdef DISPERSA
    // El azul se pierde antes que el rojo: lo lejano se va al color del aire
    vec3 pasa = exp(-d * turbio * mix(vec3(0.62, 0.9, 1.35), vec3(1.0), gris)); c = c * pasa + (1.0 - pasa) * aireHacia(mira);
  #else
    float f = d * nieblaFuerza; c = mix(nieblaColor, c, exp(-f * f));
  #endif
  #ifdef ALTURA
    // La niebla se posa en lo bajo del valle
    float t = clamp(r.y * 0.034, -5.0, 60.0); float g = abs(t) < 1e-3 ? 1.0 : (1.0 - exp(-t)) / t;
    float n = 1.0 - exp(-deBruma.x * exp(-0.034 * max(cameraPosition.y - deBruma.y, -4.0)) * max(d - 14.0, 0.0) * g); c = mix(c, nieblaColor + aireSol * 0.55 * pow(max(mira, 0.0), 5.0), min(n, 0.94));
  #endif
  return c;
}
#ifdef TUNEL
  /** Dentro de un túnel no hay cielo ni sol: dos filas de lámparas, una cada siete metros. bocas: boca y rumbo de cada uno; delTunel: largo, suelo y fuerza. */
  uniform vec4 bocas[2]; uniform vec3 delTunel;
  float enTunel(vec3 p, out int cual) {
    float f = 0.0; cual = 0;
    for (int i = 0; i < 2; i++) { vec2 r = p.xz - bocas[i].xy; float m = dot(r, bocas[i].zw), l = abs(r.y * bocas[i].z - r.x * bocas[i].w); if (l < 5.7 && m > -6.0 && m < delTunel.x + 6.0) { f = smoothstep(-5.0, 12.0, m) * smoothstep(delTunel.x + 5.0, delTunel.x - 12.0, m); cual = i; } }
    return f;
  }
  vec3 deLamparas(vec3 p, vec3 n, int i) {
    vec3 D = vec3(bocas[i].z, 0.0, bocas[i].w), R = vec3(-D.z, 0.0, D.x), r = p - vec3(bocas[i].x, delTunel.y, bocas[i].y); float m = dot(r, D), l = dot(r, R), c = (floor(m / 7.0) + 0.5) * 7.0, s = 0.0;
    for (int k = -1; k <= 1; k++) for (int j = -1; j <= 1; j += 2) { vec3 L = D * (c + float(k) * 7.0 - m) + R * (float(j) * 2.5 - l) + vec3(0.0, 5.35 - r.y, 0.0); float q = dot(L, L); L /= sqrt(q); s += max(dot(n, L), 0.0) * (0.15 + 0.85 * max(L.y, 0.0)) / (q + 0.5); }
    return vec3(1.0, 0.85, 0.64) * s * delTunel.z;
  }
#endif
#ifdef NOCHE
  uniform vec4 faroles[6], foco; uniform vec3 focoHacia;
  /** De noche: las seis farolas más cercanas y el foco de la bici. w: cuánto lucen. */
  vec3 deNoche(vec3 p, vec3 n) {
    vec3 s = vec3(0.0);
    for (int i = 0; i < 6; i++) { vec3 L = faroles[i].xyz - p; float q = dot(L, L); if (faroles[i].w < 0.01 || q > 1600.0) continue; L /= sqrt(q); s += vec3(1.0, 0.66, 0.34) * faroles[i].w * (0.25 + 0.75 * max(dot(n, L), 0.0)) * smoothstep(-0.1, 0.55, L.y) * 26.0 / (q + 22.0) * (1.0 - q / 1600.0); }
    if (foco.w > 0.01) { vec3 L = p - foco.xyz; float d = length(L); L /= d; s += vec3(1.0, 0.95, 0.86) * foco.w * smoothstep(0.86, 0.995, dot(L, focoHacia)) * (0.3 + 0.7 * max(dot(n, -L), 0.0)) * 190.0 / (d * d + 130.0) * smoothstep(0.6, 2.2, d); }
    return s;
  }
#endif
vec3 ambiente(float y) { return mix(sueloLuz, cieloLuz, y * 0.5 + 0.5); }
`;

export const MATERIA = `
/** Los verdes del dibujo, llevados a los del campo: menos vivos y más oscuros. */
vec3 natural(vec3 c) { float l = dot(c, vec3(0.3, 0.6, 0.1)); return mix(vec3(l), c, 0.60) * vec3(0.60, 0.545, 0.47); }

/** alb: color; sol: cuánto le da, de 0 a 1; hueco: oclusión; rug: rugosidad; hoja: cuánta luz deja pasar. */
vec3 iluminar(vec3 alb, vec3 n, vec3 v, float sol, float hueco, float rug, float hoja) {
  #ifdef EN_MUNDO
  if (nevado > 0.005) {
    // Cuaja en lo llano y en lo que mira arriba, a corros
    float posa = smoothstep(1.02 - 0.72 * nevado, 1.12 - 0.5 * nevado, n.y * 0.72 + 0.45 * mancha(P.xz, 3.1)) * min(1.0, nevado * 1.6) * cuaja;
    #ifdef TUNEL
      int cualT; posa *= 1.0 - smoothstep(0.0, 0.3, enTunel(P, cualT));
    #endif
    alb = mix(alb, vec3(0.80, 0.84, 0.90), posa); rug = mix(rug, 0.7, posa); hoja *= 1.0 - posa;
  }
  #endif
  float nl = max(dot(n, solDir), 0.0);
  vec3 c = alb * (ambiente(n.y) * hueco + solColor * nl * sol);
  #if defined(NOCHE) && defined(EN_MUNDO)
    c += alb * deNoche(P, n);
  #endif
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
