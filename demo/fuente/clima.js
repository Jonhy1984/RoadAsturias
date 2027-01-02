// El tiempo del juego: según lo alto que esté el sol, las nubes, la lluvia, la nieve y la niebla, pone la luz, el cielo, el suelo y lo que cae.
// Todo son números que se mezclan, así que se pasa de una cosa a otra poco a poco y sin volver a montar nada. Las sombras quietas se quedan donde estaban al empezar.
import * as T from '../../js/terceros/three.module.min.js';
import { LUCES } from './natural.js';

const { lerp, smoothstep: suave } = T.MathUtils;
const CADA = 0.2; // segundos entre retoques
const RETRATO = { cada: 20, cambia: 0.12 }; // las fotos de los árboles lejanos: cada cuánto se pueden repetir, y desde qué cambio de luz
export const FAROLES = 6;
const [LEJOS, CERCA] = [95, 62]; // metros entre los que una farola va entrando

const luz = (c, k) => { const t = new T.Color(c).multiplyScalar(k / Math.PI); return [t.r, t.g, t.b]; };
const color = (c) => { const t = new T.Color(c); return [t.r, t.g, t.b]; };
const mezcla = (a, b, t) => (Array.isArray(a) ? a.map((v, k) => lerp(v, b[k], t)) : lerp(a, b, t));
const medio = (c) => c[0] * 0.3 + c[1] * 0.55 + c[2] * 0.15;

/** La luz según lo alto que va el sol, en radianes: de noche cerrada a pleno día. El día lo pone cada sitio. */
function escalones(dia) {
  const de = ({ sol, cielo, suelo, niebla, aire, deCielo, color: c, encendido, expone = 1, estrellas = 0 }) => ({ sol: luz(...sol), cielo: luz(...cielo), suelo: luz(...suelo), niebla: color(niebla), aire: aire[0], aireSol: aire[1], deCielo, sombras: c.sombras, luces: c.luces, contraste: c.contraste, encendido, expone, estrellas });
  return [
    [-0.14, de({ sol: ['#a9c2f0', 0.62], cielo: ['#8fa6e0', 0.52], suelo: ['#5b6478', 0.30], niebla: '#101827', aire: [[0.014, 0.020, 0.037], [0.004, 0.005, 0.008]], deCielo: [0.016, 0.024, 0.046], color: { sombras: [0.94, 0.99, 1.10], luces: [1.03, 1.0, 0.97], contraste: 1.04 }, encendido: 1, expone: 1.5, estrellas: 1 })],
    [-0.03, de({ sol: ['#ff8a4c', 0.40], cielo: ['#9a9cc4', 1.10], suelo: ['#7a6a6c', 0.60], niebla: '#85697c', aire: [[0.17, 0.165, 0.25], [0.40, 0.15, 0.06]], deCielo: [0.26, 0.21, 0.28], color: { sombras: [0.95, 0.98, 1.09], luces: [1.06, 0.99, 0.93], contraste: 1.05 }, encendido: 1, expone: 1.12, estrellas: 0.12 })],
    [0.07, de({ sol: ['#ffab5c', 4.4], cielo: ['#acb8d8', 1.55], suelo: ['#8d7255', 0.85], niebla: '#d9b394', aire: [[0.36, 0.36, 0.47], [0.85, 0.42, 0.16]], deCielo: [0.95, 0.80, 0.72], color: { sombras: [0.95, 0.985, 1.08], luces: [1.07, 1.0, 0.90], contraste: 1.08 }, encendido: 0.75 })],
    [0.27, de({ ...dia, deCielo: [1, 1, 1] })],
  ];
}

/** Los rumbos del sol cuando no es el de verdad: el de la tarde y el de la luna. */
const [OCASO, LUNA] = [{ giro: -0.72, alto: 0.17 }, { giro: 0.62, alto: 0.62 }];
/** Desde dónde alumbra al montar: ese rumbo queda fijo, que lleva las sombras horneadas. @param suyo el de siempre en ese sitio */
export function solDe(estado, suyo) {
  const { alto, giro = null } = estado;
  if (alto < -0.03) return LUNA;
  if (giro === null) return alto < 0.15 ? OCASO : suyo;
  return { giro, alto: Math.min(1.15, Math.max(0.17, alto)) };
}

export class Clima {
  #falta = 0;
  #retrato = { pasan: 0, luz: 0 };
  #tinte = null;

  /** @param base la luz de día de ese sitio */
  constructor(escena, base) {
    this.escena = escena;
    this.base = { ...LUCES.manana, ...base, color: { ...LUCES.manana.color, ...base?.color } };
    this.pasos = escalones(this.base);
    this.de = {};
  }

  /** Los números de la luz para un tiempo. */
  cuentas({ alto, nubes, lluvia, nieva, niebla, calor }) {
    const { pasos, base } = this;
    let k = pasos.findIndex(([a]) => alto < a);
    if (k < 0) k = pasos.length;
    const [a, b] = [pasos[Math.max(0, k - 1)], pasos[Math.min(pasos.length - 1, k)]];
    const t = a === b ? 0 : (alto - a[0]) / (b[0] - a[0]);
    const n = Object.fromEntries(Object.keys(a[1]).map((c) => [c, mezcla(a[1][c], b[1][c], t)]));
    const cubre = Math.max(nubes, lluvia > 0 ? 0.8 + 0.2 * lluvia : 0, nieva > 0 ? 0.9 : 0);
    const gris = Math.max(suave(cubre, 0.62, 1), suave(niebla, 0, 0.5));
    // Cubierto no hay sol que valga: la luz viene de todo el techo de nubes, y es casi blanca
    const techo = (medio(n.cielo) * 0.86 + medio(n.sol) * 0.07) * (1 - 0.22 * lluvia);
    const blanco = [0.94, 1.0, 1.08].map((v) => v * techo);
    n.sol = n.sol.map((v) => v * (1 - 0.95 * gris));
    n.cielo = mezcla(n.cielo, blanco, gris);
    n.suelo = mezcla(n.suelo, blanco.map((v) => v * 0.55), gris);
    n.niebla = mezcla(n.niebla, blanco.map((v) => v * 1.06), gris);
    n.aire = mezcla(n.aire, n.niebla, gris);
    n.aireSol = n.aireSol.map((v) => v * (1 - gris));
    n.sombras = mezcla(n.sombras, [0.97, 1, 1.04], gris);
    n.luces = mezcla(n.luces, [0.99, 1, 1.01], gris);
    // Calor de morirse: sol blanco, aire amarillento y todo algo lavado
    n.sol = n.sol.map((v, c) => v * (1 + calor * [0.22, 0.16, 0.02][c]));
    n.aire = n.aire.map((v, c) => v * (1 + calor * [0.35, 0.2, -0.08][c]));
    n.luces = n.luces.map((v, c) => v * (1 + calor * [0.05, 0.015, -0.07][c]));
    n.turbio = base.turbio + 0.00006 * calor + 0.00026 * lluvia + 0.0011 * nieva + 0.011 * niebla ** 2 + 0.0004 * niebla;
    n.encendido = Math.max(n.encendido, 0.8 * gris * suave(Math.max(lluvia, nieva, niebla), 0.1, 0.6));
    n.apaga = base.apaga ? base.apaga * (1 - gris) : 0;
    return Object.assign(n, { gris, cubre });
  }

  /** @param estado { alto, nubes, lluvia, nieva, niebla, nevado, mojado, calor, viento } */
  mover(dt, estado, p) {
    this.#falta -= dt;
    this.#retrato.pasan += dt;
    const { escena, de } = this;
    const { u } = escena.materiales;
    if (this.#falta <= 0 || de.estado !== estado || !dt) {
      this.#falta = CADA;
      de.estado = estado;
      this.#poner(estado);
    }
    if (escena.lugar.noche) this.#alumbrar(p);
    // Dentro del túnel no se mete la niebla
    this.dentro = lerp(this.dentro ?? 0, escena.enTunel ? 1 : 0, dt ? 1 - Math.exp(-dt / 0.5) : 1);
    u.turbio.value = lerp(this.turbio, Math.min(this.turbio, this.base.turbio), this.dentro);
  }

  #poner(estado) {
    const { escena } = this;
    const { natural, materiales: { u }, imagen, nubes, ciclista, lluvia, nevada } = escena;
    const n = this.cuentas(estado);
    for (const [cual, v] of [['solColor', n.sol], ['cieloLuz', n.cielo], ['sueloLuz', n.suelo], ['nieblaColor', n.niebla], ['aireAzul', n.aire], ['aireSol', n.aireSol], ['deCielo', n.deCielo]]) u[cual].value.set(...v);
    this.turbio = n.turbio;
    u.nieblaFuerza.value = n.turbio * 1.6;
    u.apaga.value = n.apaga;
    u.gris.value = n.gris;
    u.estrellas.value = n.estrellas;
    u.encendido.value = n.encendido;
    u.deBruma.value.x = 0;
    u.mojado.value = estado.mojado;
    u.llueve.value = estado.lluvia;
    u.nevado.value = estado.nevado;
    u.viento.value = estado.viento;
    nubes.u.cubre.value = lerp(0.1, 1, n.cubre);
    const { sol, cielo } = natural.luces;
    const fuerza = (c, v) => { const m = Math.max(...v, 1e-5); c.setRGB(...v.map((q) => q / m)); return m * Math.PI; };
    sol.intensity = fuerza(sol.color, n.sol);
    cielo.intensity = fuerza(cielo.color, n.cielo);
    cielo.groundColor.setRGB(...n.suelo.map((v) => (v * Math.PI) / cielo.intensity));
    ciclista.brillar(0.6 * Math.min(1, 1.6 * medio(n.cielo) / medio(this.pasos[3][1].cielo) * medio(n.deCielo)));
    ciclista.quien.mojado = 0.8 * Math.min(1, estado.lluvia * 2);
    const tinte = [n.sombras, n.luces, n.contraste].flat();
    if (!this.#tinte || tinte.some((v, k) => Math.abs(v - this.#tinte[k]) > 0.002)) { this.#tinte = tinte; imagen.etalonar({ ...this.base.color, sombras: n.sombras, luces: n.luces, contraste: n.contraste }); }
    imagen.final.uniforms.calor.value = estado.calor * (1 - n.gris);
    escena.expone = n.expone;
    escena.deDia = suave(estado.alto, -0.08, 0.1);
    if (!escena.conTunel) imagen.final.uniforms.expone.value = n.expone;
    // Con cuatro gotas no se abre el paraguas
    escena.llueve = estado.lluvia > (escena.llueve ? 0.12 : 0.25);
    lluvia.caer(estado.lluvia);
    nevada.caer(estado.nieva);
    escena.particulas.visible = Boolean(escena.pone?.particulas) && estado.lluvia < 0.3 && estado.nevado < 0.5 && estado.alto > -0.03;
    this.#retratar(medio(n.sol) + 2 * medio(n.cielo), estado.nevado);
  }

  /** Las fotos de los árboles lejanos llevan su luz puesta: si cambia mucho, se repiten. */
  #retratar(cuanta, nevado) {
    const { escena } = this;
    const r = this.#retrato;
    if (!escena.pone) return;
    const cambia = Math.abs(cuanta - r.luz) / Math.max(cuanta, r.luz, 1e-4) > RETRATO.cambia || Math.abs(nevado - (r.nevado ?? 0)) > 0.15;
    if (!cambia || (r.luz && r.pasan < RETRATO.cada)) return;
    this.#retrato = { pasan: 0, luz: cuanta, nevado };
    escena.retratarArboles();
  }

  /** escena.faroles: [x, suelo, z, a qué altura luce]. De noche: las farolas más cercanas y el foco de la bici. */
  #alumbrar(p) {
    const { escena } = this;
    const { u } = escena.materiales;
    const enciende = suave(u.encendido.value, 0.55, 0.95);
    const { x, z } = escena.ojo.position;
    const cerca = [];
    for (const f of escena.faroles ?? escena.via.faroles ?? []) { const d = Math.hypot(f[0] - x, f[2] - z); if (d < LEJOS) cerca.push([d, f]); }
    cerca.sort((a, b) => a[0] - b[0]);
    // La que va a dejar el sitio se apaga antes de irse, para que no dé un salto
    const limite = Math.min(LEJOS, cerca[FAROLES]?.[0] ?? LEJOS);
    for (let k = 0; k < FAROLES; k += 1) {
      const uno = cerca[k];
      if (!uno) { u.faroles.value[k].set(0, -1000, 0, 0); continue; }
      u.faroles.value[k].set(uno[1][0], uno[1][1] + uno[1][3], uno[1][2], enciende * suave(limite - uno[0], 0, Math.min(18, LEJOS - CERCA)));
    }
    if (!p) return;
    const [dx, dz] = [Math.sin(p.rumbo), Math.cos(p.rumbo)];
    u.foco.value.set(p.x + dx * 0.75, p.y + 0.95, p.z + dz * 0.75, enciende);
    u.focoHacia.value.set(dx, -0.13 + (p.pendiente ?? 0) / 100, dz).normalize();
  }
}
