// Montar formas y dejarlas pequeñas: cada una lleva sitio, normal con su hueco, color con su clase y, si hace falta, dibujo.
import * as T from '../../js/terceros/three.module.min.js';
import { TOPE } from './materiales.js';

export const LISO = 0, TRONCO = 1, HOJA = 2, PARED = 3, TEJA = 4, CRISTAL = 5, HOJA_EXTRA = 6, PIEDRA = 7, MADERA = 8, LADRILLO = 9, CHAPA = 10, ROTULO = 11, VIDRIERA = 12;

/** Lo que ocupan las formas, con y sin encoger. */
export const peso = { ahora: 0, sinEncoger: 0 };
/** Cuantización: si está puesta, las medidas van en 16 bits y los colores en 8. Se elige al cargar. */
export const encoger = { si: true };

const tono = new T.Color();

export class Malla {
  p = []; n = []; c = []; uv = []; i = [];
  get puntos() { return this.p.length / 3; }

  /** @param clase de qué es: LISO, TRONCO… hueco: lo tapado que está del cielo, de 0 a 1 */
  punto(p, n, color, clase = LISO, hueco = 1, uv = null) {
    this.p.push(p[0], p[1], p[2]);
    this.n.push(n[0], n[1], n[2], hueco);
    this.c.push(Math.sqrt(Math.min(1, color.r / TOPE)), Math.sqrt(Math.min(1, color.g / TOPE)), Math.sqrt(Math.min(1, color.b / TOPE)), (clase * 20) / 255);
    if (uv) this.uv.push(uv[0], uv[1]);
    return this.puntos - 1;
  }

  /** Mete una forma de three.js. color y hueco pueden ser funciones (x, y, z) de sus propias medidas. */
  meter(forma, color, matriz, clase = LISO, hueco = 1) {
    const g = forma.index ? forma : new T.BufferGeometry().copy(forma);
    const [{ position: q, normal: m }, desde] = [g.attributes, this.puntos];
    const [v, w, giro] = [new T.Vector3(), new T.Vector3(), matriz && new T.Matrix3().getNormalMatrix(matriz)];
    for (let k = 0; k < q.count; k += 1) {
      v.fromBufferAttribute(q, k);
      w.fromBufferAttribute(m, k);
      tono.set(typeof color === 'function' ? color(v.x, v.y, v.z) : color);
      const h = typeof hueco === 'function' ? hueco(v.x, v.y, v.z) : hueco;
      if (matriz) { v.applyMatrix4(matriz); w.applyMatrix3(giro).normalize(); }
      this.punto([v.x, v.y, v.z], [w.x, w.y, w.z], tono, clase, h);
    }
    if (g.index) for (const k of g.index.array) this.i.push(desde + k);
    else for (let k = 0; k < q.count; k += 1) this.i.push(desde + k);
    return this;
  }

  /** Tira de caras: por cada corte, unos cuantos puntos { p, color, clase, hueco, uv }. */
  tira(filas) {
    const ancho = filas[0].length;
    const desde = this.puntos;
    const [a, b, n] = [new T.Vector3(), new T.Vector3(), new T.Vector3()];
    const de = (f, k) => filas[Math.min(filas.length - 1, Math.max(0, f))][Math.min(ancho - 1, Math.max(0, k))].p;
    filas.forEach((fila, f) => fila.forEach(({ p, color, clase, hueco, uv, normal }, k) => {
      if (normal) n.set(...normal);
      else {
        a.set(...de(f, k + 1)).sub(b.set(...de(f, k - 1)));
        b.set(...de(f + 1, k)).sub(n.set(...de(f - 1, k)));
        n.crossVectors(a, b).normalize();
      }
      this.punto(p, [n.x, n.y, n.z], tono.set(color ?? '#ffffff'), clase, hueco, uv);
    }));
    for (let f = 0; f < filas.length - 1; f += 1) {
      for (let k = 0; k < ancho - 1; k += 1) { const q = desde + f * ancho + k; this.i.push(q, q + 1, q + ancho, q + 1, q + ancho + 1, q + ancho); }
    }
    return this;
  }

  /** La forma lista para la tarjeta y la matriz que la devuelve a su sitio y a su tamaño. */
  cerrar(geometria = new T.BufferGeometry()) {
    const n = this.puntos;
    const [min, max] = [[Infinity, Infinity, Infinity], [-Infinity, -Infinity, -Infinity]];
    for (let k = 0; k < this.p.length; k += 1) { min[k % 3] = Math.min(min[k % 3], this.p[k]); max[k % 3] = Math.max(max[k % 3], this.p[k]); }
    const matriz = new T.Matrix4();
    const poner = (nombre, datos, tam, normalizado) => geometria.setAttribute(nombre, new T.BufferAttribute(datos, tam, normalizado));
    if (encoger.si) {
      const [centro, medio] = [min.map((v, k) => (v + max[k]) / 2), min.map((v, k) => Math.max(0.001, (max[k] - v) / 2))];
      matriz.makeScale(...medio).setPosition(...centro);
      // De cuatro en cuatro: la tarjeta lee mejor los números alineados
      const corto = new Int16Array(n * 4);
      for (let k = 0; k < n; k += 1) for (let e = 0; e < 3; e += 1) corto[k * 4 + e] = Math.round(((this.p[k * 3 + e] - centro[e]) / medio[e]) * 32767);
      const datos = new T.InterleavedBuffer(corto, 4);
      geometria.setAttribute('position', new T.InterleavedBufferAttribute(datos, 3, 0, true));
      poner('nor', Int8Array.from(this.n, (v) => Math.round(Math.max(-1, Math.min(1, v)) * 127)), 4, true);
      poner('tinte', Uint8Array.from(this.c, (v) => Math.round(v * 255)), 4, true);
      peso.ahora += corto.byteLength;
    } else {
      poner('position', new Float32Array(this.p), 3);
      poner('nor', new Float32Array(this.n), 4);
      poner('tinte', new Float32Array(this.c), 4);
      peso.ahora += this.p.length * 4;
    }
    if (this.uv.length) poner('uv', new Float32Array(this.uv), 2);
    if (this.ejes) poner('eje', new Float32Array(this.ejes), 3);
    geometria.setIndex(new T.BufferAttribute(encoger.si && n < 65536 ? new Uint16Array(this.i) : new Uint32Array(this.i), 1));
    for (const nombre of ['nor', 'tinte', 'uv']) peso.ahora += geometria.attributes[nombre]?.array.byteLength ?? 0;
    peso.ahora += geometria.index.array.byteLength;
    peso.sinEncoger += (this.p.length + this.n.length + this.c.length + this.uv.length + this.i.length) * 4;
    const [a, b] = [new T.Vector3(...min), new T.Vector3(...max)];
    const caja = new T.Box3(a, b);
    // La esfera que mira three.js va en las medidas encogidas
    geometria.boundingSphere = caja.clone().applyMatrix4(matriz.clone().invert()).getBoundingSphere(new T.Sphere());
    return { geometria, matriz, caja };
  }

  /** Una pieza que no se mueve, ya puesta en su sitio. */
  pieza(material) {
    const { geometria, matriz, caja } = this.cerrar();
    const m = new T.Mesh(geometria, material);
    m.matrixAutoUpdate = false;
    m.matrix.copy(matriz);
    m.matrixWorld.copy(matriz);
    m.userData.caja = caja;
    return m;
  }
}

/** Muchas copias de la misma forma, dibujadas de una vez. El sitio para ellas se reserva entero al principio. */
export class Lote extends T.Mesh {
  cuantas = 0;
  isLote = true;

  constructor(malla, material, cabida) {
    const g = new T.InstancedBufferGeometry();
    const { matriz } = malla.cerrar(g);
    super(g, material);
    this.matrixAutoUpdate = false;
    this.matrix.copy(matriz);
    this.matrixWorld.copy(matriz);
    this.frustumCulled = false; // lo que no se ve ni se mete en la lista
    this.reservar(cabida);
  }

  reservar(cabida) {
    this.cabida = cabida;
    const nuevo = (n) => new T.InstancedBufferAttribute(new Float32Array(cabida * n), n).setUsage(T.DynamicDrawUsage);
    [this.a0, this.a1] = [nuevo(4), nuevo(4)];
    this.a2 = new T.InstancedBufferAttribute(new Uint8Array(cabida * 4), 4, true).setUsage(T.DynamicDrawUsage);
    for (const a of ['a0', 'a1', 'a2']) this.geometry.setAttribute(a, this[a]);
  }

  vaciar() { this.cuantas = 0; }

  /** Mete la copia k de unas listas { a0, a1, a2 }. franja: si está cambiando de detalle, en qué papel va. */
  meter({ a0, a1, a2 }, k, franja = 0) {
    if (this.cuantas >= this.cabida) return;
    const [d, s] = [this.cuantas * 4, k * 4];
    for (let e = 0; e < 4; e += 1) {
      this.a0.array[d + e] = a0[s + e];
      this.a1.array[d + e] = a1[s + e];
      this.a2.array[d + e] = a2[s + e];
    }
    this.a1.array[d + 3] = franja;
    this.cuantas += 1;
  }

  subir() {
    this.geometry.instanceCount = this.sueltas ? Math.min(1, this.cuantas) : this.cuantas;
    this.visible = this.cuantas > 0;
    if (!this.cuantas) return;
    for (const a of [this.a0, this.a1, this.a2]) {
      a.clearUpdateRanges();
      a.addUpdateRange(0, this.cuantas * 4);
      a.needsUpdate = true;
    }
  }

  /** Sin lotes: cada copia se pide a la tarjeta por separado. Va en onAfterRender, cuando ya se ha pintado la primera. */
  static unaAUna(pintor, _escena, _ojo, geometria) {
    const lote = this;
    const gl = pintor.getContext();
    const tipo = geometria.index.array instanceof Uint16Array ? gl.UNSIGNED_SHORT : gl.UNSIGNED_INT;
    const programa = gl.getParameter(gl.CURRENT_PROGRAM);
    const datos = ['a0', 'a1', 'a2'].map((n) => gl.getAttribLocation(programa, n)).map((donde, i) => ({ donde, corto: i === 2, bufer: donde < 0 ? null : gl.getVertexAttrib(donde, gl.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING) })).filter((d) => d.bufer);
    const mover = (k) => {
      for (const { donde, corto, bufer } of datos) {
        gl.bindBuffer(gl.ARRAY_BUFFER, bufer);
        gl.vertexAttribPointer(donde, 4, corto ? gl.UNSIGNED_BYTE : gl.FLOAT, corto, 0, k * (corto ? 4 : 16));
      }
    };
    for (let k = 1; k < lote.cuantas; k += 1) { mover(k); gl.drawElementsInstanced(gl.TRIANGLES, geometria.index.count, tipo, 0, 1); }
    mover(0);
  }

  /** @param si dibujar todas las copias de una vez */
  juntas(si) {
    this.sueltas = !si;
    this.onAfterRender = si ? () => {} : Lote.unaAUna;
  }
}
