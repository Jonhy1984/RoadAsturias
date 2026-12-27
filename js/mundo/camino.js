// Un camino que se va haciendo sobre la marcha: tramos de la red unidos por rotondas, aunque cada uno sea de una ficha distinta.
// «m» son los metros rodados desde el principio. Cada ficha tiene su propio cero, así que cada pieza sabe cuánto está
// corrida respecto a la primera.
import { fichaDe } from './red.js';
import { MediaVuelta, Recorrido, Vuelta, enCarril } from './recorrido.js';

const limitar = (x, a, b) => Math.min(b, Math.max(a, x));
const correr = (p, x, y, z) => ({ ...p, x: p.x + x, y: p.y + y, z: p.z + z });

/** La rotonda de esa ficha en la que está el metro «s», que es donde se empieza o se acaba de rodearla. */
export const rotondaEn = (via, nombre, s) => via.rotondas.filter((r) => r.nombre === nombre)
  .sort((a, b) => lejos(via, a, s) - lejos(via, b, s))[0];
const lejos = (via, r, s) => { const p = via.punto(s); return Math.hypot(p.x - r.x, p.z - r.z); };

export class Camino {
  piezas = [];
  /** La opción por la que se va, tal como la da la red, y el archivo de su ficha. */
  opcion;

  /** @param opcion por dónde se sale, de Red.opciones; via, la carretera de la ficha que diga fichaDe */
  constructor(opcion, archivo, via) {
    this.#tramo(opcion, archivo, via, { x: 0, y: 0, z: 0 });
  }

  get largo() { return this.ultima.inicio + this.ultima.largo; }

  get ultima() { return this.piezas.at(-1); }

  /** El sitio al que se llega si no se sigue. */
  get destino() { return this.opcion.destino; }

  #poner(pieza) { this.piezas.push({ ...pieza, inicio: this.piezas.length ? this.largo : 0 }); }

  /** @param desde metro de la ficha en el que se coge, si no es en su punta */
  #tramo(opcion, archivo, via, corrida, desde = null) {
    const [, punta, llega] = fichaDe(opcion, archivo);
    // En la salida solo se hacen los últimos metros
    const sale = desde ?? (opcion.ultimos ? llega - Math.sign(llega - punta) * Math.min(opcion.ultimos, Math.abs(llega - punta)) : punta);
    this.#poner({ tipo: 'tramo', opcion, archivo, via, corrida, sale, vuelve: llega < sale, largo: Math.abs(llega - sale) });
    this.opcion = opcion;
  }

  /** Alarga el camino por otra opción de la rotonda a la que se llega. */
  seguir(opcion, archivo, via) {
    const viene = this.ultima;
    const sitio = this.destino;
    const fin = viene.vuelve ? viene.sale - viene.largo : viene.sale + viene.largo;
    const [, sale, llega] = fichaDe(opcion, archivo);
    const aqui = rotondaEn(viene.via, sitio, fin);
    // Al final del Muro no hay rotonda: se da la vuelta sin más
    if (!aqui) { this.#tramo(opcion, archivo, via, viene.corrida); return; }
    const alli = rotondaEn(via, sitio, sale);
    const [x, y, z] = [aqui.x - alli.x, aqui.y - alli.y, aqui.z - alli.z]; // de allí a aquí
    const entra = enCarril(viene.via, fin, viene.vuelve);
    const deja = enCarril(via, sale, llega < sale);
    const poner = (pieza, giro, desde, largo) => this.#poner({ ...pieza, tipo: 'giro', giro, desde, largo });
    if (via === viene.via) {
      const giro = new Vuelta(aqui, entra, deja, fin);
      poner({ archivo, via, corrida: viene.corrida }, giro, 0, giro.largo);
      this.#tramo(opcion, archivo, via, viene.corrida);
      return;
    }
    // Media rotonda en cada ficha. La vuelta es la misma, dibujada en las dos
    const corrida = { x: viene.corrida.x + x, y: viene.corrida.y + y, z: viene.corrida.z + z };
    const [antes, luego] = [new Vuelta(aqui, entra, correr(deja, x, y, z), fin), new Vuelta(alli, correr(entra, -x, -y, -z), deja, sale)];
    const medio = antes.largo / 2;
    poner({ archivo: viene.archivo, via: viene.via, corrida: viene.corrida }, antes, 0, medio);
    poner({ archivo, via, corrida }, luego, medio, luego.largo - medio);
    this.#tramo(opcion, archivo, via, corrida);
  }

  /** En ese metro del último tramo se da la vuelta y se sigue por «opcion», que es el mismo camino hacia atrás. */
  darLaVuelta(m, opcion) {
    const viene = this.ultima;
    const { archivo, via, corrida, vuelve } = viene;
    const { s } = this.punto(m);
    const entero = this.largo;
    viene.largo = m - viene.inicio;
    const giro = new MediaVuelta(via, s, vuelve);
    this.#poner({ tipo: 'media', archivo, via, corrida, giro, largo: giro.largo, entero });
    this.#tramo(opcion, archivo, via, corrida, s);
  }

  /** La media vuelta que se está dando o a la que se va, o null. */
  media(m) { return this.piezas.find((p) => p.tipo === 'media' && m < p.inicio + p.largo) ?? null; }

  /** El tramo por el que se va o, en una rotonda o a punto de dar la vuelta, el que viene. */
  tramo(m) {
    const desde = this.piezas.indexOf(this.media(m) ?? this.pieza(m));
    return this.piezas.slice(desde).find((p) => p.tipo === 'tramo');
  }

  /** Olvida lo que quedó más de «lejos» metros atrás, para no guardar carreteras de más. */
  olvidar(m, lejos = 500) {
    while (this.piezas.length > 1 && this.piezas[1].inicio < m - lejos) this.piezas.shift();
  }

  pieza(m) { return this.piezas.findLast((p) => m >= p.inicio) ?? this.piezas[0]; }

  /** Como el de Recorrido, y en las coordenadas de la ficha de su pieza. */
  punto(m) {
    const pieza = this.pieza(m);
    const dentro = limitar(m - pieza.inicio, 0, pieza.largo);
    if (pieza.tipo === 'media') return pieza.giro.punto(dentro);
    if (pieza.tipo === 'giro') return { ...pieza.giro.punto(pieza.desde + dentro), s: pieza.giro.s, vuelve: false };
    const s = pieza.vuelve ? pieza.sale - dentro : pieza.sale + dentro;
    return { ...enCarril(pieza.via, s, pieza.vuelve), s, vuelve: pieza.vuelve };
  }

  /** El camino entero visto desde la ficha de una pieza: lo que hace falta para dibujarlo en su mundo. */
  desde({ via, corrida }) {
    const camino = this;
    return {
      via,
      get largo() { return camino.largo; },
      punto(m) {
        const { corrida: suya } = camino.pieza(m);
        return correr(camino.punto(m), suya.x - corrida.x, suya.y - corrida.y, suya.z - corrida.z);
      },
      junto(m, lado, alto = 0) { return Recorrido.prototype.junto.call(this, m, lado, alto); },
    };
  }

  /** Lo mismo que «desde», pero como si en esa media vuelta se siguiera de frente: es por donde siguen los demás. */
  sinVuelta(media) {
    const antes = this.piezas[this.piezas.indexOf(media) - 1];
    const visto = this.desde(antes);
    const punto = (m) => {
      if (m <= media.inicio) return visto.punto(m);
      const s = antes.sale + (antes.vuelve ? -1 : 1) * (Math.min(m, media.entero) - antes.inicio);
      return { ...enCarril(antes.via, s, antes.vuelve), s, vuelve: antes.vuelve };
    };
    return { ...visto, largo: media.entero, punto };
  }
}
