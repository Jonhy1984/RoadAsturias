// El rincón de la bici dorada: una bici en lo alto del podio, entre flores y globos, que al pasar echa a rodar y suelta confeti.
// Ejes: +z hacia la carretera, +y arriba y el suelo en y = 0. La bici va de perfil, con la rueda de delante hacia +x.
import * as T from '../../terceros/three.module.min.js';
import { tono } from '../../dibujo/juguete.js';
import { COLOR as C, aro, bloque, cono, deLado, huevo, malla, vara, veces } from '../lugar/formas.js';
import { cuadro, renglon } from '../parajes/piezas.js';

const [PODIO, TALLA] = [1.35, 1.75]; // lo que levanta el podio y lo que se agranda la bici, en metros y en veces
const RADIO = 0.34;
const [ATRAS, DELANTE] = [-0.5, 0.52]; // los ejes de las ruedas
const [CERCA, LEJOS] = [26, 90]; // metros: donde salta el confeti y lo que hay que alejarse para que vuelva a saltar
const PAPELES = 90;
const ALEGRES = ['#d23a2f', '#ffc83d', '#2a6fb8', '#4f9f45', '#e86aa6', '#fffaf0', '#f2873a'];

const rueda = () => [
  aro(0, 0, 0, RADIO, 0.028, C.oro, {}, 32), cono(0, -0.04, 0, 0.04, 0.04, 0.08, C.oro, 10, { gx: Math.PI / 2 }),
  ...veces(8, (i) => { const a = (i * Math.PI) / 4; return [vara([0, 0, 0], [Math.cos(a) * RADIO, Math.sin(a) * RADIO, 0], 0.007, C.oro, 0.007, 4)]; }),
];
function cuadroDeBici() {
  const [eje, sillin, pipa, morro] = [[0, 0.3, 0], [-0.16, 0.84, 0], [0.38, 0.86, 0], [0.42, 0.7, 0]];
  const tubo = (a, b, grueso = 0.028) => vara(a, b, grueso, C.oro);
  return [
    tubo(eje, sillin), tubo(sillin, pipa), tubo(eje, morro, 0.036), tubo(pipa, morro, 0.034), ...deLado((k) => [tubo([ATRAS, RADIO, k * 0.05], [0, 0.3, k * 0.03], 0.016), tubo([ATRAS, RADIO, k * 0.05], [-0.15, 0.8, k * 0.02], 0.014), tubo([DELANTE, RADIO, k * 0.05], [0.42, 0.7, k * 0.04], 0.018)]),
    tubo(sillin, [-0.19, 0.97, 0], 0.018), huevo(-0.2, 0.99, 0, 0.15, 0.03, 0.065, C.oro, {}, 10),
    // El manillar, de carretera
    tubo(pipa, [0.45, 0.93, 0], 0.02), vara([0.45, 0.93, -0.2], [0.45, 0.93, 0.2], 0.016, C.oro), ...deLado((k) => [tubo([0.45, 0.93, k * 0.2], [0.56, 0.9, k * 0.2], 0.016), tubo([0.56, 0.9, k * 0.2], [0.55, 0.8, k * 0.2], 0.016), tubo([0.55, 0.8, k * 0.2], [0.45, 0.78, k * 0.2], 0.016)]),
    aro(0, 0.3, 0.05, 0.095, 0.012, C.oro, {}, 18), vara([0, 0.3, 0.07], [0.1, 0.17, 0.07], 0.012, C.oro), vara([0, 0.3, -0.07], [-0.1, 0.43, -0.07], 0.012, C.oro),
  ];
}

/** Un girasol o una margarita, de cara a donde se diga. */
const flor = (x, z, alto, petalos, giro, tam = 0.13) => [
  vara([x, -0.6, z], [x, alto, z], 0.016, C.verde), huevo(x + 0.06, alto * 0.45, z, 0.08, 0.02, 0.04, C.hoja, { gz: 0.5 }, 6),
  ...veces(8, (i) => { const a = (i * Math.PI) / 4; const [u, v] = [Math.cos(a) * tam, Math.sin(a) * tam]; return [huevo(x + u * Math.cos(giro), alto + v, z - u * Math.sin(giro), tam * 0.55, tam * 0.55, tam * 0.2, petalos, { gy: giro }, 6)]; }),
  huevo(x + 0.04 * Math.sin(giro), alto, z + 0.04 * Math.cos(giro), tam * 0.62, tam * 0.62, tam * 0.4, tono('#7a4320'), { gy: giro }, 8),
];

/** La señal de adelantar a un ciclista dejando metro y medio. Se lee por delante, girada «giro». */
function* senal(x, giro, barniz) {
  yield malla([vara([x, -1, 0.4], [x, 2.9, 0.4], 0.045, C.gris), bloque(x - 0.03 * Math.sin(giro), 1.75, 0.4 - 0.03 * Math.cos(giro), 1.3, 1.3, 0.04, C.gris, { gy: giro })], barniz);
  yield cuadro([x + 0.03 * Math.sin(giro), 2.4, 0.4 + 0.03 * Math.cos(giro)], 1.26, 1.26, 300, (l, w, h) => {
    l.fillStyle = '#1f5fae';
    l.fillRect(0, 0, w, h);
    Object.assign(l, { strokeStyle: '#fff', lineWidth: w * 0.03, lineCap: 'round', lineJoin: 'round' });
    l.strokeRect(w * 0.035, h * 0.035, w * 0.93, h * 0.93);
    // La bici con quien la lleva, la flecha y los metros
    l.lineWidth = w * 0.026;
    l.beginPath();
    for (const a of [0.55, 0.81]) { l.moveTo(w * (a + 0.085), h * 0.47); l.arc(w * a, h * 0.47, w * 0.085, 0, 7); }
    l.moveTo(w * 0.55, h * 0.47); l.lineTo(w * 0.62, h * 0.35); l.lineTo(w * 0.76, h * 0.35); l.lineTo(w * 0.81, h * 0.47);
    l.moveTo(w * 0.62, h * 0.33); l.lineTo(w * 0.7, h * 0.2); l.lineTo(w * 0.77, h * 0.3);
    l.stroke();
    l.fillStyle = '#fff';
    l.beginPath(); l.arc(w * 0.75, h * 0.14, w * 0.045, 0, 7); l.fill();
    // El coche, por su sitio
    l.beginPath(); l.roundRect(w * 0.09, h * 0.36, w * 0.28, h * 0.12, w * 0.03); l.roundRect(w * 0.14, h * 0.25, w * 0.18, h * 0.14, w * 0.04); l.fill();
    for (const a of [0.155, 0.305]) { l.beginPath(); l.arc(w * a, h * 0.49, w * 0.04, 0, 7); l.fill(); }
    l.beginPath(); l.moveTo(w * 0.12, h * 0.65); l.lineTo(w * 0.88, h * 0.65);
    for (const [a, k] of [[0.12, 1], [0.88, -1]]) { l.moveTo(w * (a + 0.06 * k), h * 0.61); l.lineTo(w * a, h * 0.65); l.lineTo(w * (a + 0.06 * k), h * 0.69); }
    l.stroke();
    renglon(l, '1,5 m', w / 2, h * 0.83, w * 0.8, w * 0.24, '#fff');
  }, giro);
}

export function* biciDorada(barniz) {
  const base = malla([
    bloque(0, -3, 0, 4.4, 3.12, 2.4, C.piedra), bloque(0, 0.12, 0, 3, 0.5, 1.7, C.blanco), bloque(0, 0.62, 0, 2.4, PODIO - 0.72, 1.25, C.rojo), bloque(0, PODIO - 0.1, 0, 2.6, 0.1, 1.4, C.oro),
    // La jardinera, todo alrededor
    ...veces(17, (i) => { const a = -0.35 + (i / 16) * (Math.PI + 0.7); return flor(Math.cos(a) * 2, Math.sin(a) * 1.05, (Math.sin(a) > 0.6 ? 0.36 : 0.5) + (Math.sin(a) > 0.6 ? 0.08 : 0.22) * ((i * 7) % 3), tono(ALEGRES[[1, 5, 4, 1, 6, 5][i % 6]]), Math.PI / 2 - a, 0.12 + 0.03 * (i % 2)); }),
    ...deLado((k) => [huevo(k * 1.95, 0.25, -0.5, 0.4, 0.38, 0.4, C.hoja, {}, 9)]),
  ], barniz);
  yield;
  const letrero = (z, giro) => cuadro([0, 0.96, z], 2.2, 0.56, 200, (l, w, h) => {
    l.fillStyle = '#d23a2f';
    l.fillRect(0, 0, w, h);
    renglon(l, '¡Y A SEGUIR!', w / 2, h * 0.54, w * 0.9, 78, '#ffd23f');
  }, giro);
  const oro = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.32, metalness: 0.15, emissive: '#6b4a00', emissiveIntensity: 0.55 });
  const bici = new T.Group();
  bici.position.y = PODIO;
  bici.scale.setScalar(TALLA);
  const ruedas = [ATRAS, DELANTE].map((x) => { const r = malla(rueda(), oro); r.position.set(x, RADIO + 0.03, 0); return r; });
  bici.add(malla(cuadroDeBici(), oro), ...ruedas);
  yield;
  // Dos racimos de globos, atados al podio
  const globos = [-1, 1].map((k) => {
    const g = new T.Group();
    g.position.set(k * 1.35, PODIO - 0.3, -0.45);
    g.add(malla(veces(5, (i) => {
      const [x, y, z] = [0.36 * Math.cos(i * 2.4) * (i ? 1 : 0), 2.35 + 0.28 * (i % 3), 0.36 * Math.sin(i * 2.4) * (i ? 1 : 0)];
      const color = tono(ALEGRES[(i * 2 + (k > 0 ? 1 : 0)) % ALEGRES.length]);
      return [huevo(x, y, z, 0.25, 0.31, 0.25, color, {}, 12), vara([0, 0, 0], [x, y - 0.3, z], 0.006, C.blanco, 0.006, 4)];
    }), barniz));
    return g;
  });
  yield;
  const senales = [...senal(-3.1, -0.95, barniz), ...senal(3.1, 0.95, barniz)];
  yield;
  const confeti = new T.InstancedMesh(new T.PlaneGeometry(0.13, 0.09), new T.MeshLambertMaterial({ side: T.DoubleSide }), PAPELES);
  confeti.frustumCulled = false;
  const papeles = Array.from({ length: PAPELES }, (_, i) => { confeti.setColorAt(i, tono(ALEGRES[i % ALEGRES.length])); return { p: new T.Vector3(0, -9, 0), v: new T.Vector3(), g: new T.Vector3() }; });
  const [matriz, vuelta, uno] = [new T.Matrix4(), new T.Quaternion(), new T.Vector3(1, 1, 1)];
  const colocar = () => { papeles.forEach(({ p, g }, i) => confeti.setMatrixAt(i, matriz.compose(p, vuelta.setFromEuler(new T.Euler(g.x, g.y, g.z)), uno))); confeti.instanceMatrix.needsUpdate = true; };
  colocar();
  let [reloj, ritmo, armado, vuela] = [0, 0, true, 0];
  const suelta = () => {
    vuela = 7;
    for (const { p, v, g } of papeles) {
      const a = Math.random() * Math.PI * 2;
      p.set((Math.random() - 0.5) * 2, PODIO + 0.4, 0);
      v.set(Math.cos(a) * (1 + Math.random() * 2.6), 5 + Math.random() * 4, 1 + Math.sin(a) * 2 + Math.random() * 1.5);
      g.set(a, a * 3, 0);
    }
  };
  return {
    cosas: [base, letrero(0.64, 0), letrero(-0.64, Math.PI), bici, ...globos, ...senales, confeti],
    mover(dt, { x, z }) {
      reloj += dt;
      const lejos = Math.hypot(x, z);
      if (armado && lejos < CERCA) { armado = false; suelta(); } else if (lejos > LEJOS) armado = true;
      // Las ruedas se animan contigo cerca
      ritmo += ((lejos < CERCA * 2 ? 9 : 1.2) - ritmo) * (1 - Math.exp(-dt * 2));
      for (const r of ruedas) r.rotation.z -= ritmo * dt;
      globos.forEach((g, i) => g.rotation.set(0.07 * Math.sin(reloj * 1.1 + i), 0, 0.09 * Math.sin(reloj * 0.8 + i * 2)));
      if (vuela <= 0) return;
      vuela -= dt;
      for (const { p, v, g } of papeles) {
        v.multiplyScalar(Math.exp(-dt * 0.9));
        v.y = Math.max(-1.3, v.y - 6 * dt);
        if (p.y > 0.1) { p.addScaledVector(v, dt); p.x += 0.6 * dt * Math.sin(reloj * 3 + g.y); g.x += 6 * dt; g.z += 4 * dt; }
        if (vuela <= 0) p.y = -9;
      }
      colocar();
    },
  };
}
