// La ventana a la carretera: pinta el paisaje y al ciclista, y lleva las cámaras.
import * as T from '../terceros/three.module.min.js';
import { Motas, Velocidad } from './velocidad.js';
import { VECINOS } from '../bromas/frases.js';
import { Levantarse } from '../fisica/levantarse.js';
import { crearPaisaje } from '../mundo/paisaje.js';
import { Recorrido } from '../mundo/recorrido.js';
import { giroDelSalto, seSalta, vistoDesde } from '../mundo/salto.js';
import { entreImagenes } from '../mundo/turno.js';
import { Acompanantes, cargarAcompanantes } from './acompanantes.js';
import { ParadaDibujada } from './bromas/parada.js';
import { RodandoDibujado } from './bromas/rodando.js';
import { crearCasco } from './ciclista.js';
import { FantasmaDibujado } from './fantasma.js';
import { Fluidez } from './fluidez.js';
import { crearMuneco } from './munecos.js';

export const CAMARAS = ['detrás', 'de lado', 'de frente', 'en tus ojos', 'dron'];
const OJOS = 3;
const BORDE = 54; // píxeles del borde al pico de su viñeta
const DETRAS = { lejos: 4.2, alto: 2.5, mira: 0.87 }; // metros de la cámara de detrás, estando parado, y la altura a la que mira: si se sube, que mire más abajo, o la franja del perfil tapa la rueda
const SE_VUELVE = { tope: 0.6, borde: 0.2, tarda: 0.7 }; // radianes que gira la vista hacia quien habla, lo que lo mete del borde, y segundos
const AL_LADO = 14; // metros hasta los que se oye a quien no cabe en la pantalla
// De más bonito a más ligero. Se busca el mejor que aguante el PC y ahí se queda: ver fluidez.js
const CALIDADES = [
  { nombre: 'máximo', nitidez: 1.5, sombra: true, alcance: 1 },
  { nombre: 'muy bueno', nitidez: 1, sombra: true, alcance: 0.8 },
  { nombre: 'bueno', nitidez: 1, sombra: true, alcance: 0.6 },
  { nombre: 'normal', nitidez: 1, sombra: false, alcance: 0.6 },
  { nombre: 'ligero', nitidez: 0.75, sombra: false, alcance: 0.45 },
  { nombre: 'mínimo', nitidez: 0.5, sombra: false, alcance: 0.35 },
];
const NIEBLA = '#cfe4ea';
const ARRIBA = new T.Vector3(0, 1, 0);
const APARTE = 1; // capa en la que se pinta lo que se está preparando, sin que se vea

/** Lo que se refleja en el barniz: cielo claro arriba y prau abajo. */
function crearReflejos(pintor) {
  const sala = new T.Scene();
  const bola = new T.SphereGeometry(10, 24, 16);
  const colores = [];
  const [arriba, abajo] = [new T.Color('#a9cfee'), new T.Color('#5d7a35')];
  const { position } = bola.attributes;
  for (let i = 0; i < position.count; i += 1) colores.push(...abajo.clone().lerp(arriba, T.MathUtils.smoothstep(position.getY(i), -2, 2)));
  bola.setAttribute('color', new T.Float32BufferAttribute(colores, 3));
  const foco = new T.Mesh(new T.SphereGeometry(1.6, 16, 12), new T.MeshBasicMaterial({ color: new T.Color(40, 37, 30) }));
  foco.position.set(5, 7, 4);
  sala.add(new T.Mesh(bola, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })), foco);
  const taller = new T.PMREMGenerator(pintor);
  const { texture } = taller.fromScene(sala, 0.03);
  taller.dispose();
  return texture;
}

/** Quita un paisaje de la escena y devuelve a la tarjeta gráfica todo lo que ocupaba. */
function tirar(grupo) {
  grupo.removeFromParent();
  grupo.traverse((o) => {
    if (o.isInstancedMesh) o.dispose();
    o.geometry?.dispose();
    for (const material of [o.material ?? []].flat()) {
      material.map?.dispose();
      material.dispose();
    }
  });
}

export class VistaCarretera {
  camara = 0;
  #levantarse = new Levantarse();
  #velocidad = new Velocidad();
  #motas = new Motas();
  #mira = new T.Vector3();
  #colocada = false;
  #antes = null; // { rodado, p }: por dónde iba en la imagen de antes
  #lado = -4.6;
  #inclinacion = 0;
  #atiende = null;
  #vuelta = 0; // radianes que lleva vuelta la vista, a la izquierda positivos
  #fluidez = new Fluidez(CALIDADES.length);
  alCambiarDibujo = null; // recibe una línea para el informe
  #encargo = null; // otra carretera que se está montando mientras se rueda: { via, turno, parte, paisaje }
  #asfaltadas = new WeakSet();

  #munecos = new Map();

  /**
   * @param inicio metros rodados en los que se empieza
   * @param muneco 1 o 2
   */
  static async crear(lienzo, via, modelo, avisar, { recorrido = new Recorrido(via), inicio = 0, muneco = 1 } = {}) {
    const vista = new VistaCarretera(lienzo, modelo);
    await vista.ponerMuneco(muneco);
    await vista.ponerCarretera(via, avisar, { recorrido, inicio });
    return vista;
  }

  /** Trae a los otros ciclistas y los deja listos en la tarjeta gráfica, para que no haya un tirón cuando salga el primero. */
  async traerCompania() {
    if (this.compania) return;
    // Los nombres de los maillots se pintan una sola vez: la letra tiene que estar ya
    const [mallas] = await Promise.all([cargarAcompanantes(), document.fonts.load('40px "Lilita One"')]);
    this.compania = new Acompanantes(this.modelo, mallas, this.reflejos);
    this.escena.add(this.compania.grupo);
    this.compania.estrenar(this.pintor, this.escena, this.ojo);
  }

  /** Monta los trastos y la gente de las bromas y los pinta una vez, por lo mismo. */
  async traerBromas() {
    if (this.rodando) return;
    await document.fonts.load('40px "Lilita One"');
    const [parada, rodando] = [new ParadaDibujada(VECINOS), new RodandoDibujado()];
    rodando.vestir(this.ciclista);
    this.ciclista.cabeza.add(parada.setas);
    this.escena.add(parada.grupo, rodando.grupo);
    const antes = [];
    this.ciclista.grupo.visible = true; // lo que lleva pegado también se estrena
    for (const raiz of [parada.grupo, rodando.grupo, ...rodando.puesto, parada.setas]) raiz.traverse((o) => { antes.push([o, o.visible, o.frustumCulled]); Object.assign(o, { visible: true, frustumCulled: false }); });
    this.pintor.render(this.escena, this.ojo);
    for (const [o, visible, frustumCulled] of antes) Object.assign(o, { visible, frustumCulled });
    Object.assign(this, { parada, rodando });
    this.#esconderse();
  }

  /** Dónde está en la pantalla la cabeza de quien habla en una broma, o null si no se le ve. */
  cabezaDe(quien) {
    const dentro = this.#desdeDentro;
    // Desde sus ojos no se ve a sí mismo: la viñeta sale abajo, en el medio
    if (quien === 'yo' && dentro) return { x: this.pintor.domElement.clientWidth / 2, y: this.pintor.domElement.clientHeight * 0.62 };
    const sitio = quien === 'yo' ? this.ciclista.cabeza.localToWorld(new T.Vector3(0, 0.24, 0)) : quien === 'vecino' ? this.parada.cabezaDelVecino : ['el', 'ella'].includes(quien) ? this.paisaje.familia?.cabezaDe(quien) : quien === 'andarin' ? this.andarin?.cabeza : this.rodando.cabezaDe(quien);
    return sitio && this.enPantalla(sitio, 0);
  }

  /** La casa de la familia, si pasa por delante. */
  get familia() { return this.paisaje?.familia; }
  /** Quien pasea por La Madera, si se pasa por ella. */
  get andarin() { return this.paisaje?.andarin; }
  /** Metros hasta los altavoces del Facherito. */
  get hastaLaMarcha() { return this.paisaje?.marcha?.distancia ?? Infinity; }

  /** Coloca a los otros ciclistas. Va después de mover(), que es quien coloca la cámara. */
  moverCompania(dt, marcha) { this.compania?.mover(dt, marcha, this.ojo); }

  /** Dónde cae en la pantalla lo que está a «alto» metros sobre ese punto, en píxeles. Si no se ve, null. */
  enPantalla({ x, y, z }, alto) {
    const p = new T.Vector3(x, y + alto, z).project(this.ojo);
    if (p.z > 1 || Math.abs(p.x) > 1.02 || Math.abs(p.y) > 1.02) return null;
    return { x: ((p.x + 1) / 2) * this.pintor.domElement.clientWidth, y: ((1 - p.y) / 2) * this.pintor.domElement.clientHeight };
  }

  /**
   * Desde sus ojos no se ve a quien va justo al lado: el borde de la pantalla por el que queda, para que se lea lo que dice.
   * Null si se mira desde otra cámara o si ya se ha ido lejos.
   */
  porDondeQueda({ x, y, z }) {
    if (!this.#desdeDentro) return null;
    const p = new T.Vector3(x, y, z).applyMatrix4(this.ojo.matrixWorldInverse);
    if (p.length() > AL_LADO) return null;
    const { clientWidth, clientHeight } = this.pintor.domElement;
    return { x: p.x < 0 ? BORDE : clientWidth - BORDE, y: clientHeight * 0.55 };
  }

  /** Cambia quién va en la bici, con la postura que llevara. */
  async ponerMuneco(cual) {
    if (cual === this.muneco) return;
    if (!this.#munecos.has(cual)) {
      const muneco = crearMuneco(this.modelo, cual);
      muneco.barnizar(this.reflejos);
      muneco.grupo.rotation.order = 'YXZ';
      this.#munecos.set(cual, muneco);
    }
    const nuevo = this.#munecos.get(cual);
    if (this.ciclista) {
      nuevo.estado = this.ciclista.estado;
      this.escena.remove(this.ciclista.grupo);
    }
    nuevo.grupo.visible = this.camara !== OJOS;
    Object.assign(this, { ciclista: nuevo, muneco: cual });
    this.pintor.domElement.dataset.muneco = cual;
    this.escena.add(nuevo.grupo);
    if (this.fantasma) this.escena.remove(this.fantasma.grupo);
    this.fantasma = new FantasmaDibujado(nuevo);
    this.escena.add(this.fantasma.grupo);
  }

  /** Pone al fantasma en ese metro o, con null, lo quita. Va antes de mover(), que coloca otra vez al ciclista. */
  moverFantasma(dt, sitio, datos) {
    if (sitio === null || sitio < 0 || sitio > this.recorrido.largo) this.fantasma.grupo.visible = false;
    else this.fantasma.mover(dt, this.recorrido, sitio, datos, this.ojo.position);
  }

  /** Deja al fantasma listo en la tarjeta gráfica, para que no dé un tirón la primera vez que salga. */
  prepararFantasma() { this.pintor.compile(this.fantasma.grupo, this.ojo, this.escena); }

  /** Cambia de carretera: monta la nueva y tira la que hubiera. */
  async ponerCarretera(via, avisar, { recorrido = new Recorrido(via), inicio = 0 } = {}) {
    // Primero fuera la vieja: las dos a la vez pueden no caber en la tarjeta
    this.soltarEncargo();
    if (this.paisaje) tirar(this.paisaje.grupo);
    this.paisaje = null;
    const paisaje = await crearPaisaje(via, { casco: () => crearCasco(this.modelo), salida: recorrido.punto(inicio), avisar });
    paisaje.barnizar(this.reflejos);
    this.escena.add(paisaje.grupo);
    Object.assign(this, { via, recorrido, paisaje });
    this.saltar();
  }

  // ---------- Pasar de una carretera a otra sin parar ----------

  /** Va montando otra carretera entre imagen e imagen, para tenerla lista al llegar a la rotonda. Repetirlo no cuesta nada. */
  encargar(via, sitio) {
    if (via === this.#encargo?.via) return;
    this.soltarEncargo();
    if (via === this.via) return;
    const encargo = { via, turno: entreImagenes(4), parte: 0, paisaje: null, error: null };
    this.#encargo = encargo;
    encargo.hecho = this.#montarAparte(encargo, sitio).catch((error) => { if (!encargo.turno.dejado) encargo.error = error; });
  }

  async #montarAparte(encargo, salida) {
    const { via, turno } = encargo;
    const paisaje = await crearPaisaje(via, { casco: () => crearCasco(this.modelo), salida, turno, avisar: (parte) => { encargo.parte = parte * 0.9; } });
    paisaje.barnizar(this.reflejos);
    paisaje.grupo.visible = false;
    this.escena.add(paisaje.grupo);
    try {
      await turno.hacer(this.#llevarALaTarjeta(paisaje.grupo));
    } catch (error) {
      tirar(paisaje.grupo);
      throw error;
    }
    encargo.paisaje = paisaje;
    encargo.parte = 1;
  }

  /** Pinta cada pieza en un solo punto de la esquina, para que la tarjeta gráfica la tenga ya cargada cuando haga falta. */
  * #llevarALaTarjeta(grupo, { tanda: cuantas = 4, queda = false } = {}) {
    const { pintor, escena } = this;
    const piezas = [];
    grupo.traverse((o) => { if (o.geometry) piezas.push(o); });
    const ojo = this.ojo.clone();
    ojo.layers.set(APARTE);
    const tamano = pintor.getSize(new T.Vector2());
    while (piezas.length) {
      const tanda = piezas.splice(-cuantas).map((o) => [o, o.frustumCulled]);
      for (const [o] of tanda) { o.layers.enable(APARTE); o.frustumCulled = false; }
      grupo.visible = true;
      pintor.shadowMap.autoUpdate = false;
      pintor.setScissorTest(true);
      pintor.setScissor(0, 0, 1, 1);
      pintor.setViewport(0, 0, 1, 1);
      pintor.render(escena, ojo);
      pintor.setScissorTest(false);
      pintor.getSize(tamano);
      pintor.setViewport(0, 0, tamano.x, tamano.y);
      pintor.shadowMap.autoUpdate = true;
      grupo.visible = queda;
      for (const [o, antes] of tanda) { o.layers.disable(APARTE); o.frustumCulled = antes; }
      yield;
    }
  }

  /** Lo mismo con lo que ya está montado, para volver a esta ventana tras un rato sin pintarla. De poco en poco. */
  calentar() { return this.#llevarALaTarjeta(this.paisaje.grupo, { tanda: 10, queda: true }); }

  /** Deja de montar la encargada, o la tira si ya estaba. */
  soltarEncargo() {
    const encargo = this.#encargo;
    if (!encargo) return;
    this.#encargo = null;
    encargo.turno.dejar();
    if (encargo.paisaje) tirar(encargo.paisaje.grupo);
  }

  /** Cuánto lleva montado de esa carretera, de 0 a 1. */
  montada(via) { return via === this.via ? 1 : via === this.#encargo?.via ? this.#encargo.parte : 0; }

  /** El fallo que haya impedido montar la encargada. */
  get pegaDelEncargo() { return this.#encargo?.error ?? null; }

  /** Cuánto se trabaja en la encargada en cada imagen, en milisegundos. */
  dedicar(ms) { if (this.#encargo) this.#encargo.turno.ms = ms; }

  /** Sigue por la encargada, que tiene que estar montada, y tira la de antes. */
  pasar(recorrido) {
    const { via, paisaje } = this.#encargo;
    this.#encargo = null;
    const vieja = this.paisaje.grupo;
    paisaje.grupo.visible = true;
    Object.assign(this, { via, recorrido, paisaje });
    tirar(vieja);
  }

  /** Asfalta una manera de pasar por una rotonda de esta carretera, si no estaba. */
  abrirPaso(giro) {
    if (this.#asfaltadas.has(giro)) return;
    this.#asfaltadas.add(giro);
    this.paisaje.abrirPaso(giro.puntos);
  }

  constructor(lienzo, modelo) {
    this.modelo = modelo;
    this.pintor = new T.WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: 'high-performance' });
    this.pintor.shadowMap.enabled = true;
    this.pintor.shadowMap.type = T.PCFShadowMap;
    this.escena = new T.Scene();
    this.escena.fog = new T.FogExp2(NIEBLA, 0.000075);
    const cielo = new T.HemisphereLight('#eaf6ff', '#a9bd7c', 1.75);
    this.escena.add(cielo);
    this.sol = new T.DirectionalLight('#ffeccb', 2.5);
    this.sol.castShadow = true;
    for (const luz of [cielo, this.sol]) luz.layers.enable(APARTE);
    this.sol.shadow.mapSize.set(2048, 2048);
    Object.assign(this.sol.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 160 });
    this.sol.shadow.bias = -0.0008;
    this.sol.shadow.normalBias = 0.03;
    this.reflejos = crearReflejos(this.pintor);
    this.ojo = new T.PerspectiveCamera(50, 1, 0.25, 65000);
    this.escena.add(this.sol, this.sol.target, this.#motas.malla);
    this.#ponerCalidad();
  }

  /** El escalón de CALIDADES que se está usando. */
  get calidad() { return this.#fluidez.escalon; }
  get imagenesPorSegundo() { return this.#fluidez.imagenesPorSegundo; }

  #ponerCalidad() {
    const { nitidez, sombra } = CALIDADES[this.calidad];
    this.pintor.setPixelRatio(Math.min(globalThis.devicePixelRatio || 1, nitidez));
    this.sol.castShadow = sombra;
  }

  /** Para el informe. */
  get resumen() { return `${this.imagenesPorSegundo || '¿?'} imágenes por segundo, dibujo ${this.dibujo}`; }

  get dibujo() { return CALIDADES[this.calidad].nombre; }

  /** Mira lo que tarda cada imagen y pone el dibujo más ligero o más bonito, según vaya. */
  vigilarFluidez(ms) {
    const antes = this.calidad;
    if (!this.#fluidez.imagen(ms)) return;
    this.#ponerCalidad();
    this.alCambiarDibujo?.(`Dibujo: ${this.imagenesPorSegundo} imágenes por segundo, ${this.calidad > antes ? 'baja' : 'sube'} a ${this.dibujo}`);
  }

  medir(ancho, alto) {
    this.pintor.setSize(ancho, alto, false);
    this.ojo.aspect = ancho / alto;
    this.#abrirOjo();
  }

  /** El campo de visión parado, en grados. */
  get #campo() {
    const vertical = this.ojo.aspect < 1;
    if (this.#desdeDentro) return vertical ? 86 : 80;
    return this.camara === 0 ? (vertical ? 70 : 60) : vertical ? 66 : 52;
  }

  #abrirOjo() {
    // De lado, de frente y desde el dron no se abre: ahí lo que se mira es a él
    const abre = this.#desdeDentro || (this.camara === 0 && !this.parada?.cuanto);
    this.ojo.fov = abre ? this.#velocidad.campo(this.#campo, this.#desdeDentro) : this.#campo;
    this.ojo.updateProjectionMatrix();
  }

  cambiarCamara(cual = (this.camara + 1) % CAMARAS.length) {
    this.camara = cual;
    this.#esconderse();
    this.#colocada = false;
    this.#abrirOjo();
    return CAMARAS[cual];
  }

  /** Desde sus ojos no se ve nada suyo: ni manos, ni manillar, ni sombra. Solo la carretera. */
  #esconderse() { this.ciclista.grupo.visible = !this.#desdeDentro; }

  get #desdeDentro() { return this.camara === OJOS && !this.parada?.cuanto; }

  saltar() {
    this.#colocada = false;
    if (!this.parada?.cuanto) return;
    this.parada.recoger();
    this.#esconderse();
    this.#abrirOjo();
  }

  /**
   * @param rodado metros desde la salida, contando la vuelta
   * @param bromas las cuentas de las bromas, ya al día
   */
  mover(dt, { rodado, velocidad, vatios, cadencia, metros, ftp, bromas = null }) {
    const p = this.recorrido.punto(rodado);
    const { grupo } = this.ciclista;
    // Con la pájara se va de lado, y la cámara no: que no maree a quien pedalea
    const bandazo = bromas?.bandazo ?? 0;
    grupo.position.set(p.x - Math.cos(p.rumbo) * bandazo, p.y, p.z + Math.sin(p.rumbo) * bandazo);
    const meta = T.MathUtils.clamp(Math.atan((velocidad ** 2 * p.curvatura) / 9.81), -0.5, 0.5);
    this.#inclinacion += (meta - this.#inclinacion) * Math.min(1, dt * 4);
    grupo.rotation.set(-Math.atan(p.pendiente / 100), p.rumbo, -this.#inclinacion - bandazo * 0.12);
    this.ciclista.mover(dt, { metros, cadencia, vatios, mareo: bromas?.pajara.fuerza ?? 0, dePie: this.#levantarse.mirar(dt, vatios, cadencia, ftp), giro: T.MathUtils.clamp(p.curvatura * 21, -1, 1) });
    if (this.rodando && bromas) this.#moverBromas(dt, bromas, { rodado, velocidad, cuesta: Math.atan(p.pendiente / 100) });
    const c = new T.Vector3(p.x, p.y, p.z);
    this.sol.position.set(c.x + 34, c.y + 52, c.z + 26);
    this.sol.target.position.copy(c);
    if (this.#colocada) this.#velocidad.mover(dt, velocidad);
    else this.#velocidad.saltar(velocidad);
    this.#abrirOjo();
    this.#colocar(dt, rodado, p, c);
    this.paisaje.girarCarteles(this.recorrido, rodado);
    this.#motas.mover(dt, p, velocidad, this.#velocidad.cuanto, this.ojo.position);
    this.paisaje.mover(dt, c, this.ojo.position, CALIDADES[this.calidad].alcance);
  }

  #colocar(dt, rodado, p, c) {
    const { via } = this;
    const recorrido = vistoDesde(this.recorrido, rodado);
    const [dx, dz] = [Math.sin(p.rumbo), Math.cos(p.rumbo)];
    const cuesta = p.pendiente / 100;
    let ojo;
    let mira;
    if (this.camara === 0) {
      const [lejos, alto] = this.#velocidad.detras(DETRAS.lejos, DETRAS.alto, this.#campo);
      ojo = [c.x - dx * lejos, c.y + alto - cuesta * lejos, c.z - dz * lejos];
      mira = [c.x + dx * 4, c.y + DETRAS.mira + cuesta * 4, c.z + dz * 4];
    } else if (this.camara === 1) {
      // Con algo grande por la izquierda se mira desde la derecha
      const lado = this.rodando?.porLaIzquierda ? 4.6 : -4.6;
      if (lado !== this.#lado) this.#colocada = false;
      this.#lado = lado;
      ojo = recorrido.junto(rodado + 0.9, lado, 1.15);
      mira = [c.x, c.y + 0.85, c.z];
    } else if (this.camara === 2) {
      ojo = recorrido.junto(rodado + 5, -0.7, 1.4);
      mira = [c.x, c.y + 0.95, c.z];
    } else if (this.camara === OJOS) {
      ojo = [c.x + dx * 0.7, c.y + 1.6 + cuesta * 0.7, c.z + dz * 0.7];
      mira = recorrido.junto(rodado + 14, 0, 0.2);
    } else {
      ojo = [c.x - dx * 26, c.y + 17, c.z - dz * 26];
      mira = recorrido.junto(rodado + 26, -1.9);
    }
    this.ojo.position.set(...ojo);
    const suelo = via.suelo(ojo[0], ojo[2]) + 0.5;
    if (this.ojo.position.y < suelo) this.ojo.position.y = suelo;
    const meta = new T.Vector3(...mira).sub(c);
    if (!this.#colocada) this.#mira.copy(meta);
    // A mitad de un túnel atajo se pasa al otro, que mira hacia otro lado: se sigue mirando igual de recto
    else if (seSalta(this.#antes.p, p, rodado - this.#antes.rodado)) this.#mira.applyAxisAngle(ARRIBA, giroDelSalto(this.#antes.p, p));
    this.#antes = { rodado, p };
    this.#mira.lerp(meta, 1 - Math.exp(-dt * 12));
    this.#colocada = true;
    this.ojo.lookAt(this.#mira.x + c.x, this.#mira.y + c.y, this.#mira.z + c.z);
    if (this.camara === 0) this.ojo.rotateZ(this.#inclinacion * 0.2);
    this.#volverse(dt, p);
    this.#mirarParada(c);
  }

  /** Desde el manillar, a quién se mira cuando habla: { x, z }, o null. */
  atender(quien) { this.#atiende = quien; }

  /** Quien se pone al lado para hablar no cabe en la pantalla: se vuelve la cabeza hacia él lo justo para verlo, sin dejar de ver la carretera. */
  #volverse(dt, p) {
    let meta = 0;
    if (this.#desdeDentro && this.#atiende) {
      const [dx, dz] = [this.#atiende.x - this.ojo.position.x, this.#atiende.z - this.ojo.position.z];
      const angulo = Math.atan2(dx * Math.cos(p.rumbo) - dz * Math.sin(p.rumbo), dx * Math.sin(p.rumbo) + dz * Math.cos(p.rumbo));
      const cabe = Math.atan(Math.tan((this.ojo.fov * Math.PI) / 360) * this.ojo.aspect) - SE_VUELVE.borde;
      if (Math.hypot(dx, dz) < AL_LADO) meta = Math.sign(angulo) * T.MathUtils.clamp(Math.abs(angulo) - cabe, 0, SE_VUELVE.tope);
    }
    this.#vuelta += (meta - this.#vuelta) * (1 - Math.exp(-dt / SE_VUELVE.tarda));
    if (this.#desdeDentro) this.ojo.rotateOnWorldAxis(ARRIBA, this.#vuelta);
  }

  #moverBromas(dt, bromas, datos) {
    const { ciclista, parada, rodando } = this;
    const antes = parada.cuanto > 0;
    parada.mover(dt, bromas.parada, ciclista, datos.cuesta);
    rodando.mover(dt, ciclista, { ...datos, bromas, recorrido: this.recorrido });
    // Fuera de la bici se le ve entero, aunque se fuera en sus ojos
    if (this.camara === OJOS && antes !== parada.cuanto > 0) {
      this.#esconderse();
      this.#abrirOjo();
      this.#colocada = false;
    }
    if (this.#desdeDentro) rodando.quitarDeLaCara();
  }

  /** Parado, la cámara se va con él a la orilla. */
  #mirarParada(c) {
    if (!this.parada?.cuanto) return;
    const k = this.camara === OJOS ? 1 : T.MathUtils.smoothstep(this.parada.cuanto, 0, 1);
    const { ojo, hacia } = this.parada.camara;
    this.ojo.position.lerp(ojo, k);
    this.ojo.position.y = Math.max(this.ojo.position.y, this.via.suelo(this.ojo.position.x, this.ojo.position.z) + 0.5);
    this.ojo.lookAt(this.#mira.clone().add(c).lerp(hacia, k));
  }

  /** Sigue montando el mundo unos milisegundos: lo de alrededor y lo que viene. */
  montar(rodado, ms) {
    const { recorrido } = this;
    this.paisaje.zonas.trabajar(ms, [recorrido.punto(rodado), recorrido.punto(Math.min(rodado + 700, recorrido.largo))]);
  }

  /** Si hay que esperar para poder rodar por ahí. */
  faltaMundo(rodado) { return this.paisaje.zonas.faltan(this.recorrido.punto(rodado)) > 0; }

  preparar(rodado, avisar) { return this.paisaje.zonas.preparar(this.recorrido.punto(rodado), avisar); }

  pintar() { this.pintor.render(this.escena, this.ojo); }

  /** Suelta la tarjeta gráfica entera. El lienzo ya no vale para nada más. */
  cerrar() {
    this.soltarEncargo();
    this.pintor.dispose();
    this.pintor.forceContextLoss();
  }
}
