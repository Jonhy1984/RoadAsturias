// Gallo, el vecino pesado: lo que presume y las cuentas pendientes entre los dos. Cada fanfarronada se monta con piezas de
// frases/gallo.js y cifras que van a más cada vez que os veis. Se acuerda de una salida a otra, en este ordenador y con cada persona.
import { RUTAS } from '../mundo/rutas.js';
import { GALLO, HAZANAS, PIEZAS, REMATES } from './frases/gallo.js';
import { PERSONAJES } from './personajes.js';

const CLAVE = 'roadasturias.gallo';
export const CABE = 62; // letras de una viñeta
const RECIENTES = 150; // las últimas que no puede volver a soltar
const NO_SON_PUERTOS = ['Avilés', 'Pravia', 'Bucle de Cangas', 'Arriondas – Cangas de Onís', 'La Encrucijada', 'Ribadesella'];
const VECES = ['dos', 'tres', 'cuatro', 'cinco', 'siete', 'once', 'veinte'];
const NUEVO = { veces: 0, tuyas: 0, suyas: 0, ultima: null, ftp: 304, dichas: [] };

const mayuscula = (t) => t[0].toUpperCase() + t.slice(1);
/** «a el» y «de el» no se dicen. */
const juntando = (t) => t.replace(/\b([Aa]) el /g, '$1l ').replace(/\b([Dd])e el /g, '$1el ');
/** Como se dice al hablar: «la Madera», «el Angliru», «lo de Avilés». */
const deBoca = (nombre) => (/^(La|El|Los) /.test(nombre) ? nombre[0].toLowerCase() + nombre.slice(1) : nombre === 'Bucle de Cangas' ? 'el bucle de Cangas' : /^(Avilés|Pravia)$/.test(nombre) ? `lo de ${nombre}` : nombre);
const LAS_RUTAS = RUTAS.map((r) => deBoca(r.nombre));
const LOS_ALTOS = RUTAS.filter((r) => !NO_SON_PUERTOS.includes(r.nombre)).map((r) => deBoca(r.nombre));
const LOS_PROS = PERSONAJES.filter((p) => p.papel === 'pro').map((p) => p.nombre);

export class Gallo {
  #memoria;
  #azar;
  #almacen;
  #persona;

  /** @param datos {{ memoria, almacen, persona, azar }} memoria: una Memoria; persona(): quién pedalea, que con cada uno tiene su historia */
  constructor({ memoria, almacen = null, persona = () => '', azar = Math.random }) {
    this.#memoria = memoria;
    this.#almacen = almacen;
    this.#persona = persona;
    this.#azar = azar;
  }

  #suelto = {}; // por si no se puede guardar

  /** Lo vuestro: { veces que os habéis visto, tuyas, suyas, ultima: 'tuya' o 'suya', ftp, dichas }. */
  get historia() {
    let todas = this.#suelto;
    try { todas = JSON.parse(this.#almacen?.getItem(CLAVE) ?? 'null') ?? todas; } catch { /* roto: como si fuera nuevo */ }
    return { ...NUEVO, ...todas[this.#persona()] };
  }

  #apuntar(cambios) {
    let todas = this.#suelto;
    try { todas = JSON.parse(this.#almacen?.getItem(CLAVE) ?? 'null') ?? todas; } catch { /* igual */ }
    this.#suelto = { ...todas, [this.#persona()]: { ...this.historia, ...cambios } };
    try { this.#almacen?.setItem(CLAVE, JSON.stringify(this.#suelto)); } catch { /* sin sitio o sin permiso: se sigue igual */ }
  }

  #uno(lista) { return lista[Math.floor(this.#azar() * lista.length)]; }
  #entre(a, b) { return Math.round(a + (b - a) * this.#azar()); }
  /** De su repertorio, sin repetirse. */
  de(que) { return this.#memoria.sacar(`gallo, ${que}`, GALLO[que]); }

  /** Al ponerse a tu lado. Depende de cómo quedó la cosa la última vez. */
  saluda() {
    const { veces, ultima, tuyas, suyas, ftp } = this.historia;
    this.#apuntar({ veces: veces + 1, ftp: ftp + this.#entre(3, 14) });
    if (!veces) return this.#uno(GALLO.presenta);
    const frases = [ultima === 'tuya' ? this.de('rencor') : ultima === 'suya' ? this.de('crecido') : this.de('llega')];
    if (ultima === 'tuya') frases.push(this.de('excusas'));
    else if (tuyas + suyas > 1 && this.#azar() < 0.5) {
      const cual = tuyas > suyas ? 'ganasTu' : tuyas < suyas ? 'ganaEl' : 'empate';
      frases.push(mayuscula(this.de(cual).replaceAll('{tu}', tuyas).replaceAll('{el}', suyas)));
    }
    return frases;
  }

  /** Una fanfarronada y su puntilla. @param velocidad la tuya, en m/s */
  presume(velocidad) {
    const h = this.historia;
    const tema = this.#memoria.sacar('gallo, temas', Object.keys(HAZANAS));
    const { dice, remata } = HAZANAS[tema];
    let frase;
    // Casi siempre vale a la primera; si no cabe o ya la dijo hace poco, otra
    for (let i = 0; i < 40; i += 1) {
      frase = this.#montar(this.#memoria.sacar(`gallo, dice ${tema}`, dice), h, velocidad);
      if (frase.length <= CABE && !h.dichas.includes(frase)) break;
    }
    if (frase.length > CABE) frase = this.de('llega');
    this.#apuntar({ dichas: [...h.dichas, frase].slice(-RECIENTES) });
    return [frase, this.#azar() < 0.3 ? this.#memoria.sacar('gallo, remates', REMATES) : this.#memoria.sacar(`gallo, remata ${tema}`, remata)];
  }

  #montar(plantilla, { veces, ftp }, velocidad) {
    const mas = Math.min(veces, 40); // cada vez más gordas
    const ruta = this.#uno(LAS_RUTAS);
    const alto = this.#uno(LOS_ALTOS);
    const cifras = {
      cuando: () => this.#uno(PIEZAS.cuando), haciendo: () => this.#uno(PIEZAS.haciendo), puesto: () => this.#uno(PIEZAS.puesto), victima: () => this.#uno(PIEZAS.victima), sitio: () => this.#uno(PIEZAS.sitio), facil: () => this.#uno(PIEZAS.facil),
      marcha: () => `${this.#uno(PIEZAS.carrera)} ${this.#uno(PIEZAS.deQue)}`,
      pro: () => this.#uno(LOS_PROS),
      ruta: () => ruta, alto: () => alto, alAlto: () => juntando(`a ${alto}`), delAlto: () => juntando(`de ${alto}`),
      media: () => `${this.#entre(37 + mas, 46 + mas * 1.4)},${this.#entre(1, 9)}`,
      minutos: () => this.#entre(22 - mas * 0.35, 29 - mas * 0.45),
      veces: () => this.#uno(VECES),
      ftp: () => ftp, antes: () => ftp - this.#entre(6, 45),
      vatios: () => this.#entre(90 + mas * 6, 140 + mas * 9) * 10,
      pulso: () => this.#entre(36 - mas * 0.5, 41 - mas * 0.5), kilos: () => this.#entre(58, 66), horas: () => this.#entre(28 + mas * 2, 40 + mas * 4), sueno: () => this.#uno(['tres', 'cuatro', 'dos']), gramos: () => this.#entre(55 - mas, 62 - mas) * 100,
      vas: () => Math.max(1, Math.round(velocidad * 3.6)),
    };
    return juntando(plantilla.replace(/\{(\w+)\}/g, (_, que) => {
      const texto = String(cifras[que[0].toLowerCase() + que.slice(1)]());
      return que[0] === que[0].toLowerCase() ? texto : mayuscula(texto);
    }));
  }

  /** Cómo acabó el pique. @param quien 'tuya', 'suya' o null si ni lo intentaste */
  acaba(quien) {
    const { tuyas, suyas } = this.historia;
    if (quien) this.#apuntar({ ultima: quien, tuyas: tuyas + (quien === 'tuya'), suyas: suyas + (quien === 'suya') });
    return this.de(quien === 'tuya' ? 'leGanaste' : quien === 'suya' ? 'teGane' : 'niCaso');
  }
}
