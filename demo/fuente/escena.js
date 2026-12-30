// La escena de la demo: monta el mundo, hornea la luz, coloca al ciclista y la cámara y pinta con las mejoras que estén puestas.
import * as T from '../../js/terceros/three.module.min.js';
import { cargarModelo } from '../../js/dibujo/ciclista.js';
import { cargarCarretera } from '../../js/mundo/carretera.js';
import { Casas } from '../../js/mundo/casas.js';
import { enCarril } from '../../js/mundo/recorrido.js';
import { Arboleda, CLASES, formas, plantar } from './arboles.js';
import { Ciclistas } from './ciclista.js';
import { crearCielo, hornearCielo } from './cielo.js';
import { cunetasDeHoy, Hierba } from './hierba.js';
import { alPapel, deSombra, Horno, papelDeSombras } from './horno.js';
import { huecoDeCartel, Impostores } from './impostores.js';
import { Imagen, Pase } from './imagen.js';
import { hacerLaminas } from './laminas.js';
import { hacerRamas } from './ramas.js';
import { Lote } from './mallas.js';
import { Materiales } from './materiales.js';
import { enSombreadores } from './mejoras.js';
import { finca, levantarMundo, nombresDeCarteles, PRAOS } from './mundo.js';
import { Natural } from './natural.js';
import { Oclusion } from './oclusion.js';

/** Metros del tramo por los que se rueda. */
export const [SALIDA, LLEGADA] = [400, 2650];
export const CAMARAS = ['detrás', 'en tus ojos', 'mirando al río', 'dron'];
const ORDEN = { asfalto: 1, arcen: 1, suelo: 2, agua: 3, monte: 4 };
const [CERCA, LEJOS] = [2.6, 35]; // metros de sombra alrededor de la bici: solo la suya, o la de todo

/** Deja respirar a la página mientras se monta el mundo. */
async function aRatos(obra, avisar = () => {}, ms = 24) {
  for (;;) {
    const hasta = performance.now() + ms;
    let paso;
    do paso = obra.next(); while (!paso.done && performance.now() < hasta);
    if (paso.done) return paso.value;
    if (typeof paso.value === 'number') avisar(paso.value);
    await new Promise((listo) => { setTimeout(listo); });
  }
}

export class Escena {
  camara = 0;
  s = SALIDA;
  #tronco = new T.Frustum();
  #m = new T.Matrix4();
  #mira = new T.Vector3();
  #saltado = true;
  #inclina = 0;
  #sucio = true;
  #retrato = null;
  #turno = 0;

  constructor(lienzo) {
    const pintor = new T.WebGLRenderer({ canvas: lienzo, antialias: false, depth: false, stencil: false, alpha: false, powerPreference: 'high-performance' });
    pintor.info.autoReset = false;
    pintor.setPixelRatio(1);
    this.pintor = pintor;
    this.materiales = new Materiales();
    this.escena = new T.Scene();
    this.escena.matrixWorldAutoUpdate = false;
    this.ojo = new T.PerspectiveCamera(60, 1, 0.25, 65000);
    this.ojo.layers.enable(1);
    this.sombras = new T.Scene();
    this.sombras.matrixWorldAutoUpdate = false;
    this.camaraSol = new T.OrthographicCamera(-1, 1, 1, -1, 1, 160);
    this.papeles = [papelDeSombras(1024), papelDeSombras(2048)];
    this.piezas = [];
  }

  async montar(avisar) {
    const { pintor, materiales, escena, sombras } = this;
    const { u } = materiales;
    const tiempos = {};
    let antes = performance.now();
    const apuntar = (que) => { tiempos[que] = Math.round(performance.now() - antes); antes = performance.now(); };
    const [via, modelo] = await Promise.all([cargarCarretera('sella', ''), cargarModelo('../modelos/'), document.fonts.load('40px "Lilita One"')]);
    this.via = via;
    apuntar('descarga');
    const { laminas, manchas } = await aRatos(hacerLaminas());
    u.laminas.value = laminas;
    u.manchas.value = manchas;
    u.ramas.value = hacerRamas();
    apuntar('texturas');
    avisar(0.12, 'Pintando texturas');
    const casas = new Casas(via.datos.casas, via.ficha.porMetro);
    const [oscuro, oscuroLote, oscuroHojas] = [deSombra(false), deSombra(true), deSombra(true, u.ramas.value)];
    this.horno = new Horno(via, u, [SALIDA - 60, LLEGADA + 260]);
    const solido = materiales.crear('SOLIDO', { side: T.DoubleSide, defines: { LOTE: 1 } });
    const poner = (pieza, clase) => {
      pieza.userData.clase = clase;
      pieza.renderOrder = ORDEN[clase] ?? 0;
      escena.add(pieza);
      this.piezas.push(pieza);
      this.horno.apuntar(pieza, clase);
      if (!['suelo', 'monte', 'casa', 'hito'].includes(clase)) return;
      const s = new T.Mesh(pieza.geometry, oscuro);
      s.matrixAutoUpdate = false;
      s.matrixWorld = pieza.matrixWorld;
      Object.assign(s.userData, { caja: pieza.userData.caja, clase });
      sombras.add(s);
    };
    await aRatos(levantarMundo(via, casas, materiales, poner, huecoDeCartel));
    apuntar('mundo');
    avisar(0.3, 'Levantando el monte');
    this.arboleda = new Arboleda(plantar(via, casas, finca), materiales, escena);
    // Los árboles que dan sombra van en sus propios lotes: no tienen por qué ser los que se ven
    this.lotesDeSombra = CLASES.map((clase) => {
      const { hojas, lisas } = formas(clase);
      return [hojas[1], lisas[1]].map((m) => { const l = new Lote(m, m.ejes ? oscuroHojas : oscuroLote, 900); sombras.add(l); return l; });
    });
    this.impostores = new Impostores(materiales, this.arboleda, nombresDeCarteles(via));
    escena.add(this.impostores.lote);
    this.arboleda.ponerImpostores(this.impostores.lote);
    apuntar('arboles');
    this.hierba = new Hierba(materiales, via);
    escena.add(this.hierba.grupo);
    this.cunetas = await aRatos(cunetasDeHoy(via, casas, solido, PRAOS, [SALIDA - 96, LLEGADA + 200]));
    escena.add(this.cunetas);
    apuntar('hierba');
    avisar(0.4, 'Horneando la luz');
    this.pase = new Pase(pintor);
    this.imagen = new Imagen(pintor, this.pase, materiales);
    hornearCielo(pintor, this.pase, u);
    const elegir = (x0, x1, z0, z1) => this.#darSombra(true, (x, z) => x > x0 && x < x1 && z > z0 && z < z1);
    await aRatos(this.horno.cocer(pintor, { escena: sombras, elegir }), (parte) => avisar(0.4 + 0.5 * parte, 'Horneando la luz'), 40);
    apuntar('horno');
    this.cielo = crearCielo(materiales);
    escena.add(this.cielo);
    this.ciclista = new Ciclistas(modelo, pintor, materiales, sombras);
    escena.add(this.ciclista.grupo);
    const cielo = new T.HemisphereLight('#d3e8ff', new T.Color('#a4b676').multiplyScalar(1.5 / 1.75), 1.75);
    const sol = new T.DirectionalLight('#ffdfae', 4.3);
    sol.position.copy(u.solDir.value);
    escena.add(cielo, sol, sol.target);
    this.natural = new Natural(materiales, { cielo, sol });
    escena.updateMatrixWorld(true);
    const { celdas } = this.arboleda.lista;
    this.tapables = this.piezas.filter((p) => ['suelo', 'casa', 'agua', 'arcen', 'asfalto'].includes(p.userData.clase)).map((pieza) => ({ caja: pieza.userData.caja, pieza }));
    this.oclusion = new Oclusion(pintor, [...celdas, ...this.tapables], materiales);
    this.arboleda.oclusion = this.oclusion;
    escena.add(this.oclusion.malla);
    this.aguas = this.piezas.filter((p) => p.userData.clase === 'agua');
    apuntar('ciclista');
    this.tiempos = tiempos;
  }

  /** Enciende y apaga mejoras. @param pone { id: true o false } */
  poner(pone) {
    const antes = this.pone ?? {};
    this.pone = { ...pone };
    const { materiales, imagen, oclusion, arboleda, ojo } = this;
    const real = this.natural.puesto;
    materiales.poner({ ...enSombreadores(pone), ...(real && { REAL: 1 }) });
    imagen.poner(pone);
    for (const l of [...arboleda.todos, ...this.cunetas.children]) l.juntas(pone.lotes);
    for (const l of this.cunetas.children) l.subir();
    this.hierba.grupo.visible = pone.genera;
    this.cunetas.visible = !pone.genera;
    if (pone.oclusion) ojo.layers.enable(2); else { ojo.layers.disable(2); oclusion.olvidar(); }
    for (const p of this.piezas) p.frustumCulled = pone.camara;
    // Las fotos de los árboles llevan su luz puesta: si cambia, se repiten
    if (['normales', 'ruido', 'rugosidad', 'hueco', 'translucida', 'filo', 'genera'].some((id) => antes[id] !== pone[id]) || this.#retrato !== real) this.impostores.retratar(this.pintor, pone.genera);
    this.#retrato = real;
    this.materiales.u.hayEspejo.value = 0;
    this.#sucio = true;
  }

  /**
   * Cambia de ciclista y, con el realista, también de asfalto, hierba, cielo y luz. Lo nuevo se descarga la primera vez.
   * @returns una promesa: false si mientras llegaba se ha pedido otro
   */
  async elegir(estilo, calidad) {
    this.#turno += 1;
    const turno = this.#turno;
    const real = estilo === 'realista';
    await Promise.all([estilo !== 'madera' && this.ciclista.traer(), real && this.natural.traer()]);
    if (turno !== this.#turno) return false;
    this.ciclista.elegir(estilo, calidad);
    if (real !== this.natural.puesto) {
      this.natural.poner(real);
      this.poner(this.pone);
      this.ciclista.reflejar(real ? this.cielo : null);
    }
    this.ciclista.alejar(this.ojo.position.distanceTo(this.ciclista.grupo.position));
    return true;
  }

  medir(ancho, alto) {
    this.pintor.setSize(ancho, alto, false);
    this.ojo.aspect = ancho / alto;
    this.#sucio = true;
  }

  saltar(s) { this.s = s; this.#saltado = true; this.oclusion.olvidar(); }

  /** Mete en los lotes de sombra los árboles que valgan. */
  #darSombra(frondosos, vale) {
    const { lista } = this.arboleda;
    for (const l of this.lotesDeSombra.flat()) l.vaciar();
    for (let k = 0; k < lista.cuantos; k += 1) if (vale(lista.a0[k * 4], lista.a0[k * 4 + 2])) this.lotesDeSombra[lista.clase[k]][frondosos ? 0 : 1].meter(lista, k);
    for (const l of this.lotesDeSombra.flat()) l.subir();
  }

  /** Avanza y coloca todo. @param velocidad en m/s; pedalea: si mueve las piernas; cadencia, vatios, dePie y bajo: para los gestos del ciclista */
  mover(dt, { velocidad, pedalea, cadencia = 60 + Math.min(35, velocidad * 4), vatios = 180, dePie = false, bajo = false }) {
    const { via, ciclista, ojo, materiales: { u } } = this;
    const metros = velocidad * dt;
    this.s += metros;
    const p = enCarril(via, this.s);
    this.p = p;
    u.reloj.value = (u.reloj.value + dt) % 3600;
    const meta = T.MathUtils.clamp(Math.atan((velocidad ** 2 * p.curvatura) / 9.81), -0.5, 0.5);
    this.#inclina += (meta - this.#inclina) * Math.min(1, dt * 4);
    ciclista.grupo.position.set(p.x, p.y, p.z);
    ciclista.grupo.rotation.set(-Math.atan(p.pendiente / 100), p.rumbo, -this.#inclina);
    ciclista.mover(dt, { metros, cadencia: pedalea ? cadencia : 0, vatios: pedalea ? vatios : 0, dePie, bajo, giro: T.MathUtils.clamp(p.curvatura * 21, -1, 1), volante: Math.atan(p.curvatura) });
    ciclista.grupo.updateMatrixWorld(true);
    ciclista.pie.value = p.y;
    this.#colocar(dt, p);
    ciclista.alejar(ojo.position.distanceTo(ciclista.grupo.position));
    this.aguaCerca = via.lagoCerca(p.x, p.z);
  }

  cambiarCamara(cual = (this.camara + 1) % CAMARAS.length) {
    this.camara = cual;
    this.ciclista.verDesdeDentro(cual === 1);
    this.#saltado = true;
    this.oclusion.olvidar();
    return CAMARAS[cual];
  }

  #colocar(dt, p) {
    const { via, ojo, s } = this;
    const [dx, dz, cuesta] = [Math.sin(p.rumbo), Math.cos(p.rumbo), p.pendiente / 100];
    let [sitio, mira, campo] = [null, null, 60];
    if (this.camara === 0) {
      sitio = [p.x - dx * 4.2, p.y + 2.5 - cuesta * 4.2, p.z - dz * 4.2];
      mira = [p.x + dx * 4, p.y + 0.87 + cuesta * 4, p.z + dz * 4];
    } else if (this.camara === 1) {
      // En el nuevo, el ojo va donde lleva la cabeza: sube al ponerse de pie y baja acoplado
      const madera = this.ciclista.estilo === 'madera';
      sitio = madera ? [p.x + dx * 0.04, p.y + 1.55, p.z + dz * 0.04] : this.ciclista.quien.ojos(new T.Vector3()).toArray();
      const q = enCarril(via, s + 14);
      mira = [q.x, q.y + (madera ? 0.2 : -2.4), q.z];
      campo = 80;
    } else if (this.camara === 2) {
      // Desde el otro carril, con el río detrás
      const [cx, cz] = [Math.cos(p.rumbo), -Math.sin(p.rumbo)];
      sitio = [p.x + cx * 4.4 - dx * 2.5, p.y + 3.3, p.z + cz * 4.4 - dz * 2.5];
      mira = [p.x - cx * 2 + dx * 1.5, p.y + 0.8, p.z - cz * 2 + dz * 1.5];
    } else {
      sitio = [p.x - dx * 26, p.y + 17, p.z - dz * 26];
      const q = enCarril(via, s + 26);
      mira = [q.x, q.y, q.z];
      campo = 52;
    }
    ojo.position.set(...sitio);
    ojo.position.y = Math.max(ojo.position.y, via.suelo(sitio[0], sitio[2]) + 0.5);
    const meta = new T.Vector3(...mira).sub(new T.Vector3(p.x, p.y, p.z));
    if (this.#saltado) this.#mira.copy(meta); else this.#mira.lerp(meta, 1 - Math.exp(-dt * 12));
    this.#saltado = false;
    ojo.lookAt(this.#mira.x + p.x, this.#mira.y + p.y, this.#mira.z + p.z);
    ojo.fov = ojo.aspect < 1 ? campo + 10 : campo;
    ojo.updateProjectionMatrix();
    ojo.updateMatrixWorld();
  }

  /** Las sombras que se calculan en cada imagen. */
  #sombrear() {
    const { pintor, camaraSol: c, sombras, pone, p, materiales: { u } } = this;
    const grande = !pone.horneada;
    const radio = grande ? LEJOS : CERCA;
    const papel = this.papeles[grande ? 1 : 0];
    Object.assign(c, { left: -radio, right: radio, top: radio, bottom: -radio });
    c.updateProjectionMatrix();
    const centro = new T.Vector3(p.x, p.y + (grande ? 0 : 0.8), p.z);
    c.position.copy(centro).addScaledVector(u.solDir.value, 80);
    c.lookAt(centro);
    c.updateMatrixWorld();
    if (grande) {
      // A saltos de un punto entero, para que los bordes no bailen al avanzar
      const q = centro.clone().applyMatrix4(this.#m.copy(c.matrixWorld).setPosition(0, 0, 0).invert());
      const punto = (2 * radio) / papel.width;
      const resto = new T.Vector3(q.x % punto, q.y % punto, 0).applyMatrix4(this.#m.copy(c.matrixWorld).setPosition(0, 0, 0));
      c.position.sub(resto);
      c.updateMatrixWorld();
      this.#darSombra(pone.genera, (x, z) => Math.hypot(x - p.x, z - p.z) < radio * 1.45);
    }
    for (const o of sombras.children) if (!this.ciclista.sombras.includes(o)) o.visible = grande && (o.isLote ? o.cuantas > 0 : o.userData.clase !== 'monte');
    pintor.setRenderTarget(papel);
    pintor.render(sombras, c);
    u.viva.value = papel.depthTexture;
    alPapel(c, grande ? 0.0009 : 0.0002, u.aViva.value);
    u.vivaPaso.value = (grande ? 0.14 : 0.02) / (2 * radio);
  }

  pintar() {
    const { pintor, ojo, escena, pone, oclusion, arboleda, p } = this;
    pintor.info.reset();
    this.#tronco.setFromProjectionMatrix(this.#m.multiplyMatrices(ojo.projectionMatrix, ojo.matrixWorldInverse));
    if (pone.oclusion) oclusion.recoger(this.#tronco);
    for (const { pieza, tapada } of this.tapables) pieza.visible = !tapada;
    arboleda.repartir(ojo, { ...pone, frondosos: pone.genera }, this.#sucio);
    this.#sucio = false;
    if (pone.genera) this.hierba.mover(ojo, pone, p.y, this.ciclista.calidad === 'baja');
    else for (const l of this.cunetas.children) l.visible = !pone.camara || l.userData.centro.distanceTo(ojo.position) < 145;
    this.#sombrear();
    const agua = this.aguaCerca ?? this.via.lagoCerca(ojo.position.x, ojo.position.z);
    if (agua) this.nivel = agua.y;
    this.materiales.u.nivel.value = this.nivel ?? p.y - 4;
    // El espejo, solo si hay río a la vista
    if (pone.reflejo) {
      const seVe = this.aguas.some((a) => a.visible && a.userData.caja.distanceToPoint(ojo.position) < 500 && this.#tronco.intersectsBox(a.userData.caja));
      if (seVe) {
        const vistas = this.aguas.filter((a) => a.visible);
        for (const a of vistas) a.visible = false;
        this.imagen.reflejar(escena, ojo, this.nivel ?? p.y - 4);
        for (const a of vistas) a.visible = true;
      }
      this.seRefleja = seVe;
    }
    this.imagen.pintar(escena, ojo);
    this.cuentas = { triangulos: pintor.info.render.triangles, llamadas: pintor.info.render.calls };
  }
}
