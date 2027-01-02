// Dónde va cada persona y cada animal, y lo que llevan puesto. Siempre igual, porque sale de los mismos dados.
import * as T from '../../js/terceros/three.module.min.js';
import { dado } from './azar.js';
import { LISO, Lote, MADERA, Malla } from './mallas.js';

const tono = (hex) => { const n = parseInt(hex.slice(1), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
/** Colores de por aquí: lana, pana, chubasquero y vaquero. El 0 deja la prenda como viene. */
export const ARRIBA = ['#7a1f26', '#23364f', '#2f4a35', '#8a6a2e', '#4a4d52', '#c9bfa8', '#5c3b2a', '#a33a2c', '#3c5f7d', '#6d6f45', '#d8d3c6', '#1f2a2e', '#b5652b', '#46566e', 0, 0].map((c) => (c ? [...tono(c), 0.92] : [0, 0, 0, 0]));
export const ABAJO = ['#2c3a52', '#3a3a3d', '#4d4030', '#5d5a4c', '#26303f', '#6e6252', '#1f1f22', '#39465c', 0, 0].map((c) => (c ? [...tono(c), 0.9] : [0, 0, 0, 0]));
export const TELAS = ['#1c1c1f', '#15233d', '#5a1420', '#20402f', '#7d6a35', '#40464f'].map((c) => [...tono(c), 1]);
export const MUJERES = ['ana', 'luz', 'carmina', 'nela'];
export const HOMBRES = ['pin', 'xuan', 'pepe', 'tino', 'colas', 'falo'];

/** Lo que se cuelga de un hueso, medido desde ese hueso con el cuerpo de pie. */
export function complementos() {
  const [boina, gorro, paraguas, baston] = Array.from({ length: 4 }, () => new Malla());
  const en = (x, y, z, rx = 0, rz = 0, s = [1, 1, 1]) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, 0, rz)), new T.Vector3(...s));
  boina.meter(new T.SphereGeometry(1, 16, 8, 0, 6.2832, 0, 1.75), '#ffffff', en(0.012, 0.192, -0.012, -0.16, -0.1, [0.128, 0.05, 0.138]), LISO, 1).meter(new T.CylinderGeometry(0.004, 0.006, 0.022, 6), '#ffffff', en(0.02, 0.25, -0.01), LISO, 1);
  gorro.meter(new T.SphereGeometry(1, 16, 8, 0, 6.2832, 0, 1.6), '#ffffff', en(0, 0.135, -0.005, -0.2, 0, [0.1, 0.118, 0.12]), LISO, 1).meter(new T.SphereGeometry(0.026, 8, 6), '#ffffff', en(0, 0.262, -0.03), LISO, 1);
  // El paraguas va en la mano izquierda, la que levantan. Con el cuerpo de pie, ese puño mira al frente: de ahí el giro, algo vencido hacia la cabeza
  const puno = new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(-0.22, -0.1, 0.97).normalize())).setPosition(0.05, -0.06, 0.02);
  paraguas.meter(new T.CylinderGeometry(0.006, 0.006, 0.92, 6), '#707070', puno.clone().multiply(en(0, 0.36, 0)), LISO, 1);
  paraguas.meter(new T.SphereGeometry(0.62, 8, 5, 0, 6.2832, 0, 0.98), '#ffffff', puno.clone().multiply(en(0, 0.3, 0)), LISO, 1);
  baston.meter(new T.CylinderGeometry(0.011, 0.009, 0.86, 7), '#ffffff', en(0, -0.4, 0.03), LISO, 1);
  return { boina: { malla: boina, hueso: 5, de: 'cabeza' }, gorro: { malla: gorro, hueso: 5, de: 'cabeza' }, paraguas: { malla: paraguas, hueso: 9, de: 'manoI' }, baston: { malla: baston, hueso: 17, de: 'mano' } };
}

export function banco() {
  const m = new Malla();
  const tabla = (y, z, alto, fondo, giro = 0) => m.meter(new T.BoxGeometry(1.7, alto, fondo), '#7d5a35', new T.Matrix4().makeRotationX(giro).setPosition(0, y, z), MADERA, 0.9);
  for (const z of [-0.2, -0.05, 0.1]) tabla(0.44, z, 0.035, 0.12);
  for (const y of [0.6, 0.76]) tabla(y, -0.29 - (y - 0.6) * 0.25, 0.11, 0.03, -0.2);
  for (const x of [-0.7, 0.7]) for (const [y, z, a, f] of [[0.21, 0.08, 0.42, 0.05], [0.42, -0.29, 0.84, 0.05], [0.4, -0.1, 0.05, 0.42]]) m.meter(new T.BoxGeometry(0.05, a, f), '#2b2d30', new T.Matrix4().makeTranslation(x, y, z), LISO, 0.8);
  return m;
}

const MONTES = [['corzo', 'corzo'], ['jabali', 'jabali', 'jabali'], ['oso'], ['corzo', 'corzo', 'corzo'], ['lobo', 'lobo']];

/** @param sitio { via, casas, arboles: (x, z) => metros al árbol más cercano, acera, alto, solido, calles, tramo } */
export function repartir({ via, casas, arboles, alto, acera, estorba, solido, monte: MONTE = MONTES, calles: CALLES, tramo: [ini, fin] }, clases) {
  const azar = dado(20261231);
  const de = (l) => l[Math.floor(azar() * l.length)];
  const vecinos = [];
  const bancos = [];
  const ultimos = [];
  /** Alguien que no se haya visto hace poco, con ropa suya. */
  const persona = (mas) => {
    const valen = [...MUJERES, ...HOMBRES].filter((n) => n in clases && !ultimos.includes(n));
    const quien = de(valen);
    ultimos.push(quien);
    if (ultimos.length > 5) ultimos.shift();
    const mujer = MUJERES.includes(quien);
    const q = azar();
    const complemento = mujer ? (q < 0.12 ? 'gorro' : null) : q < 0.42 ? 'boina' : q < 0.55 ? 'gorro' : null;
    const v = { quien, azar: dado(Math.floor(azar() * 1e9)), escala: 0.95 + azar() * 0.09 - (mujer ? 0.02 : 0), arriba: de(ARRIBA), abajo: de(ABAJO), tono: de(TELAS), complemento, ...mas };
    vecinos.push(v);
    return v;
  };
  const animal = (quien, mas) => { const v = { quien, azar: dado(Math.floor(azar() * 1e9)), hace: 'pasta', escala: 0.92 + azar() * 0.14, giro: azar() * 6.28, ...mas }; if (quien in clases) vecinos.push(v); return v; };
  const cabe = (x, z, r = 0.45) => !casas.tocan(x, z, r) && !vecinos.some((v) => Math.hypot(v.x - x, v.z - z) < r + 0.45);
  const dePie = (s, lado, giro, mas) => {
    const [x, , z] = via.junto(s, lado);
    if (!cabe(x, z) || via.libre(x, z, 24) < 5.2 || Math.abs(alto(s, lado) - via.punto(s).y) > 1.3) return null;
    return persona({ x, y: alto(s, lado), z, giro: giro ?? via.punto(s).rumbo + (lado > 0 ? 1 : -1) * Math.PI / 2 + (azar() - 0.5) * 0.7, fijo: true, ...mas });
  };
  const anima = () => (azar() < 0.55 ? 'aplaude' : 'anima');

  // ---------- Los pueblos ----------
  for (const [desde, hasta] of CALLES) {
    for (let s = Math.max(desde, ini) + 5; s < Math.min(hasta, fin) - 4; s += 4.5 + azar() * 4) {
      const lado = (azar() < 0.5 ? 1 : -1) * (acera(s, 8.4) || acera(s, -8.4) ? 7.9 + azar() * 1.4 : 6.6 + azar());
      const q = azar();
      const { rumbo } = via.punto(s);
      if (q < 0.34) {
        // Dos de charla, uno frente al otro
        const [a, g] = [0.42 + azar() * 0.1, rumbo + azar() * 0.6 - 0.3];
        if (dePie(s - a, lado, g, { hace: 'charla', anima: azar() < 0.4 ? 'aplaude' : null })) dePie(s + a, lado, g + Math.PI, { hace: de(['cuenta', 'quieta', 'charla']), anima: azar() < 0.4 ? 'aplaude' : null });
      } else if (q < 0.62) dePie(s, Math.sign(lado) * (6.1 + azar() * 0.9), null, { hace: de(['mira', 'quieta']), anima: anima() });
      else if (q < 0.76) {
        const [x, , z] = via.junto(s, Math.sign(lado) * 9.2);
        if (acera(s, Math.sign(lado) * 9.2) && cabe(x, z, 1.1)) {
          const giro = rumbo + Math.sign(lado) * Math.PI / 2;
          const y = alto(s, Math.sign(lado) * 9.2);
          bancos.push([x, y, z, giro]);
          persona({ x: x + Math.cos(giro) * 0.36, y, z: z - Math.sin(giro) * 0.36, giro, hace: 'sentada', fijo: true });
        }
      } else {
        const a = Math.sign(lado) * 7.8;
        const largo = 22 + azar() * 20;
        persona({ andaPor: [Math.max(desde, s - largo), Math.min(hasta, s + largo)], s, lado: a, va: azar() < 0.5 ? 1 : -1, hace: 'anda', x: 0, z: 0, giro: 0 });
      }
    }
    // Gallinas sueltas donde se acaba el pueblo
    for (const s of [desde - 6, hasta + 7]) {
      const lado = azar() < 0.5 ? 11 : -11;
      const [x, , z] = via.junto(s, lado);
      if (s < ini || estorba(x, z)) continue;
      for (let k = 0; k < 6; k += 1) { const [a, r] = [azar() * 6.28, azar() * 2.8]; const sitio = [x + Math.sin(a) * r, z + Math.cos(a) * r]; animal(k ? (k === 5 && azar() < 0.6 ? 'oca' : 'gallina') : 'gallo', { x: sitio[0], z: sitio[1], casa: [x, z], radio: 3.2 }); }
    }
  }

  // ---------- Paseantes por el arcén, alguno con perro ----------
  const enCalle = (s) => CALLES.some(([a, b]) => s > a - 25 && s < b + 25);
  let perro = 0;
  for (let s = ini + 70; s < fin; s += 150 + azar() * 90) {
    if (enCalle(s)) continue;
    const lado = azar() < 0.6 ? -5.35 : 5.35;
    const quien = persona({ andaPor: [s - 45, s + 45], s, lado, va: azar() < 0.5 ? 1 : -1, hace: 'anda', x: 0, z: 0, giro: 0 });
    if (perro++ % 2 === 0) animal(perro % 4 === 1 ? 'pastor' : 'beagle', { con: quien, aparte: Math.sign(lado), hace: 'anda', x: 0, z: 0, fijo: true });
  }

  // ---------- Praos ----------
  const REBANOS = [
    ['vaca', 'vaca', 'vaca', 'vaca_negra', 'vaca', 'toro'], ['oveja', 'oveja', 'oveja', 'oveja', 'oveja', 'oveja', 'mastin'], ['caballo', 'caballo', 'burro'], ['vaca', 'vaca_negra', 'vaca', 'vaca'], ['cabra', 'cabra', 'cabra', 'cabra', 'cabra'],
    ['burro', 'burro'], ['cerdo', 'cerdo', 'cerdo'],
  ];
  const llano = (x, z, r) => { const y = via.suelo(x, z); return [[r, 0], [-r, 0], [0, r], [0, -r]].every(([a, b]) => Math.abs(via.suelo(x + a, z + b) - y) < r * 0.34); };
  const soltar = (lista, x, z, radio) => {
    for (const quien of lista) {
      for (let n = 0; n < 14; n += 1) {
        const [a, r] = [azar() * 6.28, radio * Math.sqrt(azar())];
        const [px, pz] = [x + Math.sin(a) * r, z + Math.cos(a) * r];
        const g = (clases[quien]?.largo ?? 1) * 0.55;
        if (estorba(px, pz) || via.uso(px, pz) === 5 || !cabe(px, pz, g)) continue;
        animal(quien, { x: px, z: pz, casa: [x, z], radio, ...(['mastin', 'lobo'].includes(quien) && { hace: 'quieta' }) });
        break;
      }
    }
  };
  let [n, m, libreDesde, monteDesde] = [0, 0, 0, 0];
  for (let s = ini + 30; s < fin + 60; s += 9) {
    for (const lado of [-1, 1]) {
      const lejos = 15 + azar() * 13;
      const [x, y, z] = via.junto(s, lado * lejos);
      const bien = (r, arbol) => via.libre(x, z, 40) > r && !casas.tocan(x, z, 7) && arboles(x, z) > arbol && Math.abs(via.suelo(x, z) - y) < 6;
      const uso = via.uso(x, z);
      if (uso === 1 || uso === 3) {
        if (s > monteDesde && !enCalle(s) && bien(13, 1.6) && llano(x, z, 3)) { soltar(MONTE[m % MONTE.length], x, z, 5); m += 1; monteDesde = s + (m < MONTE.length ? 130 : 260); }
      } else if (uso !== 2 && uso !== 5 && s > libreDesde && bien(12, 3.5) && llano(x, z, 6)) { soltar(REBANOS[n % REBANOS.length], x, z, 8.5); n += 1; libreDesde = s + 85; }
    }
  }

  const lote = new Lote(banco(), solido, Math.max(1, bancos.length));
  bancos.forEach((b, k) => lote.meter({ a0: bancos.flat(), a1: bancos.flatMap(() => [1, 1, 0, 0]), a2: bancos.flatMap(() => [208, 208, 208, 255]) }, k));
  lote.subir();
  lote.layers.set(1);
  return { vecinos, bancos: lote };
}
