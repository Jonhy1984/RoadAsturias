// El cielo del juego, con sus nubes. Se puede calcular nube a nube en cada imagen o pintarlo una vez en una lámina y mirarla.
import * as T from '../../js/terceros/three.module.min.js';

const NUBES = `
float azar(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float ruido(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(azar(i), azar(i+vec2(1,0)), f.x), mix(azar(i+vec2(0,1)), azar(i+vec2(1,1)), f.x), f.y); }
float nubes(vec2 p){ return ruido(p)*0.5 + ruido(p*2.1)*0.27 + ruido(p*4.3)*0.15 + ruido(p*8.7)*0.08; }
vec3 cielo(vec3 d) {
  float h = clamp(d.y, 0.0, 1.0);
  vec3 c = mix(vec3(0.83, 0.92, 0.95), vec3(0.42, 0.72, 0.90), smoothstep(0.0, 0.28, h));
  c = mix(c, vec3(0.20, 0.50, 0.80), smoothstep(0.25, 0.9, h));
  vec2 p = d.xz / (h + 0.22) * 1.7;
  float n = smoothstep(0.52, 0.74, nubes(p)) * smoothstep(0.03, 0.2, h);
  c = mix(c, mix(vec3(0.90, 0.92, 0.95), vec3(1.0, 0.985, 0.95), smoothstep(0.55, 0.85, nubes(p + 0.12))), n * 0.92);
  // El resplandor del aire alrededor del sol
  float s = max(dot(d, solDir), 0.0); return c + vec3(1.0, 0.8, 0.5) * (0.10 * pow(s, 6.0) + 0.25 * pow(s, 60.0) + 14.0 * smoothstep(0.99965, 0.9999, s));
}`;

export function crearCielo(materiales) {
  const vertexShader = 'varying vec3 v; void main() { v = position; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.0); gl_Position = p.xyww; }';
  const material = materiales.apuntar(new T.ShaderMaterial({ uniforms: materiales.u, side: T.BackSide, depthWrite: false, depthFunc: T.LessEqualDepth, vertexShader, fragmentShader: `varying vec3 v; uniform vec3 solDir, nieblaColor; uniform sampler2D panorama; ${NUBES}
    void main() {
      vec3 d = normalize(v);
      #ifdef REAL
        // La foto guarda la raíz de un cuarto de la luz. Pegado al horizonte, bruma
        float y = max(d.y, 0.0); vec3 c = textureLod(panorama, d.xz / (1.0 + max(y, 0.02)) * 0.5 + 0.5, 0.0).rgb; c = c * c * 4.0 * 1.15; c = mix(nieblaColor, c, smoothstep(0.0, 0.16, y)); c += vec3(1.0, 0.85, 0.6) * 0.12 * pow(max(dot(d, solDir), 0.0), 8.0);
      #elif defined(HORNEADA)
        vec3 c = d.y < 0.0 ? cielo(vec3(d.x, 0.0, d.z)) : textureLod(panorama, d.xz / (1.0 + d.y) * 0.5 + 0.5, 0.0).rgb;
      #else
        vec3 c = cielo(d);
      #endif
      // Un pelín de grano, que el papel guarda pocos tonos y saldrían escalones
      gl_FragColor = vec4(c * (1.0 + (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 48.0), 1.0);
    }` }));
  const malla = new T.Mesh(new T.SphereGeometry(1, 24, 16), material);
  malla.renderOrder = 5; // al final: solo se pinta donde no hay nada delante
  malla.frustumCulled = false;
  return malla;
}

/** Pinta el cielo entero, visto desde abajo, en una lámina redonda. */
export function hornearCielo(pintor, pase, u) {
  const papel = new T.WebGLRenderTarget(2048, 2048, { type: T.HalfFloatType, depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter });
  const m = new T.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: pase.VERTICE, fragmentShader: `varying vec2 u; uniform vec3 solDir; ${NUBES}
    void main() { vec2 q = u * 2.0 - 1.0; float r = min(dot(q, q), 1.0); gl_FragColor = vec4(cielo(vec3(q * 2.0, 1.0 - r).xzy / (1.0 + r)), 1.0); }` });
  pase.pasar(m, papel);
  m.dispose();
  u.panorama.value = papel.texture;
}
