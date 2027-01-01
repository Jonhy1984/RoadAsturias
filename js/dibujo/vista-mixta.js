// Dos ventanas en una: el dibujo de siempre y Gijón en realista. Las dos están montadas; solo pinta la que toca, y al salir del túnel
// una se funde en la otra. Por fuera se usa como js/dibujo/vista-carretera.js.
import { EncajeGijon } from '../mundo/encaje-gijon.js';

const FUNDE = 700; // milisegundos
const AVISO = 140; // metros antes del cambio en los que se empieza a preparar la otra

export class VistaMixta {
  mixta = true;
  enGijon = false;
  /** recibe true al entrar en Gijón y false al salir */
  alCambiarMundo = null;
  #sombras = new WeakMap();
  #calienta = null;
  #hecha = false;
  #estrenada = false;
  #animacion = null;

  /**
   * @param hoy la ventana de siempre, ya montada
   * @param crearGijon(lienzo, avisar) monta la otra
   */
  static async crear(hoy, lienzo, crearGijon, avisar) {
    const vista = Object.assign(new VistaMixta(), { hoy, lienzo });
    const suyo = Object.assign(document.createElement('canvas'), { id: 'carretera-gijon', hidden: true });
    suyo.setAttribute('aria-hidden', 'true');
    lienzo.after(suyo);
    vista.suyo = suyo;
    try { vista.gijon = await crearGijon(suyo, avisar); } catch (error) { suyo.remove(); throw error; }
    vista.encaje = new EncajeGijon(vista.gijon.escena.via);
    vista.gijon.andar.pasar = (m) => vista.#pasar(m);
    return vista;
  }

  #ultimo = null;
  /** Por dónde se va, en las medidas de Gijón. Más allá del límite se sigue de frente. */
  #pasar(m) {
    const { recorrido, via } = this.hoy;
    const p = this.encaje.llevar(via, recorrido.punto(Math.min(Math.max(m, 0), recorrido.largo)));
    if (p) { this.#ultimo = { m, p }; return p; }
    if (!this.#ultimo) return { x: 0, y: 7, z: 24, rumbo: 0, curvatura: 0, pendiente: 0 };
    const { p: q, m: antes } = this.#ultimo;
    return { ...q, x: q.x + Math.sin(q.rumbo) * (m - antes), z: q.z + Math.cos(q.rumbo) * (m - antes), curvatura: 0 };
  }

  get activa() { return this.enGijon ? this.gijon : this.hoy; }
  get realista() { return this.enGijon; }
  get via() { return this.hoy.via; }
  get recorrido() { return this.hoy.recorrido; }
  set recorrido(r) { this.hoy.recorrido = r; }
  get muneco() { return this.hoy.muneco; }
  get camara() { return this.hoy.camara; }
  get acabado() { return this.gijon.acabado; }
  get familia() { return this.enGijon ? undefined : this.hoy.familia; }
  get andarin() { return this.enGijon ? undefined : this.hoy.andarin; }
  get hastaLaMarcha() { return this.enGijon ? Infinity : this.hoy.hastaLaMarcha; }
  get imagenesPorSegundo() { return this.activa.imagenesPorSegundo; }
  get dibujo() { return this.activa.dibujo; }
  get resumen() { return `${this.activa.resumen}${this.enGijon ? '' : `; Gijón, ${this.gijon.resumen}`}`; }
  set alCambiarDibujo(f) { this.hoy.alCambiarDibujo = f; this.gijon.alCambiarDibujo = f; }

  // ---------- Lo que es de las dos ----------
  ponerAcabado(acabado) { return this.gijon.ponerAcabado(acabado); }
  async ponerMuneco(cual) { await this.hoy.ponerMuneco(cual); await this.gijon.ponerMuneco(cual); }
  async traerCompania() { await this.hoy.traerCompania(); await this.gijon.traerCompania(); }
  medir(ancho, alto) { this.hoy.medir(ancho, alto); this.gijon.medir(ancho, alto); this.#estrenada = false; }
  cambiarCamara() { const nombre = this.hoy.cambiarCamara(); this.gijon.cambiarCamara(this.hoy.camara); return nombre; }
  saltar() { this.hoy.saltar(); this.gijon.saltar(); this.#calienta = null; this.#hecha = false; }

  // ---------- Lo que solo sabe la de siempre ----------
  traerBromas() { return this.hoy.traerBromas(); }
  prepararFantasma() { this.hoy.prepararFantasma(); }
  moverFantasma(...a) { if (!this.enGijon) this.hoy.moverFantasma(...a); }
  ponerCarretera(...a) { return this.hoy.ponerCarretera(...a); }
  encargar(...a) { this.hoy.encargar(...a); }
  soltarEncargo() { this.hoy.soltarEncargo(); }
  montada(via) { return this.hoy.montada(via); }
  get pegaDelEncargo() { return this.hoy.pegaDelEncargo; }
  dedicar(ms) { this.hoy.dedicar(ms); }
  pasar(recorrido) { this.hoy.pasar(recorrido); }
  abrirPaso(giro) { this.hoy.abrirPaso(giro); }
  faltaMundo(m) { return this.hoy.faltaMundo(m); }
  preparar(...a) { return this.hoy.preparar(...a); }
  montar(...a) { this.hoy.montar(...a); }
  vigilarFluidez(ms) { if (!this.enGijon) this.hoy.vigilarFluidez(ms); }
  cabezaDe(quien) { return this.enGijon ? null : this.hoy.cabezaDe(quien); }

  // ---------- Rodar ----------
  mover(dt, datos) {
    const { hoy, gijon } = this;
    const sitio = this.encaje.llevar(hoy.via, hoy.recorrido.punto(datos.rodado));
    const toca = this.encaje.toca(sitio, this.enGijon);
    if (toca !== this.enGijon) this.#cambiar(toca);
    this.activa.mover(dt, this.enGijon ? { ...datos, bromas: null } : datos);
    // La que viene se prepara dentro del túnel, a poquitos, para que no dé un tirón al salir
    if (this.enGijon && sitio.margen < AVISO && !this.#hecha) {
      this.#calienta ??= hoy.calentar();
      if (this.#calienta.next().done) { hoy.saltar(); hoy.mover(0, { ...datos, metros: 0, bromas: null }); hoy.pintar(); this.#hecha = true; }
    } else if (!this.enGijon && !this.#estrenada && (!sitio || sitio.margen > -AVISO)) this.#estrenar(datos);
  }

  /** Pinta Gijón una vez sin que se vea, para que la tarjeta lo tenga ya todo cuando toque. */
  #estrenar(datos) {
    const { gijon } = this;
    this.#estrenada = true;
    if (!gijon.ancho) return;
    gijon.saltar();
    gijon.mover(0.05, { ...datos, metros: 0, bromas: null });
    gijon.pintar();
  }

  #cambiar(aGijon) {
    const { suyo } = this;
    this.enGijon = aGijon;
    this.activa.saltar();
    this.#calienta = null;
    this.#hecha = false;
    this.#animacion?.cancel();
    suyo.hidden = false;
    const marca = suyo.animate(aGijon ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 1 }, { opacity: 0 }], { duration: FUNDE, easing: 'ease-in-out' });
    this.#animacion = marca;
    marca.onfinish = () => { if (this.#animacion === marca) { suyo.hidden = !this.enGijon; this.#animacion = null; } };
    this.alCambiarMundo?.(aGijon);
  }

  pintar() { this.activa.pintar(); }

  // ---------- Los demás ----------
  /** El mismo ciclista, puesto donde cae en Gijón. */
  #aqui(uno) {
    if (!uno) return null;
    let s = this.#sombras.get(uno);
    if (!s) { s = Object.create(uno); this.#sombras.set(uno, s); }
    const p = this.encaje.llevar(this.hoy.via, uno);
    return p ? Object.assign(s, { x: p.x, y: p.y, z: p.z, rumbo: p.rumbo }) : null;
  }

  moverCompania(dt, marcha) { if (this.enGijon) this.gijon.moverCompania(dt, marcha.map((u) => this.#aqui(u)).filter(Boolean)); else this.hoy.moverCompania(dt, marcha); }
  atender(quien) { if (this.enGijon) this.gijon.atender(this.#aqui(quien)); else this.hoy.atender(quien); }
  enPantalla(quien, alto) { if (!this.enGijon) return this.hoy.enPantalla(quien, alto); const q = this.#aqui(quien); return q && this.gijon.enPantalla(q, alto); }
  porDondeQueda(quien) { if (!this.enGijon) return this.hoy.porDondeQueda(quien); const q = this.#aqui(quien); return q && this.gijon.porDondeQueda(q); }

  cerrar() { this.hoy.cerrar(); this.gijon.cerrar(); this.suyo.remove(); }
}
