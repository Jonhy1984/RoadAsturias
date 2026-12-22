// El revelado: la imagen se pinta primero en un papel con más rango de luz y luego se le da el resplandor y el color de película.
import * as T from '../terceros/three.module.min.js';

const PAPEL = { type: T.HalfFloatType, depthBuffer: false };
const VERTICE = 'varying vec2 u; void main() { u = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const CAPAS = 4;

const pase = (uniforms, cuerpo) => new T.ShaderMaterial({
  depthTest: false, depthWrite: false, uniforms, vertexShader: VERTICE, fragmentShader: `varying vec2 u;\n${cuerpo}`,
});

export class Revelado {
  resplandor = true;
  #muestras = 4;
  #hoja = new T.Mesh(new T.PlaneGeometry(2, 2));
  #sala = new T.Scene();
  #ojo = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  #negro = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1);

  constructor(pintor) {
    this.pintor = pintor;
    this.#hoja.frustumCulled = false;
    this.#sala.add(this.#hoja);
    this.#negro.needsUpdate = true;
    this.papel = new T.WebGLRenderTarget(4, 4, { ...PAPEL, depthBuffer: true, samples: this.#muestras });
    this.capas = Array.from({ length: CAPAS }, () => [new T.WebGLRenderTarget(2, 2, PAPEL), new T.WebGLRenderTarget(2, 2, PAPEL)]);
    this.encoger = pase({ t: { value: null }, p: { value: new T.Vector2() }, umbral: { value: 0 } }, `uniform sampler2D t; uniform vec2 p; uniform float umbral;
      void main() {
        vec3 c = min(texture2D(t, u + p * vec2(-1, -1)).rgb, 12.0) + min(texture2D(t, u + p * vec2(1, -1)).rgb, 12.0)
               + min(texture2D(t, u + p * vec2(-1, 1)).rgb, 12.0) + min(texture2D(t, u + p).rgb, 12.0);
        c *= 0.25;
        if (umbral > 0.0) c *= smoothstep(umbral, umbral * 1.8, max(c.r, max(c.g, c.b)));
        gl_FragColor = vec4(c, 1.0);
      }`);
    this.difuminar = pase({ t: { value: null }, d: { value: new T.Vector2() } }, `uniform sampler2D t; uniform vec2 d;
      void main() {
        vec3 c = texture2D(t, u).rgb * 0.227;
        c += (texture2D(t, u + d * 1.385).rgb + texture2D(t, u - d * 1.385).rgb) * 0.316;
        c += (texture2D(t, u + d * 3.231).rgb + texture2D(t, u - d * 3.231).rgb) * 0.0703;
        gl_FragColor = vec4(c, 1.0);
      }`);
    this.final = pase({
      t: { value: null }, b0: { value: null }, b1: { value: null }, b2: { value: null }, b3: { value: null },
      resplandor: { value: 0 }, exposicion: { value: 1 }, color: { value: 1 }, calido: { value: 0 }, bordes: { value: 0 },
    }, `uniform sampler2D t, b0, b1, b2, b3; uniform float resplandor, exposicion, color, calido, bordes;
      vec3 pelicula(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
      vec3 aPantalla(vec3 c) { return mix(1.055 * pow(max(c, 0.0), vec3(1.0 / 2.4)) - 0.055, c * 12.92, step(c, vec3(0.0031308))); }
      void main() {
        vec3 c = texture2D(t, u).rgb;
        c += (texture2D(b0, u).rgb + texture2D(b1, u).rgb + texture2D(b2, u).rgb + texture2D(b3, u).rgb) * 0.25 * resplandor;
        c = aPantalla(pelicula(c * exposicion));
        c = mix(vec3(dot(c, vec3(0.3, 0.6, 0.1))), c, color);
        c = mix(c, c * vec3(1.05, 1.0, 0.93), calido);
        float lejos = length(u - 0.5);
        c *= 1.0 - bordes * lejos * lejos * 1.8;
        // Un pelín de grano para que el cielo no salga a escalones
        c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
        gl_FragColor = vec4(c, 1.0);
      }`);
  }

  /** El color de cada ambiente. */
  poner({ umbral, resplandor, ...resto }) {
    this.umbral = umbral;
    this.cuanto = resplandor;
    for (const [clave, valor] of Object.entries(resto)) this.final.uniforms[clave].value = valor;
  }

  /** Muestras por punto: cuantas más, menos dientes de sierra. */
  set muestras(n) {
    if (n === this.#muestras) return;
    this.#muestras = n;
    this.papel.dispose();
    this.papel.samples = n;
  }

  medir() {
    const { x, y } = this.pintor.getDrawingBufferSize(new T.Vector2());
    this.papel.setSize(x, y);
    this.capas.forEach((par, i) => { for (const papel of par) papel.setSize(Math.max(2, x >> (i + 2)), Math.max(2, y >> (i + 2))); });
  }

  #pasar(material, destino) {
    this.#hoja.material = material;
    this.pintor.setRenderTarget(destino);
    this.pintor.render(this.#sala, this.#ojo);
  }

  pintar(escena, ojo) {
    const { pintor, final } = this;
    pintor.setRenderTarget(this.papel);
    pintor.render(escena, ojo);
    let fuente = this.papel;
    this.capas.forEach(([a, b], i) => {
      const hueco = final.uniforms[`b${i}`];
      hueco.value = this.#negro;
      if (!this.resplandor) return;
      this.encoger.uniforms.t.value = fuente.texture;
      this.encoger.uniforms.p.value.set(0.5 / a.width, 0.5 / a.height);
      this.encoger.uniforms.umbral.value = i ? 0 : this.umbral;
      this.#pasar(this.encoger, a);
      for (const [dx, dy, de, hasta] of [[1, 0, a, b], [0, 1, b, a]]) {
        this.difuminar.uniforms.t.value = de.texture;
        this.difuminar.uniforms.d.value.set(dx / a.width, dy / a.height);
        this.#pasar(this.difuminar, hasta);
      }
      hueco.value = a.texture;
      fuente = a;
    });
    final.uniforms.t.value = this.papel.texture;
    final.uniforms.resplandor.value = this.resplandor ? this.cuanto : 0;
    this.#pasar(final, null);
  }
}
