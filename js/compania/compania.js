// Quién anda por la carretera contigo: cuándo sale cada uno, por dónde va, cuándo habla y cuánto aire te quita. Solo cuentas, sin pantalla.
// Cada uno va a su ritmo comparado con el tuyo, así que hay a quien pasar y quien te pase tanto a 8 por hora como a 50.
import { DICHOS, FRASES } from './frases.js';
import { PERSONAJES } from './personajes.js';

const entre = (x, a, b) => Math.min(b, Math.max(a, x));
const suave = (a, b, x) => { const t = entre((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

const PRIMERO = [20, 40]; // segundos hasta que sale el primero
const DESCANSO = [40, 100]; // y entre uno y otro
const RATO_JUNTOS = [120, 220]; // lo que rueda contigo la grupeta
const CHARLA = [30, 55]; // cada cuánto dice algo la grupeta
const LEJOS = 200; // metros por delante a los que sale o desaparece alguien, si no hay antes una curva que lo tape
const DETRAS = 110; // y por detrás
const PENDIENTE = 4; // % desde el que valen las frases de cuesta
const UN_DICHO = 0.2; // parte de las veces que uno de casa suelta un dicho
/** De cada cien veces, cuántas sale cada papel. */
const TURNOS = { globero: 42, pro: 26, gallo: 17, grupeta: 15 };
/** Metros a la derecha de ti: el globero, pegado al arcén; el que adelanta, por tu izquierda, y más abierto si va ahí tu fantasma. */
const [ARCEN, ADELANTAR, ABIERTO] = [0.9, -1.5, -2.3];
// La grupeta rueda delante, y el primero te deja su rueda: [metros por delante, metros a la derecha]
const FORMACION = [[3.1, 0], [5.4, 0.7], [7.6, -0.1]];

/** Cuánto aire quita ir a rueda: 1 es ir solo. Las mismas cuentas que en el velódromo. */
export function rebufoDe(gente) {
  let mejor = 0;
  for (const { delante, lado } of gente) {
    if (delante < 1 || delante > 10 || Math.abs(lado) > 0.9) continue;
    mejor = Math.max(mejor, 0.33 * Math.exp(-Math.max(0, delante - 2.2) / 4) * (1 - Math.abs(lado) / 0.9));
  }
  return 1 - mejor;
}

export class Compania {
  /** Los que hay ahora: { quien, papel, delante, lado, velocidad, … }. «delante» son los metros que te lleva. */
  gente = [];
  #memoria;
  #azar;
  #decir;
  #espera;
  #ritmo = null; // tu velocidad de los últimos segundos
  #juntos = null; // la grupeta: { llegan: si ya los has cogido, queda, charla, seVan }

  /**
   * @param memoria una Memoria, para no repetirse
   * @param decir(uno, frase) alguien habla
   */
  constructor({ memoria, decir, azar = Math.random }) {
    this.#memoria = memoria;
    this.#decir = decir;
    this.#azar = azar;
    this.#espera = this.#entre(PRIMERO);
  }

  get rebufo() { return rebufoDe(this.gente); }

  #entre([a, b]) { return a + (b - a) * this.#azar(); }

  /** Fuera todos: se ha saltado a otro sitio. */
  vaciar() {
    this.gente = [];
    this.#juntos = null;
    this.#espera = this.#entre(PRIMERO);
  }

  /**
   * @param datos {{ rodado, velocidad, enMarcha, recorrido, conFantasma }} rodado: tu metro del recorrido; conFantasma: si va a tu lado
   */
  avanzar(dt, { rodado, velocidad, enMarcha, recorrido, conFantasma = false }) {
    // Parado o en pausa, los demás siguen a lo que ibas tú
    if (enMarcha && velocidad > 1.2) this.#ritmo = this.#ritmo === null ? velocidad : this.#ritmo + (velocidad - this.#ritmo) * (1 - Math.exp(-dt / 5));
    if (this.#ritmo === null) return;
    const cuesta = recorrido.punto(rodado).pendiente;
    if (enMarcha && velocidad > 1.2) this.#llamar(dt, rodado, recorrido);
    this.#moverGrupeta(dt, enMarcha);
    for (const uno of this.gente) {
      const meta = this.#meta(uno, velocidad);
      uno.velocidad += (meta - uno.velocidad) * (1 - Math.exp(-dt / 0.9));
      uno.metros = Math.max(0, uno.velocidad) * dt;
      uno.delante += uno.metros - velocidad * dt;
      const lado = this.#carril(uno, conFantasma);
      uno.lado += entre(lado - uno.lado, -dt * 0.9, dt * 0.9);
      this.#quizaHable(uno, cuesta);
    }
    this.gente = this.gente.filter((uno) => this.#sigue(uno, rodado, recorrido));
  }

  // ---------- Quién sale ----------

  #llamar(dt, rodado, recorrido) {
    // De uno en uno. Con la grupeta sí puede pasar alguien a toda mecha
    if (this.gente.some((u) => u.papel !== 'grupeta')) return;
    this.#espera -= dt;
    if (this.#espera > 0) return;
    this.#espera = this.#entre(DESCANSO);
    const turnos = Object.entries(TURNOS).filter(([papel]) => !this.#juntos || papel === 'pro' || papel === 'gallo');
    let bola = this.#azar() * turnos.reduce((n, [, t]) => n + t, 0);
    const [papel] = turnos.find(([, t]) => (bola -= t) <= 0) ?? turnos[0];
    const donde = papel === 'pro' || papel === 'gallo' ? -DETRAS : this.#tapado(rodado, recorrido);
    // Al principio y al final de la ruta no hay sitio
    if (rodado + donde < 5 || rodado + donde > recorrido.largo - 60) return;
    if (papel === 'grupeta') {
      this.#juntos = { llegan: false, queda: this.#entre(RATO_JUNTOS), charla: 0 };
      PERSONAJES.filter((p) => p.papel === papel).forEach((quien, i) => this.#poner(quien, donde + FORMACION[i][0], FORMACION[i][1], i));
      return;
    }
    const nombre = this.#memoria.sacar(papel, PERSONAJES.filter((p) => p.papel === papel).map((p) => p.nombre));
    this.#poner(PERSONAJES.find((p) => p.nombre === nombre), donde, papel === 'globero' ? ARCEN : 0);
  }

  #poner(quien, delante, lado, puesto = 0) {
    this.gente.push({ quien, papel: quien.papel, delante, lado, puesto, velocidad: this.#ritmo, metros: 0, reloj: this.#azar() * 9, hablo: false });
  }

  /** Metros por delante a los que ya no se ve la carretera porque da una curva. */
  #tapado(rodado, recorrido) {
    const { rumbo } = recorrido.punto(rodado);
    for (let d = 90; d < LEJOS; d += 15) if (Math.cos(recorrido.punto(rodado + d).rumbo - rumbo) < 0.75) return d + 10;
    return LEJOS;
  }

  #sigue(uno, rodado, recorrido) {
    const sitio = rodado + uno.delante;
    if (sitio < 1 || sitio > recorrido.largo - 1) return false;
    if (uno.delante < -DETRAS - 25) return false;
    const seVa = uno.papel === 'pro' || uno.papel === 'gallo' || uno.seVa;
    return !seVa || uno.delante < 60 || uno.delante < this.#tapado(rodado, recorrido);
  }

  // ---------- Por dónde y a qué va ----------

  #meta(uno, tuya) {
    const { papel, delante } = uno;
    const v = this.#ritmo;
    if (papel === 'globero') return Math.max(0.9, v * (0.55 + 0.2 * suave(60, 15, delante)));
    // A tu altura afloja un poco, para que dé tiempo a leerle
    if (papel === 'pro' || papel === 'gallo') {
      const mucho = papel === 'pro' ? 5 : 3.2;
      return v + mucho - (mucho - (papel === 'pro' ? 2 : 1.4)) * suave(16, 7, Math.abs(delante - 4));
    }
    if (uno.seVa) return v + 3;
    const [hueco] = FORMACION[uno.puesto];
    // Hasta que los coges van más despacio. Después van a lo tuyo, y si paras, te esperan
    return this.#juntos?.llegan ? Math.max(0, tuya + entre((hueco - delante) * 0.5, -2.5, 3)) : Math.max(0.5, v - Math.max(1.1, v * 0.4 * suave(4, 45, delante - hueco)));
  }

  #carril({ papel, delante, puesto }, conFantasma) {
    if (papel === 'globero') return ARCEN;
    if (papel === 'grupeta') return FORMACION[puesto][1];
    // Abierto mientras tenga a alguien a mano, tú o los de la grupeta
    return [0, ...this.gente.filter((u) => u.papel === 'grupeta').map((u) => u.delante)].some((d) => Math.abs(delante - d) < 14) ? (conFantasma ? ABIERTO : ADELANTAR) : 0;
  }

  // ---------- Hablar ----------

  #quizaHable(uno, cuesta) {
    if (uno.hablo || uno.papel === 'grupeta') return;
    if (uno.papel === 'globero' ? uno.delante > 9 || uno.delante < 2 : uno.delante < 0.8) return;
    uno.hablo = true;
    this.#decir(uno, this.#frase(uno, cuesta));
  }

  #frase({ quien, papel }, cuesta) {
    if (papel !== 'pro' && this.#azar() < UN_DICHO) return this.#memoria.sacar('dichos', Object.values(DICHOS).flat());
    const { siempre, cuesta: deCuesta } = FRASES[quien.nombre];
    // Subiendo, la mitad de las veces algo de la cuesta. Cada montón lleva su cuenta
    return cuesta > PENDIENTE && this.#azar() < 0.5 ? this.#memoria.sacar(`${quien.nombre}, cuesta`, deCuesta) : this.#memoria.sacar(quien.nombre, siempre);
  }

  #moverGrupeta(dt, enMarcha) {
    const pena = this.gente.filter((u) => u.papel === 'grupeta');
    if (!pena.length) { this.#juntos = null; return; }
    const j = this.#juntos;
    if (!j.llegan) j.llegan = pena[0].delante < FORMACION[0][0] + 2;
    if (!j.llegan || !enMarcha || j.seVan) return;
    j.queda -= dt;
    j.charla -= dt;
    // Si está pasando otro, callan: que hable quien pasa
    if (j.charla <= 0 && pena.length === this.gente.length) {
      j.charla = this.#entre(CHARLA);
      const uno = pena[Math.floor(this.#azar() * pena.length)];
      this.#decir(uno, this.#frase(uno, 0));
    }
    if (j.queda <= 0) {
      j.seVan = true;
      for (const u of pena) u.seVa = true;
    }
  }

  // ---------- Para el dibujo ----------

  /** Dónde está cada uno y en qué postura. @param seVe(metro) si ese metro del recorrido está en la carretera que se ve */
  colocados(dt, rodado, recorrido, seVe = () => true) {
    const lista = [];
    for (const uno of this.gente) {
      const m = rodado + uno.delante;
      if (m < 0 || m > recorrido.largo || !seVe(m)) continue;
      const p = recorrido.punto(m);
      // En las curvas cerradas y en las rotondas se cierran, para no comerse el bordillo
      const [x, y, z] = recorrido.junto(m, uno.lado * entre(1 - (Math.abs(p.curvatura) - 0.03) * 12, 0.5, 1));
      uno.reloj += dt;
      const deja = p.pendiente < -4;
      const vatios = deja ? 0 : uno.papel === 'pro' ? 320 : 190;
      Object.assign(uno, {
        x, y, z, rumbo: p.rumbo, cuesta: Math.atan(p.pendiente / 100), inclinacion: entre(Math.atan((uno.velocidad ** 2 * p.curvatura) / 9.81), -0.5, 0.5), giro: entre(p.curvatura * 21, -1, 1),
        vatios, cadencia: deja || uno.velocidad < 0.5 ? 0 : 62 + Math.min(uno.papel === 'pro' ? 36 : 24, uno.velocidad * 4), dePie: p.pendiente > 7 && uno.reloj % 24 > 15,
      });
      lista.push(uno);
    }
    return lista;
  }
}
