// El mundo por zonas: se monta lo que hay alrededor del ciclista y lo que viene, y se tira lo que queda muy atrás.
import * as T from '../terceros/three.module.min.js';

const DE_PRIMERAS = 1500; // metros a la redonda que tienen que estar antes de echar a rodar
const MONTAR = 4500;
const TIRAR = 6000;

export class Zonas {
  grupo = new T.Group();
  /** Todo lo que hay montado, suelto, para decidir qué se ve. */
  piezas = new Set();
  #zonas;
  #obra;
  #enMarcha = null;

  /** @param obra montar(zona) la construye a ratos y devuelve sus piezas; alPoner(zona, puesta) avisa al ponerla y al quitarla */
  constructor(zonas, obra) {
    this.#zonas = zonas.map((de) => ({ de, piezas: null }));
    this.#obra = obra;
  }

  #lejos({ de }, sitios) { return Math.min(...sitios.map((p) => Math.hypot(de.x - p.x, de.z - p.z))); }

  #siguiente(sitios, radio) {
    let mejor = null;
    let d = radio;
    for (const z of this.#zonas) {
      if (z.piezas) continue;
      const lejos = this.#lejos(z, sitios);
      if (lejos < d) { d = lejos; mejor = z; }
    }
    return mejor;
  }

  /** Un ratito de obra. Devuelve false si no queda nada por hacer en ese radio. */
  #avanzar(sitios, radio) {
    if (!this.#enMarcha) {
      const zona = this.#siguiente(sitios, radio);
      if (!zona) return false;
      this.#enMarcha = { zona, obra: this.#obra.montar(zona.de) };
    }
    const { zona, obra } = this.#enMarcha;
    const paso = obra.next();
    if (!paso.done) return true;
    this.#enMarcha = null;
    zona.piezas = paso.value;
    for (const o of zona.piezas) {
      o.matrixAutoUpdate = false;
      this.grupo.add(o);
      this.piezas.add(o);
    }
    this.#obra.alPoner(zona.de, true);
    return true;
  }

  #quitar(zona) {
    for (const o of zona.piezas) {
      this.grupo.remove(o);
      this.piezas.delete(o);
      if (o.isInstancedMesh) o.dispose();
      if (!this.#obra.compartido.has(o.geometry)) o.geometry.dispose();
    }
    zona.piezas = null;
    this.#obra.alPoner(zona.de, false);
  }

  /** Sigue la obra unos milisegundos, sin parar la rodada. «sitios»: dónde se está y adónde se va. */
  trabajar(ms, sitios) {
    const tope = performance.now() + ms;
    const sobra = this.#zonas.find((z) => z.piezas && this.#lejos(z, sitios) > TIRAR);
    if (sobra) this.#quitar(sobra);
    while (performance.now() < tope && this.#avanzar(sitios, MONTAR));
  }

  faltan(sitio, radio = DE_PRIMERAS) { return this.#zonas.filter((z) => !z.piezas && this.#lejos(z, [sitio]) < radio).length; }

  /** Deja listo todo lo que rodea a un sitio. */
  async preparar(sitio, avisar = () => {}) {
    const total = this.faltan(sitio);
    let desde = performance.now();
    while (this.#avanzar([sitio], DE_PRIMERAS)) {
      if (performance.now() - desde < 60) continue;
      avisar(1 - this.faltan(sitio) / total);
      await new Promise((r) => { setTimeout(r); });
      desde = performance.now();
    }
  }
}
