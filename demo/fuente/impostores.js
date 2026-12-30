// Los impostores: cada clase de árbol se retrata desde ocho lados y, a lo lejos, se pone la foto en vez del árbol.
// Todas las fotos, y las chapas de los carteles, van en una sola hoja: así la tarjeta no cambia de papel para cada cosa.
import * as T from '../../js/terceros/three.module.min.js';
import { LETRA } from '../../js/dibujo/piezas.js';
import { CLASES, FICHAS } from './arboles.js';
import { Lote, Malla } from './mallas.js';

const VISTAS = 8;
const FILAS = 4; // una por clase, y la última para los carteles

/** Dónde cae en la hoja el punto (u, v) del cartel n. */
export const huecoDeCartel = (n, u, v) => [(n + 0.02 + u * 0.96) / 4, (3 + 0.04 + v * 0.6) / FILAS];

function chapas(nombres) {
  const lienzo = document.createElement('canvas');
  [lienzo.width, lienzo.height] = [2048, 256];
  const l = lienzo.getContext('2d');
  l.fillStyle = '#ffffff';
  l.fillRect(0, 0, 2048, 256);
  nombres.forEach((nombre, n) => {
    // El lienzo va de arriba abajo, y la hoja, de abajo arriba
    const [x, y, w, h] = [(n + 0.02) * 512, 256 * (1 - 0.64), 512 * 0.96, 256 * 0.6];
    l.strokeStyle = '#d3222a';
    l.lineWidth = 12;
    l.beginPath();
    l.roundRect(x + 11, y + 11, w - 22, h - 22, 20);
    l.stroke();
    l.fillStyle = '#15181d';
    l.font = `800 76px ${LETRA}`;
    l.textAlign = 'center';
    l.textBaseline = 'middle';
    l.fillText(nombre.toUpperCase(), x + w / 2, y + h / 2 + 4, w - 70);
  });
  const t = new T.CanvasTexture(lienzo);
  t.colorSpace = T.SRGBColorSpace;
  return t;
}

export class Impostores {
  constructor(materiales, arboleda, nombres) {
    this.arboleda = arboleda;
    this.papel = new T.WebGLRenderTarget(2048, 1024, { samples: 4, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, anisotropy: 4 });
    materiales.u.atlas.value = this.papel.texture;
    const fichas = [...CLASES.map((c, i) => new T.Vector4(...FICHAS[c], i)), new T.Vector4()];
    const plano = new Malla().tira([0, 1].map((y) => [-0.5, 0.5].map((x) => ({ p: [x, y, 0], uv: [0, 0], normal: [0, 1, 0] }))));
    const material = materiales.crear('IMPOSTOR', { alphaToCoverage: true, defines: { FUNDE: 1 }, side: T.DoubleSide, uniforms: { fichas: { value: fichas }, vistas: { value: VISTAS } } });
    // Esta forma no se encoge ni se mueve: el sombreador la quiere tal cual, de −0,5 a 0,5
    this.lote = new Lote(plano, material, arboleda.lista.cuantos);
    const g = this.lote.geometry;
    g.setAttribute('position', new T.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, -0.5, 1, 0, 0.5, 1, 0], 3));
    const deRetrato = (mas) => materiales.crear('SOLIDO', { side: T.DoubleSide, defines: { LOTE: 1, HOJA_HORNO: 1, ...mas } });
    this.retratos = { lisas: deRetrato({}), hojas: deRetrato({ HOJAS: 1 }) };
    this.chapas = new T.MeshBasicMaterial({ map: chapas(nombres), depthTest: false });
    // La hoja guarda la raíz de la mitad del color, para que en 8 bits no salgan escalones
    this.chapas.onBeforeCompile = (p) => { p.fragmentShader = p.fragmentShader.replace('#include <colorspace_fragment>', 'gl_FragColor.rgb = sqrt(gl_FragColor.rgb * 0.5);'); };
  }

  /** Hace las fotos. Hay que repetirlo si cambia la luz de las hojas. */
  retratar(pintor, frondosos) {
    const escena = new T.Scene();
    const camara = new T.OrthographicCamera();
    const { width: w, height: h } = this.papel;
    const color = pintor.getClearColor(new T.Color());
    const alfa = pintor.getClearAlpha();
    pintor.setClearColor('#000000', 0);
    this.papel.scissorTest = false;
    this.papel.viewport.set(0, 0, w, h);
    pintor.setRenderTarget(this.papel);
    pintor.clear();
    // three.js pasa la foto a su textura al acabar cada pintado: con recorte se van sumando
    this.papel.scissorTest = true;
    const uno = { a0: [0, 0, 0, 0], a1: [1, 1, 0, 0], a2: [208, 208, 208, 255] };
    CLASES.forEach((clase, fila) => {
      const { hojas, lisas } = this.arboleda.lotes[fila];
      const de = (frondosos ? hojas : lisas)[0];
      const copia = new T.Mesh(de.geometry.clone(), this.retratos[frondosos ? 'hojas' : 'lisas']);
      Object.assign(copia, { frustumCulled: false, matrixAutoUpdate: false });
      copia.matrix.copy(de.matrix);
      for (const a of ['a0', 'a1', 'a2']) copia.geometry.setAttribute(a, new T.InstancedBufferAttribute(a === 'a2' ? new Uint8Array(uno[a]) : new Float32Array(uno[a]), 4, a === 'a2'));
      copia.geometry.instanceCount = 1;
      escena.add(copia);
      const [ancho, alto, pie] = FICHAS[clase];
      Object.assign(camara, { left: -ancho / 2, right: ancho / 2, bottom: 0, top: alto, near: 1, far: 100 });
      camara.updateProjectionMatrix();
      for (let k = 0; k < VISTAS; k += 1) {
        const a = (k / VISTAS) * Math.PI * 2;
        camara.position.set(-Math.sin(a) * 50, pie, -Math.cos(a) * 50);
        camara.lookAt(0, pie, 0);
        camara.updateMatrixWorld();
        const caja = [(k * w) / VISTAS, (fila * h) / FILAS, w / VISTAS, h / FILAS];
        this.papel.viewport.set(...caja);
        this.papel.scissor.set(...caja);
        pintor.setRenderTarget(this.papel);
        pintor.render(escena, camara);
      }
      escena.clear();
      copia.geometry.dispose();
    });
    const hoja = new T.Mesh(new T.PlaneGeometry(2, 2), this.chapas);
    hoja.frustumCulled = false;
    escena.add(hoja);
    this.papel.viewport.set(0, (3 * h) / FILAS, w, h / FILAS);
    this.papel.scissor.set(0, (3 * h) / FILAS, w, h / FILAS);
    pintor.setRenderTarget(this.papel);
    pintor.render(escena, new T.OrthographicCamera(-1, 1, 1, -1, -1, 1));
    pintor.setRenderTarget(null);
    pintor.setClearColor(color, alfa);
  }
}
