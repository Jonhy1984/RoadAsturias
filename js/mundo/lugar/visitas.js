// Los que están de paso: cada día salen unos distintos, en praos distintos, y muchos días no sale ninguno.
// Como los monumentos: función con descansos que da { cosas, mover(dt, ciclista) }, con el ciclista en las medidas de la escena.
import * as T from '../../terceros/three.module.min.js';
import { ensamblar, tono, unaVez } from '../../dibujo/juguete.js';
import { en, lamina, LETRA } from '../../dibujo/piezas.js';
import { mezclar, torneado } from '../../dibujo/torno.js';
import { gente } from '../adornos-piezas.js';
import { COLOR as C, aro, bloque, cono, deLado, huevo, malla, mover as llevar, silueta, vara, veces, ventana } from './formas.js';

const montar = (forma, barniz) => { const m = new T.Mesh(forma, barniz); m.castShadow = true; m.receiveShadow = true; return m; };
const [CHAPA, OSCURA, MARCIANO, BARRIGA] = ['#b9c3cf', '#7d8896', '#6cc45a', '#a4e08c'].map(tono);

// ---------- Piezas de otro planeta ----------

/** El platillo, de 4,5 metros de radio, con el suelo de la panza en y = 0. */
export const platillo = unaVez(() => ensamblar([
  [torneado(0, 2.2, (v) => 4.5 * Math.sin(Math.PI * mezclar(0.12, 0.93, v ** 0.9)) ** 0.8, { vueltas: 36, anillos: 14 }), (p) => (p.y < 0.55 ? OSCURA : CHAPA)], aro(0, 1.05, 0, 4.42, 0.16, C.rojo, { gx: Math.PI / 2 }, 36), cono(0, 1.95, 0, 2.3, 2.1, 0.35, OSCURA, 24),
  ...veces(12, (i) => [huevo(Math.sin(i * 0.5236) * 3.75, 1.62, Math.cos(i * 0.5236) * 3.75, 0.24, 0.2, 0.24, [C.amarillo, C.rojo, C.azul][i % 3], {}, 8)]), vara([1.6, 2.1, -0.9], [2.1, 3.9, -1.2], 0.06, OSCURA), huevo(2.1, 4, -1.2, 0.18, 0.18, 0.18, C.rojo, {}, 8),
]));
const cristal = () => new T.MeshStandardMaterial({ color: '#a8ecd2', transparent: true, opacity: 0.42, roughness: 0.12, depthWrite: false });
const cupula = unaVez(() => new T.SphereGeometry(2, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2));

function nave(barniz) {
  const g = new T.Group();
  const techo = new T.Mesh(cupula(), cristal());
  techo.position.y = 2.25;
  g.add(montar(platillo(), barniz), techo);
  return g;
}
/** Un marciano que mira a +z. El brazo derecho va aparte, para que salude. */
const marciano = unaVez(() => ensamblar([
  [torneado(0.35, 1, (v) => 0.25 * Math.sin(Math.PI * mezclar(0.2, 0.88, v)) ** 0.7, { vueltas: 14, anillos: 8 }), (p) => (p.z > 0.12 ? BARRIGA : MARCIANO)], huevo(0, 1.25, 0, 0.34, 0.3, 0.29, MARCIANO, {}, 18), ...deLado((k) => [
    vara([k * 0.1, 0.45, 0], [k * 0.12, 0.05, 0.02], 0.07, MARCIANO, 0.05), huevo(k * 0.13, 0.05, 0.07, 0.09, 0.05, 0.14, MARCIANO, {}, 8), huevo(k * 0.13, 1.3, 0.23, 0.1, 0.13, 0.07, C.negro, { gz: k * -0.35 }, 12), huevo(k * 0.15, 1.35, 0.29, 0.025, 0.03, 0.02, C.blanco, {}, 6), vara([k * 0.1, 1.5, 0], [k * 0.2, 1.82, 0.04], 0.018, MARCIANO), huevo(k * 0.2, 1.85, 0.04, 0.055, 0.055, 0.055, C.rojo, {}, 8),
  ]), vara([-0.07, 1.1, 0.27], [0.07, 1.1, 0.27], 0.014, C.negro), vara([0.2, 0.88, 0], [0.4, 0.62, 0.12], 0.05, MARCIANO, 0.04), huevo(0.42, 0.6, 0.14, 0.06, 0.06, 0.06, MARCIANO, {}, 8),
]));
const brazo = unaVez(() => ensamblar([vara([0, 0, 0], [0, 0.4, 0], 0.05, MARCIANO, 0.04), huevo(0, 0.43, 0, 0.07, 0.07, 0.05, MARCIANO, {}, 8)]));
/** Cartel escrito a mano, clavado en un palo. */
function cartel(renglones, barniz) {
  const g = malla([bloque(0, -0.6, 0, 0.09, 1.7, 0.09, C.madera), bloque(0, 0.95, 0, 2.3, 1.15, 0.06, C.madera)], barniz);
  const papel = new T.Mesh(new T.PlaneGeometry(2.18, 1.03), new T.MeshLambertMaterial({ map: lamina(436, 206, (l, w, h) => {
    l.fillStyle = '#e2c18d'; l.fillRect(0, 0, w, h);
    Object.assign(l, { fillStyle: '#24232a', textAlign: 'center', textBaseline: 'middle' });
    renglones.forEach((r, i) => { let t = 74; do { t -= 2; l.font = `900 ${t}px ${LETRA}`; } while (l.measureText(r).width > w - 36); l.fillText(r, w / 2, (h / renglones.length) * (i + 0.5) + 3); });
  }) }));
  papel.position.set(0, 1.525, 0.04);
  g.add(papel);
  return g;
}
/** Un grupo de marcianos: [x, z, si saluda]. Miran a quien pasa. */
function marcianos(sitios, barniz) {
  const cosas = sitios.map(([x, z, saluda, giro = 0]) => {
    const m = montar(marciano(), barniz);
    m.position.set(x, 0, z);
    m.scale.setScalar(1.35);
    m.rotation.y = giro;
    const b = montar(brazo(), barniz);
    b.position.set(-0.2, 0.88, 0);
    b.rotation.z = saluda ? 0.6 : 2.4;
    m.add(b);
    return m;
  });
  let reloj = 0;
  const mover = (dt, ciclista) => {
    reloj += dt;
    const cerca = Math.hypot(ciclista.x, ciclista.z) < 70;
    cosas.forEach((m, i) => {
      const saluda = sitios[i][2];
      if (cerca && saluda) {
        const meta = Math.atan2(ciclista.x - m.position.x, ciclista.z - m.position.z);
        m.rotation.y += Math.atan2(Math.sin(meta - m.rotation.y), Math.cos(meta - m.rotation.y)) * Math.min(1, dt * 3);
        m.children[0].rotation.z = 0.35 + 0.45 * Math.sin(reloj * 7 + i);
      }
      m.position.y = Math.abs(Math.sin(reloj * (saluda && cerca ? 4 : 1.3) + i * 2)) * (saluda && cerca ? 0.16 : 0.03);
    });
  };
  return { cosas, mover };
}

// ---------- Se llevan una vaca ----------

const vacaDeViaje = unaVez(() => {
  const [P, O, M] = [tono('#a9592a'), tono('#6f3518'), tono('#f3dcc0')];
  return ensamblar([
    huevo(0, 0, 0, 0.42, 0.42, 0.95, P, {}, 18), huevo(0, 0.35, 0.95, 0.2, 0.24, 0.32, O), huevo(0, 0.45, 1.3, 0.19, 0.2, 0.3, P), huevo(0, 0.38, 1.53, 0.14, 0.12, 0.13, M), huevo(0, -0.33, -0.5, 0.2, 0.15, 0.2, tono('#eba79b')), vara([0, 0.2, -0.93], [0.15, -0.35, -1.25], 0.035, O), huevo(0.16, -0.42, -1.28, 0.07, 0.13, 0.07, O, {}, 8),
    // Con las patas tiesas y los ojos como platos
    ...deLado((k) => [vara([k * 0.24, -0.2, 0.6], [k * 0.5, -0.85, 0.85], 0.1, P, 0.06), vara([k * 0.24, -0.2, -0.6], [k * 0.5, -0.85, -0.85], 0.1, P, 0.06), huevo(k * 0.12, 0.58, 1.45, 0.075, 0.085, 0.06, C.blanco, {}, 10), huevo(k * 0.12, 0.58, 1.505, 0.03, 0.03, 0.02, C.negro, {}, 7), vara([k * 0.1, 0.6, 1.22], [k * 0.25, 0.82, 1.27], 0.04, C.crema, 0.012), huevo(k * 0.28, 0.5, 1.15, 0.13, 0.06, 0.04, O, {}, 8)]),
  ]);
});
function* secuestro(barniz) {
  const ALTO = 12;
  const n = nave(barniz);
  yield;
  const luz = new T.Mesh(new T.CylinderGeometry(1.7, 3.6, ALTO + 0.6, 28, 1, true).translate(0, (ALTO + 0.6) / 2, 0), new T.MeshBasicMaterial({ color: '#fff3a0', transparent: true, opacity: 0.3, side: T.DoubleSide, depthWrite: false, fog: false }));
  const charco = new T.Mesh(new T.CircleGeometry(3.6, 28).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#fff3a0', transparent: true, opacity: 0.35, depthWrite: false }));
  charco.position.y = 0.3;
  const vaca = montar(vacaDeViaje(), barniz);
  vaca.scale.setScalar(1.7);
  // Otra se queda abajo, mirando hacia arriba
  const amiga = montar(vacaDeViaje(), barniz);
  amiga.scale.setScalar(1.5);
  amiga.position.set(-6.5, 1.2, 1.5);
  amiga.rotation.set(-0.35, 1.5, 0, 'YXZ');
  let reloj = 0;
  const mover = (dt) => {
    reloj += dt;
    n.position.set(Math.sin(reloj * 0.7) * 0.5, ALTO + 0.4 * Math.sin(reloj * 1.1), 0);
    n.rotation.set(0.05 * Math.sin(reloj * 0.9), reloj * 0.5, 0.05 * Math.cos(reloj * 0.8));
    // Sube, casi llega, y se les escurre: pesa lo suyo
    const t = (reloj / 14) % 1;
    const sube = t < 0.82 ? T.MathUtils.smoothstep(t, 0, 0.82) : 1 - ((t - 0.82) / 0.18) ** 2;
    vaca.position.set(0, 1.6 + sube * 7.6, 0);
    vaca.rotation.set(0.35 * Math.sin(reloj * 1.7), reloj * 0.9, 0.4 * Math.sin(reloj * 1.2));
    luz.material.opacity = 0.26 + 0.06 * Math.sin(reloj * 9);
  };
  mover(0);
  return { cosas: [n, charco, luz, vaca, amiga], mover };
}

// ---------- De merienda ----------

const merienda = unaVez(() => ensamblar([
  // Patas y rampa de la nave, que va a 2 metros del suelo
  ...veces(3, (i) => { const a = i * 2.094 + 0.5; return [vara([Math.sin(a) * 2.3, 2.3, Math.cos(a) * 2.3], [Math.sin(a) * 3.5, 0.1, Math.cos(a) * 3.5], 0.13, OSCURA), cono(Math.sin(a) * 3.5, -1, Math.cos(a) * 3.5, 0.5, 0.42, 1.2, OSCURA, 12)]; }).map(([f, c, m]) => [f, c, en(-3, 0, -3).multiply(m)]),
  bloque(-1.55, 0.98, 0.55, 1.5, 0.1, 3.9, CHAPA, { gy: 0.35, gx: 0.6 }),
  // El mantel, la empanada, la sidra
  bloque(4.2, 0.02, 1.2, 3.6, 0.09, 3, C.blanco), ...veces(8, (i) => [bloque(4.2 - 1.55 + (i % 4) * 1.03, 0.03, 1.2 - 0.75 + Math.floor(i / 4) * 1.5, 0.5, 0.1, 0.75, C.rojo)]), cono(4.2, 0.12, 1.2, 0.55, 0.5, 0.17, tono('#d99a3e'), 20), ...[[3.3, 0.6], [5, 0.5], [5.2, 1.9]].flatMap(([x, z]) => [cono(x, 0.1, z, 0.1, 0.1, 0.4, tono('#2f6b3a'), 10), cono(x, 0.5, z, 0.1, 0.035, 0.24, tono('#2f6b3a'), 10)]), ...[[3.4, 1.9], [4.6, 0.3]].map(([x, z]) => cono(x, 0.1, z, 0.09, 0.12, 0.2, tono('#bfe0dc'), 10)),
]));
function* picnic(barniz) {
  const n = nave(barniz);
  n.position.set(-3, 2, -3);
  yield;
  const mesa = montar(merienda(), barniz);
  const letrero = cartel(['¿FALTA MUNCHO', 'PA MARTE?'], barniz);
  letrero.position.set(0.9, 0, 4.2);
  yield;
  const m = marcianos([[1.9, 3.6, true], [2.2, 0.4, false, 1.4], [6.3, 1.6, true], [4.4, -0.9, false, 0.1], [-0.6, 1.9, false, 0.6]], barniz);
  return { cosas: [n, mesa, letrero, ...m.cosas], mover: (dt, c) => { n.children[1].rotation.y += dt; m.mover(dt, c); } };
}

// ---------- Averiados ----------

const taller = unaVez(() => ensamblar([
  // El surco que dejaron, la llave, el gato y el triángulo
  huevo(-3.4, -0.1, -0.4, 5.5, 0.35, 1.9, tono('#8a6238'), {}, 14), huevo(3, 0, -0.6, 2.4, 1, 3, tono('#8a6238'), {}, 12), ...[[4.8, 0.4, 0.5], [4.2, 0.2, 2.2], [5.2, 0.2, -1.5]].map(([x, y, z]) => huevo(x, y, z, 0.6, 0.45, 0.55, tono('#7a5530'), {}, 8)),
  ...[0, 1, 2].map((i) => { const [a, b] = [i, i + 1].map((k) => [Math.sin(k * 2.094) * 0.75 - 6.6, 0.75 + Math.cos(k * 2.094) * 0.75, 3.6]); return vara(a, b, 0.1, C.rojo); }), bloque(-6.6, -0.5, 3.6, 0.9, 0.9, 0.1, C.gris), bloque(1.6, 0, 4.4, 1, 0.55, 0.5, C.rojo), aro(1.6, 0.62, 4.4, 0.2, 0.04, C.negro), vara([0.3, 0.1, 4.4], [0.9, 0.12, 4.8], 0.05, C.gris),
]));
function* averia(barniz) {
  const n = nave(barniz);
  n.position.set(1, 0.4, -0.6);
  n.rotation.set(0.1, 0.4, -0.42);
  yield;
  const humos = Array.from({ length: 6 }, (_, i) => {
    const h = new T.Mesh(cupulaDeHumo(), new T.MeshLambertMaterial({ color: '#5c5f66', transparent: true, opacity: 0.6, depthWrite: false }));
    h.userData.fase = i / 6;
    return h;
  });
  const m = marcianos([[-1.6, 3.7, false, 2.6], [-4.6, 3.9, true], [2.6, 4.8, false, -2.4]], barniz);
  const paisano = gente([[0.2, 0, 5.8, Math.PI + 0.2]], barniz);
  let reloj = 0;
  const mover = (dt, c) => {
    reloj += dt;
    for (const h of humos) {
      const t = (reloj * 0.16 + h.userData.fase) % 1;
      h.position.set(1.8 + t * 2.4 + 0.4 * Math.sin(t * 9 + h.userData.fase * 6), 3 + t * 8.5, -1.2);
      h.scale.setScalar(0.45 + t * 1.7);
      h.material.opacity = 0.62 * (1 - t) * Math.min(1, t * 8);
    }
    m.mover(dt, c);
  };
  mover(0, new T.Vector3(1e6, 0, 0));
  return { cosas: [montar(taller(), barniz), n, ...m.cosas, ...paisano.mallas, ...humos], mover };
}
const cupulaDeHumo = unaVez(() => new T.IcosahedronGeometry(0.8, 1));

// ---------- Una góndola en un prau ----------

const gondola = unaVez(() => {
  const casco = torneado(-4.6, 4.6, (v) => 0.78 * Math.sin(Math.PI * mezclar(0.02, 0.98, v)) ** 0.8, { vueltas: 14, anillos: 22 }).rotateX(Math.PI / 2);
  const { position } = casco.attributes;
  // La cubierta, plana, y las dos puntas hacia arriba
  for (let i = 0; i < position.count; i += 1) { const z = position.getZ(i); position.setY(i, Math.min(position.getY(i), 0.12) + 0.62 + 1.1 * (Math.abs(z) / 4.6) ** 3.5); }
  casco.computeVertexNormals();
  return ensamblar([
    [casco, C.negro], silueta([[0, 0], [0.5, 0.1], [0.42, 1.2], [0.75, 1.35], [0.7, 1.75], [0.1, 1.7]], 0.1, CHAPA, en(0, 1.6, 4.45, { gy: -Math.PI / 2 })), bloque(0, 0.72, 0.2, 0.9, 0.16, 1.4, C.rojo), bloque(0, 0.75, -0.55, 0.95, 0.85, 0.16, C.rojo), ...deLado((k) => [huevo(k * 0.5, 1.6, -0.55, 0.09, 0.09, 0.09, C.oro, {}, 8)]), bloque(0, 0.72, -2.9, 0.7, 0.12, 1, C.madera),
    // El gondolero
    ...deLado((k) => [vara([k * 0.12, 0.84, -2.9], [k * 0.1, 1.6, -2.9], 0.1, C.negro, 0.1)]), [torneado(1.55, 2.25, (v) => 0.23 * Math.sin(Math.PI * mezclar(0.24, 0.86, v)) ** 0.6, { vueltas: 14, anillos: 14 }), (p) => (Math.floor(p.y / 0.1) % 2 ? C.azul : C.blanco), en(0, 0, -2.9)], huevo(0, 2.42, -2.9, 0.16, 0.18, 0.16, C.piel), cono(0, 2.55, -2.9, 0.32, 0.32, 0.04, C.crema, 16), cono(0, 2.58, -2.9, 0.18, 0.17, 0.13, C.crema, 14), aro(0, 2.61, -2.9, 0.18, 0.025, C.rojo, { gx: Math.PI / 2 }, 14), vara([0.2, 2.1, -2.9], [0.55, 1.75, -2.6], 0.06, C.blanco), vara([-0.2, 2.1, -2.9], [0.3, 1.95, -2.55], 0.06, C.blanco), vara([-0.06, 2.35, -2.74], [0.06, 2.35, -2.74], 0.012, C.rojo),
  ]);
});
const remo = unaVez(() => ensamblar([vara([0, 1.6, 0], [0, -2.4, 0], 0.04, C.madera), huevo(0, -2.5, 0, 0.13, 0.5, 0.04, C.madera, {}, 8)]));
function* veneciano(barniz) {
  yield;
  const barca = montar(gondola(), barniz);
  const r = montar(remo(), barniz);
  r.position.set(0.55, 1.85, -2.6);
  barca.add(r);
  barca.rotation.y = 1.25;
  // Un charquín, que tampoco llovió tanto
  const agua = malla([cono(0, -2, 0, 1, 1, 2.1, tono('#3b8fc4'), 36).map((q, i) => (i === 2 ? en(0, -0.95, 0, { gy: 0.2, sx: 7, sz: 3.6 }) : q)), ...veces(3, (i) => [vara([-5.6 + i * 1.3, -1, -2.6 + i * 0.2], [-5.6 + i * 1.3, 2.9 - i * 0.3, -2.6 + i * 0.2], 0.11, (p) => (Math.floor(p.y / 0.35) % 2 ? C.azul : C.blanco), 0.11, 8)])], barniz);
  let reloj = 0;
  return { cosas: [agua, barca], mover: (dt) => { reloj += dt; barca.position.y = -0.1 + 0.05 * Math.sin(reloj * 1.2); barca.rotation.z = 0.04 * Math.sin(reloj); r.rotation.set(0.5 * Math.sin(reloj * 1.6), 0, 0.3 + 0.12 * Math.cos(reloj * 1.6)); } };
}

// ---------- El iglú ----------

const iglu = unaVez(() => {
  const [N, S] = [tono('#f4fbff'), tono('#cfe4ef')];
  const bloques = (p) => (Math.abs((p.y * 1.7) % 1) < 0.14 ? S : N);
  return ensamblar([
    huevo(0, 0, 0, 7.4, 0.22, 5.4, N, {}, 24), [torneado(-0.5, 2.7, (v) => 2.9 * Math.sqrt(Math.max(0, 1 - v ** 2.4)), { vueltas: 26, anillos: 26 }), bloques, en(-1.6, 0, -1.2)], cono(-1.6, 0, 1.7, 1.15, 1.15, 1.9, bloques, 18).map((q, i) => (i === 2 ? en(-1.6, 0.35, 1.7, { gx: Math.PI / 2 }) : q)), ventana(-1.6, 0.05, 2.68, 1.5, 1.35, C.noche),
    // Muñeco de nieve con montera, y el tendal
    huevo(3.6, 0.7, 0.6, 0.85, 0.75, 0.85, N), huevo(3.6, 1.75, 0.6, 0.58, 0.52, 0.58, N), huevo(3.6, 2.5, 0.6, 0.4, 0.38, 0.4, N), cono(3.6, 2.5, 1.12, 0.07, 0.01, 0.4, tono('#f28c1e'), 8, { gx: Math.PI / 2 }), ...deLado((k) => [huevo(3.6 + k * 0.14, 2.6, 0.95, 0.045, 0.05, 0.03, C.negro, {}, 7), vara([3.6 + k * 0.5, 1.85, 0.6], [3.6 + k * 1.2, 2.3, 0.7], 0.035, C.roble)]), cono(3.6, 2.78, 0.6, 0.4, 0.36, 0.2, C.negro, 14), silueta([[-0.36, 0], [0.36, 0], [0.08, 0.7], [-0.12, 0.45]], 0.34, C.negro, en(3.6, 2.96, 0.6)),
  ]);
});
const pinguino = unaVez(() => ensamblar([
  [torneado(0.05, 1.12, (v) => 0.3 * Math.sin(Math.PI * mezclar(0.16, 0.99, v)) ** 0.65, { vueltas: 16, anillos: 12 }), (p) => (p.z > 0.12 && p.y < 0.82 ? C.blanco : C.negro)], cono(0, 0.93, 0.27, 0.06, 0.01, 0.2, tono('#f28c1e'), 8, { gx: Math.PI / 2 }), ...deLado((k) => [huevo(k * 0.12, 0.98, 0.17, 0.055, 0.06, 0.04, C.blanco, {}, 8), huevo(k * 0.12, 0.98, 0.205, 0.022, 0.025, 0.015, C.negro, {}, 6), huevo(k * 0.12, 0.05, 0.1, 0.11, 0.04, 0.16, tono('#f28c1e'), {}, 8), huevo(k * 0.31, 0.58, 0, 0.05, 0.27, 0.12, C.negro, { gz: k * 0.35 }, 8)]),
  aro(0, 0.8, 0, 0.23, 0.05, C.rojo, { gx: Math.PI / 2 }, 14), vara([0.1, 0.78, 0.22], [0.15, 0.45, 0.31], 0.05, C.rojo, 0.05, 6),
]));
function* polo(barniz) {
  yield;
  const casa = montar(iglu(), barniz);
  const ellos = [[0.6, 2.8, 0.1], [1.5, 3.3, -0.2], [2.4, 2.7, 0.2], [-4, 2.6, 0.7], [5.6, 1.6, -0.5]].map(([x, z, g]) => { const p = montar(pinguino(), barniz); p.position.set(x, 0.12, z); p.rotation.y = g; return p; });
  let reloj = 0;
  return { cosas: [casa, ...ellos], mover: (dt, c) => {
    reloj += dt;
    ellos.forEach((p, i) => { const meta = Math.atan2(c.x - p.position.x, c.z - p.position.z); p.rotation.y += Math.atan2(Math.sin(meta - p.rotation.y), Math.cos(meta - p.rotation.y)) * Math.min(1, dt * 2); p.rotation.z = 0.13 * Math.sin(reloj * 4 + i * 1.3); });
  } };
}

// ---------- Un submarino, en tierra firme ----------

const submarino = unaVez(() => ensamblar([
  huevo(0, 0.5, 0, 7.5, 1.9, 1.7, (p) => (p.y < 0.55 ? C.rojo : tono('#4d6b7d')), {}, 30), [torneado(1.6, 4.1, (v) => [1.7 - v * 0.25, 0.75], { vueltas: 18, anillos: 4 }), tono('#4d6b7d')], bloque(0, 4.05, 0, 3.1, 0.14, 1.4, C.gris), ...veces(5, (i) => [aro(-3.6 + i * 1.8, 1.2, 1.58 - Math.abs(i - 2) * 0.12, 0.34, 0.09, C.oro, {}, 16), huevo(-3.6 + i * 1.8, 1.2, 1.55 - Math.abs(i - 2) * 0.12, 0.3, 0.3, 0.08, C.cristal, {}, 10)]),
  bloque(-6.6, 1.2, 0, 1.4, 2, 0.16, C.rojo), ...veces(4, (i) => [huevo(-7.7, 0.6 + Math.sin(i * 1.571 + 0.5) * 0.6, Math.cos(i * 1.571 + 0.5) * 0.6, 0.08, 0.42, 0.24, C.oro, { gx: -i * 1.571 - 0.5 + Math.PI / 2 }, 8)]),
  // La tierra que levantó al salir
  ...veces(16, (i) => { const a = i * 0.3927; return [huevo(Math.sin(a) * 7.1, 0, Math.cos(a) * 2, 1 + (i % 3) * 0.25, 0.5 + (i % 2) * 0.25, 0.7, i % 3 ? tono('#8a6238') : C.verde, {}, 8)]; }),
]));
const periscopio = unaVez(() => ensamblar([vara([0, 0, 0], [0, 1.9, 0], 0.13, C.gris), bloque(0, 1.75, 0.18, 0.36, 0.36, 0.7, C.gris), huevo(0, 1.93, 0.54, 0.15, 0.15, 0.05, C.cristal, {}, 10)]));
function* sumergible(barniz) {
  yield;
  const nave = montar(submarino(), barniz);
  nave.rotation.set(0, 0.25, 0.07);
  const ojo = montar(periscopio(), barniz);
  ojo.position.set(0.5, 4.2, 0);
  let reloj = 0;
  return { cosas: [nave, ojo], mover: (dt, c) => {
    reloj += dt;
    // No quita ojo a quien pasa; si no hay nadie, otea
    const cerca = Math.hypot(c.x, c.z) < 90;
    const meta = cerca ? Math.atan2(c.x - 0.5, c.z) : reloj * 0.5;
    ojo.rotation.y += Math.atan2(Math.sin(meta - ojo.rotation.y), Math.cos(meta - ojo.rotation.y)) * Math.min(1, dt * 2.5);
  } };
}

export const VISITAS = { secuestro, picnic, averia, veneciano, polo, sumergible };
