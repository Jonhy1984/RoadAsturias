// La gente de las bromas: una persona de madera con piernas y brazos sueltos, para que ande, gesticule y se siente.
// Usa las piezas de la afición de los puertos. Ejes: +z hacia delante, +y arriba y +x a su izquierda.
import * as T from '../../terceros/three.module.min.js';
import {
  CABEZA, CANAS, HOMBRO, PEINADOS, PELO, PIERNA, PIERNAS, ROPA, TEZ, bigote, boina, brazo, cara, deCabeza, nuca, tronco,
} from '../../mundo/aficionados-cuerpo.js';
import { ensamblar, tono } from '../juguete.js';
import { en } from '../piezas.js';
import { esfera, limitar, torneado } from '../torno.js';

const [INGLE, CUELLO, HOMBROS] = [0.84, CABEZA[1], 1.3];
const PIEL = tono('#ffffff'); // la piel ya viene pintada

/** Junta piezas de la afición con sus colores puestos y las deja con el eje en [x, y]. */
export function vestir(partes, { ropa = '#3f6fa8', bajo = '#4a4f45', pelo = CANAS, tez = PIEL } = {}, [x, y] = [0, 0]) {
  const tintes = { [ROPA]: tono(ropa), [PELO]: pelo.isColor ? pelo : tono(pelo), [PIERNA]: tono(bajo), [TEZ]: tono(tez) };
  const fuera = en(-x, -y, 0);
  return ensamblar(partes.map(([forma, color, matriz, { tela }]) => {
    const tinte = tintes[tela];
    const tenido = !tinte ? color : typeof color === 'function' ? (p) => color(p).clone().multiply(tinte) : color.clone().multiply(tinte);
    return [forma, tenido, matriz ? fuera.clone().multiply(matriz) : fuera];
  }));
}

const GORROS = {
  boina: () => [...boina(), ...bigote(), ...nuca()],
  panuelo: () => [deCabeza(esfera(0.182, 0.19, 0.18, 14, 9), tono('#fff'), en(0, 1.65, -0.045), ROPA), deCabeza(esfera(0.05, 0.035, 0.03, 7, 4), tono('#fff'), en(0, 1.45, 0.12), ROPA)],
  tricornio: () => [
    ...PEINADOS.corto(), ...bigote(),
    deCabeza(torneado(0, 0.1, () => 0.17, { vueltas: 16, anillos: 2 }), tono('#15181d'), en(0, 1.72, -0.01)),
    deCabeza(esfera(0.27, 0.035, 0.16, 16, 6), tono('#15181d'), en(0, 1.76, 0.01)), deCabeza(new T.BoxGeometry(0.4, 0.14, 0.03), tono('#15181d'), en(0, 1.81, -0.12)),
  ],
};

GORROS.minero = () => [
  ...PEINADOS.corto(), ...bigote(), deCabeza(esfera(0.19, 0.15, 0.2, 18, 10), tono('#f2f2f2'), en(0, 1.73, -0.01)), deCabeza(esfera(0.23, 0.02, 0.25, 18, 5), tono('#f2f2f2'), en(0, 1.71, 0.01)),
  deCabeza(new T.CylinderGeometry(0.045, 0.05, 0.05, 14), tono('#ffe88a'), en(0, 1.78, 0.19, { gx: Math.PI / 2 })),
];
GORROS.nada = () => PEINADOS.corto();
GORROS.coleta = () => PEINADOS.coleta();
// La minera, sin bigote
GORROS.minera = () => [...PEINADOS.coleta(), ...GORROS.minero().slice(3)];

export class Persona {
  grupo = new T.Group();
  #reloj = Math.random() * 9;
  #anda = 0;

  /**
   * @param vestido {{ mujer, ropa, bajo, gorro, pelo, tez, gafas, saya, sonrie }} gorro: el nombre de uno de GORROS o una función que dé sus piezas
   */
  constructor(material, { mujer = false, gorro = mujer ? 'panuelo' : 'boina', saya = mujer, gafas = null, sonrie = false, ...colores }) {
    const malla = (partes, eje, [x, y, z] = [0, 0, 0]) => {
      const m = new T.Mesh(vestir(partes, colores, eje), material);
      m.castShadow = m.receiveShadow = true;
      m.position.set(x, y, z);
      m.rotation.order = 'YXZ';
      this.grupo.add(m);
      return m;
    };
    const de = saya ? PIERNAS.saya() : PIERNAS.pantalon({ mujer });
    this.piernas = saya ? [malla(de, [0, INGLE], [0, INGLE, 0])] : [malla(de.slice(2), [0, INGLE], [0, INGLE, 0]), malla(de.slice(0, 2), [0, INGLE], [0, INGLE, 0])];
    this.tronco = malla(tronco({ mujer }));
    this.cabeza = malla([...cara({ mujer, gafas, sonrie }), ...(GORROS[gorro] ?? gorro)()], [0, CUELLO], [0, CUELLO, 0]);
    // Los brazos, algo doblados por el codo
    this.brazos = [1, -1].map((k) => malla(brazo(k, [0.3 * k, 1.04, 0], [0.27 * k, 0.9, 0.24], undefined, { mujer }), [HOMBRO * k, HOMBROS], [HOMBRO * k, HOMBROS, 0]));
    this.saya = saya;
    this.sentadas = malla(PIERNAS.sentado({ mujer }), [0, 0], [0, 0.36, 0]);
    this.sentadas.visible = false;
  }

  /** En una silla o de pie. */
  sentar(si) {
    this.sentadas.visible = si;
    for (const p of this.piernas) p.visible = !si;
  }

  /** Cuelga algo de una mano: 0 la izquierda, 1 la derecha. Las partes, como en ensamblar(), con el [0, 0, 0] en la mano. */
  coger(cual, partes, material) {
    const k = cual ? -1 : 1;
    const m = new T.Mesh(ensamblar(partes), material);
    m.castShadow = true;
    m.position.set(0.27 * k - HOMBRO * k, 0.9 - HOMBROS, 0.24);
    this.brazos[cual].add(m);
    return m;
  }

  /**
   * @param como {{ anda, habla, saluda }} anda: metros por segundo; habla: si está diciendo algo; saluda: con la mano izquierda en alto
   */
  mover(dt, { anda = 0, habla = false, saluda = false } = {}) {
    this.#reloj += dt;
    this.#anda += anda * dt * 4.2;
    const t = this.#reloj;
    const paso = Math.sin(this.#anda) * limitar(anda, 0, 1) * 0.5;
    this.piernas.forEach((p, i) => { p.rotation.x = this.saya ? paso * 0.12 : i ? paso : -paso; });
    const bote = Math.abs(Math.cos(this.#anda)) * limitar(anda, 0, 1) * 0.04;
    this.grupo.children.forEach((m) => { m.userData.alto ??= m.position.y; m.position.y = m.userData.alto + bote; });
    const acercar = (ahora, meta) => ahora + (meta - ahora) * (1 - Math.exp(-dt * 7));
    const { cabeza, brazos: [izquierdo, derecho] } = this;
    cabeza.rotation.x = acercar(cabeza.rotation.x, habla ? 0.12 * Math.sin(t * 9) : 0.05 * Math.sin(t * 1.4));
    cabeza.rotation.z = acercar(cabeza.rotation.z, habla ? 0.1 * Math.sin(t * 3.1) : 0);
    izquierdo.rotation.x = acercar(izquierdo.rotation.x, saluda ? -2.3 : habla ? -0.75 - 0.35 * Math.sin(t * 5) : paso * 0.7);
    izquierdo.rotation.z = acercar(izquierdo.rotation.z, saluda ? 0.35 + 0.35 * Math.sin(t * 9) : habla ? 0.2 * Math.sin(t * 3.7) : 0);
    derecho.rotation.x = acercar(derecho.rotation.x, -paso * 0.35);
  }
}
