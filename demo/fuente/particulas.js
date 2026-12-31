// Lo que flota y lo que cae: polen, polvo, hojas y lluvia. La tarjeta calcula dónde va cada mota a partir de su número y del reloj; aquí no se mueve ninguna.
import * as T from '../../js/terceros/three.module.min.js';
import { suerte } from './azar.js';
import { HORNO, LUCES, VIVA } from './glsl.js';

const semillas = (n, sal) => new T.InstancedBufferAttribute(Float32Array.from({ length: n * 4 }, (_, k) => suerte(k, sal, 5)), 4);
function letreros(n, sal) {
  const g = new T.InstancedBufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  g.setAttribute('semilla', semillas(n, sal));
  g.instanceCount = n;
  return g;
}
const pieza = (g, material, orden) => {
  const m = new T.Mesh(g, material);
  Object.assign(m, { frustumCulled: false, matrixAutoUpdate: false, renderOrder: orden });
  m.layers.set(1);
  return m;
};
const AIRE = { transparent: true, depthWrite: false, side: T.DoubleSide };
/** La caja va con el ojo y da la vuelta por los bordes: nunca se acaba. */
const VUELTA = 'vec3 vuelta(vec3 p, vec3 caja) { return mod(p - cameraPosition + caja * 0.5, caja) - caja * 0.5 + cameraPosition; }';

/** Solo bajo los árboles y a su lado: a cielo abierto, ninguna. El hueco horneado dice cuánto tapa lo que hay encima. */
export function crearParticulas(materiales, cuantas = 1600) {
  const material = materiales.apuntar(new T.ShaderMaterial({ ...AIRE, uniforms: materiales.u, vertexShader: `attribute vec4 semilla; varying vec2 q; varying vec4 color; varying float hoja; ${HORNO}${VIVA}${LUCES}${VUELTA}
    void main() {
      hoja = step(0.93, semilla.w); vec3 caja = mix(vec3(22.0, 9.0, 22.0), vec3(44.0, 14.0, 44.0), hoja); float t = reloj;
      vec3 p = semilla.xyz * caja + vec3(0.9, mix(0.03, -0.55, hoja), 0.5) * t * (0.6 + 0.8 * semilla.w); p += vec3(sin(t * 0.7 + semilla.x * 40.0), 0.5 * sin(t * 0.9 + semilla.y * 40.0), cos(t * 0.6 + semilla.z * 40.0)) * mix(0.35, 0.8, hoja); p = vuelta(p, caja);
      vec4 c = enCapa(p.xz); gl_Position = vec4(0.0, 0.0, 2.0, 1.0); q = position.xy; color = vec4(0.0); if (c.z < 0.0) return; float alto = p.y - mirarAltura(c); if (alto < 0.05) return; float tapado = smoothstep(0.88, 0.66, mirarHorno(c).b); if (tapado <= 0.0) return;
      float sol = 1.0;
      #ifdef HORNEADA
        sol = mix(mirarHorno(enCapa(p.xz - solDir.xz * min(alto, 14.0) / solDir.y)).g, 1.0, smoothstep(9.0, 14.0, alto));
      #endif
      vec3 v = p - cameraPosition; float d = length(v), contra = pow(max(dot(v / d, solDir), 0.0), 4.0); vec4 m = viewMatrix * vec4(p, 1.0); float funde = smoothstep(0.7, 2.2, d) * smoothstep(caja.x * 0.5, caja.x * 0.32, d) * tapado;
      if (hoja > 0.5) {
        float a = t * (1.5 + 2.0 * semilla.x) + semilla.y * 9.0; vec2 g = vec2(position.x * 0.032, position.y * 0.05 * cos(a * 1.3)); m.xy += vec2(cos(a) * g.x - sin(a) * g.y, sin(a) * g.x + cos(a) * g.y);
        color = vec4(mix(vec3(0.30, 0.17, 0.04), vec3(0.34, 0.27, 0.05), semilla.x) * (ambiente(0.4) + solColor * sol * (0.35 + 0.6 * contra)), funde);
      } else {
        float r = max(0.0035 + 0.005 * semilla.x, d * 0.0011); m.xy += position.xy * r; color = vec4((cieloLuz * 0.5 + solColor * sol * (0.25 + 2.6 * contra)) * vec3(1.0, 0.96, 0.82), funde * (0.10 + 0.55 * sol * (0.25 + contra)) * min(1.0, 0.006 / r));
      }
      gl_Position = projectionMatrix * m;
    }`, fragmentShader: `varying vec2 q; varying vec4 color; varying float hoja; void main() { float r = dot(q, q); if (r > 1.0) discard; float a = hoja > 0.5 ? step(abs(q.x), 1.0 - q.y * q.y) : 1.0 - r; gl_FragColor = vec4(color.rgb, color.a * a); }` }));
  return pieza(letreros(cuantas, 3), material, 6);
}

export function crearLluvia(materiales, cuantas = 5200, golpes = 900) {
  const grupo = new T.Group();
  const VIENTO = 'const vec3 CAE = vec3(1.3, -9.0, 0.7);';
  const gotas = materiales.apuntar(new T.ShaderMaterial({ ...AIRE, uniforms: { ...materiales.u, marcha: { value: new T.Vector3() } }, vertexShader: `attribute vec4 semilla; varying vec2 q; varying float a; uniform vec3 marcha; ${HORNO}${LUCES}${VUELTA}${VIENTO}
    void main() {
      vec3 caja = vec3(26.0, 14.0, 26.0); vec3 p = vuelta(semilla.xyz * caja + CAE * reloj * (0.85 + 0.3 * semilla.w), caja); vec3 v = p - cameraPosition; float d = length(v); q = position.xy; a = 0.0; gl_Position = vec4(0.0, 0.0, 2.0, 1.0);
      vec4 c = enCapa(p.xz); if (c.z >= 0.0 && p.y < mirarAltura(c)) return;
      // La raya sigue lo que se mueve la gota respecto a quien mira
      vec3 raya = (CAE - marcha) * 0.03; vec3 lado = normalize(cross(raya, v)); float ancho = max(0.0022, d * 0.0009); p += raya * position.y * 0.5 + lado * position.x * ancho; a = smoothstep(0.6, 2.0, d) * smoothstep(13.0, 8.0, d) * min(1.0, 0.0036 / ancho); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
    }`, fragmentShader: `varying vec2 q; varying float a; ${LUCES} void main() { gl_FragColor = vec4(cieloLuz * 1.15 + solColor * 0.2, a * 0.62 * (1.0 - q.x * q.x) * (1.0 - q.y * q.y)); }` }));
  const charcos = materiales.apuntar(new T.ShaderMaterial({ ...AIRE, uniforms: materiales.u, vertexShader: `attribute vec4 semilla; varying vec2 q; varying float t; ${HORNO}${LUCES}
    void main() {
      // Cada salpicadura dura un momento y nace en otro sitio
      float n = reloj * 3.6 + semilla.w * 9.0, vez = floor(n); t = fract(n); vec2 s = fract(semilla.xy + vez * vec2(0.618, 0.383)) * 24.0; vec2 p = mod(s - cameraPosition.xz + 12.0, 24.0) - 12.0 + cameraPosition.xz; q = position.xy; gl_Position = vec4(0.0, 0.0, 2.0, 1.0);
      vec4 c = enCapa(p); if (c.z < 0.0 || mirarHorno(c).a > 0.05) return; vec3 P = vec3(p.x, mirarAltura(c) + 0.02, p.y); vec4 m = viewMatrix * vec4(P, 1.0); m.xy += vec2(position.x * 0.035, (position.y + 1.0) * 0.028) * (0.4 + t); gl_Position = projectionMatrix * m;
    }`, fragmentShader: `varying vec2 q; varying float t; ${LUCES} void main() { float y = q.y * 0.5 + 0.5, borde = abs(abs(q.x) - (0.25 + 0.7 * y * t)); float a = smoothstep(0.28, 0.0, borde) * smoothstep(0.0, 0.15, t) * (1.0 - t) * (1.0 - y); gl_FragColor = vec4(cieloLuz * 1.2, a * 0.5); }` }));
  grupo.add(pieza(letreros(cuantas, 7), gotas, 7), pieza(letreros(golpes, 9), charcos, 6));
  return { grupo, marcha: gotas.uniforms.marcha.value };
}
