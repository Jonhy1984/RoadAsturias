// La casa de la familia: la casa, el taller, el prado de al lado, y los dos que viven en ella, que nunca están quietos.
// Ejes: +z hacia la carretera, +y arriba y el suelo en y = 0.
import * as T from '../../terceros/three.module.min.js';
import { ensamblar, tono } from '../../dibujo/juguete.js';
import { en, lamina, LETRA } from '../../dibujo/piezas.js';
import { COLOR as C, aro, bloque, cono, deLado, huevo, malla, mover as llevar, muro, silueta, vara, veces, ventana } from '../lugar/formas.js';
import { crearEl, crearElla } from './gente.js';

const [CAL, OBRA, HOJA, NARANJA, BARRO] = ['#f3f4ee', '#b4b0a6', '#4f9a35', '#f28c1e', '#c9764f'].map(tono);
const [OSCURA, ROJIZA, TEJA, TEJA_CLARA, MOSAICO] = ['#3b2721', '#8f4324', '#c4532f', '#dd7a4e', '#3f8fd0'].map(tono);

// ---------- La casa ----------

const X = -1.5; // su centro
const [MEDIA, FONDO, FRENTE] = [6.5, 7, -0.1]; // la mitad de su ancho, el fondo y por dónde va la fachada
const [PIEDRA, ALERO, CUMBRE] = [2.9, 4.9, 7.07]; // hasta dónde sube la piedra, la pared en las esquinas y la pared en el medio
const CAIDA = Math.atan2(CUMBRE - ALERO, MEDIA);
/** Lo alto que va el tejado a esa distancia del medio. */
const bajo = (x) => CUMBRE - Math.abs(x) * Math.tan(CAIDA);

/** Una ventana o una puerta de madera rojiza, con sus dos hojas de cristal o de tabla. */
function hueco(x, y, ancho, alto, dentro = C.noche) {
  const z = FRENTE;
  return [
    bloque(x, y, z + 0.05, ancho, alto, 0.14, ROJIZA), ...deLado((k) => [bloque(x + (k * ancho) / 4.3, y + 0.13, z + 0.1, ancho * 0.36, alto - 0.26, 0.1, dentro)]),
  ];
}

/** A dos aguas y de frente a la carretera: piedra abajo, cal arriba, y un alero grande de madera oscura. */
function formaCasa() {
  const contorno = [[-MEDIA, -2], [MEDIA, -2], [MEDIA, ALERO], [0, CUMBRE], [-MEDIA, ALERO]];
  const [vuela, atras, ladera] = [1.9, 0.5, (MEDIA + 1.5) / Math.cos(CAIDA)];
  const [largo, medio] = [FONDO + vuela + atras, FRENTE - FONDO / 2 + (vuela - atras) / 2];
  const teja = (p) => (Math.round(p.z * 2.4) % 2 ? TEJA : TEJA_CLARA);
  const agua = (k, y, grueso, color, tramos, corto = 0) => [new T.BoxGeometry(ladera - corto, grueso, largo - corto, 1, 1, tramos), color, en(X + (k * (MEDIA + 1.5)) / 2, bajo((MEDIA + 1.5) / 2) + y, medio, { gz: -k * CAIDA })];
  return [
    silueta(contorno, FONDO, CAL, en(X, 0, FRENTE - FONDO / 2)), muro(X, FRENTE - FONDO / 2 + 0.12, MEDIA * 2 + 0.3, 0.45, FONDO + 0.3, OBRA),
    // El tejado: teja encima, tabla oscura debajo y las vigas que lo aguantan
    ...deLado((k) => [agua(k, 0.36, 0.16, teja, 44), agua(k, 0.2, 0.18, OSCURA, 1, 0.12)]), vara([X, CUMBRE + 0.5, medio - largo / 2], [X, CUMBRE + 0.5, medio + largo / 2], 0.17, TEJA_CLARA), cono(X, CUMBRE + 0.55, medio + largo / 2 - 0.2, 0.15, 0.02, 0.5, OBRA, 8),
    ...[-1, -0.52, 0, 0.52, 1].map((k) => bloque(X + k * MEDIA, bajo(k * MEDIA) - 0.34, FRENTE + 0.75, 0.42, 0.42, 1.7, OSCURA, { gx: -0.12 })), bloque(X, PIEDRA, FRENTE + 0.06, 0.32, CUMBRE - PIEDRA, 0.16, tono('#5a3024')),
    bloque(X + 3.6, 5.6, -5, 0.9, 2.3, 0.9, CAL), bloque(X + 3.6, 7.9, -5, 1.15, 0.2, 1.15, TEJA),
    // Tres ventanas y la puerta abajo; arriba, dos ventanas y la del balcón
    ...[-4.4, -1.65, 4.2].flatMap((x) => [...hueco(X + x, 0.95, 1.4, 1.45), bloque(X + x, 0.87, FRENTE + 0.1, 1.5, 0.09, 0.3, OBRA)]), ...hueco(X + 1.25, 0.15, 1.6, 2.6, C.negro), bloque(X + 0.85, 0.3, FRENTE + 0.14, 0.45, 2.25, 0.08, C.noche),
    ...hueco(X - 3.2, 4.15, 1.2, 1.25, C.roble), ...hueco(X + 0.4, 3.3, 1.2, 2.35, C.roble), ...hueco(X + 2.4, 3.3, 1.2, 2.1, C.roble),
    // El balcón
    bloque(BALCON.x, 2.95, FRENTE + 0.6, BALCON.ancho, 0.24, 1.25, ROJIZA), bloque(BALCON.x, 4.33, FRENTE + 1.17, BALCON.ancho + 0.1, 0.14, 0.18, ROJIZA), ...deLado((k) => [bloque(BALCON.x + (k * BALCON.ancho) / 2, 4.33, FRENTE + 0.6, 0.18, 0.14, 1.2, ROJIZA), bloque(BALCON.x + (k * BALCON.ancho) / 2, 3.1, FRENTE + 1.17, 0.16, 1.3, 0.16, ROJIZA), bloque(BALCON.x + k * 2.6, 2.5, FRENTE + 0.45, 0.26, 0.5, 0.85, OSCURA)]),
    // El patio de cemento
    bloque(X + 0.8, -0.35, 1.7, 15, 0.42, 3.5, OBRA),
  ];
}
const BALCON = { x: X + 0.5, ancho: 6.8 };

/** Azar siempre igual. */
const dado = (n) => () => { n = (n * 16807) % 2147483647; return n / 2147483647; };

/** Un muro de piedra sin labrar. */
const dibujoDePiedra = (ancho, alto) => lamina(ancho * 80, alto * 80, (l, w, h) => {
  const azar = dado(7);
  l.fillStyle = '#a59c8a';
  l.fillRect(0, 0, w, h);
  const tonos = ['#8d8474', '#9a8a70', '#b39a78', '#7f7c74', '#a3978a', '#b0835f', '#8a7a62', '#c0ab8a'];
  for (let y = 0; y < h;) {
    const fila = 17 + azar() * 17;
    for (let x = -azar() * 40; x < w;) {
      const largo = 26 + azar() * 52;
      l.fillStyle = tonos[Math.floor(azar() * tonos.length)];
      l.beginPath();
      l.roundRect(x + 2, y + 1 + azar() * 4, largo - 4, fila - 3 - azar() * 4, 6);
      l.fill();
      l.fillStyle = 'rgba(255,255,255,.13)';
      l.fillRect(x + 6, y + 4, largo - 14, 3);
      x += largo;
    }
    y += fila;
  }
});

/** Lo que va pintado: la piedra, las tallas del alero y la barandilla calada. */
function pintado() {
  const cara = (forma, map, opciones) => { const m = new T.Mesh(forma, new T.MeshLambertMaterial({ map, ...opciones })); m.receiveShadow = true; return m; };
  const piedra = dibujoDePiedra(13, PIEDRA);
  const de = (ancho, alto, x, y, z, giro = 0) => {
    const g = new T.PlaneGeometry(ancho, alto);
    const { uv } = g.attributes;
    for (let i = 0; i < uv.count; i += 1) uv.setXY(i, (uv.getX(i) * ancho) / 13, (uv.getY(i) * alto) / PIEDRA);
    return g.applyMatrix4(en(x, y, z, { gy: giro }));
  };
  piedra.wrapS = piedra.wrapT = T.RepeatWrapping;
  // En la esquina de la derecha la piedra sube hasta el tejado
  const muros = [de(MEDIA * 2 + 0.05, PIEDRA, X, PIEDRA / 2, FRENTE + 0.02), de(1, ALERO - PIEDRA, X + MEDIA - 0.5, (ALERO + PIEDRA) / 2, FRENTE + 0.02), ...deLado((k) => [de(FONDO + 0.05, PIEDRA, X + k * (MEDIA + 0.02), PIEDRA / 2, FRENTE - FONDO / 2, (k * Math.PI) / 2)])].map((g) => cara(g, piedra));

  const talla = lamina(1024, 72, (l, w, h) => {
    l.fillStyle = '#4a2c24';
    l.fillRect(0, 0, w, h);
    Object.assign(l, { strokeStyle: '#c99a76', lineWidth: 4 });
    for (let i = 0; i < 9; i += 1) {
      const x = 56 + i * 114;
      l.strokeRect(x - 44, 12, 88, h - 24);
      l.beginPath();
      if (i % 3 === 1) {
        l.arc(x, h / 2, 17, 0, 7);
        for (let k = 0; k < 6; k += 1) { l.moveTo(x, h / 2); l.lineTo(x + Math.cos(k * 1.047) * 17, h / 2 + Math.sin(k * 1.047) * 17); }
      } else for (const m of [-1, 0, 1]) for (let q = -34; q <= 34; q += 4) l[q === -34 ? 'moveTo' : 'lineTo'](x + q, h / 2 + m * 10 + 5 * Math.sin(q / 6 + m * 2));
      l.stroke();
    }
  });
  const largo = MEDIA / Math.cos(CAIDA);
  const tallas = deLado((k) => [cara(new T.PlaneGeometry(largo, 0.5).applyMatrix4(en(X + (k * MEDIA) / 2, bajo(MEDIA / 2) - 0.32, FRENTE + 0.09, { gz: -k * CAIDA })), talla)]);

  const calado = lamina(1088, 208, (l, w, h) => {
    l.clearRect(0, 0, w, h);
    l.fillStyle = '#8f4324';
    l.fillRect(0, 0, w, h);
    // Cada tabla está recortada por los lados: entre dos queda un hueco arriba, otro abajo y un redondel en el medio
    l.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 17; i += 1) {
      const x = 32 + i * 64;
      for (const y of [h * 0.27, h * 0.73]) { l.beginPath(); l.ellipse(x, y, 19, 37, 0, 0, 7); l.fill(); }
      l.beginPath();
      l.arc(x + 32, h / 2, 9, 0, 7);
      l.fill();
    }
  });
  const recortado = { alphaTest: 0.5, side: T.DoubleSide };
  const barandilla = cara(new T.PlaneGeometry(BALCON.ancho, 1.2).translate(BALCON.x, 3.76, FRENTE + 1.2), calado, recortado);
  const lados = deLado((k) => {
    const g = new T.PlaneGeometry(1.2, 1.2);
    for (let i = 0; i < 4; i += 1) g.attributes.uv.setX(i, g.attributes.uv.getX(i) * 0.1765);
    return [cara(g.applyMatrix4(en(BALCON.x + (k * BALCON.ancho) / 2, 3.76, FRENTE + 0.6, { gy: Math.PI / 2 })), calado, recortado)];
  });
  return [...muros, ...tallas, barandilla, ...lados];
}

/** Lo que anda por el patio: el banco de mosaico, los tubos, la escalera, los cubos, la manguera y las macetas. */
function formaPatio() {
  const azulejo = (p) => ((Math.round(p.x * 5) + Math.round(p.y * 5) + Math.round(p.z * 5)) % 2 ? MOSAICO : tono('#8cc6ea'));
  const losa = (x, y, z, ancho, alto, fondo) => [new T.BoxGeometry(ancho, alto, fondo, Math.ceil(ancho * 5), Math.ceil(alto * 5), Math.ceil(fondo * 5)), azulejo, en(x, y + alto / 2, z)];
  const banco = [bloque(0, -0.5, 0, 2.3, 0.95, 0.6, BARRO), losa(0, 0.45, 0.05, 2.4, 0.1, 0.75), bloque(0, 0.5, -0.32, 2.3, 0.6, 0.16, BARRO), losa(0, 1.05, -0.32, 2.4, 0.22, 0.2), ...deLado((k) => [losa(k * 1.15, 0.5, 0.05, 0.16, 0.3, 0.72)])];
  const escalera = [...deLado((k) => [vara([k * 0.24, 0, 0], [k * 0.24, 4.6, -1.5], 0.045, C.gris)]), ...veces(11, (i) => [vara([-0.24, 0.35 + i * 0.4, -0.115 - i * 0.13], [0.24, 0.35 + i * 0.4, -0.115 - i * 0.13], 0.03, C.gris)])];
  const manguera = Array.from({ length: 15 }, (_, i) => [1.4 + i * 0.13, 0.13, 5.9 + 0.55 * Math.sin(i * 0.45)]);
  return [
    ...llevar(banco, en(5.5, 0, 1.3, { gy: -0.75 })), ...llevar(escalera, en(-8.6, 0, -1.8, { gy: -Math.PI / 2 })),
    // Los tubos de la obra, naranjas y gris, con el rodillo de pintar encima
    vara([-7.6, 0.17, 6.95], [-0.6, 0.17, 6.95], 0.17, NARANJA, 0.17, 12), vara([-7.2, 0.17, 7.3], [0, 0.17, 7.3], 0.17, NARANJA, 0.17, 12), vara([-6.6, 0.45, 7.12], [-0.9, 0.45, 7.12], 0.13, C.gris, 0.13, 12),
    ...[[0.95, 0.75, C.blanco], [-7.4, 0.9, C.azul]].flatMap(([x, z, color]) => [cono(x, 0.07, z, 0.16, 0.2, 0.34, color, 14)]), bloque(2.6, 0.07, 0.75, 0.75, 0.4, 0.5, C.rojo), huevo(-0.8, 0.22, 0.8, 0.34, 0.24, 0.28, C.azul, {}, 8),
    ...manguera.slice(1).map((p, i) => vara(manguera[i], p, 0.035, C.verde, 0.035, 6)),
    ...veces(3, (m) => { const x = -6.3 - m * 0.85; return [cono(x, 0.07, 1.7, 0.2, 0.28, 0.42, BARRO, 14), huevo(x, 0.62, 1.7, 0.32, 0.24, 0.3, HOJA, {}, 9), ...veces(6, (i) => [huevo(x + Math.sin(i * 1.05) * 0.22, 0.76 + (i % 2) * 0.09, 1.7 + Math.cos(i * 1.05) * 0.2, 0.09, 0.08, 0.09, m === 1 ? C.blanco : C.rojo, {}, 7)])]; }),
  ];
}

/** El taller, a la derecha según se mira: un tejadillo con sus herramientas, la leña y lo que hay a medio hacer. */
function formaTaller() {
  const x = 9.3;
  return [
    muro(x, -5.6, 7, 3.3, 0.25, C.madera), ...deLado((k) => [bloque(x + k * 3.3, -1, -1.4, 0.22, 3.75, 0.22, C.roble), bloque(x + k * 3.3, -1, -5.5, 0.22, 4.4, 0.22, C.roble)]),
    bloque(x, 2.95, -3.5, 7.6, 0.16, 5.2, TEJA, { gx: 0.14 }),
    // El tablero de las herramientas
    bloque(x, 1.3, -5.42, 4.2, 1.5, 0.08, C.crema), ...veces(6, (i) => { const h = x - 1.7 + i * 0.68; return [bloque(h, 1.65, -5.34, 0.09, 0.75, 0.06, C.roble), bloque(h, 2.3, -5.33, 0.3 + (i % 3) * 0.08, 0.2, 0.08, i % 2 ? C.gris : C.rojo)]; }),
    ...veces(3, (f) => veces(6 - f, (i) => [vara([x + 1.1 + i * 0.36 + f * 0.18, 0.2 + f * 0.32, -5.2], [x + 1.1 + i * 0.36 + f * 0.18, 0.2 + f * 0.32, -4.1], 0.18, C.madera, 0.18, 9)])),
    // El banco de trabajo, con el tronco en un lado y el hierro en el otro
    bloque(7.6, 0.86, 2.6, 2.6, 0.12, 0.9, C.madera), ...deLado((k) => deLado((q) => [bloque(7.6 + k * 1.15, -0.6, 2.6 + q * 0.34, 0.12, 1.5, 0.12, C.roble)])),
    vara([6.45, 1.12, 2.75], [7.75, 1.12, 2.75], 0.14, C.madera), bloque(8.35, 0.98, 2.75, 0.9, 0.12, 0.12, C.gris),
    // Una caseta a medio construir
    bloque(11.4, -0.5, 3.4, 1.7, 1.75, 0.1, C.crema), ...deLado((k) => [bloque(11.4 + k * 0.8, -0.5, 4.05, 0.1, 1.75, 1.3, C.crema)]), ventana(11.4, 0.05, 3.46, 0.7, 0.85, C.noche), bloque(11.4 - 0.5, 1.22, 4.05, 1.25, 0.08, 1.5, C.verde, { gz: 0.55 }), bloque(12.9, 0, 4.4, 0.28, 0.1, 1.5, C.madera, { gy: 0.4 }), bloque(12.8, 0.1, 4.4, 0.28, 0.1, 1.5, C.madera, { gy: 0.1 }),
  ];
}

/** El porche: la mesa del ordenador y la de la tele, la cocina de fuera, la tumbona y la silla de leer. */
function formaMuebles() {
  const mesa = (x, z, ancho, color) => [bloque(x, 0.82, z, ancho, 0.09, 0.8, color), ...deLado((k) => deLado((q) => [bloque(x + k * (ancho / 2 - 0.1), -0.5, z + q * 0.32, 0.09, 1.35, 0.09, C.roble)]))];
  return [
    // La pantalla mira al que está sentado, de lado a la carretera
    ...mesa(3.4, 3.4, 1.7, C.madera), bloque(3.1, 0.91, 3.4, 0.3, 0.08, 0.35, C.negro), bloque(2.98, 1.05, 3.4, 0.09, 0.85, 1.25, C.negro), bloque(3.98, 0.91, 3.3, 0.28, 0.05, 0.6, C.gris), bloque(2.75, 0, 3.95, 0.5, 0.75, 0.25, C.gris),
    bloque(4.75, 0.42, 3.4, 0.5, 0.08, 0.5, C.rojo), bloque(5, 0.45, 3.4, 0.08, 0.75, 0.5, C.rojo), ...deLado((k) => deLado((q) => [bloque(4.75 + k * 0.2, -0.4, 3.4 + q * 0.2, 0.06, 0.85, 0.06, C.negro)])),
    // Fogón con su bombona, y encima la pota
    ...mesa(-2.6, 3.6, 1.6, C.blanco), cono(-2.95, 0.91, 3.6, 0.3, 0.32, 0.42, C.rojo, 18), aro(-2.95, 1.33, 3.6, 0.32, 0.03, C.negro, { gx: Math.PI / 2 }, 18), cono(-2.2, 0.91, 3.6, 0.2, 0.26, 0.08, C.azul, 14), ...[0, 1, 2].map((i) => huevo(-2.28 + i * 0.09, 1.02, 3.55 + (i % 2) * 0.1, 0.09, 0.08, 0.09, [C.rojo, HOJA, NARANJA][i], {}, 8)), cono(-1.5, 0, 3.6, 0.2, 0.2, 0.62, tono('#f28c1e'), 14),
    // La tumbona, a rayas
    ...llevar([[new T.BoxGeometry(0.95, 0.08, 2.5, 1, 1, 10), (p) => (Math.round(p.x * 4) % 2 ? C.blanco : C.azul), en(0, 0, 0)]], en(-6.1, 0.78, 5.7, { gy: Math.PI / 2, gx: 0.3 })), ...deLado((k) => [vara([-7, -0.3, 5.7 + k * 0.4], [-5.4, 0.84, 5.7 + k * 0.4], 0.04, C.madera), vara([-5.2, -0.3, 5.7 + k * 0.4], [-6.5, 0.62, 5.7 + k * 0.4], 0.04, C.madera)]),
    // La silla de leer
    bloque(-4.4, 0.42, 4.7, 0.7, 0.09, 0.7, C.blanco), bloque(-4.4, 0.45, 4.36, 0.7, 0.9, 0.08, C.blanco), ...deLado((k) => deLado((q) => [bloque(-4.4 + k * 0.28, -0.4, 4.7 + q * 0.28, 0.07, 0.85, 0.07, C.gris)])),
  ];
}

/** El rótulo, en lo alto del tejado y en uve, para que se lea de lejos al llegar por los dos lados. */
function rotulo(texto, barniz) {
  const [ancho, alto] = [10.6, 2.45];
  const map = lamina(1032, 240, (l, w, h) => {
    l.fillStyle = '#2f7d3a';
    l.fillRect(0, 0, w, h);
    Object.assign(l, { strokeStyle: '#fffaf0', lineWidth: 10, fillStyle: '#fffaf0', textAlign: 'center', textBaseline: 'middle' });
    l.strokeRect(14, 14, w - 28, h - 28);
    let tam = 190;
    do { tam -= 4; l.font = `900 ${tam}px ${LETRA}`; } while (l.measureText(texto).width > w - 90);
    l.fillText(texto, w / 2, h / 2 + 8);
  });
  const letrero = new T.MeshLambertMaterial({ map });
  return deLado((k) => {
    const g = malla([bloque(0, 0, -0.07, ancho, alto, 0.1, C.roble), ...deLado((q) => [bloque(q * 4.2, q * k < 0 ? -1.1 : -3, -0.16, 0.18, q * k < 0 ? 2.3 : 4.2, 0.14, C.roble)])], barniz);
    const cara = new T.Mesh(new T.PlaneGeometry(ancho - 0.1, alto - 0.1).translate(0, alto / 2, 0), letrero);
    g.add(cara);
    // Las dos caras se juntan por delante y cada una mira a su lado
    g.rotation.y = k * 0.95;
    g.position.set(X + k * 3.2, 8.4, -2.2);
    return [g];
  });
}

/** Humo o vapor: unas bolas que suben, crecen y se deshacen. */
function vapor([x, y, z], { alto = 1.4, tam = 0.2, color = '#ffffff', cuantos = 5 } = {}) {
  const forma = new T.IcosahedronGeometry(tam, 1);
  const bolas = Array.from({ length: cuantos }, () => new T.Mesh(forma, new T.MeshLambertMaterial({ color, transparent: true, opacity: 0, depthWrite: false })));
  const mover = (reloj, si = true) => bolas.forEach((b, i) => {
    const t = (reloj * 0.28 + i / cuantos) % 1;
    b.visible = si;
    b.position.set(x + Math.sin(t * 6 + i) * tam * 0.8 + t * tam, y + t * alto, z);
    b.scale.setScalar(0.5 + t * 1.3);
    b.material.opacity = 0.6 * (1 - t) * Math.min(1, t * 6);
  });
  return { bolas, mover };
}

const CERCA = 120; // metros: a menos, se les ve lo que hacen y ya no cambian
const LEJOS = 260;

/** Función con descansos que da { cosas, mover, casa }, como los monumentos. «datos», los de leerCasa(). */
export function* crearCasa(datos, barniz, azar = Math.random) {
  const cosas = [malla(formaCasa(), barniz)];
  yield;
  cosas.push(...pintado());
  yield;
  cosas.push(malla([...formaTaller(), ...formaMuebles(), ...formaPatio()], barniz));
  yield;
  if (datos.rotulo) cosas.push(...rotulo(datos.rotulo, barniz));
  yield;
  const chimenea = vapor([X + 3.6, 8.4, -5], { alto: 4.5, tam: 0.5, color: '#e9e9e9' });
  const pota = vapor([-2.95, 1.45, 3.6]);
  const averia = vapor([2.9, 1.9, 3.5], { alto: 1.8, color: '#4a4d55' });
  const gente = { el: crearEl(datos.el, barniz, azar) };
  yield;
  gente.ella = crearElla(datos.ella, barniz, azar);
  cosas.push(...chimenea.bolas, ...pota.bolas, ...averia.bolas, ...gente.el.cosas, ...gente.ella.cosas);
  let reloj = 0;
  let vistos = false;
  const casa = {
    datos, distancia: Infinity,
    /** Lo que está haciendo cada uno. */
    get hacen() { return { el: gente.el.que, ella: gente.ella.que }; },
    /** Dónde está su cabeza, en el mundo. */
    cabezaDe: (quien) => gente[quien].cabeza.localToWorld(new T.Vector3(0, 0.55, 0)),
    hablando: null,
    /** Para las pruebas: qué hace cada uno. */
    poner(el, ella) { gente.el.cambiar(el); gente.ella.cambiar(ella); },
  };
  const mover = (dt, ciclista) => {
    reloj += dt;
    casa.distancia = Math.hypot(ciclista.x, ciclista.z);
    if (casa.distancia < CERCA) vistos = true;
    else if (vistos && casa.distancia > LEJOS) {
      // Cuando ya no se les ve, a otra cosa
      vistos = false;
      gente.el.cambiar();
      gente.ella.cambiar();
    }
    chimenea.mover(reloj);
    pota.mover(reloj, gente.ella.que === 'cocinar');
    averia.mover(reloj, gente.el.que === 'ordenador');
    for (const [quien, suya] of Object.entries(gente)) suya.mover(dt, ciclista, casa.hablando === quien);
  };
  mover(0, new T.Vector3(0, 0, 1e6));
  return { cosas, mover, casa };
}
