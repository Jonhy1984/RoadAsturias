// De la escena a la pantalla: el papel donde se pinta (con más o menos puntos), el reflejo del río, la niebla, el resplandor, el desenfoque de lo que pasa deprisa y el color final.
import * as T from '../../js/terceros/three.module.min.js';
import { HORNO, LUCES } from './glsl.js';

export const VERTICE = 'varying vec2 u; void main() { u = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
/** Luz con más rango que la pantalla en 32 bits por punto: la mitad de lo que se suele gastar. */
const LUZ = { format: T.RGBFormat, type: T.UnsignedInt101111Type, minFilter: T.LinearFilter, magFilter: T.LinearFilter };
const CAPAS = 4;

/** Una hoja que tapa la pantalla, para los pases sobre la imagen entera. */
export class Pase {
  VERTICE = VERTICE;
  #hoja = new T.Mesh(new T.PlaneGeometry(2, 2));
  #sala = new T.Scene();
  #ojo = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  constructor(pintor) {
    this.pintor = pintor;
    this.#hoja.frustumCulled = false;
    this.#sala.add(this.#hoja);
  }

  crear(uniforms, fragmentShader, defines = {}) { return new T.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms, defines, vertexShader: VERTICE, fragmentShader: `varying vec2 u;\n${fragmentShader}` }); }

  pasar(material, destino) {
    this.#hoja.material = material;
    this.pintor.setRenderTarget(destino);
    this.pintor.render(this.#sala, this.#ojo);
  }
}

export class Imagen {
  #tam = new T.Vector2();
  #m = new T.Matrix4();
  #papel = null;
  #hondo = null;
  #antes = null;

  constructor(pintor, pase, materiales) {
    Object.assign(this, { pintor, pase, u: materiales.u });
    const de = (value) => ({ value });
    this.capas = Array.from({ length: CAPAS }, () => [0, 1].map(() => new T.WebGLRenderTarget(2, 2, { ...LUZ, depthBuffer: false })));
    this.aire = [0, 1].map(() => new T.WebGLRenderTarget(2, 2, { type: T.HalfFloatType, depthBuffer: false }));
    this.papelEspejo = new T.WebGLRenderTarget(4, 4, LUZ);
    this.u.espejo.value = this.papelEspejo.texture;
    this.encoger = pase.crear({ t: de(null), p: de(new T.Vector2()), umbral: de(0) }, `uniform sampler2D t; uniform vec2 p; uniform float umbral;
      void main() {
        vec3 c = (min(texture2D(t, u + p * vec2(-1, -1)).rgb, 16.0) + min(texture2D(t, u + p * vec2(1, -1)).rgb, 16.0) + min(texture2D(t, u + p * vec2(-1, 1)).rgb, 16.0) + min(texture2D(t, u + p).rgb, 16.0)) * 0.25;
        if (umbral > 0.0) c *= smoothstep(umbral, umbral * 2.2, max(c.r, max(c.g, c.b)));
        gl_FragColor = vec4(c, 1.0);
      }`);
    this.difuminar = pase.crear({ t: de(null), d: de(new T.Vector2()) }, `uniform sampler2D t; uniform vec2 d;
      void main() {
        gl_FragColor = texture2D(t, u) * 0.227 + (texture2D(t, u + d * 1.385) + texture2D(t, u - d * 1.385)) * 0.316 + (texture2D(t, u + d * 3.231) + texture2D(t, u - d * 3.231)) * 0.0703;
      }`);
    // La niebla y los rayos: se anda por el aire desde el ojo hasta lo que se ve y se suma lo que hay en cada paso. Con RAYOS, solo luce el aire al que le da el sol
    this.andar = pase.crear({ ...this.u, fondo: de(null), deVista: de(new T.Matrix4()), ojo: de(new T.Vector3()) }, `
      uniform sampler2D fondo, manchas; uniform mat4 deVista; uniform vec3 ojo; uniform float nivel; ${HORNO}${LUCES}
      void main() {
        vec4 q = deVista * vec4(vec3(u, texture2D(fondo, u).r) * 2.0 - 1.0, 1.0); vec3 fin = q.xyz / q.w - ojo; float largo = length(fin); vec3 d = fin / largo; float tope = min(largo, 420.0);
        float a = dot(d, solDir); float fase = 0.55 + 1.9 * pow(max(a, 0.0), 5.0); float salta = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
        float pasa = 1.0; vec3 luz = vec3(0.0); float antes = 0.0;
        for (int i = 0; i < 14; i++) {
          // Los pasos, cortos de cerca y largos de lejos
          float t = tope * pow((float(i) + salta) / 14.0, 1.7); float paso = t - antes; antes = t; vec3 p = ojo + d * t;
          float alto = max(p.y - nivel, 0.0); float jirones = texture2D(manchas, p.xz / 900.0 + vec2(reloj * 0.0011, 0.0)).r * 0.65 + texture2D(manchas, (p.xz + p.y * 2.0) / 260.0 - vec2(0.0, reloj * 0.004)).r * 0.35;
          float densa = 0.0003 * exp(-alto * 0.02);
          #ifdef BRUMA
            densa += 0.005 * exp(-alto * 0.105) * smoothstep(0.3, 0.75, jirones);
          #endif
          #ifdef RAYOS
            densa += 0.0011 * exp(-alto * 0.03);
          #endif
          // Si el rayo de sol que pasa por aquí acaba en una sombra del suelo, es que algo lo tapa
          vec4 c = enCapa(p.xz); float sol = 0.55;
          #ifdef RAYOS
          sol = 1.0; if (c.z >= 0.0) { float h = max(p.y - mirarAltura(c), 0.0); if (h < 14.0) { vec4 e = enCapa(p.xz - solDir.xz * h / solDir.y); sol = mix(mirarHorno(e).g, 1.0, smoothstep(9.0, 14.0, h)); } }
          #endif
          float queda = exp(-densa * paso); luz += pasa * (1.0 - queda) * (cieloLuz * 0.95 + solColor * sol * fase * 0.42); pasa *= queda;
        }
        gl_FragColor = vec4(luz, pasa);
      }`);
    this.final = pase.crear({ t: de(null), aire: de(null), b0: de(null), b1: de(null), b2: de(null), b3: de(null), fondo: de(null), deAntes: de(new T.Matrix4()), alSitio: de(new T.Matrix4()), corre: de(0), sombras: de(new T.Vector3(1, 1, 1)), luces: de(new T.Vector3(1, 1, 1)), contraste: de(1), esquinas: de(0.26), expone: de(1), calor: de(0), linea: de(0.5), reloj: this.u.reloj }, `
      uniform sampler2D t, aire, b0, b1, b2, b3, fondo; uniform mat4 deAntes, alSitio; uniform float corre, contraste, esquinas, expone, calor, linea, reloj; uniform vec3 sombras, luces;
      #ifdef CON_MOVIMIENTO
        /** Cuánto de este punto es ciclista: 1 fuera de él, 0 dentro. alSitio lleva a las medidas de la bici. */
        float ajeno(vec2 q, float z) { vec4 p = alSitio * vec4(vec3(q, z) * 2.0 - 1.0, 1.0); p.xyz /= p.w; return smoothstep(1.0, 1.25, length((p.xyz - vec3(0.0, 0.95, 0.05)) / vec3(0.55, 1.0, 1.05))); }
        vec3 corrida(vec2 q) {
          float z = texture2D(fondo, q).r; vec3 c = texture2D(t, q).rgb; if (corre < 0.01 || ajeno(q, z) < 0.5) return c;
          vec4 a = deAntes * vec4(vec3(q, z) * 2.0 - 1.0, 1.0); vec2 va = (q - (a.xy / a.w * 0.5 + 0.5)) * corre; float l = length(va); if (l < 0.0006) return c; va *= min(1.0, 0.045 / l);
          float salta = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5, peso = 1.0;
          for (int i = 0; i < 9; i++) { vec2 s = clamp(q + va * ((float(i) + 0.5 + salta) / 9.0 - 0.5), 0.001, 0.999); float w = ajeno(s, texture2D(fondo, s).r); c += texture2D(t, s).rgb * w; peso += w; }
          return c / peso;
        }
      #endif
      vec3 aces(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
      vec3 aPantalla(vec3 c) { return mix(1.055 * pow(max(c, 0.0), vec3(1.0 / 2.4)) - 0.055, c * 12.92, step(c, vec3(0.0031308))); }
      void main() {
        #ifdef CON_MOVIMIENTO
          vec3 c = corrida(u);
        #else
          // Con mucho calor, el aire pegado al asfalto baila a lo lejos
          vec2 uc = u; if (calor > 0.02) { float cerca = smoothstep(0.075, 0.0, abs(u.y - linea + 0.03)); uc += vec2(sin(u.y * 620.0 - reloj * 9.0) + 0.6 * sin(u.y * 310.0 + u.x * 40.0 - reloj * 6.0), sin(u.x * 150.0 + reloj * 7.0)) * 0.0011 * calor * cerca; }
          vec3 c = texture2D(t, uc).rgb;
        #endif
        #ifdef CON_AIRE
          vec4 a = texture2D(aire, u); c = c * a.a + a.rgb;
        #endif
        #ifdef CON_BRILLO
          c += (texture2D(b0, u).rgb + texture2D(b1, u).rgb + texture2D(b2, u).rgb + texture2D(b3, u).rgb) * 0.14;
        #endif
        c *= expone;
        #ifdef CON_ACES
          c = aces(c * 0.86);
          c = aPantalla(c); c = mix(vec3(dot(c, vec3(0.3, 0.6, 0.1))), c, 1.08);
        #else
          c = aPantalla(c);
        #endif
        #ifdef CON_COLOR
          // Como en el etalonaje de una película: contraste, sombras frías, luces cálidas y esquinas algo más oscuras
          c = clamp(c, 0.0, 1.0); c = mix(c, c * c * (3.0 - 2.0 * c), (contraste - 1.0) * 2.6); float l = dot(c, vec3(0.3, 0.6, 0.1)); c *= mix(sombras, luces, smoothstep(0.12, 0.72, l)); c = mix(vec3(l), c, 1.05);
          vec2 e = u - 0.5; c *= 1.0 - esquinas * smoothstep(0.18, 0.75, dot(e, e) * 1.5);
        #endif
        gl_FragColor = vec4(c + (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0, 1.0);
      }`);
  }

  /** @param pone { niebla, rayos, brillo, aces, movimiento, color } */
  poner(pone) {
    this.pone = pone;
    this.final.defines = { ...((pone.niebla || pone.rayos) && { CON_AIRE: 1 }), ...(pone.brillo && { CON_BRILLO: 1 }), ...(pone.aces && { CON_ACES: 1 }), ...(pone.movimiento && { CON_MOVIMIENTO: 1 }), ...(pone.color && { CON_COLOR: 1 }) };
    this.andar.defines = { ...(pone.niebla && { BRUMA: 1 }), ...(pone.rayos && { RAYOS: 1 }) };
    this.andar.needsUpdate = true;
    this.final.needsUpdate = true;
    this.#hacerPapel();
  }

  /** @param escala qué parte de los puntos de la pantalla se pintan, de 0,5 a 1, por lado */
  medir(escala) {
    this.pintor.getDrawingBufferSize(this.#tam);
    const [w, h] = [Math.max(8, Math.round(this.#tam.x * escala)), Math.max(8, Math.round(this.#tam.y * escala))];
    if (this.w === w && this.h === h) return;
    Object.assign(this, { w, h });
    this.#hacerPapel();
    this.capas.forEach((par, i) => { for (const p of par) p.setSize(Math.max(2, w >> (i + 2)), Math.max(2, h >> (i + 2))); });
    for (const p of this.aire) p.setSize(Math.max(2, w >> 2), Math.max(2, h >> 2));
    this.papelEspejo.setSize(Math.max(2, w >> 1), Math.max(2, h >> 1));
  }

  /** Los tonos de la corrección de color. */
  etalonar({ sombras, luces, contraste, esquinas = 0.26 }) {
    const f = this.final.uniforms;
    f.sombras.value.set(...sombras);
    f.luces.value.set(...luces);
    f.contraste.value = contraste;
    f.esquinas.value = esquinas;
  }

  /** Tras un salto no hay movimiento que desenfocar. */
  olvidar() { this.#antes = null; }

  /** Deja hechos los sombreadores sin parar el programa: si se hacen al pintar la primera imagen, se queda clavado hasta que acaban. */
  async estrenar(escena, ojo) {
    this.pintor.setRenderTarget(this.#papel);
    const listo = this.pintor.compileAsync(escena, ojo);
    this.pintor.setRenderTarget(null);
    await listo;
  }

  /** El papel solo lleva lámina de hondura cuando hace falta: para la niebla, los rayos o el desenfoque. */
  #hacerPapel() {
    if (!this.w || !this.pone) return;
    const hondo = Boolean(this.pone.niebla || this.pone.rayos || this.pone.movimiento);
    if (this.#papel && this.#hondo === hondo) { this.#papel.setSize(this.w, this.h); return; }
    this.#papel?.dispose();
    this.#papel = new T.WebGLRenderTarget(this.w, this.h, { ...LUZ, samples: 4, ...(hondo && { depthTexture: new T.DepthTexture(this.w, this.h, T.UnsignedIntType) }) });
    this.#hondo = hondo;
  }

  /** Pinta la escena otra vez desde debajo del agua, a la mitad de puntos y sin hierba. */
  reflejar(escena, ojo, nivel) {
    const { pintor, u } = this;
    this.camara ??= new T.PerspectiveCamera();
    const v = this.camara;
    const m = ojo.matrixWorld;
    const espeja = (q, y = 0) => q.setY(2 * y - q.y);
    v.position.copy(espeja(new T.Vector3().setFromMatrixPosition(m), nivel));
    v.up.copy(espeja(new T.Vector3(0, 1, 0).transformDirection(m)));
    v.lookAt(espeja(new T.Vector3(0, 0, -1).transformDirection(m)).add(v.position));
    v.updateMatrixWorld();
    v.projectionMatrix.copy(ojo.projectionMatrix);
    u.nivel.value = nivel;
    u.aEspejo.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(v.projectionMatrix).multiply(v.matrixWorldInverse);
    // Lo que queda por debajo del agua no se refleja: el plano de cerca se apoya en ella
    const corte = new T.Plane(new T.Vector3(0, 1, 0), -nivel).applyMatrix4(v.matrixWorldInverse);
    const c = new T.Vector4(corte.normal.x, corte.normal.y, corte.normal.z, corte.constant);
    const e = v.projectionMatrix.elements;
    const q = new T.Vector4((Math.sign(c.x) + e[8]) / e[0], (Math.sign(c.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]);
    c.multiplyScalar(2 / c.dot(q));
    [e[2], e[6], e[10], e[14]] = [c.x, c.y, c.z + 0.997, c.w];
    v.projectionMatrixInverse.copy(v.projectionMatrix).invert();
    v.layers.set(0);
    pintor.setRenderTarget(this.papelEspejo);
    pintor.render(escena, v);
    u.hayEspejo.value = 1;
  }

  /** Pinta la escena y la lleva a la pantalla. @param sitio la matriz del ciclista, que no se desenfoca; dentro: si se mira desde sus ojos */
  pintar(escena, ojo, sitio, dentro = false) {
    const { pintor, pase, pone, final, capas } = this;
    pintor.setRenderTarget(this.#papel);
    pintor.render(escena, ojo);
    this.cuentas = { triangulos: pintor.info.render.triangles, llamadas: pintor.info.render.calls };
    const f = final.uniforms;
    f.t.value = this.#papel.texture;
    const deVista = new T.Matrix4().copy(ojo.matrixWorld).multiply(this.#m.copy(ojo.projectionMatrix).invert());
    if (pone.movimiento) {
      const ahora = new T.Matrix4().multiplyMatrices(ojo.projectionMatrix, ojo.matrixWorldInverse);
      f.fondo.value = this.#papel.depthTexture;
      // El obturador, abierto media imagen, como en el cine. Si no hay imagen anterior, nada
      f.corre.value = this.#antes ? 0.5 : 0;
      f.deAntes.value.multiplyMatrices(this.#antes ?? ahora, deVista);
      f.alSitio.value.copy(sitio).invert().multiply(deVista);
      if (dentro) f.corre.value *= 0.6;
      this.#antes = ahora;
    }
    if (pone.niebla || pone.rayos) {
      const a = this.andar.uniforms;
      a.fondo.value = this.#papel.depthTexture;
      a.deVista.value.copy(deVista);
      a.ojo.value.setFromMatrixPosition(ojo.matrixWorld);
      pase.pasar(this.andar, this.aire[0]);
      this.#suavizar(this.aire);
      f.aire.value = this.aire[0].texture;
    }
    if (pone.brillo) {
      let antes = this.#papel;
      capas.forEach((par, i) => {
        const e = this.encoger.uniforms;
        e.t.value = antes.texture;
        e.p.value.set(0.5 / antes.width, 0.5 / antes.height).multiplyScalar(i ? 1 : 2);
        e.umbral.value = i ? 0 : 1.7;
        pase.pasar(this.encoger, par[0]);
        this.#suavizar(par);
        f[`b${i}`].value = par[0].texture;
        [antes] = par;
      });
    }
    pase.pasar(final, null);
  }

  #suavizar([uno, otro]) {
    const { t, d } = this.difuminar.uniforms;
    t.value = uno.texture;
    d.value.set(1 / uno.width, 0);
    this.pase.pasar(this.difuminar, otro);
    t.value = otro.texture;
    d.value.set(0, 1 / uno.height);
    this.pase.pasar(this.difuminar, uno);
  }
}
