// Los que están parados en la cuneta, de pie junto a su bici: con el pinchazo, el móvil, el mapa, el bocata o la cámara.
// Y el que, rodando a tu lado, te da algo o te cuenta su vida. Se cambia de postura el mismo muñeco que pedalea, justo después de moverlo.
import * as T from '../terceros/three.module.min.js';
import { apuntar, doblar, HOMBRO, INGLE, LARGO } from './ciclista.js';

const V = (x, y, z) => new T.Vector3(x, y, z);
const CADERA = V(0, 0.965, -0.02);
const AL_LADO = -0.42; // metros a su derecha a los que queda la bici
const HACIA_TI = 2.3; // el giro del cuerpo: mira a la carretera, por donde vienes

/** Las manos, en metros desde sus pies: [la izquierda, la derecha]. Y cuánto agacha la espalda y la cabeza, y cuánto la gira. */
const POSES = {
  pinchazo: (t) => {
    const golpe = 0.13 * Math.cos(t * 5);
    return { manos: [V(0.05, 0.78 + golpe, 0.36), V(-0.05, 0.78 + golpe, 0.36)], espalda: 0.55 - golpe * 0.7, cabeza: 0.25, giro: 0 };
  },
  // Lo levanta y lo pasea, a ver si pilla una raya
  movil: (t) => ({ manos: [V(0.27, 0.98, 0.02), V(-0.22 + 0.22 * Math.sin(t * 1.3), 1.82, 0.2)], espalda: -0.04, cabeza: -0.4, giro: -0.35 * Math.sin(t * 1.3) }),
  mapa: (t) => ({ manos: [V(0.2, 1.22, 0.36), V(-0.2, 1.22, 0.36)], espalda: 0.06, cabeza: 0.32, giro: 0.4 * Math.sin(t * 1.1) }),
  bocata: (t) => {
    const cerca = Math.max(0, Math.sin(t * 1.7));
    return { manos: [V(0.27, 0.98, 0.02), V(-0.06 - 0.1 * (1 - cerca), 1.24 + 0.17 * cerca, 0.36 - 0.1 * cerca)], espalda: 0.02, cabeza: 0.1, giro: 0 };
  },
  // Mira el reloj, y de vez en cuando te hace señas de que vengas
  espera: (t) => {
    const llama = Math.min(1, Math.max(0, Math.sin(t * 0.9) * 3));
    return { manos: [V(0.04, 1.2, 0.34), V(-0.27 - 0.1 * llama, 0.98 + (0.68 + 0.12 * Math.sin(t * 9)) * llama, 0.02 + 0.22 * llama)], espalda: 0.03, cabeza: 0.42 * (1 - llama), giro: 0.12 * (1 - llama) };
  },
  foto: (t) => ({ manos: [V(0.1, 1.42, 0.3), V(-0.07, 1.42, 0.3)], espalda: 0.12 + 0.03 * Math.sin(t), cabeza: 0.02, giro: 0 }),
};

/** Deja la bici y el cuerpo donde van al rodar. */
export function recoger({ bici, cuerpo }) {
  bici.position.set(0, 0, 0);
  bici.rotation.set(0, 0, 0);
  cuerpo.rotation.y = 0;
}

export function enLaCuneta({ bici, cuerpo, pelvis, tronco, cabeza, lados }, pose, reloj) {
  const { manos, espalda, cabeza: agacha, giro } = POSES[pose](reloj);
  // La bici, apoyada en la pierna; la del pinchazo, patas arriba
  bici.position.set(AL_LADO, 0, 0);
  bici.rotation.set(0, 0, -0.07);
  if (pose === 'pinchazo') {
    bici.position.set(AL_LADO - 0.25, 1.06, 0);
    bici.rotation.z = Math.PI;
  }
  cuerpo.rotation.y = HACIA_TI;

  pelvis.position.copy(CADERA);
  pelvis.position.z -= espalda * 0.16;
  pelvis.rotation.set(espalda * 0.5, 0, 0);
  tronco.position.copy(pelvis.position);
  tronco.rotation.set(espalda, 0, 0);
  pelvis.updateMatrix();
  tronco.updateMatrix();
  cabeza.position.set(0, LARGO.tronco + 0.165, -0.02).applyMatrix4(tronco.matrix);
  cabeza.rotation.set(agacha, giro, 0);
  for (const [i, { lado, muslo, pierna, pie, brazo, antebrazo, mano }] of lados.entries()) {
    const aSuLado = (v) => V(v.x * lado, v.y, v.z);
    pie.position.set(0.12 * lado, 0.13, -0.05);
    pie.rotation.set(0, 0.25 * lado, 0);
    const ingle = aSuLado(INGLE).applyMatrix4(pelvis.matrix);
    const rodilla = doblar(ingle, pie.position, LARGO.muslo, LARGO.pierna, V(0.1 * lado, 0, 1));
    apuntar(muslo, ingle, rodilla);
    apuntar(pierna, rodilla, pie.position);
    mano.position.copy(manos[i]);
    mano.quaternion.identity();
    const hombro = aSuLado(HOMBRO).applyMatrix4(tronco.matrix);
    const codo = doblar(hombro, mano.position, LARGO.brazo, LARGO.antebrazo, V(0.8 * lado, -0.7, -0.3));
    apuntar(brazo, hombro, codo);
    apuntar(antebrazo, codo, mano.position);
  }
}

/** El brazo derecho, hasta donde esté la mano. */
function estirar({ tronco, lados }) {
  const { lado, brazo, antebrazo, mano } = lados[1];
  const hombro = V(HOMBRO.x * lado, HOMBRO.y, HOMBRO.z).applyMatrix4(tronco.matrix);
  const codo = doblar(hombro, mano.position, LARGO.brazo, LARGO.antebrazo, V(0, -1, -0.2));
  apuntar(brazo, hombro, codo);
  apuntar(antebrazo, codo, mano.position);
}

/** El que va rodando a tu izquierda te alarga la mano derecha, con lo que lleve en ella. */
export function alargarLaMano(molde) {
  const { mano } = molde.lados[1];
  mano.position.set(-0.68, 1.16, 0.16);
  mano.quaternion.identity();
  estirar(molde);
}

/** El que viene de frente se cruza por tu izquierda, que es también la suya: levanta esa mano y te mira. @param cuanto de 0 a 1 */
export function saludar({ tronco, cabeza, lados }, cuanto, t) {
  const { brazo, antebrazo, mano } = lados[0];
  cabeza.rotation.y += 0.45 * cuanto;
  mano.position.lerp(V(0.42 + 0.09 * Math.sin(t * 9), 1.78, 0.2), cuanto);
  mano.quaternion.slerp(new T.Quaternion(), cuanto);
  const hombro = V(HOMBRO.x, HOMBRO.y, HOMBRO.z).applyMatrix4(tronco.matrix);
  const codo = doblar(hombro, mano.position, LARGO.brazo, LARGO.antebrazo, V(1, -0.5, 0));
  apuntar(brazo, hombro, codo);
  apuntar(antebrazo, codo, mano.position);
}

/** El que va a tu izquierda te mira y te lo cuenta con la mano. @param cuanto de 0, a lo suyo, a 1 */
export function contarte(molde, cuanto, t) {
  const { mano } = molde.lados[1];
  molde.cabeza.rotation.y -= 0.95 * cuanto;
  mano.position.lerp(V(-0.42 + 0.1 * Math.sin(t * 5.3), 1.2 + 0.13 * Math.sin(t * 7.1), 0.34 + 0.05 * Math.sin(t * 3.7)), cuanto);
  mano.quaternion.slerp(new T.Quaternion(), cuanto);
  estirar(molde);
}
