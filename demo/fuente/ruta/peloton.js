// Los demás ciclistas de la carretera, con el mismo cuerpo y la misma bici que el tuyo, cada uno con sus colores.
import * as T from '../../../js/terceros/three.module.min.js';
import { LETRA, lamina } from '../../../js/dibujo/piezas.js';
import { Ciclista } from '../ciclista.js';

const CABEN = 11;
const DIBUJOS = { aros: 1, olas: 1, banda: 2, mitad: 3, cuadros: 4, manchas: 4, rayas: 5, pico: 6, rayo: 6 };
const MUJER = ['coleta', 'melena'];
/** Lo que pueden llevar sin que se note que falta. */
const DE_SERIE = ['barba', 'bigote', 'mechones', 'bidones'];

/** Si a ese personaje se le puede dibujar en realista tal como es. */
export const seDibuja = (p) => p.lleva.every((c) => DE_SERIE.includes(c)) && !p.sin.length && !p.pose && Boolean(p.maillot) && p.talla > 0.85;

const VERTICE_SOMBRA = `#include <common>
#include <skinning_pars_vertex>
uniform vec3 solDir; uniform vec4 llano; varying vec3 P; varying vec3 N; varying vec4 C; varying vec2 uvM; varying float hueco;
void main() {
  #include <skinbase_vertex>
  #include <begin_vertex>
  #include <skinning_vertex>
  vec3 q = (modelMatrix * vec4(transformed, 1.0)).xyz, g = llano.xyz; float h = max(dot(q, g) - llano.w, 0.0);
  q += g * (0.03 - (dot(q, g) - llano.w)) - (solDir - g * dot(solDir, g)) * h / max(dot(solDir, g), 0.12);
  P = q; N = g; C = vec4(1.0); uvM = vec2(0.0); hueco = 1.0; gl_Position = projectionMatrix * viewMatrix * vec4(q, 1.0);
}`;

/** El letrero de la espalda y el pecho, en el sitio del escudo. */
function letrero(texto, color) {
  const t = lamina(512, 200, (l, w, h) => {
    l.clearRect(0, 0, w, h);
    Object.assign(l, { fillStyle: color, textAlign: 'center', textBaseline: 'middle', font: `800 92px ${LETRA}` });
    if (texto) l.fillText(texto, w / 2, h / 2, w - 20);
  });
  return Object.assign(t, { colorSpace: T.SRGBColorSpace, anisotropy: 4 });
}
const claro = (hex) => { const c = new T.Color(hex); return c.r * 0.3 + c.g * 0.6 + c.b * 0.1 > 0.3; };

export class Peloton {
  #libres = [];
  #deQuien = new Map(); // de cada uno de la marcha, a su ciclista
  #letreros = new Map();
  #tronco = new T.Frustum();
  #m = new T.Matrix4();
  #bola = new T.Sphere(new T.Vector3(), 2);

  constructor(escena) {
    this.escena = escena;
    this.calidad = 'media';
  }

  #hacer() {
    const { modelo, pintor, materiales, escena, ciclista } = this.escena;
    const c = new Ciclista(modelo, pintor, materiales, { add() {} });
    c.reflejo = ciclista.reflejo;
    c.elegir('cutre');
    c.llano = { value: new T.Vector4(0, 1, 0, 0) };
    const [sombra] = c.sombras;
    Object.assign(sombra, { material: materiales.crear('SOMBRA', { vertice: VERTICE_SOMBRA, side: T.DoubleSide, transparent: true, depthFunc: T.LessDepth, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, uniforms: { fuerza: { value: 0.62 }, llano: c.llano } }), renderOrder: 5, frustumCulled: false });
    escena.add(c.grupo, sombra);
    return c;
  }

  /** Los deja hechos, y pintados una vez, para que no haya un tirón al salir el primero. */
  * estrenar() {
    const { pintor, escena, ojo } = this.escena;
    for (let k = 0; k < CABEN; k += 1) {
      const c = this.#hacer();
      this.#libres.push(c);
      yield;
    }
    pintor.compile(escena, ojo);
    this.#libres.forEach((c) => this.#esconder(c));
  }

  #esconder(c) { c.grupo.visible = false; c.sombras[0].visible = false; }

  #vestir(c, quien) {
    const { quien: jinete } = c;
    const { u } = jinete;
    const grupeta = !quien.maillot; // los de la grupeta van del TriGijón
    const [fondo, segundo, dibujo, texto] = quien.maillot ?? [];
    jinete.pintarColores({ casco: quien.casco, bici: quien.bici, ...(!grupeta && { maillot: fondo, claro: segundo, franja: segundo }) });
    u.uDibujo.value = grupeta ? 0 : DIBUJOS[dibujo] ?? 0;
    u.uBarba.value = quien.lleva.some((l) => MUJER.includes(l)) ? 0 : 1;
    if (grupeta) u.logo.value = this.escena.modelo.logo;
    else {
      if (!this.#letreros.has(quien)) this.#letreros.set(quien, letrero(texto, claro(fondo) ? '#15181d' : '#f4f2ea'));
      u.logo.value = this.#letreros.get(quien);
    }
    c.grupo.scale.set(quien.talla ?? 1, quien.talla ?? 1, quien.talla ?? 1);
    jinete.estado.fase = Math.random() * 6;
  }

  /** @param marcha los que hay, lo que devuelve Compania.colocados() */
  mover(dt, marcha) {
    const { ojo } = this.escena;
    this.#tronco.setFromProjectionMatrix(this.#m.multiplyMatrices(ojo.projectionMatrix, ojo.matrixWorldInverse));
    for (const [uno, c] of this.#deQuien) if (!marcha.includes(uno)) { this.#esconder(c); this.#libres.push(c); this.#deQuien.delete(uno); }
    for (const uno of marcha) {
      let c = this.#deQuien.get(uno);
      if (!c) {
        c = this.#libres.pop();
        if (!c) continue;
        this.#deQuien.set(uno, c);
        this.#vestir(c, uno.quien);
      }
      const { grupo } = c;
      grupo.position.set(uno.x, uno.y, uno.z);
      grupo.rotation.set(-uno.cuesta, uno.rumbo, -uno.inclinacion);
      const metros = uno.recorridos ?? 0;
      uno.recorridos = 0;
      c.mover(dt, { metros, cadencia: uno.cadencia, vatios: uno.vatios, dePie: uno.dePie, giro: uno.giro, volante: uno.giro / 21 });
      this.#bola.center.copy(grupo.position).y += 0.9;
      const d = ojo.position.distanceTo(grupo.position);
      const seVe = this.#tronco.intersectsSphere(this.#bola);
      grupo.visible = seVe;
      grupo.updateMatrixWorld(true);
      const [sombra] = c.sombras;
      sombra.visible = d < 60 && this.#tronco.intersectsSphere(this.#bola);
      const g = new T.Vector3(0, Math.cos(uno.cuesta), 0).add(new T.Vector3(-Math.sin(uno.rumbo) * Math.sin(uno.cuesta), 0, -Math.cos(uno.rumbo) * Math.sin(uno.cuesta))).normalize();
      c.llano.value.set(g.x, g.y, g.z, g.dot(grupo.position));
      c.pie.value = uno.y;
      const { partes } = c.quien;
      const cerca = d < (this.calidad === 'top' ? 24 : this.calidad === 'media' ? 9 : 0);
      partes.medio.visible = cerca;
      partes.lejos.visible = !cerca;
    }
  }
}
