// Las pinturas que solo hacen falta en la ciudad: losas y arena, fachadas con ventanas, el mar y el túnel por dentro.
import * as T from '../../../js/terceros/three.module.min.js';
import { dado } from '../azar.js';

/** De qué es cada suelo. */
export const [LOSA, ACERA, CALLE, ARENA, SETO, HIERBA, PINTURA, ROJO, CEMENTO] = Array.from({ length: 9 }, (_, i) => i);
/** Las clases de ventana. Cada lámina es un trozo de fachada de un piso de alto. */
export const [PAREJA, SUELTA, CORRIDA, GALERIA, TERRAZA, VIDRIO, NERVIOS, TIENDA, PERSIANA, MEDIANERA, ANTIGUA, PORTAL] = Array.from({ length: 12 }, (_, i) => i);
/** Lo que mide cada trozo de fachada, de ancho y de alto. */
export const [ANCHO, PISO, BAJO] = [3.5, 3.0, 4.2];

const SOL_AQUI = `
    vec4 h = mirarHorno(enCapa(P.xz)); float hue = 1.0, sol = sombraViva(P);
    #ifdef HUECOS
      hue = h.b;
    #endif
    #ifdef HORNEADA
      sol *= SOL_HORNEADO(h);
    #endif`;

// uvM: metros a lo ancho y a lo largo del camino
const SUELO_CIUDAD = `
    int de = int(C.a * 255.0 / 20.0 + 0.5); vec3 alb = C.rgb; float lejos = distance(P, cameraPosition), junto = smoothstep(70.0, 12.0, lejos); vec2 p = uvM; vec2 w = fwidth(p); float fino = max(w.x, w.y); rug = 0.85;
    if (de == 0 || de == 1 || de == 8) {
      // Losas: las del paseo, grandes y al tresbolillo; las de la acera, cuadradas
      vec2 m = de == 0 ? vec2(0.60, 1.20) : de == 1 ? vec2(0.40) : vec2(3.0, 1.0); vec2 q = p / m; if (de == 0) q.y += 0.5 * mod(floor(q.x), 2.0); vec2 c = floor(q), f = fract(q); vec2 j = vec2(de == 1 ? 0.012 : 0.008) / m, e = w / m;
      float az = fract(sin(dot(c, vec2(12.9898, 78.233))) * 43758.5453), ve = clamp(1.25 - fino * 2.2 / m.x, 0.0, 1.0); alb *= 1.0 + (az - 0.5) * 0.22 * ve;
      float junta = max(smoothstep(j.x + e.x, j.x * 0.5, min(f.x, 1.0 - f.x)), smoothstep(j.y + e.y, j.y * 0.5, min(f.y, 1.0 - f.y))) * clamp(1.0 - fino * 3.0, 0.0, 1.0); alb *= 1.0 - 0.45 * junta;
      vec3 g = foto(5, p / 1.7, X, Z, 0.5, alb); n = normalize(n + g * junto * 0.7); alb *= 0.80 + 0.28 * mancha(p, 3.1) + 0.12 * mancha(p.yx, 11.0); rug = 0.72;
    } else if (de == 2) { vec3 g = foto(0, P.xz / 3.1, X, Z, 1.1, alb); alb *= 0.78 + 0.4 * mancha(P.xz, 6.0); n = normalize(n + g * junto); }
    else if (de == 3) {
      // La arena: seca y pisada arriba; abajo, mojada, oscura y con brillo
      float moja = smoothstep(0.62, 0.16, P.y + 0.22 * (mancha(P.xz, 9.0) - 0.5)), pisa = mancha(P.xz, 0.5), onda = mancha(P.xz * vec2(1.0, 2.2), 2.4); alb *= 0.86 + 0.18 * mancha(P.xz, 14.0) + 0.16 * (pisa - 0.5) * junto;
      vec2 d = vec2(mancha(P.xz + vec2(0.12, 0.0), 0.5) - pisa, mancha(P.xz + vec2(0.0, 0.12), 0.5) - pisa) * 3.2 + vec2(mancha(P.xz * vec2(1.0, 2.2) + vec2(0.3, 0.0), 2.4) - onda) * 1.4; n = normalize(n - vec3(d.x, 0.0, d.y) * (1.0 - moja) * smoothstep(90.0, 10.0, lejos));
      alb = mix(alb, alb * vec3(0.50, 0.47, 0.43), moja); rug = mix(0.95, 0.30, moja);
      ${SOL_AQUI}
      c = iluminar(alb, n, v, sol, hue, rug, 0.0); float F = 0.03 + 0.97 * pow(1.0 - max(dot(n, v), 0.0), 5.0); c = mix(c, delCielo(reflect(-v, vec3(0.0, 1.0, 0.0)), 2.5), min(F, 0.5) * moja * 0.6);
      de = -1;
    } else if (de == 5) { alb = natural(alb); vec3 g = foto(1, P.xz / 2.3, X, Z, 1.1, alb); alb *= 0.8 + 0.4 * mancha(P.xz, 4.0); n = normalize(n + g * junto); rug = 0.96; }
    else if (de == 4) { alb = natural(alb); vec3 U = abs(n.y) > 0.5 ? X : normalize(cross(Y, n)); vec2 q = vec2(dot(P, U), abs(n.y) > 0.5 ? P.z : P.y); float h1 = mancha(q, 0.16), h2 = mancha(q + 3.1, 0.55); alb *= mix(0.95, 0.42 + 0.9 * h1 * (0.55 + 0.9 * h2), smoothstep(45.0, 8.0, lejos)) * (0.75 + 0.5 * mancha(q, 2.1)); n = normalize(n + (U * (h1 - 0.5) + Y * (h2 - 0.3)) * 0.9 * junto); rug = 0.95; }
    else if (de == 6) { float ga = smoothstep(0.50, 0.72, mancha(P.zx, 0.7)); alb = mix(alb, vec3(0.16), ga * 0.55); rug = 0.6; }
    else { vec3 g = foto(0, P.xz / 3.1, X, Z, 0.6, alb); alb *= 0.85 + 0.3 * mancha(P.xz, 5.0); n = normalize(n + g * junto); }
    if (de >= 0) { ${SOL_AQUI}
      if (de == 2 || de == 6) cuaja = 0.14; else if (de == 7) cuaja = 0.5;
      float agua = 0.0;
      #ifdef LLUEVE
        // Mojado: más oscuro y con el cielo en lo llano
        agua = mojado * (de == 4 || de == 5 ? 0.35 : 1.0) * smoothstep(0.6, 0.95, n.y); alb *= 1.0 - 0.42 * agua; rug = mix(rug, 0.3, agua); if (de == 4 || de == 5) agua = 0.0;
      #endif
      c = iluminar(alb, n, v, sol, hue * hueco, rug, 0.0);
      #ifdef LLUEVE
        if (agua > 0.01) { float F = 0.03 + 0.97 * pow(1.0 - max(v.y, 0.0), 5.0); c = mix(c, delCielo(reflect(-v, normalize(mix(n, Y, 0.8))), 4.0) * (0.25 + 0.5 * hue), min(1.0, F * 1.2 + 0.03) * agua); }
      #endif
    }`;

// El bronce: refleja un cielo apagado y se le ve más claro donde da la luz
const BRONCE = `
    vec3 alb = C.rgb * (0.75 + 0.5 * mancha(P.xz * 3.0 + P.y * 2.0, 0.7)); float sol = 1.0; rug = 0.42; c = iluminar(alb, n, v, sol, hueco, rug, 0.0);
    vec3 r = reflect(-v, n); float F = 0.35 + 0.65 * pow(1.0 - max(dot(n, v), 0.0), 5.0); vec3 hh = normalize(solDir + v);
    c += alb * 1.5 * (r.y > 0.0 ? delCielo(r, 4.0) : sueloLuz * 0.3) * F * hueco + vec3(0.95, 0.68, 0.36) * solColor * pow(max(dot(n, hh), 0.0), 60.0) * 0.5 * hueco;`;

// uvM.x: metros de la orilla mar adentro; uvM.y: metros al muro o a las rocas; 99 en el río, que no rompe
const MAR = `
    float lejos = distance(P, cameraPosition), t = reloj, orilla = uvM.x, rio = step(900.0, uvM.y); vec2 p = P.xz; vec2 g = vec2(0.0); float alta = 0.0, k = 0.16, am = 0.34;
    for (int i = 0; i < 7; i++) { float an = 0.75 + float(i) * 1.9; vec2 d = mix(vec2(cos(an), sin(an)), vec2(-0.45, 0.89), i < 3 ? 0.7 : 0.15); float f = dot(p, d) * k - t * sqrt(9.8 * k) * 0.8 + float(i) * 1.7 + mancha(p, 9.0) * 2.5; float s = sin(f), vale = smoothstep(420.0 / k * 0.16, 30.0 / k * 0.16, lejos) * mix(1.0, step(2.5, float(i)) * 0.35, rio); alta += am * s * vale; g += d * k * am * cos(f) * vale * 2.0; k *= 1.75; am *= 0.56; }
    n = normalize(vec3(-g.x, 1.0, -g.y)); vec2 me = (texture(laminas, vec3(p / 7.0 + t * 0.02, 2.0)).rg + texture(laminas, vec3(p.yx / 3.1 - t * 0.03, 2.0)).rg - 1.0) * smoothstep(160.0, 8.0, lejos); n = normalize(n + vec3(me.x, 0.0, me.y) * 0.20);
    float sol = 1.0; float hondo = smoothstep(0.0, 120.0, orilla); vec3 agua = mix(vec3(0.20, 0.235, 0.19), vec3(0.020, 0.095, 0.105), smoothstep(0.0, 55.0, orilla)); agua = mix(agua, vec3(0.010, 0.050, 0.075), smoothstep(60.0, 420.0, orilla)); agua = mix(agua, vec3(0.030, 0.052, 0.034), rio);
    c = agua * (cieloLuz * 0.75 + solColor * sol * 0.75); float nv = max(dot(n, v), 0.0), F = 0.02 + 0.98 * pow(1.0 - nv, 5.0); F *= mix(0.8, 0.40, smoothstep(15.0, 160.0, lejos)); vec3 r = reflect(-v, n); r.y = abs(r.y) + mix(0.12, 0.6, smoothstep(15.0, 200.0, lejos)); r = normalize(r); // de lejos se ve la cara de las olas, que refleja el cielo alto
    c = mix(c, delCielo(r, 2.0) * mix(vec3(0.72, 0.86, 0.95), vec3(0.50, 0.62, 0.56), rio), F * (1.0 - 0.35 * rio));
    c += vec3(0.02, 0.06, 0.05) * solColor * max(alta, 0.0) * 0.5 * (1.0 - rio);
    vec3 hh = normalize(solDir + v); c += solColor * (pow(max(dot(n, hh), 0.0), 260.0) * 2.4) * smoothstep(1800.0, 200.0, lejos);
    // Las rompientes: filas de espuma que van hacia la arena, cada una más deshecha cuanto más cerca
    float en_ = orilla / 21.0 + t * 0.075 + 0.55 * mancha(p, 26.0) + 0.16 * mancha(p, 5.0), fase = fract(en_), ola = smoothstep(0.0, 0.05, fase) * smoothstep(mix(0.62, 0.16, smoothstep(4.0, 70.0, orilla)), 0.04, fase), zona = smoothstep(95.0, 55.0, orilla) * step(orilla, 300.0) * (1.0 - rio);
    float encaje = mancha(p + vec2(t * 0.15, -t * 0.1), 0.9) * 0.6 + mancha(p.yx - t * 0.1, 0.35) * 0.4, trozo = smoothstep(0.30, 0.55, mancha(vec2(floor(en_) * 17.0) + p * 0.35, 9.0) + 0.35 * smoothstep(40.0, 5.0, orilla));
    float espuma = ola * zona * trozo * smoothstep(0.34, 0.58, encaje + 0.35 * smoothstep(0.25, 0.05, fase)); float lame = smoothstep(4.5 + 2.5 * sin(t * 0.55 + mancha(p, 30.0) * 9.0), 0.0, orilla) * (1.0 - rio); espuma = max(espuma, lame * smoothstep(0.36, 0.6, encaje + 0.12));
    espuma = max(espuma, smoothstep(5.0 + 3.0 * sin(t * 0.8 + mancha(p, 12.0) * 12.0), 0.0, uvM.y) * smoothstep(0.38, 0.62, encaje) * 0.9); espuma = max(espuma, smoothstep(0.34, 0.5, alta) * smoothstep(0.55, 0.75, encaje) * 0.35 * (1.0 - rio));
    c = mix(c, vec3(0.80, 0.83, 0.83) * (cieloLuz * 0.85 + solColor * 0.62), clamp(espuma, 0.0, 1.0) * 0.92); tapa = mix(1.0, smoothstep(-0.3, 2.2, orilla), 1.0 - rio);`;

// C: color de la pared; su alfa, qué lámina. uvM: trozos de fachada a lo ancho y pisos a lo alto. En las láminas: r, lo clara que es la pared; g, cristal; b, carpintería blanca
const FACHADA = `
    if (!gl_FrontFacing) n = -n; int cual = int(C.a * 255.0 / 20.0 + 0.5); vec3 U = normalize(cross(Y, n)); float lejos = distance(P, cameraPosition), junto = smoothstep(110.0, 20.0, lejos); vec4 t = texture(fachadas, vec3(uvM, float(cual))); vec2 me = vec2(dot(P, U), P.y); float da = max(dot(n, solDir), 0.0);
    vec3 alb = C.rgb * t.r * t.r * 1.9; vec3 gr = foto(5, vec2(me.x, -me.y) / 2.1, U, -Y, 0.8 * junto, alb); alb *= 0.86 + 0.16 * mancha(me + C.rg * 40.0, 3.0) + 0.10 * mancha(vec2(me.x * 4.0, me.y * 0.3), 1.0); alb = mix(alb, vec3(0.66, 0.66, 0.64), t.b);
    // El sol no llega al cristal metido en la pared: se mira si, yendo hacia él, hay pared
    vec2 haciaSol = vec2(dot(solDir, U) / ${ANCHO.toFixed(1)}, solDir.y / ${PISO.toFixed(1)}) / max(dot(solDir, n), 0.2) * 0.26; float tapado = clamp(texture(fachadas, vec3(uvM, float(cual))).g - texture(fachadas, vec3(uvM + haciaSol, float(cual))).g, 0.0, 1.0);
    float sol = 1.0; vec4 cp = enCapa(P.xz);
    #ifdef HORNEADA
      if (cp.z >= 0.0) { float hs = max(P.y - mirarAltura(cp), 0.0); vec4 cq = enCapa(P.xz + n.xz * 0.9 + normalize(solDir.xz) * 0.6); if (cq.z >= 0.0) sol = mix(SOL_HORNEADO(mirarHorno(cq)), 1.0, smoothstep(2.0, 9.0, hs)); }
    #endif
    rug = 0.9; vec3 nn = normalize(n + gr * (1.0 - t.g)); c = iluminar(alb, nn, v, sol, mix(0.72, 1.0, smoothstep(0.0, 5.0, hueco * 20.0)), rug, 0.0);
    if (t.g > 0.02) {
      vec2 ce = floor(uvM) + (cual == 7 || cual == 8 ? vec2(0.0) : floor(fract(uvM) * vec2(2.0, 1.0)) * 0.37); vec4 az = fract(sin(dot(ce, vec2(12.9898, 78.233)) + vec4(0.0, 1.7, 3.1, 5.3)) * 43758.5453);
      vec3 dentro = vec3(0.020, 0.024, 0.030); float visillo = step(0.55, az.x) * step(fract(uvM.y), 0.25 + 0.75 * az.y); dentro = mix(dentro, mix(vec3(0.34, 0.33, 0.30), vec3(0.20, 0.17, 0.13), az.z), visillo * 0.7);
      if (cual == 7) { vec2 ba = vec2(me.x / 0.42, me.y / 0.7), cu = floor(ba); vec4 a2 = fract(sin(dot(cu, vec2(12.9898, 78.233)) + vec4(0.0, 1.7, 3.1, 5.3)) * 43758.5453); dentro = mix(vec3(0.045, 0.040, 0.036), mix(vec3(0.11), a2.xyz * 0.22, 0.35), step(0.5, a2.w) * step(fract(uvM.y), 0.62) * smoothstep(35.0, 8.0, lejos)); }
      if (cual == 5) dentro = mix(dentro, vec3(0.03, 0.075, 0.12), 0.75);
      vec3 r = reflect(-v, n); float F = 0.06 + 0.94 * pow(1.0 - max(dot(n, v), 0.0), 5.0); vec3 fuera = mix(cieloLuz * 0.28, delCielo(vec3(r.x, abs(r.y) + 0.02, r.z), 2.5), smoothstep(-0.12, 0.12, r.y)); vec3 vid = dentro * (cieloLuz * 0.8 + solColor * da * sol * (1.0 - tapado) * 0.8) + fuera * F * (cual == 5 ? 1.5 : cual == 7 ? 0.55 : 0.9) + solColor * sol * pow(max(dot(r, solDir), 0.0), 600.0) * 7.0;
      #ifdef EMISIVO
        // De noche, unas sí y otras no
        float luz = step(cual == 7 ? 0.2 : 0.62, az.w); vid += mix(vec3(1.0, 0.62, 0.30), vec3(0.85, 0.88, 1.0), step(0.8, az.z)) * luz * encendido * (0.35 + 0.5 * az.y);
      #endif
      c = mix(c, vid, t.g);
    }
    c *= 1.0 - 0.45 * tapado * (1.0 - t.b * 0.5);`;

// uvM.x: metros a la derecha del eje; uvM.y: metros desde la boca. clase: 0 panel, 1 bóveda, 2 calzada, 3 lámpara, 4 guía de luz, 5 cartel que luce, 6 acera, 7 raya, 8 el resplandor de la salida
const POR_DENTRO = `
    int de = int(C.a * 255.0 / 20.0 + 0.5); float m = uvM.y, l = uvM.x, lejos = distance(P, cameraPosition), junto = smoothstep(45.0, 8.0, lejos); vec3 alb = C.rgb; vec3 liso = n; rug = 0.8;
    if (de == 0) { vec2 q = vec2(m / 2.4, P.y / 1.0), w = fwidth(q), f = fract(q); float ju = max(smoothstep(0.008 + w.x, 0.004, min(f.x, 1.0 - f.x)), smoothstep(0.014 + w.y, 0.006, min(f.y, 1.0 - f.y))); alb *= 1.0 - 0.55 * ju * clamp(1.3 - w.x * 4.0, 0.0, 1.0); alb *= 0.78 + 0.3 * mancha(vec2(m * 3.0, P.y * 0.4), 1.2); alb *= mix(0.45, 1.0, smoothstep(0.0, 1.1, P.y - delTunel.y - 0.3 * mancha(vec2(m, 3.0), 1.5))); rug = 0.32; }
    else if (de == 1) { vec2 q = vec2(m / 5.0, l); float w = fwidth(q.x), f = fract(q.x); alb *= 1.0 - 0.5 * smoothstep(0.006 + w, 0.002, min(f, 1.0 - f)); vec3 g = foto(5, vec2(m, l * 1.1) / 2.6, vec3(bocas[CUAL].z, 0.0, bocas[CUAL].w), normalize(cross(n, vec3(bocas[CUAL].z, 0.0, bocas[CUAL].w))), 1.3 * junto, alb); n = normalize(n + g); alb *= 0.55 + 0.7 * mancha(vec2(m, l * 2.0), 2.2) * (0.6 + 0.6 * mancha(vec2(m * 4.0, l), 1.1)); }
    else if (de == 2 || de == 6 || de == 7) { vec3 g = foto(de == 6 ? 5 : 0, P.xz / 3.1, X, Z, 1.0, alb); n = normalize(n + g * junto); alb *= 0.8 + 0.35 * mancha(P.xz, 4.0); rug = 0.55; }
    vec3 D = vec3(bocas[CUAL].z, 0.0, bocas[CUAL].w), R = vec3(-D.z, 0.0, D.x); c = alb * (deLamparas(P, n, CUAL) + vec3(0.020, 0.018, 0.016) * delTunel.z * 0.05);
    // El reguero de luz de cada lámpara en los paneles y en el asfalto
    vec3 r = reflect(-v, normalize(mix(liso, n, 0.4))), o = P - vec3(bocas[CUAL].x, delTunel.y, bocas[CUAL].y); float ce = (floor(m / 7.0) + 0.5) * 7.0, br = 0.0;
    for (int k = -2; k <= 2; k++) for (int j = -1; j <= 1; j += 2) { vec3 L = D * (ce + float(k) * 7.0 - m) + R * (float(j) * 2.5 - dot(o, R)) + vec3(0.0, 5.35 - o.y, 0.0); float q = length(L); br += pow(max(dot(r, L / q), 0.0), mix(28.0, 120.0, 1.0 - rug)) / (1.0 + q * 0.12); }
    c += vec3(1.0, 0.86, 0.66) * br * (1.0 - rug) * 0.55 * (0.2 + 0.8 * pow(1.0 - max(dot(liso, v), 0.0), 3.0)) * step(float(de), 2.5);
    // La luz del día, que entra por las dos bocas y se apaga enseguida
    vec2 dia = exp(-max(vec2(m, delTunel.x - m), 0.0) / 7.0); c += alb * (cieloLuz * 0.9 + solColor * 0.25) * (dia.x + dia.y) * 0.75;
    if (de == 3) c = vec3(1.0, 0.87, 0.68) * 5.5; if (de == 4) c = C.rgb * 2.6; if (de == 8) { float alto = P.y - delTunel.y; c = mix(vec3(0.16, 0.19, 0.09) * (cieloLuz + solColor * 0.7), cieloLuz * 1.25 + solColor * 0.12, smoothstep(1.5, 2.6, alto)); if (hayFuera > 0.5) { vec4 q = aFuera * vec4(uvM.x, alto, uvM.y, 1.0); c = texture2D(fuera, q.xy / q.w * 0.5 + 0.5).rgb; } } if (de == 5) { vec4 x = texture2D(atlas, uvM); c = x.rgb * x.rgb * 1.5; }`;

// ---------- Las láminas de las fachadas ----------
const LADO = 256;
const gris = (v) => `rgb(${Math.round(v * 255)},0,0)`;
/** Pinta las doce. El rojo es la pared, el verde el cristal y el azul la carpintería. */
function laminas() {
  const lienzo = Object.assign(document.createElement('canvas'), { width: LADO, height: LADO });
  const l = lienzo.getContext('2d', { willReadFrequently: true });
  const azar = dado(77);
  const caja = (x, y, w, h, c) => { l.fillStyle = c; l.fillRect(x * LADO, y * LADO, w * LADO, h * LADO); };
  const [CRISTAL, MARCO] = ['rgb(40,255,0)', 'rgb(190,0,255)'];
  /** Una ventana con su dintel en sombra, sus hojas y su alféizar. */
  const ventana = (x, y, w, h, hojas = 2, { marco = MARCO, grueso = 0.018, persiana = 0 } = {}) => {
    caja(x - 0.015, y - 0.02, w + 0.03, h + 0.035, gris(0.5));
    caja(x, y, w, h, marco);
    for (let k = 0; k < hojas; k += 1) caja(x + grueso + (k * (w - grueso)) / hojas, y + grueso, (w - grueso) / hojas - grueso, h - 2 * grueso, CRISTAL);
    if (persiana) caja(x + grueso, y + grueso, w - 2 * grueso, h * persiana, gris(0.62));
    caja(x - 0.03, y + h, w + 0.06, 0.022, gris(0.86));
    caja(x - 0.02, y + h + 0.022, w + 0.04, 0.015, gris(0.5));
  };
  const ladrillo = () => { for (let j = 0; j < 42; j += 1) for (let i = 0; i < 16; i += 1) { const t = azar(); caja((i + (j % 2) / 2) / 16, j / 42, 1 / 16 - 0.004, 1 / 42 - 0.004, gris(0.64 + 0.13 * t)); } };
  const pintan = [
    () => { caja(0, 0, 1, 1, gris(0.6)); ladrillo(); caja(0, 0.955, 1, 0.045, gris(0.84)); ventana(0.12, 0.24, 0.33, 0.44); ventana(0.60, 0.24, 0.28, 0.44); },
    () => { caja(0, 0, 1, 1, gris(0.74)); caja(0, 0.975, 1, 0.025, gris(0.6)); ventana(0.27, 0.2, 0.46, 0.5, 2, { persiana: 0.18 }); },
    () => { caja(0, 0, 1, 1, gris(0.3)); caja(0, 0.06, 1, 0.55, MARCO); for (let k = 0; k < 3; k += 1) caja(k / 3 + 0.012, 0.075, 1 / 3 - 0.024, 0.52, CRISTAL); caja(0, 0, 1, 0.07, gris(0.42)); caja(0, 0.61, 1, 0.33, gris(0.84)); caja(0, 0.94, 1, 0.06, gris(0.66)); },
    () => { caja(0, 0, 1, 1, 'rgb(205,0,235)'); for (let i = 0; i < 6; i += 1) { for (let j = 0; j < 3; j += 1) caja(0.03 + i * 0.16, 0.08 + j * 0.19, 0.125, 0.165, CRISTAL); caja(0.035 + i * 0.16, 0.69, 0.115, 0.2, 'rgb(160,0,190)'); } caja(0, 0.94, 1, 0.06, gris(0.72)); },
    () => { caja(0, 0, 1, 1, gris(0.40)); caja(0, 0, 1, 0.14, gris(0.26)); caja(0, 0.14, 0.05, 0.86, gris(0.32)); caja(0.06, 0.16, 0.62, 0.78, MARCO); for (const x of [0.075, 0.28, 0.485]) caja(x, 0.18, 0.185, 0.74, CRISTAL); ventana(0.74, 0.26, 0.2, 0.36, 1); caja(0, 0.95, 1, 0.05, gris(0.6)); },
    () => { caja(0, 0, 1, 1, CRISTAL); for (const x of [0, 0.25, 0.5, 0.75]) caja(x, 0, 0.014, 1, gris(0.72)); caja(0, 0, 1, 0.018, gris(0.72)); caja(0, 0.7, 1, 0.014, gris(0.72)); caja(0, 0.714, 1, 0.286, 'rgb(90,190,0)'); },
    () => { caja(0, 0, 1, 1, gris(0.7)); for (let k = 0; k < 10; k += 1) { caja(k / 10, 0, 0.05, 1, gris(0.86)); caja(k / 10 + 0.05, 0, 0.012, 1, gris(0.5)); } caja(0.2, 0.18, 0.6, 0.55, gris(0.55)); ventana(0.22, 0.2, 0.56, 0.5, 3); },
    () => { caja(0, 0, 1, 1, gris(0.5)); caja(0, 0, 1, 0.1, gris(0.62)); caja(0.04, 0.2, 0.92, 0.72, 'rgb(70,0,0)'); caja(0.055, 0.22, 0.55, 0.68, CRISTAL); caja(0.63, 0.22, 0.3, 0.7, CRISTAL); caja(0.66, 0.5, 0.012, 0.14, gris(0.9)); caja(0, 0.92, 1, 0.08, gris(0.42)); },
    () => { caja(0, 0, 1, 1, gris(0.55)); caja(0.05, 0.16, 0.9, 0.84, gris(0.5)); for (let k = 0; k < 21; k += 1) caja(0.06, 0.17 + k * 0.039, 0.88, 0.026, gris(0.68 + 0.05 * azar())); },
    () => { caja(0, 0, 1, 1, gris(0.72)); caja(0, 0.985, 1, 0.015, gris(0.64)); caja(0.495, 0, 0.008, 1, gris(0.66)); },
    () => { caja(0, 0, 1, 1, gris(0.74)); caja(0.22, 0.06, 0.56, 0.90, gris(0.92)); ventana(0.3, 0.13, 0.4, 0.78, 2, { grueso: 0.022 }); caja(0, 0.96, 1, 0.04, gris(0.9)); for (let k = 0; k < 13; k += 1) caja(0.2 + k * 0.05, 0.60, 0.011, 0.33, 'rgb(30,0,0)'); caja(0.17, 0.585, 0.66, 0.02, 'rgb(30,0,0)'); caja(0.15, 0.93, 0.7, 0.03, gris(0.6)); },
    () => { caja(0, 0, 1, 1, gris(0.66)); caja(0.22, 0.14, 0.56, 0.86, gris(0.42)); caja(0.27, 0.2, 0.46, 0.8, MARCO); caja(0.29, 0.22, 0.2, 0.76, CRISTAL); caja(0.51, 0.22, 0.2, 0.76, CRISTAL); },
  ];
  const datos = new Uint8Array(LADO * LADO * 4 * pintan.length);
  pintan.forEach((pinta, k) => {
    pinta();
    const { data } = l.getImageData(0, 0, LADO, LADO);
    // Del revés: en las láminas, el cero va abajo
    for (let y = 0; y < LADO; y += 1) datos.set(data.subarray((LADO - 1 - y) * LADO * 4, (LADO - y) * LADO * 4), (k * LADO + y) * LADO * 4);
  });
  const t = new T.DataArrayTexture(datos, LADO, LADO, pintan.length);
  return Object.assign(t, { wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, magFilter: T.LinearFilter, minFilter: T.LinearMipmapLinearFilter, generateMipmaps: true, anisotropy: 8, needsUpdate: true });
}

const delTunel = (mat, via) => {
  const u = mat.crear('SOLIDO').uniforms;
  via.bocas.forEach((b, i) => u.bocas.value[i].set(b.x, b.z, b.dx, b.dz));
  u.delTunel.value.set(via.bocas[0].largo, via.bocas[0].y, 9);
  return via.bocas.map((_, i) => mat.crear('TUNEL', { side: T.DoubleSide, cuerpo: POR_DENTRO, cabeza: 'uniform sampler2D fuera; uniform mat4 aFuera; uniform float hayFuera;\n', defines: { CUAL: i } }));
};
/** Solo lo del túnel, para la otra punta. */
export const pinturasDelTunel = (mat, via) => ({ tunel: delTunel(mat, via), obra: mat.crear('SOLIDO', { side: T.DoubleSide, defines: { ES_CASA: 1, LIMPIA: 1 } }), suelo: mat.crear('LOSA', { side: T.DoubleSide, cuerpo: SUELO_CIUDAD }) });

/** Todas las pinturas de la ciudad. @param mat el taller de la escena; via: para las bocas de los túneles */
export function pinturasDeGijon(mat, via) {
  const doble = { side: T.DoubleSide };
  const fachadas = laminas();
  return {
    suelo: mat.crear('LOSA', { ...doble, cuerpo: SUELO_CIUDAD }), raya: mat.crear('LOSA', { ...doble, cuerpo: SUELO_CIUDAD, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }),
    mar: mat.crear('MAR', { ...doble, cuerpo: MAR, transparent: true, depthWrite: true }),
    fachada: mat.crear('FACHADA', { cuerpo: FACHADA, cabeza: 'uniform highp sampler2DArray fachadas;\n', uniforms: { fachadas: { value: fachadas } }, side: T.DoubleSide }),
    obra: mat.crear('SOLIDO', { ...doble, defines: { ES_CASA: 1, LIMPIA: 1 } }), muro: mat.crear('SOLIDO', { ...doble, defines: { ES_CASA: 1 } }), cosa: mat.crear('SOLIDO', doble), lote: mat.crear('SOLIDO', { ...doble, defines: { LOTE: 1 } }),
    bronce: mat.crear('SOLIDO', { ...doble, cuerpo: BRONCE }),
    tunel: delTunel(mat, via),
  };
}
