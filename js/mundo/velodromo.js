// El velódromo de RoadAsturias: la pista, la grada, el prau de dentro y los montes pintados a lo lejos.
// Se puede ver de día y de noche. Todo va junto en pocas piezas para que no pese.
import * as T from '../terceros/three.module.min.js';
import { bola, caja, en, geometria, juntar, lamina, LETRA, TINTA, tubo } from '../dibujo/piezas.js';
import { AMBIENTES, crearLuz, hornearSombras, iluminar, pintarNoche } from './ambiente.js';
import { crearHierba } from './hierba.js';
import { ALERO, crearHorreo } from './horreo.js';
import { ALTO_CARTEL, ANCHO_CARTEL, CUANTOS_CARTELES, pintarCartel } from './marcas.js';
import { crearLejania } from './montes.js';
import { crearNeon, crearVerbena } from './neon.js';
import { crearPaisanaje } from './paisanaje.js';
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

function crearCarteles() {
  const textura = lamina(ANCHO_CARTEL, ALTO_CARTEL * CUANTOS_CARTELES, (l) => {
    for (let i = 0; i < CUANTOS_CARTELES; i += 1) pintarCartel(l, i, i * ALTO_CARTEL);
  });
  const posiciones = [];
  const uvs = [];
  const largo = 8;
  const hueco = VUELTA / CUANTOS_CARTELES;
  for (let n = 0; n < CUANTOS_CARTELES; n += 1) {
    const inicio = n * hueco + 1;
    const v = (alto) => 1 - (n + 1 - alto) / CUANTOS_CARTELES;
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

function crearPublico(material) {
  const azar = dado(33);
  const TIPOS = 12;
  const tipos = Array.from({ length: TIPOS }, (_, i) => crearEspectador(i));
  const gente = [];
  // Cada grada por separado, para no dibujar la que queda a la espalda
  const publico = GRADAS.flatMap(([desde, hasta]) => {
    const sitios = tipos.map(() => []);
    for (let fila = 0; fila < FILAS; fila += 1) {
      const [lado, alto] = sitioGrada(fila);
      for (let s = desde + 0.8; s < hasta - 0.5; s += 0.95) {
        if (azar() < 0.18) continue;
        const [x, y, z] = junto(s + (azar() - 0.5) * 0.2, lado, alto);
        gente.push([x, y, z]);
        const mira = punto(s).rumbo + Math.PI / 2 + (azar() - 0.5) * 0.5;
        sitios[Math.floor(azar() * TIPOS)].push(en(x, y, z, { gy: mira, sy: 0.92 + azar() * 0.16 }));
      }
    }
    return sitios.map((lista, i) => {
      const grupo = new T.InstancedMesh(tipos[i], material, lista.length);
      lista.forEach((m, k) => grupo.setMatrixAt(k, m));
      grupo.computeBoundingSphere();
      return grupo;
    });
  });
  return { publico, gente };
}

// ---------- El prau ----------

function crearPrau(material) {
  // Por dentro llega justo hasta la banda azul; por fuera, hasta donde alcanza la vista
  const dentro = arrastrar({
    perfil: () => [[-3, -0.01], [-1.15, 0]], color: () => '#5aa544',
  });
  const suelo = new T.CircleGeometry(420, 48);
  const partes = [[suelo, '#62ad48', en(0, -0.03, 0, { gx: -Math.PI / 2 })]];
  // Pradera segada a rayas
  for (let i = -8; i <= 8; i += 2) {
    const alcance = 42 - (Math.abs(i) > 5 ? 9 : 0);
    partes.push([new T.PlaneGeometry(2, alcance * 2), '#74bd55', en(i * 2, -0.02, 0, { gx: -Math.PI / 2 })]);
  }
  const malla = new T.Mesh(juntar(partes), material);
  return [malla, new T.Mesh(dentro, material)];
}

function crearBanderas(mate) {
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
  return { banderas, palos: new T.Mesh(juntar(palos), mate), reloj };
}

// ---------- Todo junto ----------

/**
 * @param casco función que da un casco nuevo, para la vaca que lo quiera
 * @param respiro promesa que suelta el ordenador un momento: así montar la pista no congela lo que ya está rodando
 */
export async function crearVelodromo(casco, respiro = async () => {}) {
  const grupo = new T.Group();
  const luz = crearLuz();
  const mate = iluminar(new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }), luz);
  const barnizMadera = iluminar(new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.68, color: '#ffe3bd' }), luz);
  const { banderas, palos, reloj } = crearBanderas(mate);
  const { publico, gente } = crearPublico(iluminar(new T.MeshLambertMaterial({ vertexColors: true }), luz, true));
  await respiro();
  const madera = crearMadera(barnizMadera);
  const [meta, valla, ...gradas] = [crearMeta(), crearValla(), ...GRADAS.map(crearGrada)].map((forma) => new T.Mesh(forma, mate));
  await respiro();
  const lejania = crearLejania(mate);
  await respiro();
  const horreo = crearHorreo();
  horreo.position.set(3, 0, 26);
  horreo.rotation.y = -Math.PI / 2;
  await respiro();
  const [x, , z] = junto(9, -7);
  const paisanaje = crearPaisanaje(
    [[-6.5, 15.5, true], [-13, -9, false], [6, 5, false], [12, -23, false], [-5, -30, true], [-3, 38, false]],
    [x, z, -Math.PI / 2],
    casco,
  );
  await respiro();
  const hierba = crearHierba(luz);
  const neon = crearNeon({ arrastrar, borde, gente, material: mate });
  const verbena = crearVerbena(ALERO);
  horreo.add(verbena);
  const carteles = crearCarteles();
  const prau = crearPrau(mate);
  for (const juguetes of [horreo, paisanaje.grupo]) {
    juguetes.traverse(({ material }) => { if (material?.isMeshStandardMaterial) iluminar(material, luz, true); });
  }

  grupo.add(lejania.grupo, ...prau, madera, meta, valla, ...gradas, carteles, palos, banderas, ...publico, horreo, paisanaje.grupo, hierba.grupo, neon.grupo);
  grupo.traverse((o) => { o.updateMatrix(); });

  const mapas = {};
  let deNoche = false;
  let segundos = 0;
  /** @param animo de 0 a 1: cuanto más fuerte se va, más salta la grada */
  function mover(dt, ciclista, animo) {
    segundos += dt * (1 + animo * 0.8);
    reloj.value += dt;
    publico.forEach((p, i) => { p.position.y = Math.max(0, Math.sin(segundos * 6 + i * 1.7)) * (0.05 + 0.2 * animo); });
    paisanaje.mover(dt, ciclista);
    if (hierba.grupo.visible) hierba.mover(dt, ciclista);
    if (deNoche) neon.mover(dt);
  }

  /** Las sombras del día y los charcos de luz de la noche. */
  function preparar(pintor) {
    mapas.dia = hornearSombras(pintor, [...prau, madera, valla], [valla, ...gradas, ...publico, palos, horreo, lejania.arboles], AMBIENTES.dia.sol.desde);
    mapas.noche = pintarNoche();
  }

  /** @param nombre 'dia' o 'noche'. @param reflejos lo que refleja el barniz de los juguetes */
  function ponerAmbiente(nombre, reflejos) {
    deNoche = nombre === 'noche';
    const { luz: { fuerza, minimo }, brillo } = AMBIENTES[nombre];
    luz.mapaLuz.value = mapas[nombre];
    luz.fuerzaLuz.value = fuerza;
    luz.minimoLuz.value = minimo;
    lejania.ponerAmbiente(deNoche);
    neon.grupo.visible = verbena.visible = deNoche;
    carteles.material.color.setScalar(deNoche ? 1.15 : 1);
    banderas.material.color.setScalar(deNoche ? 0.6 : 1);
    barnizMadera.roughness = deNoche ? 0.56 : 0.68;
    grupo.traverse(({ material }) => {
      if (material?.isMeshStandardMaterial) Object.assign(material, { envMap: reflejos, envMapIntensity: brillo });
    });
  }
  return { grupo, luz, mover, preparar, ponerAmbiente, hierba: hierba.grupo };
}
