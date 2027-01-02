// El cielo: pintado, de foto o calculado como se esparce la luz en el aire. Y encima, las nubes de volumen.
// Todos quedan en láminas redondas, vistas desde abajo, que guardan la raíz de la luz: rodando solo hay que mirarlas.
import * as T from '../../js/terceros/three.module.min.js';
import { LUCES } from './glsl.js';

const EN_LAMINA = `
/** De punto de la lámina a dirección, y del color a lo que se guarda. */
vec3 hacia(vec2 u) { vec2 q = u * 2.0 - 1.0; float r = min(dot(q, q), 1.0); return vec3(q * 2.0, 1.0 - r).xzy / (1.0 + r); }
vec4 guardar(vec3 c) { return vec4(sqrt(max(c, 0.0) / 4.6), 1.0); }`;

/** El de dibujo, con sus nubes. */
const PINTADO = `
float azar(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float ruido(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(azar(i), azar(i+vec2(1,0)), f.x), mix(azar(i+vec2(0,1)), azar(i+vec2(1,1)), f.x), f.y); }
float nubes(vec2 p){ return ruido(p)*0.5 + ruido(p*2.1)*0.27 + ruido(p*4.3)*0.15 + ruido(p*8.7)*0.08; }
vec3 cielo(vec3 d) {
  float h = clamp(d.y, 0.0, 1.0); vec3 alto = cieloLuz * vec3(0.42, 0.66, 1.0);
  vec3 c = mix(aireAzul * 1.15, alto, smoothstep(0.0, 0.75, h)); vec2 p = d.xz / (h + 0.22) * 1.7; float n = smoothstep(0.52, 0.74, nubes(p)) * smoothstep(0.03, 0.2, h) * conNubes;
  c = mix(c, (cieloLuz * 0.75 + solColor * 0.35) * (0.7 + 0.5 * smoothstep(0.55, 0.85, nubes(p + 0.12))), n * 0.92);
  float s = max(dot(d, solDir), 0.0); return c + solColor * (0.05 * pow(s, 6.0) + 0.12 * pow(s, 60.0) + 7.0 * smoothstep(0.99965, 0.9999, s));
}`;

/** El calculado: por cada dirección se suma la luz que el aire desvía hacia el ojo, a lo largo de 100 km de atmósfera. */
const DISPERSO = `
const float R = 6360e3, A = 6440e3; const vec3 BR = vec3(5.8e-6, 13.5e-6, 33.1e-6);
float salida(vec3 p, vec3 d) { float b = dot(p, d); return -b + sqrt(max(b * b - dot(p, p) + A * A, 0.0)); }
vec3 cielo(vec3 d) {
  d = normalize(vec3(d.x, max(d.y, 0.004), d.z)); vec3 o = vec3(0.0, R + 60.0, 0.0); float paso = salida(o, d) / 24.0; vec2 junto = vec2(0.0); vec3 sr = vec3(0.0), sm = vec3(0.0); const float BM = 7e-6;
  for (int i = 0; i < 24; i++) {
    vec3 p = o + d * paso * (float(i) + 0.5); float h = length(p) - R; vec2 q = exp(-h / vec2(8000.0, 1200.0)) * paso; junto += q; float ps = salida(p, solDir) / 8.0; vec2 js = vec2(0.0);
    for (int j = 0; j < 8; j++) { float hs = length(p + solDir * ps * (float(j) + 0.5)) - R; js += exp(-max(hs, 0.0) / vec2(8000.0, 1200.0)) * ps; }
    vec3 pasa = exp(-(BR * (junto.x + js.x) + BM * 1.1 * (junto.y + js.y))); sr += pasa * q.x; sm += pasa * q.y;
  }
  float m = dot(d, solDir), g = 0.78; float fr = 0.0597 * (1.0 + m * m), fm = 0.1194 * (1.0 - g * g) * (1.0 + m * m) / ((2.0 + g * g) * pow(1.0 + g * g - 2.0 * g * m, 1.5));
  // Lo que rebota varias veces en el aire, a ojo: aclara el azul sin quemar el horizonte
  vec3 c = (sr * BR * fr + sm * BM * fm) * 17.0 + sr * BR * 0.32; return c * (1.0 - vec3(0.0, 0.0, 0.08)) + solColor * 7.0 * smoothstep(0.99965, 0.9999, m);
}`;

/** Pinta un cielo entero en su lámina. @param cual 'pintado', 'liso' (sin nubes) o 'disperso' */
export function hornearCielo(pintor, pase, u, cual, papel) {
  papel ??= new T.WebGLRenderTarget(1024, 1024, { type: T.HalfFloatType, depthBuffer: false, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter });
  const m = new T.ShaderMaterial({ uniforms: { ...u, conNubes: { value: cual === 'pintado' ? 1 : 0 } }, depthTest: false, depthWrite: false, vertexShader: pase.VERTICE, fragmentShader: `varying vec2 u; uniform float conNubes; ${LUCES} ${EN_LAMINA} ${cual === 'disperso' ? DISPERSO : PINTADO}
    void main() { gl_FragColor = guardar(cielo(hacia(u))); }` });
  pase.pasar(m, papel);
  m.dispose();
  return papel;
}

/** @param deCielo { fondo, nubes, nubesAntes, cambio }: las láminas que toque mirar en cada momento */
export function crearCielo(materiales, deCielo) {
  const vertexShader = 'varying vec3 v; void main() { v = position; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.0); gl_Position = p.xyww; }';
  const material = materiales.apuntar(new T.ShaderMaterial({ uniforms: { ...materiales.u, ...deCielo }, side: T.BackSide, depthWrite: false, depthFunc: T.LessEqualDepth, vertexShader, fragmentShader: `varying vec3 v; uniform sampler2D fondo, nubes, nubesAntes; uniform float cambio, apaga, estrellas; ${LUCES}
    void main() {
      vec3 d = normalize(v); float y = max(d.y, 0.0), mira = dot(d, solDir); vec2 q = d.xz / (1.0 + max(y, 0.012)) * 0.5 + 0.5; vec3 c = textureLod(fondo, q, 0.0).rgb; c = c * c * 4.6 * deCielo;
      // El blanco quemado de la foto, rebajado y algo más azul; lo que ya es azul se queda como está
      float quema = apaga * max(max(c.r, max(c.g, c.b)) - 0.45, 0.0); c *= mix(vec3(1.0), vec3(0.86, 0.95, 1.06), min(quema, 1.0)) / (1.0 + quema);
      // Cubierto: sin azul ni sol, un techo liso que aclara hacia abajo
      c = mix(c, nieblaColor * (1.12 - 0.34 * y + 0.10 * sin(q.x * 31.0 + 2.0 * sin(q.y * 23.0)) * sin(q.y * 27.0 + 1.0) * y), gris);
      #ifdef NOCHE
        if (estrellas > 0.01) {
          // Estrellas en una rejilla sobre la bola del cielo, y la luna con sus manchas
          vec3 e = d * 130.0, ce = floor(e), fe = fract(e) - 0.5; float az = fract(sin(dot(ce, vec3(12.9898, 78.233, 37.719))) * 43758.5453); float brilla = step(0.988, az) * smoothstep(0.34, 0.05, length(fe)) * (0.5 + 0.5 * sin(reloj * (1.0 + 3.0 * fract(az * 91.0)) + az * 400.0));
          float ml = mira; vec3 lado = normalize(cross(solDir, vec3(0.0, 1.0, 0.0))); vec2 pl = vec2(dot(d, lado), dot(d, cross(lado, solDir))) * 46.0; float disco = smoothstep(0.99972, 0.99978, ml); float mares = 0.72 + 0.28 * sin(pl.x * 3.1 + 1.0) * sin(pl.y * 2.7 + 0.4);
          c += (vec3(0.75, 0.82, 1.0) * brilla * 0.9 * smoothstep(0.02, 0.25, y) * (1.0 - disco) + vec3(1.0, 0.97, 0.88) * (disco * 1.7 * mares + 0.10 * pow(max(ml, 0.0), 900.0) + 0.022 * pow(max(ml, 0.0), 60.0))) * estrellas * (1.0 - gris);
        }
      #endif
      #ifdef NUBES
        vec4 n = mix(textureLod(nubesAntes, q, 0.0), textureLod(nubes, q, 0.0), cambio); c = c * n.a + n.rgb;
      #endif
      // Pegado al horizonte, el mismo aire que envuelve los montes
      #ifdef DISPERSA
        vec3 lejos = aireHacia(mira);
      #else
        vec3 lejos = nieblaColor;
      #endif
      #ifdef LLUEVE
        c = mix(lejos, c, smoothstep(0.02 * mojado, mix(0.15, 0.42, mojado), y));
      #else
        c = mix(lejos, c, smoothstep(0.0, 0.15, y));
      #endif
      #ifdef ALTURA
        c = mix(c, nieblaColor + aireSol * 0.55 * pow(max(mira, 0.0), 5.0), min(0.9, 1.0 - exp(-deBruma.x * 26.0 * exp(-0.034 * max(cameraPosition.y - deBruma.y, -4.0)) / (y + 0.02))) * smoothstep(0.35, 0.0, y));
      #endif
      // La niebla cerrada tapa también las nubes
      c = mix(c, lejos, 1.0 - exp(-max(turbio - 0.0004, 0.0) * 420.0 / (y + 0.16)));
      // Un pelín de grano, que el papel guarda pocos tonos y saldrían escalones
      gl_FragColor = vec4(c * (1.0 + (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 48.0), 1.0);
    }` }));
  const malla = new T.Mesh(new T.SphereGeometry(1, 24, 16), material);
  malla.renderOrder = 5; // al final: solo se pinta donde no hay nada delante
  malla.frustumCulled = false;
  return malla;
}

const [LADO, TROZOS] = [1024, 8]; // la lámina de las nubes, y en cuántos cuadros por lado se va pintando

/** Ruido de nube en tres dimensiones que casa por los bordes: bultos grandes en rojo y jirones en verde. */
function ruidoDeNube() {
  const N = 48;
  const az = (i, j, k, s) => { const q = Math.sin(i * 127.1 + j * 311.7 + k * 74.7 + s * 53.3) * 43758.5453; return q - Math.floor(q); };
  const celdas = (n, s) => Array.from({ length: n ** 3 }, (_, q) => { const [i, j, k] = [q % n, Math.floor(q / n) % n, Math.floor(q / n / n)]; return [i + az(i, j, k, s), j + az(i, j, k, s + 1), k + az(i, j, k, s + 2)]; });
  const burbujas = (n, s) => {
    const c = celdas(n, s);
    return (x, y, z) => {
      const [a, b, d] = [x * n, y * n, z * n];
      let min = 9;
      for (let i = Math.floor(a) - 1; i <= Math.floor(a) + 1; i += 1) for (let j = Math.floor(b) - 1; j <= Math.floor(b) + 1; j += 1) for (let k = Math.floor(d) - 1; k <= Math.floor(d) + 1; k += 1) {
        const [ii, jj, kk] = [((i % n) + n) % n, ((j % n) + n) % n, ((k % n) + n) % n];
        const p = c[ii + jj * n + kk * n * n];
        const [e, f, g] = [p[0] + i - ii - a, p[1] + j - jj - b, p[2] + k - kk - d];
        min = Math.min(min, e * e + f * f + g * g);
      }
      return 1 - Math.min(1, Math.sqrt(min));
    };
  };
  const liso = (n, s) => {
    const g = Float32Array.from({ length: n ** 3 }, (_, q) => az(q % n, Math.floor(q / n) % n, Math.floor(q / n / n), s));
    const e = (t) => t * t * (3 - 2 * t);
    return (x, y, z) => {
      const [a, b, c] = [x * n, y * n, z * n];
      const [i, j, k] = [Math.floor(a), Math.floor(b), Math.floor(c)];
      const [u, v, w] = [e(a - i), e(b - j), e(c - k)];
      let t = 0;
      for (let q = 0; q < 8; q += 1) t += g[((i + (q & 1)) % n) + ((j + ((q >> 1) & 1)) % n) * n + ((k + (q >> 2)) % n) * n * n] * (q & 1 ? u : 1 - u) * (q & 2 ? v : 1 - v) * (q & 4 ? w : 1 - w);
      return t;
    };
  };
  const [w1, w2, w3, l1, l2] = [burbujas(4, 1), burbujas(8, 5), burbujas(16, 9), liso(4, 13), liso(8, 14)];
  const datos = new Uint8Array(N ** 3 * 2);
  for (let k = 0, q = 0; k < N; k += 1) for (let j = 0; j < N; j += 1) for (let i = 0; i < N; i += 1, q += 2) {
    const [x, y, z] = [i / N, j / N, k / N];
    const [a, b, c] = [w1(x, y, z), w2(x, y, z), w3(x, y, z)];
    // Estirado, para que llene de 0 a 1
    const byte = (v, min, max) => Math.round(255 * Math.min(1, Math.max(0, (v - min) / (max - min))));
    datos[q] = byte((l1(x, y, z) * 0.6 + l2(x, y, z) * 0.4) * 0.5 + a * 0.55, 0.32, 0.74);
    datos[q + 1] = byte(b * 0.62 + c * 0.38, 0.23, 0.74);
  }
  return Object.assign(new T.Data3DTexture(datos, N, N, N), { format: T.RGFormat, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, wrapR: T.RepeatWrapping, minFilter: T.LinearFilter, magFilter: T.LinearFilter, unpackAlignment: 1, needsUpdate: true });
}

/** Las nubes de volumen: se anda por dentro de ellas, sumando la luz que atraviesa cada trozo. La lámina se rehace a cuadros, uno por imagen, y se funde con la anterior. */
export class Nubes {
  #papeles;
  #turno = 0;
  #cuadro = 0;

  constructor(pintor, pase, u) {
    Object.assign(this, { pintor, pase });
    const papel = () => new T.WebGLRenderTarget(LADO, LADO, { type: T.HalfFloatType, depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter });
    this.#papeles = [papel(), papel(), papel()];
    this.deCielo = { nubes: { value: this.#papeles[0].texture }, nubesAntes: { value: this.#papeles[0].texture }, cambio: { value: 1 } };
    const de = (value) => ({ value });
    this.u = { cubre: de(0.45), hora: de(0), trozo: de(new T.Vector3(0, 0, 1)) };
    this.material = new T.ShaderMaterial({ uniforms: { ...u, ...this.u, bultos: de(ruidoDeNube()) }, depthTest: false, depthWrite: false,
      vertexShader: 'varying vec2 u; uniform vec3 trozo; void main() { u = trozo.xy + uv * trozo.z; gl_Position = vec4(u * 2.0 - 1.0, 0.0, 1.0); }',
      fragmentShader: `varying vec2 u; uniform highp sampler3D bultos; uniform float cubre, hora; ${LUCES} ${EN_LAMINA}
      const float BAJO = 1100.0, ALTO = 2700.0, R = 6360e3;
      float hasta(vec3 d, float h) { float b = R * d.y; return -b + sqrt(b * b + 2.0 * R * h + h * h); }
      float densa(vec3 p, float h, bool fina) {
        float k = (h - BAJO) / (ALTO - BAJO); if (k < 0.0 || k > 1.0) return 0.0; vec3 q = p + vec3(11.0, 0.0, 5.0) * hora;
        float tiempo = texture(bultos, vec3(q.xz / 21000.0, 0.37)).r * 0.62 + texture(bultos, vec3(q.zx / 9000.0, 0.71)).r * 0.38; float hay = smoothstep(0.86 - 0.62 * cubre, 1.0 - 0.52 * cubre, tiempo + 0.12);
        float forma = smoothstep(0.0, 0.10, k) * smoothstep(1.0, mix(0.35, 0.75, hay), k); float b = texture(bultos, q / 3100.0).r; float n = clamp((b * forma - (1.0 - hay * 0.92)) / max(hay * 0.92, 0.01) + hay * 0.18 * forma, 0.0, 1.0); if (n <= 0.0) return 0.0;
        if (fina) n = clamp(n - (1.0 - texture(bultos, q / 760.0 + 0.3).g) * 0.36 * (1.0 - n * 0.7), 0.0, 1.0);
        return n * (0.45 + 0.8 * k);
      }
      void main() {
        vec3 d = hacia(u); float y = d.y; if (dot(u * 2.0 - 1.0, u * 2.0 - 1.0) > 1.02 || y < 0.015) { gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0); return; }
        float t0 = hasta(d, BAJO), t1 = min(hasta(d, ALTO), t0 + 9000.0); const int N = 44; float paso = (t1 - t0) / float(N); float t = t0 + paso * fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
        float m = dot(d, solDir); float hg = mix(0.0796 * (1.0 - 0.64) / pow(1.64 - 1.6 * m, 1.5), 0.0796 * (1.0 - 0.04) / pow(1.04 + 0.4 * m, 1.5), 0.45) * 12.566; vec3 luz = vec3(0.0); float pasa = 1.0, donde = 0.0, peso = 0.0;
        for (int i = 0; i < N; i++) {
          vec3 p = d * t; float h = p.y + dot(p.xz, p.xz) / (2.0 * R); float n = densa(p, h, true);
          if (n > 0.003) {
            float s = 0.0, l = 60.0; vec3 a = p; for (int j = 0; j < 5; j++) { a += solDir * l; s += densa(a, a.y + dot(a.xz, a.xz) / (2.0 * R), j < 2) * l; l *= 1.75; }
            float e = n * 0.0085; float od = s * 0.0085; float llega = exp(-od) * 0.75 + exp(-od * 0.28) * 0.33; float polvo = 1.0 - 0.6 * exp(-e * 260.0); float k = clamp((h - BAJO) / (ALTO - BAJO), 0.0, 1.0);
            vec3 L = solColor * 1.05 * llega * polvo * (0.55 + 0.45 * hg) + (cieloLuz * 0.62 + aireAzul * 0.2) * (0.42 + 0.62 * k); float q = exp(-e * paso); luz += pasa * (1.0 - q) * L; donde += pasa * (1.0 - q) * t; peso += pasa * (1.0 - q); pasa *= q; if (pasa < 0.015) break;
          }
          t += paso;
        }
        if (peso > 0.0) { float f = 1.0 - exp(-donde / peso * turbio * 0.55); luz = mix(luz, aireHacia(m) * peso, f); }
        gl_FragColor = vec4(luz, pasa);
      }` });
  }

  #pintar(papel, trozo) {
    this.u.trozo.value.set(...trozo);
    // Sin borrar lo de alrededor: cada cuadro cae al lado de los otros
    this.pintor.autoClear = false;
    this.pase.pasar(this.material, papel);
    this.pintor.autoClear = true;
  }

  /** Todo de una vez: al cargar o al cambiar de luz. */
  entera(cubre) {
    this.u.cubre.value = cubre;
    for (let k = 0; k < 16; k += 1) this.#pintar(this.#papeles[0], [(k % 4) / 4, Math.floor(k / 4) / 4, 1 / 4]);
    [this.#turno, this.#cuadro] = [1, 0];
    Object.assign(this.deCielo.nubes, { value: this.#papeles[0].texture });
    Object.assign(this.deCielo.nubesAntes, { value: this.#papeles[0].texture });
    this.deCielo.cambio.value = 1;
  }

  /** Un cuadro más. Al acabar la lámina, pasa a ser la que se ve. */
  mover(dt) {
    this.hora = (this.hora ?? 0) + dt;
    const total = TROZOS ** 2;
    // El orden va salteado, para que no se vea barrer
    const k = (this.#cuadro * 29) % total;
    if (!this.#cuadro) this.u.hora.value = this.hora;
    this.#pintar(this.#papeles[this.#turno], [(k % TROZOS) / TROZOS, Math.floor(k / TROZOS) / TROZOS, 1 / TROZOS]);
    this.#cuadro += 1;
    this.deCielo.cambio.value = Math.min(1, this.#cuadro / total);
    if (this.#cuadro < total) return;
    this.deCielo.nubesAntes.value = this.deCielo.nubes.value;
    this.deCielo.nubes.value = this.#papeles[this.#turno].texture;
    this.deCielo.cambio.value = 0;
    this.#cuadro = 0;
    this.#turno = this.#papeles.findIndex((p) => p.texture !== this.deCielo.nubes.value && p.texture !== this.deCielo.nubesAntes.value);
  }
}
