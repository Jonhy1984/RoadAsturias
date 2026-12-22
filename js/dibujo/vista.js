// La ventana al velódromo: pinta la pista y al ciclista, lleva las cámaras y cuida de que vaya fluido.
import * as T from '../terceros/three.module.min.js';
import { crearVelodromo } from '../mundo/velodromo.js';
import { enMadera, junto, punto } from '../mundo/pista.js';
import { Ciclista } from './ciclista.js';
import { TINTA } from './piezas.js';

/** Por dónde se rueda, en metros desde la línea negra. */
const CARRIL = 0.42;
export const CAMARAS = ['detrás', 'de lado', 'de frente'];

// De más bonito a más ligero. Si el PC no llega, se baja un escalón, y no se vuelve a subir para que no baile.
// Excepción: si bajar del todo no ha servido de nada, el tope es la propia pantalla y se deja lo bonito.
const CALIDADES = [
  { nitidez: 1.5, sombra: true },
  { nitidez: 1, sombra: true },
  { nitidez: 1, sombra: false },
  { nitidez: 0.75, sombra: false },
  { nitidez: 0.5, sombra: false },
];
const FOTOGRAMA_LENTO = 1000 / 45;

/** Decide cuándo se pone de pie: al apretar de golpe, al ir atrancado y, de vez en cuando, para estirar. */
export class Levantarse {
  #media = null;
  #dePie = 0; // segundos que le quedan de pie
  #descanso = 45;

  mirar(dt, vatios, cadencia) {
    this.#media ??= vatios;
    this.#media += (vatios - this.#media) * (1 - Math.exp(-dt / 25));
    this.#dePie -= dt;
    this.#descanso -= dt;
    const pedalea = vatios > 40 && cadencia > 20;
    const aprieta = vatios > 180 && vatios > this.#media * 1.35;
    const atrancado = vatios > 180 && cadencia < 62;
    if (!pedalea) this.#dePie = 0;
    else if (aprieta || atrancado) this.#dePie = Math.max(this.#dePie, 4);
    else if (this.#descanso <= 0) this.#dePie = 12;
    if (this.#dePie > 0) this.#descanso = 150;
    return this.#dePie > 0;
  }
}

/** Lo que se refleja en el barniz del muñeco: un cielo claro, el suelo de madera y un foco. Se pinta una sola vez. */
function crearReflejos(pintor) {
  const sala = new T.Scene();
  const cielo = new T.SphereGeometry(10, 24, 16);
  const colores = [];
  const [arriba, abajo] = [new T.Color('#a9cfee'), new T.Color('#6b4a28')];
  const { position } = cielo.attributes;
  for (let i = 0; i < position.count; i++) colores.push(...abajo.clone().lerp(arriba, T.MathUtils.smoothstep(position.getY(i), -2, 2)));
  cielo.setAttribute('color', new T.Float32BufferAttribute(colores, 3));
  sala.add(new T.Mesh(cielo, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })));
  const foco = new T.Mesh(new T.SphereGeometry(1.6, 16, 12), new T.MeshBasicMaterial({ color: new T.Color(40, 37, 30) }));
  foco.position.set(-3, 7, 3.5);
  sala.add(foco);
  const taller = new T.PMREMGenerator(pintor);
  const { texture } = taller.fromScene(sala, 0.03);
  taller.dispose();
  return texture;
}

export class Vista {
  camara = 0;
  calidad = 0;
  imagenesPorSegundo = 0;
  #levantarse = new Levantarse();
  #ojo = new T.Vector3();
  #mira = new T.Vector3();
  #colocada = false;
  #tiempos = [];
  #primerTiempo = null; // lo que tardaba cada imagen antes de bajar la calidad
  #topeDePantalla = false;
  #inclinacion = 0;

  /**
   * @param modelo el ciclista, de cargarModelo()
   * @param avisar se llama con un texto cuando hay algo que apuntar en el informe
   */
  constructor(lienzo, modelo, avisar = () => {}) {
    this.avisar = avisar;
    this.pintor = new T.WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: 'high-performance' });
    this.pintor.shadowMap.enabled = true;
    this.pintor.shadowMap.type = T.PCFShadowMap;
    this.escena = new T.Scene();
    this.escena.background = new T.Color('#8fd8f5');
    this.escena.add(new T.HemisphereLight('#ffffff', '#c9d8c0', 1.7));
    this.sol = new T.DirectionalLight('#fff6e0', 2.1);
    this.sol.castShadow = true;
    this.sol.shadow.mapSize.set(1024, 1024);
    Object.assign(this.sol.shadow.camera, { left: -2.2, right: 2.2, top: 2.2, bottom: -2.2, near: 1, far: 20 });
    this.sol.shadow.bias = -0.0006;
    this.sol.shadow.normalBias = 0.008;
    this.velodromo = crearVelodromo();
    this.ciclista = new Ciclista(modelo);
    this.ciclista.barnizar(crearReflejos(this.pintor));
    this.ciclista.grupo.rotation.order = 'YXZ';
    this.ojo = new T.PerspectiveCamera(50, 1, 0.1, 900);
    // La sombra de los PC modestos: una mancha debajo de la bici
    this.mancha = new T.Mesh(
      new T.CircleGeometry(1, 24).rotateX(-Math.PI / 2).scale(0.26, 1, 0.92),
      new T.MeshBasicMaterial({ color: TINTA, transparent: true, opacity: 0.3, depthWrite: false }),
    );
    this.mancha.rotation.order = 'YXZ';
    this.escena.add(this.mancha, this.sol, this.sol.target, this.velodromo.grupo, this.ciclista.grupo);
    // Lo quieto no se recalcula en cada imagen
    this.velodromo.grupo.updateMatrixWorld(true);
    this.#ponerCalidad(0);
  }

  #ponerCalidad(n) {
    this.calidad = n;
    const { nitidez, sombra } = CALIDADES[n];
    this.pintor.setPixelRatio(Math.min(globalThis.devicePixelRatio || 1, nitidez));
    this.sol.castShadow = sombra;
    this.mancha.visible = !sombra;
    this.#tiempos = [];
  }

  medir(ancho, alto) {
    this.pintor.setSize(ancho, alto, false);
    this.ojo.aspect = ancho / alto;
    this.ojo.fov = this.ojo.aspect < 1 ? 66 : 48;
    // Los números van arriba: se baja el dibujo para que no tapen la cabeza
    this.ojo.setViewOffset(ancho, alto, 0, -alto * 0.02, ancho, alto);
  }

  cambiarCamara() {
    this.camara = (this.camara + 1) % CAMARAS.length;
    this.#colocada = false;
    return CAMARAS[this.camara];
  }

  /** @param datos {{ sitio, velocidad, vatios, cadencia, metros }} metros: los avanzados desde la última vez */
  mover(dt, { sitio, velocidad, vatios = 0, cadencia, metros }) {
    const p = punto(sitio);
    // Si no llega cadencia, se le pone una de paseo para que no ruede tieso
    const giros = cadencia ?? (vatios > 20 ? 85 : 0);
    const { grupo } = this.ciclista;
    grupo.position.set(...enMadera(sitio, CARRIL));
    // La inclinación que pide la curva a esa velocidad, sin despegarse mucho del peralte
    const justa = Math.atan((velocidad ** 2 * p.curvatura) / 9.81);
    const meta = Math.max(justa, p.peralte * 0.55 * Math.min(1, p.curvatura * 21));
    this.#inclinacion += (meta - this.#inclinacion) * Math.min(1, dt * 4);
    grupo.rotation.set(0, p.rumbo, -this.#inclinacion);

    this.mancha.position.copy(grupo.position).y += 0.03;
    this.mancha.rotation.set(0, p.rumbo, -p.peralte);

    this.ciclista.mover(dt, {
      metros, cadencia: giros, vatios, dePie: this.#levantarse.mirar(dt, vatios, giros), giro: Math.min(1, p.curvatura * 21),
    });
    this.velodromo.mover(dt, grupo.position, Math.min(1, vatios / 400));
    this.sol.position.set(grupo.position.x - 3, grupo.position.y + 9, grupo.position.z + 3.5);
    this.sol.target.position.copy(grupo.position);
    this.#colocarCamara(dt, sitio, p);
  }

  #colocarCamara(dt, sitio, p) {
    const c = this.ciclista.grupo.position;
    let ojo;
    let mira;
    if (this.camara === 0) {
      const [x, y, z] = enMadera(sitio - 5.2, CARRIL + 0.35);
      ojo = [x, y + 2.15, z];
      const [mx, my, mz] = enMadera(sitio + 3.2, CARRIL);
      mira = [mx, my + 0.75, mz];
    } else if (this.camara === 1) {
      ojo = junto(sitio + 0.9, -4.6, 1.15);
      mira = [c.x + Math.sin(p.rumbo) * 0.1, c.y + 0.85, c.z + Math.cos(p.rumbo) * 0.1];
    } else {
      const [x, y, z] = enMadera(sitio + 4.7, CARRIL - 0.6);
      ojo = [x, y + 1.35, z];
      mira = [c.x, c.y + 0.95, c.z];
    }
    // Solo se suaviza el mirar; si se suavizara la posición, a 50 por hora la cámara se quedaría atrás
    const cuanto = this.#colocada ? 1 - Math.exp(-dt * 14) : 1;
    this.#ojo.set(...ojo);
    if (!this.#colocada) this.#mira.set(...mira).sub(c);
    this.#mira.lerp(new T.Vector3(...mira).sub(c), cuanto);
    this.#colocada = true;
    this.ojo.position.copy(this.#ojo);
    this.ojo.up.set(0, 1, 0);
    this.ojo.lookAt(this.#mira.x + c.x, this.#mira.y + c.y, this.#mira.z + c.z);
    // La cámara se tumba un poco con la curva, lo justo para notarla
    if (this.camara === 0) this.ojo.rotateZ(this.#inclinacion * 0.22);
  }

  pintar() {
    this.pintor.render(this.escena, this.ojo);
  }

  /** Apunta lo que tarda cada imagen y, si va a tirones, baja un escalón de calidad. */
  vigilarFluidez(milisegundos) {
    if (milisegundos > 500) return; // la página estaba dormida, no cuenta
    this.#tiempos.push(milisegundos);
    if (this.#tiempos.length < 120) return;
    const orden = this.#tiempos.sort((a, b) => a - b);
    const tipico = orden[Math.floor(orden.length * 0.6)];
    this.imagenesPorSegundo = Math.round(1000 / tipico);
    this.#tiempos = [];
    if (tipico <= FOTOGRAMA_LENTO || this.#topeDePantalla) return;
    this.#primerTiempo ??= tipico;
    if (this.calidad < CALIDADES.length - 1) {
      this.#ponerCalidad(this.calidad + 1);
      this.avisar(`Velódromo: ${this.imagenesPorSegundo} imágenes por segundo, bajo la calidad al escalón ${this.calidad + 1} de ${CALIDADES.length}`);
    } else if (tipico > this.#primerTiempo * 0.92) {
      this.#topeDePantalla = true;
      this.#ponerCalidad(0);
      this.avisar(`Velódromo: ${this.imagenesPorSegundo} imágenes por segundo con cualquier calidad, vuelvo a la mejor`);
    }
  }

  get resumen() {
    const { width, height } = this.pintor.domElement;
    return `${this.imagenesPorSegundo || '?'} imágenes por segundo, calidad ${this.calidad + 1} de ${CALIDADES.length}, ${width}×${height}`;
  }

  get tarjeta() {
    const gl = this.pintor.getContext();
    const extra = gl.getExtension('WEBGL_debug_renderer_info');
    return gl.getParameter(extra ? extra.UNMASKED_RENDERER_WEBGL : gl.RENDERER);
  }
}
