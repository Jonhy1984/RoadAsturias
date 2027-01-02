// Las pinturas de la demo: suelo, asfalto, arcén, sólidos (árboles y casas), agua e impostores.
import * as T from '../../js/terceros/three.module.min.js';
import { HORNO, LUCES, MATERIA, RUIDO, VIVA } from './glsl.js';

/** Metros entre los que un detalle de árbol se funde con el siguiente. */
export const FUNDIDO = { cerca: [24, 46], medio: [86, 112] };
export const TOPE = 1.5; // los colores se guardan en 8 bits como raíz de c / TOPE

/** Lo que comparten todas las pinturas. Los colores de la luz los pone natural.js. */
export function uniformes() {
  const de = (value) => ({ value });
  const color = () => de(new T.Vector3());
  return {
    solDir: de(new T.Vector3(0, 1, 0)), solColor: color(), cieloLuz: color(), sueloLuz: color(), nieblaColor: color(), aireAzul: color(), aireSol: color(),
    nieblaFuerza: de(0.0001), apaga: de(0), turbio: de(0.00006), deBruma: de(new T.Vector2()), encendido: de(0), mojado: de(1), llueve: de(1), nevado: de(0), gris: de(0), estrellas: de(0), deCielo: de(new T.Vector3(1, 1, 1)), // el tiempo (clima.js): lo mojado del suelo, lo que cae, la nieve posada y lo que queda de la luz del cielo
    faroles: de(Array.from({ length: 6 }, () => new T.Vector4(0, -1000, 0, 0))), foco: de(new T.Vector4(0, -1000, 0, 0)), focoHacia: de(new T.Vector3(0, 0, 1)), // de noche: las farolas de al lado y el foco de la bici
    viento: de(0), reloj: de(0),
    horno: de(null), tinteSuelo: de(null), alturas: de(null), plano: de(null), rejilla: de(new T.Vector4()), rejillaN: de(new T.Vector2()),
    viva: de(null), aViva: de(new T.Matrix4()), vivaPaso: de(0.001),
    laminas: de(null), manchas: de(null), panorama: de(null),
    espejo: de(null), aEspejo: de(new T.Matrix4()), hayEspejo: de(0), nivel: de(0),
    fotoCerca: de(null), fotoLejos: de(null), deCerca: de(new T.Vector4()), deLejos: de(new T.Vector4()), // la foto aérea, de cerca y de lejos: esquina y medidas
    bocas: de([new T.Vector4(0, 0, 0, 1), new T.Vector4(0, 0, 0, 1)]), delTunel: de(new T.Vector3()), // los túneles: la boca y hacia dónde van; largo, altura del suelo y fuerza de las lámparas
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
    float lejosR = smoothstep(${FUNDIDO.cerca.map((m) => m.toFixed(1)).join()}, distance(a0.xyz, cameraPosition)); int deR = int(tinte.a * 255.0 / 20.0 + 0.5);
    if (deR == 2 || deR == 6) { p.xyz = eje + (p.xyz - eje) * (deR == 2 ? mix(1.0, ${CRECE}, lejosR) : 1.0 - lejosR);
      p.xyz += vec3(sin(reloj * 1.3 + a0.x + eje.y * 2.0), 0.5 * sin(reloj * 1.9 + eje.x * 3.0), sin(reloj * 1.1 + a0.z + eje.x * 2.0)) * 0.035 * length(p.xyz - eje); }
  #endif`;

const VERTICE = `
attribute vec4 nor; attribute vec4 tinte;
#ifdef LOTE
  attribute vec4 a0; attribute vec4 a1; attribute vec4 a2;
#endif
uniform float reloj;
#ifdef HOJAS
  attribute vec3 eje;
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
  #ifdef ES_AGUA
    #ifdef OLAS
      p.y += (sin(p.x * 0.55 + reloj * 1.1) + sin(p.z * 0.8 - reloj * 1.4) + sin((p.x + p.z) * 1.3 + reloj * 1.9)) * 0.035;
    #endif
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
#define EN_MUNDO
float rug = 0.92, cuaja = 1.0;
${HORNO}${VIVA}${LUCES}${RUIDO}${MATERIA}
float tapa = 1.0;
uniform highp sampler2DArray fotos, fotosR; uniform sampler2D panorama; uniform float encendido;
const vec3 MEDIAS[9] = vec3[9](vec3(0.277, 0.26, 0.247), vec3(0.36, 0.272, 0.128), vec3(0.187, 0.082, 0.031), vec3(0.152, 0.126, 0.076), vec3(0.313, 0.262, 0.178), vec3(0.467, 0.462, 0.443), vec3(0.346, 0.105, 0.032), vec3(0.1, 0.071, 0.054), vec3(0.268, 0.173, 0.102));
/** Pega una foto: su dibujo respecto a su color medio, para teñirla con el color de cada sitio, y su relieve. */
vec3 foto(int capa, vec2 p, vec3 U, vec3 V, float fuerza, inout vec3 alb) {
  vec3 q = texture(fotos, vec3(p, float(capa))).rgb; alb *= q * q / MEDIAS[capa]; vec4 r = texture(fotosR, vec3(p, float(capa))); rug = r.b;
  #ifdef RELIEVE
    vec2 g = (r.rg * 2.0 - 1.0) * fuerza; return U * g.x - V * g.y;
  #else
    return vec3(0.0);
  #endif
}
/** El cielo en una dirección, para lo que refleja. */
vec3 delCielo(vec3 d, float borroso) { float y = max(d.y, 0.02); vec3 c = textureLod(panorama, d.xz / (1.0 + y) * 0.5 + 0.5, borroso).rgb; return mix(c * c * 4.6 * deCielo, nieblaColor, gris * 0.85); }
#ifdef LLUEVE
  /** Las ondas de las gotas en el agua quieta. */
  vec2 gotas(vec2 p) {
    vec2 s = vec2(0.0);
    for (int k = 0; k < 3; k++) {
      vec2 q = p * (2.6 + float(k)) + float(k) * 7.3; vec2 c = floor(q); vec3 h = fract(sin(vec3(dot(c, vec2(127.1, 311.7)), dot(c, vec2(269.5, 183.3)), dot(c, vec2(419.2, 371.9)))) * 43758.5453);
      float t = fract(reloj * 1.3 + h.z); vec2 r = fract(q) - 0.3 - 0.4 * h.xy; float d = length(r), o = (d - t * 0.42) * 34.0; s += r / max(d, 0.02) * sin(o) * exp(-o * o * 0.12) * (1.0 - t) * (1.0 - t);
    }
    return s;
  }
#endif
const vec3 X = vec3(1, 0, 0), Y = vec3(0, 1, 0), Z = vec3(0, 0, 1);
`;

/** Surcos ladera abajo: los que abre el agua en el monte. Devuelve alto y pendiente. */
const EROSION = `
vec3 surcos(vec2 p, vec2 dir) {
  vec2 ip = floor(p), fp = fract(p); vec3 s = vec3(0.0); float peso = 0.0;
  for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) {
    vec2 o = vec2(i, j); vec2 c = ip - o; vec2 q = fp + o - 0.25 - 0.5 * fract(sin(vec2(dot(c, vec2(127.1, 311.7)), dot(c, vec2(269.5, 183.3)))) * 43758.5453);
    float w = exp(-dot(q, q) * 2.4), m = dot(q, dir) * 6.2832; peso += w; s += vec3(cos(m), -sin(m) * dir) * w;
  }
  return s / peso;
}`;

const SOL_Y_HUECO = `
    float hue = 1.0;
    #ifdef HUECOS
      hue = h.b;
    #endif
    float sol = sombraViva(P);
    #ifdef HORNEADA
      sol *= SOL_HORNEADO(h);
    #endif`;

const CUERPOS = {
  SUELO: `
    vec4 q = enCapa(P.xz); vec4 h = mirarHorno(q); vec3 alb = C.rgb; float nieve = C.a, lejos = distance(P, cameraPosition);
    #ifdef FOTO
      vec2 fl = (P.xz - deLejos.xy) / deLejos.zw, fb = min(fl, 1.0 - fl); vec3 fa = texture2D(fotoLejos, fl).rgb;
      #ifdef CERCANO
        fa = texture2D(fotoCerca, (P.xz - deCerca.xy) / deCerca.zw).rgb;
      #endif
      alb = mix(alb, fa * fa * 1.5, smoothstep(0.0, 0.06, min(fb.x, fb.y)));
    #endif
    #ifdef CERCANO
      if (q.z >= 0.0) { alb = texture(tinteSuelo, vec3(alBorde(q.xy, 256.0), q.z)).rgb; alb *= alb; }
    #endif
    #if defined(RUIDOSO) && defined(FOTO)
      alb *= 0.84 + 0.32 * mancha(P.xz, 9.0);
    #elif defined(RUIDOSO)
      float m = mancha(P.xz, 9.0) * 0.55 + mancha(P.zx, 41.0) * 0.45; alb *= 0.6 + 0.8 * m; alb = mix(alb, alb * vec3(1.18, 1.02, 0.7), smoothstep(0.52, 0.8, mancha(P.xz + 70.0, 23.0)) * 0.7);
    #endif
    alb = natural(alb); vec3 llana = alb; vec3 g = foto(1, P.xz / 2.3, X, Z, 1.1, alb); float junto = smoothstep(120.0, 15.0, lejos);
    
    #ifdef FOTO
      // El dibujo de la hierba tiñe: donde la foto es gris (tierra, grava, cemento), solo su claro y oscuro
      alb = mix(llana * dot(alb, vec3(0.3, 0.6, 0.1)) / max(dot(llana, vec3(0.3, 0.6, 0.1)), 1e-3), alb, smoothstep(1.1, 1.45, llana.g / max(max(llana.r, llana.b), 1e-3)));
    #endif
    alb = mix(llana, alb, 0.35 + 0.55 * junto); vec3 liso = n; n = normalize(n + g * junto); rug = 0.96; float hondon = 1.0;
    #if defined(EROSION) && !defined(CERCANO) && !defined(FOTO)
      float emp = length(liso.xz) / liso.y; vec2 baja = liso.xz / max(length(liso.xz), 1e-3), dir = vec2(-baja.y, baja.x) * 1.25;
      vec3 e = vec3(0.0); float tam = 210.0, f = 0.6;
      for (int k = 0; k < 4; k++) { vec3 s = surcos(P.xz / tam, dir + vec2(-e.z, e.y) * 0.22) * f; e += s * smoothstep(0.55, 0.15, lejos * 0.0022 / tam * 4.0); tam *= 0.46; f *= 0.62; }
      float fuerte = smoothstep(0.08, 0.55, emp); n = normalize(liso + vec3(-e.y, 0.0, -e.z) * -0.34 * fuerte + g * junto); hondon = mix(1.0, clamp(0.72 + 0.42 * e.x, 0.35, 1.1), fuerte);
      // En lo pino asoma la caliza; en los regueros, monte cerrado
      float penna = smoothstep(0.55, 0.95, emp + 0.35 * e.x + 0.5 * (mancha(P.xz, 60.0) - 0.5) + smoothstep(700.0, 1500.0, P.y) * 0.45);
      vec3 roca = vec3(0.30, 0.295, 0.28); foto(8, vec2(P.x + P.z, P.y * 1.3) / 46.0, X, Y, 0.0, roca); roca = mix(vec3(dot(roca, vec3(0.3, 0.6, 0.1))), roca, 0.25); rug = 0.95;
      alb = mix(mix(alb, alb * vec3(0.45, 0.55, 0.42), smoothstep(0.1, -0.7, e.x) * fuerte), roca, penna); nieve *= 1.0 - 0.75 * smoothstep(0.75, 1.15, emp - 0.2 * e.x);
    #endif${SOL_Y_HUECO}
    #ifdef NUBES
      // Las nubes dan sombra en el monte: de cerca no, que ahí manda la luz horneada
      sol *= mix(1.0, 0.25 + 0.75 * smoothstep(0.62, 0.42, texture2D(manchas, (P.xz - solDir.xz * 9.0 + reloj * 9.0) / 9000.0).r), smoothstep(250.0, 900.0, lejos));
    #endif
    #ifdef LLUEVE
      alb *= mix(1.0, 0.7, mojado); rug = mix(rug, 0.6, mojado);
    #endif
    alb = mix(alb, vec3(5.5) * mix(1.0, 0.45, step(0.4, encendido)), nieve); cuaja *= 1.0 - nieve;
    c = iluminar(alb, n, v, sol, hue * hondon, rug, 0.0);`,
  ASFALTO: `
    vec4 h = mirarHorno(enCapa(P.xz)); vec3 alb = texture2D(dibujo, uvM).rgb; float lejos = distance(P, cameraPosition);
    float pinta = smoothstep(0.55, 0.8, alb.g);
    #ifdef RUIDOSO
      alb *= mix(vec3(1.0), vec3(0.72, 0.705, 0.68) + 0.5 * mancha(P.xz, 5.0) , 1.0 - pinta * 0.7);
    #endif
    float gris = dot(alb, vec3(0.3, 0.6, 0.1)); vec3 a = mix(vec3(1.0, 0.985, 0.95) * gris * 0.62, vec3(0.62, 0.61, 0.58), pinta); vec3 llana = a;
    vec3 g = foto(0, P.xz / 3.1, X, Z, 1.2, a); alb = mix(a, mix(llana, a, 0.35), pinta); vec3 liso = n; n = normalize(n + g * smoothstep(60.0, 12.0, lejos) * (1.0 - 0.6 * pinta)); rug = mix(rug, 0.6, pinta);
    #ifdef CAPAS
      // Encima del asfalto, tierra en los bordes, pintura gastada y goma en las rodadas
      float orilla = min(uvM.x, 1.0 - uvM.x), polvo = smoothstep(0.12, 0.0, orilla + 0.10 * (mancha(P.xz, 1.1) - 0.5)); vec3 tierra = vec3(0.20, 0.17, 0.125); vec3 gt = foto(2, P.xz / 1.9, X, Z, 1.0, tierra); tierra = mix(vec3(dot(tierra, vec3(0.3, 0.6, 0.1))), tierra, 0.55);
      float gasta = pinta * smoothstep(0.55, 0.72, mancha(P.zx, 0.7)); alb = mix(alb, vec3(0.13), gasta * 0.6); float rodada = smoothstep(0.075, 0.03, abs(abs(uvM.x - 0.5) - 0.24)); alb *= 1.0 - 0.13 * rodada; rug = mix(rug, 0.7, rodada * 0.5);
      alb = mix(alb, tierra, polvo * 0.75); n = normalize(n + gt * polvo * 0.6 * smoothstep(40.0, 10.0, lejos)); rug = mix(rug, 0.95, polvo);
    #endif${SOL_Y_HUECO}
    #ifdef LLUEVE
      float charco = smoothstep(0.50, 0.62, mancha(P.xz, 2.3) * 0.7 + mancha(P.zx, 0.9) * 0.3 + 0.10 * smoothstep(0.10, 0.0, min(uvM.x, 1.0 - uvM.x))); alb *= mix(1.0, mix(0.52, 0.30, charco), mojado); rug = mix(rug, mix(max(rug * 0.45, 0.22), 0.05, charco), mojado);
      vec2 on = llueve > 0.02 ? gotas(P.xz) * smoothstep(26.0, 6.0, lejos) * llueve : vec2(0.0); n = normalize(mix(n, liso, (0.35 + 0.63 * charco) * mojado) + vec3(on.x, 0.0, on.y) * (0.05 + 0.18 * charco));
    #endif
    // La nieve, en los bordes y entre las rodadas: por donde se pasa no cuaja
    cuaja = 0.06 + 0.8 * smoothstep(0.16, 0.0, min(uvM.x, 1.0 - uvM.x) + 0.12 * (mancha(P.xz, 1.3) - 0.5)) + 0.25 * smoothstep(0.09, 0.02, abs(uvM.x - 0.5)) * smoothstep(0.4, 0.7, mancha(P.zx, 2.1));
    c = iluminar(alb, n, v, sol, hue, rug, 0.0);
    #ifdef LLUEVE
      vec3 rr = reflect(-v, n); float F = 0.03 + 0.97 * pow(1.0 - max(dot(n, v), 0.0), 5.0); c = mix(c, delCielo(rr, mix(4.5, 1.0, charco)) * (0.25 + 0.5 * hue), min(1.0, F * mix(1.3, 1.6, charco) + 0.03) * mojado);
    #endif`,
  ARCEN: `
    vec4 q = enCapa(P.xz); vec4 h = mirarHorno(q); vec3 alb = C.rgb; float verde = C.a;
    // La hierba del arcén lleva el verde del prau de al lado
    if (q.z >= 0.0) { alb = texture(tinteSuelo, vec3(alBorde(q.xy, 256.0), q.z)).rgb; alb *= alb; }
    vec3 a = vec3(0.27, 0.245, 0.205); vec3 r = foto(2, P.xz / 1.9, X, Z, 1.2, a); a = mix(vec3(dot(a, vec3(0.3, 0.6, 0.1))), a, 0.5);
    #ifdef CAPAS
      verde = smoothstep(0.32, 0.62, verde + 0.55 * (mancha(P.xz, 0.8) - 0.5));
    #endif
    vec3 b = natural(alb); vec3 r2 = foto(1, P.xz / 2.3, X, Z, 1.1, b); alb = mix(a, b, verde); n = normalize(n + mix(r, r2, verde));
    #ifdef RUIDOSO
      alb *= 0.78 + 0.44 * mancha(P.xz, 3.0);
    #endif${SOL_Y_HUECO}
    #ifdef LLUEVE
      alb *= mix(1.0, 0.6, mojado); rug = mix(rug, 0.45, mojado);
    #endif
    c = iluminar(alb, n, v, sol, hue, rug, 0.0);`,
  // El canal alfa del color dice de qué es cada trozo: 0 liso, 1 tronco, 2 hoja, 3 pared, 4 teja, 5 cristal, 7 piedra, 8 madera, 9 ladrillo, 10 chapa, 11 rótulo, 12 ventana con luz.
  // En las casas uvM.x son los metros que hay hasta el suelo y uvM.y lo vieja que es, de 0 a 1
  SOLIDO: `
    vec3 alb = C.rgb; int de = int(C.a * 255.0 / 20.0 + 0.5); float hoja = 0.0, hue = 1.0, luce = 0.0;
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
        alb = natural(alb) * 0.9;
      #endif
    }
    else if (de == 1) { vec3 U = normalize(cross(Y, n) + 1e-4); alb = mix(vec3(dot(alb, vec3(0.3, 0.6, 0.1))), alb, 0.6) * 0.8; n = normalize(n + foto(3, vec2(dot(P, U), P.y) / 1.1, U, -Y, 1.4, alb)); }
    #ifdef ES_CASA
      else if (de >= 3) {
        if (!gl_FrontFacing) n = -n;
        vec3 U = abs(n.y) > 0.98 ? X : normalize(cross(Y, n)), V = cross(n, U), liso = n; vec2 p = vec2(dot(P, U), dot(P, V)); float lejos = distance(P, cameraPosition), sube = uvM.x, viejo = uvM.y, junto = smoothstep(150.0, 40.0, lejos);
        #ifdef LIMPIA
          // Piedra labrada, en hiladas, y sin la humedad de las casas de campo
          sube = 9.0; viejo = 0.22;
          if (de == 7) { vec2 t7 = vec2(0.92, 0.44), q7 = p / t7; q7.x += 0.5 * mod(floor(q7.y), 2.0); vec2 f7 = fract(q7), w7 = fwidth(q7); float j7 = max(smoothstep(0.012 + w7.x, 0.006, min(f7.x, 1.0 - f7.x)), smoothstep(0.024 + w7.y, 0.012, min(f7.y, 1.0 - f7.y))) * clamp(1.3 - w7.y * 2.5, 0.0, 1.0); alb *= (0.84 + 0.32 * fract(sin(dot(floor(q7), vec2(12.9898, 78.233))) * 43758.5453)) * (1.0 - 0.42 * j7); de = 3; }
        #endif
        if (de == 5 || de == 12) { rug = 0.08; luce = 1.0; }
        else if (de == 4) { alb = mix(alb, MEDIAS[6] * 1.25, 0.45); n = normalize(n + foto(6, vec2(p.x, -p.y) / 4.2, U, -V, 1.5 * junto + 0.3, alb)); alb *= 0.8; }
        else if (de == 7) { alb *= MEDIAS[4] * 2.1; n = normalize(n + foto(4, vec2(p.x, -p.y) / 2.6, U, -V, 1.4 * junto + 0.2, alb)); alb = mix(vec3(dot(alb, vec3(0.3, 0.6, 0.1))), alb, 0.62); }
        else if (de == 8) { vec3 t = foto(7, vec2(p.x, -p.y) / 1.5, U, -V, 1.1 * junto, alb); n = normalize(n + t); rug = max(rug, 0.6); }
        else if (de == 9) {
          float fila = floor(p.y / 0.078); vec2 b = vec2(p.x / 0.255 + 0.5 * mod(fila, 2.0), p.y / 0.078), f = fract(b); vec2 w = fwidth(b); float cal = max(smoothstep(0.05 + w.x, 0.03, min(f.x, 1.0 - f.x)), smoothstep(0.13 + w.y, 0.08, min(f.y, 1.0 - f.y))) * clamp(1.4 - w.y * 2.0, 0.0, 1.0);
          float t = fract(sin(dot(floor(b), vec2(12.9898, 78.233))) * 43758.5453); alb *= mix(1.0, 0.72 + 0.56 * t, clamp(1.3 - w.y * 2.0, 0.0, 1.0)); alb = mix(alb, vec3(0.42, 0.40, 0.37), cal * 0.8); rug = 0.88; n = normalize(n - V * (step(f.y, 0.12) - step(0.88, f.y)) * 0.25 * junto);
        }
        else if (de == 10) { float o = p.x * 41.0, w = clamp(1.4 - fwidth(o) * 0.8, 0.0, 1.0); n = normalize(n + U * cos(o) * 0.5 * w); alb *= 1.0 - 0.18 * w * (0.5 - 0.5 * sin(o)); rug = 0.45; }
        else if (de == 11) { rug = 0.4; }
        else { vec3 t = foto(5, vec2(p.x, -p.y) / 2.1, U, -V, 0.9 * junto, alb); n = normalize(n + t); rug = 0.92; }
        #ifdef CAPAS
          // Capa sobre capa: humedad que sube del suelo, churretes que bajan del alero y musgo donde no da el sol
          if (luce < 0.5 && de != 11) {
            float m1 = mancha(p + viejo * 91.0, 0.9), m2 = mancha(vec2(p.x * 5.0, p.y * 0.35) + viejo * 37.0, 0.55), m3 = mancha(P.xz * 1.3 + P.y + viejo * 53.0, 0.6); vec3 musgo = vec3(0.075, 0.105, 0.03) * (0.6 + 0.8 * m3);
            if (liso.y > 0.35) { float mu = smoothstep(0.62 - 0.22 * viejo, 0.86, m1 * 0.6 + m3 * 0.4 + 0.10 * step(0.0, -dot(liso, solDir) + 0.55)) * (0.35 + 0.6 * viejo); alb = mix(alb, musgo, mu); alb *= 1.0 - 0.3 * viejo * m2; rug = mix(rug, 1.0, mu); n = normalize(mix(n, liso, mu * 0.5)); }
            else {
              float hum = smoothstep(1.5 * m1 + 0.25, 0.0, sube) * (0.3 + 0.5 * viejo); alb *= mix(vec3(1.0), vec3(0.50, 0.50, 0.44), hum); float mu = smoothstep(0.5, 0.75, m3) * smoothstep(0.8, 0.0, sube) * viejo; alb = mix(alb, musgo, mu * 0.8);
              alb *= 1.0 - smoothstep(0.55, 0.9, m2) * (0.05 + 0.26 * viejo * viejo); alb *= 0.93 + 0.14 * mancha(p, 2.7);
            }
          }
        #endif
        #ifdef LLUEVE
          if (luce < 0.5) { alb *= mix(1.0, mix(0.62, 0.85, step(liso.y, 0.35)), mojado); rug *= mix(1.0, 0.55, mojado); }
        #endif
      }
    #endif
    #ifdef PANO
      if (!gl_FrontFacing) n = -n;
    #endif
    float sol = sombraViva(P);
    #if defined(PANO) && defined(HORNEADA)
      sol *= SOL_HORNEADO(mirarHorno(enCapa(P.xz)));
    #endif
    #ifdef ES_CASA
      #if defined(HORNEADA)
        // Las paredes no llevan lámina propia: se mira la del suelo al que iría a parar su rayo de sol
        if (de >= 3) { vec4 cp = enCapa(P.xz); if (cp.z >= 0.0) { float hs = max(P.y - mirarAltura(cp), 0.0) ; vec3 fu = N * 0.7; vec4 cq = enCapa(P.xz + fu.xz + normalize(solDir.xz) * 0.8); if (hs < 7.0 && cq.z >= 0.0 && dot(N, solDir) > 0.0) sol *= mix(SOL_HORNEADO(mirarHorno(cq)), 1.0, smoothstep(1.5, 7.0, hs)); } }
      #endif
    #endif
    if (luce > 0.5) {
      // Un cristal: dentro, oscuro o con visillo; por fuera, el cielo
      vec3 r = reflect(-v, n); float F = 0.05 + 0.95 * pow(1.0 - max(dot(n, v), 0.0), 5.0); vec3 fuera = r.y > 0.0 ? delCielo(r, 2.0) : sueloLuz * 0.12; fuera = mix(sueloLuz * 0.12, fuera, smoothstep(-0.05, 0.2, r.y));
      vec2 pe = vec2(dot(P, normalize(cross(Y, N) + 1e-4)), P.y) - v.xy * 0.4; if (de == 5) alb *= 0.25 + 1.1 * mancha(pe, 0.35) * mancha(pe.yx + 7.0, 1.1) * 1.6;
      else {
        // Un escaparate: baldas con género, metidas medio metro hacia dentro
        vec2 ba = vec2(pe.x / 0.17, pe.y / 0.46), cu = floor(ba), en = fract(ba); vec4 az = fract(sin(dot(cu, vec2(12.9898, 78.233)) + vec4(0.0, 1.7, 3.1, 5.3)) * 43758.5453);
        float ro = max(fwidth(ba.x), fwidth(ba.y)), hay = step(0.18, az.w) * smoothstep(0.03 - ro, 0.07 + ro, en.x) * smoothstep(0.97 + ro, 0.93 - ro, en.x) * smoothstep(ro, -ro, en.y - 0.12 - 0.6 * az.x), balda = smoothstep(0.09 + ro, 0.07 - ro, en.y);
        vec3 fondo = alb * (0.35 + 0.3 * en.y), cosa = mix(vec3(0.55, 0.50, 0.42), 0.15 + 0.6 * az.xyz, 0.55); alb = mix(mix(mix(fondo, cosa, hay), vec3(0.32, 0.24, 0.16), balda), alb * 0.5, smoothstep(0.4, 1.2, ro));
      }
      c = alb * ambiente(0.3) * 0.42 + fuera * F * 1.4 + solColor * sol * pow(max(dot(r, solDir), 0.0), 900.0) * 9.0;
      #ifdef EMISIVO
        if (de == 12) c += vec3(1.0, 0.60, 0.26) * encendido * 1.25 * (0.05 + 1.2 * alb.g);
      #endif
    } else {
      c = iluminar(alb, n, v, sol, hue, rug, hoja);
      #ifdef EMISIVO
        if (de == 11) c += alb * encendido * 1.5;
      #endif
      c = filo(c, n, v, hue, hoja > 0.0 ? alb * 1.6 : vec3(0.25));
    }`,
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
    float espuma = 0.0;
    #ifdef OLAS
      // Olas de varios tamaños que corren con el agua. Las chicas se van apagando a lo lejos
      { vec2 g = vec2(0.0); float alta = 0.0, k = 0.55, am = 0.10, t = reloj; vec2 co = normalize(vec2(dFdy(uvM.y), -dFdx(uvM.y)) + 1e-6);
        for (int i = 0; i < 6; i++) { float an = float(i) * 2.1 + 0.4; vec2 d = vec2(cos(an), sin(an)); float f = dot(P.xz, d) * k + t * sqrt(9.8 * k) * 0.55 + float(i) + mancha(P.xz, 4.0) * 3.0; float s = sin(f), vale = smoothstep(260.0 / k, 40.0 / k, lejos); alta += am * exp(s - 1.0) * vale; g += d * k * am * exp(s - 1.0) * cos(f) * vale * 2.2; k *= 1.85; am *= 0.60; }
        n = normalize(n + vec3(-g.x, 0.0, -g.y)); r += g * 1.6; espuma = smoothstep(0.155, 0.21, alta) * smoothstep(0.45, 0.8, mancha(P.xz + reloj * 0.6, 0.5)); }
    #endif
    #ifdef LLUEVE
      { vec2 on = llueve > 0.02 ? gotas(P.xz * 0.8) * smoothstep(60.0, 10.0, lejos) * llueve : vec2(0.0); n = normalize(n + vec3(on.x, 0.0, on.y) * 0.25); r += on * 0.8; }
    #endif
    c = alb * (ambiente(n.y) + solColor * max(dot(n, solDir), 0.0) * sol);
    // Lo que se ve dentro del agua: verde oscuro en lo hondo
    #ifdef LLUEVE
      c = mix(mix(c, vec3(0.018, 0.085, 0.082) * (0.35 * dot(cieloLuz, vec3(0.6)) + 0.8 * sol * min(1.0, solColor.g)), 0.72), mix(c, vec3(0.045, 0.075, 0.065) * deCielo, 0.88), mojado);
    #else
      c = mix(c, vec3(0.018, 0.085, 0.082) * (0.35 * dot(cieloLuz, vec3(0.6)) + 0.8 * sol), 0.72);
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
    // Sin el espejo de la orilla queda, al menos, el del cielo
    float nv = max(dot(n, v), 0.0); float F = 0.03 + 0.97 * pow(1.0 - nv, 4.0);
    vec3 refl = delCielo(reflect(-v, n), 1.0);
    #ifdef REFLEJO
      if (hayEspejo > 0.5) { vec4 e = aEspejo * vec4(P.x, nivel, P.z, 1.0); refl = texture2D(espejo, clamp(e.xy / e.w + r * vec2(0.014, 0.04) * min(1.0, 30.0 / lejos), 0.002, 0.998)).rgb; }
    #endif
    c = mix(c, refl, F);
    #ifdef RUGOSO
      vec3 hh = normalize(solDir + v); vec2 br = texture(laminas, vec3(uvM * vec2(9.0, 5.0) + vec2(reloj * 0.05, -reloj * 0.2), 2.0)).rg - 0.5;
      vec3 nb = normalize(vec3(br.x * 0.5 + r.x * 0.1, 1.0, br.y * 0.5 + r.y * 0.1)); c += solColor * sol * pow(max(dot(nb, hh), 0.0), 420.0) * 7.0;
    #endif
    c = mix(c, vec3(0.75) * (ambiente(1.0) + solColor * sol * solDir.y), espuma * 0.6);`,
  // Un coche: en el dibujo, el rojo es lo claro de la carrocería y el verde, cuánto es pintura. C es el color de la pintura; su alfa: 0 carrocería, 5 cristal, lo demás faros y ruedas
  COCHE: `
    vec3 t = texture2D(atlas, uvM).rgb; int de = int(C.a * 255.0 / 20.0 + 0.5); float sol = sombraViva(P), pinta = 0.0; vec3 alb = t * t * 1.1;
    vec3 r = reflect(-v, n); float F = 0.04 + 0.96 * pow(1.0 - max(dot(n, v), 0.0), 5.0); vec3 fuera = mix(sueloLuz * 0.12, delCielo(r, 3.0), smoothstep(-0.05, 0.25, r.y));
    if (de == 5) c = vec3(0.012, 0.015, 0.018) + fuera * (0.10 + 0.9 * F) + solColor * sol * pow(max(dot(r, solDir), 0.0), 900.0) * 9.0;
    else {
      if (de == 0) { pinta = t.g; alb = mix(vec3(t.r * t.r * 0.8), C.rgb * (0.12 + 0.88 * t.r), t.g); }
      c = iluminar(alb, n, v, sol, hueco, mix(0.7, 0.35, pinta), 0.0) + fuera * F * (0.15 + 0.6 * pinta) * hueco;
      if (de == 1) c += t * t * 0.15;
    }`,
  CHAPA: `
    vec4 t = texture2D(atlas, uvM); c = iluminar(t.rgb * t.rgb * 2.0, n, v, sombraViva(P), 1.0, 0.5, 0.0) + t.rgb * t.rgb * 0.3;
    #if defined(LETRERO) && defined(EMISIVO)
      c += t.rgb * t.rgb * encendido * 1.6 * step(C.a, 0.02); // los de lo que lleva años cerrado van con otra clase y no lucen
    #endif`,
  // La máscara dice qué es camisa (r), qué es pantalón (g) y qué se recorta (b). C y abajo: el color nuevo de cada prenda y cuánto tapa al viejo
  VECINO: `
    vec4 m = texture2D(mascara, uvM); if (corta > 0.5 && m.b < 0.42) discard;
    vec3 alb = texture2D(dibujo, uvM).rgb; alb *= alb; float l = dot(alb, vec3(0.3, 0.6, 0.1));
    alb = mix(alb, C.rgb * C.rgb * clamp(l / medias.x, 0.25, 2.2), m.r * C.a); alb = mix(alb, abajo.rgb * abajo.rgb * clamp(l / medias.y, 0.25, 2.2), m.g * abajo.a);
    if (!gl_FrontFacing) n = -n; rug = 0.78; cuaja = 0.0; vec4 h = mirarHorno(enCapa(P.xz - solDir.xz * max(hueco, 0.0) / max(solDir.y, 0.2))); float hue = 1.0, sol = sombraViva(P);
    #ifdef HUECOS
      hue = mix(h.b * 0.75, 1.0, clamp(hueco / 1.1, 0.0, 1.0));
    #endif
    #ifdef HORNEADA
      sol *= SOL_HORNEADO(h);
    #endif
    #ifdef LLUEVE
      alb *= mix(1.0, 0.8, mojado); rug = mix(rug, 0.5, mojado);
    #endif
    c = iluminar(alb, n, v, sol, hue, rug, 0.0); c = filo(c, n, v, hue, alb * 1.1 + 0.03);
    #ifdef LEJANO
      tapa = 1.0 - smoothstep(alcance - ENTRA, alcance - 2.0, distance(P.xz, cameraPosition.xz));
    #endif`,
  SOMBRA: `
    float lejos = distance(P, cameraPosition), sol = 1.0;
    #ifdef HORNEADA
      sol = SOL_HORNEADO(mirarHorno(enCapa(P.xz)));
    #endif
    c = vec3(0.0); tapa = fuerza * sol * smoothstep(60.0, 40.0, lejos); if (tapa < 0.02) discard;`,
  IMPOSTOR: `
    vec4 t = texture2D(atlas, uvM); if (t.a < 0.2) discard; t.rgb /= t.a; tapa = clamp((t.a - 0.42) / max(fwidth(t.a), 0.1) + 0.5, 0.0, 1.0);
    c = t.rgb * t.rgb * 2.0 * natural(C.rgb);`,
};

/** @param cuerpo para las pinturas de un solo sitio, que traen su propio sombreado; cabeza: lo que declaran */
const fragmento = (cual, cuerpo = CUERPOS[cual], cabeza = '') => `${cual === 'VECINO' ? 'uniform sampler2D mascara; uniform vec2 medias; uniform float alcance; varying vec4 abajo; varying float corta;' : cual === 'SOMBRA' ? 'uniform float fuerza;' : ''}${cual === 'AGUA' ? 'uniform sampler2D espejo; uniform mat4 aEspejo; uniform float hayEspejo, nivel;' : ''}${CABEZA}${cabeza}${cual === 'SUELO' ? `${EROSION}
#ifdef FOTO
  uniform sampler2D fotoCerca, fotoLejos; uniform vec4 deCerca, deLejos;
#endif
` : ''}
void main() {
  #ifdef FUNDE
    if (funde < 0.02) discard;
  #endif
  vec3 n = normalize(N), v = normalize(cameraPosition - P), c;
  ${cuerpo ?? CUERPOS[cual]}
  #ifdef HOJA_HORNO
    gl_FragColor = vec4(sqrt(clamp(c * 0.5, 0.0, 1.0)), 1.0);
  #else
    #ifdef FUNDE
      tapa *= funde;
    #endif
    #ifdef VIDRIO
      tapa = 0.3;
    #endif
    gl_FragColor = vec4(enNiebla(c, P), tapa);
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

/** Personas y animales: cada uno lleva en una fila de «poses» lo que ha girado cada hueso. Con SOMBRA_SUELO, el cuerpo se aplasta contra el suelo siguiendo al sol. */
export const VERTICE_VECINO = `
attribute vec4 nor; attribute vec4 huesos; attribute vec4 pesos; attribute vec4 a0; attribute vec4 a1; attribute vec4 a2; attribute vec4 a3;
#ifdef COLGADO
  attribute vec3 cuelga;
#endif
uniform highp sampler2D poses; uniform vec3 solDir;
varying vec3 P; varying vec3 N; varying vec4 C; varying vec2 uvM; varying float hueco; varying vec4 abajo; varying float corta;
void fila(int hueso, float peso, inout vec4 x, inout vec4 y, inout vec4 z) {
  int c = hueso * 3, f = int(a1.x + 0.5); x += texelFetch(poses, ivec2(c, f), 0) * peso; y += texelFetch(poses, ivec2(c + 1, f), 0) * peso; z += texelFetch(poses, ivec2(c + 2, f), 0) * peso;
}
void main() {
  vec4 p = modelMatrix * vec4(position, 1.0), x = vec4(0.0), y = vec4(0.0), z = vec4(0.0);
  #ifdef COLGADO
    p.xyz += cuelga;
  #endif
  fila(int(huesos.x), pesos.x, x, y, z);
  if (pesos.y > 0.0) fila(int(huesos.y), pesos.y, x, y, z);
  if (pesos.z > 0.0) fila(int(huesos.z), pesos.z, x, y, z);
  vec3 q = vec3(dot(x, p), dot(y, p), dot(z, p)) * a1.y, n = vec3(dot(x.xyz, nor.xyz), dot(y.xyz, nor.xyz), dot(z.xyz, nor.xyz));
  float s = sin(a0.w), c = cos(a0.w); q = vec3(c * q.x + s * q.z, q.y, c * q.z - s * q.x); n = vec3(c * n.x + s * n.z, n.y, c * n.z - s * n.x);
  // a1.zw: la cuesta del suelo que pisa
  #ifdef SOMBRA_SUELO
    vec3 g = normalize(vec3(-a1.z, 1.0, -a1.w)); float h = max(dot(q, g), 0.0); q += g * (0.035 - dot(q, g)) - (solDir - g * dot(solDir, g)) * h / max(dot(solDir, g), 0.12);
  #endif
  P = q + a0.xyz; N = n; C = a2; abajo = a3; uvM = uv; hueco = q.y; corta = nor.w; gl_Position = projectionMatrix * viewMatrix * vec4(P, 1.0);
}`;

/** Guarda todas las pinturas, para ponerles y quitarles mejoras a la vez. */
export class Materiales {
  todos = new Set();
  #puestas = {};

  constructor() { this.u = uniformes(); }

  crear(cual, { dibujo = null, defines = {}, vertice = cual === 'IMPOSTOR' ? VERTICE_IMPOSTOR : VERTICE, uniforms = {}, cuerpo = null, cabeza = '', ...resto } = {}) {
    return this.apuntar(new T.ShaderMaterial({ uniforms: { ...this.u, dibujo: { value: dibujo }, ...uniforms }, vertexShader: vertice, fragmentShader: fragmento(cual, cuerpo, cabeza), defines: { ...(cual === 'AGUA' && { ES_AGUA: 1 }), ...defines }, ...resto }));
  }

  /**
   * Para las que llegan hechas de fuera.
   * @param usa los #define que le afectan; si no se dice, los que salgan en su texto. Así, al cambiar algo solo se rehace lo que lo lleva
   */
  apuntar(m, usa = null) {
    m.userData.propios = { ...m.defines };
    m.userData.usa = usa ?? [...new Set(`${m.vertexShader}${m.fragmentShader}`.match(/\b[A-Z]{4,}\b/g))];
    this.#vestir(m);
    this.todos.add(m);
    return m;
  }

  #vestir(m) {
    const suyas = Object.fromEntries(m.userData.usa.filter((d) => d in this.#puestas && !(d in m.userData.propios)).map((d) => [d, 1]));
    const clave = Object.keys(suyas).sort().join();
    if (m.userData.clave === clave) return;
    m.userData.clave = clave;
    m.defines = { ...m.userData.propios, ...suyas };
    m.needsUpdate = true;
  }

  /** @param puestas los #define de las mejoras encendidas */
  poner(puestas) {
    this.#puestas = puestas;
    for (const m of this.todos) this.#vestir(m);
  }
}
