// La vida de la orilla, puesta en la carretera: los animales, las sendas con quien pasea por ellas y los peregrinos del Camino.
// Hay sitios de sobra para todos, pero solo unos cuantos animales y personas: van pasando de los sitios que quedan atrás a los que llegan.
import * as T from '../../terceros/three.module.min.js';
import { pintura, tono } from '../../dibujo/juguete.js';
import { en, lamina } from '../../dibujo/piezas.js';
import { limitar, mezclar } from '../../dibujo/torno.js';
import { crearRebano } from '../vacas.js';
import { paseante, peregrino } from './andarines.js';
import { Manada } from './bichos.js';
import { BICHOS } from './reparto.js';

const VEN = 300; // metros hasta los que se ve a los animales
const ANDANDO = 330; // y a la gente
const A_LA_VEZ = { vaca: 3, gallina: 2, mastin: 3, cabra: 2, burro: 2 }; // grupos de cada especie; de los demás, uno
const PASEO = 1.15; // metros por segundo
const MIRADO = 0.4; // cada cuántos segundos se mira quién toca

/** Reparte lo que hay entre los sitios cercanos. Cada cosa: { grupo, soltar(sitio), mover(dt, ciclista) }. */
class Turnos {
  #cosas;
  #sitios;
  #falta = 0;
  #vueltas = 0;

  constructor(cosas, sitios, hasta) {
    this.#cosas = cosas.map((cosa) => ({ cosa, sitio: null }));
    Object.assign(this, { hasta });
    this.#sitios = sitios;
    // Escondidos bajo tierra hasta que les toque: así la tarjeta los prepara desde la primera imagen
    for (const { grupo } of cosas) grupo.position.y = -900;
  }

  mover(dt, ciclista) {
    this.#falta -= dt;
    if (this.#falta <= 0) {
      this.#falta = MIRADO;
      this.#repartir(ciclista);
    }
    for (const { cosa, sitio } of this.#cosas) if (sitio) cosa.mover(dt, ciclista);
  }

  #repartir({ x, z }) {
    const lejos = (s) => Math.hypot(s.x - x, s.z - z);
    const cerca = this.#sitios.filter((s) => lejos(s) < this.hasta).sort((a, b) => lejos(a) - lejos(b)).slice(0, this.#cosas.length);
    for (const uno of this.#cosas) {
      // Un poco de margen, para que no aparezcan y desaparezcan en el borde
      if (uno.sitio && !cerca.includes(uno.sitio) && (lejos(uno.sitio) > this.hasta + 40 || cerca.length === this.#cosas.length)) {
        uno.sitio = null;
        uno.cosa.grupo.visible = false;
      }
    }
    // Las que siguen bajo tierra ya las ha visto la tarjeta en las primeras imágenes: pintarlas siempre sería trabajar para nadie
    this.#vueltas += 1;
    if (this.#vueltas === 3) for (const { cosa, sitio } of this.#cosas) cosa.grupo.visible = !!sitio;
    const puestos = this.#cosas.map((u) => u.sitio);
    for (const sitio of cerca) {
      if (puestos.includes(sitio)) continue;
      const libre = this.#cosas.find((u) => !u.sitio);
      if (!libre) break;
      libre.sitio = sitio;
      libre.cosa.grupo.position.y = 0;
      libre.cosa.grupo.visible = true;
      libre.cosa.soltar(sitio);
    }
  }
}

/** Tres vacas que se pueden llevar de prau en prau. */
function vacas(suelo, sombra) {
  const rebano = crearRebano([[0, 0], [0, 0], [0, 0]], pintura(0.4), sombra);
  const suyas = rebano.grupo.children.filter((o) => o.isGroup);
  rebano.grupo.traverse((o) => { if (o.isMesh) { o.castShadow = o.material !== sombra; o.visible = o.castShadow; } });
  return {
    grupo: rebano.grupo,
    soltar({ x, z }) {
      rebano.grupo.updateMatrixWorld(true);
      rebano.mudar([[x - 4, z + 2], [x + 4, z + 4], [x + 1, z - 5]]);
    },
    mover(dt, ciclista) {
      for (const { position } of suyas) position.y = suelo(position.x, position.z);
      rebano.mover(dt, ciclista);
    },
  };
}

/** La senda: una tira de tierra que sigue el prau. */
function tira(puntos, medio, material) {
  const [posiciones, caras] = [[], []];
  puntos.forEach(([x, y, z], i) => {
    const [a, b] = [puntos[Math.max(0, i - 1)], puntos[Math.min(puntos.length - 1, i + 1)]];
    const largo = Math.hypot(b[0] - a[0], b[2] - a[2]);
    const [nx, nz] = [-(b[2] - a[2]) / largo, (b[0] - a[0]) / largo];
    const m = medio * (0.9 + 0.12 * Math.sin(i * 1.9));
    posiciones.push(x + nx * m, y + 0.07, z + nz * m, x, y + 0.11, z, x - nx * m, y + 0.07, z - nz * m);
    if (i) for (const k of [0, 1]) { const q = i * 3 + k; caras.push(q - 3, q, q - 2, q - 2, q, q + 1); }
  });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(posiciones, 3));
  g.setIndex(caras);
  g.computeVertexNormals();
  const malla = new T.Mesh(g, material);
  malla.receiveShadow = true;
  return malla;
}

/** Los que pasean por una senda, de punta a punta. */
function paseo(barniz, primero) {
  const grupo = new T.Group();
  const gente = [0, 1, 2, 3].map((i) => paseante(primero + i, barniz));
  grupo.add(...gente.map((g) => g.grupo));
  let puntos = [];
  let largo = 0;
  return {
    grupo,
    soltar(sitio) {
      puntos = sitio.puntos;
      largo = (puntos.length - 1) * 5;
      // Dos van juntos y los otros dos, cada uno a lo suyo
      gente.forEach((g, i) => Object.assign(g, { m: largo * [0.22, 0.22, 0.55, 0.78][i], va: [1, 1, -1, 1][i], lado: [0.38, -0.38, 0.5, -0.5][i], brio: [1, 1, 1.12, 0.88][i] }));
    },
    mover(dt, ciclista) {
      for (const g of gente) {
        g.m += g.va * g.brio * PASEO * dt;
        if (g.m < 2 || g.m > largo - 2) { g.m = limitar(g.m, 2, largo - 2); g.va = -g.va; }
        const i = Math.min(puntos.length - 2, Math.floor(g.m / 5));
        const [a, b, t] = [puntos[i], puntos[i + 1], g.m / 5 - i];
        const rumbo = Math.atan2(b[0] - a[0], b[2] - a[2]);
        g.grupo.position.set(mezclar(a[0], b[0], t) - Math.cos(rumbo) * g.lado, mezclar(a[1], b[1], t) + 0.09, mezclar(a[2], b[2], t) + Math.sin(rumbo) * g.lado);
        g.grupo.rotation.y = rumbo + (g.va > 0 ? 0 : Math.PI);
        g.mover(dt, { anda: PASEO * g.brio, saluda: g === gente[2] && g.grupo.position.distanceTo(ciclista) < 24 });
      }
    },
  };
}

/** Los peregrinos van por el borde, en fila, hacia Santiago. Al llegar al final de su tramo se paran a coger aire. */
function romeria(via, barniz, primero) {
  const grupo = new T.Group();
  const gente = [0, 1, 2].map((i) => peregrino(primero + i, barniz));
  grupo.add(...gente.map((g) => g.grupo));
  let sitio;
  return {
    grupo,
    soltar(nuevo) {
      sitio = nuevo;
      gente.forEach((g, i) => { g.grupo.visible = i < sitio.van; g.m = sitio.largo * 0.3 - i * 2.3; });
    },
    mover(dt, ciclista) {
      gente.forEach((g, i) => {
        if (i >= sitio.van) return;
        const anda = g.m < sitio.largo - i * 2.3;
        if (anda) g.m += PASEO * dt;
        const s = sitio.s + sitio.sentido * g.m;
        const [x, , z] = via.junto(s, sitio.lado);
        g.grupo.position.set(x, via.suelo(x, z), z);
        g.grupo.rotation.y = via.punto(s).rumbo + (sitio.sentido > 0 ? 0 : Math.PI);
        g.mover(dt, { anda: anda ? PASEO : 0, saluda: g.grupo.position.distanceTo(ciclista) < 26 });
      });
    },
  };
}

/** Los mojones del Camino, con su vieira y su flecha. */
function mojones(via, tramos, barniz) {
  const forma = new T.BoxGeometry(0.34, 1.5, 0.24).translate(0, 0.35, 0);
  forma.setAttribute('color', new T.Float32BufferAttribute(Array.from({ length: forma.attributes.position.count }, () => tono('#cfc6b2').toArray()).flat(), 3));
  const dibujo = lamina(160, 260, (l, w, h) => {
    l.fillStyle = '#1f4fa0';
    l.fillRect(0, 0, w, h);
    Object.assign(l, { strokeStyle: '#ffd23f', lineWidth: 11, lineCap: 'round' });
    // La vieira, con los rayos hacia un lado, y la flecha amarilla
    l.beginPath();
    for (const a of [-0.9, -0.6, -0.3, 0, 0.3, 0.6, 0.9]) { l.moveTo(w * 0.24, h * 0.3); l.lineTo(w * 0.24 + Math.cos(a) * w * 0.55, h * 0.3 + Math.sin(a) * w * 0.55); }
    l.moveTo(w * 0.2, h * 0.8); l.lineTo(w * 0.8, h * 0.8); l.moveTo(w * 0.58, h * 0.7); l.lineTo(w * 0.8, h * 0.8); l.lineTo(w * 0.58, h * 0.9);
    l.stroke();
  });
  const grupo = new T.Group();
  const [piedras, azulejos] = [[forma, barniz], [new T.PlaneGeometry(0.26, 0.42).translate(0, 0.78, 0.125), new T.MeshLambertMaterial({ map: dibujo })]].map(([g, m]) => new T.InstancedMesh(g, m, tramos.length));
  tramos.forEach(({ s, sentido, lado }, i) => {
    const m = s + sentido * 20;
    const [x, , z] = via.junto(m, lado * 1.22);
    // De cara a quien llega andando
    const sitio = en(x, via.suelo(x, z), z, { gy: via.punto(m).rumbo + (sentido > 0 ? Math.PI : 0) });
    piedras.setMatrixAt(i, sitio);
    azulejos.setMatrixAt(i, sitio);
  });
  for (const m of [piedras, azulejos]) { m.frustumCulled = false; grupo.add(m); }
  piedras.castShadow = true;
  return grupo;
}

/** @param campo lo que devuelve repartirCampo(). Devuelve [{ grupo, mover, centro, lejos }], como los demás adornos */
export function* crearCampo(via, campo) {
  const grupo = new T.Group();
  const barniz = pintura(0.4);
  const sombra = new T.MeshBasicMaterial({ transparent: true, opacity: 0 });
  const suelo = (x, z) => via.suelo(x, z);
  const turnos = [];
  const repartir = (cosas, sitios, hasta) => {
    if (!sitios.length) return;
    grupo.add(...cosas.map((c) => c.grupo));
    turnos.push(new Turnos(cosas, sitios, hasta));
  };
  for (const que of Object.keys(BICHOS)) {
    const sitios = campo.animales.filter((a) => a.que === que);
    if (!sitios.length) continue;
    const cuantas = Math.min(sitios.length, A_LA_VEZ[que] ?? 1);
    const cosas = [];
    for (let i = 0; i < cuantas; i += 1) {
      if (que === 'vaca') cosas.push(vacas(suelo, sombra));
      else {
        const manada = new Manada(que, BICHOS[que].van[1], barniz);
        cosas.push({ grupo: manada.grupo, soltar: (sitio) => manada.soltar(sitio), mover: (dt, ciclista) => manada.mover(dt, ciclista, suelo) });
      }
      yield;
    }
    repartir(cosas, sitios, VEN);
  }
  const tierra = new T.MeshLambertMaterial({ color: '#cdb283', side: T.DoubleSide });
  const lista = campo.sendas.map(({ puntos }) => {
    const [x, y, z] = puntos[puntos.length >> 1];
    const g = new T.Group();
    g.add(tira(puntos, 1.1, tierra));
    return { grupo: g, centro: new T.Vector3(x, y, z), lejos: 750, mover() {} };
  });
  yield;
  repartir([paseo(barniz, 0), paseo(barniz, 4)].slice(0, campo.sendas.length), campo.sendas.map(({ puntos }) => { const [x, , z] = puntos[puntos.length >> 1]; return { x, z, puntos }; }), ANDANDO + 100);
  yield;
  if (campo.peregrinos.length) {
    grupo.add(mojones(via, campo.peregrinos, barniz));
    repartir([romeria(via, barniz, 0)], campo.peregrinos.map((p) => { const [x, , z] = via.junto(p.s + p.sentido * p.largo * 0.4, p.lado); return { ...p, x, z }; }), ANDANDO);
  }
  return [...lista, { grupo, centro: new T.Vector3(), lejos: Infinity, campo, mover(dt, ciclista) { for (const t of turnos) t.mover(dt, ciclista); } }];
}
