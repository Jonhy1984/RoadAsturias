// El velódromo de RoadAsturias: la pista, la grada, el prau de dentro y los montes pintados a lo lejos.
// Lo cercano es 3D sencillo; lo lejano, siluetas planas. Todo va junto en pocas piezas para que no pese.
import * as T from '../terceros/three.module.min.js';
import { bola, caja, contorno, en, geometria, juntar, lamina, LETRA, pieza, tebeo, TINTA, tubo } from '../dibujo/piezas.js';
import { ANCHO, enMadera, junto, punto, VUELTA } from './pista.js';

/** Azar siempre igual, para que la grada no cambie de un día a otro. */
function dado(semilla) {
  let n = semilla;
  return () => {
    n = (n + 0x6d2b79f5) | 0;
    let t = Math.imul(n ^ (n >>> 15), 1 | n);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- Tiras que siguen la pista ----------

/**
 * Arrastra un perfil a lo largo de la pista. «perfil(s)» da los puntos [lado, alto] y
 * «color(i, s)» el color del tramo i de ese perfil.
 */
function arrastrar({ desde = 0, hasta = VUELTA, paso = 1, perfil, color }) {
  const posiciones = [];
  const normales = [];
  const colores = [];
  const tono = new T.Color();
  const tramos = Math.round((hasta - desde) / paso);
  const corte = (s) => {
    const { rumbo } = punto(s);
    return perfil(s).map(([lado, alto], i, todos) => {
      const [aLado, aAlto] = todos[Math.min(i + 1, todos.length - 1)];
      return { p: junto(s, lado, alto), dl: aLado - lado, da: aAlto - alto, rumbo };
    });
  };
  const normal = ({ dl, da, rumbo }) => {
    const largo = Math.hypot(dl, da) || 1;
    return [(Math.cos(rumbo) * da) / largo, dl / largo, (-Math.sin(rumbo) * da) / largo];
  };
  let antes = corte(desde);
  for (let n = 0; n < tramos; n += 1) {
    const s = desde + n * paso;
    const ahora = corte(s + paso);
    for (let i = 0; i < antes.length - 1; i += 1) {
      tono.set(color(i, s));
      for (const [fila, k] of [[antes, i], [antes, i + 1], [ahora, i], [ahora, i], [antes, i + 1], [ahora, i + 1]]) {
        posiciones.push(...fila[k].p);
        normales.push(...normal(fila[i]));
        colores.push(tono.r, tono.g, tono.b);
      }
    }
    antes = ahora;
  }
  return geometria(posiciones, normales, colores);
}

// ---------- La pista ----------

const LINEAS = [[0, 0.09, '#17324d'], [0.75, 0.84, '#e5383b'], [2.6, 2.7, '#1f6fd1']];
const MADERAS = ['#e9b973', '#efc382', '#e3b06a', '#f2ca8d'];

function crearMadera(material) {
  const cortes = new Set([-0.12, ...LINEAS.flat().filter((v) => typeof v === 'number')]);
  for (let u = 0.42; u < ANCHO; u += 0.42) if (![...cortes].some((c) => Math.abs(c - u) < 0.12)) cortes.add(u);
  const us = [...cortes, ANCHO].sort((a, b) => a - b);
  const azar = dado(7);
  // Tablones de 4 metros, cada hilera con su tono y su desfase
  const tonos = us.map(() => Array.from({ length: 64 }, () => MADERAS[Math.floor(azar() * MADERAS.length)]));
  const pista = arrastrar({
    paso: 0.5,
    perfil(s) {
      const { peralte } = punto(s);
      return [[-1.15, 0.0], [-0.12, 0], ...us.slice(1).map((u) => [u * Math.cos(peralte), u * Math.sin(peralte)])];
    },
    color(i, s) {
      if (i === 0) return '#4cc3f0';
      const u = (us[i - 1] + us[i]) / 2;
      const linea = LINEAS.find(([a, b]) => u > a && u < b);
      if (linea) return linea[2];
      return tonos[i][Math.floor((s + (i % 4)) / 4) % 62];
    },
  });
  const malla = new T.Mesh(pista, material);
  malla.receiveShadow = true;
  return malla;
}

/** Cuadros blancos y negros de la meta, pegados sobre la madera. */
function crearMeta() {
  const posiciones = [];
  const normales = [];
  const colores = [];
  const tono = new T.Color();
  const lado = 0.35;
  const { peralte } = punto(0);
  for (let fila = 0; fila < 3; fila += 1) {
    for (let col = 0; col < ANCHO / lado; col += 1) {
      tono.set((fila + col) % 2 ? '#fffdf6' : TINTA);
      const esquina = (ds, du) => {
        const p = enMadera((fila + ds - 1.5) * lado, (col + du) * lado);
        p[1] += 0.012;
        return p;
      };
      for (const e of [esquina(0, 0), esquina(0, 1), esquina(1, 0), esquina(1, 0), esquina(0, 1), esquina(1, 1)]) {
        posiciones.push(...e);
        normales.push(Math.sin(peralte), Math.cos(peralte), 0);
        colores.push(tono.r, tono.g, tono.b);
      }
    }
  }
  return geometria(posiciones, normales, colores);
}

const ALTO_VALLA = 1.0;
const borde = (s) => {
  const { peralte } = punto(s);
  return [ANCHO * Math.cos(peralte), ANCHO * Math.sin(peralte)];
};

function crearValla() {
  const valla = arrastrar({
    perfil(s) {
      const [l, a] = borde(s);
      return [[l, a], [l + 0.02, a + ALTO_VALLA], [l + 0.12, a + ALTO_VALLA + 0.06], [l + 0.24, a + ALTO_VALLA], [l + 0.9, 0]];
    },
    color(i, s) {
      if (i === 0) return '#fffdf6';
      if (i < 3) return '#e5383b';
      return Math.floor(s / 5) % 2 ? '#2a78c9' : '#3488dc';
    },
  });
  return valla;
}

// ---------- Carteles ----------

const CARTELES = [
  ['¡PUXA, HO!', '#1f6fd1', '#ffd23f'],
  ['SIDRA PAL QUE GANE · AGUA PAL RESTO', '#2f8f4e', '#fffdf6'],
  ['NEUMÁTICOS EL PINCHAZU', '#ffd23f', TINTA],
  ['PROHIBIDO PASTAR EN LA PISTA', '#fffdf6', '#e5383b'],
  ['CHIGRE LA ÚLTIMA VUELTA', '#e5383b', '#fffdf6'],
  ['¿ORBAYU? ESO YE SUDOR', '#17324d', '#8fd8f5'],
  ['FABES: EL GEL DE TODA LA VIDA', '#a8437a', '#fffdf6'],
  ['MENOS WATTS Y MÁS CACHOPO', '#f28c28', TINTA],
];

function crearCarteles() {
  const FILA = 128;
  const textura = lamina(1024, FILA * CARTELES.length, (l) => {
    CARTELES.forEach(([texto, fondo, letra], i) => {
      l.fillStyle = fondo;
      l.fillRect(0, i * FILA, 1024, FILA);
      l.fillStyle = letra;
      l.font = `900 74px ${LETRA}`;
      l.textAlign = 'center';
      l.textBaseline = 'middle';
      l.fillText(texto, 512, i * FILA + FILA / 2 + 4, 950);
    });
  });
  const posiciones = [];
  const uvs = [];
  const largo = 8;
  const cuantos = CARTELES.length * 3;
  const hueco = VUELTA / cuantos;
  for (let n = 0; n < cuantos; n += 1) {
    const inicio = n * hueco + 1;
    const cartel = n % CARTELES.length;
    const v = (alto) => 1 - (cartel + 1 - alto) / CARTELES.length;
    for (let k = 0; k < largo; k += 1) {
      // Se lee desde dentro, así que el texto corre al revés que la carrera
      const esquina = (ds, alto) => {
        const s = inicio + k + ds;
        const [l, a] = borde(s);
        return { p: junto(s, l - 0.03, a + 0.08 + alto * 0.84), uv: [1 - (k + ds) / largo, v(alto)] };
      };
      for (const e of [esquina(0, 0), esquina(1, 0), esquina(0, 1), esquina(0, 1), esquina(1, 0), esquina(1, 1)]) {
        posiciones.push(...e.p);
        uvs.push(...e.uv);
      }
    }
  }
  const forma = new T.BufferGeometry();
  forma.setAttribute('position', new T.Float32BufferAttribute(posiciones, 3));
  forma.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2));
  return new T.Mesh(forma, new T.MeshBasicMaterial({ map: textura, side: T.DoubleSide }));
}

// ---------- La grada y su gente ----------

const FILAS = 5;
const GRADAS = [[-21, 21], [104, 146]];
const sitioGrada = (fila) => [8.4 + fila * 0.95, 1.5 + fila * 0.55];

function crearGrada([desde, hasta]) {
  const perfil = [[8, 0]];
  for (let f = 0; f < FILAS; f += 1) {
    const [l, a] = sitioGrada(f);
    perfil.push([l - 0.4, a], [l + 0.55, a]);
  }
  const [l, a] = sitioGrada(FILAS - 1);
  perfil.push([l + 0.55, a + 2.0], [l + 0.7, a + 2.0], [l + 0.7, 0]);
  return arrastrar({
    desde, hasta, paso: 2, perfil: () => perfil,
    color: (i) => (i >= FILAS * 2 ? '#1f6fd1' : i % 2 ? '#d8dee6' : '#9fb1c4'),
  });
}

const CAMISETAS = ['#e5383b', '#1f6fd1', '#ffd23f', '#2f8f4e', '#f28c28', '#a8437a', '#fffdf6'];
const PIELES = ['#f2b48c', '#e5a278', '#c98a60'];

function crearEspectador(i) {
  const ropa = CAMISETAS[i % CAMISETAS.length];
  const piel = PIELES[i % PIELES.length];
  const partes = [
    [new T.CapsuleGeometry(0.2, 0.42, 2, 8), ropa, en(0, 0.62, 0)],
    [new T.SphereGeometry(0.19, 9, 7), piel, en(0, 1.18, 0)],
    [new T.CylinderGeometry(0.17, 0.17, 0.5, 7), '#24466b', en(0, 0.22, 0)],
  ];
  const brazo = (lado, x, y) => {
    const [forma, , matriz] = tubo([0.19 * lado, 0.82, 0], [x * lado, y, 0.08], 0.06, piel, 5);
    partes.push([forma, piel, matriz]);
  };
  // Ojos, para que miren a la pista
  for (const lado of [-1, 1]) partes.push(caja(0.04, 0.07, 0.03, TINTA, en(0.07 * lado, 1.2, 0.18)));
  if (i % 3 === 0) {
    // Con la sidra en alto
    brazo(1, 0.36, 1.45);
    brazo(-1, 0.34, 0.6);
    partes.push([new T.CylinderGeometry(0.05, 0.05, 0.24, 6), '#2f8f4e', en(0.36, 1.6, 0.08)]);
  } else if (i % 3 === 1) {
    brazo(1, 0.38, 1.4);
    brazo(-1, 0.38, 1.4);
  } else if (i % 2) {
    brazo(1, 0.2, 0.7);
    brazo(-1, 0.32, 0.6);
  } else {
    brazo(1, 0.2, 0.7);
    brazo(-1, 0.38, 1.35);
    // Bandera de Asturias
    partes.push([new T.CylinderGeometry(0.015, 0.015, 0.9, 4), '#fffdf6', en(-0.38, 1.7, 0.08)]);
    partes.push(caja(0.6, 0.38, 0.02, '#1f6fd1', en(-0.69, 1.95, 0.08)));
    partes.push(caja(0.07, 0.28, 0.04, '#ffd23f', en(-0.69, 1.95, 0.08)), caja(0.24, 0.06, 0.04, '#ffd23f', en(-0.69, 2.0, 0.08)));
  }
  if (i % 4 === 1) partes.push([new T.CylinderGeometry(0.17, 0.2, 0.09, 9), TINTA, en(0, 1.36, 0)]); // boina
  else if (i % 4 === 3) partes.push([new T.ConeGeometry(0.16, 0.26, 8), TINTA, en(0, 1.45, 0)]); // montera picona
  else partes.push([new T.SphereGeometry(0.2, 9, 4, 0, Math.PI * 2, 0, 1.5), ['#6b4226', '#d9a441', '#2b2b2b'][i % 3], en(0, 1.2, -0.02)]);
  return juntar(partes);
}

function crearPublico() {
  const azar = dado(33);
  const TIPOS = 12;
  const tipos = Array.from({ length: TIPOS }, (_, i) => crearEspectador(i));
  // Cada grada por separado, para no dibujar la que queda a la espalda
  return GRADAS.flatMap(([desde, hasta]) => {
    const sitios = tipos.map(() => []);
    for (let fila = 0; fila < FILAS; fila += 1) {
      const [lado, alto] = sitioGrada(fila);
      for (let s = desde + 0.8; s < hasta - 0.5; s += 0.95) {
        if (azar() < 0.18) continue;
        const [x, y, z] = junto(s + (azar() - 0.5) * 0.2, lado, alto);
        const mira = punto(s).rumbo + Math.PI / 2 + (azar() - 0.5) * 0.5;
        sitios[Math.floor(azar() * TIPOS)].push(en(x, y, z, { gy: mira, sy: 0.92 + azar() * 0.16 }));
      }
    }
    return sitios.map((lista, i) => {
      const grupo = new T.InstancedMesh(tipos[i], tebeo, lista.length);
      lista.forEach((m, k) => grupo.setMatrixAt(k, m));
      grupo.computeBoundingSphere();
      return grupo;
    });
  });
}

// ---------- El prau ----------

function crearVaca(tinta, conCasco) {
  const pelo = '#b5652f';
  const oscuro = '#8f4a20';
  const claro = '#f3d9bd';
  const vaca = new T.Group();
  const cuerpo = pieza([
    [new T.CapsuleGeometry(0.46, 0.85, 5, 16), pelo, en(0, 1.0, 0, { gx: Math.PI / 2, sy: 1.0, sx: 1.05 })],
    bola(0.24, '#f0a9a0', en(0, 0.56, -0.28, { sy: 0.75 })), bola(0.04, '#f0a9a0', en(0.1, 0.38, -0.25, { sy: 1.6 })), bola(0.04, '#f0a9a0', en(-0.1, 0.38, -0.25, { sy: 1.6 })),
    ...[[-0.24, 0.5], [0.24, 0.5], [-0.24, -0.5], [0.24, -0.5]].flatMap(([x, z]) => [
      tubo([x, 0.62, z], [x, 0.16, z], 0.1, pelo), [new T.CylinderGeometry(0.11, 0.12, 0.12, 9), TINTA, en(x, 0.06, z)],
    ]),
    tubo([0, 1.2, -0.88], [0.05, 0.62, -0.98], 0.03, oscuro), bola(0.075, oscuro, en(0.05, 0.56, -0.98, { sy: 1.4 })),
  ], tinta);
  const partes = [
    bola(0.29, pelo, en(0, 0, 0.1, { sz: 1.1 }), 18), bola(0.2, claro, en(0, -0.1, 0.36, { sx: 1.1, sy: 0.85 }), 16),
    bola(0.03, TINTA, en(0.075, -0.05, 0.53)), bola(0.03, TINTA, en(-0.075, -0.05, 0.53)),
    tubo([0.12, -0.32, 0.05], [-0.12, -0.32, 0.05], 0.035, '#e5383b'), bola(0.075, '#ffd23f', en(0, -0.38, 0.12)),
  ];
  for (const lado of [-1, 1]) {
    partes.push(
      bola(0.12, oscuro, en(0.34 * lado, 0.0, 0.0, { sx: 1.3, sy: 0.6, sz: 0.5 })),
      tubo([0.2 * lado, 0.16, 0.04], [0.4 * lado, 0.24, 0.06], 0.045, claro), tubo([0.4 * lado, 0.24, 0.06], [0.46 * lado, 0.44, 0.12], 0.035, claro),
      bola(0.06, '#ffffff', en(0.12 * lado, 0.09, 0.35, { sy: 1.25, sz: 0.7 })),
      bola(0.03, TINTA, en(0.115 * lado, 0.08, 0.395, { sy: 1.3, sz: 0.6 })),
    );
  }
  if (conCasco) {
    partes.push([new T.SphereGeometry(0.24, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), '#1f6fd1', en(0, 0.17, 0.08, { sz: 1.2 })]);
    partes.push(tubo([0, 0.41, -0.05], [0, 0.4, 0.2], 0.03, '#ffd23f'));
  }
  const cabeza = pieza(partes, tinta);
  cabeza.position.set(0, 1.5, 0.92);
  vaca.add(cuerpo, cabeza);
  vaca.userData.cabeza = cabeza;
  return vaca;
}

function crearHorreo(tinta) {
  const partes = [];
  for (const x of [-1.9, 1.9]) {
    for (const z of [-1.9, 1.9]) {
      partes.push([new T.CylinderGeometry(0.2, 0.38, 1.9, 4), '#c9c2b2', en(x, 0.95, z, { gy: Math.PI / 4 })]);
      partes.push([new T.CylinderGeometry(0.62, 0.62, 0.14, 12), '#b3ab9a', en(x, 1.97, z)]);
    }
  }
  partes.push(caja(5.2, 0.28, 5.2, '#7a4e2b', en(0, 2.18, 0)), caja(4.3, 1.9, 4.3, '#a06a3a', en(0, 3.25, 0)));
  partes.push([new T.ConeGeometry(4.3, 1.8, 4), '#d9593a', en(0, 5.08, 0, { gy: Math.PI / 4 })]);
  for (const g of [0, 1, 2, 3]) {
    const gira = en(0, 0, 0, { gy: (g * Math.PI) / 2 });
    partes.push(caja(5.2, 0.1, 0.1, '#6b4226', gira.clone().multiply(en(0, 3.1, 2.55))));
    for (let x = -2.5; x <= 2.5; x += 0.5) partes.push(caja(0.09, 0.8, 0.09, '#6b4226', gira.clone().multiply(en(x, 2.7, 2.55))));
    partes.push(caja(0.95, 1.5, 0.1, '#6b4226', gira.clone().multiply(en(0, 3.1, 2.16))));
  }
  const horreo = pieza(partes, tinta);
  const cartel = new T.Mesh(new T.PlaneGeometry(3.6, 0.62), new T.MeshBasicMaterial({ map: lamina(768, 132, (l, w, h) => {
    l.fillStyle = '#ffd23f';
    l.fillRect(0, 0, w, h);
    l.strokeStyle = TINTA;
    l.lineWidth = 14;
    l.strokeRect(0, 0, w, h);
    l.fillStyle = TINTA;
    l.font = `900 70px ${LETRA}`;
    l.textAlign = 'center';
    l.textBaseline = 'middle';
    l.fillText('JUECES Y GOCHOS', w / 2, h / 2 + 4, w - 60);
  }) }));
  cartel.position.set(0, 2.78, 2.68);
  horreo.add(cartel);
  return horreo;
}

/** El escanciador: brazo arriba, vaso abajo y un chorro que nunca se acaba. */
function crearEscanciador(tinta) {
  const piel = '#f2b48c';
  return pieza([
    tubo([0.11, 0.75, 0], [0.13, 0.1, 0], 0.1, '#24466b'), tubo([-0.11, 0.75, 0], [-0.13, 0.1, 0], 0.1, '#24466b'),
    bola(0.11, TINTA, en(0.13, 0.06, 0.06, { sz: 1.5, sy: 0.7 })), bola(0.11, TINTA, en(-0.13, 0.06, 0.06, { sz: 1.5, sy: 0.7 })),
    [new T.CapsuleGeometry(0.24, 0.45, 5, 16), '#fffdf6', en(0, 1.05, 0)],
    [new T.CylinderGeometry(0.255, 0.26, 0.5, 16), '#2f8f4e', en(0, 0.85, 0.01)],
    bola(0.22, piel, en(0, 1.62, 0), 18), bola(0.05, piel, en(0, 1.6, 0.22)),
    [new T.CylinderGeometry(0.2, 0.24, 0.12, 14), TINTA, en(0, 1.82, 0)],
    tubo([0.09, 1.54, 0.2], [-0.09, 1.54, 0.2], 0.025, '#6b4226'),
    bola(0.028, TINTA, en(0.08, 1.67, 0.2)), bola(0.028, TINTA, en(-0.08, 1.67, 0.2)),
    tubo([0.24, 1.3, 0], [0.42, 1.75, 0.05], 0.075, '#fffdf6'), tubo([0.42, 1.75, 0.05], [0.4, 2.15, 0.15], 0.055, piel),
    tubo([0.42, 2.2, 0.16], [0.24, 2.25, 0.28], 0.06, '#2f8f4e'), tubo([0.2, 2.24, 0.3], [0.1, 2.2, 0.34], 0.026, '#2f8f4e'),
    tubo([-0.24, 1.3, 0], [-0.32, 0.95, 0.1], 0.075, '#fffdf6'), tubo([-0.32, 0.95, 0.1], [-0.05, 0.72, 0.36], 0.055, piel),
    [new T.CylinderGeometry(0.08, 0.06, 0.2, 12), '#d5f0f5', en(0.05, 0.76, 0.38)],
    [new T.CylinderGeometry(0.012, 0.012, 1.4, 5), '#f7d95c', en(0.075, 1.5, 0.36, { gz: -0.02 })],
  ], tinta);
}

const arbol = (x, z, t) => [
  [new T.CylinderGeometry(0.16 * t, 0.26 * t, 1.6 * t, 7), '#7a4e2b', en(x, 0.8 * t, z)],
  bola(1.2 * t, '#3f9b4b', en(x, 2.5 * t, z), 10), bola(0.85 * t, '#57b356', en(x + 0.7 * t, 2.1 * t, z + 0.4 * t), 9),
  bola(0.8 * t, '#4aa84f', en(x - 0.7 * t, 2.2 * t, z - 0.2 * t), 9), bola(0.7 * t, '#6cc05a', en(x + 0.1 * t, 3.3 * t, z), 9),
];

function crearPrau(material) {
  // Por dentro llega justo hasta la banda azul; por fuera, hasta donde alcanza la vista
  const dentro = arrastrar({
    perfil: () => [[-3, -0.01], [-1.15, 0]], color: () => '#5cb551',
  });
  const suelo = new T.CircleGeometry(420, 48);
  const partes = [[suelo, '#6cc05a', en(0, -0.03, 0, { gx: -Math.PI / 2 })]];
  // Pradera segada a rayas
  for (let i = -8; i <= 8; i += 2) {
    const alcance = 42 - (Math.abs(i) > 5 ? 9 : 0);
    partes.push([new T.PlaneGeometry(2, alcance * 2), '#7bcb66', en(i * 2, -0.02, 0, { gx: -Math.PI / 2 })]);
  }
  const azar = dado(5);
  for (let n = 0; n < 90; n += 1) {
    const s = azar() * VUELTA;
    const lejos = 22 + azar() * 60;
    const [x, , z] = junto(s, lejos);
    if (Math.hypot(x, z) < 55 + azar() * 10) continue;
    partes.push(...arbol(x, z, 1.1 + azar() * 1.1));
  }
  const malla = new T.Mesh(juntar(partes), material);
  return [malla, new T.Mesh(dentro, material)];
}

function crearBanderas() {
  const tela = new T.PlaneGeometry(2.4, 1.5, 12, 1);
  tela.translate(1.2, 0, 0);
  const cruz = lamina(256, 160, (l, w, h) => {
    l.fillStyle = '#1f6fd1';
    l.fillRect(0, 0, w, h);
    // La Cruz de la Victoria, a lo dibujo animado
    l.strokeStyle = '#ffd23f';
    l.lineWidth = 16;
    l.lineCap = 'round';
    l.beginPath();
    l.moveTo(118, 26); l.lineTo(118, 134); l.moveTo(78, 66); l.lineTo(158, 66);
    l.stroke();
    l.fillStyle = '#ffd23f';
    l.font = `900 34px ${LETRA}`;
    l.textAlign = 'center';
    l.fillText('Α', 88, 112);
    l.fillText('ω', 149, 110);
  });
  const material = new T.MeshBasicMaterial({ map: cruz, side: T.DoubleSide });
  const reloj = { value: 0 };
  material.onBeforeCompile = (programa) => {
    programa.uniforms.reloj = reloj;
    programa.vertexShader = `uniform float reloj;\n${programa.vertexShader.replace(
      '#include <begin_vertex>',
      '#include <begin_vertex>\n transformed.z += sin(position.x * 3.2 - reloj * 6.0) * 0.16 * position.x;',
    )}`;
  };
  const sitios = [35, 48, 62.5, 77, 90, 160, 173, 187.5, 202, 215];
  const banderas = new T.InstancedMesh(tela, material, sitios.length);
  const palos = [];
  sitios.forEach((s, i) => {
    const [l] = borde(s);
    const [x, , z] = junto(s, l + 1.4);
    palos.push([new T.CylinderGeometry(0.06, 0.08, 10, 7), '#fffdf6', en(x, 5, z)], bola(0.14, '#ffd23f', en(x, 10, z)));
    banderas.setMatrixAt(i, en(x, 9.1, z, { gy: 0.5 }));
  });
  banderas.computeBoundingSphere();
  return { banderas, palos: new T.Mesh(juntar(palos), tebeo), reloj };
}

// ---------- Lo lejano, pintado en plano ----------

/** Silueta recortada alrededor del velódromo. «alto(a)» es la altura en cada ángulo. */
function silueta(radio, alto, color, base = () => -2, pasos = 480) {
  const posiciones = [];
  const normales = [];
  const colores = [];
  const tono = new T.Color(color);
  for (let i = 0; i < pasos; i += 1) {
    const a = (i / pasos) * Math.PI * 2;
    const b = ((i + 1) / pasos) * Math.PI * 2;
    const punta = (g, h) => [Math.sin(g) * radio, h, Math.cos(g) * radio];
    const [ab, aa, bb, ba] = [base(a), Math.max(alto(a), base(a)), base(b), Math.max(alto(b), base(b))];
    for (const p of [punta(a, ab), punta(b, bb), punta(a, aa), punta(a, aa), punta(b, bb), punta(b, ba)]) {
      posiciones.push(...p);
      normales.push(0, 1, 0);
      colores.push(tono.r, tono.g, tono.b);
    }
  }
  return geometria(posiciones, normales, colores);
}

function crearLejania() {
  const azar = dado(12);
  // Los Picos: puntas sueltas en ángulos al azar, dejando un hueco para que se vea el mar
  const MAR = 4.1;
  const lejosDelMar = (a) => Math.abs(Math.atan2(Math.sin(a - MAR), Math.cos(a - MAR)));
  const puntas = Array.from({ length: 34 }, (_, i) => ({ a: (i / 34) * Math.PI * 2 + azar() * 0.12, h: 55 + azar() * 75, p: 260 + azar() * 160 }));
  const vuelta = (d) => Math.abs(Math.atan2(Math.sin(d), Math.cos(d)));
  const monte = (a) => Math.max(...puntas.map(({ a: c, h, p }) => (lejosDelMar(c) < 0.75 ? -5 : h - vuelta(a - c) * p)));
  const nieve = (a) => 104 + 9 * Math.abs(((a * 38) % 2) - 1) + 5 * Math.sin(a * 61);
  const loma = (base, alto, f1, f2, d) => (a) => (base + alto * (0.6 * Math.sin(a * f1 + d) + 0.4 * Math.sin(a * f2 + d * 2))) * Math.min(1, 0.15 + lejosDelMar(a) * 1.1);
  const partes = [
    silueta(395, monte, '#7d9cc0', () => -5, 1440),
    silueta(394, monte, '#fffdf6', nieve, 1440),
    silueta(385, () => 7, '#2f86c9', () => -5),
    silueta(384, (a) => (Math.sin(a * 90) > 0.72 && lejosDelMar(a) < 1 ? 5.2 : 4.4), '#bfe6f5', () => 4.4, 1440),
    silueta(330, loma(30, 13, 5, 9, 1), '#8fd07a'),
    silueta(270, loma(19, 9, 6, 11, 2.4), '#6cc05a'),
    silueta(200, loma(9, 5, 7, 13, 0.6), '#57b04c'),
  ];
  const material = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide });
  const grupo = new T.Group();
  for (const p of partes) grupo.add(new T.Mesh(p, material));

  // Casinas y hórreos en las lomas, y nubes gordas
  const planos = [];
  const cara = (a, radio) => en(Math.sin(a) * radio, 0, Math.cos(a) * radio, { gy: a + Math.PI });
  const figura = (puntos) => new T.ShapeGeometry(new T.Shape(puntos.map(([x, y]) => new T.Vector2(x, y))));
  for (let i = 0; i < 26; i += 1) {
    const a = azar() * Math.PI * 2;
    if (lejosDelMar(a) < 0.5) continue;
    const y = loma(19, 9, 6, 11, 2.4)(a) - 3 - azar() * 5;
    const sitio = (dx, dy, adelante) => cara(a, 262 - adelante).multiply(en(dx, y + dy, 0));
    planos.push([new T.PlaneGeometry(9, 5), '#fffdf6', sitio(0, 0, 0)], [figura([[-5.6, 0], [5.6, 0], [3.6, 3.4], [-3.6, 3.4]]), '#d9593a', sitio(0, 2.4, 0.4)]);
    for (const dx of [-2.6, 0, 2.6]) planos.push([new T.PlaneGeometry(1.2, 1.6), '#24466b', sitio(dx, 0.2, 0.5)]);
  }
  for (let i = 0; i < 16; i += 1) {
    const a = (i / 16) * Math.PI * 2 + azar() * 0.25;
    const y = 118 + azar() * 70;
    const t = 0.8 + azar() * 0.8;
    for (const [dx, dy, r] of [[-20, 0, 9], [-8, 5, 13], [7, 4, 12], [19, 0, 8]]) {
      planos.push([new T.CircleGeometry(r * t, 20), '#ffffff', cara(a, 380 - (dx + 20) * 0.02).multiply(en(dx * t, y + dy * t, 0))]);
    }
    planos.push([new T.PlaneGeometry(40 * t, 9 * t), '#ffffff', cara(a, 379).multiply(en(0, y - 4 * t, 0))]);
  }
  grupo.add(new T.Mesh(juntar(planos), material));
  return grupo;
}

// ---------- Todo junto ----------

export function crearVelodromo() {
  const grupo = new T.Group();
  const mate = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
  const tinta = contorno(0.03);
  const { banderas, palos, reloj } = crearBanderas();
  const publico = crearPublico();
  const obra = [crearMeta(), crearValla(), ...GRADAS.map(crearGrada)].map((forma) => new T.Mesh(forma, mate));

  const horreo = crearHorreo(tinta);
  horreo.position.set(3, 0, 26);
  horreo.rotation.y = -Math.PI / 2;
  const vacas = [[-9, 14, 0.6, true], [-12, -8, 2.2, false], [6, 5, -0.7, false], [10, -24, 1.2, false], [-5, -30, -0.4, true], [-3, 38, 2.6, false]]
    .map(([x, z, giro, casco]) => {
      const vaca = crearVaca(tinta, casco);
      vaca.position.set(x, 0, z);
      vaca.rotation.y = giro;
      return vaca;
    });
  const escanciador = crearEscanciador(contorno(0.018));
  escanciador.position.set(...junto(9, -7));
  escanciador.rotation.y = -Math.PI / 2;

  grupo.add(crearLejania(), ...crearPrau(mate), crearMadera(mate), ...obra, crearCarteles(), palos, banderas, ...publico, horreo, ...vacas, escanciador);
  grupo.traverse((o) => { o.updateMatrix(); });

  let segundos = 0;
  /** @param animo de 0 a 1: cuanto más fuerte se va, más salta la grada */
  function mover(dt, ciclista, animo) {
    segundos += dt * (1 + animo * 0.8);
    reloj.value += dt;
    publico.forEach((p, i) => { p.position.y = Math.max(0, Math.sin(segundos * 6 + i * 1.7)) * (0.05 + 0.2 * animo); });
    // Las vacas siguen la carrera con la cabeza
    for (const vaca of vacas) {
      const hacia = Math.atan2(ciclista.x - vaca.position.x, ciclista.z - vaca.position.z) - vaca.rotation.y;
      const giro = Math.atan2(Math.sin(hacia), Math.cos(hacia));
      const meta = Math.min(1.25, Math.max(-1.25, giro));
      const { cabeza } = vaca.userData;
      cabeza.rotation.y += (meta - cabeza.rotation.y) * Math.min(1, dt * 3);
    }
  }
  return { grupo, mover };
}
