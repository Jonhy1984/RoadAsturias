// La escena de la demo: monta el mundo, hornea la luz, coloca al ciclista y la cámara y pinta con las mejoras que estén puestas.
import * as T from '../../js/terceros/three.module.min.js';
import { cargarCarretera } from '../../js/mundo/carretera.js';
import { Casas } from '../../js/mundo/casas.js';
import { enCarril } from '../../js/mundo/recorrido.js';
import { Arboleda, CLASES, formas, plantar } from './arboles.js';
import { cargarJinete, Ciclista } from './ciclista.js';
import { crearCielo, hornearCielo, Nubes } from './cielo.js';
import { Clima, solDe } from './clima.js';
import { cunetasDeHoy, Hierba } from './hierba.js';
import { alPapel, deSombra, Horno, papelDeSombras } from './horno.js';
import { huecoDeCartel, Impostores } from './impostores.js';
import { Imagen, Pase } from './imagen.js';
import { hacerLaminas } from './laminas.js';
import { hacerRamas } from './ramas.js';
import { LISO, Lote, Malla } from './mallas.js';
import { Materiales } from './materiales.js';
import { enSombreadores } from './mejoras.js';
import { CALLES, finca, levantarMundo, MENUDO, nombresDeCarteles, poblar, PRAOS } from './mundo.js';
import { LUCES, Natural } from './natural.js';
import { crearLluvia, crearNevada, crearParticulas } from './particulas.js';
import { Telas } from './tela.js';
import { cargarVecinos, Vecinos } from './vecinos.js';

/** Metros del tramo por los que se rueda. */
export const [SALIDA, LLEGADA] = [400, 2650];
export const CAMARAS = ['detrás', 'en tus ojos', 'mirando al río', 'dron'];
/** De dónde sale todo: la carretera, los modelos y el trozo que se monta. Con otro, la misma escena vale para otra carretera. */
const SELLA = {
  traer: () => cargarCarretera('sella', ''), modelos: 'modelos/', escudo: '../modelos/trigijon.png', calles: CALLES, desde: SALIDA, hasta: LLEGADA, fino: 512, extra: null,
  punto: enCarril,
};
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

/** Espera a que la tarjeta acabe lo que se le ha mandado, sin parar el programa. */
async function acabe(gl) {
  const marca = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  gl.flush();
  for (let k = 0; k < 4000; k += 1) {
    await new Promise((listo) => { setTimeout(listo, 4); });
    if (gl.isContextLost() || gl.getSyncParameter(marca, gl.SYNC_STATUS) === gl.SIGNALED) break;
  }
  gl.deleteSync(marca);
}

export class Escena {
  camara = 0;
  s = 0;
  tronco = new T.Frustum();
  #m = new T.Matrix4();
  #mira = new T.Vector3();
  #saltado = true;
  #inclina = 0;
  #sucio = true;
  #fondos = {};
  hora = 'manana';
  llueve = false;
  luz = 'manana';

  constructor(lienzo, lugar = SELLA) {
    this.lugar = lugar;
    this.s = lugar.desde;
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
    const { lugar } = this;
    // Con el tiempo puesto, el sol del sitio es el de ahora
    if (lugar.tiempo) { const suyo = lugar.sol?.manana ?? LUCES.manana.de; const sol = solDe(lugar.tiempo, suyo); Object.assign(lugar, { sol: { manana: sol }, giraCielo: LUCES.manana.de.giro - sol.giro }); }
    const { modelos } = lugar;
    const [via, modelo] = await Promise.all([lugar.traer(), cargarJinete(modelos, lugar.escudo), document.fonts.load('40px "Lilita One"'), document.fonts.load('700 40px "Baloo 2"')]);
    this.via = via;
    const gente = cargarVecinos(`${modelos}vecinos/`).catch((error) => { console.error(error); return null; });
    const cielo = new T.HemisphereLight();
    const sol = new T.DirectionalLight();
    escena.add(cielo, sol, sol.target);
    this.natural = Object.assign(new Natural(materiales, { cielo, sol }), { sitio: lugar.sol, gira: lugar.giraCielo ?? 0 });
    this.modelo = modelo;
    await Promise.all([this.natural.traerFotos(modelos), this.natural.traerCielo(this.luz, modelos)]);
    u.viento.value = 4;
    this.natural.ponerSol(this.hora);
    this.natural.poner(this.luz, via.lagoCerca(...[0, 2].map((k) => via.junto(lugar.desde, 0)[k]))?.y ?? 5, lugar.luces?.[this.luz]);
    if (via.ficha.tinte) await this.natural.traerTinte(via.ficha.tinte, lugar.tinte);
    apuntar('descarga');
    const { laminas, manchas } = await aRatos(hacerLaminas());
    u.laminas.value = laminas;
    u.manchas.value = manchas;
    u.ramas.value = hacerRamas();
    apuntar('texturas');
    avisar(0.12, 'Pintando texturas');
    const casas = new Casas(via.datos.casas, via.ficha.porMetro);
    const [oscuro, oscuroLote, oscuroHojas] = [deSombra(false), deSombra(true), deSombra(true, u.ramas.value)];
    lugar.arreglar?.(via, casas);
    poblar(via, casas, lugar.calles);
    this.horno = new Horno(via, u, [Math.max(0, lugar.desde - 60), Math.min(via.largo, lugar.hasta + 260)], lugar.fino);
    const solido = materiales.crear('SOLIDO', { side: T.DoubleSide, defines: { LOTE: 1 } });
    const poner = (pieza, clase) => {
      pieza.userData.clase = clase;
      pieza.renderOrder = ORDEN[clase] ?? 0;
      escena.add(pieza);
      this.piezas.push(pieza);
      this.horno.apuntar(pieza, clase);
      if (clase === 'detalle') pieza.layers.set(1); // fuera del reflejo del río
      if (!['suelo', 'monte', 'casa', 'hito'].includes(clase)) return;
      const s = new T.Mesh(pieza.geometry, oscuro);
      s.matrixAutoUpdate = false;
      s.matrixWorld = pieza.matrixWorld;
      Object.assign(s.userData, { caja: pieza.userData.caja, clase });
      sombras.add(s);
    };
    const { tendales } = await aRatos((lugar.levantar ?? levantarMundo)(via, casas, materiales, poner, huecoDeCartel, lugar.calles, lugar.extra && ((...a) => lugar.extra(this, ...a))));
    // Una bandera a la entrada de cada calle
    const mastiles = lugar.calles.flatMap(([s]) => [7.6, -7.6].map((lado) => via.junto(s - 4, lado)).filter(([x, , z]) => via.libre(x, z, 24) > 5 && !casas.tocan(x, z, 1)).slice(0, 1).map(([x, , z]) => [x, via.suelo(x, z), z]));
    const postes = new Malla();
    this.telas = new Telas(materiales, tendales, mastiles, (M, ancho, alto, largo, color) => postes.meter(new T.BoxGeometry(ancho, alto, largo), color, M, LISO, 1));
    escena.add(this.telas.grupo);
    poner(postes.pieza(materiales.crear('SOLIDO', { side: T.DoubleSide })), 'hito');
    apuntar('mundo');
    avisar(0.3, 'Levantando el monte');
    this.arboleda = new Arboleda((lugar.plantar ?? plantar)(via, casas, finca), materiales, escena);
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
    // Las del dibujo de antes solo las usa la demo
    this.cunetas = lugar.extra ? new T.Group() : await aRatos(cunetasDeHoy(via, casas, solido, PRAOS, [lugar.desde - 96, lugar.hasta + 200]));
    escena.add(this.cunetas);
    apuntar('hierba');
    avisar(0.4, 'Horneando la luz');
    this.pase = new Pase(pintor);
    this.imagen = new Imagen(pintor, this.pase, materiales);
    this.nubes = new Nubes(pintor, this.pase, u);
    this.deCielo = { fondo: { value: null }, ...this.nubes.deCielo };
    await this.#hornear((parte) => avisar(0.4 + 0.5 * parte, 'Horneando la luz'));
    apuntar('horno');
    this.#hacerCielos();
    escena.add(crearCielo(materiales, this.deCielo));
    this.ciclista = new Ciclista(modelo, pintor, materiales, sombras);
    this.ciclista.elegir('top');
    escena.add(this.ciclista.grupo);
    this.particulas = crearParticulas(materiales);
    this.lluvia = crearLluvia(materiales);
    this.nevada = crearNevada(materiales);
    escena.add(this.particulas, this.lluvia.grupo, this.nevada.malla);
    if (lugar.tiempo) { this.clima = new Clima(this, lugar.luces?.manana); this.tiempo = lugar.tiempo; this.clima.mover(0, this.tiempo); this.nubes.entera(this.nubes.u.cubre.value); }
    escena.updateMatrixWorld(true);
    // Si la gente no llega, la demo rueda igual sin ella
    const cargada = await gente;
    if (cargada) { this.vecinos = new Vecinos(cargada, materiales, this.#sitio(casas, solido)); escena.add(this.vecinos.grupo); }
    this.aguas = this.piezas.filter((p) => p.userData.clase === 'agua');
    this.finos = this.piezas.filter((p) => p.userData.finura);
    this.menudas = this.piezas.filter((p) => p.userData.clase === 'detalle');
    apuntar('ciclista');
    this.tiempos = tiempos;
  }

  /** Lo que tienen que saber del sitio las personas y los animales: por dónde se pisa y qué estorba. */
  #sitio(casas, solido) {
    const { via, arboleda: { lista } } = this;
    const [LADO, rejilla] = [8, new Map()];
    for (let k = 0; k < lista.cuantos; k += 1) {
      const [x, z] = [lista.a0[k * 4], lista.a0[k * 4 + 2]];
      const clave = `${Math.floor(x / LADO)},${Math.floor(z / LADO)}`;
      if (!rejilla.has(clave)) rejilla.set(clave, []);
      rejilla.get(clave).push([x, z]);
    }
    const arboles = (x, z) => {
      let d = LADO;
      for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) for (const [a, b] of rejilla.get(`${Math.floor(x / LADO) + i},${Math.floor(z / LADO) + j}`) ?? []) d = Math.min(d, Math.hypot(a - x, b - z));
      return d;
    };
    const conAcera = casas.lista.filter((c) => c.s !== undefined);
    const acera = (s, lado) => conAcera.find((c) => c.lado === Math.sign(lado) && Math.abs(s - c.s) < (c.largo + 1) / 2 && Math.abs(lado) > 7.4 && Math.abs(lado) < 7.4 + Math.min(c.retiro - 7.4, 3));
    /** A qué altura se pisa a tantos metros de la raya: acera, arcén o prau. */
    const alto = (s, lado) => {
      const c = acera(s, lado);
      const [x, y, z] = via.junto(s, lado);
      if (!c) return Math.max(via.suelo(x, z), Math.abs(lado) < 8.6 ? y - 0.14 - (Math.max(0, Math.abs(lado) - 5.1) / 3.5) * 0.61 : -99);
      const [ancho, tramos] = [Math.min(c.retiro - 7.4, 3), Math.ceil((c.largo + 1) / 2.5)];
      const paso = (c.largo + 1) / tramos;
      const m = c.s + (Math.min(tramos - 1, Math.floor((s - c.s) / paso + tramos / 2)) + 0.5 - tramos / 2) * paso;
      const [a, b] = [7.4, 7.4 + ancho].map((d) => via.junto(m, d * c.lado));
      return Math.max(...[a, b, [(a[0] + b[0]) / 2, 0, (a[2] + b[2]) / 2]].map((q) => via.suelo(q[0], q[2]))) + 0.12;
    };
    const estorba = (x, z) => via.libre(x, z, 24) < 9 || casas.tocan(x, z, 1.2) || arboles(x, z) < 1.1;
    return { via, casas, solido, arboles, acera, alto: this.lugar.alto ?? alto, repartir: this.lugar.gente, estorba, monte: this.lugar.monte, calles: this.lugar.calles, tramo: [this.lugar.desde + 10, Math.min(via.largo - 60, this.lugar.hasta + 120)] };
  }

  /** Calcula las sombras quietas de todo el tramo, con el sol donde esté. */
  async #hornear(avisar) {
    const { sombras } = this;
    for (const o of sombras.children) o.visible = !this.ciclista?.sombras.includes(o);
    const elegir = (x0, x1, z0, z1) => this.#darSombra(true, (x, z) => x > x0 && x < x1 && z > z0 && z < z1);
    // De lámina en lámina. Si se le manda todo de golpe, lo primero que se le pregunte a la tarjeta deja clavado el programa hasta que termine, y el rodillo se da por perdido
    const gl = this.pintor.getContext();
    for (const parte of this.horno.cocer(this.pintor, { escena: sombras, elegir })) {
      await acabe(gl);
      avisar(parte);
    }
  }

  /** Los cielos por cuentas de esta luz. La foto llega aparte. */
  #hacerCielos() {
    for (const cual of ['pintado', 'liso', 'disperso']) this.#fondos[cual] = hornearCielo(this.pintor, this.pase, this.materiales.u, cual, this.#fondos[cual]);
    this.nubes.entera(this.lugar.luces?.[this.luz]?.nubes ?? LUCES[this.luz].nubes);
    this.imagen.etalonar({ ...LUCES[this.luz].color, ...this.lugar.luces?.[this.luz]?.color });
  }

  /** Qué cielo se ve y cuál se refleja, según lo que haya puesto. */
  #elegirCielo() {
    const { pone, luz } = this;
    const foto = pone.hdri && this.natural.cielos[luz];
    // Con lluvia no hay azul que calcular
    const disperso = pone.dispersion && luz !== 'lluvia';
    this.deCielo.fondo.value = !pone.nubes && foto ? foto : this.#fondos[disperso ? 'disperso' : pone.nubes ? 'liso' : 'pintado'].texture;
    this.materiales.u.panorama.value = foto || this.#fondos.pintado.texture;
    this.ciclista.reflejar(`${luz} ${Boolean(foto)}`, this.materiales.u.panorama.value);
  }

  /** Enciende y apaga mejoras del entorno. @param pone { id: true o false } */
  poner(pone) {
    const antes = this.pone ?? {};
    this.pone = { ...pone };
    const { materiales, imagen, arboleda } = this;
    materiales.poner({ ...enSombreadores(pone), ...this.lugar.pinta, ...((this.llueve || this.lugar.moja) && { LLUEVE: 1 }), ...(this.lugar.noche && { NOCHE: 1 }) });
    imagen.poner(pone);
    this.#elegirCielo();
    for (const l of [...arboleda.todos, ...this.cunetas.children]) l.juntas(pone.lotes);
    for (const l of this.cunetas.children) l.subir();
    this.hierba.grupo.visible = pone.genera;
    this.cunetas.visible = !pone.genera;
    if (this.vecinos) this.vecinos.grupo.visible = pone.vecinos;
    this.particulas.visible = pone.particulas && !this.llueve;
    if (!this.clima) this.lluvia.caer(this.llueve ? 1 : 0);
    for (const p of this.piezas) p.frustumCulled = pone.camara;
    // Las fotos de los árboles llevan su luz puesta: si cambia, se repiten
    const foto = `${this.hora} ${this.luz}`;
    if (['normales', 'ruido', 'rugosidad', 'hueco', 'translucida', 'filo', 'genera'].some((id) => antes[id] !== pone[id]) || this.#retrato !== foto) this.impostores.retratar(this.pintor, pone.genera);
    this.#retrato = foto;
    if (this.clima) this.clima.mover(0, this.tiempo, this.p);
    this.materiales.u.hayEspejo.value = 0;
    this.#sucio = true;
  }

  /** Las fotos de los árboles lejanos, con la luz de ahora. Las farolas no salen en ellas. */
  retratarArboles() {
    const { faroles, foco } = this.materiales.u;
    const lucen = [...faroles.value.map((f) => f.w), foco.value.w];
    for (const f of [...faroles.value, foco.value]) f.w = 0;
    this.impostores.retratar(this.pintor, this.pone.genera);
    [...faroles.value, foco.value].forEach((f, k) => { f.w = lucen[k]; });
  }

  #retrato = '';
  #dt = 0;

  /** Cambia de ciclista. No toca nada del entorno. @param calidad 'top', 'media' o 'cutre' */
  elegirCiclista(calidad) {
    this.ciclista.elegir(calidad);
    this.ciclista.alejar(this.ojo.position.distanceTo(this.ciclista.grupo.position));
  }

  /** Cambia la hora y el tiempo. Si se mueve el sol hay que volver a hornear: mientras, no se puede pintar. */
  async ponerTiempo(hora, llueve, avisar = () => {}) {
    const luz = llueve ? 'lluvia' : hora;
    await this.natural.traerCielo(luz, this.lugar.modelos);
    this.horneando = true;
    try {
      Object.assign(this, { hora, llueve, luz });
      const mueve = this.natural.ponerSol(hora);
      this.natural.poner(luz, this.nivel ?? 5, this.lugar.luces?.[luz]);
      if (mueve) await this.#hornear(avisar);
      this.#hacerCielos();
      this.ciclista.quien.mojado = llueve ? 0.8 : 0;
      this.materiales.u.viento.value = llueve ? 7 : 4;
      this.poner(this.pone);
    } finally { this.horneando = false; }
  }

  medir(ancho, alto) {
    this.pintor.setSize(ancho, alto, false);
    this.ojo.aspect = ancho / alto;
    this.#sucio = true;
  }

  saltar(s) { this.s = s; this.#saltado = true; this.imagen.olvidar(); }

  /** Mete en los lotes de sombra los árboles que valgan. */
  #darSombra(frondosos, vale) {
    const { lista } = this.arboleda;
    for (const l of this.lotesDeSombra.flat()) l.vaciar();
    for (let k = 0; k < lista.cuantos; k += 1) if (vale(lista.a0[k * 4], lista.a0[k * 4 + 2])) this.lotesDeSombra[lista.clase[k]][frondosos ? 0 : 1].meter(lista, k);
    for (const l of this.lotesDeSombra.flat()) l.subir();
  }

  /** Avanza y coloca todo. @param velocidad en m/s; pedalea: si mueve las piernas; cadencia, vatios, dePie y bajo: para los gestos del ciclista */
  mover(dt, { velocidad, pedalea, cadencia = 60 + Math.min(35, velocidad * 4), vatios = 180, dePie = false, bajo = false, s = null, metros = velocidad * dt }) {
    const { via, ciclista, ojo, materiales: { u } } = this;
    this.s = s ?? this.s + metros;
    const p = this.punto(this.s);
    this.p = p;
    u.reloj.value = (u.reloj.value + dt) % 3600;
    const meta = T.MathUtils.clamp(Math.atan((velocidad ** 2 * p.curvatura) / 9.81), -0.5, 0.5);
    this.#inclina += (meta - this.#inclina) * Math.min(1, dt * 4);
    ciclista.grupo.position.set(p.x, p.y, p.z);
    ciclista.grupo.rotation.set(-Math.atan(p.pendiente / 100), p.rumbo, -this.#inclina);
    ciclista.mover(dt, { metros, cadencia: pedalea ? cadencia : 0, vatios: pedalea ? vatios : 0, dePie, bajo, giro: T.MathUtils.clamp(p.curvatura * 21, -1, 1), volante: Math.atan(p.curvatura) });
    ciclista.grupo.updateMatrixWorld(true);
    ciclista.pie.value = p.y;
    this.colocar(dt, p, velocidad);
    this.#dt += dt;
    ciclista.alejar(ojo.position.distanceTo(ciclista.grupo.position));
    this.aguaCerca = via.lagoCerca(p.x, p.z);
    this.telas.mover(dt, ojo.position, u.viento.value, this.pone?.tela);
    if (this.pone?.nubes && dt) this.nubes.mover(dt);
    this.lluvia.marcha.set(Math.sin(p.rumbo), 0, Math.cos(p.rumbo)).multiplyScalar(velocidad);
    this.nevada.marcha.copy(this.lluvia.marcha);
    this.clima?.mover(dt, this.tiempo, p);
  }

  cambiarCamara(cual = (this.camara + 1) % CAMARAS.length) {
    this.camara = cual;
    this.ciclista.verDesdeDentro(cual === 1);
    this.#saltado = true;
    this.imagen.olvidar();
    return CAMARAS[cual];
  }

  punto(s) { return this.lugar.punto(this.via, s); }

  /** Si se mira desde los ojos del ciclista. */
  get dentro() { return this.camara === 1; }

  /** Dónde va la cámara. */
  colocar(dt, p) {
    const { via, ojo, s } = this;
    const [dx, dz, cuesta] = [Math.sin(p.rumbo), Math.cos(p.rumbo), p.pendiente / 100];
    let [sitio, mira, campo] = [null, null, 60];
    if (this.camara === 0) {
      sitio = [p.x - dx * 4.2, p.y + 2.5 - cuesta * 4.2, p.z - dz * 4.2];
      mira = [p.x + dx * 4, p.y + 0.87 + cuesta * 4, p.z + dz * 4];
    } else if (this.camara === 1) {
      // El ojo va donde lleva la cabeza: sube al ponerse de pie y baja acoplado
      sitio = this.ciclista.quien.ojos(new T.Vector3()).toArray();
      const q = this.punto(s + 14);
      mira = [q.x, q.y - 2.4, q.z];
      campo = 80;
    } else if (this.camara === 2) {
      // Desde el otro carril, con el río detrás
      const [cx, cz] = [Math.cos(p.rumbo), -Math.sin(p.rumbo)];
      sitio = [p.x + cx * 4.4 - dx * 2.5, p.y + 3.3, p.z + cz * 4.4 - dz * 2.5];
      mira = [p.x - cx * 2 + dx * 1.5, p.y + 0.8, p.z - cz * 2 + dz * 1.5];
    } else {
      sitio = [p.x - dx * 26, p.y + 17, p.z - dz * 26];
      const q = this.punto(s + 26);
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

  /** Lo que se ve desde ese ojo. */
  #aLaVista() {
    const { ojo, pone, arboleda } = this;
    this.tronco.setFromProjectionMatrix(this.#m.multiplyMatrices(ojo.projectionMatrix, ojo.matrixWorldInverse));
    const lejania = this.lugar.lejania?.(pone);
    if (lejania) for (const o of this.piezas) if (o.userData.clase in lejania) o.visible = o.userData.caja.distanceToPoint(ojo.position) < lejania[o.userData.clase];
    for (const o of this.finos) { const [fina, rala, desde] = o.userData.finura; o.geometry = o.userData.caja.distanceToPoint(ojo.position) < desde ? fina : rala; }
    for (const m of this.menudas) m.visible = pone.detalle && m.userData.caja.distanceToPoint(ojo.position) < MENUDO;
    arboleda.repartir(ojo, { ...pone, frondosos: pone.genera }, this.#sucio);
    this.#sucio = false;
  }

  /** Pinta la escena una vez desde otro ojo, sin el ciclista, en un papel aparte. @returns la luz tal cual, sin revelar */
  retratar(otro, ancho, alto) {
    const { pintor, escena, ojo, ciclista } = this;
    otro.layers.enable(1);
    const quitados = [ciclista.grupo, this.vecinos?.grupo, this.hierba.grupo].filter((g) => g?.visible);
    for (const g of quitados) g.visible = false;
    this.ojo = otro;
    this.#aLaVista();
    const papel = new T.WebGLRenderTarget(ancho, alto, { type: T.HalfFloatType, samples: 4 });
    pintor.setRenderTarget(papel);
    pintor.clear();
    pintor.render(escena, otro);
    const datos = new Uint16Array(ancho * alto * 4);
    pintor.readRenderTargetPixels(papel, 0, 0, ancho, alto, datos);
    pintor.setRenderTarget(null);
    papel.dispose();
    for (const g of quitados) g.visible = true;
    this.ojo = ojo;
    this.#sucio = true;
    return { datos, ancho, alto };
  }

  pintar() {
    const { pintor, ojo, escena, pone, p } = this;
    pintor.info.reset();
    this.#aLaVista();
    if (pone.genera) this.hierba.mover(ojo, pone, p.y);
    else for (const l of this.cunetas.children) l.visible = !pone.camara || l.userData.centro.distanceTo(ojo.position) < 145;
    if (this.vecinos && pone.vecinos) this.vecinos.mover(this.#dt, ojo, this.tronco, p, { llueve: this.llueve, alcance: this.lugar.alcance?.(pone) ?? (pone.pradera ? 250 : 170) });
    this.#dt = 0;
    this.#sombrear();
    const agua = this.aguaCerca ?? this.via.lagoCerca(ojo.position.x, ojo.position.z);
    if (agua) this.nivel = agua.y;
    if (this.nivel !== undefined) this.materiales.u.deBruma.value.y += (this.nivel - this.materiales.u.deBruma.value.y) * 0.02;
    this.materiales.u.nivel.value = this.nivel ?? p.y - 4;
    // El espejo, solo si hay río a la vista
    if (pone.reflejo) {
      const seVe = this.aguas.some((a) => a.visible && a.userData.caja.distanceToPoint(ojo.position) < 500 && this.tronco.intersectsBox(a.userData.caja));
      if (seVe) {
        const vistas = this.aguas.filter((a) => a.visible);
        for (const a of vistas) a.visible = false;
        this.imagen.reflejar(escena, ojo, this.nivel ?? p.y - 4);
        for (const a of vistas) a.visible = true;
      }
      this.seRefleja = seVe;
    }
    this.imagen.pintar(escena, ojo, this.ciclista.grupo.matrixWorld, this.dentro);
    this.cuentas = { triangulos: pintor.info.render.triangles, llamadas: pintor.info.render.calls };
  }
}
