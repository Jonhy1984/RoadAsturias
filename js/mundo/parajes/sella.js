// La vida del Sella: las canoas que bajan al mar, los pescadores de la orilla y lo que hay debajo.
import * as T from '../../terceros/three.module.min.js';
import { bola, ensamblar, palo, pintura, tono, unaVez } from '../../dibujo/juguete.js';
import { en } from '../../dibujo/piezas.js';
import { esfera, mezclar, superficie } from '../../dibujo/torno.js';
import { COLOR as C, aro, bloque, vara } from '../lugar/formas.js';
import { gente } from '../adornos-piezas.js';

const BLANCO = tono('#ffffff');
/** El casco de una canoa de tres plazas, a lo largo de z. El color lo pone cada una. */
export const canoaVacia = unaVez(() => {
  const manga = (t) => 0.44 * (1 - Math.abs(t) ** 3) + 0.01;
  const casco = (mengua, giro) => superficie((u, v) => {
    const t = mezclar(-1, 1, v);
    const a = (giro ? u : 1 - u) * Math.PI;
    const borda = 0.12 + 0.24 * Math.abs(t) ** 3;
    return [Math.cos(a) * Math.max(0.005, manga(t) - mengua), borda - (borda + 0.3 - mengua) * Math.sin(a) ** 0.7, t * (2.3 - mengua)];
  }, 12, 18);
  return ensamblar([[casco(0, true), BLANCO], [casco(0.05, false), tono('#d9d2c4')], ...[-0.9, 0.05, 1].map((z) => bloque(0, 0, z, 0.7, 0.05, 0.25, tono('#8a7f70')))]);
});

/** Los de una canoa: medio cuerpo, con chaleco y pala. Se balancean todos a una. */
const remeros = unaVez(() => ensamblar([-0.75, 0.2, 1.15].flatMap((z, i) => [
  [esfera(0.21, 0.32, 0.17, 10, 8), [C.rojo, C.amarillo, C.azul][i], en(0, 0.36, z)], bola(0.14, C.piel, en(0, 0.82, z), 10), [esfera(0.15, 0.09, 0.15, 10, 6), [C.negro, C.madera, C.oro][i], en(0, 0.9, z - 0.02)],
  ...[-1, 1].map((k) => palo([k * 0.2, 0.52, z], [k * 0.3, 0.42, z + 0.34], 0.05, 0.04, C.piel)),
])));
const pala = unaVez(() => ensamblar([-0.75, 0.2, 1.15].flatMap((z) => [vara([-1.05, 0, z + 0.36], [1.05, 0, z + 0.36], 0.022, C.negro, 0.022, 6), ...[-1, 1].map((k) => [esfera(0.2, 0.09, 0.02, 8, 5), C.amarillo, en(k * 1.12, 0, z + 0.36)])])));

/** Una trucha de las que cuentan en el bar. A lo largo de z, con la cabeza en +z. */
const trucha = unaVez(() => {
  const cuerpo = superficie((u, v) => {
    const a = u * Math.PI * 2;
    const r = Math.sin(Math.PI * Math.min(1, v * 0.94 + 0.05)) ** 0.75 * mezclar(0.5, 1, v);
    return [Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.85, mezclar(-3, 3, v)];
  }, 18, 22);
  const lomo = tono('#5d7a3a');
  const tripa = tono('#f1dfae');
  return ensamblar([
    [cuerpo, (p) => (p.y < -0.15 ? tripa : Math.sin(p.z * 5.1) * Math.sin(p.y * 9 + p.z) > 0.62 ? C.rojo : lomo)],
    ...[-1, 1].flatMap((k) => [bola(0.17, C.blanco, en(k * 0.36, 0.22, 2.2), 10), bola(0.09, C.negro, en(k * 0.48, 0.24, 2.26), 8), [esfera(0.05, 0.5, 0.3, 8, 6), C.madera, en(k * 0.55, -0.35, 1, { gz: k * 0.9 })]]),
    [esfera(0.06, 0.95, 0.4, 8, 8), C.madera, en(0, 0.45, -3.25, { gx: -0.7 })], [esfera(0.06, 0.95, 0.4, 8, 8), C.madera, en(0, -0.45, -3.25, { gx: 0.7 })], [esfera(0.05, 0.5, 0.6, 8, 6), C.madera, en(0, 0.95, -0.2, { gx: -0.5 })],
    aro(0, -0.12, 2.82, 0.2, 0.06, C.piel, { gy: 0 }, 12),
  ]);
});

const cana = unaVez(() => ensamblar([vara([0.3, 0.9, 0.3], [0.3, 3.4, 4.6], 0.03, C.negro, 0.01, 5), vara([0.3, 3.4, 4.6], [0.3, -1.4, 7.4], 0.008, C.blanco, 0.008, 3), bloque(-0.7, 0, 0.1, 0.5, 0.35, 0.35, C.verde), bola(0.12, C.rojo, en(0.3, -1.4, 7.4), 8)]));

const [CADA, VEN] = [260, 420]; // metros entre canoa y canoa, y hasta dónde se dibujan
const VA = 1.5; // lo que corren las canoas, m/s

/** Un río con su gente. Devuelve [{ grupo, mover, centro, lejos }], o nada si no hay río. */
export function* crearSella(via) {
  const lista = [];
  const barniz = pintura(0.4);
  for (const rio of via.rios) {
    const metros = [0];
    for (let i = 1; i < rio.p.length; i += 1) metros.push(metros[i - 1] + Math.hypot(rio.p[i][0] - rio.p[i - 1][0], rio.p[i][1] - rio.p[i - 1][1]));
    const total = metros.at(-1);
    /** Un punto del río: metros desde arriba y cuánto se aparta del medio, de -1 a 1. */
    const sitio = (m, aparte) => {
      let [a, b] = [0, metros.length - 1];
      while (b - a > 1) { const c = (a + b) >> 1; if (metros[c] <= m) a = c; else b = c; }
      const t = (m - metros[a]) / (metros[b] - metros[a] || 1);
      const [p, q] = [rio.junto(a, aparte * rio.p[a][2] / 2), rio.junto(b, aparte * rio.p[b][2] / 2)];
      return [mezclar(p[0], q[0], t), mezclar(p[1], q[1], t), mezclar(p[2], q[2], t), Math.atan2(q[0] - p[0], q[2] - p[2])];
    };
    const cuantas = Math.floor(total / CADA);
    const [cascos, cuerpos, palas] = [canoaVacia(), remeros(), pala()].map((forma) => {
      const m = new T.InstancedMesh(forma, barniz, cuantas);
      m.frustumCulled = false;
      return m;
    });
    for (let i = 0; i < cuantas; i += 1) cascos.setColorAt(i, [C.rojo, C.amarillo, C.azul, C.verde][i % 4]);
    const grupo = new T.Group();
    grupo.add(cascos, cuerpos, palas);
    yield;
    // Los pescadores, solo donde se ven desde la carretera
    const pescan = [];
    for (let m = 700; m < total - 300; m += 640) {
      for (const lado of [1, -1]) {
        const [x, y, z, rumbo] = sitio(m, lado);
        const fuera = (k) => [x + Math.cos(rumbo) * lado * k, z - Math.sin(rumbo) * lado * k];
        const [px, pz] = fuera(4);
        const d = via.distancia(px, pz, 140);
        if (d < 14 || d > 130) continue;
        const suelo = via.suelo(px, pz);
        if (suelo < y || suelo > y + 5) continue;
        pescan.push([px, suelo, pz, rumbo - (lado * Math.PI) / 2]);
        break;
      }
    }
    if (pescan.length) {
      const canas = new T.InstancedMesh(cana(), barniz, pescan.length);
      pescan.forEach(([x, y, z, g], i) => canas.setMatrixAt(i, en(x, y, z, { gy: g })));
      canas.frustumCulled = false;
      grupo.add(...gente(pescan, barniz).mallas, canas);
    }
    yield;
    const pez = new T.Mesh(trucha(), barniz);
    pez.castShadow = true;
    const gotas = new T.Mesh(new T.ConeGeometry(2.6, 3.4, 14, 1, true).translate(0, 1.2, 0), new T.MeshLambertMaterial({ color: '#f4fbff', transparent: true, opacity: 0.75, side: T.DoubleSide }));
    grupo.add(pez, gotas);
    let [reloj, falta, salto] = [0, 6, null];
    const mover = (dt, ciclista) => {
      reloj += dt;
      let n = 0;
      let cerca = null;
      for (let i = 0; i < cuantas; i += 1) {
        const m = (i * CADA + reloj * VA + ((i * 97) % 90)) % total;
        const [x, y, z, rumbo] = sitio(m, 0.5 * Math.sin(i * 2.7 + m * 0.012));
        const d = Math.hypot(x - ciclista.x, z - ciclista.z);
        if (d > VEN) continue;
        const casco = en(x, y + 0.1 + 0.04 * Math.sin(reloj * 1.7 + i), z, { gy: rumbo + 0.15 * Math.sin(reloj * 0.3 + i) });
        cascos.setMatrixAt(n, casco);
        cuerpos.setMatrixAt(n, casco.clone().multiply(en(0, 0, 0, { gz: 0.08 * Math.sin(reloj * 3 + i) })));
        palas.setMatrixAt(n, casco.clone().multiply(en(0, 0.48, 0, { gz: 0.55 * Math.sin(reloj * 3 + i) })));
        n += 1;
        if (!cerca || d < cerca.d) cerca = { d, m };
      }
      for (const malla of [cascos, cuerpos, palas]) { malla.count = n; malla.instanceMatrix.needsUpdate = true; }
      // De cuando en cuando, una trucha de seis metros da un salto por delante de una canoa
      falta -= dt;
      if (!salto && falta < 0 && cerca && cerca.d < 220) {
        const [x, y, z, rumbo] = sitio(Math.min(total - 1, cerca.m + 16), 0);
        salto = { t: 0, x, y, z, rumbo: rumbo + Math.PI / 2 };
        falta = 14 + Math.random() * 22;
      }
      if (salto) salto.t += dt / 2.3;
      if (salto?.t > 1.35) salto = null;
      pez.visible = Boolean(salto) && salto.t < 1;
      gotas.visible = Boolean(salto) && (salto.t < 0.3 || salto.t > 0.85);
      if (!salto) return;
      const { t, x, y, z, rumbo } = salto;
      const a = (t - 0.5) * 11;
      pez.position.set(x + Math.sin(rumbo) * a, y - 2 + 26 * t * (1 - t), z + Math.cos(rumbo) * a);
      pez.rotation.set((t - 0.5) * 2.5, rumbo, 0.25 * Math.sin(t * 20), 'YXZ');
      const s = t < 0.5 ? t / 0.3 : (t - 0.85) / 0.5;
      const k = t < 0.5 ? -4.6 : 4.6;
      gotas.position.set(x + Math.sin(rumbo) * k, y, z + Math.cos(rumbo) * k);
      gotas.scale.set(0.5 + s * 0.7, Math.max(0.01, Math.sin(Math.min(1, s) * Math.PI)), 0.5 + s * 0.7);
    };
    lista.push({ grupo, mover, centro: new T.Vector3(), lejos: Infinity });
  }
  return lista;
}
