// Lo que marca el pie de un puerto: el cartel con su altimetría y quien da la salida, bandera en una mano y cronómetro en la otra.
import * as T from '../terceros/three.module.min.js';
import { Persona } from '../dibujo/bromas/gente.js';
import { ensamblar, tono } from '../dibujo/juguete.js';
import { en, lamina } from '../dibujo/piezas.js';
import { rampas } from '../ruta/altimetria.js';
import { gorra, nuca } from './aficionados-cuerpo.js';
import { COLOR as C, aro, bloque, cono, deLado, vara } from './lugar/formas.js';
import { renglon } from './parajes/piezas.js';

const [ANCHO, ALTO, BAJO] = [3.5, 2.5, 0.95]; // metros; el último, del suelo a la chapa
const PUNTOS = 200; // por metro
const TINTA = '#17324d';
const conComa = (n, d = 1) => n.toLocaleString('es-ES', { minimumFractionDigits: d, maximumFractionDigits: d });

/** El cartel: el nombre, el dibujo de las rampas y lo que mide, lo que pica y lo que sube. */
export function cartelDePuerto(via, puerto) {
  const { nombre, largo, desnivel } = puerto;
  const dibujo = lamina(ANCHO * PUNTOS, ALTO * PUNTOS, (l, w, h) => {
    l.fillStyle = '#fffdf6';
    l.fillRect(0, 0, w, h);
    l.fillStyle = TINTA;
    l.fillRect(0, 0, w, h * 0.27);
    renglon(l, nombre.toUpperCase(), w / 2, h * 0.145, w * 0.92, 92, '#ffd23f');
    const [x0, x1, y0, y1] = [w * 0.05, w * 0.95, h * 0.77, h * 0.31];
    const a = (parte) => x0 + (x1 - x0) * parte;
    for (const { desde, hasta, puntos, fondo } of rampas(via, puerto)) {
      Object.assign(l, { fillStyle: fondo, strokeStyle: TINTA, lineWidth: 4 });
      l.beginPath();
      l.moveTo(a(desde), y0);
      for (const [parte, alto] of puntos) l.lineTo(a(parte), y0 - (y0 - y1) * (0.12 + 0.88 * alto));
      l.lineTo(a(hasta), y0);
      l.closePath();
      l.fill();
      l.stroke();
    }
    renglon(l, `${conComa(largo / 1000)} km  ·  ${conComa((desnivel / largo) * 100)} %  ·  +${conComa(desnivel, 0)} m`, w / 2, h * 0.885, w * 0.92, 62, TINTA);
    Object.assign(l, { strokeStyle: TINTA, lineWidth: 14 });
    l.strokeRect(7, 7, w - 14, h - 14);
  });
  const grupo = new T.Group();
  const chapa = new T.Mesh(new T.PlaneGeometry(ANCHO, ALTO), new T.MeshLambertMaterial({ map: dibujo }));
  chapa.position.set(0, BAJO + ALTO / 2, 0.06);
  const postes = new T.Mesh(ensamblar([...deLado((k) => [bloque(k * ANCHO * 0.36, -1.2, 0, 0.12, BAJO + 1.3, 0.08, C.gris)]), bloque(0, BAJO, 0, ANCHO, ALTO, 0.06, C.gris)]), new T.MeshLambertMaterial({ vertexColors: true }));
  postes.castShadow = true;
  grupo.add(chapa, postes);
  return grupo;
}

const [PREPARA, PASA, SE_VA] = [45, 2, -25]; // metros hasta el ciclista: levanta la bandera, la baja y vuelve a lo suyo

/** Quien da la salida. @returns {{ cosas, mover }} como los monumentos */
export function crearCronometrador(barniz) {
  const p = new Persona(barniz, { ropa: '#d23a2f', bajo: '#2f3b4a', pelo: '#3a2618', sonrie: true, gorro: () => [...gorra(), ...nuca()] });
  p.grupo.scale.setScalar(1.15);
  // Un cronómetro de los gordos, con la esfera hacia quien llega, y un silbato al cuello
  p.coger(1, [
    cono(0, -0.02, 0.05, 0.15, 0.15, 0.06, C.oro, 24, { gx: Math.PI / 2 }), cono(0, -0.02, 0.085, 0.125, 0.125, 0.02, C.blanco, 24, { gx: Math.PI / 2 }), aro(0, 0.19, 0.05, 0.035, 0.012, C.oro, {}, 12),
    vara([0, 0.13, 0.05], [0, 0.17, 0.05], 0.025, C.oro), vara([0, 0.01, 0.1], [0, 0.1, 0.1], 0.008, C.negro), vara([0, 0.01, 0.1], [0.06, 0.03, 0.1], 0.01, C.rojo),
  ], barniz);
  const bandera = p.coger(0, [vara([0, -0.12, 0], [0, 0.85, 0.05], 0.016, C.roble), bloque(0.3, 0.42, 0.05, 0.6, 0.42, 0.02, tono('#3f9b3c'))], barniz);
  const [izquierdo, derecho] = p.brazos;
  return {
    cosas: [p.grupo],
    mover(dt, { x, z }) {
      p.mover(dt);
      const lejos = Math.hypot(x, z);
      const listo = z > PASA && lejos < PREPARA;
      const salida = z <= PASA && z > SE_VA && lejos < PREPARA;
      const llevar = (brazo, rx, rz, prisa) => { const k = 1 - Math.exp(-dt * prisa); brazo.rotation.x += (rx - brazo.rotation.x) * k; brazo.rotation.z += (rz - brazo.rotation.z) * k; };
      // La bandera arriba mientras llegas, y abajo de golpe cuando pisas la línea
      llevar(izquierdo, listo ? -2.75 : salida ? 0.2 : -0.35, listo ? 0.1 : 0.15, salida ? 14 : 5);
      llevar(derecho, listo || salida ? -0.75 : -0.25, 0, salida ? 16 : 4);
      bandera.rotation.z = listo ? 0.12 * Math.sin(performance.now() / 160) : 0;
      p.cabeza.rotation.y += (Math.max(-1.3, Math.min(1.3, Math.atan2(x, z))) * (lejos < 60 ? 1 : 0) - p.cabeza.rotation.y) * (1 - Math.exp(-dt * 6));
    },
  };
}
