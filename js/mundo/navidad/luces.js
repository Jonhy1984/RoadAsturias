// Las luces de Navidad: arcos sobre la calzada a la entrada de los pueblos, un árbol y bombillas en los aleros de las casas.
import * as T from '../../terceros/three.module.min.js';
import { bola, curvo, ensamblar, palo, tono, unaVez } from '../../dibujo/juguete.js';
import { en, lamina, LETRA } from '../../dibujo/piezas.js';
import { esfera, mezclar, redondeo, torneado } from '../../dibujo/torno.js';
import { AMARILLO, AZUL, MADERA, OSCURO, ROJO, VERDE, VIVOS, caja, repetida, uno } from '../adornos-piezas.js';
import { asiento, cubierta, seLevanta } from '../casas.js';
import { COLORADO, NIEVE } from './gorro.js';
import { POSTE } from './reparto.js';

const TONOS = ['#ff3b30', '#ffd21f', '#35d04a', '#2f8dff', '#ff8a1f', '#ff5fc0'].map(tono);
const CALIDA = tono('#ffe27a');
const [ARRIBA, ABAJO] = [6.9, 6.35]; // de dónde salen los dos cables
const SE_VEN = 420;

/** Las bombillas van pintadas sin sombra, que para eso alucen, y cada una parpadea a su aire. */
export function crearBombillas() {
  const reloj = { value: 0 };
  const material = new T.MeshBasicMaterial();
  material.onBeforeCompile = (programa) => {
    programa.uniforms.reloj = reloj;
    programa.vertexShader = programa.vertexShader.replace('#include <common>', '#include <common>\nuniform float reloj;').replace('#include <color_vertex>', `#include <color_vertex>
      float fase = fract(sin(dot(instanceMatrix[3].xyz, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
      vColor.rgb *= 0.62 + 0.5 * smoothstep(-0.3, 0.6, sin(reloj * (2.0 + fase) + fase * 6.28));`);
  };
  material.customProgramCacheKey = () => 'bombillas';
  return { reloj, material };
}
const cristal = unaVez(() => new T.IcosahedronGeometry(1, 0));

/** Una tanda de bombillas: [[x, y, z, radio, color]…]. */
export function encender(lista, material) {
  const m = repetida(cristal(), material, lista.map(([x, y, z, radio, color]) => [en(x, y, z, { sx: radio, sy: radio, sz: radio }), color]));
  m.castShadow = false;
  return m;
}

// ---------- Los arcos ----------

const cuelga = (x, alto, comba) => alto - comba * (1 - (x / POSTE) ** 2);
const CABLES = [[ARRIBA, 0.45], [ABAJO, 0.75]];

const portico = unaVez(() => {
  const partes = [-1, 1].flatMap((k) => [
    // De caramelo, a franjas
    [torneado(-1.2, 7.1, (v) => 0.15 * redondeo(v, 0.01, 0.01), { vueltas: 9, anillos: 48 }), (p) => (Math.floor(p.y / 0.42) % 2 ? COLORADO : NIEVE), en(k * POSTE, 0, 0)],
    bola(0.27, AMARILLO, en(k * POSTE, 7.25, 0), 14),
  ]);
  for (const [alto, comba] of CABLES) partes.push([curvo(Array.from({ length: 11 }, (_, i) => { const x = POSTE * (i / 5 - 1); return [x, cuelga(x, alto, comba), 0]; }), () => 0.018, 24, 5), OSCURO]);
  return ensamblar(partes);
});

const lazo = (t, radio) => [Math.sin(t) * radio, Math.cos(t) * radio];
/** Lo que cuelga en el medio, con el [0, 0, 0] en su centro: { forma, luces: [[x, y]…] }. */
const COLGANTES = [
  // Una estrella
  unaVez(() => {
    const punta = (i) => lazo((i * Math.PI) / 5, i % 2 ? 0.36 : 0.85);
    const silueta = new T.Shape(Array.from({ length: 10 }, (_, i) => new T.Vector2(...punta(i))));
    return { forma: tallar(silueta, AMARILLO), luces: Array.from({ length: 10 }, (_, i) => punta(i)) };
  }),
  // Una campana con su lazo
  unaVez(() => ({
    forma: ensamblar([
      [torneado(-0.62, 0.62, (v) => redondeo(v, 0.02, 0.12) * (0.32 + 0.4 * (1 - v) ** 3), { vueltas: 20, anillos: 16 }), AMARILLO, en(0, 0, 0, { sz: 0.5 })], bola(0.15, OSCURO, en(0, -0.66, 0), 12),
      ...[-1, 1].map((k) => [esfera(0.26, 0.15, 0.09, 12, 8), COLORADO, en(k * 0.25, 0.68, 0.06, { gz: k * 0.45 })]), bola(0.1, COLORADO, en(0, 0.64, 0.1), 10),
    ]),
    luces: Array.from({ length: 9 }, (_, i) => { const x = (i / 4 - 1) * 0.7; return [x, -0.55 - 0.05 * (1 - x * x)]; }),
  })),
  // Un abetu
  unaVez(() => ({
    forma: ensamblar([
      ...[[-0.6, 0.72, 0.62], [-0.18, 0.56, 0.56], [0.2, 0.4, 0.55]].map(([y, r, h]) => [torneado(0, h, (v) => mezclar(r, 0.05, v), { vueltas: 16, anillos: 5 }), VERDE, en(0, y, 0, { sz: 0.4 })]),
      palo([0, -0.82, 0], [0, -0.55, 0], 0.09, 0.09, MADERA), bola(0.13, AMARILLO, en(0, 0.82, 0), 10),
    ]),
    luces: [[-0.62, -0.56], [-0.2, -0.5], [0.2, -0.5], [0.62, -0.56], [-0.46, -0.14], [0, -0.1], [0.46, -0.14], [-0.3, 0.24], [0.3, 0.24]],
  })),
];

function tallar(silueta, color) {
  const g = new T.ExtrudeGeometry(silueta, { depth: 0.14, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 1 }).translate(0, 0, -0.07);
  g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i));
  return ensamblar([[g, color]]);
}

const TEXTOS = ['BONES FIESTES', 'FELICES FIESTAS'];
const letrero = TEXTOS.map((texto) => unaVez(() => lamina(1024, 176, (l, w, h) => {
  l.fillStyle = '#b3231f';
  l.fillRect(0, 0, w, h);
  l.strokeStyle = '#ffd23d';
  l.lineWidth = 8;
  l.strokeRect(12, 12, w - 24, h - 24);
  l.fillStyle = '#fff6dc';
  l.textAlign = 'center';
  l.textBaseline = 'middle';
  l.font = `800 104px ${LETRA}`;
  l.fillText(texto, w / 2, h / 2 + 6, w - 80);
})));
const [ANCHO_LETRERO, ALTO_LETRERO, MEDIO] = [6.2, 1.06, 5.95];

/** Los arcos de un pueblo: el primero que se ve al entrar lleva el letrero, y los demás, una figura. Apunta sus bombillas en «luces». */
function arcos(via, metros, cual, centro, barniz, luces) {
  const mallas = [];
  const sitios = metros.map((s) => { const p = via.punto(s); return en(p.x - centro.x, p.y - centro.y, p.z - centro.z, { gy: p.rumbo }); });
  mallas.push(repetida(portico(), barniz, sitios.map((m) => [m])));
  const punto = new T.Vector3();
  const luz = (m, x, y, z, radio, color) => luces.push([...punto.set(x, y, z).applyMatrix4(m).toArray(), radio, color]);
  sitios.forEach((m, i) => {
    for (const [k, [alto, comba]] of CABLES.entries()) {
      for (let n = 1; n < 24; n += 1) {
        const x = POSTE * (n / 12 - 1);
        const y = cuelga(x, alto, comba) - 0.13;
        if (k && Math.abs(x) < (i ? 0.95 : ANCHO_LETRERO / 2)) continue;
        luz(m, x, y, 0, 0.11, TONOS[(n + k * 2 + i) % TONOS.length]);
      }
    }
    if (i) {
      const { forma, luces: suyas } = COLGANTES[(cual + i) % COLGANTES.length]();
      const figura = uno(forma, barniz);
      figura.applyMatrix4(m.clone().multiply(en(0, 5.85, 0)));
      mallas.push(figura);
      for (const [x, y] of suyas) for (const cara of [-1, 1]) luz(m, x, 5.85 + y, cara * 0.16, 0.06, CALIDA);
      return;
    }
    const tabla = uno(ensamblar([caja(ANCHO_LETRERO + 0.2, ALTO_LETRERO + 0.2, 0.12, MADERA, en(0, MEDIO, 0)), ...[-1, 1].map((x) => palo([x * 2.4, MEDIO + 0.5, 0], [x * 2.4, 6.75, 0], 0.03, 0.03, OSCURO))]), barniz);
    tabla.applyMatrix4(m);
    mallas.push(tabla);
    const tela = new T.MeshLambertMaterial({ map: letrero[cual % TEXTOS.length]() });
    for (const giro of [0, Math.PI]) {
      const cartel = new T.Mesh(new T.PlaneGeometry(ANCHO_LETRERO, ALTO_LETRERO), tela);
      cartel.applyMatrix4(m.clone().multiply(en(0, MEDIO, giro ? -0.075 : 0.075, { gy: giro })));
      mallas.push(cartel);
    }
    for (let n = 0; n <= 16; n += 1) for (const y of [-0.62, 0.62]) luz(m, (n / 8 - 1) * 3.15, MEDIO + y, 0, 0.07, CALIDA);
  });
  return mallas;
}

// ---------- El árbol ----------

const ALTURA = 6.4;
const falda = (v) => { const piso = (v * 5) % 1; return mezclar(1.95, 0.25, v) * (1.12 - 0.34 * piso); };
const abetu = unaVez(() => {
  const regalo = (x, z, lado, alto, color, cinta) => [
    caja(lado, alto, lado, color, en(x, alto / 2, z, { gy: x })), caja(lado + 0.02, alto + 0.02, lado * 0.2, cinta, en(x, alto / 2, z, { gy: x })), caja(lado * 0.2, alto + 0.02, lado + 0.02, cinta, en(x, alto / 2, z, { gy: x })),
    ...[-1, 1].map((k) => [esfera(lado * 0.2, lado * 0.11, lado * 0.09, 8, 5), cinta, en(x + k * lado * 0.15, alto + lado * 0.08, z, { gz: k * 0.4 })]),
  ];
  const verdes = [tono('#2f7d3a'), tono('#46a04c')];
  return ensamblar([
    palo([0, -0.8, 0], [0, 1.2, 0], 0.24, 0.2, MADERA),
    [torneado(0.9, ALTURA, (v) => falda(v) * redondeo(v, 0.01, 0.03), { vueltas: 22, anillos: 35 }), (p) => (Math.sin(p.x * 9) + Math.sin(p.z * 9 + p.y * 5) > 0.4 ? verdes[1] : verdes[0])],
    // La estrella, tumbada en dos aspas
    ...[0, 1, 2, 3, 4].map((i) => palo([0, ALTURA + 0.2, 0], [Math.sin(i * 1.2566) * 0.5, ALTURA + 0.2 + Math.cos(i * 1.2566) * 0.5, 0], 0.15, 0.03, AMARILLO)),
    ...regalo(1.7, 1.5, 0.7, 0.55, ROJO, AMARILLO), ...regalo(-1.5, 1.7, 0.55, 0.75, AZUL, NIEVE), ...regalo(0.2, 2.2, 0.6, 0.4, VIVOS[5], AMARILLO), ...regalo(2.1, -0.4, 0.5, 0.6, NIEVE, ROJO), ...regalo(-2, -0.7, 0.65, 0.45, AMARILLO, ROJO),
  ]);
});

function arbol({ x, y, z }, centro, barniz, luces) {
  const m = uno(abetu(), barniz);
  const [a, b, c] = [x - centro.x, y - centro.y, z - centro.z];
  m.position.set(a, b, c);
  // Bolas y luces en espiral
  for (let i = 0; i < 90; i += 1) {
    const v = 0.03 + 0.92 * (i / 89);
    const giro = i * 0.62;
    const r = falda(v) + 0.03;
    luces.push([a + Math.cos(giro) * r, b + mezclar(0.9, ALTURA, v), c + Math.sin(giro) * r, i % 6 ? 0.075 : 0.15, i % 6 ? CALIDA : TONOS[(i / 6) % TONOS.length]]);
  }
  return m;
}

// ---------- Las casas ----------

/** Bombillas por el borde del tejado de una casa. */
function aleros(casa, via, centro, luces) {
  const { azotea, cumbre, vuelo } = cubierta(casa);
  const sale = azotea ? 0.32 : vuelo + 0.04;
  const [l, a] = [casa.largo / 2 + sale, casa.ancho / 2 + sale];
  const alto = casa.alto + (azotea ? 0.5 : -0.1);
  // Las dos esquinas de cada fachada con pico y, en medio, la cumbre
  const vuelta = [-1, 1].flatMap((k) => [[-a * k, alto, l * k], ...(azotea ? [] : [[0, alto + cumbre, l * k]]), [a * k, alto, l * k]]);
  const base = en(casa.x - centro.x, asiento(casa, via).suelo - centro.y, casa.z - centro.z, { gy: casa.giro });
  const [p, q, luz] = [new T.Vector3(), new T.Vector3(), new T.Vector3()];
  let n = casa.numero;
  vuelta.forEach((esquina, i) => {
    p.set(...esquina);
    q.set(...vuelta[(i + 1) % vuelta.length]);
    const cuantas = Math.max(1, Math.round(p.distanceTo(q) / 0.75));
    for (let k = 0; k < cuantas; k += 1) luces.push([...luz.copy(p).lerp(q, k / cuantas).applyMatrix4(base).toArray(), 0.13, TONOS[(n += 1) % TONOS.length]]);
  });
}

export function* crearLuces(via, casas, pueblos, barniz, bombillas) {
  const hechos = [];
  for (const [i, { centro, arcos: metros, arbol: suyo, casas: suyas }] of pueblos.entries()) {
    const luces = [];
    const grupo = new T.Group();
    grupo.position.copy(centro);
    grupo.add(...arcos(via, metros, i, centro, barniz, luces));
    if (suyo) grupo.add(arbol(suyo, centro, barniz, luces));
    yield;
    for (const casa of suyas.filter((c) => seLevanta(c, via))) {
      aleros(casa, via, centro, luces);
      yield;
    }
    grupo.add(encender(luces, bombillas));
    hechos.push({ grupo, mover: () => {}, centro: new T.Vector3().copy(centro), lejos: SE_VEN });
  }
  return hechos;
}
