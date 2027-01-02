// La ventana a una carretera realista. Desde fuera se usa igual que js/dibujo/vista-carretera.js, y el juego no nota la diferencia.
import * as T from '../../../js/terceros/three.module.min.js';
import { Levantarse } from '../../../js/fisica/levantarse.js';
import { cargarCarretera } from '../../../js/mundo/carretera.js';
import { Recorrido } from '../../../js/mundo/recorrido.js';
import { Escena } from '../escena.js';
import { ENTORNOS } from '../mejoras.js';
import { Cronometro } from '../medidor.js';
import { Ritmo } from '../ritmo.js';
import { levantarObras, Senales } from './obras.js';
import { Peloton, seDibuja } from './peloton.js';

export { seDibuja };
/** La luz de las carreteras: poco aire por medio, para que los montes guarden su color, el sol más flojo y las esquinas sin oscurecer. */
const LUCES_DE_RUTA = { manana: { sol: ['#fff0d8', 5.0], cielo: ['#b4cff2', 1.9], fuerza: 0.00004, turbio: 0.000024, bruma: 0, apaga: 1.2, nubes: 0.3, aire: [[0.33, 0.48, 0.70], [0.16, 0.13, 0.08]], color: { esquinas: 0, contraste: 1.07 } } };
/** Los efectos que lavan el fondo en blanco: no van en ningún acabado. */
const DESLUMBRAN = ['niebla', 'altura', 'rayos', 'brillo'];
const CAMARAS = ['detrás', 'de lado', 'de frente', 'en tus ojos', 'dron'];
const OJOS = 3;
const [BORDE, AL_LADO] = [54, 14];
const SE_VUELVE = { tope: 0.6, borde: 0.2, tarda: 0.7 };
const ARRIBA = new T.Vector3(0, 1, 0);
/** Los tres acabados: cómo se llaman en la demo, y a cuántos metros empiezan a verse la gente y los animales. */
export const ACABADOS = {
  pro: { nombre: 'Pro', de: 'top', alcance: 250 },
  media: { nombre: 'Media', de: 'media', alcance: 200 },
  baja: { nombre: 'Baja', de: 'cutre', alcance: 150 },
};
/** Hasta cuántos metros se pinta cada cosa: más allá no mide ni un punto, o se la come la bruma. En una recta larga se vería la carretera entera. */
const lejos = (k) => ({ suelo: 2600 * k, casa: 1500 * k, asfalto: 900 * k, raya: 600 * k, arcen: 380 * k, hito: 350 * k });
const LEJANIA = { pro: lejos(1.25), media: lejos(1), baja: lejos(0.75) };
/** Las calles de cada carretera: [desde, hasta, qué parte son bloques]. */
const CALLES = { 'arriondas-cangas': [[24, 168, 0.5], [275, 600, 0.35], [2110, 2440, 0.04], [3460, 3800, 0.06], [5100, 5200, 0], [6930, 7345, 0.4]] };

class EscenaDeRuta extends Escena {
  #mira = new T.Vector3();
  #colocada = false;
  #vuelta = 0;
  atiende = null;

  get dentro() { return this.camara === OJOS; }

  cambiarCamara(cual) {
    this.camara = cual;
    this.ciclista.verDesdeDentro(this.dentro);
    // Desde sus ojos no se ve nada suyo: ni manos, ni manillar, ni sombra
    for (const o of [this.ciclista.grupo, ...this.ciclista.sombras]) o.visible = !this.dentro;
    this.saltar(this.s);
    return CAMARAS[cual];
  }

  saltar(s) { super.saltar(s); this.#colocada = false; }

  colocar(dt, p, velocidad) {
    const { ojo, recorrido, s, via } = this;
    const [dx, dz, cuesta] = [Math.sin(p.rumbo), Math.cos(p.rumbo), p.pendiente / 100];
    const vertical = ojo.aspect < 1;
    const [c, mira] = [new T.Vector3(p.x, p.y, p.z), new T.Vector3()];
    const prisa = T.MathUtils.smoothstep(velocidad, 6, 18);
    let campo = vertical ? 66 : 52;
    if (this.camara === 0) {
      const lejos = 4.2 - 0.35 * prisa;
      campo = (vertical ? 70 : 60) + 7 * prisa;
      ojo.position.set(p.x - dx * lejos, p.y + 2.5 - cuesta * lejos, p.z - dz * lejos);
      mira.set(p.x + dx * 4, p.y + 0.87 + cuesta * 4, p.z + dz * 4);
    } else if (this.camara === 1) {
      ojo.position.set(...recorrido.junto(s + 0.9, -4.6, 1.15));
      mira.set(p.x, p.y + 0.85, p.z);
    } else if (this.camara === 2) {
      ojo.position.set(...recorrido.junto(s + 5, -0.7, 1.4));
      mira.set(p.x, p.y + 0.95, p.z);
    } else if (this.camara === OJOS) {
      ojo.position.set(p.x + dx * 0.7, p.y + 1.6 + cuesta * 0.7, p.z + dz * 0.7);
      const q = recorrido.punto(Math.min(s + 14, recorrido.largo));
      mira.set(q.x, q.y - 2.4 + 0.6, q.z);
      campo = (vertical ? 86 : 80) + 5 * prisa;
    } else {
      ojo.position.set(p.x - dx * 26, p.y + 17, p.z - dz * 26);
      mira.set(...recorrido.junto(s + 26, -1.9));
    }
    ojo.position.y = Math.max(ojo.position.y, via.suelo(ojo.position.x, ojo.position.z) + 0.5);
    mira.sub(c);
    if (this.#colocada) this.#mira.lerp(mira, 1 - Math.exp(-dt * 12)); else this.#mira.copy(mira);
    this.#colocada = true;
    ojo.lookAt(this.#mira.x + p.x, this.#mira.y + p.y, this.#mira.z + p.z);
    ojo.fov = campo;
    ojo.updateProjectionMatrix();
    this.#volverse(dt, p);
    ojo.updateMatrixWorld();
  }

  /** Desde el manillar, se vuelve la cabeza hacia quien habla lo justo para verlo. */
  #volverse(dt, p) {
    const { ojo, atiende } = this;
    let meta = 0;
    if (this.dentro && atiende) {
      const [dx, dz] = [atiende.x - ojo.position.x, atiende.z - ojo.position.z];
      const angulo = Math.atan2(dx * Math.cos(p.rumbo) - dz * Math.sin(p.rumbo), dx * Math.sin(p.rumbo) + dz * Math.cos(p.rumbo));
      const cabe = Math.atan(Math.tan((ojo.fov * Math.PI) / 360) * ojo.aspect) - SE_VUELVE.borde;
      if (Math.hypot(dx, dz) < AL_LADO) meta = Math.sign(angulo) * T.MathUtils.clamp(Math.abs(angulo) - cabe, 0, SE_VUELVE.tope);
    }
    this.#vuelta += (meta - this.#vuelta) * (1 - Math.exp(-dt / SE_VUELVE.tarda));
    if (this.dentro) ojo.rotateOnWorldAxis(ARRIBA, this.#vuelta);
  }
}

export class VistaRealista {
  realista = true;
  alCambiarDibujo = null;
  hastaLaMarcha = Infinity;
  familia = undefined;
  andarin = undefined;
  #levantarse = new Levantarse();
  #ritmo = new Ritmo('auto', 0.75);
  #ultima = 0;
  #debe = 0;
  #metros = 0;
  #toca = true;
  #cambiando = 0;

  /**
   * @param via la carretera, como la tiene el juego. Aquí se monta una copia: la de verdad no se toca
   * @param avisar(parte) de 0 a 1
   * @param tiempo { alto, giro, nubes, lluvia… }: el sol y el tiempo que hace, de js/mundo/tiempo.js; con noche y moja, si se espera que los haya. Sin él, el día de siempre
   * @param cargar cómo se trae la carretera; andar: por dónde se va en ella; quita: efectos que aquí no van en ningún acabado; lugar: lo que cambia en este sitio
   */
  static async crear(lienzo, via, avisar, { recorrido, inicio = 0, muneco = 1, acabado = 'media', archivo = 'realista/arriondas-cangas', cargar = cargarCarretera, andar = (copia) => new Recorrido(copia), quita = DESLUMBRAN, lugar = {}, tiempo = null } = {}) {
    const vista = new VistaRealista();
    const cual = archivo.split('/').at(-1);
    let mio;
    const escena = new EscenaDeRuta(lienzo, {
      traer: async () => {
        const copia = await cargar(archivo);
        mio = andar(copia);
        copia.pavimentar(mio.giros.flat());
        escena.recorrido = mio;
        return copia;
      },
      modelos: 'demo/modelos/', escudo: 'modelos/trigijon.png', calles: CALLES[cual], desde: 0, hasta: via.largo, fino: 384,
      punto: (_, m) => mio.punto(Math.min(Math.max(m, 0), mio.largo)),
      extra: function* extra(e, copia, casas, mat, poner) {
        yield* levantarObras(copia, mio.giros, mat, poner);
        if (lugar.orillas) yield* lugar.orillas(e, copia, casas, mat, poner);
        vista.senales = new Senales(copia, casas, mat, e.escena);
      },
      alcance: () => ACABADOS[vista.acabado].alcance,
      lejania: () => LEJANIA[vista.acabado],
      luces: LUCES_DE_RUTA,
      ...lugar,
      ...(tiempo && { tiempo, noche: Boolean(tiempo.noche), moja: Boolean(tiempo.moja) }),
    });
    Object.assign(vista, { escena, via, recorrido, lienzo, quita });
    await escena.montar((parte) => avisar(parte));
    vista.crono = new Cronometro(escena.pintor.getContext());
    vista.peloton = new Peloton(escena);
    await vista.ponerAcabado(acabado);
    await vista.ponerMuneco(muneco);
    escena.saltar(inicio);
    return vista;
  }

  /** Cambia de acabado sin volver a montar nada. */
  async ponerAcabado(acabado) {
    this.acabado = acabado in ACABADOS ? acabado : 'media';
    const { de } = ACABADOS[this.acabado];
    this.escena.poner({ ...ENTORNOS[de].pone, ...Object.fromEntries(this.quita.map((id) => [id, false])) });
    this.escena.elegirCiclista(de);
    this.peloton.calidad = de;
    if (this.escena.vecinos) this.escena.vecinos.finura = de === 'top' ? 0.75 : de === 'media' ? 1 : 1.4;
    this.#ritmo.pedir('auto');
    if (this.ancho) this.medir(this.ancho, this.alto);
    await this.escena.imagen.estrenar(this.escena.escena, this.ojo);
  }

  /** En qué sitio se está y por qué altura de él: para saber qué tiempo le toca. */
  get donde() { return ['arriondas-cangas', 0]; }

  /** El tiempo que hace ahora. Se puede cambiar cada vez: se pasa de uno a otro sin volver a montar. */
  ponerTiempo(tiempo) { if (this.escena.clima) this.escena.tiempo = tiempo; }

  /** 1, Jonathan; 2, Aida: más menuda y sin barba. El cuerpo, de momento, es el mismo. */
  async ponerMuneco(cual) {
    this.muneco = cual;
    const { grupo, quien } = this.escena.ciclista;
    grupo.scale.setScalar(cual === 2 ? 0.94 : 1);
    quien.u.uBarba.value = cual === 2 ? 0 : 1;
    this.lienzo.dataset.muneco = cual;
  }

  async traerCompania() {
    if (this.hayCompania) return;
    for (const obra = this.peloton.estrenar(); !obra.next().done;) await new Promise((listo) => { setTimeout(listo); });
    this.hayCompania = true;
  }

  // Lo que todavía no hay en realista: no sale nada
  async traerBromas() {}
  prepararFantasma() {}
  moverFantasma() {}
  cabezaDe() { return null; }
  soltarEncargo() {}
  encargar() {}
  dedicar() {}
  abrirPaso() {}
  montar() {}
  montada() { return 1; }
  pegaDelEncargo = null;
  faltaMundo() { return false; }
  async preparar() {}

  medir(ancho, alto) {
    Object.assign(this, { ancho, alto });
    const puntos = Math.min(globalThis.devicePixelRatio || 1, 1.5);
    this.escena.medir(Math.max(8, Math.round(ancho * puntos)), Math.max(8, Math.round(alto * puntos)));
    this.escena.imagen.medir(this.#ritmo.escala);
    this.#toca = true;
  }

  get camara() { return this.escena.camara; }
  get ojo() { return this.escena.ojo; }
  cambiarCamara(cual = (this.camara + 1) % CAMARAS.length) { return this.escena.cambiarCamara(cual); }

  saltar() { this.escena.saltar(this.escena.s); this.#ritmo.olvidar(); }

  mover(dt, { rodado, velocidad, vatios, cadencia, metros, ftp }) {
    const ahora = performance.now();
    this.#debe += dt;
    this.#metros += metros;
    this.#toca = this.#ritmo.toca(ahora - this.#ultima);
    if (!this.#toca) return;
    this.pasan = ahora - this.#ultima;
    this.#ultima = ahora;
    const [pasa, avanza] = [this.#debe, this.#metros];
    this.#debe = this.#metros = 0;
    this.dt = pasa;
    this.escena.mover(pasa, {
      s: rodado, velocidad, metros: avanza, pedalea: cadencia > 0, cadencia, vatios,
      dePie: this.#levantarse.mirar(pasa, vatios, cadencia, ftp), bajo: velocidad > 12.5 && vatios < 60,
    });
    this.senales.mover(this.escena.recorrido, rodado, this.ojo.position);
  }

  moverCompania(dt, marcha) {
    for (const uno of marcha) uno.recorridos = (uno.recorridos ?? 0) + uno.metros;
    if (this.#toca) this.peloton.mover(this.dt ?? dt, marcha);
  }

  atender(quien) { this.escena.atiende = quien; }

  enPantalla({ x, y, z }, alto) {
    const p = new T.Vector3(x, y + alto, z).project(this.ojo);
    if (p.z > 1 || Math.abs(p.x) > 1.02 || Math.abs(p.y) > 1.02) return null;
    return { x: ((p.x + 1) / 2) * this.lienzo.clientWidth, y: ((1 - p.y) / 2) * this.lienzo.clientHeight };
  }

  porDondeQueda({ x, y, z }) {
    if (!this.escena.dentro) return null;
    const p = new T.Vector3(x, y, z).applyMatrix4(this.ojo.matrixWorldInverse);
    if (p.length() > AL_LADO) return null;
    return { x: p.x < 0 ? BORDE : this.lienzo.clientWidth - BORDE, y: this.lienzo.clientHeight * 0.55 };
  }

  pintar() {
    if (!this.#toca) return;
    this.crono.empezar();
    this.escena.pintar();
    this.crono.acabar();
    const trabajo = this.crono.leer();
    // Tras cambiar la nitidez, las primeras imágenes no cuentan
    if (this.#cambiando > 0) { this.#cambiando -= 1; return; }
    if (!this.#ritmo.imagen(this.pasan, trabajo)) return;
    this.escena.imagen.medir(this.#ritmo.escala);
    this.#cambiando = 3;
    this.alCambiarDibujo?.(`Dibujo realista: ${this.resumen}`);
  }

  vigilarFluidez() {}
  get imagenesPorSegundo() { return this.#ritmo.imagenes; }
  get dibujo() { return `realista, ${ACABADOS[this.acabado].nombre.toLowerCase()}`; }
  get resumen() { return `${this.imagenesPorSegundo || '¿?'} imágenes por segundo, tope ${this.#ritmo.tope}, puntos al ${Math.round(this.#ritmo.escala * 100)} %, dibujo ${this.dibujo}`; }

  /** Suelta la tarjeta gráfica entera. El lienzo ya no vale para nada más. */
  cerrar() {
    this.escena.pintor.dispose();
    this.escena.pintor.forceContextLoss();
  }
}
