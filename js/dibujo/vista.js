// La ventana al velódromo: pinta la pista y al ciclista, lleva las cámaras y cuida de que vaya fluido.
import * as T from '../terceros/three.module.min.js';
import { AMBIENTES, crearReflejos, iluminar, pintarCielo } from '../mundo/ambiente.js';
import { crearAroRueda } from '../mundo/neon.js';
import { crearVelodromo } from '../mundo/velodromo.js';
import { apoyada, enMadera, junto, punto } from '../mundo/pista.js';
import { Levantarse } from '../fisica/levantarse.js';
import { crearCasco } from './ciclista.js';
import { crearMuneco } from './munecos.js';
import { TINTA } from './piezas.js';
import { Revelado } from './revelado.js';

/** Por dónde se rueda, en metros desde la línea negra. */
const CARRIL = 0.42;
export const CAMARAS = ['detrás', 'de lado', 'de frente', 'en tus ojos'];
const PRIMERA_PERSONA = 3;

// De más bonito a más ligero. Si el PC no llega, se baja un escalón, y no se vuelve a subir para que no baile.
// Excepción: si bajar del todo no ha servido de nada, el tope es la propia pantalla y se deja lo bonito.
const CALIDADES = [
  { nitidez: 1.5, sombra: true, resplandor: true, hierba: true, muestras: 4 },
  { nitidez: 1, sombra: true, resplandor: true, hierba: true, muestras: 4 },
  { nitidez: 1, sombra: true, resplandor: true, hierba: false, muestras: 2 },
  { nitidez: 0.8, sombra: false, resplandor: false, hierba: false, muestras: 2 },
  { nitidez: 0.5, sombra: false, resplandor: false, hierba: false, muestras: 0 },
];
const FOTOGRAMA_LENTO = 1000 / 45;

/** Suelta el ordenador un momento, para que los datos sigan entrando mientras se monta la pista. */
const respiro = () => new Promise((sigue) => { setTimeout(sigue); });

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
  #altoOjos = 0;
  #munecos = new Map();

  /**
   * Monta la pista por partes, sin congelar la página.
   * @param modelo el ciclista, de cargarModelo()
   * @param ambiente 'dia' o 'noche'
   * @param avisar se llama con un texto cuando hay algo que apuntar en el informe
   * @param muneco 1 o 2
   */
  static async crear(lienzo, modelo, ambiente = 'dia', avisar = () => {}, muneco = 1) {
    const vista = new Vista(lienzo, avisar);
    await vista.#montar(modelo, ambiente, muneco);
    return vista;
  }

  constructor(lienzo, avisar) {
    this.avisar = avisar;
    // Los dientes de sierra se quitan en el revelado, no aquí
    this.pintor = new T.WebGLRenderer({ canvas: lienzo, antialias: false, powerPreference: 'high-performance' });
    this.pintor.shadowMap.enabled = true;
    this.pintor.shadowMap.type = T.PCFShadowMap;
    this.revelado = new Revelado(this.pintor);
    this.escena = new T.Scene();
    this.escena.fog = new T.FogExp2('#ffffff', 0.001);
    // De día y de noche hay las mismas luces, con otro color: si cambiara el número, habría que rehacer todos los materiales
    this.boveda = new T.HemisphereLight();
    this.contraluces = [new T.DirectionalLight(), new T.DirectionalLight()];
    this.sol = new T.DirectionalLight();
    this.sol.castShadow = true;
    this.sol.shadow.mapSize.set(2048, 2048);
    Object.assign(this.sol.shadow.camera, { left: -3.2, right: 3.2, top: 3.2, bottom: -3.2, near: 1, far: 26 });
    this.sol.shadow.bias = -0.0006;
    this.sol.shadow.normalBias = 0.008;
    this.escena.add(this.boveda, ...this.contraluces, this.sol, this.sol.target);
    this.ojo = new T.PerspectiveCamera(50, 1, 0.1, 900);
  }

  /**
   * Prepara a los rivales. Tarda un poco, así que se hace antes de rodar con ellos.
   * @param mallas lo que devuelve cargarRivales(), de peloton.js
   */
  async ponerRivales(modelo, mallas) {
    const { Peloton } = await import('./peloton.js');
    this.peloton = new Peloton(modelo, mallas, this.velodromo.luz);
    this.escena.add(this.peloton.grupo);
    this.ponerAmbiente(this.ambiente);
    this.pintor.setRenderTarget(this.revelado.papel);
    await this.pintor.compileAsync(this.escena, this.ojo);
    this.pintor.setRenderTarget(null);
    await this.#esperarTarjeta();
  }

  /** Cambia quién va en la bici, con la postura que llevara. Hace falta antes de enseñar la pista. */
  async ponerMuneco(cual) {
    if (cual === this.muneco) return;
    if (!this.#munecos.has(cual)) this.#munecos.set(cual, await this.#prepararMuneco(cual));
    const nuevo = this.#munecos.get(cual);
    if (this.ciclista) {
      nuevo.estado = this.ciclista.estado;
      this.escena.remove(this.ciclista.grupo);
    }
    Object.assign(this, { ciclista: nuevo, muneco: cual });
    this.pintor.domElement.dataset.muneco = cual;
    this.escena.add(nuevo.grupo);
    if (!this.ambiente) return; // todavía se está montando la pista
    this.#ambientarMuneco();
    nuevo.verDesdeDentro(this.camara === PRIMERA_PERSONA);
    this.pintor.setRenderTarget(this.revelado.papel);
    await this.pintor.compileAsync(this.escena, this.ojo);
    this.pintor.setRenderTarget(null);
    await this.#esperarTarjeta();
  }

  async #prepararMuneco(cual) {
    const muneco = crearMuneco(this.modelo, cual);
    muneco.grupo.rotation.order = 'YXZ';
    muneco.grupo.traverse(({ material }) => { if (material) iluminar(material, this.velodromo.luz, true); });
    muneco.aros = [muneco.trasera, muneco.delantera].map((rueda) => {
      const aro = crearAroRueda(0.306);
      rueda.add(aro);
      return aro;
    });
    return muneco;
  }

  #ambientarMuneco() {
    this.ciclista.barnizar(this.cielos[this.ambiente].reflejos, AMBIENTES[this.ambiente].brillo);
    for (const aro of this.ciclista.aros) aro.visible = this.ambiente === 'noche';
  }

  async #montar(modelo, ambiente, muneco) {
    const { pintor } = this;
    this.modelo = modelo;
    this.velodromo = await crearVelodromo(() => crearCasco(modelo), respiro);
    await respiro();
    await this.ponerMuneco(muneco);
    await respiro();
    // La sombra de los PC modestos: una mancha debajo de la bici
    this.mancha = new T.Mesh(
      new T.CircleGeometry(1, 24).rotateX(-Math.PI / 2).scale(0.26, 1, 0.92),
      new T.MeshBasicMaterial({ color: TINTA, transparent: true, opacity: 0.3, depthWrite: false }),
    );
    this.mancha.rotation.order = 'YXZ';
    this.escena.add(this.mancha, this.velodromo.grupo);
    // Lo quieto no se recalcula en cada imagen
    this.velodromo.grupo.updateMatrixWorld(true);
    this.velodromo.preparar(pintor);
    await this.#esperarTarjeta();
    this.cielos = {};
    for (const nombre of Object.keys(AMBIENTES)) {
      const cielo = pintarCielo(pintor, nombre);
      await this.#esperarTarjeta();
      this.cielos[nombre] = { cielo, reflejos: crearReflejos(pintor, nombre, cielo) };
      await this.#esperarTarjeta();
    }
    this.ponerAmbiente(ambiente);
    this.#ponerCalidad(0);
    // Los materiales se preparan ahora, los del día y los de la noche, para que luego no haya tirones
    pintor.setRenderTarget(this.revelado.papel);
    await pintor.compileAsync(this.escena, this.ojo);
    pintor.setRenderTarget(null);
    await this.#esperarTarjeta();
    // Una imagen de prueba, que es la que sube las piezas a la tarjeta
    this.revelado.pintar(this.escena, this.ojo);
    await this.#esperarTarjeta();
  }

  /** Espera a que la tarjeta gráfica acabe lo pedido, pero sin parar la página: si no, los datos no entran y parece un corte. */
  async #esperarTarjeta() {
    const gl = this.pintor.getContext();
    const testigo = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    if (!testigo) return;
    const tope = performance.now() + 20000;
    do await new Promise((sigue) => { setTimeout(sigue, 15); });
    while (gl.clientWaitSync(testigo, 0, 0) === gl.TIMEOUT_EXPIRED && performance.now() < tope);
    gl.deleteSync(testigo);
  }

  /** @param nombre 'dia' o 'noche' */
  ponerAmbiente(nombre) {
    const { sol, cielo, contraluces, niebla, brillo, revelado } = AMBIENTES[nombre];
    this.ambiente = nombre;
    this.sol.color.set(sol.color);
    this.sol.intensity = sol.fuerza;
    this.boveda.color.set(cielo.arriba);
    this.boveda.groundColor.set(cielo.abajo);
    this.boveda.intensity = cielo.fuerza;
    contraluces.forEach(([tono, fuerza, desde], i) => {
      this.contraluces[i].position.set(...desde);
      this.contraluces[i].color.set(tono);
      this.contraluces[i].intensity = fuerza;
    });
    this.escena.fog.color.set(niebla[0]);
    [, this.escena.fog.density] = niebla;
    this.escena.background = this.cielos[nombre].cielo;
    this.revelado.poner(revelado);
    this.velodromo.ponerAmbiente(nombre, this.cielos[nombre].reflejos);
    this.#ambientarMuneco();
    this.peloton?.ponerAmbiente(nombre, this.cielos[nombre].reflejos, brillo);
  }

  #ponerCalidad(n) {
    this.calidad = n;
    const { nitidez, sombra, resplandor, hierba, muestras } = CALIDADES[n];
    this.pintor.setPixelRatio(Math.min(globalThis.devicePixelRatio || 1, nitidez));
    this.sol.castShadow = sombra;
    this.mancha.visible = !sombra;
    this.revelado.resplandor = resplandor;
    this.revelado.muestras = muestras;
    this.revelado.medir();
    this.velodromo.hierba.visible = hierba;
    this.#tiempos = [];
  }

  medir(ancho, alto) {
    this.pintor.setSize(ancho, alto, false);
    this.revelado.medir();
    this.ojo.aspect = ancho / alto;
    this.#abrirOjo();
    // Los números van arriba: se baja el dibujo para que no tapen la cabeza
    this.ojo.setViewOffset(ancho, alto, 0, -alto * 0.02, ancho, alto);
  }

  /** Desde encima de la bici hace falta ver más ancho: la carretera delante y el manillar abajo. */
  #abrirOjo() {
    const vertical = this.ojo.aspect < 1;
    if (this.camara === PRIMERA_PERSONA) this.ojo.fov = vertical ? 82 : 74;
    else this.ojo.fov = vertical ? 66 : 48;
    this.ojo.updateProjectionMatrix();
  }

  cambiarCamara() {
    this.camara = (this.camara + 1) % CAMARAS.length;
    this.ciclista.verDesdeDentro(this.camara === PRIMERA_PERSONA);
    this.#abrirOjo();
    this.#colocada = false;
    return CAMARAS[this.camara];
  }

  /**
   * @param datos {{ sitio, velocidad, vatios, cadencia, metros, ftp }} metros: los avanzados desde la última vez
   * @param rivales uno por corredor, como los pide Peloton.mover()
   */
  mover(dt, { sitio, velocidad, vatios = 0, cadencia, metros, ftp, carril = CARRIL }, rivales = []) {
    const p = punto(sitio);
    // Si no llega cadencia, se le pone una de paseo para que no ruede tieso
    const giros = cadencia ?? (vatios > 20 ? 85 : 0);
    const { grupo } = this.ciclista;
    const { sitio: pisa, rumbo, cuesta } = apoyada(sitio, carril);
    grupo.position.set(...pisa);
    // La inclinación que pide la curva a esa velocidad, sin despegarse mucho del peralte
    const justa = Math.atan((velocidad ** 2 * p.curvatura) / 9.81);
    const meta = Math.max(justa, p.peralte * 0.55 * Math.min(1, p.curvatura * 21));
    this.#inclinacion += (meta - this.#inclinacion) * Math.min(1, dt * 4);
    grupo.rotation.set(-cuesta, rumbo, -this.#inclinacion);

    this.mancha.position.copy(grupo.position).y += 0.03;
    this.mancha.rotation.set(-cuesta, rumbo, -p.peralte);

    this.ciclista.mover(dt, {
      metros, cadencia: giros, vatios, dePie: this.#levantarse.mirar(dt, vatios, giros, ftp), giro: Math.min(1, p.curvatura * 21),
    });
    this.velodromo.mover(dt, grupo.position, Math.min(1, vatios / 400));
    this.sol.position.copy(grupo.position).addScaledVector(AMBIENTES[this.ambiente].sol.desde, 12);
    this.sol.target.position.copy(grupo.position);
    this.#colocarCamara(dt, sitio, p, carril, cuesta);
    this.peloton?.mover(dt, rivales, this.ojo, this.camara === PRIMERA_PERSONA);
  }

  #colocarCamara(dt, sitio, p, carril, cuesta) {
    const c = this.ciclista.grupo.position;
    let ojo;
    let mira;
    if (this.camara === 0) {
      // En línea recta detrás de la bici, no siguiendo la pista: si no, en las curvas se le ve de lado
      const [dx, dz] = [Math.sin(p.rumbo), Math.cos(p.rumbo)];
      ojo = [c.x - dx * 5.2, c.y + 2.15, c.z - dz * 5.2];
      mira = [c.x + dx * 3.2, c.y + 0.75, c.z + dz * 3.2];
    } else if (this.camara === PRIMERA_PERSONA) {
      // A la altura de los ojos, pero sin los meneos de la cabeza: el cabeceo del pedaleo, visto desde dentro, marea.
      // Y sin adelantarse al ponerse de pie, que dejaría el manillar fuera de la vista
      const { grupo, cabeza } = this.ciclista;
      const alto = T.MathUtils.lerp(1.53, cabeza.position.y + 0.05, 0.5);
      this.#altoOjos = this.#colocada ? T.MathUtils.lerp(this.#altoOjos, alto, 1 - Math.exp(-dt * 3)) : alto;
      grupo.updateMatrix();
      ojo = new T.Vector3(0, this.#altoOjos, 0.03).applyMatrix4(grupo.matrix).toArray();
      // Mira al frente y un poco hacia donde va la curva
      const lejos = enMadera(sitio + 9, carril);
      const frente = [c.x + Math.sin(p.rumbo) * 9, c.y, c.z + Math.cos(p.rumbo) * 9];
      mira = frente.map((v, i) => T.MathUtils.lerp(v, lejos[i], 0.45));
      mira[1] = ojo[1] - 2.4 + Math.tan(cuesta) * 9;
    } else if (this.camara === 1) {
      ojo = junto(sitio + 0.9, -4.6, 1.15);
      mira = [c.x + Math.sin(p.rumbo) * 0.1, c.y + 0.85, c.z + Math.cos(p.rumbo) * 0.1];
    } else {
      const [x, y, z] = enMadera(sitio + 4.7, carril - 0.6);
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
    if (this.camara === PRIMERA_PERSONA) this.ojo.rotateZ(this.#inclinacion * 0.6);
  }

  pintar() {
    this.revelado.pintar(this.escena, this.ojo);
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
