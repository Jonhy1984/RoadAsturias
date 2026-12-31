// Lo que lleva una carretera entera y el tramo de la demo no: las rotondas con su canoa, el puente y las señales de dirección.
import * as T from '../../../js/terceros/three.module.min.js';
import { en, lamina, LETRA } from '../../../js/dibujo/piezas.js';
import { MEDIO_ANCHO } from '../../../js/mundo/carretera.js';
import { anchoDeFlecha, LEE, metroJunto, ponerFlecha, proximaRotonda, rumboEnCarretera } from '../../../js/mundo/de-cara.js';
import { CHAPA, LISO, MADERA, Malla, PIEDRA } from '../mallas.js';

const limitar = (x, a, b) => Math.min(b, Math.max(a, x));
const suave = (a, b, x) => { const t = limitar((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const mezclar = (a, b, t) => a + (b - a) * t;
const caja = (x, y, z) => new T.BoxGeometry(x, y, z);
const ARRIBA = [0, 1, 0];
/** A una tira de arcén se le dice lo verde que es cada punto: de ahí sale la hierba. */
const verdear = (m, verdes) => { for (let k = 0; k < m.puntos; k += 1) m.c[k * 4 + 3] = verdes[k % verdes.length]; return m; };

// ---------- Rotondas ----------

function* rotondas(via, giros, mat, poner) {
  const raya = mat.crear('SOLIDO', { side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
  for (const { x, z, y, radio, dentro, fuera, canoa } of via.rotondas) {
    const isleta = radio - dentro;
    const vuelta = Array.from({ length: 97 }, (_, i) => (i / 96) * Math.PI * 2);
    const aro = (puntos) => vuelta.map((a) => puntos.map(([r, alto, mas = {}]) => ({ p: [x + Math.cos(a) * r, y + alto, z + Math.sin(a) * r], normal: ARRIBA, ...mas, ...(mas.uv === undefined ? {} : { uv: [mas.uv, (a * radio) / 12] }) })));
    poner(new Malla().tira(aro([[isleta, 0.03, { uv: 0 }], [radio + fuera, 0.03, { uv: 1 }]])).pieza(mat.calle), 'asfalto');
    poner(new Malla().tira(aro([[isleta + 0.3, 0.04, { color: '#e9e6dc' }], [isleta + 0.45, 0.04, { color: '#e9e6dc' }]])).pieza(raya), 'raya');
    poner(verdear(new Malla().tira(aro([[radio + fuera - 0.05, -0.07, { color: '#a9a583', uv: 0 }], [radio + fuera + 0.8, -0.16, { color: '#86ba45', uv: 0.3 }], [radio + fuera + 3.5, -0.75, { color: '#79b03e', uv: 0.7 }]])), [0, 0.9, 1]).pieza(mat.arcen), 'arcen');
    // El bordillo, de piezas de hormigón, con su cara
    const bordillo = new Malla().tira(vuelta.map((a) => [[isleta, 0], [isleta, 0.16], [isleta - 0.02, 0.18], [isleta - 0.3, 0.18]].map(([r, alto], i) => ({
      p: [x + Math.cos(a) * r, y + alto, z + Math.sin(a) * r], color: i < 2 ? '#a9a498' : '#c9c4b8', clase: PIEDRA, hueco: i ? 1 : 0.6, normal: i < 2 ? [Math.cos(a), 0, Math.sin(a)] : ARRIBA,
    }))));
    poner(bordillo.pieza(mat.solido), 'hito');
    // La isleta: un montículo de hierba
    const isla = [1, 0.8, 0.6, 0.4, 0.2, 0.02].map((k) => k * (isleta - 0.3));
    const alto = (r) => 0.17 + 1.5 * (1 - suave(3, isleta - 1, r));
    const m = new Malla().tira(vuelta.map((a) => isla.map((r) => { const cae = (alto(r + 0.2) - alto(r - 0.2)) / 0.4; return { p: [x + Math.cos(a) * r, y + alto(r), z + Math.sin(a) * r], color: '#79b03e', uv: [(Math.cos(a) * r) / 6, (Math.sin(a) * r) / 6], normal: new T.Vector3(-Math.cos(a) * cae, 1, -Math.sin(a) * cae).normalize().toArray() }; })));
    poner(verdear(m, [1]).pieza(mat.arcen), 'arcen');
    if (canoa) poner(crearCanoa(en(x, y + alto(0), z, { gy: 0.5 })).pieza(mat.solido), 'casa');
    yield;
  }
  // Por donde se entra y se sale, asfaltado
  for (const puntos of giros) {
    const cada = puntos.filter((_, i) => i % 3 === 0 || i === puntos.length - 1);
    const borde = (p, l) => [p.x - Math.cos(p.rumbo) * l, p.y + 0.02, p.z + Math.sin(p.rumbo) * l];
    poner(new Malla().tira(cada.map((p, i) => [[-1.7, 0], [2, 0.5]].map(([l, u]) => ({ p: borde(p, l), uv: [u, i / 8], normal: ARRIBA })))).pieza(mat.calle), 'asfalto');
    yield;
  }
}

/** La canoa gigante de Arriondas, de fibra roja con la borda de madera, en dos apoyos de hormigón. */
function crearCanoa(donde) {
  const m = new Malla();
  const L = 5.4;
  const manga = (t) => 0.95 * (1 - Math.abs(t) ** 2.6) + 0.02;
  const borda = (t) => 2.75 + 0.75 * Math.abs(t) ** 3.2;
  const quilla = (t) => 1.75 + 0.95 * Math.abs(t) ** 7;
  const punto = (q) => new T.Vector3(...q).applyMatrix4(donde).toArray();
  const casco = (mengua, color) => {
    const filas = Array.from({ length: 33 }, (_, i) => {
      const t = mezclar(-1, 1, i / 32);
      return Array.from({ length: 15 }, (_, k) => {
        const a = (k / 14) * Math.PI;
        const [alto, fondo] = [borda(t), Math.min(borda(t) - 0.02, quilla(t) + mengua)];
        return { p: punto([t * (L - mengua), alto - (alto - fondo) * Math.sin(a) ** 0.75, Math.cos(a) * Math.max(0.01, manga(t) - mengua)]), color: typeof color === 'string' ? color : color(Math.sin(a)), hueco: mengua ? 0.6 : 0.95 };
      });
    });
    m.tira(filas);
  };
  casco(0, (hondo) => (hondo < 0.3 ? '#e8e2d2' : '#a3211c'));
  casco(0.06, '#b9ab8c');
  for (const lado of [-1, 1]) {
    const curva = new T.CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => { const t = mezclar(-1, 1, i / 12); return new T.Vector3(t * L, borda(t), lado * manga(t)); }));
    m.meter(new T.TubeGeometry(curva, 40, 0.05, 6), '#6b452a', donde, MADERA);
  }
  for (const t of [-0.42, 0, 0.42]) m.meter(caja(0.3, 0.05, manga(t) * 1.9), '#8a6238', donde.clone().multiply(en(t * L, 2.55, 0)), MADERA);
  for (const x of [-2.4, 2.4]) m.meter(caja(0.45, 2.6, 0.7), '#a7a49b', donde.clone().multiply(en(x, 0.6, 0)), PIEDRA);
  // Dos palas cruzadas, apoyadas detrás
  for (const k of [-1, 1]) {
    const eje = donde.clone().multiply(en(k * 1.9, -0.2, -1.4)).multiply(new T.Matrix4().makeRotationZ(k * 0.6));
    m.meter(new T.CylinderGeometry(0.05, 0.05, 5.4, 8), '#8a6238', eje.clone().multiply(en(0, 2.7, 0)), MADERA);
    m.meter(new T.SphereGeometry(1, 12, 8), '#d9a520', eje.clone().multiply(en(0, 5.3, 0)).multiply(new T.Matrix4().makeScale(0.28, 0.7, 0.05)), LISO);
  }
  return m;
}

// ---------- El puente de Arriondas ----------

/** De acero que se deja oxidar, con aceras y barandilla de vidrio. A ojo, no medido del de verdad. */
function* puentes(via, mat, poner) {
  const vidrio = mat.crear('SOLIDO', { side: T.DoubleSide, transparent: true, depthWrite: false, defines: { VIDRIO: 1 } });
  for (const [a, b] of via.puentesRio) {
    const cortes = Array.from({ length: Math.ceil((b - a) / 2) + 1 }, (_, i, l = Math.ceil((b - a) / 2)) => a + ((b - a) * i) / l);
    const [dentro, fuera] = [MEDIO_ANCHO + 0.35, MEDIO_ANCHO + 2.9];
    const canto = (s) => { const t = (s - a) / (b - a); return 1.1 + 1.5 * (2 * t - 1) ** 2; };
    const [OXIDO, OSCURO, CLARO] = ['#6e3a22', '#472616', '#85492c'];
    const m = new Malla();
    const v = new Malla();
    const largo = (puntos) => m.tira(cortes.map((s) => puntos(s).map(([l, y, color, clase = CHAPA]) => ({ p: via.junto(s, l, y), color, clase }))));
    // La viga, por debajo y por los lados
    largo((s) => [[-fuera, 0.16, CLARO], [-fuera - 0.1, -canto(s), OXIDO], [-2.4, -canto(s) - 0.35, OSCURO], [2.4, -canto(s) - 0.35, OSCURO], [fuera + 0.1, -canto(s), OXIDO], [fuera, 0.16, CLARO]]);
    for (const k of [-1, 1]) {
      largo(() => [[k * MEDIO_ANCHO, -0.03, '#8f8b82', PIEDRA], [k * dentro, -0.03, '#8f8b82', PIEDRA]]);
      // Bordillo y suelo por separado: en una tira sola el canto sale redondo como un tronco
      const deLado = (filas) => largo(() => (k > 0 ? filas : filas.toReversed()));
      deLado([[k * dentro, -0.05, '#8f8b82', LISO], [k * dentro, 0.17, '#a9a59b', LISO]]);
      deLado([[k * dentro, 0.17, '#a9a59b', LISO], [k * (dentro + 0.16), 0.17, '#a9a59b', LISO]]);
      deLado([[k * (dentro + 0.16), 0.168, '#8b877e', LISO], [k * fuera, 0.168, '#8b877e', LISO]]);
      largo(() => [[k * (fuera - 0.05), 1.2, CLARO], [k * (fuera + 0.06), 1.2, CLARO], [k * (fuera + 0.06), 1.26, CLARO]]);
      v.tira(cortes.map((s) => [0.24, 1.18].map((y) => ({ p: via.junto(s, k * fuera, y), color: '#9fc4c4' }))));
      for (let s = a; s <= b; s += 3) { const [x, y, z] = via.junto(s, k * fuera, 0.7); m.meter(caja(0.07, 1.08, 0.12), OXIDO, en(x, y, z, { gy: via.punto(s).rumbo }), CHAPA); }
    }
    // Dos apoyos en el agua
    for (const t of [0.27, 0.73]) {
      const s = mezclar(a, b, t);
      const p = via.punto(s);
      const pie = (via.lagoCerca(p.x, p.z)?.y ?? via.suelo(p.x, p.z)) - 3;
      const alto = p.y - 1.4 - pie;
      if (alto > 0.5) m.meter(caja(6.5, alto, 1.3), '#8d897f', en(p.x, pie + alto / 2, p.z, { gy: p.rumbo }), PIEDRA);
    }
    poner(m.pieza(mat.casa), 'puente');
    const cristales = v.pieza(vidrio);
    cristales.renderOrder = 6;
    poner(cristales, 'cristal');
    yield;
  }
}

// ---------- Señales ----------

/** Una señal: la chapa con su dibujo por delante, gris por detrás, y sus postes. En sus propias medidas, para poder girarla. */
class Senal extends T.Group {
  constructor(mat, dibujo, [ancho, alto], altura, postes, contorno) {
    super();
    this.matrixAutoUpdate = false;
    Object.assign(dibujo, { anisotropy: 8, colorSpace: T.NoColorSpace });
    const cara = new Malla();
    const n = [0, 0, 1];
    const forma = contorno ?? [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]];
    const plana = (m, z, color, clase, normal) => {
      const desde = m.puntos;
      for (const [u, v] of forma) m.punto([u * ancho, altura + v * alto, z], normal, new T.Color(color), clase, 1, [u + 0.5, v + 0.5]);
      for (let k = 1; k < forma.length - 1; k += 1) m.i.push(desde, desde + k, desde + k + 1);
    };
    plana(cara, 0.06, '#ffffff', LISO, n);
    const hierro = new Malla();
    for (const [x, largo] of postes) hierro.meter(caja(0.08, largo, 0.06), '#8b9298', en(x, altura - alto / 2 + 0.2 - largo / 2 + alto * 0.7, 0), CHAPA);
    plana(hierro, 0.04, '#9aa1a6', CHAPA, [0, 0, -1]);
    this.piezas = [cara.pieza(mat.crear('CHAPA', { side: T.DoubleSide, defines: { LETRERO: 1 }, uniforms: { atlas: { value: dibujo } } })), hierro.pieza(mat.senal)];
    for (const p of this.piezas) p.userData.propia = p.matrix.clone();
    this.add(...this.piezas);
  }

  poner(x, y, z, giro) {
    const M = en(x, y, z, { gy: giro });
    this.sitio = new T.Vector3(x, y, z);
    for (const p of this.piezas) { p.matrix.multiplyMatrices(M, p.userData.propia); p.matrixWorld.copy(p.matrix); }
    return this;
  }
}

const TINTA = '#15181d';
/** Flecha de dirección, blanca y apuntando a la derecha. */
function crearFlecha(mat, nombre) {
  const [ancho, alto] = [anchoDeFlecha(nombre), 0.56];
  const dibujo = lamina(Math.round(ancho * 200), Math.round(alto * 200), (l, w, h) => {
    l.fillStyle = TINTA;
    l.fillRect(0, 0, w, h);
    l.fillStyle = '#d9d9d4';
    l.beginPath();
    for (const [i, [x, y]] of [[8, 8], [w - h * 0.5 - 3, 8], [w - 11, h / 2], [w - h * 0.5 - 3, h - 8], [8, h - 8]].entries()) l[i ? 'lineTo' : 'moveTo'](x, y);
    l.fill();
    Object.assign(l, { fillStyle: TINTA, textAlign: 'center', textBaseline: 'middle', font: `800 65px ${LETRA}` });
    l.fillText(nombre, w / 2 - h * 0.17, h / 2 + 3, w - h);
  });
  const pico = 0.5 - (alto * 0.5) / ancho;
  return new Senal(mat, dibujo, [ancho, alto], 2.2, [[-ancho * 0.2, 3.4]], [[-0.5, -0.5], [pico, -0.5], [0.5, 0], [pico, 0.5], [-0.5, 0.5]]);
}

/** El panel de antes de la rotonda: cada destino con su flecha. */
function crearPanel(mat, destinos) {
  const FILA = 0.56;
  const [ancho, alto] = [Math.max(...destinos.map(([n]) => n.length)) * 0.24 + 1.3, destinos.length * FILA + 0.24];
  const dibujo = lamina(Math.round(ancho * 200), Math.round(alto * 200), (l, w, h) => {
    l.fillStyle = '#d9d9d4';
    l.fillRect(0, 0, w, h);
    Object.assign(l, { strokeStyle: TINTA, lineWidth: 7, fillStyle: TINTA, textBaseline: 'middle', font: `800 72px ${LETRA}` });
    l.strokeRect(9, 9, w - 18, h - 18);
    destinos.forEach(([nombre, flecha], i) => {
      const y = (0.12 + FILA * (i + 0.5)) * 200;
      l.save();
      l.translate(76, y);
      l.rotate(flecha);
      l.beginPath();
      [[0, -42], [32, -4], [11, -4], [11, 40], [-11, 40], [-11, -4], [-32, -4]].forEach(([a, b], k) => l[k ? 'lineTo' : 'moveTo'](a, b));
      l.fill();
      l.restore();
      l.fillText(nombre, 140, y + 4, w - 165);
    });
  });
  return new Senal(mat, dibujo, [ancho, alto], 1.1 + alto / 2, [-1, 1].map((k) => [k * ancho * 0.36, 2 + alto]));
}

/** Las señales de dirección. Las flechas se vuelven hacia quien llega antes de que se puedan leer. */
export class Senales {
  #mirado = { largo: 0, rodado: -Infinity, clave: '' };

  constructor(via, casas, mat, escena) {
    Object.assign(this, { via, casas });
    mat.senal = mat.crear('SOLIDO', { side: T.DoubleSide, defines: { ES_CASA: 1 } });
    this.flechas = (via.ficha.flechas ?? []).map((datos) => {
      const [nombre, cual, angulo, x, z] = datos;
      return Object.assign(crearFlecha(mat, nombre).poner(x, this.#alto(cual, x, z), z, -angulo), { datos });
    });
    this.paneles = (via.ficha.paneles ?? []).map(([x, z, rumbo, destinos]) => crearPanel(mat, destinos).poner(x, via.suelo(x, z), z, Math.PI + rumboEnCarretera(via, metroJunto(via, { x, z }), { x, z }, rumbo, LEE.panel)));
    this.todas = [...this.flechas, ...this.paneles];
    if (this.todas.length) escena.add(...this.todas);
  }

  #alto(cual, x, z) { return Math.max(this.via.rotondas[cual].y - 0.8, this.via.suelo(x, z)); }

  mover(recorrido, rodado, ojo) {
    for (const s of this.todas) s.visible = s.sitio.distanceTo(ojo) < 420;
    if (Math.abs(rodado - this.#mirado.rodado) < 40) return;
    const viene = proximaRotonda(recorrido, rodado);
    const clave = viene ? [viene.rotonda.x, Math.round(viene.entra.x), Math.round(viene.entra.z), viene.pasa.length].join() : '';
    const igual = clave === this.#mirado.clave;
    this.#mirado = { rodado, clave };
    if (igual || !viene) return;
    for (const f of this.flechas) {
      if (this.via.rotondas[f.datos[1]] !== viene.rotonda) continue;
      const { x, z, rumbo } = ponerFlecha(f.datos, viene.rotonda, viene.entra, viene.pasa, this.via, this.casas);
      f.poner(x, this.#alto(f.datos[1], x, z), z, rumbo + Math.PI);
    }
  }
}

/** Todo lo que no se mueve de aquí. @param giros por dónde se pasa en cada rotonda */
export function* levantarObras(via, giros, mat, poner) {
  yield* rotondas(via, giros, mat, poner);
  yield* puentes(via, mat, poner);
}
