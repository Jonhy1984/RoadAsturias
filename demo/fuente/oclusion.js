// Descarte por oclusión: se le pregunta a la tarjeta si se vería la caja de cada grupo de cosas. Si la tapa un monte o una casa, no se pinta.
// La respuesta llega una o dos imágenes después: por eso lo que está cerca no se descarta nunca.
import * as T from '../../js/terceros/three.module.min.js';

const POR_TANDA = 90; // preguntas por imagen
const SEGURO = 45; // metros a los que ya no se descarta nada
const MARGEN = 3;

export class Oclusion {
  vuelta = 0; // cambia cuando alguna caja se tapa o se destapa
  tapadas = 0;
  #libres = [];
  #hechas = [];
  #sigue = 0;

  /** @param cosas { caja, tapada }: aquí se apunta si está tapada */
  constructor(pintor, cosas) {
    this.gl = pintor.getContext();
    this.cosas = cosas;
    for (const c of cosas) c.tapada = false;
    const material = new T.ShaderMaterial({ transparent: true, depthWrite: false, colorWrite: false, side: T.DoubleSide, uniforms: { centro: { value: new T.Vector3() }, medio: { value: new T.Vector3() } }, vertexShader: 'uniform vec3 centro, medio; void main() { gl_Position = projectionMatrix * viewMatrix * vec4(position * medio + centro, 1.0); }', fragmentShader: 'void main() { gl_FragColor = vec4(1.0); }' });
    this.malla = new T.Mesh(new T.BoxGeometry(2, 2, 2), material);
    Object.assign(this.malla, { frustumCulled: false, renderOrder: 99 });
    this.malla.layers.set(2);
    this.malla.onAfterRender = (_p, _e, ojo) => this.#preguntar(ojo);
  }

  #preguntar(ojo) {
    const { gl, cosas } = this;
    const programa = gl.getParameter(gl.CURRENT_PROGRAM);
    if (programa !== this.programa) Object.assign(this, { programa, donde: ['centro', 'medio'].map((n) => gl.getUniformLocation(programa, n)) });
    let hechas = 0;
    for (let n = 0; n < cosas.length && hechas < POR_TANDA; n += 1) {
      this.#sigue = (this.#sigue + 1) % cosas.length;
      const c = cosas[this.#sigue];
      // Fuera de la pantalla no se pregunta, y al volver a entrar se pinta hasta saber si está tapada
      if (c.preguntada) continue;
      if (!this.tronco.intersectsBox(c.caja)) { this.#apuntar(c, false); continue; }
      if (c.caja.distanceToPoint(ojo.position) < SEGURO) { this.#apuntar(c, false); continue; }
      const { min, max } = c.caja;
      gl.uniform3f(this.donde[0], (min.x + max.x) / 2, (min.y + max.y) / 2, (min.z + max.z) / 2);
      gl.uniform3f(this.donde[1], (max.x - min.x) / 2 + MARGEN, (max.y - min.y) / 2 + MARGEN, (max.z - min.z) / 2 + MARGEN);
      const pregunta = this.#libres.pop() ?? gl.createQuery();
      gl.beginQuery(gl.ANY_SAMPLES_PASSED_CONSERVATIVE, pregunta);
      gl.drawElements(gl.TRIANGLES, 36, gl.UNSIGNED_SHORT, 0);
      gl.endQuery(gl.ANY_SAMPLES_PASSED_CONSERVATIVE);
      c.preguntada = true;
      this.#hechas.push([pregunta, c]);
      hechas += 1;
    }
    // three.js no se entera de estos cambios: la próxima vez que vuelva a poner los suyos
    this.malla.material.uniformsNeedUpdate = true;
  }

  #apuntar(c, tapada) {
    if (c.tapada === tapada) return;
    c.tapada = tapada;
    this.tapadas += tapada ? 1 : -1;
    this.vuelta += 1;
  }

  /** Recoge las respuestas que hayan llegado. */
  recoger(tronco) {
    const { gl } = this;
    this.tronco = tronco;
    while (this.#hechas.length && gl.getQueryParameter(this.#hechas[0][0], gl.QUERY_RESULT_AVAILABLE)) {
      const [pregunta, c] = this.#hechas.shift();
      // Lo que queda fuera de la pantalla tampoco se vería: de eso no se aprende nada
      const vista = gl.getQueryParameter(pregunta, gl.QUERY_RESULT) || !tronco.intersectsBox(c.caja);
      this.#apuntar(c, !vista);
      c.preguntada = false;
      this.#libres.push(pregunta);
    }
  }

  /** Al apagarla, todo a la vista. */
  olvidar() { for (const c of this.cosas) this.#apuntar(c, false); }
}
