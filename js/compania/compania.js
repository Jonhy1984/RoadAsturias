// Quién anda por la carretera contigo: cuándo sale cada uno, por dónde va, cuándo habla y cuánto aire te quita. Solo cuentas, sin pantalla.
// Cada uno va a su ritmo comparado con el tuyo, así que hay a quien pasar y quien te pase tanto a 8 por hora como a 50.
import { vistoDesde } from '../mundo/salto.js';
import { loQueDura } from '../ruta/vineta.js';
import { AHORA, DICHOS, ESCAPADO, FRASES, PELOTON, REGALOS, RESPUESTAS } from './frases.js';
import { Gallo } from './gallo.js';
import { Cita } from './cita.js';
import { PERSONAJES } from './personajes.js';
import { DE_VISITA, Visitas } from './visitas.js';

const entre = (x, a, b) => Math.min(b, Math.max(a, x));
const suave = (a, b, x) => { const t = entre((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

const PRIMERO = [60, 120]; // segundos hasta que sale el primero
const DESCANSO = [210, 390]; // y entre uno y otro
const RATO_JUNTOS = [120, 220]; // lo que rueda contigo una grupeta
const CHARLA = [40, 70]; // cada cuánto dice algo la grupeta
const LEJOS = 200; // metros por delante a los que sale o desaparece alguien, si no hay antes una curva que lo tape
const CERCA = 120; // y subiendo despacio, que si no se tarda un siglo en llegar a él
const DETRAS = 110; // y por detrás
const PENDIENTE = 4; // % desde el que valen las frases de cuesta
const UN_DICHO = 0.12; // parte de las veces que uno de casa suelta un dicho
// Según tu esfuerzo. PRISA: por zonas, de la 0 (no se sabe) a la 7, lo deprisa que pasa el tiempo entre uno y otro, y entre frase y frase
const PRISA = [1, 1.3, 1.1, 0.8, 0.45, 0.25, 0.2, 0.2];
const A_TONO = { recupera: 0.6, suave: 0.3, fuerte: 0.6 }; // parte de las veces que hablan de cómo vas. A tope, siempre
const A_TOPE_SALEN = ['pro', 'gallo', 'globero', 'parado', 'frente']; // a tope no se está para compañía larga
const A_DOS = 0.4; // y de las que en la grupeta se contestan
/** De cada cien veces, cuántas sale cada papel. La «fuga» es un pro escapado y, detrás, su pelotón; los de «frente» vienen por el otro carril. */
const TURNOS = { globero: 25, pro: 19, gallo: 11, grupeta: 11, parado: 9, tandem: 5, fuga: 6, frente: 14 };
const SOLOS = ['globero', 'pro', 'gallo', 'fuga', 'frente'];
const POR_DETRAS = ['pro', 'gallo', 'fuga'];
const PASA = ['pro', 'gallo', 'peloton', 'regala', ...DE_VISITA];
// En las salidas largas, alguien te trae de comer: segundos pedaleados hasta el primero, y los que pasan hasta el siguiente
const [HAMBRE, OTRO_REGALO] = [3600, [1500, 2400]];
const A_TU_LADO = 1; // metros que te lleva mientras te lo da
/** Metros a la derecha de ti: el globero, pegado al arcén; el que adelanta, por tu izquierda, y más abierto si va ahí tu fantasma. */
const [ARCEN, ADELANTAR, ABIERTO] = [0.9, -1.5, -2.3];
const CUNETA = 1.5; // el que está parado, al borde del asfalto
// La grupeta rueda delante, y el primero te deja su rueda: [metros por delante, metros a la derecha]
const FORMACION = [[3.1, 0], [5.4, 0.7], [7.6, -0.1], [9.8, 0.7]];
const EL_TANDEM = { hueco: 5.5, entre: 0.85 }; // a cuánto va de ti mientras discuten, y del uno al otro
// Los que vienen de frente, por su derecha: metros a los que quedan de ti, los que se llevan entre ellos y desde dónde saludan
const EL_OTRO_CARRIL = -3.8;
const [EN_FILA, SALUDAN] = [3.2, [34, 3]];
// Segundos que necesita cada uno, desde que sale hasta que acaba de hablar, sin contar los que hay que ir a alcanzar
const TARDA = { pro: 45, gallo: 55, fuga: 60, grupeta: 90, regala: 60, parado: 12, globero: 15, tandem: 45, frente: 5 };
const SE_DESPIDEN = 25; // segundos antes de un cruce a los que se va la grupeta
const DESPUES = [20, 70]; // el que no ha cabido antes de un cruce sale este rato después, y no nada más pasarlo
const PERSIGUEN = 45; // metros que le saca el escapado al pelotón
const DEL_PELOTON = 6;
const [FILA, AL_LADO] = [2.4, 0.85]; // el pelotón pasa de dos en dos

/** Cuánto aire quita ir a rueda: 1 es ir solo. Las mismas cuentas que en el velódromo. */
export function rebufoDe(gente) {
  let mejor = 0;
  for (const { delante, lado } of gente) {
    if (delante < 1 || delante > 10 || Math.abs(lado) > 0.9) continue;
    mejor = Math.max(mejor, 0.33 * Math.exp(-Math.max(0, delante - 2.2) / 4) * (1 - Math.abs(lado) / 0.9));
  }
  return 1 - mejor;
}

/** Si en ese metro hay sitio en la cuneta: ni curva, ni puente, ni rotonda. */
function sePara(recorrido, m) {
  const { via } = recorrido;
  if ([-12, 0, 12].some((d) => Math.abs(recorrido.punto(m + d).curvatura) > 0.012)) return false;
  const { s } = recorrido.punto(m);
  return !via || !(via.enPuente(s, 12) || via.rotondas.some(({ s: [a, b] }) => s > a - 50 && s < b + 50) || (via.saltoEn && Math.abs(s - via.saltoEn) < 50));
}

/** Si de ahí a «lejos» metros el otro carril está libre: ni rotondas, ni curvas de herradura, ni cambios de carretera. */
function vaDerecho(recorrido, m, lejos) {
  const { via } = recorrido;
  for (let d = -45; d <= lejos; d += 15) {
    if (m + d < 0) continue;
    if (Math.abs(recorrido.punto(m + d).curvatura) > 0.045) return false;
    const { s } = recorrido.punto(m + d);
    if (via && (via.rotondas.some(({ s: [a, b] }) => s > a - 25 && s < b + 25) || (via.saltoEn && Math.abs(s - via.saltoEn) < 50))) return false;
  }
  return true;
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
  #esfuerzo = null;
  #avisado = false;
  #pedaleado = 0;
  #cuesta = 0;
  #regalo = HAMBRE; // a los cuántos segundos pedaleados toca
  #visitas; // Gallo y los famosos
  #cita; // quien te espera en la cuneta
  /** Quién puede salir en la carretera que se ve. Con «solos», únicamente quien pasa o se cruza: ni grupos, ni parados, ni visitas. */
  vale = () => true;
  solos = false;
  #charla = []; // lo que falta por decir de una conversación: { uno, frase, falta }

  /**
   * @param memoria una Memoria, para no repetirse
   * @param decir(uno, frase) alguien habla
   * @param enCasa() con quién vive quien rueda: { nombre, muneco }, o null
   * @param gallo el vecino, con lo que recuerda de ti. Sin él, uno que acaba de llegar
   */
  constructor({ memoria, decir, azar = Math.random, enCasa = () => null, gallo = new Gallo({ memoria, azar }) }) {
    this.#memoria = memoria;
    this.#decir = decir;
    this.#azar = azar;
    this.#espera = this.#entre(PRIMERO);
    this.#visitas = new Visitas({ memoria, azar, decir, gallo });
    this.#cita = new Cita({ memoria, enCasa });
  }

  get rebufo() { return rebufoDe(this.gente); }

  get #prisa() { return PRISA[this.#esfuerzo?.zona ?? 0]; }

  #entre([a, b]) { return a + (b - a) * this.#azar(); }

  /** Fuera todos: se ha saltado a otro sitio. */
  vaciar() {
    this.gente = [];
    this.#juntos = null;
    this.#charla = [];
    this.#cita.olvidar();
    this.#espera = this.#entre(PRIMERO);
  }

  /**
   * @param datos {{ rodado, velocidad, enMarcha, recorrido, conFantasma, cerrado, esfuerzo, pedaleado, margen }} rodado: tu metro del recorrido; conFantasma: si va a tu lado; cerrado: que no salga nadie más por ahora y que callen los que hablan a tu lado; esfuerzo: un Esfuerzo; pedaleado: segundos de pedaleo de esta salida; margen: segundos hasta un cruce, y 0 si se está en él: ahí no sale ni habla nadie (tranquilo.js)
   */
  avanzar(dt, { rodado, velocidad, enMarcha, recorrido, conFantasma = false, cerrado = false, esfuerzo = null, pedaleado = 0, margen = Infinity }) {
    this.#esfuerzo = esfuerzo;
    if (pedaleado < this.#pedaleado) { // otra salida
      this.#regalo = HAMBRE;
      this.#visitas.empezar();
    }
    this.#pedaleado = pedaleado;
    // Parado o en pausa, los demás siguen a lo que ibas tú
    if (enMarcha && velocidad > 1.2) this.#ritmo = this.#ritmo === null ? velocidad : this.#ritmo + (velocidad - this.#ritmo) * (1 - Math.exp(-dt / 5));
    if (this.#ritmo === null) return;
    const cuesta = recorrido.punto(rodado).pendiente;
    this.#cuesta = cuesta;
    // En un cruce se paran los relojes: así lo que tocaba espera, y luego no viene todo junto
    const enCruce = margen <= 0;
    if (enCruce) this.#callar();
    if (enMarcha && velocidad > 1.2 && !enCruce) this.#visitas.rodar(dt);
    const { sale, reserva } = this.solos ? {} : this.#cita.mirar(rodado, recorrido);
    if (sale) {
      this.#poner(sale.quien, sale.delante, CUNETA, { nombre: sale.nombre, velocidad: 0 });
      this.#espera = this.#entre(DESCANSO); // cuenta como un encuentro más
    }
    if (enMarcha && velocidad > 1.2 && !cerrado && !reserva && !enCruce) this.#llamar(dt, rodado, recorrido, margen);
    if (enMarcha && !enCruce) this.#avisar();
    this.#moverGrupeta(dt, enMarcha, cuesta, margen);
    this.#seguirCharla(dt);
    for (const uno of this.gente) {
      const meta = this.#meta(uno, velocidad);
      uno.velocidad += (meta - uno.velocidad) * (1 - Math.exp(-dt / 0.9));
      uno.metros = Math.max(0, uno.velocidad) * dt;
      uno.delante += (uno.papel === 'frente' ? -uno.metros : uno.metros) - velocidad * dt;
      const lado = this.#carril(uno, conFantasma);
      uno.lado += entre(lado - uno.lado, -dt * 0.9, dt * 0.9);
      if (DE_VISITA.includes(uno.papel)) this.#visitas.avanzar(dt, uno, { rodado, velocidad, ritmo: this.#ritmo, enMarcha, callado: cerrado, enCruce, recorrido, conFantasma, esfuerzo, pedaleado });
      else if (uno.papel === 'regala') this.#regalar(uno, enCruce);
      else if (!enCruce) this.#quizaHable(uno, cuesta, velocidad);
    }
    this.gente = this.gente.filter((uno) => this.#sigue(uno, rodado, recorrido));
  }

  // ---------- Quién sale ----------

  #llamar(dt, rodado, recorrido, margen) {
    // De uno en uno. Con la grupeta sí puede pasar alguien a toda mecha
    if (this.gente.some((u) => u.papel !== 'grupeta')) return;
    if (!this.solos && !this.gente.length && !this.#esfuerzo?.yaViene && rodado > DETRAS + 5 && rodado < recorrido.largo - 300) {
      const visita = this.#visitas.toca(this.#esfuerzo, margen);
      if (visita) { this.#poner(visita, -DETRAS, 0); return; }
    }
    this.#espera -= dt * this.#prisa;
    if (this.#espera > 0 || this.#esfuerzo?.yaViene) return;
    const cabe = (papel) => this.#loQueTarda(papel, rodado, recorrido) < margen;
    if (!this.solos && this.#tocaRegalo && rodado > DETRAS + 5 && cabe('regala')) { this.#espera = this.#entre(DESCANSO); this.#sacarRegalo(); return; }
    const turnos = Object.entries(TURNOS).filter(([papel]) => cabe(papel) && (!this.solos || SOLOS.includes(papel)) && (!this.#juntos || papel === 'pro' || papel === 'gallo') && (!this.#esfuerzo?.aTope || A_TOPE_SALEN.includes(papel)));
    this.#espera = this.#entre(turnos.length ? DESCANSO : DESPUES);
    if (!turnos.length) return;
    let bola = this.#azar() * turnos.reduce((n, [, t]) => n + t, 0);
    const [papel] = turnos.find(([, t]) => (bola -= t) <= 0) ?? turnos[0];
    const porDetras = POR_DETRAS.includes(papel);
    const donde = porDetras ? -DETRAS : this.#tapado(rodado, recorrido);
    // Al principio y al final de la ruta no hay sitio
    if (rodado + donde - (papel === 'fuga' ? PERSIGUEN + 10 : 0) < 5 || rodado + donde > recorrido.largo - 60) return;
    if (papel === 'grupeta') this.#sacarGrupeta(donde);
    else if (papel === 'tandem') this.#sacarTandem(donde);
    else if (papel === 'fuga') this.#sacarFuga();
    else if (papel === 'parado') {
      if (!sePara(recorrido, rodado + donde)) { this.#espera = 1; return; } // ahí no cabe: se mira un poco más adelante
      this.#poner(this.#sacar(papel), donde, CUNETA).velocidad = 0;
    } else if (papel === 'frente') {
      if (!vaDerecho(recorrido, rodado, donde + 12)) { this.#espera = 2; return; }
      this.#sacarDeFrente(donde);
    } else this.#poner(this.#sacar(papel), donde, papel === 'globero' ? ARCEN : 0);
  }

  /** Segundos desde que sale hasta que te deja en paz. A los que van por delante, además, hay que alcanzarlos. */
  #loQueTarda(papel, rodado, recorrido) {
    if (POR_DETRAS.includes(papel) || papel === 'regala') return TARDA[papel];
    const v = this.#ritmo;
    const seAcerca = { parado: v, frente: v + 2.4, grupeta: Math.max(1.1, v * 0.4) }[papel] ?? v * 0.35;
    return TARDA[papel] + this.#tapado(rodado, recorrido) / seAcerca;
  }

  /** Uno de ese papel que lleve tiempo sin salir. */
  #sacar(papel) {
    const nombre = this.#memoria.sacar(papel, PERSONAJES.filter((p) => p.papel === papel && this.vale(p)).map((p) => p.nombre));
    return PERSONAJES.find((p) => p.nombre === nombre);
  }

  #sacarGrupeta(donde) {
    const grupo = this.#memoria.sacar('grupetas', [...new Set(PERSONAJES.map((p) => p.grupo).filter(Boolean))]);
    this.#juntos = { llegan: false, queda: this.#entre(RATO_JUNTOS), charla: 0 };
    PERSONAJES.filter((p) => p.grupo === grupo).forEach((quien, i) => this.#poner(quien, donde + FORMACION[i][0], FORMACION[i][1], { puesto: i }));
  }

  #sacarTandem(donde) {
    const [delante, detras] = PERSONAJES.filter((p) => p.papel === 'tandem').map((quien, i) => this.#poner(quien, donde - i * EL_TANDEM.entre, ARCEN));
    // Las mismas bielas: pedalean a la vez
    detras.reloj = delante.reloj;
    delante.pareja = detras;
    detras.llevado = delante;
  }

  /** Uno, dos o tres que vienen por el otro carril y saludan al cruzarse. No dicen nada: a esa velocidad no daría tiempo a leerlo. */
  #sacarDeFrente(donde) {
    const cuantos = 1 + Math.floor(this.#azar() ** 1.6 * 3);
    for (let i = 0; i < cuantos; i += 1) {
      const nombre = this.#memoria.sacar('de frente', PERSONAJES.filter((p) => ['pro', 'gallo', 'globero'].includes(p.papel) && this.vale(p)).map((p) => p.nombre));
      this.#poner(PERSONAJES.find((p) => p.nombre === nombre), donde + i * EN_FILA, EL_OTRO_CARRIL, { papel: 'frente', puesto: i, hablo: true, velocidad: this.#deFrente(0) });
    }
  }

  /** A lo que baja o sube el que viene: lo que para ti es cuesta arriba, para él es cuesta abajo. */
  #deFrente(cuesta) { return entre(7.5 + cuesta * 0.75, 2.4, 14); }

  /** Con la boca llena no se hacen series: solo yendo suave si hay entreno, y nunca en lo fuerte. */
  get #tocaRegalo() {
    const e = this.#esfuerzo;
    return this.#pedaleado >= this.#regalo && !this.#juntos && !e?.fuerte && !e?.cambia && (!e?.conEntreno || e.suave);
  }

  #sacarRegalo() {
    this.#regalo = this.#pedaleado + this.#entre(OTRO_REGALO);
    const nombre = this.#memoria.sacar('regalan', PERSONAJES.filter((p) => ['pro', 'gallo', 'globero'].includes(p.papel)).map((p) => p.nombre));
    this.#poner(PERSONAJES.find((p) => p.nombre === nombre), -DETRAS, 0, { papel: 'regala', da: this.#memoria.sacar('regalos', Object.keys(REGALOS)) });
  }

  /** Se pone a tu lado, te lo ofrece, te lo da y se va. */
  #regalar(uno, enCruce) {
    if (enCruce) { uno.da = null; uno.seVa = true; }
    if (uno.seVa || !uno.junto) {
      if (!uno.seVa && !uno.junto && Math.abs(uno.delante - A_TU_LADO) < 0.6) {
        uno.junto = uno.hablo = true;
        const lista = REGALOS[uno.da];
        const primera = this.#memoria.sacar(`regalo, ${uno.da}`, lista.map(([ofrece]) => ofrece));
        const luego = loQueDura(primera) + 0.3;
        const segunda = lista.find(([ofrece]) => ofrece === primera)[1];
        this.#charla = [{ uno, frase: primera, falta: 0 }, { uno, frase: segunda, falta: luego }, { falta: luego + loQueDura(segunda) }];
      }
      return;
    }
    if (this.#charla.length < 2) uno.da = null; // ya lo tienes tú
    if (!this.#charla.length || this.#esfuerzo?.fuerte) {
      this.#callar();
      uno.da = null;
      uno.seVa = true;
    }
  }

  #sacarFuga() {
    this.#poner(this.#sacar('pro'), -DETRAS, 0, { escapado: true });
    const jefe = -DETRAS - PERSIGUEN;
    for (let i = 0; i < DEL_PELOTON; i += 1) {
      this.#poner(this.#sacar('pro'), jefe - Math.floor(i / 2) * FILA, ADELANTAR - (i % 2) * AL_LADO, { papel: 'peloton', puesto: i, corre: (i % 2) * AL_LADO });
    }
  }

  #poner(quien, delante, lado, mas = {}) {
    const uno = { quien, papel: quien.papel, delante, lado, puesto: 0, velocidad: this.#ritmo, metros: 0, reloj: this.#azar() * 9, hablo: false, ...mas };
    this.gente.push(uno);
    return uno;
  }

  /** Metros por delante a los que ya no se ve la carretera porque da una curva. */
  #tapado(rodado, recorrido) {
    const { rumbo } = recorrido.punto(rodado);
    const tope = entre(this.#ritmo * 25, CERCA, LEJOS);
    for (let d = 90; d < tope; d += 15) if (Math.cos(recorrido.punto(rodado + d).rumbo - rumbo) < 0.75) return d + 10;
    return tope;
  }

  #sigue(uno, rodado, recorrido) {
    const sitio = rodado + uno.delante;
    if (sitio < 1 || sitio > recorrido.largo - 1) return false;
    if (uno.delante < -DETRAS - PERSIGUEN - 25) return false;
    // Al que ya has dejado atrás no hace falta seguirle
    if (uno.delante < -40 && !PASA.includes(uno.papel) && uno.papel !== 'grupeta') return false;
    const seVa = PASA.includes(uno.papel) || uno.seVa;
    return !seVa || uno.delante < 60 || uno.delante < this.#tapado(rodado, recorrido);
  }

  // ---------- Por dónde y a qué va ----------

  #meta(uno, tuya) {
    const { papel, delante } = uno;
    const v = this.#ritmo;
    if (papel === 'parado' || papel === 'casa') return 0;
    if (papel === 'frente') return this.#deFrente(this.#cuesta);
    if (papel === 'globero') return Math.max(0.9, v * (0.55 + 0.2 * suave(60, 15, delante)));
    if (papel === 'tandem') {
      const { llevado = uno } = uno;
      // Mientras discuten van a lo tuyo, para que no te lo pierdas. Luego se quedan
      if (llevado.discuten) return Math.max(0, tuya + entre((EL_TANDEM.hueco - llevado.delante) * 0.5, -2.5, 2.5));
      return Math.max(0.9, v * (0.55 + 0.2 * suave(60, 15, llevado.delante)));
    }
    if (DE_VISITA.includes(papel)) return this.#visitas.meta(uno, tuya, v);
    if (papel === 'regala') {
      if (uno.seVa) return v + 3.5;
      return uno.junto || Math.abs(delante - A_TU_LADO) < 6 ? Math.max(0, tuya + entre((A_TU_LADO - delante) * 0.6, -2.5, 2.5)) : v + 4.5;
    }
    if (papel === 'peloton') {
      // Todos a la vez, según por dónde vaya el primero: así no se amontonan
      const jefe = this.gente.find((u) => u.papel === papel).delante;
      return v + 5 - 2.4 * suave(20, 9, Math.abs(jefe - 5));
    }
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

  #carril({ papel, delante, puesto, corre }, conFantasma) {
    if (papel === 'parado' || papel === 'casa') return CUNETA;
    if (papel === 'frente') return EL_OTRO_CARRIL;
    if (papel === 'globero' || papel === 'tandem') return ARCEN;
    // El pelotón no se cierra hasta haber pasado entero
    if (papel === 'peloton') return (conFantasma ? ABIERTO : ADELANTAR) - corre;
    if (papel === 'grupeta') return FORMACION[puesto][1];
    // Abierto mientras tenga a alguien a mano, tú o los de la grupeta
    return [0, ...this.gente.filter((u) => u.papel === 'grupeta').map((u) => u.delante)].some((d) => Math.abs(delante - d) < 14) ? (conFantasma ? ABIERTO : ADELANTAR) : 0;
  }

  // ---------- Hablar ----------

  #quizaHable(uno, cuesta, velocidad) {
    const { papel, delante } = uno;
    if (uno.hablo || papel === 'grupeta' || uno.llevado) return;
    if (papel === 'peloton') {
      // Solo el primero y el último
      if (![0, DEL_PELOTON - 1].includes(uno.puesto) || delante < 0.8) return;
      const cuales = uno.puesto ? 'ultimo' : 'primero';
      uno.hablo = true;
      this.#decir(uno, this.#memoria.sacar(`pelotón, ${cuales}`, PELOTON[cuales]));
      return;
    }
    if (papel === 'tandem') {
      if (delante > EL_TANDEM.hueco + 3) return;
      uno.hablo = true;
      if (this.#esfuerzo?.aTope) return;
      uno.discuten = true;
      this.#conversar([uno, uno.pareja], 'tandem');
      return;
    }
    // Al parado se le ve de lejos: habla con tiempo para leerle antes de pasar
    if (papel === 'parado' || papel === 'casa') { if (delante > entre(velocidad * 5, 8, 45)) return; }
    else if (papel === 'globero' ? delante > 9 || delante < 2 : delante < 0.8) return;
    uno.hablo = true;
    this.#decir(uno, uno.escapado ? this.#memoria.sacar('escapado', ESCAPADO) : this.#frase(uno, cuesta));
  }

  /** A lo que toca: { recupera, suave, fuerte } o null. */
  get #tono() {
    const e = this.#esfuerzo;
    return !e ? null : e.recupera ? 'recupera' : e.fuerte ? 'fuerte' : e.suave ? 'suave' : null;
  }

  #frase({ quien, papel }, cuesta) {
    const tono = this.#tono;
    if (papel === 'casa') return this.#cita.frase(tono === 'fuerte');
    if (tono && (this.#esfuerzo.aTope || this.#azar() < A_TONO[tono])) {
      const quienes = papel === 'pro' ? 'pros' : papel === 'parado' && tono === 'fuerte' ? 'parados' : 'casa';
      return this.#memoria.sacar(`ahora, ${tono}, ${quienes}`, AHORA[tono][quienes]);
    }
    if (papel !== 'pro' && this.#azar() < UN_DICHO) return this.#memoria.sacar('dichos', Object.values(DICHOS).flat());
    const { siempre, cuesta: deCuesta } = FRASES[quien.nombre];
    // Subiendo, la mitad de las veces algo de la cuesta. Cada montón lleva su cuenta
    return cuesta > PENDIENTE && this.#azar() < 0.5 ? this.#memoria.sacar(`${quien.nombre}, cuesta`, deCuesta) : this.#memoria.sacar(quien.nombre, siempre);
  }

  /** Con entreno, si va alguien cerca, avisa de que llega lo fuerte. Una vez por tramo. */
  #avisar() {
    if (!this.#esfuerzo?.yaViene) { this.#avisado = false; return; }
    if (this.#avisado) return;
    const uno = this.gente.find((u) => ['grupeta', 'globero', 'gallo', 'tandem'].includes(u.papel) && u.delante > 2 && u.delante < 11);
    if (!uno) return;
    this.#avisado = uno.hablo = true;
    this.#callar();
    this.#decir(uno, this.#memoria.sacar('ya viene', AHORA.yaViene));
  }

  /** Corta la conversación a medias. */
  #callar() {
    this.#charla = [];
    for (const u of this.gente) u.discuten = false;
  }

  /** Uno dice algo y otro le contesta. @param gente los que pueden hablar */
  #conversar(gente, cual) {
    const lista = RESPUESTAS[cual];
    const empieza = this.#memoria.sacar(`a dos, ${cual}`, lista.map(([[, frase]]) => frase));
    let falta = 0;
    this.#charla = lista.find(([[, frase]]) => frase === empieza).map(([nombre, frase]) => {
      const linea = { uno: gente.find((u) => u.quien.nombre.startsWith(nombre)), frase, falta };
      falta += loQueDura(frase) + 0.3;
      return linea;
    });
    this.#charla.push({ falta }); // cuando se acaba de leer la última
  }

  #seguirCharla(dt) {
    if (this.#esfuerzo?.aTope && this.#charla.length) this.#callar(); // a tope nadie sigue una conversación
    for (const linea of this.#charla) linea.falta -= dt;
    while (this.#charla[0]?.falta <= 0) {
      const { uno, frase } = this.#charla.shift();
      if (uno && this.gente.includes(uno)) this.#decir(uno, frase);
      if (!this.#charla.length) for (const u of this.gente) u.discuten = false;
    }
  }

  #moverGrupeta(dt, enMarcha, cuesta, margen) {
    const pena = this.gente.filter((u) => u.papel === 'grupeta');
    if (!pena.length) { this.#juntos = null; return; }
    const j = this.#juntos;
    if (!j.llegan) j.llegan = pena[0].delante < FORMACION[0][0] + 2;
    if (!enMarcha || j.seVan) return;
    // Llega un cruce: te dejan solo para que elijas, alcanzados o no
    if (margen < SE_DESPIDEN) { j.queda = 0; j.llegan = true; }
    if (!j.llegan) return;
    j.queda -= dt;
    j.charla -= dt * this.#prisa;
    // Si está pasando otro, callan: que hable quien pasa
    if (j.charla <= 0 && j.queda > 0 && !this.#charla.length && pena.length === this.gente.length) {
      j.charla = this.#entre(CHARLA);
      if (!this.#esfuerzo?.fuerte && this.#azar() < A_DOS) this.#conversar(pena, pena[0].quien.grupo);
      else {
        const uno = pena[Math.floor(this.#azar() * pena.length)];
        this.#decir(uno, this.#frase(uno, cuesta));
      }
    }
    if (j.queda <= 0 && !this.#charla.length) {
      j.seVan = true;
      for (const u of pena) u.seVa = true;
    }
  }

  // ---------- Para el dibujo ----------

  /** Dónde está cada uno y en qué postura. @param seVe(metro) si ese metro del recorrido está en la carretera que se ve */
  colocados(dt, rodado, camino, seVe = () => true) {
    const recorrido = vistoDesde(camino, rodado);
    const lista = [];
    for (const uno of this.gente) {
      const m = rodado + uno.delante;
      if (m < 0 || m > recorrido.largo || !seVe(m)) continue;
      const p = recorrido.punto(m);
      if (uno.papel === 'frente') { lista.push(this.#colocarDeFrente(dt, uno, p, recorrido.junto(m, uno.lado))); continue; }
      // En las curvas cerradas y en las rotondas se cierran, para no comerse el bordillo
      const [x, y, z] = recorrido.junto(m, uno.lado * entre(1 - (Math.abs(p.curvatura) - 0.03) * 12, 0.5, 1));
      uno.reloj += dt;
      const deja = p.pendiente < -4 || uno.papel === 'parado' || uno.papel === 'casa';
      const fuerte = ['pro', 'peloton', 'regala', 'famoso'].includes(uno.papel) || Boolean(uno.pique);
      const vatios = deja ? 0 : fuerte ? 320 : 190;
      Object.assign(uno, {
        x, y, z, rumbo: p.rumbo, cuesta: Math.atan(p.pendiente / 100), inclinacion: entre(Math.atan((uno.velocidad ** 2 * p.curvatura) / 9.81), -0.5, 0.5), giro: entre(p.curvatura * 21, -1, 1),
        vatios, cadencia: deja || uno.velocidad < 0.5 ? 0 : 62 + Math.min(fuerte ? 36 : 24, uno.velocidad * 4), dePie: !deja && p.pendiente > 7 && uno.reloj % 24 > 15,
      });
      lista.push(uno);
    }
    return lista;
  }

  /** El que viene de frente ve la carretera al revés. */
  #colocarDeFrente(dt, uno, { rumbo, pendiente, curvatura }, [x, y, z]) {
    uno.reloj += dt;
    const deja = pendiente > 4;
    const [lejos, cerca] = SALUDAN;
    // Levanta la mano al verte, uno detrás de otro
    const meta = uno.delante < lejos - uno.puesto * 4 && uno.delante > cerca ? 1 : 0;
    uno.saluda = (uno.saluda ?? 0) + (meta - (uno.saluda ?? 0)) * (1 - Math.exp(-dt * 7));
    return Object.assign(uno, {
      x, y, z, rumbo: rumbo + Math.PI, cuesta: -Math.atan(pendiente / 100), inclinacion: entre(-Math.atan((uno.velocidad ** 2 * curvatura) / 9.81), -0.5, 0.5), giro: entre(-curvatura * 21, -1, 1),
      vatios: deja ? 0 : 200, cadencia: deja ? 0 : 62 + Math.min(26, uno.velocidad * 4), dePie: false,
    });
  }
}
