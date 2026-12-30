// Las pinturas del ciclista nuevo, en sus dos estilos: realista y semirrealista. Todo por cuentas, a partir del sitio de cada punto en el cuerpo en reposo.
// En esas cuentas vR es ese sitio (cuerpo: z arriba, y hacia la espalda; bici: y arriba, z delante) y vC, los metros que faltan hasta el borde de la prenda.
import * as T from '../../js/terceros/three.module.min.js';

const C = (h) => new T.Color(h);
const FISICAS = ['clearcoat', 'clearcoatRoughness', 'sheen', 'sheenRoughness', 'sheenColor', 'iridescence', 'iridescenceIOR', 'iridescenceThicknessRange', 'specularIntensity'];

const RUIDO = `
float az(vec3 p) { p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float ru(vec3 x) {
  vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(az(i), az(i + vec3(1, 0, 0)), f.x), mix(az(i + vec3(0, 1, 0)), az(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(az(i + vec3(0, 0, 1)), az(i + vec3(1, 0, 1)), f.x), mix(az(i + vec3(0, 1, 1)), az(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
float fb(vec3 p) { return ru(p) * 0.5 + ru(p * 2.03) * 0.25 + ru(p * 4.1) * 0.125 + ru(p * 8.2) * 0.0625; }
vec3 baches(vec3 vp, vec3 n, float h, float cara) {
  vec3 sx = dFdx(vp), sy = dFdy(vp), r1 = cross(sy, n), r2 = cross(n, sx); float d = dot(sx, r1) * cara;
  return normalize(abs(d) * n - sign(d) * (dFdx(h) * r1 + dFdy(h) * r2));
}
float linea(float d, float w) { float a = fwidth(d) * 0.8; return 1.0 - smoothstep(w - a, w + a, abs(d)); }
float hasta(float d) { float a = max(fwidth(d), 1e-5) * 0.7; return smoothstep(a, -a, d); }
vec4 letrero(vec2 q) { return q.x > 0.0 && q.x < 1.0 && q.y > 0.0 && q.y < 1.0 ? texture2D(letras, q) : vec4(0.0); }
`;
const COLORES = 'uniform vec3 uMaillot, uClaro, uFranja, uCulote, uCasco, uBici, uZapato; uniform float sudor, dentro; uniform sampler2D letras;';

/** Las letras del maillot y del cuadro. */
function rotulo() {
  const c = document.createElement('canvas');
  [c.width, c.height] = [1024, 128];
  const l = c.getContext('2d');
  l.fillStyle = '#000';
  l.fillRect(0, 0, 1024, 128);
  Object.assign(l, { fillStyle: '#fff', font: 'italic 800 95px "Liberation Sans", Arial, sans-serif', textAlign: 'center', textBaseline: 'middle', letterSpacing: '7px' });
  l.fillText('ROADASTURIAS', 512, 68);
  const t = new T.CanvasTexture(c);
  t.anisotropy = 8;
  return t;
}

/** Los colores de fábrica de cada estilo. */
export const FABRICA = {
  realista: { maillot: '#1d4063', claro: '#e7e6e1', franja: '#f0b92e', culote: '#171c28', casco: '#e5e5e2', bici: '#10314f', zapato: '#e2e2df' },
  semi: { maillot: '#1a4473', claro: '#f3f1ea', franja: '#ffc62a', culote: '#20283a', casco: '#f3f1ea', bici: '#1c5d86', zapato: '#f2f0ea' },
};

export function uniformesCiclista() {
  const de = (value) => ({ value });
  return { uMaillot: de(C('#fff')), uClaro: de(C('#fff')), uFranja: de(C('#fff')), uCulote: de(C('#fff')), uCasco: de(C('#fff')), uBici: de(C('#fff')), uZapato: de(C('#fff')), sudor: de(0), dentro: de(0), letras: de(rotulo()) };
}

/**
 * Un material con color, relieve y brillo propios.
 * @param op lo de three.js; bici: si vR va en las medidas de la bici; vert: lo que se le añade al punto
 * @param partes trozos de GLSL: color, alto (relieve, en H), rug (en roughnessFactor), luz, antes
 */
function pintura(u, detalle, { bici = false, vert = '', ...op }, { color = '', alto = '', rug = '', luz = '', antes = '' } = {}) {
  const fina = detalle > 1 && FISICAS.some((k) => k in op);
  if (!fina) for (const k of FISICAS) delete op[k];
  const m = new T[fina ? 'MeshPhysicalMaterial' : 'MeshStandardMaterial'](op);
  const relieve = detalle > 0 && alto;
  m.onBeforeCompile = (p) => {
    Object.assign(p.uniforms, u);
    p.vertexShader = `attribute vec3 reposo; attribute vec2 datos; varying float vAo, vC; varying vec3 vR;\n${p.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\nvAo = datos.x; vC = datos.y * 0.3; vR = ${bici ? 'reposo' : 'vec3(reposo.x, -reposo.z, reposo.y)'}; ${vert}`)}`;
    p.fragmentShader = `varying float vAo, vC; varying vec3 vR; float brillo_ = 0.0;\n${COLORES}\n${RUIDO}\n${antes}\n${p.fragmentShader
      .replace('#include <map_fragment>', `#include <map_fragment>\nfloat H = 0.0, R_ = roughness;\n{ ${color} }`)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor = R_; { ${detalle > 0 ? rug : ''} }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${relieve ? `{ ${alto} } normal = baches(-vViewPosition, normal, H, faceDirection);` : ''}`)
      .replace('#include <aomap_fragment>', `{
        float a = mix(1.0, max(vAo, ${op.map ? '0.42' : '0.0'}), 0.92), a2 = a * a; reflectedLight.indirectDiffuse *= a2; reflectedLight.directDiffuse *= mix(0.72, 1.0, a);
        float ds = saturate(dot(geometryNormal, geometryViewDir)); reflectedLight.indirectSpecular *= saturate(pow(ds + a, exp2(-16.0 * material.roughness - 1.0)) - 1.0 + a);
        #ifdef USE_CLEARCOAT
          clearcoatSpecularIndirect *= a;
        #endif
        ${luz} }`)}`;
  };
  const clave = [color, alto, rug, luz, antes, vert, bici, detalle].join('|');
  m.customProgramCacheKey = () => clave;
  return m;
}

// La sierra del maillot: las cumbres salen del propio color, cada vez más claras
const SIERRA = `
float cresta(float a, float s, float e, float rota) { float k = 0.0, am = 0.5, f = e; for (int i = 0; i < 4; i++) { float x = a * f + s, t = abs(fract(x) * 2.0 - 1.0); k += am * mix(t, ru(vec3(x * 2.0, s, 1.0)), rota); am *= 0.46; f *= 2.13; } return k; }
vec3 sierra(vec3 p, float rota) {
  float an = atan(p.x, -p.y) / 6.2832; vec3 c = uClaro;
  c = mix(c, pow(uMaillot, vec3(0.28)), hasta(p.z - 0.462 - 0.085 * cresta(an, 0.13, 7.0, rota))); c = mix(c, pow(uMaillot, vec3(0.5)), hasta(p.z - 0.402 - 0.085 * cresta(an, 0.57, 8.0, rota)));
  return mix(c, uMaillot, hasta(p.z - 0.335 - 0.085 * cresta(an, 0.91, 9.0, rota)));
}`;
const CEJA = 'float cej = smoothstep(0.007, 0.003, abs(vR.z - (0.892 - 0.25 * abs(abs(vR.x) - 0.032)))) * smoothstep(0.05, 0.044, abs(vR.x)) * smoothstep(0.012, 0.018, abs(vR.x)) * step(vR.y, -0.12);';
const FUERA_CABEZA = 'if (dentro > 0.5 && vR.z > 0.55 && abs(vR.x) < 0.22) discard;';
const CASCO = 'vec3 q = vR - vec3(0.0, -0.06, 0.884); vec3 c = uCasco; float f = q.z - 0.012 - 0.22 * q.y; c = mix(c, uMaillot, hasta(f + 0.018));';
const EN_CUADRO = `
  vec3 a = vec3(0.0, 0.355, 0.080), b = vec3(0.0, 0.675, 0.379), dr = normalize(b - a), q = p - a; float t = dot(q, dr) / length(b - a), v = dot(cross(dr, vec3(1, 0, 0)), q);
  if (abs(v) < 0.0275 && abs(p.x) > 0.008) c = mix(c, uClaro, letrero(p.x > 0.0 ? vec2(1.0 - t, 0.5 + v / 0.055) : vec2(t, 0.5 - v / 0.055)).r);
  c = mix(c, uFranja, hasta(abs(p.y - 0.455 - 0.18 * (p.z - 0.5) * step(0.3, p.z)) - 0.004) * (step(0.44, p.z) + step(p.z, -0.2)));`;
const TELA = 'float px = length(fwidth(vR)); float cer = smoothstep(0.0011, 0.0003, px), cos_ = clamp(0.0016 / px, 0.0, 1.0); cos_ *= cos_;';
// Lo que se moja primero: el centro de la espalda, el pecho y las axilas
const MOJADO = 'float moja = smoothstep(0.0, 0.25, sudor - 0.75 * length(vec2(p.x * 3.2, (p.z - 0.52) * 2.6)) + 0.5 * (fb(p * 22.0) - 0.45)) * smoothstep(0.05, 0.4, sudor);';

function realista(u, k, piel) {
  const P = (op, partes) => pintura(u, k, op, partes);
  const dos = { side: T.DoubleSide };
  return {
    piel: P({ map: piel, roughness: 0.47, specularIntensity: 0.9, clearcoat: 0.22, clearcoatRoughness: 0.34, sheen: 0.22, sheenRoughness: 0.5, sheenColor: C('#ffb79a') }, {
      color: `${FUERA_CABEZA} vec3 c = diffuseColor.rgb; float g = dot(c, vec3(0.3, 0.59, 0.11)); c = mix(vec3(g), c, 0.86) * vec3(0.80, 0.755, 0.715); c *= 0.86 + 0.30 * fb(vR * 38.0) + 0.06 * (ru(vR * 420.0) - 0.5);
        c *= mix(vec3(1.0), vec3(1.10, 0.90, 0.86), smoothstep(0.45, 0.7, fb(vR * 14.0 + 3.0)) * 0.5 + 0.35 * sudor * step(0.75, vR.z));
        float barba = smoothstep(0.0, 0.03, 0.835 - vR.z - 0.35 * max(0.0, abs(vR.x) - 0.035)) * smoothstep(-0.02, -0.06, vR.y) * smoothstep(0.752, 0.765, vR.z); c = mix(c, c * vec3(0.60, 0.62, 0.68), barba * (0.45 + 0.55 * ru(vR * 1500.0)));
        ${CEJA} c = mix(c, vec3(0.05, 0.032, 0.022), cej * 0.8 * (0.5 + 0.5 * ru(vR * vec3(900.0, 900.0, 300.0)))); diffuseColor.rgb = c;`,
      alto: `H = (ru(vR * 950.0) + 0.6 * ru(vR * 1700.0)) * 0.00011 + fb(vR * vec3(95.0, 95.0, 60.0)) * 0.0009;
        float ven = abs(fb(vR * vec3(20.0, 20.0, 9.0) + 7.0) - 0.47), zona = smoothstep(-0.32, -0.5, vR.z) + smoothstep(0.36, 0.42, abs(vR.x)); H += 0.00055 * smoothstep(0.030, 0.0, ven) * zona;
        H += sudor * 0.0009 * smoothstep(0.66, 0.74, ru(vR * 330.0)) * smoothstep(0.45, 0.6, fb(vR * 30.0));`,
      rug: 'float su = fb(vR * vec3(30.0, 30.0, 18.0) + 11.0); roughnessFactor = mix(mix(0.72, 0.52, sudor), mix(0.52, 0.24, sudor), smoothstep(0.3, 0.62, su)) + 0.10 * (ru(vR * 1100.0) - 0.5);',
      // La luz se cuela por la piel: borde rojizo entre sol y sombra
      luz: `
        #if NUM_DIR_LIGHTS > 0
          float nl = dot(geometryNormal, directionalLights[0].direction); vec3 tr = vec3(0.62, 0.16, 0.07) * (smoothstep(-0.42, 0.10, nl) - smoothstep(0.10, 0.55, nl)); reflectedLight.directDiffuse += diffuseColor.rgb * directionalLights[0].color * tr * 0.10 * a2;
        #endif
        reflectedLight.indirectDiffuse *= mix(vec3(1.16, 0.96, 0.90), vec3(1.0), a);`,
    }),
    maillot: P({ roughness: 0.66, sheen: 0.55, sheenRoughness: 0.45, sheenColor: C('#8fb4d8'), ...dos }, {
      antes: SIERRA,
      color: `if (vC < 0.0 || dentro > 0.5) discard; vec3 p = vR; float br = smoothstep(0.198, 0.202, abs(p.x)), man = step(0.2, abs(p.x)); vec3 c = mix(sierra(p, 0.45), uMaillot, br);
        c = mix(c, uFranja, man * hasta(abs(vC - 0.034) - 0.0045)); c = mix(c, uMaillot * 0.7, (1.0 - man) * step(vC, 0.016) * step(p.z, 0.3)); c = mix(c, uMaillot, (1.0 - man) * step(vC, 0.024) * step(0.5, p.z));
        float en = step(abs(p.x), 0.128) * step(0.03, p.y); c = mix(c, uFranja, en * hasta(abs(p.z - 0.318) - 0.0022)); c *= 1.0 - 0.35 * en * step(p.z, 0.318) * max(linea(abs(p.x) - 0.044, 0.0007), linea(abs(p.x) - 0.128, 0.0009));
        if (p.y > 0.0) { c = mix(c, uMaillot, letrero(vec2(-p.x / 0.225 + 0.5, (p.z - 0.585) / 0.0281 + 0.5)).r); c = mix(c, uClaro, letrero(vec2(-p.x / 0.15 + 0.5, (p.z - 0.268) / 0.0188 + 0.5)).r); }
        float del = step(p.y, -0.02) * (1.0 - man); c = mix(c, uMaillot * 0.5, del * linea(p.x, 0.0036)); c *= 0.93 + 0.14 * ru(p * vec3(260.0, 260.0, 120.0));
        ${MOJADO} c *= 1.0 - 0.42 * moja; brillo_ = moja; diffuseColor.rgb = c;`,
      alto: `${TELA} vec3 p = vR; float man = step(0.2, abs(p.x)), en = step(abs(p.x), 0.128) * step(0.03, p.y); H = 0.00010 * cer * sin(p.x * 3600.0 + p.y * 2600.0) * sin(p.z * 3000.0);
        H += cos_ * (0.0011 * smoothstep(0.0, 0.0012, vC) * smoothstep(0.0175, 0.0155, vC) * (1.0 - man) * step(p.z, 0.3) + 0.0009 * smoothstep(0.030, 0.029, vC) * man * smoothstep(0.0, 0.001, vC)
          + 0.0014 * en * smoothstep(0.3205, 0.3180, p.z) - 0.0012 * en * step(p.z, 0.318) * smoothstep(0.003, 0.0, abs(abs(p.x) - 0.044)) + 0.0010 * en * smoothstep(0.005, 0.0, abs(p.z - 0.316))
          - 0.0010 * smoothstep(0.0022, 0.0, abs(abs(p.x) - 0.198 - 0.10 * max(0.0, p.z - 0.6))) + 0.0012 * step(p.y, -0.02) * (1.0 - man) * smoothstep(0.0046, 0.0034, abs(p.x)) + 0.0008 * step(0.5, p.z) * (1.0 - man) * smoothstep(0.024, 0.022, vC));`,
      rug: 'roughnessFactor = mix(roughnessFactor, 0.42, brillo_);',
    }),
    culote: P({ roughness: 0.52, sheen: 0.8, sheenRoughness: 0.35, sheenColor: C('#6c7c95'), ...dos }, {
      color: 'if (vC < 0.0) discard; vec3 c = uCulote * (0.85 + 0.3 * ru(vR * 300.0)); c = mix(c, uFranja, hasta(abs(vC - 0.052) - 0.0028)); c = mix(c, c * 1.8 + 0.006, step(vC, 0.045)); diffuseColor.rgb = c;',
      alto: `${TELA} H = 0.00009 * cer * sin(vR.x * 3400.0 + vR.y * 2400.0) * sin(vR.z * 3600.0) + 0.0010 * cos_ * smoothstep(0.047, 0.045, vC) * smoothstep(0.0, 0.0012, vC);
        H -= 0.0011 * cos_ * smoothstep(0.0020, 0.0, abs(vR.y - 0.02 - 0.25 * vR.z)) * step(0.1, abs(vR.x)) + 0.0009 * cos_ * smoothstep(0.0018, 0.0, abs(abs(vR.x) - 0.135)) * step(vR.y, 0.0);`,
    }),
    calcetin: P({ roughness: 0.82, ...dos }, { color: 'if (vC < 0.0) discard; diffuseColor.rgb = mix(uClaro * 0.93, uMaillot, hasta(abs(vC - 0.030) - 0.007)) * (0.86 + 0.2 * ru(vR * 400.0));',
      alto: `${TELA} H = 0.00032 * sin(atan(vR.y + 0.01, abs(vR.x) - 0.19) * 92.0) * cos_ + 0.0006 * smoothstep(0.016, 0.014, vC) * smoothstep(0.0, 0.001, vC) + fb(vR * vec3(40.0, 40.0, 130.0)) * 0.0022;` }),
    guante: P({ roughness: 0.7, ...dos }, { color: 'if (vC < 0.0) discard; diffuseColor.rgb = mix(uCulote * 1.2, uMaillot, step(vC, 0.0025)) * (0.8 + 0.4 * ru(vR * 500.0));', alto: `${TELA} H = 0.0001 * cer * sin(vR.x * 3200.0) * sin(vR.y * 3200.0) + fb(vR * 110.0) * 0.0009;` }),
    casco: P({ roughness: 0.30, clearcoat: 1, clearcoatRoughness: 0.06 }, { color: `${CASCO} c = mix(c, uFranja, hasta(abs(f + 0.0165) - 0.0016)); float den = smoothstep(0.93, 0.90, length(q / vec3(0.1085, 0.142, 0.122))); diffuseColor.rgb = mix(c, vec3(0.018), den); R_ = mix(0.3, 0.9, den);` }),
    lente: P({ color: '#0a0d12', roughness: 0.045, clearcoat: 1, clearcoatRoughness: 0.02, iridescence: 1, iridescenceIOR: 2.1, iridescenceThicknessRange: [330, 330] }),
    zapato: P({ roughness: 0.34, clearcoat: 0.35, clearcoatRoughness: 0.25 }, {
      color: `vec3 p = vR; vec3 c = mix(uZapato, uMaillot, hasta(0.030 - p.y + 0.35 * (p.z + 0.05))); float per = step(length(fract(vec2(p.x * 160.0, p.y * 160.0 + step(1.0, mod(p.x * 160.0, 2.0)) * 0.5)) - 0.5), 0.20) * step(p.y, -0.115) * step(-0.165, p.y) * step(-0.045, p.z);
        c *= 1.0 - 0.75 * per; c *= 1.0 - 0.6 * linea(p.x + 0.12 * (p.y + 0.1), 0.0011) * step(-0.13, p.y) * step(p.y, -0.02); diffuseColor.rgb = c;`,
      alto: 'vec3 p = vR; H = 0.0007 * ru(p * 120.0) * smoothstep(-0.06, -0.12, p.y) + 0.0011 * smoothstep(-0.001, 0.001, p.x + 0.12 * (p.y + 0.1)) * step(-0.13, p.y) * step(-0.05, p.z);',
    }),
    pelo: [0, 1, 2, 3].map((i) => P({ roughness: 0.55, ...dos, vert: `transformed += objectNormal * ${(0.0002 + 0.0022 * i).toFixed(5)};` }, {
      color: `if (dentro > 0.5) discard; float nu = mix(0.797, 0.872, smoothstep(0.030, -0.040, vR.y)), zona = smoothstep(nu, nu + 0.022, vR.z) * smoothstep(-0.062, -0.048, vR.y); if (abs(vR.x) > 0.0765 && vR.y < -0.002 && vR.y > -0.072 && vR.z < 0.903) zona = 0.0;
        vec3 g = floor(vR * vec3(1100.0, 1100.0, 800.0)); if (az(g) > zona * ${(1.1 - 0.22 * i).toFixed(2)} || zona < 0.02) discard; diffuseColor.rgb = vec3(0.052, 0.032, 0.020) * (${(0.4 + 0.25 * i).toFixed(2)} + 0.5 * az(g + 3.0));` })),
    carbono: P({ bici: true, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.045 }, { color: `vec3 p = vR, c = uBici * 0.62; c += (uBici + 0.03) * 1.6 * smoothstep(0.55, 0.9, ru(p * 4200.0) * ru(p * 2600.0 + 4.0)); ${EN_CUADRO} diffuseColor.rgb = c;` }),
    carbono_mate: P({ bici: true, roughness: 0.42, clearcoat: 0.55, clearcoatRoughness: 0.22 }, {
      color: `vec3 p = vR; vec2 q = vec2(atan(p.z, p.y) * 140.0, length(p.yz) * 900.0); if (p.y > 0.42 || abs(p.z) < 0.001) q = p.yz * 900.0; float ve = smoothstep(0.0012, 0.0004, length(fwidth(p))), k = mix(0.5, mod(floor(q.x / 2.0) + floor(q.y / 2.0), 2.0), ve); vec3 c = mix(vec3(0.010), vec3(0.024), k);
        float r = length(p.yz); if (r < 0.33 && r > 0.2 && abs(p.x) < 0.02) { float w = (fract(atan(p.z, p.y) / 6.2832 * 2.0) - 0.5) * 3.35 + 0.5; c = mix(c, vec3(0.72), letrero(vec2(p.x > 0.0 ? 1.0 - w : w, (r - 0.274) / 0.034)).r); } diffuseColor.rgb = c; R_ = mix(0.36, 0.5, k);` }),
    goma: P({ bici: true, roughness: 0.88 }, { color: 'diffuseColor.rgb = vec3(0.030) * (0.8 + 0.4 * ru(vR * 300.0));' }),
    bidon: P({ bici: true, roughness: 0.42 }, { color: 'diffuseColor.rgb = mix(uClaro * 0.92, uMaillot * 2.0, step(0.72, sin(vR.y * 38.0 + vR.z * 22.0)));' }),
    interior: P({ color: '#0a0b0d', roughness: 0.95 }), correa: P({ color: '#0c0d10', roughness: 0.8 }), suela: P({ color: '#0b0c0e', roughness: 0.32 }), cala: P({ color: '#8c1f16', roughness: 0.6 }),
    goma_maneta: P({ bici: true, color: '#0d0e10', roughness: 0.62 }, { alto: 'H = 0.00025 * step(0.5, fract(vR.y * 330.0 + vR.z * 330.0)) * step(0.5, fract(vR.y * 330.0 - vR.z * 330.0));' }),
    montura: P({ color: '#101114', roughness: 0.36 }), cinta: P({ bici: true, color: '#0b0c0f', roughness: 0.68 }), sillin: P({ bici: true, color: '#0b0c0e', roughness: 0.5 }), negro: P({ bici: true, color: '#101114', roughness: 0.36 }),
    acero: P({ bici: true, color: '#b4b6b8', metalness: 1, roughness: 0.27 }), aluminio: P({ bici: true, color: '#8c8f94', metalness: 1, roughness: 0.36 }), cadena: P({ bici: true, color: '#8b8579', metalness: 1, roughness: 0.33 }), cable: P({ bici: true, color: '#0a0a0b', roughness: 0.5 }),
  };
}

/** Colores limpios, piel lisa y poca arruga: el mismo ciclista, a juego con el dibujo del juego. */
function semi(u, k, piel) {
  const P = (op, color = '', antes = '') => pintura(u, Math.min(k, 0), op, { color, antes });
  const dos = { side: T.DoubleSide };
  return {
    piel: P({ map: piel, roughness: 0.62 }, `${FUERA_CABEZA} vec3 c = mix(vec3(0.80, 0.43, 0.26), diffuseColor.rgb, 0.30); c *= vec3(1.02, 0.92, 0.86) * (0.93 + 0.10 * ru(vR * 24.0)); c = mix(c, c * vec3(1.12, 0.82, 0.76), 0.6 * sudor * step(0.75, vR.z)); ${CEJA} diffuseColor.rgb = mix(c, vec3(0.06, 0.035, 0.02), cej); R_ = mix(0.62, 0.38, sudor);`),
    maillot: P({ roughness: 0.8, ...dos }, `if (vC < 0.0 || dentro > 0.5) discard; vec3 p = vR; float man = step(0.2, abs(p.x)); vec3 c = mix(sierra(p, 0.0), uMaillot, smoothstep(0.198, 0.202, abs(p.x))); c = mix(c, uFranja, man * hasta(abs(vC - 0.030) - 0.0075)); c = mix(c, uMaillot, (1.0 - man) * step(vC, 0.024) * step(0.5, p.z));
      c = mix(c, uFranja, step(abs(p.x), 0.128) * step(0.03, p.y) * hasta(abs(p.z - 0.318) - 0.0034)); if (p.y > 0.0) c = mix(c, uMaillot, letrero(vec2(-p.x / 0.225 + 0.5, (p.z - 0.585) / 0.0281 + 0.5)).r); ${MOJADO} diffuseColor.rgb = c * (1.0 - 0.25 * moja);`, SIERRA),
    culote: P({ roughness: 0.75, ...dos }, 'if (vC < 0.0) discard; diffuseColor.rgb = mix(uCulote, uFranja, hasta(abs(vC - 0.030) - 0.0045));'),
    calcetin: P({ roughness: 0.9, ...dos }, 'if (vC < 0.0) discard; diffuseColor.rgb = mix(uClaro, uMaillot, hasta(abs(vC - 0.030) - 0.010));'),
    guante: P({ roughness: 0.85, ...dos }, 'if (vC < 0.0) discard; diffuseColor.rgb = uCulote * 1.2;'),
    casco: P({ roughness: 0.35 }, `${CASCO} c = mix(c, uFranja, hasta(abs(f + 0.0165) - 0.0026)); diffuseColor.rgb = mix(c, vec3(0.03), smoothstep(0.93, 0.90, length(q / vec3(0.1085, 0.142, 0.122))));`),
    lente: P({ roughness: 0.12 }, 'diffuseColor.rgb = mix(vec3(0.02, 0.05, 0.12), vec3(0.95, 0.30, 0.04), smoothstep(0.852, 0.900, vR.z));'),
    zapato: P({ roughness: 0.5 }, 'diffuseColor.rgb = mix(uZapato, uMaillot, hasta(0.030 - vR.y + 0.35 * (vR.z + 0.05)));'),
    carbono: P({ bici: true, roughness: 0.30 }, `vec3 p = vR, c = uBici; ${EN_CUADRO} diffuseColor.rgb = c;`),
    bidon: P({ bici: true, roughness: 0.6 }, 'diffuseColor.rgb = mix(uClaro, uMaillot * 2.0, step(0.4, sin(vR.y * 38.0 + vR.z * 22.0)));'),
    pelo: [P({ roughness: 0.9, ...dos, vert: 'transformed += objectNormal * 0.0035;' }, 'if (dentro > 0.5 || vR.z < mix(0.800, 0.872, smoothstep(0.030, -0.040, vR.y)) || vR.y < -0.055 || (abs(vR.x) > 0.0765 && vR.y < -0.002 && vR.y > -0.072 && vR.z < 0.903)) discard; diffuseColor.rgb = vec3(0.085, 0.048, 0.026);')],
    carbono_mate: P({ bici: true, color: '#2d3037', roughness: 0.55 }), interior: P({ color: '#0a0b0d', roughness: 0.95 }), correa: P({ color: '#14161c', roughness: 0.8 }), goma: P({ bici: true, color: '#1d1f25', roughness: 0.9 }), goma_maneta: P({ bici: true, color: '#15171c', roughness: 0.7 }), cinta: P({ bici: true, color: '#15171c', roughness: 0.7 }),
    montura: P({ color: '#1a1d25', roughness: 0.45 }), sillin: P({ bici: true, color: '#14161c', roughness: 0.6 }), negro: P({ bici: true, color: '#1a1d25', roughness: 0.45 }), acero: P({ bici: true, color: '#c3ccd6', metalness: 0.6, roughness: 0.4 }), aluminio: P({ bici: true, color: '#a4acb8', metalness: 0.6, roughness: 0.45 }), cadena: P({ bici: true, color: '#a39c8d', metalness: 0.6, roughness: 0.45 }),
    cable: P({ bici: true, color: '#101114', roughness: 0.6 }), suela: P({ color: '#14161c', roughness: 0.4 }), cala: P({ color: '#c43325', roughness: 0.6 }),
  };
}

/** El de lejos: una sola pintura para todo, que mira de qué es cada punto. */
function deLejos(u, estilo, clases) {
  const n = (c) => clases.indexOf(c);
  const es = (...c) => c.map((x) => `k == ${n(x)}`).join(' || ');
  const pinta = estilo === 'semi' ? 'vec3(0.80, 0.45, 0.28)' : 'vec3(0.50, 0.27, 0.17)';
  const m = pintura(u, 0, { roughness: 0.55, side: T.DoubleSide, vert: 'vClase = clase.x; vP = reposo;' }, {
    antes: `varying float vClase; varying vec3 vP; ${SIERRA}`,
    color: `int k = int(vClase + 0.5); vec3 c = vec3(0.012); if (vC < 0.0 || (dentro > 0.5 && (${es('maillot', 'casco', 'pelo', 'lente', 'correa', 'montura')} || (k == ${n('piel')} && vR.z > 0.55 && abs(vR.x) < 0.22)))) discard;
      if (${es('piel')}) c = ${pinta}; else if (${es('maillot')}) { c = abs(vR.x) > 0.2 ? uMaillot : sierra(vR, ${estilo === 'semi' ? '0.0' : '0.45'}); if (abs(vR.x) > 0.2 && abs(vC - 0.032) < 0.006) c = uFranja; }
      else if (${es('culote', 'guante')}) c = uCulote; else if (${es('calcetin')}) c = abs(vC - 0.030) < 0.008 ? uMaillot : uClaro; else if (${es('casco')}) c = vR.z - 0.884 - 0.22 * (vR.y + 0.06) < -0.006 ? uMaillot : uCasco; else if (${es('zapato')}) c = vR.y > 0.03 ? uMaillot : uZapato;
      else if (${es('carbono')}) { vec3 p = vP; c = uBici; ${EN_CUADRO} } else if (${es('acero', 'aluminio', 'cadena')}) c = vec3(0.30); else if (${es('bidon')}) c = uClaro; else if (${es('pelo')}) c = vec3(0.06, 0.036, 0.022);
      diffuseColor.rgb = c;`,
  });
  const antes = m.onBeforeCompile;
  m.onBeforeCompile = (p) => { antes(p); p.vertexShader = `attribute vec4 clase; varying float vClase; varying vec3 vP;\n${p.vertexShader}`; };
  return m;
}

/** @param detalle 0 sin relieve; 1 con relieve; 2 con barnices y brillo de tela */
export const pintar = (estilo, u, detalle, piel, clases) => ({ ...(estilo === 'semi' ? semi : realista)(u, detalle, piel), lejos: deLejos(u, estilo, clases) });
