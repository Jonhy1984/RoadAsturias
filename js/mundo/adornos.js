// Lo que hay en el último kilómetro antes de las rotondas de salida: la ría en Avilés, el mercado de La Pola en la fiesta de
// los güevos pintos, una mina en Langreo, piraguas en el Sella y la bienvenida de Pola de Lena. Todo de madera pintada.
// Las ideas son de Jonathan; las formas y los sitios exactos, inventados.
import * as T from '../terceros/three.module.min.js';
import { bola, curvo, ensamblar, palo, pintura, tono, unaVez } from '../dibujo/juguete.js';
import { en, lamina, LETRA } from '../dibujo/piezas.js';
import { esfera, mezclar, torneado } from '../dibujo/torno.js';
import { castillete } from './figuras.js';
import { tramoDeSalida } from './salidas.js';

const [BLANCO, MADERA, OSCURO, GRIS, CARBON, PIEL, ROJO, AMARILLO, AZUL, VERDE] = ['#fffdf6', '#b98247', '#3a3d45', '#a9a294', '#22201f', '#e2b27c', '#d8342b', '#ffc83d', '#1f5fa8', '#3f9b3c'].map(tono);
const VIVOS = [ROJO, AMARILLO, AZUL, VERDE, tono('#e8742c'), tono('#a44bb0'), tono('#22a7a0')];
const caja = (x, y, z, color, matriz) => [new T.BoxGeometry(x, y, z), color, matriz];
const uno = (forma, material) => { const m = new T.Mesh(forma, material); m.castShadow = true; m.receiveShadow = true; return m; };

/** Una forma repetida en varios sitios: [matriz, color]. */
function repetida(forma, material, sitios) {
  const m = new T.InstancedMesh(forma, material, sitios.length);
  sitios.forEach(([sitio, color], i) => { m.setMatrixAt(i, sitio); if (color) m.setColorAt(i, color); });
  m.computeBoundingSphere();
  m.castShadow = true;
  return m;
}

// ---------- Gente ----------

const formasDeGente = unaVez(() => ({
  camisa: ensamblar([[torneado(0.78, 1.42, (v) => 0.19 * Math.sin(Math.PI * mezclar(0.24, 0.86, v)) ** 0.6, { vueltas: 16, anillos: 8 }), BLANCO]]),
  resto: ensamblar([
    ...[-0.09, 0.09].map((x) => palo([x, 0.82, 0], [x, 0.04, 0], 0.09, 0.075, OSCURO)),
    bola(0.15, PIEL, en(0, 1.6, 0), 14), [esfera(0.155, 0.1, 0.155, 14, 8), CARBON, en(0, 1.68, -0.02)],
  ]),
  brazo: ensamblar([palo([0, 0, 0], [0, 0.55, 0], 0.055, 0.045, PIEL)]),
}));

/** Gente de pie: [x, y, z, hacia dónde mira]. Con «animan», levantan los brazos y botan. */
function gente(sitios, barniz, animan = false) {
  const { camisa, resto, brazo } = formasDeGente();
  const cuerpos = sitios.map(([x, y, z, giro]) => en(x, y, z, { gy: giro }));
  const camisas = repetida(camisa, barniz, cuerpos.map((c, i) => [c, VIVOS[(i * 5) % VIVOS.length]]));
  const demas = repetida(resto, barniz, cuerpos.map((c) => [c]));
  const suelto = (lado, t) => en(0.2 * lado, 1.3, 0, animan ? { gz: -lado * (0.25 + 0.3 * Math.sin(t)) } : { gz: -lado * 2.75, gx: 0.3 });
  const brazos = repetida(brazo, barniz, cuerpos.flatMap((c, i) => [-1, 1].map((lado) => [c.clone().multiply(suelto(lado, i))])));
  const mallas = [camisas, demas, brazos];
  for (const m of mallas) m.frustumCulled = false;
  let reloj = 0;
  const bote = new T.Matrix4();
  const mover = (dt) => {
    if (!animan) return;
    reloj += dt;
    cuerpos.forEach((c, i) => {
      bote.copy(c);
      bote.elements[13] += Math.abs(Math.sin(reloj * 5 + i * 1.7)) * 0.13;
      camisas.setMatrixAt(i, bote);
      demas.setMatrixAt(i, bote);
      [-1, 1].forEach((lado, k) => brazos.setMatrixAt(i * 2 + k, bote.clone().multiply(suelto(lado, reloj * 9 + i))));
    });
    for (const m of mallas) m.instanceMatrix.needsUpdate = true;
  };
  return { mallas, mover };
}

// ---------- Carteles ----------

/** Un arco sobre la carretera con un letrero que se lee al llegar. */
function arco(texto, { fondo, letra, barniz }) {
  const grupo = new T.Group();
  const ANCHO = 6.4;
  grupo.add(uno(ensamblar([
    ...[-1, 1].flatMap((k) => [palo([k * ANCHO, -1, 0], [k * ANCHO, 6.6, 0], 0.2, 0.16, MADERA), bola(0.3, AMARILLO, en(k * ANCHO, 6.75, 0))]),
    caja(ANCHO * 2, 1.7, 0.16, MADERA, en(0, 5.6, 0)),
  ]), barniz));
  const dibujo = lamina(1024, 136, (l, w, h) => {
    l.fillStyle = fondo;
    l.fillRect(0, 0, w, h);
    l.strokeStyle = letra;
    l.lineWidth = 6;
    l.strokeRect(9, 9, w - 18, h - 18);
    l.fillStyle = letra;
    l.textAlign = 'center';
    l.textBaseline = 'middle';
    let cuerpo = 84;
    do { cuerpo -= 2; l.font = `800 ${cuerpo}px ${LETRA}`; } while (l.measureText(texto).width > w - 70);
    l.fillText(texto, w / 2, h / 2 + 4);
  });
  const tela = new T.MeshLambertMaterial({ map: dibujo });
  // Se lee por los dos lados, porque también se pasa de vuelta
  for (const giro of [0, Math.PI]) {
    const cartel = new T.Mesh(new T.PlaneGeometry(ANCHO * 2 - 0.3, 1.5), tela);
    cartel.position.set(0, 5.6, giro ? -0.1 : 0.1);
    cartel.rotation.y = giro;
    grupo.add(cartel);
  }
  return grupo;
}

/** Una cuerda de banderines de lado a lado de la carretera. */
const banderines = unaVez(() => {
  const partes = [-1, 1].map((k) => palo([k * 6, -1, 0], [k * 6, 5.6, 0], 0.09, 0.07, MADERA));
  const cuelga = (x) => 5.4 - 0.7 * (1 - (x / 6) ** 2);
  partes.push([curvo(Array.from({ length: 9 }, (_, i) => { const x = -6 + i * 1.5; return [x, cuelga(x), 0]; }), () => 0.02, 24, 5), OSCURO]);
  for (let i = 0; i < 17; i += 1) {
    const x = -5.6 + i * 0.7;
    partes.push([new T.ConeGeometry(0.24, 0.55, 3).rotateX(Math.PI), VIVOS[i % VIVOS.length], en(x, cuelga(x) - 0.28, 0, { sz: 0.12 })]);
  }
  return ensamblar(partes);
});

// ---------- Avilés ----------

const barco = unaVez(() => {
  const casco = torneado(-3.4, 3.4, (v) => 1.25 * Math.sin(Math.PI * mezclar(0.1, 0.95, v)) ** 0.7, { vueltas: 18, anillos: 16 }).rotateX(Math.PI / 2);
  // La mitad de arriba se aplasta: es la cubierta
  const { position } = casco.attributes;
  for (let i = 0; i < position.count; i += 1) if (position.getY(i) > 0.35) position.setY(i, 0.35);
  return ensamblar([
    [casco, (p) => (p.y > 0.3 ? MADERA : p.y > 0 ? BLANCO : ROJO)],
    caja(1.3, 1.2, 1.5, BLANCO, en(0, 0.95, -0.9)), caja(1.6, 0.14, 1.9, AZUL, en(0, 1.6, -0.9)), caja(1.32, 0.4, 0.9, OSCURO, en(0, 1.15, -0.6)),
    palo([0, 0.3, 1], [0, 3.6, 0.8], 0.07, 0.05, MADERA), palo([0, 1.1, 1], [0, 2.7, 2.9], 0.05, 0.04, MADERA),
    ...[-1, 1].map((k) => [new T.TorusGeometry(0.22, 0.07, 8, 16).rotateY(Math.PI / 2), AMARILLO, en(k * 1.0, 0.35, 0.6)]),
  ]);
});

/** Una grúa de puerto, con las patas en el agua de la otra orilla. */
const grua = unaVez(() => {
  const viga = (a, b, g = 0.28, c = AZUL) => palo(a, b, g, g, c, [0.01, 0.01]);
  return ensamblar([
    ...[-3, 3].flatMap((x) => [-2.5, 2.5].map((z) => viga([x, -4, z], [x * 0.6, 14, z * 0.7], 0.34))),
    ...[4, 9].flatMap((y) => [[-1, -1, 1, -1], [-1, 1, 1, 1], [-1, -1, -1, 1], [1, -1, 1, 1]].map(([a, b, c, d]) => viga([a * 2.6, y, b * 2.2], [c * 2.6, y, d * 2.2], 0.16))),
    caja(5, 3, 4.4, AMARILLO, en(0, 15.4, 0)), caja(5.1, 0.9, 1.4, OSCURO, en(0, 15.8, 1.7)),
    viga([0, 16, 1.5], [0, 27, 19], 0.36), viga([0, 17, -1], [0, 23, -1], 0.24), viga([0, 23, -1], [0, 27, 19], 0.08, OSCURO),
    viga([0, 27, 19], [0, 9, 19], 0.05, OSCURO), caja(0.8, 1, 0.8, ROJO, en(0, 8.6, 19)),
  ]);
});

const barandilla = unaVez(() => ensamblar([
  // Cajas a secas: hay casi doscientos tramos y de redondo pesaban más que media ciudad
  ...[-1, 1].map((z) => caja(0.1, 1.65, 0.1, BLANCO, en(0, 0.22, z))),
  ...[0.55, 1.05].map((y) => caja(0.08, 0.08, 4.05, BLANCO, en(0, y, 0))),
]));

function* aviles(via, tramo, barniz) {
  const enSuelo = (m, lado) => { const [x, , z] = tramo.junto(m, lado); return [x, via.suelo(x, z), z]; };
  const vera = new T.Group();
  const postes = [];
  for (let m = 40; m < 790; m += 4) postes.push([en(...enSuelo(m, 9.6), { gy: tramo.rumbo(m) })]);
  for (let i = 0; i < postes.length; i += 40) {
    vera.add(repetida(barandilla(), barniz, postes.slice(i, i + 40)));
    yield;
  }
  const [cx, , cz] = tramo.junto(420, 30);
  const adornos = [{ grupo: vera, centro: new T.Vector3(cx, 4, cz), lejos: 750, mover() {} }];
  for (const [m, lado] of [[250, 104], [330, 106], [610, 104]]) {
    const g = uno(grua(), barniz);
    const [x, , z] = tramo.junto(m, lado);
    g.position.set(x, 3, z);
    g.rotation.y = tramo.rumbo(m) + Math.PI / 2 + (m % 7) * 0.12;
    vera.add(g);
  }
  yield;
  [[130, 34, 0.2], [215, 52, 3.3], [370, 30, 0.1], [455, 62, 2.9], [560, 36, 0.3], [690, 48, 3.0]].forEach(([m, lado, giro], i) => {
    const b = uno(barco(), barniz);
    const [x, , z] = tramo.junto(m, lado);
    b.position.set(x, 2, z);
    b.rotation.order = 'YXZ';
    b.scale.setScalar(1.5);
    b.rotation.y = tramo.rumbo(m) + giro;
    vera.add(b);
    let reloj = i * 2;
    const antes = adornos[0].mover;
    adornos[0].mover = (dt) => { antes(dt); reloj += dt; b.position.y = 2.1 + Math.sin(reloj * 1.1) * 0.09; b.rotation.z = Math.sin(reloj * 0.8) * 0.045; };
  });
  return adornos;
}

// ---------- La Pola ----------

/** Un huevo pinto: con sus franjas, sus lunares y sus zigzags. */
function huevo(fondo, dibujo, raya) {
  return ensamblar([[esfera(0.36, 0.5, 0.36, 36, 30), (p) => {
    const a = Math.atan2(p.z, p.x);
    const zigzag = 0.045 * (((a / Math.PI) * 6 + 12) % 2 < 1 ? ((a / Math.PI) * 6 + 12) % 1 : 1 - (((a / Math.PI) * 6 + 12) % 1));
    if (Math.abs(p.y - zigzag) < 0.035 || Math.abs(Math.abs(p.y) - 0.3) < 0.022) return raya;
    if (Math.abs(Math.abs(p.y) - 0.18) < 0.05 && Math.cos(a * 8) > 0.35) return dibujo;
    return fondo;
  }]]);
}
const huevos = unaVez(() => [huevo(ROJO, AMARILLO, BLANCO), huevo(AZUL, BLANCO, AMARILLO), huevo(AMARILLO, ROJO, VERDE), huevo(VERDE, BLANCO, ROJO), huevo(VIVOS[5], AMARILLO, BLANCO)]);
const peana = unaVez(() => ensamblar([[torneado(-0.6, 0.55, (v) => mezclar(1.05, 0.72, v), { vueltas: 26, anillos: 6 }), GRIS]]));

/** Un puesto del mercado, con el toldo a rayas. El toldo cae hacia +z, que es donde está la gente. */
const puestos = unaVez(() => [ROJO, AZUL, VERDE, VIVOS[4]].map((color, k) => {
  const partes = [caja(3.2, 0.85, 1.1, MADERA, en(0, 0.42, 0.3)), caja(3.3, 0.06, 1.25, BLANCO, en(0, 0.88, 0.3))];
  for (const x of [-1.6, 1.6]) for (const [z, y] of [[-0.9, 2.7], [1.1, 2.2]]) partes.push(palo([x, -0.4, z], [x, y, z], 0.05, 0.05, MADERA));
  for (let i = 0; i < 8; i += 1) {
    partes.push(caja(0.43, 0.05, 2.5, i % 2 ? BLANCO : color, en(-1.505 + i * 0.43, 2.45, 0.15, { gx: 0.24 })), caja(0.43, 0.28, 0.04, i % 2 ? BLANCO : color, en(-1.505 + i * 0.43, 2.03, 1.36)));
  }
  // El género: huevos de colores, quesos o manzanas
  for (let i = 0; i < 18; i += 1) {
    const [x, z] = [-1.4 + (i % 9) * 0.35, 0.1 + Math.floor(i / 9) * 0.4];
    if (k % 2 === 0) partes.push([esfera(0.09, 0.13, 0.09, 10, 8), VIVOS[(i * 3 + k) % VIVOS.length], en(x, 1.02, z)]);
    else if (k === 1) partes.push([torneado(-0.07, 0.07, () => 0.14, { vueltas: 14, anillos: 2 }), i % 3 ? AMARILLO : BLANCO, en(x, 0.98, z)]);
    else partes.push(bola(0.1, i % 2 ? ROJO : VERDE, en(x, 1, z), 10));
  }
  return ensamblar(partes);
}));

function* laPola(via, tramo, barniz) {
  const adornos = [];
  const enSuelo = (m, lado) => { const [x, , z] = tramo.junto(m, lado); return [x, via.suelo(x, z), z]; };
  // Tres tandas de mercado, para que solo se mueva y se pinte lo que está cerca
  for (const desde of [60, 200, 340]) {
    const grupo = new T.Group();
    const porClase = puestos().map(() => []);
    const personas = [];
    for (let i = 0; i < 7; i += 1) {
      for (const k of [-1, 1]) {
        const m = desde + 10 + i * 16 + (k > 0 ? 7 : 0);
        const mira = tramo.rumbo(m) + (k > 0 ? -Math.PI / 2 : Math.PI / 2) * -1;
        const aLaCalle = mira + Math.PI;
        porClase[(i + (k > 0 ? 2 : 0)) % 4].push([en(...enSuelo(m, 10.4 * k), { gy: aLaCalle })]);
        personas.push([...enSuelo(m + 0.5, 11.2 * k), aLaCalle], [...enSuelo(m - 0.9, 7.9 * k), mira + 0.3], [...enSuelo(m + 1.2 + (i % 3) * 0.4, 7.6 * k), mira - 0.4]);
        if (i % 2 === 0) personas.push([...enSuelo(m + 5, 7.2 * k), aLaCalle + 0.5]);
      }
    }
    porClase.forEach((sitios, i) => { if (sitios.length) grupo.add(repetida(puestos()[i], barniz, sitios)); });
    yield;
    const { mallas } = gente(personas, barniz);
    grupo.add(...mallas);
    grupo.add(repetida(banderines(), barniz, [0, 32, 64, 96].map((m) => [en(...tramo.junto(desde + 2 + m, 0), { gy: tramo.rumbo(desde + 2 + m) })])));
    yield;
    [[desde + 54, 14.6], [desde + 124, -8.8]].forEach(([m, lado], i) => {
      const [x, y, z] = enSuelo(m, lado);
      const pie = uno(peana(), barniz);
      pie.position.set(x, y, z);
      const h = uno(huevos()[(desde / 20 + i * 2) % 5 | 0], barniz);
      h.position.set(x, y + 2.35, z);
      h.scale.setScalar(3.9);
      grupo.add(pie, h);
    });
    const [x, y, z] = tramo.junto(desde + 60, 0);
    adornos.push({ grupo, centro: new T.Vector3(x, y, z), lejos: 420, mover() {} });
    yield;
  }
  const cartel = arco('Fiesta de los Güevos Pintos', { fondo: '#b5342a', letra: '#fff3d6', barniz });
  cartel.position.set(...tramo.junto(48, 0));
  cartel.rotation.y = tramo.rumbo(48) + Math.PI;
  adornos[0].grupo.add(cartel);
  return adornos;
}

// ---------- Langreo ----------

const vagoneta = unaVez(() => ensamblar([
  caja(1.1, 0.8, 1.8, AMARILLO, en(0, 0.85, 0)), caja(1.2, 0.1, 1.9, OSCURO, en(0, 1.25, 0)),
  ...[-0.55, 0.55].flatMap((x) => [-0.55, 0.55].map((z) => [torneado(-0.05, 0.05, () => 0.25, { vueltas: 16, anillos: 2 }), OSCURO, en(x, 0.3, z, { gz: Math.PI / 2 })])),
  ...Array.from({ length: 14 }, (_, i) => bola(0.2 + (i % 3) * 0.05, CARBON, en(-0.35 + (i % 4) * 0.23, 1.33 + (i % 2) * 0.1, -0.7 + ((i * 5) % 14) * 0.105), 7)),
]));
const bocamina = unaVez(() => {
  const LADRILLO = tono('#c56a45');
  const partes = [[esfera(11, 8.5, 9, 30, 20), tono('#5f9e3a'), en(0, -1, -8.6)], caja(9, 5.6, 5, LADRILLO, en(0, 1.8, -2.4)), caja(9.6, 0.5, 5.4, GRIS, en(0, 4.8, -2.4)), caja(3, 3, 0.12, CARBON, en(0, 1.4, 0.13)), [new T.CylinderGeometry(1.5, 1.5, 0.12, 28).rotateX(Math.PI / 2), CARBON, en(0, 2.9, 0.13)]];
  for (let i = 0; i <= 10; i += 1) { const a = (i / 10) * Math.PI; partes.push(caja(0.5, 0.42, 0.4, GRIS, en(Math.cos(a) * 1.8, 2.9 + Math.sin(a) * 1.8, 0.2, { gz: a }))); }
  for (const x of [-1.8, 1.8]) partes.push(caja(0.45, 3.8, 0.4, GRIS, en(x, 1, 0.2)));
  return ensamblar(partes);
});
const casco = unaVez(() => ensamblar([[esfera(0.2, 0.15, 0.2, 14, 8), AMARILLO, en(0, 1.7, 0)], bola(0.05, BLANCO, en(0, 1.74, 0.19), 8)]));

function* langreo(via, tramo, barniz) {
  const enSuelo = (m, lado) => { const [x, , z] = tramo.junto(m, lado); return [x, via.suelo(x, z), z]; };
  const grupo = new T.Group();
  const MEDIO = 470;
  const pozo = uno(ensamblar(castillete()), barniz);
  yield;
  pozo.scale.setScalar(2.1);
  pozo.position.set(...enSuelo(MEDIO, 38));
  pozo.position.y += 1.2;
  pozo.rotation.y = tramo.rumbo(MEDIO) + Math.PI / 2;
  const boca = uno(bocamina(), barniz);
  boca.position.set(...enSuelo(MEDIO + 62, 21));
  boca.rotation.y = tramo.rumbo(MEDIO + 62) + Math.PI;
  grupo.add(pozo, boca);
  // La vía va junto a la carretera, de la boca de la mina hacia atrás
  const carriles = [];
  for (let m = MEDIO - 70; m < MEDIO + 62; m += 1.5) carriles.push([en(...enSuelo(m, 21), { gy: tramo.rumbo(m) })]);
  grupo.add(repetida(ensamblar([...[-0.45, 0.45].map((x) => caja(0.08, 0.12, 1.6, OSCURO, en(x, 0.16, 0))), caja(1.5, 0.1, 0.28, MADERA, en(0, 0.06, 0))]), barniz, carriles));
  yield;
  const TREN = 5;
  const tren = repetida(vagoneta(), barniz, Array.from({ length: TREN }, () => [en()]));
  tren.frustumCulled = false;
  const montones = ensamblar([[new T.ConeGeometry(4.2, 3.6, 22, 5), CARBON, en(0, 1.4, 0)], ...Array.from({ length: 26 }, (_, i) => bola(0.3 + (i % 4) * 0.09, CARBON, en(Math.cos(i * 2.4) * (4.3 - (i % 5) * 0.7), 0.1 + (i % 5) * 0.62, Math.sin(i * 2.4) * (4.3 - (i % 5) * 0.7)), 8))]);
  grupo.add(tren, repetida(montones, barniz, [[MEDIO - 30, 31], [MEDIO - 42, 34], [MEDIO + 34, 32]].map(([m, l]) => [en(...enSuelo(m, l))])));
  const mineros = [[-52, 17.5], [-47, 17.8], [-20, 17.4], [6, 17.6], [9, 18], [38, 17.4], [52, 17.6]].map(([d, l], i) => [...enSuelo(MEDIO + d, l), tramo.rumbo(MEDIO + d) - Math.PI / 2 + ((i % 3) - 1) * 0.5]);
  const { mallas } = gente(mineros, barniz);
  grupo.add(...mallas, repetida(casco(), barniz, mineros.map(([x, y, z, giro]) => [en(x, y, z, { gy: giro })])));
  let reloj = 0;
  const mover = (dt) => {
    // El trenín va y viene, y se mete en la mina
    reloj += dt;
    const ida = 0.5 - 0.5 * Math.cos(reloj * 0.12);
    for (let i = 0; i < TREN; i += 1) {
      const m = mezclar(MEDIO - 58, MEDIO + 72, ida) - i * 2.3;
      const [x, y, z] = enSuelo(m, 21);
      tren.setMatrixAt(i, en(x, y + 0.2, z, { gy: tramo.rumbo(m) }));
    }
    tren.instanceMatrix.needsUpdate = true;
  };
  mover(0);
  const [x, y, z] = tramo.junto(MEDIO, 15);
  return [{ grupo, centro: new T.Vector3(x, y, z), lejos: 520, mover }];
}

// ---------- Arriondas ----------

const piragua = unaVez(() => {
  const casco = torneado(-2.7, 2.7, (v) => 0.36 * Math.sin(Math.PI * mezclar(0.02, 0.98, v)) ** 0.75, { vueltas: 16, anillos: 18 }).rotateX(Math.PI / 2);
  const { position } = casco.attributes;
  for (let i = 0; i < position.count; i += 1) if (position.getY(i) > 0.16) position.setY(i, 0.16);
  return ensamblar([[casco, BLANCO]]);
});
const palista = unaVez(() => ensamblar([
  ...[-0.75, 0.75].flatMap((z) => [
    [torneado(0.1, 0.72, (v) => 0.19 * Math.sin(Math.PI * mezclar(0.3, 0.86, v)) ** 0.6, { vueltas: 14, anillos: 8 }), z > 0 ? AMARILLO : ROJO, en(0, 0, z)],
    bola(0.14, PIEL, en(0, 0.9, z), 12), [esfera(0.15, 0.11, 0.15, 12, 8), z > 0 ? AZUL : VERDE, en(0, 0.97, z)],
  ]),
]));
const pala = unaVez(() => ensamblar([palo([-1.05, 0, 0], [1.05, 0, 0], 0.03, 0.03, MADERA), ...[-1, 1].map((k) => [esfera(0.24, 0.1, 0.03, 12, 8), AMARILLO, en(k * 1.12, 0, 0)])]));

function* arriondas(via, tramo, barniz) {
  const AGUA = 30.5;
  const [DESDE, HASTA] = [-60, 800];
  const PIRAGUAS = 16;
  const grupo = new T.Group();
  const nada = () => [en()];
  const [cascos, gentes, palas] = [
    repetida(piragua(), barniz, Array.from({ length: PIRAGUAS }, (_, i) => [en(), VIVOS[i % VIVOS.length]])),
    repetida(palista(), barniz, Array.from({ length: PIRAGUAS }, nada)), repetida(pala(), barniz, Array.from({ length: PIRAGUAS * 2 }, nada)),
  ];
  for (const m of [cascos, gentes, palas]) { m.frustumCulled = false; grupo.add(m); }
  yield;
  // Cada una a su aire: carril, velocidad y por dónde va
  const flota = Array.from({ length: PIRAGUAS }, (_, i) => ({ lado: 23 + ((i * 7) % 11) * 2.1, ritmo: 2.2 + ((i * 5) % 7) * 0.22, m: DESDE + ((i * 0.618) % 1) * (HASTA - DESDE), fase: i * 1.9 }));
  const mover = (dt) => {
    flota.forEach((p, i) => {
      p.m += p.ritmo * dt;
      if (p.m > HASTA) p.m = DESDE;
      p.fase += dt * 5;
      const [x, , z] = tramo.junto(p.m, p.lado + Math.sin(p.m / 23 + i) * 1.4);
      // En las puntas se hunden un poco, para que no aparezcan de golpe
      const hondo = Math.min(0, (Math.min(p.m - DESDE, HASTA - p.m) - 12) * 0.12);
      const sitio = en(x, AGUA + 0.06 + hondo + Math.sin(p.fase * 0.4) * 0.03, z, { gy: tramo.rumbo(p.m), gz: Math.sin(p.fase) * 0.05, sx: 1.5, sy: 1.5, sz: 1.5 });
      cascos.setMatrixAt(i, sitio);
      gentes.setMatrixAt(i, sitio);
      [-0.75, 0.75].forEach((delante, k) => palas.setMatrixAt(i * 2 + k, sitio.clone().multiply(en(0, 0.62, delante + 0.32, { gz: Math.sin(p.fase) * 0.5, gy: Math.cos(p.fase) * 0.45 }))));
    });
    for (const m of [cascos, gentes, palas]) m.instanceMatrix.needsUpdate = true;
  };
  mover(0);
  const [cx, , cz] = tramo.junto(400, 25);
  const adornos = [{ grupo, centro: new T.Vector3(cx, AGUA, cz), lejos: 700, mover }];
  // La gente que anima desde la orilla
  for (const desde of [180, 430, 660]) {
    const orilla = new T.Group();
    const g = gente(Array.from({ length: 11 }, (_, i) => {
      const m = desde + i * 2.1;
      const [x, , z] = tramo.junto(m, 10.6 + (i % 3) * 0.7);
      return [x, via.suelo(x, z), z, tramo.rumbo(m) - Math.PI / 2];
    }), barniz, true);
    orilla.add(...g.mallas);
    const [x, y, z] = tramo.junto(desde + 10, 11);
    adornos.push({ grupo: orilla, centro: new T.Vector3(x, y, z), lejos: 260, mover: g.mover });
    yield;
  }
  return adornos;
}

// ---------- Pola de Lena ----------

/** Una bici gigante de madera, a lo largo de z. */
const biciGigante = unaVez(() => {
  const tubo = (a, b, g = 0.09, c = AZUL) => palo([0, ...a], [0, ...b], g, g, c, [0.02, 0.02]);
  const rueda = (z) => [
    [new T.TorusGeometry(1.35, 0.1, 10, 40).rotateY(Math.PI / 2), OSCURO, en(0, 1.45, z)], [new T.TorusGeometry(1.2, 0.05, 8, 40).rotateY(Math.PI / 2), AMARILLO, en(0, 1.45, z)],
    ...Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * Math.PI; return palo([0, 1.45 + Math.sin(a) * 1.2, z + Math.cos(a) * 1.2], [0, 1.45 - Math.sin(a) * 1.2, z - Math.cos(a) * 1.2], 0.02, 0.02, BLANCO, [0.01, 0.01]); }),
    bola(0.16, ROJO, en(0, 1.45, z)),
  ];
  return ensamblar([
    ...rueda(-2), ...rueda(2),
    tubo([1.45, -2], [1.4, -0.15]), tubo([1.4, -0.15], [3.35, -0.75]), tubo([1.45, -2], [3.1, -0.68], 0.07), tubo([3.1, -0.68], [3.2, 1.3]), tubo([1.4, -0.15], [2.75, 1.42], 0.12), tubo([3.45, 1.24], [1.45, 2], 0.09, ROJO),
    tubo([3.35, -0.75], [3.75, -0.87], 0.07, OSCURO), [esfera(0.17, 0.09, 0.42, 14, 10), OSCURO, en(0, 3.8, -0.85)],
    palo([-0.55, 3.62, 1.35], [0.55, 3.62, 1.35], 0.06, 0.06, OSCURO), ...[-0.55, 0.55].map((x) => [curvo([[x, 3.62, 1.35], [x, 3.6, 1.8], [x, 3.25, 1.85], [x, 3.1, 1.55]], () => 0.06, 12, 8), ROJO]),
    [torneado(-0.04, 0.04, () => 0.36, { vueltas: 24, anillos: 2 }), GRIS, en(0.14, 1.4, -0.15, { gz: Math.PI / 2 })],
    ...[[-1.35, 1], [1.35, 1]].map(([z]) => caja(0.5, 0.5, 0.9, GRIS, en(0, 0.02, z * 1.48))),
  ]);
});

/** Un maillot tendido, visto de frente. */
const maillot = unaVez(() => ensamblar([
  caja(0.74, 0.95, 0.06, BLANCO, en(0, -0.5, 0)), ...[-1, 1].map((k) => caja(0.42, 0.3, 0.06, BLANCO, en(k * 0.5, -0.2, 0, { gz: k * -0.55 }))),
]));

/** Ánimos pintados en el asfalto, como en los puertos. */
function pintada(texto) {
  const dibujo = lamina(512, 256, (l, w, h) => {
    l.clearRect(0, 0, w, h);
    l.fillStyle = 'rgba(255,253,246,.93)';
    l.textAlign = 'center';
    l.textBaseline = 'middle';
    let cuerpo = 200;
    do { cuerpo -= 4; l.font = `800 ${cuerpo}px ${LETRA}`; } while (l.measureText(texto).width > w - 20);
    l.fillText(texto, w / 2, h / 2);
  });
  return new T.MeshLambertMaterial({ map: dibujo, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
}

function* lena(via, tramo, barniz) {
  const enSuelo = (m, lado) => { const [x, , z] = tramo.junto(m, lado); return [x, via.suelo(x, z), z]; };
  const entrada = new T.Group();
  const cartel = arco('Lena, paraíso ciclista', { fondo: '#1f5fa8', letra: '#ffd23d', barniz });
  cartel.position.set(...tramo.junto(150, 0));
  cartel.rotation.y = tramo.rumbo(150) + Math.PI;
  const bici = uno(biciGigante(), barniz);
  // De perfil para quien llega
  bici.position.set(...enSuelo(168, 13));
  bici.rotation.y = tramo.rumbo(168) + Math.PI / 2 - 0.2;
  bici.scale.setScalar(1.35);
  entrada.add(cartel, bici);
  yield;
  const [ex, ey, ez] = tramo.junto(160, 0);
  const adornos = [{ grupo: entrada, centro: new T.Vector3(ex, ey, ez), lejos: 480, mover() {} }];
  // Palos con maillots tendidos de lado a lado: amarillo, verde, de lunares…
  const COLORES = [AMARILLO, VERDE, ROJO, BLANCO, AZUL, VIVOS[4]];
  for (const [desde, palabra] of [[230, '¡Aúpa!'], [420, '¡Venga!'], [610, '¡Puxa!']]) {
    const grupo = new T.Group();
    for (let i = 0; i < 3; i += 1) {
      const m = desde + 25 + i * 28;
      const sitio = en(...tramo.junto(m, 0), { gy: tramo.rumbo(m) });
      const cuerda = uno(ensamblar([...[-6, 6].map((x) => palo([x, -1, 0], [x, 6, 0], 0.1, 0.08, MADERA)), palo([-6, 5.8, 0], [6, 5.8, 0], 0.025, 0.025, OSCURO, [0.01, 0.01])]), barniz);
      cuerda.applyMatrix4(sitio);
      grupo.add(cuerda, repetida(maillot(), barniz, Array.from({ length: 7 }, (_, k) => [sitio.clone().multiply(en(-4.5 + k * 1.5, 5.75, 0)), COLORES[(k + i) % COLORES.length]])));
    }
    yield;
    const letras = new T.Mesh(new T.PlaneGeometry(5.4, 7).rotateX(-Math.PI / 2).rotateY(Math.PI), pintada(palabra));
    letras.position.set(...tramo.junto(desde, 0, 0.05));
    letras.rotation.set(-Math.atan2(tramo.junto(desde + 3, 0)[1] - tramo.junto(desde - 3, 0)[1], 6), tramo.rumbo(desde), 0, 'YXZ');
    letras.receiveShadow = true;
    const g = gente(Array.from({ length: 22 }, (_, i) => {
      const k = i % 2 ? 1 : -1;
      const m = desde + 6 + i * 3.4 + ((i * 7) % 5) * 0.4;
      return [...enSuelo(m, k * (6.4 + (i % 3) * 0.6)), tramo.rumbo(m) - (k * Math.PI) / 2 - k * 0.5];
    }), barniz, true);
    grupo.add(letras, ...g.mallas);
    const [x, y, z] = tramo.junto(desde + 40, 0);
    adornos.push({ grupo, centro: new T.Vector3(x, y, z), lejos: 330, mover: g.mover });
    yield;
  }
  return adornos;
}

// ---------- Reparto ----------

const DE = { Avilés: aviles, 'La Pola': laPola, Langreo: langreo, Arriondas: arriondas, 'Pola de Lena': lena };
/** Lo que hay que dejar despejado en cada sitio: [de qué metro, a cuál, a qué distancias de la carretera]. */
const DESPEJAR = {
  Avilés: [[0, 800, [8, 13, 18]]],
  'La Pola': [[45, 480, [-16, -11, -7, 7, 11, 16]]],
  Langreo: [[340, 555, [8, 13, 18, 23, 28, 33, 38, 43, 48, 53]]],
  Arriondas: [[0, 830, [8, 13, 18]]],
  'Pola de Lena': [[110, 720, [-12, -7, 7, 12, 17]]],
};

/** Sitios donde no puede crecer nada ni haber casas. */
export function pisadoEnSalidas(via) {
  return Object.entries(DESPEJAR).flatMap(([nombre, trozos]) => {
    const tramo = tramoDeSalida(via, nombre);
    if (!tramo) return [];
    return trozos.flatMap(([desde, hasta, lados]) => Array.from({ length: Math.ceil((hasta - desde) / 5) }, (_, i) => lados.map((lado) => {
      const [x, , z] = tramo.junto(desde + i * 5, lado);
      return { x, z };
    })).flat());
  });
}

/** Los adornos de las salidas por las que pasa esa carretera: [{ grupo, centro, lejos, mover }]. */
export function* crearAdornos(via) {
  const adornos = [];
  const barniz = pintura(0.4);
  for (const [nombre, hacer] of Object.entries(DE)) {
    const tramo = tramoDeSalida(via, nombre);
    if (tramo) adornos.push(...yield* hacer(via, tramo, barniz));
  }
  return adornos;
}
