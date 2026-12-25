// El andarín de La Madera: un paisano mayor que se pasa el día caminando con su mastín. Sale en todas las pasadas, cada vez en un sitio, y siempre saluda.
import * as T from '../../terceros/three.module.min.js';
import { Persona } from '../../dibujo/bromas/gente.js';
import { pintura } from '../../dibujo/juguete.js';
import { boina, bigote, nuca } from '../aficionados-cuerpo.js';
import { Manada } from '../campo/bichos.js';
import { COLOR as C, vara } from '../lugar/formas.js';
import { sirve } from '../pies.js';
import { paseoDe } from './sitios.js';

const [PASO, LADO] = [1.1, 4.9]; // metros por segundo y metros del eje: de cara al tráfico, como manda la norma
const TROZO = 5; // metros entre sitio y sitio en que se mira si se puede andar
const SEGUIDO = 40; // metros que tiene que haber para echar a andar por ahí
const [DELANTE, FUERA, PASADO] = [230, 400, 120]; // sale a más de los primeros; la pasada acaba a los segundos del paseo, y él se va a los últimos de quedar atrás
const MIRADO = 0.4; // segundos
const SALUDA = 55; // metros

/** Los trozos de orilla por los que puede andar: [{ sentido, sitios: [s…] }], con el sentido en el que anda. */
export function orillas(via, casas, [desde, hasta]) {
  const lista = [];
  for (const sentido of [1, -1]) {
    let sitios = [];
    const cerrar = () => { if (sitios.length * TROZO >= SEGUIDO) lista.push({ sentido, sitios }); sitios = []; };
    for (let s = desde; s <= hasta; s += TROZO) {
      const [x, , z] = via.junto(s, -sentido * LADO);
      const bien = sirve(via, s, 4) && !casas.tocan(x, z, 0.9) && via.distancia(x, z, 30) > 4.3 && Math.abs(via.suelo(x, z) - via.punto(s).y) < 1.2;
      if (bien) sitios.push(s); else cerrar();
    }
    cerrar();
  }
  return lista;
}

export class Andarin {
  /** Dónde está: { s, sentido, trozo } o, si no ha salido, null. */
  sitio = null;
  #orillas;
  #paseo;
  #azar;
  #antes = null;
  #va = 0; // hacia dónde rueda el ciclista
  #salio = false; // si ya ha salido en esta pasada

  constructor(orillasSuyas, paseo, azar = Math.random) { Object.assign(this, { paseo }); this.#orillas = orillasSuyas; this.#paseo = paseo; this.#azar = azar; }

  /** @param s el metro por el que va el ciclista, o null si no se sabe */
  mirar(s) {
    if (s === null) return;
    const [desde, hasta] = this.#paseo;
    const antes = this.#antes;
    this.#antes = s;
    // De un salto, o en la primera imagen, no se sabe hacia dónde va
    if (antes === null || Math.abs(s - antes) > 60) { this.#va = 0; this.#salio = false; this.sitio = null; return; }
    if (s !== antes) {
      const va = Math.sign(s - antes);
      if (va !== this.#va) { this.#va = va; if (!this.sitio) this.#salio = false; }
    }
    if (s < desde - FUERA || s > hasta + FUERA) { this.#salio = false; this.sitio = null; return; }
    if (this.sitio && (s - this.sitio.s) * this.#va > PASADO) this.sitio = null;
    if (this.#salio || !this.#va) return;
    // Cualquier sitio de los que quedan por delante, lo bastante lejos para no verle aparecer
    const quedan = this.#orillas.flatMap((trozo) => trozo.sitios.filter((q) => (q - s) * this.#va > DELANTE).map((q) => ({ s: q, sentido: trozo.sentido, trozo })));
    if (!quedan.length) return;
    this.sitio = quedan[Math.floor(this.#azar() * quedan.length)];
    this.#salio = true;
  }

  /** Anda un poco; donde se acaba la orilla, da la vuelta. */
  andar(dt) {
    const { sitio } = this;
    const { sitios } = sitio.trozo;
    sitio.s += sitio.sentido * PASO * dt;
    if (sitio.s <= sitios[0] || sitio.s >= sitios.at(-1)) { sitio.s = Math.min(sitios.at(-1), Math.max(sitios[0], sitio.s)); sitio.sentido *= -1; }
  }
}

/** Una obra más del paisaje: [{ grupo, mover, centro, lejos, andarin }], o nada si la carretera no pasa por allí. */
export function* crearAndarin(via, casas) {
  const paseo = paseoDe(via);
  const suyas = paseo && orillas(via, casas, paseo);
  if (!suyas?.length) return [];
  yield;
  const barniz = pintura(0.4);
  const el = new Persona(barniz, { ropa: '#5f7f9f', bajo: '#5b5247', sonrie: true, gorro: () => [...boina(), ...bigote(), ...nuca()] });
  el.coger(1, [vara([0, -0.88, 0.05], [0, 0.06, 0], 0.02, C.roble), vara([0, 0.06, -0.07], [0, 0.06, 0.07], 0.024, C.roble)], barniz);
  el.grupo.scale.setScalar(1.12);
  yield;
  const mastin = new Manada('mastin', 1, barniz);
  mastin.soltar({ x: 0, z: 0, van: 1 });
  const grupo = new T.Group();
  grupo.add(el.grupo, mastin.grupo);
  const suelo = (x, z) => via.suelo(x, z);
  const andarin = {
    cuentas: new Andarin(suyas, paseo),
    distancia: Infinity,
    /** Dónde está su cabeza, en el mundo. */
    get cabeza() { return this.cuentas.sitio && el.cabeza.localToWorld(new T.Vector3(0, 0.5, 0)); },
  };
  let falta = 0;
  let estrenado = false;
  grupo.traverse((o) => { if (o.isMesh) { o.frustumCulled = false; o.onAfterRender = () => { estrenado = true; }; } });
  function mover(dt, ciclista) {
    const { cuentas } = andarin;
    falta -= dt;
    if (falta <= 0) {
      falta = MIRADO;
      const { d, i } = via.linea.mirar(ciclista.x, ciclista.z, 30, via.alturas);
      cuentas.mirar(d < 12 && i < via.ficha.x.length ? i * via.paso : null);
    }
    const { sitio } = cuentas;
    grupo.visible = Boolean(sitio) || !estrenado;
    andarin.distancia = Infinity;
    if (!sitio) return;
    cuentas.andar(dt);
    const orilla = -sitio.trozo.sentido;
    const [x, , z] = via.junto(sitio.s, orilla * LADO);
    const rumbo = via.punto(sitio.s).rumbo + (sitio.sentido > 0 ? 0 : Math.PI);
    el.grupo.position.set(x, suelo(x, z), z);
    andarin.distancia = el.grupo.position.distanceTo(ciclista);
    const saluda = andarin.distancia < SALUDA;
    el.grupo.rotation.y = rumbo;
    el.mover(dt, { anda: PASO, saluda });
    // Al saludar mira a quien pasa
    const mira = saluda ? Math.atan2(ciclista.x - x, ciclista.z - z) - rumbo : 0;
    const meta = Math.max(-1.3, Math.min(1.3, Math.atan2(Math.sin(mira), Math.cos(mira))));
    el.cabeza.rotation.y += (meta - el.cabeza.rotation.y) * (1 - Math.exp(-dt * 6));
    // El mastín, medio cuerpo por delante y por la parte de fuera
    const [mx, , mz] = via.junto(sitio.s + sitio.sentido * 0.9, orilla * (LADO + 1.05));
    mastin.mover(dt, ciclista, suelo, { x: mx, z: mz, rumbo, ritmo: PASO });
  }
  return [{ grupo, mover, centro: new T.Vector3(), lejos: Infinity, andarin }];
}
