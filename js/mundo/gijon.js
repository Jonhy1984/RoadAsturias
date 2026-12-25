// Gijón a nuestra manera: el Muro de San Lorenzo con sus escaleras, San Pedro, El Molinón y el túnel atajo a Roces.
import * as T from '../terceros/three.module.min.js';
import { caja, en, juntar, lamina, LETRA } from '../dibujo/piezas.js';
import { crearCampoValdes, pisadoEnPlaza } from './campo-valdes.js';
import { MEDIO_ANCHO } from './carretera.js';
import { pieDeLaPuerta, pisadoEnMolinon, vestirMolinon } from './molinon.js';
import { tira } from './paisaje.js';

const BLANCO = '#fffdf6';
const PIEDRA = '#d9cba8';
const PIEDRA_OSCURA = '#b9a77f';
const mate = () => new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
const cada = (a, b, paso) => Array.from({ length: Math.floor((b - a) / paso) + 1 }, (_, i) => a + i * paso);

/** Sitios de Gijón donde no puede crecer nada: paseo, acera, iglesia y campo. */
export function pisadoEnGijon(via) {
  const { muro, iglesia, estadio, cortes = [] } = via.ficha;
  const puntos = [];
  const punto = ([x, , z]) => ({ x, z });
  const recta = (x, z, rumbo, desde, hasta, lado) => {
    for (const m of cada(desde, hasta, 4)) puntos.push({ x: x + Math.sin(rumbo) * m + Math.cos(rumbo) * lado, z: z + Math.cos(rumbo) * m - Math.sin(rumbo) * lado });
  };
  for (const { x, z, rumbo, hasta } of via.tuneles) for (const lado of [-6, 0, 6]) recta(x, z, rumbo, -hasta - 40, hasta + 4, lado);
  for (const [x, z, angulo] of cortes) recta(x, z, Math.atan2(Math.cos(angulo), Math.sin(angulo)), -32, 4, 0);
  if (!muro) return puntos;
  puntos.push(...pisadoEnPlaza(via), ...pisadoEnMolinon(via));
  for (const s of cada(0, muro.s[1] + 8, 4)) for (const lado of [-14, -8, 6]) puntos.push(punto(via.junto(s, lado)));
  for (const [sitio, ancho, largo] of [[iglesia, 40, 60], [estadio, estadio.ancho + 24, estadio.largo + 24]]) {
    for (const a of cada(-largo / 2, largo / 2, 8)) {
      for (const b of cada(-ancho / 2, ancho / 2, 8)) {
        puntos.push({ x: sitio.x + Math.sin(sitio.giro) * a + Math.cos(sitio.giro) * b, z: sitio.z + Math.cos(sitio.giro) * a - Math.sin(sitio.giro) * b });
      }
    }
  }
  return puntos;
}

function texturaLosas() {
  const t = lamina(256, 256, (l, w, h) => {
    l.fillStyle = '#ece3cf';
    l.fillRect(0, 0, w, h);
    l.fillStyle = '#d8b9a0';
    for (let i = 0; i < 2; i += 1) for (let j = 0; j < 2; j += 1) if ((i + j) % 2) l.fillRect((i * w) / 2, (j * h) / 2, w / 2, h / 2);
    l.strokeStyle = 'rgba(120,100,80,.25)';
    l.lineWidth = 2;
    for (let k = 0; k <= 8; k += 1) {
      l.strokeRect((k * w) / 8, -4, 0.1, h + 8);
      l.strokeRect(-4, (k * h) / 8, w + 8, 0.1);
    }
  });
  t.wrapS = T.RepeatWrapping;
  t.wrapT = T.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

/** La chapa azul que dice qué escalera es. */
function chapa(numero) {
  const dibujo = lamina(360, 200, (l, w, h) => {
    l.fillStyle = '#1f5fa8';
    l.fillRect(0, 0, w, h);
    l.strokeStyle = '#fff';
    l.lineWidth = 10;
    l.strokeRect(14, 14, w - 28, h - 28);
    l.fillStyle = '#fff';
    l.textAlign = 'center';
    l.textBaseline = 'middle';
    l.font = `700 46px ${LETRA}`;
    l.fillText('ESCALERA', w / 2, 58);
    l.font = `800 96px ${LETRA}`;
    l.fillText(numero, w / 2, 134);
  });
  return new T.MeshLambertMaterial({ map: dibujo, side: T.DoubleSide });
}

/** La misma pieza en muchos sitios [x, y, z, giro], de sesenta en sesenta para no dibujar las que quedan lejos. */
function enFila(forma, material, sitios, hasta) {
  const piezas = [];
  for (let k = 0; k < sitios.length; k += 60) {
    const parte = sitios.slice(k, k + 60);
    const m = new T.InstancedMesh(forma, material, parte.length);
    parte.forEach(([x, y, z, gy], i) => m.setMatrixAt(i, en(x, y, z, { gy })));
    m.computeBoundingSphere();
    m.castShadow = true;
    m.userData.hasta = hasta;
    piezas.push(m);
  }
  return piezas;
}

/** El muro de piedra que cae a la arena, con su barandilla blanca. El mar queda a la izquierda: junto(m, lado, alto) y rumbo(m) dicen por dónde va. */
function crearPretil(liso, junto, rumbo, desde, hasta) {
  const grupo = new T.Group();
  const cortes = [...cada(desde, hasta - 0.5, 4), hasta];
  const poner = (perfil, colores) => {
    const m = new T.Mesh(tira(cortes.map((s) => perfil.map(([l, y]) => junto(s, l, y))), { colores }), liso);
    m.receiveShadow = true;
    grupo.add(m);
  };
  poner([[-0.5, -7.5], [-0.12, 0.3], [0.25, 0.3], [0.25, 0.1]], ['#b8a988', PIEDRA, '#efe6d2', '#efe6d2']);
  for (const alto of [0.62, 0.9, 1.18]) poner([[-0.03, alto + 0.05], [-0.03, alto - 0.05]], [BLANCO, BLANCO]);
  poner([[-0.1, 1.24], [0.04, 1.24]], [BLANCO, BLANCO]);
  const poste = juntar([caja(0.1, 1, 0.1, BLANCO, en(0, 0.5, 0)), [new T.SphereGeometry(0.09, 8, 6), BLANCO, en(0, 1.06, 0)]]);
  grupo.add(...enFila(poste, liso, cada(desde, hasta, 2.5).map((s) => [...junto(s, -0.03, 0.25), rumbo(s)]), 260));
  return grupo;
}

function crearMuro(via) {
  const { s: [desde, hasta], ancho, escaleras } = via.ficha.muro;
  const grupo = new T.Group();
  const cortes = cada(desde, hasta, 4);
  const losas = new T.MeshLambertMaterial({ map: texturaLosas(), side: T.DoubleSide });
  const liso = mate();
  const poner = (forma, material, sombra = false) => {
    const m = new T.Mesh(forma, material);
    m.receiveShadow = true;
    m.castShadow = sombra;
    grupo.add(m);
    return m;
  };
  const franja = (perfil, opciones, por = cortes) => tira(por.map((s) => perfil.map(([l, y]) => via.junto(s, l, y))), opciones);
  const suelo = (a, b, por = cortes) => ({ uvs: por.map((s) => [[a / 4, s / 4], [b / 4, s / 4]]) });
  const [bordillo, borde] = [MEDIO_ANCHO + 0.05, ancho];
  // La acera y los bordillos vienen de más atrás que la salida
  const enteros = [...cada(via.desde, desde - 1, 4), ...cortes];
  // Paseo del lado del mar, acera del lado de las casas y los bordillos
  poner(franja([[-borde, 0.14], [-bordillo, 0.14]], suelo(-borde, -bordillo)), losas);
  poner(franja([[bordillo, 0.14], [bordillo + 4.6, 0.14]], suelo(bordillo, bordillo + 4.6, enteros), enteros), losas);
  for (const k of [-1, 1]) poner(franja([[k * bordillo, 0.14], [k * (bordillo - 0.02), -0.05]], { colores: ['#cfc8b8', '#a9a294'] }, enteros), liso);
  poner(franja([[bordillo + 4.6, 0.14], [bordillo + 5.4, -0.9]], { colores: ['#cfc8b8', '#93bf62'] }), liso);
  const pretil = (...linea) => crearPretil(liso, ...linea);
  grupo.add(pretil((s, lado, alto) => via.junto(s, lado - borde, alto), (s) => via.punto(s).rumbo, desde, hasta));
  // Farolas y bancos mirando al mar
  const farola = juntar([
    [new T.CylinderGeometry(0.06, 0.1, 5, 8), BLANCO, en(0, 2.5, 0)], [new T.CylinderGeometry(0.17, 0.2, 0.5, 10), BLANCO, en(0, 0.25, 0)],
    caja(1.5, 0.07, 0.07, BLANCO, en(0, 4.9, 0)), ...[-1, 1].map((k) => [new T.SphereGeometry(0.21, 12, 9), '#fff2c4', en(k * 0.75, 4.72, 0)]),
  ]);
  const enElPaseo = (forma, sitios, lado, hastaMetros) => grupo.add(...enFila(forma, liso, sitios.map((s) => [...via.junto(s, lado, 0.14), via.punto(s).rumbo]), hastaMetros));
  enElPaseo(farola, cada(desde + 12, hasta, 32), -bordillo - 1.3, 700);
  const banco = juntar([caja(0.5, 0.07, 1.9, '#b98247', en(0, 0.48, 0)), caja(0.07, 0.45, 1.9, '#b98247', en(-0.27, 0.78, 0)), ...[-1, 1].map((k) => caja(0.42, 0.46, 0.08, '#4a4d55', en(0, 0.23, k * 0.75)))]);
  enElPaseo(banco, cada(desde + 24, hasta, 16), -borde + 4.2, 300);
  grupo.add(crearCampoValdes(via, { losas, liso, farola, banco, pretil }));
  // Las escaleras que bajan a la playa, con su número
  const peldanos = juntar([
    ...Array.from({ length: 16 }, (_, i) => caja(3, 0.4, 0.5, i % 2 ? PIEDRA : '#e6dabd', en(1.6, -0.1 - i * 0.36, i * 0.48))),
    ...[0, 1].map((k) => caja(0.12, 0.9, 0.12, BLANCO, en(3.05, 0.6 - k * 5.7, k * 7.4))),
    caja(3.3, 0.35, 3, PIEDRA, en(1.6, -0.05, -1.6)),
  ]);
  for (const [numero, s] of escaleras) {
    const [x, y, z] = via.junto(s, -borde);
    const { rumbo } = via.punto(s);
    const tramo = poner(peldanos, liso, true);
    tramo.position.set(x, y, z);
    tramo.rotation.y = rumbo;
    const [px, py, pz] = via.junto(s - 3, -borde + 0.9, 0.14);
    const poste = poner(juntar([caja(0.09, 2.3, 0.09, BLANCO, en(0, 1.15, 0))]), liso, true);
    const letrero = poner(new T.PlaneGeometry(1.35, 0.75), chapa(String(numero)));
    poste.position.set(px, py, pz);
    letrero.position.set(px, py + 2.3, pz);
    // Girado hacia la calzada, para leerlo rodando
    letrero.rotation.y = rumbo + Math.PI - 0.5;
  }
  return grupo;
}

/** San Pedro, al final del Muro: nave con ábside y su torre. Versión de juguete, no un plano. */
function crearIglesia(via) {
  const { x, z, giro } = via.ficha.iglesia;
  const ventana = (px, py, pz, gy = 0) => caja(1.1, 3.2, 0.12, '#4b3b33', en(px, py, pz, { gy }));
  const partes = [
    caja(16, 11, 34, PIEDRA, en(0, 5.5, -3)), caja(24, 7, 28, '#e3d6b6', en(0, 3.5, -4)),
    [new T.CylinderGeometry(8, 8, 9.5, 20), PIEDRA, en(0, 4.75, 14)], [new T.ConeGeometry(8.8, 3.6, 20), '#c95433', en(0, 11.2, 14)],
    ...[-1, 1].map((k) => caja(9.8, 0.5, 35.4, '#c95433', en(k * 4.3, 12.6, -3, { gz: -k * 0.42 }))),
    [new T.CylinderGeometry(0.01, 8, 3.7, 4, 1).rotateY(Math.PI / 4), PIEDRA, en(0, 12.6, -3, { sx: 1.4, sz: 2.9 })],
    // La torre, con el campanario
    caja(8, 25, 8, PIEDRA, en(0, 12.5, -24)), caja(9, 0.8, 9, PIEDRA_OSCURA, en(0, 17, -24)), caja(9.4, 0.9, 9.4, PIEDRA_OSCURA, en(0, 25.2, -24)),
    caja(6, 5, 6, PIEDRA, en(0, 28, -24)), [new T.ConeGeometry(4.9, 5.5, 4), '#a8482d', en(0, 33.2, -24, { gy: Math.PI / 4 })],
    caja(0.18, 2.2, 0.18, '#4a4d55', en(0, 36.8, -24)), caja(1.1, 0.18, 0.18, '#4a4d55', en(0, 37.1, -24)),
    ...[0, 1, 2, 3].flatMap((k) => [-1.8, 1.8].map((l) => {
      const a = (k * Math.PI) / 2;
      return caja(1.7, 4, 0.12, '#4b3b33', en(Math.sin(a) * 4.03 + Math.cos(a) * l, 21, -24 + Math.cos(a) * 4.03 - Math.sin(a) * l, { gy: a }));
    })),
    ...[-1, 1].flatMap((k) => [-14, -8, -2, 4].map((l) => ventana(k * 12.03, 3.6, l, Math.PI / 2))),
  ];
  const m = new T.Mesh(juntar(partes), mate());
  m.position.set(x, via.suelo(x, z) - 0.6, z);
  m.rotation.y = giro;
  m.castShadow = true;
  return m;
}

/** El Molinón: grada redondeada, fachada rojiblanca y campo verde. El escudo es inventado: el de verdad es una marca. */
function crearEstadio(via) {
  const { x, z, giro, largo, ancho } = via.ficha.estadio;
  const vuelta = Array.from({ length: 73 }, (_, i) => (i / 72) * Math.PI * 2);
  // Cuadrado de esquinas redondas
  const contorno = (a, dentro) => {
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const r = 1 / (Math.abs(c) ** 5 + Math.abs(s) ** 5) ** 0.2;
    return [c * r * (ancho / 2 - dentro), s * r * (largo / 2 - dentro)];
  };
  const aro = (perfil) => vuelta.map((a) => perfil.map(([dentro, y]) => {
    const [px, pz] = contorno(a, dentro);
    return [px, y, pz];
  }));
  const grupo = new T.Group();
  const material = mate();
  const poner = (g) => {
    const m = new T.Mesh(g, material);
    m.castShadow = true;
    m.receiveShadow = true;
    grupo.add(m);
  };
  // Baja bien por debajo del suelo, que está en cuesta
  const fachada = tira(aro([[0, -6], [0, 6], [0, 6.01], [-1.5, 17]]), { colores: ['#d9d5cb', '#d9d5cb', '#d3222a', '#d3222a'] });
  poner(fachada);
  // Franjas rojas y blancas por fuera, cada una en su chapa
  for (const [resto, tinte] of [[0, '#d3222a'], [1, BLANCO]]) {
    const franjas = [];
    for (let i = resto; i < 72; i += 2) {
      const [p, q] = [contorno(vuelta[i], -0.1), contorno(vuelta[i + 1], -0.1)];
      const [r, t] = [contorno(vuelta[i], -1.6), contorno(vuelta[i + 1], -1.6)];
      franjas.push(p[0], 6, p[1], r[0], 17, r[1], q[0], 6, q[1], q[0], 6, q[1], r[0], 17, r[1], t[0], 17, t[1]);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(franjas, 3));
    g.computeVertexNormals();
    grupo.add(new T.Mesh(g, new T.MeshLambertMaterial({ color: tinte, side: T.DoubleSide })));
  }
  poner(tira(aro([[-1.5, 17], [18, 19.5]]), { colores: ['#eef1f3', '#c9d2d8'] }));
  poner(tira(aro([[4, 16], [30, 1.2], [30, 0.4]]), { colores: ['#d3222a', '#e4595f', '#8c8f94'] }));
  const [a, b] = [ancho / 2 - 28, largo / 2 - 28];
  for (let k = 0; k < 8; k += 1) {
    const franja = new T.Mesh(new T.PlaneGeometry(a * 2, (b * 2) / 8).rotateX(-Math.PI / 2), new T.MeshLambertMaterial({ color: k % 2 ? '#4f9f3a' : '#5fb046' }));
    franja.position.set(0, 0.6, -b + ((k + 0.5) * b) / 4);
    grupo.add(franja);
  }
  const alto = via.suelo(x, z) + 0.2;
  grupo.add(vestirMolinon(contorno, pieDeLaPuerta(via) - alto));
  grupo.position.set(x, alto, z);
  grupo.rotation.y = giro;
  return grupo;
}

export function crearGijon(via) {
  const grupo = new T.Group();
  grupo.add(crearMuro(via), crearIglesia(via), crearEstadio(via));
  return grupo;
}

/**
 * El túnel atajo. Hay dos iguales, uno en cada punta, y a mitad de camino se pasa de uno a otro: por dentro
 * miden y se ven lo mismo, así que no se nota. El fondo que no se usa acaba en un resplandor.
 */
export function crearTuneles(via) {
  const grupo = new T.Group();
  const [RADIO, PARED] = [5.6, 2.6];
  const arco = (r) => [[-r, -0.6], ...Array.from({ length: 13 }, (_, i) => {
    const a = Math.PI * (1 - i / 12);
    return [Math.cos(a) * r, PARED + Math.sin(a) * r * 0.62];
  }), [r, -0.6]];
  const largoDe = (hasta) => [-hasta, hasta];
  for (const { x, y, z, rumbo, hasta, tapado } of via.tuneles) {
    const tubo = new T.Group();
    const [a, b] = largoDe(hasta);
    const cortes = cada(a, b, 4);
    const porDentro = tira(cortes.map((m) => arco(RADIO).map(([px, py]) => [px, py, m])), { colores: arco(RADIO).map((_, i) => (i < 2 || i > 12 ? '#6b7280' : i < 4 || i > 10 ? '#c7b48d' : '#a8987a')) });
    tubo.add(new T.Mesh(porDentro, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })));
    const porFuera = new T.Mesh(tira(cortes.map((m) => arco(RADIO + 1.1).map(([px, py]) => [px * 1.12, py + (py > 0 ? 0.5 : 0), m])), { colores: arco(1).map((_, i) => (i % 14 ? '#7fbf3f' : '#6cab3a')) }), mate());
    porFuera.castShadow = true;
    tubo.add(porFuera);
    // Lámparas, aceras y la calzada entera, igual en los dos
    const extras = [caja(MEDIO_ANCHO * 2, 0.04, hasta * 2, '#7b808a', en(0, 0.03, 0)), ...[-1, 1].map((k) => caja(0.13, 0.04, hasta * 2, BLANCO, en(k * 3.2, 0.04, 0)))];
    for (const m of cada(-hasta + 3, hasta - 3, 12)) extras.push(caja(0.13, 0.04, 4.3, BLANCO, en(0, 0.04, m)));
    for (const m of cada(-Math.floor(hasta / 12) * 12, hasta, 12)) extras.push(caja(1.6, 0.08, 0.5, '#fff6d0', en(0, PARED + RADIO * 0.62 - 0.12, m)));
    for (const k of [-1, 1]) extras.push(caja(RADIO - MEDIO_ANCHO, 0.16, hasta * 2, '#8b8f97', en((k * (RADIO + MEDIO_ANCHO)) / 2, 0.02, 0)));
    tubo.add(new T.Mesh(juntar(extras), new T.MeshBasicMaterial({ vertexColors: true })));
    for (const punta of [-1, 1]) {
      const cara = tira([arco(RADIO), arco(RADIO + 1.7)].map((f, i) => f.map(([px, py]) => [px * (i ? 1.1 : 1), py + (i && py > 0 ? 0.7 : 0), punta * (hasta + 0.05)])), { colores: arco(1).map((_, i) => (i % 2 ? PIEDRA : PIEDRA_OSCURA)) });
      if (punta === tapado) {
        const luz = new T.Mesh(new T.CircleGeometry(RADIO + 1, 28), new T.MeshBasicMaterial({ color: '#eaf6ff', side: T.DoubleSide }));
        luz.position.set(0, PARED, punta * (hasta - 0.2));
        tubo.add(luz);
      }
      tubo.add(new T.Mesh(cara, mate()));
    }
    tubo.position.set(x, y, z);
    tubo.rotation.y = rumbo;
    grupo.add(tubo);
  }
  return grupo;
}
