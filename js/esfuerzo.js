// Cómo vas de esfuerzo, para que lo que pasa en la carretera vaya a tono: no es lo mismo una serie a tope que rodar de charla.
// Se actualiza una vez por imagen en en-ruta.js, y los demás solo leen.
import { zona } from './entrenos/modelo.js';

const MEDIA = 6; // segundos que tarda en notarse un cambio de vatios
const SEGURO = 3; // y los que tiene que durar una zona para darla por buena
const [SUAVE, FUERTE, TOPE] = [2, 4, 5]; // zonas: hasta aquí, suave; desde aquí, no hay ganas de hablar; desde aquí, ni aire
const PALIZA = 20; // segundos fuertes para que lo de después sea recuperarse
const RECUPERARSE = 150; // lo que dura, como mucho
const YA_CASI = 12; // segundos antes de un tramo fuerte en los que se avisa

export class Esfuerzo {
  /** Zona de 1 a 7: con entreno, la que pide el tramo; sin él, la que llevas. null si no hay FTP o aún no se sabe. */
  zona = null;
  /** La que llevas de verdad, pida lo que pida el entreno. */
  real = null;
  /** Vatios suavizados. */
  vatios = null;
  /** Vienes de un rato fuerte y ahora toca respirar. */
  recupera = false;
  /** Hay un entreno en marcha. */
  conEntreno = false;
  /** Vatios que pide el tramo, o null si es libre, aún no se pedalea o no hay entreno. */
  objetivo = null;
  /** Quedan unos segundos para el tramo siguiente. */
  cambia = false;
  /** Y el que viene es fuerte. */
  yaViene = false;
  #otra = { zona: null, lleva: 0 };
  #paliza = 0;
  #descanso = 0;

  get suave() { return this.zona !== null && this.zona <= SUAVE; }
  get fuerte() { return this.zona >= FUERTE; }
  get aTope() { return this.zona >= TOPE; }
  /** Cómo es el tramo del entreno: 'fuerte', 'medio', 'suave' o 'recuperacion'. null si no pide nada. */
  get bloque() {
    if (this.objetivo === null || this.zona === null) return null;
    if (this.fuerte) return 'fuerte';
    return this.recupera ? 'recuperacion' : this.suave ? 'suave' : 'medio';
  }

  /** @param datos {{ vatios, ftp, plan }} plan: lo que pide el entreno, de Marcha.plan, o null */
  actualizar(dt, { vatios = 0, ftp, plan = null }) {
    this.vatios = this.vatios === null ? vatios : this.vatios + (vatios - this.vatios) * (1 - Math.exp(-dt / MEDIA));
    const ahora = zona(this.vatios, 'w', ftp) ?? null;
    if (ahora !== this.#otra.zona) this.#otra = { zona: ahora, lleva: 0 };
    this.#otra.lleva += dt;
    if (this.#otra.lleva >= SEGURO || ahora === null) this.real = ahora;
    this.conEntreno = Boolean(plan);
    this.objetivo = plan?.vatios ?? null;
    this.zona = (this.objetivo ? zona(this.objetivo, 'w', ftp) : null) ?? this.real;
    this.cambia = Boolean(plan) && plan.queda <= YA_CASI;
    this.yaViene = this.cambia && !this.fuerte && Boolean(plan.luego) && zona(plan.luego, 'w', ftp) >= FUERTE;

    if (this.fuerte) {
      this.#paliza += dt;
      this.#descanso = this.#paliza >= PALIZA ? RECUPERARSE : 0;
    } else {
      this.#paliza = 0;
      this.#descanso = Math.max(0, this.#descanso - dt);
    }
    this.recupera = this.suave && this.#descanso > 0;
  }
}
