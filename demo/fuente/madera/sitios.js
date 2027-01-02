// Los sitios que se reconocen del túnel a la cima: gasolineras, bares, el bazar, la fundación, el campo de fútbol… Forma y colores, a ojo de fotos públicas
// y de lo que cuenta Jonathan. Hechos aquí, sin logotipos y con el nombre cambiado. Dónde está cada uno lo dice la ficha: cosas.sitios.
import * as T from '../../../js/terceros/three.module.min.js';
import { en } from '../../../js/dibujo/piezas.js';
import { suerte } from '../azar.js';
import { caja, faldon, plano, TIPOS } from '../edificios.js';
import { CHAPA, CRISTAL, HOJA, LADRILLO, LISO, MADERA, Malla, PARED, PIEDRA, ROTULO, TEJA, TRONCO, VIDRIERA } from '../mallas.js';

const SIN = { rotulos: [], tendales: [] };
const limitar = (x, a, b) => Math.min(b, Math.max(a, x));
/** Dónde van los carteles de la fachada: lo lee orillas.js. */
const fachada = (o) => { o.casa.fachada = o.caras[o.frente].M; return o.caras[o.frente]; };

Object.assign(TIPOS, {
  /** Las que quedan lejos: el bulto, el tejado y cuatro ventanas. */
  lejana(o) {
    const alto = limitar(o.casa.alto, 2.8, 8.5);
    const color = ['#f1ece0', '#e9dcc0', '#d9b48a', '#cfc6b6', '#f5f2ea'][Math.floor(o.suerte(1) * 4.99)];
    o.cuerpo(alto, color);
    o.cuatroAguas(alto, { color: o.teja, pende: 0.4, vuelo: 0.5 });
    for (const { M, ancha } of o.caras) for (let y = 1.5; y < alto - 0.8; y += 2.8) for (let x = -ancha / 2 + 1.6; x < ancha / 2 - 1; x += 3.4) plano(o.m, M, [[x - 0.5, y - 0.55, 0.05], [x + 0.5, y - 0.55, 0.05], [x + 0.5, y + 0.65, 0.05], [x - 0.5, y + 0.65, 0.05]], [0, 0, 1], o.suerte(x * 7 + y) < 0.3 ? '#c9a26a' : '#2a3036', o.suerte(x * 7 + y) < 0.3 ? VIDRIERA : CRISTAL);
    return SIN;
  },
  /** El bazar: nave blanca de tejado rojo, toda la fachada de escaparate y el rótulo de punta a punta. */
  bazar(o) {
    const alto = 5.6;
    o.cuerpo(alto, '#ece9e0', PARED, ['#8f8b82', PARED]);
    o.dosAguas(alto, { color: o.teja, clase: CHAPA, pared: '#ece9e0', pende: 0.16, vuelo: 0.3, testero: 0.3 });
    const { M, ancha } = fachada(o);
    caja(o.m, M, 0, 4.45, 0.12, ancha - 0.6, 1.5, 0.2, '#b3221f', LISO);
    const n = Math.max(3, Math.round(ancha / 3.1));
    for (let k = 0; k < n; k += 1) {
      const u = ((k + 0.5) / n - 0.5) * (ancha - 1);
      const w = (ancha - 1) / n - 0.25;
      plano(o.m, M, [[u - w / 2, 0.35, 0.05], [u + w / 2, 0.35, 0.05], [u + w / 2, 3.3, 0.05], [u - w / 2, 3.3, 0.05]], [0, 0, 1], '#d6b27c', VIDRIERA);
      for (const s of [-1, 1]) caja(o.d, M, u + (s * w) / 2, 1.8, 0.08, 0.1, 3, 0.1, '#d9dad8');
      // Lo que se ve dentro y lo que sacan a la puerta
      for (let q = 0; q < 4; q += 1) caja(o.d, M, u - w / 2 + 0.35 + q * (w / 4.2), 0.75 + 0.3 * o.suerte(k * 5 + q), 0.5, 0.42, 0.8, 0.5, ['#c8452f', '#2f78b5', '#e2b43a', '#4f9a57', '#d98bb0', '#e8e4da'][Math.floor(o.suerte(k * 9 + q) * 5.99)], LISO);
    }
    return SIN;
  },
  /** La grada del campo: escalones de hormigón y una cubierta de chapa roja que vuela. */
  grada(o) {
    const { m, base, a, l } = o;
    const s = o.frente === 2 ? -1 : 1; // los escalones miran al campo, no a la carretera
    for (let k = 0; k < 5; k += 1) caja(m, base, s * (a - 0.5 - k * (a * 2 - 1) / 5 - 0.3), 0.25 + k * 0.42 - o.fondo / 2, 0, (a * 2 - 1) / 5, 0.5 + k * 0.84 + o.fondo, l * 2, '#b9b4a8', PARED);
    caja(m, base, -s * a, 2.6 - o.fondo / 2, 0, 0.2, 5.2 + o.fondo, l * 2, '#e6e2d6', PARED);
    faldon(m, base, [[-s * (a + 0.3), 4.9, -l - 0.3], [-s * (a + 0.3), 4.9, l + 0.3], [s * (a + 0.6), 5.7, l + 0.3], [s * (a + 0.6), 5.7, -l - 0.3]], '#b0503c', CHAPA, 0.1);
    for (let z = -l + 0.4; z <= l; z += 5) caja(m, base, s * (a - 0.4), 2.7, z, 0.14, 5.6, 0.14, '#7f868a');
    return SIN;
  },
  /** El mesón de la esquina, cerrado hace años: persianas echadas, paredes lavadas y el cartel comido por el sol. */
  meson(o) {
    const alto = 6;
    o.cuerpo(alto, '#d8cdb4', PARED, ['#8d8779', PIEDRA]);
    o.esquinas(alto, '#b9ae97', PIEDRA);
    const arriba = o.cuatroAguas(alto, { color: o.teja, pende: 0.4, vuelo: 0.8 });
    const { M, ancha } = fachada(o);
    for (const { M: N, ancha: w } of o.caras) for (let x = -w / 2 + 1.7; x < w / 2 - 1.1; x += 2.9) {
      const puerta = N === M && Math.abs(x) < 1.5;
      for (const [y, h] of [[puerta ? 1.15 : 1.55, puerta ? 2.3 : 1.35], [4.4, 1.3]]) {
        caja(o.m, N, x, y, 0.02, 1.5, h + 0.3, 0.1, '#a89c83', PIEDRA);
        caja(o.m, N, x, y, 0.06, 1.15, h, 0.08, '#8b8a82', CHAPA); // la persiana, bajada
        for (let q = -h / 2 + 0.1; q < h / 2; q += 0.16) caja(o.d, N, x, y + q, 0.11, 1.1, 0.03, 0.02, '#6f6e67');
      }
    }
    caja(o.m, M, 0, 2.95, 0.75, ancha * 0.82, 0.14, 1.5, '#7d5a3d', MADERA);
    o.chimenea(-o.a * 0.3, o.l * 0.3, arriba, '#a3573c', LADRILLO);
    // Las tablas de la puerta
    for (const y of [0.8, 1.5]) caja(o.d, M, 0, y, 0.14, 1.5, 0.2, 0.04, '#8a6d4a', MADERA);
    return SIN;
  },
  /** El bar merendero: casa blanca de teja, toldo de chapa verde y mucho cristal abajo. */
  estanco(o) {
    const alto = 5.5;
    o.cuerpo(alto, '#f3f0e7', PARED, ['#9a9384', PIEDRA]);
    const arriba = o.cuatroAguas(alto, { color: o.teja, pende: 0.38, vuelo: 0.7 });
    const { M, ancha } = fachada(o);
    faldon(o.m, M, [[-ancha / 2, 2.55, 3.4], [ancha / 2, 2.55, 3.4], [ancha / 2, 3.15, 0], [-ancha / 2, 3.15, 0]], '#3f7a52', CHAPA, 0.08);
    for (let k = 0; k <= 4; k += 1) caja(o.m, M, (k / 4 - 0.5) * (ancha - 0.3), 1.25, 3.25, 0.12, 2.7, 0.12, '#e9e9e4');
    const n = Math.round(ancha / 2.6);
    for (let k = 0; k < n; k += 1) {
      const u = ((k + 0.5) / n - 0.5) * (ancha - 0.8);
      const puerta = k === Math.floor(n / 2);
      caja(o.m, M, u, puerta ? 1.15 : 1.45, 0.03, 1.9, puerta ? 2.4 : 1.7, 0.08, '#2f5e47', MADERA);
      plano(o.m, M, [[u - 0.8, puerta ? 0.5 : 0.75, 0.09], [u + 0.8, puerta ? 0.5 : 0.75, 0.09], [u + 0.8, 2.15, 0.09], [u - 0.8, 2.15, 0.09]], [0, 0, 1], '#d0a870', VIDRIERA);
    }
    o.ventanas(2, 2.8, { w: 1, h: 1.2, cada: 2.7, op: { marco: '#2f5e47', modo: 'contras', contra: '#2f5e47' }, hueco: (c, p) => c === o.frente && p === 0 });
    o.chimenea(o.a * 0.4, -o.l * 0.3, arriba, '#f3f0e7', PARED);
    return SIN;
  },
  /** El bar del alto: casa crema de dos plantas con galería acristalada hacia las vistas. */
  vistalegre(o) {
    const alto = 5.7;
    o.cuerpo(alto, '#ecd9ae', PARED, ['#8f877a', PIEDRA]);
    const arriba = o.cuatroAguas(alto, { color: o.teja, pende: 0.4, vuelo: 0.7 });
    const { M, ancha } = fachada(o);
    o.galeria(M, 0, 2.95, ancha * 0.8, 2.5, '#f5f3ec');
    caja(o.m, M, 0, 2.75, 1.2, ancha * 0.9, 0.12, 2.4, '#8d2f28', LISO);
    for (const s of [-1, 1]) caja(o.m, M, s * ancha * 0.43, 1.35, 2.3, 0.1, 2.75, 0.1, '#e6e4dc');
    o.puerta(M, 0, 1.3, 2.3, '#6b3a2a', ['#cfc4a8', PIEDRA], { cristal: true });
    for (const s of [-1, 1]) plano(o.m, M, [[s * ancha * 0.29 - 1, 0.8, 0.05], [s * ancha * 0.29 + 1, 0.8, 0.05], [s * ancha * 0.29 + 1, 2.2, 0.05], [s * ancha * 0.29 - 1, 2.2, 0.05]], [0, 0, 1], '#d0a870', VIDRIERA);
    o.ventanas(2, 2.85, { w: 1, h: 1.25, cada: 2.8, op: { marco: '#f5f3ec', modo: 'persiana' }, hueco: (c) => c === o.frente });
    o.chimenea(-o.a * 0.4, o.l * 0.3, arriba, '#a3573c', LADRILLO);
    return SIN;
  },
  /** La residencia: larga, paredes de terracota, tejado de pizarra y rampas con balaustrada blanca. */
  residencia(o) {
    const plantas = o.casa.alto > 7.5 ? 3 : 2;
    const alto = plantas * 2.95 + 0.3;
    o.cuerpo(alto, '#b8654a', PARED, ['#e8e2d4', PIEDRA]);
    for (let p = 1; p < plantas; p += 1) caja(o.d, o.base, 0, p * 2.95, 0, o.a * 2 + 0.12, 0.16, o.l * 2 + 0.12, '#ece7da', PARED);
    o.cuatroAguas(alto, { color: o.teja, pende: 0.42, vuelo: 0.7 });
    o.ventanas(plantas, 2.95, { w: 1.3, h: 1.35, cada: 2.9, op: { marco: '#f3f1ea', cerco: ['#ece7da', PARED], modo: 'persiana' } });
    const { M, ancha } = fachada(o);
    o.puerta(M, 0, 2, 2.4, '#4a4e52', ['#ece7da', PARED], { cristal: true, alero: true });
    caja(o.m, M, 0, 0.1 - o.fondo / 2, 2.2, ancha * 0.7, o.fondo + 0.2, 3.6, '#c9c4b6', PIEDRA);
    for (let x = -ancha * 0.35; x <= ancha * 0.35; x += 0.34) if (Math.abs(x) > 1.6) caja(o.d, M, x, 0.55, 3.95, 0.13, 0.75, 0.13, '#f3f1ea', PARED);
    for (const s of [-1, 1]) caja(o.m, M, s * (ancha * 0.175 + 0.8), 1, 3.95, ancha * 0.35 - 1.6, 0.12, 0.24, '#f3f1ea', PARED);
    return SIN;
  },
});

/** Las placas de sol de los tejados de Nuevo Roces: van encima de la nave, mirando al cielo. */
const nave = TIPOS.nave;
TIPOS.nave = (o) => {
  const sale = nave(o);
  if (!o.casa.placas) return sale;
  const alto = limitar(o.casa.alto, 4.2, 7);
  for (const s of [-1, 1]) for (let z = -o.l + 1.4; z < o.l - 1.2; z += 2.2) for (let x = 1.1; x < o.a - 0.9; x += 1.15) caja(o.m, o.base, s * x, alto + (o.a - x) * 0.2 + 0.24, z, 1.05, 0.05, 1.9, '#141c2b', CRISTAL);
  return sale;
};

// ---------- Lo que se levanta entero aquí ----------
// Medidas del sitio: x, metros hacia fuera desde su centro (negativo, hacia la carretera); z, a lo largo; y, sobre el suelo

const MARCAS = {
  ballena: { canto: ['#f2f3f2', '#1d5fae'], pilar: '#1d5fae', surtidor: ['#f2f3f2', '#1d5fae'] },
  bepe: { canto: ['#f2f3f2', '#1f8a3e'], pilar: '#e9ece9', surtidor: ['#1f8a3e', '#e6c52f'] },
  cepas: { canto: ['#a9473a', '#8f3a30'], pilar: '#9c4438', surtidor: null },
};
const tubo = (m, M, x, y, z, r, h, color, clase = LISO) => m.meter(new T.CylinderGeometry(r, r, h, 10), color, M.clone().multiply(en(x, y, z)), clase, 0.85);

const LEVANTA = {
  surtidor(m, d, M, largo, ancho, marca) {
    const { canto, pilar, surtidor } = MARCAS[marca];
    const [hw, hl, cerrada] = [ancho / 2, largo / 2, !surtidor];
    const [y, h] = cerrada ? [4.6, 0.55] : [4.9, 1];
    caja(m, M, 0, y + h / 2, 0, ancho, h, largo, canto[0], LISO, 0.95);
    for (const s of [-1, 1]) { caja(m, M, s * hw, y + 0.16, 0, 0.06, 0.32, largo + 0.06, canto[1], LISO, 0.95); caja(m, M, 0, y + 0.16, s * hl, ancho + 0.06, 0.32, 0.06, canto[1], LISO, 0.95); }
    plano(m, M, [[-hw, y - 0.01, -hl], [hw, y - 0.01, -hl], [hw, y - 0.01, hl], [-hw, y - 0.01, hl]], [0, -1, 0], cerrada ? '#8b7f78' : '#d9dcda', LISO, 0.4);
    const n = largo > 18 ? 3 : 2;
    for (let k = 0; k < n; k += 1) for (const s of ancho > 11.5 ? [-1, 1] : [0]) {
      const [x, z] = [s * ancho * 0.24, ((k + 0.5) / n - 0.5) * largo * 0.82];
      caja(m, M, x, y / 2, z, 0.42, y, 0.42, pilar, LISO, 0.8);
      caja(m, M, x, 0.09, z, 1.25, 0.2, 4.4, '#b7b3a8', PARED, 0.7);
      if (!cerrada) for (const q of [-1.25, 1.25]) {
        caja(m, M, x, 1.05, z + q, 0.62, 1.75, 1, surtidor[0], LISO, 0.75);
        caja(m, M, x, 1.85, z + q, 0.66, 0.3, 1.04, surtidor[1], LISO, 0.8);
        for (const e of [-1, 1]) { caja(d, M, x + e * 0.32, 1.35, z + q, 0.03, 0.36, 0.5, '#15202a', CRISTAL); tubo(d, M, x + e * 0.36, 0.95, z + q + 0.38, 0.03, 1.1, '#15181b'); }
      }
      // Los focos del techo, apagados en la que está cerrada
      if (!cerrada) for (const q of [-2, 0, 2]) caja(d, M, x, y - 0.06, z + q, 0.9, 0.06, 0.9, '#fff3d6', ROTULO, 1);
    }
    if (cerrada) for (let k = 0; k < 9; k += 1) { // hierbajos en las juntas y la cinta que corta el paso
      const [x, z] = [(suerte(k, 1, 77) - 0.5) * ancho, (suerte(k, 2, 77) - 0.5) * largo * 1.2];
      m.meter(new T.ConeGeometry(0.28, 0.5, 5), '#6f8a3c', M.clone().multiply(en(x, 0.2, z)), HOJA, 0.8);
    }
    if (cerrada) for (const z of [-hl - 1, hl + 1]) for (let k = 0; k < 3; k += 1) caja(m, M, -hw - 1 + k * 2.4, 0.38, z, 2, 0.8, 0.5, k % 2 ? '#e8e4da' : '#b3402f', LISO, 0.7);
  },
  tienda(m, d, M, largo, ancho, marca) {
    const { canto } = MARCAS[marca];
    const cerrada = marca === 'cepas';
    const [hw, hl] = [ancho / 2, largo / 2];
    const pared = cerrada ? '#d6cfbf' : '#f0f1ef';
    caja(m, M, 0, 0.6, 0, ancho, 5.2, largo, pared, PARED, 0.8);
    if (cerrada) { // el edificio bajo de detrás, de teja, con los portones del taller
      for (const s of [-1, 1]) faldon(m, M, [[s * (hw + 0.6), 3.1, -hl - 0.4], [s * (hw + 0.6), 3.1, hl + 0.4], [0, 4.5, hl + 0.4], [0, 4.5, -hl - 0.4]], '#8a4a3a');
      for (const s of [-1, 1]) plano(m, M, [[-hw, 3.2, s * hl], [hw, 3.2, s * hl], [0, 4.5, s * hl]], [0, 0, s], pared, PARED);
      for (let k = 0; k < 3; k += 1) caja(m, M, -hw - 0.02, 1.35, (k - 1) * 3.9, 0.1, 2.7, 2.9, '#8f9391', CHAPA, 0.7);
      return;
    }
    caja(m, M, 0, 3.35, 0, ancho + 0.5, 0.75, largo + 0.5, canto[0], LISO, 0.95);
    caja(m, M, -hw - 0.26, 3.3, 0, 0.05, 0.3, largo + 0.52, canto[1], LISO, 0.95);
    for (let z = -hl + 0.5; z < hl - 0.9; z += 1.7) { plano(m, M, [[-hw - 0.03, 0.25, z], [-hw - 0.03, 0.25, z + 1.55], [-hw - 0.03, 2.7, z + 1.55], [-hw - 0.03, 2.7, z]], [-1, 0, 0], '#e0c592', VIDRIERA); caja(d, M, -hw - 0.05, 1.5, z - 0.07, 0.08, 2.6, 0.08, '#55595c'); }
  },
  /** Pabellón bajo de tejado pardo, terraza de madera y cristal, sombrillas rojas y setos recortados. */
  texu(m, d, M, largo, ancho) {
    const [hw, hl] = [ancho / 2 - 3, largo / 2 - 1.5];
    const N = M.clone().multiply(en(2.2, 0, 0));
    caja(m, N, 0, 0.4, 0, hw * 2, 4.8, hl * 2, '#e7dcc4', PARED, 0.8);
    const teja = '#6e4534';
    const [x, z, y0, y1] = [hw + 0.9, hl + 0.9, 2.75, 4.7];
    const c = z - x > 0 ? z - x : 0;
    faldon(m, N, [[x, y0, -z], [x, y0, z], [0, y1, c], [0, y1, -c]], teja);
    faldon(m, N, [[-x, y0, z], [-x, y0, -z], [0, y1, -c], [0, y1, c]], teja);
    faldon(m, N, [[-x, y0, -z], [x, y0, -z], [0, y1, -c]], teja);
    faldon(m, N, [[x, y0, z], [-x, y0, z], [0, y1, c]], teja);
    // La terraza cubierta
    caja(m, M, -hw - 1.2, 0.2, 0, 4.4, 0.7, hl * 2 + 2, '#8a6a4a', MADERA, 0.7);
    for (let q = -hl - 0.8; q <= hl + 0.9; q += 2) { caja(m, M, -hw - 3.2, 1.6, q, 0.16, 2.6, 0.16, '#5c3e28', MADERA); caja(d, M, -hw - 3.3, 1.05, q + 1, 0.06, 0.9, 1.8, '#7c5a3a', MADERA); }
    faldon(m, M, [[-hw - 3.7, 2.7, -hl - 1.3], [-hw - 3.7, 2.7, hl + 1.3], [-hw + 1.2, 3.15, hl + 1.3], [-hw + 1.2, 3.15, -hl - 1.3]], teja);
    for (let q = -hl; q < hl; q += 2.1) plano(m, M, [[-hw - 3.15, 1.5, q], [-hw - 3.15, 1.5, q + 1.8], [-hw - 3.15, 2.6, q + 1.8], [-hw - 3.15, 2.6, q]], [-1, 0, 0], '#c9a26a', VIDRIERA);
    for (const q of [-hl - 2.6, hl + 2.6]) LEVANTA.sombrilla(m, d, M.clone().multiply(en(-hw - 1.6, 0, q)), '#b3262b');
    for (let q = -hl - 2; q <= hl + 2; q += 2.4) if (Math.abs(q) > 1.4) m.meter(new T.IcosahedronGeometry(0.95, 1), '#4d7a33', M.clone().multiply(en(-hw - 5, 0.6, q)), HOJA, 0.75);
  },
  sombrilla(m, d, M, color = '#c9c3b2') {
    tubo(m, M, 0, 1.25, 0, 0.035, 2.5, '#d9d6cc');
    m.meter(new T.ConeGeometry(1.55, 0.55, 8, 1, true), color, M.clone().multiply(en(0, 2.55, 0)), LISO, 0.9);
    tubo(m, M, 0, 0.74, 0, 0.62, 0.07, '#e9e7e0', PIEDRA);
    tubo(m, M, 0, 0.36, 0, 0.16, 0.72, '#b9b4a8', PIEDRA);
    for (let k = 0; k < 4; k += 1) { const a = (k / 4) * 6.28 + 0.6; tubo(d, M, Math.sin(a) * 1.05, 0.24, Math.cos(a) * 1.05, 0.22, 0.48, '#c2bdb0', PIEDRA); }
  },
  /** El merendero: mesas redondas de piedra en el prau, a la sombra de los plátanos podados. */
  terraza(m, d, M, largo, ancho) {
    for (let i = 0; i < 3; i += 1) for (let j = 0; j < 4; j += 1) {
      const [x, z] = [(i / 2 - 0.5) * (ancho - 2), (j / 3 - 0.5) * (largo - 1)];
      if ((i + j) % 2) { LEVANTA.sombrilla(m, d, M.clone().multiply(en(x, 0, z)), (i + j) % 3 ? '#e9e4d2' : '#2f6b47'); continue; }
      tubo(m, M, x, 1.4, z, 0.16, 3, '#9a9178', TRONCO);
      for (let k = 0; k < 5; k += 1) { const a = k * 1.256 + i; m.meter(new T.IcosahedronGeometry(0.85 + 0.25 * suerte(k, i, j), 1), k % 2 ? '#6d8f3e' : '#7fa047', M.clone().multiply(en(x + Math.sin(a) * 1.15, 3.35 + 0.35 * suerte(i, j, k), z + Math.cos(a) * 1.15)), HOJA, 0.8); }
    }
  },
  /** Dos plantas de color teja, ventanas corridas, una esquina redonda con almenas y la marquesina azul de la entrada. */
  fundacion(m, d, M, largo, ancho) {
    const [hw, hl, alto] = [ancho / 2, largo / 2, 7.4];
    const color = '#b5654a';
    caja(m, M, 0, alto / 2 - 0.6, 0, ancho, alto + 1.2, largo, color, LADRILLO, 0.8);
    caja(m, M, 0, alto + 0.35, 0, ancho + 0.1, 0.7, largo + 0.1, '#a3573c', LADRILLO, 0.95);
    caja(m, M, 1, alto + 0.1, 0, ancho - 1.4, 0.2, largo - 1.4, '#8d8f8c', LISO, 1);
    for (const y of [1.9, 5.3]) {
      for (const s of [-1, 1]) {
        plano(m, M, [[s * (hw + 0.04), y - 0.75, -hl + 1.5], [s * (hw + 0.04), y - 0.75, hl - 5], [s * (hw + 0.04), y + 0.75, hl - 5], [s * (hw + 0.04), y + 0.75, -hl + 1.5]], [s, 0, 0], '#4a555c', CRISTAL);
        for (let z = -hl + 1.5; z <= hl - 5; z += 1.6) caja(d, M, s * (hw + 0.06), y, z, 0.07, 1.5, 0.08, '#e6e4dd');
        for (const q of [-0.85, 0.85]) caja(m, M, s * (hw + 0.06), y + q, -1.75, 0.16, 0.2, largo - 6.2, '#e3d3c0', PARED);
      }
      plano(m, M, [[-hw + 5, y - 0.75, -hl - 0.04], [hw - 1, y - 0.75, -hl - 0.04], [hw - 1, y + 0.75, -hl - 0.04], [-hw + 5, y + 0.75, -hl - 0.04]], [0, 0, -1], '#4a555c', CRISTAL);
    }
    // La esquina redonda
    m.meter(new T.CylinderGeometry(3.6, 3.6, alto + 2.4, 20), '#bf7053', M.clone().multiply(en(-hw + 2.2, alto / 2 + 0.6, hl - 2.4)), LADRILLO, 0.85);
    for (let k = 0; k < 14; k += 1) { const a = (k / 14) * Math.PI * 2; caja(m, M, -hw + 2.2 + Math.sin(a) * 3.35, alto + 2.1, hl - 2.4 + Math.cos(a) * 3.35, 0.75, 0.7, 0.75, '#bf7053', LADRILLO, 0.95); }
    for (const y of [2.1, 5.4]) for (let k = 0; k < 5; k += 1) { const a = -2.5 + k * 0.5; const c = M.clone().multiply(en(-hw + 2.2, y, hl - 2.4, { gy: a })); plano(m, c, [[-0.55, -0.8, 3.63], [0.55, -0.8, 3.63], [0.55, 0.8, 3.63], [-0.55, 0.8, 3.63]], [0, 0, 1], '#4a555c', CRISTAL); }
    caja(m, M, -hw - 1.4, 3.2, 3, 2.8, 0.3, 6, '#2460a8', LISO, 0.95);
    for (const z of [0.3, 5.7]) tubo(m, M, -hw - 2.5, 1.5, z, 0.08, 3.2, '#8f9598');
    for (let z = -4; z < 9; z += 1.5) { tubo(d, M, -hw - 3.4, 0.55, z, 0.03, 1.1, '#8f9598'); }
    caja(d, M, -hw - 3.4, 1.05, 2.3, 0.05, 0.05, 12.5, '#8f9598');
  },
  /** La cooperativa: nave ancha con la cubierta a franjas verdes y blancas. */
  coopera(m, d, M, largo, ancho) {
    const [hw, hl, alto] = [ancho / 2, largo / 2, 6.6];
    caja(m, M, 0, alto / 2 - 0.6, 0, ancho, alto + 1.2, largo, '#e5e4dc', CHAPA, 0.8);
    const n = 9;
    for (const s of [-1, 1]) {
      for (let k = 0; k < n; k += 1) { const [z0, z1] = [k / n, (k + 1) / n].map((t) => -hl - 0.3 + t * (largo + 0.6)); faldon(m, M, [[s * (hw + 0.3), alto, z0], [s * (hw + 0.3), alto, z1], [0, alto + 2.2, z1], [0, alto + 2.2, z0]], k % 2 ? '#e8ebe6' : '#3f8a58', CHAPA, 0.1); }
      plano(m, M, [[-hw, alto, s * hl], [hw, alto, s * hl], [0, alto + 2.2, s * hl]], [0, 0, s], '#3f8a58', CHAPA);
    }
    caja(m, M, -hw - 0.05, alto - 0.9, 0, 0.08, 1.3, largo - 1, '#3f8a58', CHAPA, 0.9);
    for (let k = 0; k < 4; k += 1) caja(m, M, -hw - 0.05, 2, (k - 1.5) * 8.6, 0.12, 4, 4.6, k === 1 ? '#c9d0cc' : '#7f9a8c', CHAPA, 0.7);
    // Palés y sacos en la puerta
    for (let k = 0; k < 7; k += 1) caja(m, M, -hw - 2.4 - 1.4 * suerte(k, 4, 9), 0.55, (suerte(k, 3, 9) - 0.5) * largo, 1.1, 1.1, 1.3, ['#c9a06a', '#e5e2d8', '#4f8f5f'][k % 3], k % 3 ? LISO : MADERA, 0.7);
  },
  /** El campo de fútbol: hierba artificial con sus rayas, porterías, redes y las torres de la luz. x va de banda a banda de la carretera. */
  campo(m, d, M, largo, ancho) {
    const [L, W] = [ancho - 4, largo - 4]; // a lo largo del campo y de banda a banda
    const cesped = (x, z, a, c, color, y = 0.06) => caja(m, M, x, y - 0.25, z, a, 0.5, c, color, LISO, 1);
    cesped(0, 0, ancho, largo, '#4d8a55');
    const raya = (x, z, a, c) => plano(m, M, [[x - a / 2, 0.335, z - c / 2], [x + a / 2, 0.335, z - c / 2], [x + a / 2, 0.335, z + c / 2], [x - a / 2, 0.335, z + c / 2]], [0, 1, 0], '#f2f4ee', LISO, 1);
    for (const s of [-1, 1]) {
      raya(0, (s * W) / 2, L, 0.14); raya((s * L) / 2, 0, 0.14, W);
      for (const [f, w] of [[16.5, 40.3], [5.5, 18.3]]) { raya(s * (L / 2 - f), 0, 0.14, w); for (const e of [-1, 1]) raya(s * (L / 2 - f / 2), (e * w) / 2, f, 0.14); }
      // La portería, con su red
      const P = M.clone().multiply(en((s * L) / 2, 0.3, 0));
      for (const e of [-1, 1]) caja(m, P, 0, 1.22, e * 3.66, 0.12, 2.44, 0.12, '#f6f6f2');
      caja(m, P, 0, 2.44, 0, 0.12, 0.12, 7.44, '#f6f6f2');
      for (let q = -3.6; q <= 3.6; q += 0.6) caja(d, P, s * 0.9, 1.2, q, 0.02, 2.4, 0.02, '#dfe3e0');
      for (let y = 0.3; y < 2.4; y += 0.6) caja(d, P, s * 0.9, y, 0, 0.02, 0.02, 7.3, '#dfe3e0');
    }
    raya(0, 0, 0.14, W);
    for (let k = 0; k < 28; k += 1) { const a = (k / 28) * Math.PI * 2; const N = M.clone().multiply(en(Math.cos(a) * 9.15, 0, Math.sin(a) * 9.15, { gy: -a })); plano(m, N, [[-0.07, 0.335, -1.05], [0.07, 0.335, -1.05], [0.07, 0.335, 1.05], [-0.07, 0.335, 1.05]], [0, 1, 0], '#f2f4ee', LISO, 1); }
    // El cierre: murete azul y malla alta en los fondos
    for (const s of [-1, 1]) { caja(m, M, 0, 0.85, (s * largo) / 2, ancho, 1.1, 0.1, '#2f67a8', LISO, 0.9); caja(m, M, (s * ancho) / 2, 0.85, 0, 0.1, 1.1, largo, '#2f67a8', LISO, 0.9); }
    for (const s of [-1, 1]) for (let z = -largo / 2; z <= largo / 2 + 0.1; z += largo / 10) tubo(m, M, (s * ancho) / 2, 3.2, z, 0.05, 6, '#8f9598');
    for (const s of [-1, 1]) for (let y = 1.6; y < 6.2; y += 0.75) caja(d, M, (s * ancho) / 2, y, 0, 0.025, 0.025, largo, '#a3a9a8');
    for (const [x, z] of [[-0.3, -1], [0.3, -1], [-0.3, 1], [0.3, 1]]) {
      const N = M.clone().multiply(en(x * ancho, 0, z * (largo / 2 + 1.2)));
      tubo(m, N, 0, 8, 0, 0.16, 16.5, '#9da3a6');
      for (let k = -1; k <= 1; k += 1) caja(m, N, k * 0.95, 16.1, -z * 0.2, 0.8, 0.6, 0.25, '#f4f0df', ROTULO, 1);
    }
  },
};
export const ALLANA = { surtidor: 2, tienda: 1, texu: 3, terraza: 1.5, fundacion: 3, coopera: 3, campo: 4 };

/** El centro de un sitio, con x hacia fuera de la carretera y z a lo largo. */
function plantaDe(via, s, l) {
  const [x, , z] = via.junto(s, l);
  return { x, z, giro: via.punto(s).rumbo + (l > 0 ? Math.PI : 0) };
}
/** Para el terreno: los sitios, como si fueran casas, y así salen llanos. */
export const llanosDe = (via) => (via.ficha.cosas.sitios ?? []).map(([clase, s, l, largo, ancho]) => ({ ...plantaDe(via, s, l), largo, ancho, margen: ALLANA[clase] }));

export function* sitios(via, mat, poner) {
  for (const [clase, s, l, largo, ancho, marca] of via.ficha.cosas.sitios ?? []) {
    const { x, z, giro } = plantaDe(via, s, l);
    const [m, d] = [new Malla(), new Malla()];
    LEVANTA[clase](m, d, en(x, via.monte(x, z), z, { gy: giro }), largo, ancho, marca);
    poner(m.pieza(mat.casa), 'casa');
    if (d.puntos) poner(d.pieza(mat.casa), 'detalle');
    yield;
  }
}

// ---------- Lo menudo de la orilla ----------

/** La parada de aquí: la columna roja, con su señal azul y el panel de líneas y recorridos. */
export function parada(m, M) {
  caja(m, M, 0, 1.55, 0, 0.5, 3.3, 0.14, '#b4232a', LISO, 0.9);
  caja(m, M, 0, 3.28, 0, 0.62, 0.16, 0.2, '#8f1b21', LISO, 0.95);
  for (const s of [-1, 1]) {
    caja(m, M, 0, 2.78, s * 0.08, 0.4, 0.4, 0.03, '#1d4f9c', LISO, 1);
    caja(m, M, 0, 2.8, s * 0.1, 0.25, 0.19, 0.02, '#f4f4f0', LISO, 1); // el autobús de la señal
    caja(m, M, 0, 2.83, s * 0.115, 0.21, 0.07, 0.01, '#1d4f9c', LISO, 1);
    for (const e of [-0.07, 0.07]) caja(m, M, e, 2.69, s * 0.1, 0.05, 0.05, 0.02, '#f4f4f0', LISO, 1);
    [['#2f8f4e', 2.42], ['#e0a52a', 2.27]].forEach(([c, y]) => { caja(m, M, -0.12, y, s * 0.085, 0.14, 0.11, 0.02, c, LISO, 1); caja(m, M, 0.09, y, s * 0.085, 0.2, 0.05, 0.02, '#f4f4f0', LISO, 1); });
    caja(m, M, 0, 1.55, s * 0.08, 0.38, 1, 0.02, '#f1f0e8', LISO, 1);
    for (let k = 0; k < 8; k += 1) caja(m, M, -0.03 + 0.02 * (k % 3), 1.94 - k * 0.105, s * 0.095, 0.24 - 0.03 * (k % 3), 0.028, 0.01, k ? '#5b6167' : '#b4232a', LISO, 1);
  }
}

/** El semáforo del cruce, siempre en verde. */
export function semaforo(m, M) {
  tubo(m, M, 0, 1.6, 0, 0.06, 3.3, '#3c4145');
  caja(m, M, 0, 3, 0.06, 0.34, 0.95, 0.24, '#1b1e20', LISO, 0.9);
  ['#3b1210', '#3a2c0c', '#3dff8a'].forEach((c, k) => {
    m.meter(new T.CylinderGeometry(0.11, 0.11, 0.04, 14), c, M.clone().multiply(en(0, 3.3 - k * 0.3, 0.2, { gx: Math.PI / 2 })), k === 2 ? ROTULO : LISO, 1);
    caja(m, M, 0, 3.43 - k * 0.3, 0.27, 0.28, 0.03, 0.16, '#1b1e20', LISO, 0.9);
  });
}

/** La farola alta de las avenidas, con el brazo hacia la calzada. */
export function farolaAlta(m, M) {
  m.meter(new T.CylinderGeometry(0.06, 0.1, 8.6, 8), '#8b9194', M.clone().multiply(en(0, 4.2, 0)), LISO, 0.95);
  caja(m, M, 0, 8.45, 0.9, 0.08, 0.08, 1.9, '#8b9194', LISO, 1);
  caja(m, M, 0, 8.38, 1.75, 0.34, 0.14, 0.8, '#7a8083', LISO, 1);
  caja(m, M, 0, 8.3, 1.75, 0.26, 0.04, 0.66, '#ffe2ae', ROTULO, 1);
}
