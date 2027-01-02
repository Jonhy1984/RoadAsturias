// Varias ventanas en una: el dibujo de siempre y los sitios que ya están en realista, Gijón y La Madera. Están todas montadas; solo pinta la que toca.
// De Gijón a La Madera se pasa dentro del túnel, donde las dos pintan lo mismo; al dibujo de siempre, fundiendo. Por fuera se usa como js/dibujo/vista-carretera.js.
import { EncajeGijon } from '../mundo/encaje-gijon.js';
import { EncajeMadera } from '../mundo/encaje-madera.js';

const FUNDE = 700; // milisegundos
const FUNDE_DENTRO = 160; // dentro del túnel no hay nada que disimular
const AVISO = 140; // metros antes del cambio en los que se empieza a preparar la otra

export class VistaMixta {
  mixta = true;
  /** el sitio realista en el que se está, o null en el dibujo de siempre: { nombre, vista, encaje, lienzo } */
  zona = null;
  zonas = [];
  /** recibe el nombre del sitio al entrar en uno, y null al volver al dibujo de siempre */
  alCambiarMundo = null;
  #sombras = new WeakMap();
  #calienta = null;
  #hecha = false;
  #retratarse = null;
  #ultimos = new Map();

  /**
   * @param hoy la ventana de siempre, ya montada
   * @param sitios { gijon(lienzo, avisar), madera(lienzo, avisar) }: cómo se monta cada uno. Gijón, siempre
   * @param retratarse(gijon, madera, cual) cuelga en cada punta del túnel lo que se ve por la otra
   */
  static async crear(hoy, lienzo, sitios, avisar, retratarse = null) {
    const vista = Object.assign(new VistaMixta(), { hoy, lienzo });
    vista.#retratarse = retratarse;
    const cuales = Object.entries(sitios);
    try {
      for (const [k, [nombre, montar]] of cuales.entries()) {
        const suyo = Object.assign(document.createElement('canvas'), { id: `carretera-${nombre}`, className: 'carretera-realista', hidden: true });
        suyo.setAttribute('aria-hidden', 'true');
        lienzo.after(suyo);
        const zona = { nombre, lienzo: suyo, estrenada: false, animacion: null };
        vista.zonas.push(zona);
        zona.vista = await montar(suyo, (parte) => avisar((k + parte) / cuales.length));
        const { via } = zona.vista.escena;
        zona.encaje = nombre === 'gijon' ? new EncajeGijon(via) : new EncajeMadera(via, vista.zonas[0].encaje);
        zona.vista.andar.pasar = (m) => vista.#pasar(zona, m);
      }
    } catch (error) { for (const z of vista.zonas) { z.vista?.cerrar(); z.lienzo.remove(); } throw error; }
    vista.zonas[0].encaje.sigue = vista.zonas.length > 1;
    return vista;
  }

  /** Por dónde se va, en las medidas de ese sitio. Más allá del límite se sigue de frente. */
  #pasar(zona, m) {
    const { recorrido, via } = this.hoy;
    const p = zona.encaje.llevar(via, recorrido.punto(Math.min(Math.max(m, 0), recorrido.largo)));
    if (p) { this.#ultimos.set(zona, { m, p }); return p; }
    const ultimo = this.#ultimos.get(zona);
    if (!ultimo) return zona.nombre === 'gijon' ? { x: 0, y: 7, z: 24, rumbo: 0, curvatura: 0, pendiente: 0 } : { ...zona.vista.escena.via.punto(40) };
    const { p: q, m: antes } = ultimo;
    return { ...q, x: q.x + Math.sin(q.rumbo) * (m - antes), z: q.z + Math.cos(q.rumbo) * (m - antes), curvatura: 0 };
  }

  /** En qué sitio realista se está y su z: para saber qué tiempo le toca. Todos miran el mismo estado. */
  get donde() { return this.zona ? [this.zona.nombre, this.zona.vista.escena.p?.z ?? 0] : [null, 0]; }
  get enRealista() { return Boolean(this.zona); }
  get enGijon() { return this.zona?.nombre === 'gijon'; }
  get enMadera() { return this.zona?.nombre === 'madera'; }
  get gijon() { return this.zonas[0].vista; }
  get conMadera() { return this.zonas.length > 1; }
  get activa() { return this.zona?.vista ?? this.hoy; }
  get realista() { return this.enRealista; }
  get via() { return this.hoy.via; }
  get recorrido() { return this.hoy.recorrido; }
  set recorrido(r) { this.hoy.recorrido = r; }
  get muneco() { return this.hoy.muneco; }
  get camara() { return this.hoy.camara; }
  get acabado() { return this.gijon.acabado; }
  get familia() { return this.zona ? undefined : this.hoy.familia; }
  get andarin() { return this.zona ? undefined : this.hoy.andarin; }
  get hastaLaMarcha() { return this.zona ? Infinity : this.hoy.hastaLaMarcha; }
  get imagenesPorSegundo() { return this.activa.imagenesPorSegundo; }
  get dibujo() { return this.activa.dibujo; }
  get resumen() { return `${this.activa.resumen}${this.zona ? '' : `; Gijón, ${this.gijon.resumen}`}`; }
  set alCambiarDibujo(f) { for (const v of this.#todas) v.alCambiarDibujo = f; }
  get #todas() { return [this.hoy, ...this.zonas.map((z) => z.vista)]; }

  // ---------- Lo que es de las dos ----------
  async ponerAcabado(acabado) { for (const z of this.zonas) { await z.vista.ponerAcabado(acabado); z.estrenada = false; } }
  async ponerMuneco(cual) { for (const v of this.#todas) await v.ponerMuneco(cual); }
  async traerCompania() { for (const v of this.#todas) await v.traerCompania(); }
  medir(ancho, alto) { for (const v of this.#todas) v.medir(ancho, alto); for (const z of this.zonas) z.estrenada = false; }
  cambiarCamara() { const nombre = this.hoy.cambiarCamara(); for (const z of this.zonas) z.vista.cambiarCamara(this.hoy.camara); return nombre; }
  saltar() { for (const v of this.#todas) v.saltar(); this.#calienta = null; this.#hecha = false; }

  // ---------- Lo que solo sabe la de siempre ----------
  traerBromas() { return this.hoy.traerBromas(); }
  prepararFantasma() { this.hoy.prepararFantasma(); }
  moverFantasma(...a) { if (!this.zona) this.hoy.moverFantasma(...a); }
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
  vigilarFluidez(ms) { if (!this.zona) this.hoy.vigilarFluidez(ms); }
  cabezaDe(quien) { return this.zona ? null : this.hoy.cabezaDe(quien); }

  // ---------- Rodar ----------
  mover(dt, datos) {
    const { hoy, zonas } = this;
    const aqui = hoy.recorrido.punto(datos.rodado);
    const sitios = zonas.map((z) => z.encaje.llevar(hoy.via, aqui));
    const k = zonas.indexOf(this.zona);
    const sigue = k >= 0 && zonas[k].encaje.toca(sitios[k], true) ? k : zonas.findIndex((z, i) => z.encaje.toca(sitios[i], false));
    const toca = zonas[sigue] ?? null;
    if (toca !== this.zona) this.#cambiar(toca, Boolean(sitios[sigue]?.costura && this.zona));
    this.activa.mover(dt, this.zona ? { ...datos, bromas: null } : datos);
    // El dibujo de siempre se prepara a poquitos antes de que haga falta, para que no dé un tirón
    const suyo = sitios[sigue];
    if (suyo && suyo.margen < AVISO && !suyo.costura && !this.#hecha) {
      this.#calienta ??= hoy.calentar();
      if (this.#calienta.next().done) { hoy.saltar(); hoy.mover(0, { ...datos, metros: 0, bromas: null }); hoy.pintar(); this.#hecha = true; }
      return;
    }
    // Y los otros sitios, uno por imagen: nada más empezar y otra vez al llegar
    // Si se ha dado la vuelta al mundo, lo que se ve por el túnel ya tendrá otra luz
    for (const [i, z] of zonas.entries()) if (z.estrenada === 'cerca' && !(sitios[i]?.margen > -3 * AVISO)) z.estrenada = 'lejos';
    const otro = zonas.findIndex((z, i) => z !== this.zona && (!z.estrenada || (z.estrenada === 'lejos' && sitios[i]?.margen > -AVISO)));
    if (otro >= 0) this.#estrenar(otro, datos, sitios[otro]?.margen > -AVISO);
  }

  /** Pinta un sitio una vez sin que se vea, para que la tarjeta lo tenga ya todo cuando toque, y pone al día lo que se ve de él por el túnel. */
  #estrenar(cual, datos, cerca) {
    const zona = this.zonas[cual];
    const { vista } = zona;
    if (!vista.ancho) return;
    zona.estrenada = cerca ? 'cerca' : 'lejos';
    vista.saltar();
    vista.mover(0.05, { ...datos, metros: 0, bromas: null });
    vista.pintar();
    this.retratar(zona.nombre);
  }

  /** Cuelga en la punta tapada del túnel lo que se ve por ella. @param cual el sitio retratado; sin él, los dos */
  retratar(cual = null) {
    if (!this.conMadera) return;
    try { this.#retratarse?.(this.zonas[0].vista, this.zonas[1].vista, cual); } catch (error) { console.error(error); this.#retratarse = null; }
  }

  #cambiar(toca, dentro) {
    const antes = this.zona;
    this.zona = toca;
    this.activa.saltar();
    this.#calienta = null;
    this.#hecha = false;
    for (const z of this.zonas) { z.animacion?.cancel(); z.animacion = null; z.lienzo.hidden = z !== toca && z !== antes; }
    if (toca && antes) antes.lienzo.after(toca.lienzo); // el que llega, encima
    // Entre dos sitios realistas se funde el que llega encima del que se va, que se queda quieto debajo
    const [mueve, pasos] = toca ? [toca, [{ opacity: 0 }, { opacity: 1 }]] : [antes, [{ opacity: 1 }, { opacity: 0 }]];
    const marca = mueve.lienzo.animate(pasos, { duration: dentro ? FUNDE_DENTRO : FUNDE, easing: 'ease-in-out' });
    mueve.animacion = marca;
    marca.onfinish = () => { if (mueve.animacion === marca) { mueve.animacion = null; for (const z of this.zonas) z.lienzo.hidden = z !== this.zona; } };
    this.alCambiarMundo?.(toca?.nombre ?? null);
  }

  pintar() { this.activa.pintar(); }

  // ---------- Los demás ----------
  /** El mismo ciclista, puesto donde cae en este sitio. */
  #aqui(uno) {
    if (!uno) return null;
    let s = this.#sombras.get(uno);
    if (!s) { s = Object.create(uno); this.#sombras.set(uno, s); }
    const p = this.zona.encaje.llevar(this.hoy.via, uno);
    return p ? Object.assign(s, { x: p.x, y: p.y, z: p.z, rumbo: p.rumbo }) : null;
  }

  moverCompania(dt, marcha) { if (this.zona) this.zona.vista.moverCompania(dt, marcha.map((u) => this.#aqui(u)).filter(Boolean)); else this.hoy.moverCompania(dt, marcha); }
  atender(quien) { if (this.zona) this.zona.vista.atender(this.#aqui(quien)); else this.hoy.atender(quien); }
  enPantalla(quien, alto) { if (!this.zona) return this.hoy.enPantalla(quien, alto); const q = this.#aqui(quien); return q && this.zona.vista.enPantalla(q, alto); }
  porDondeQueda(quien) { if (!this.zona) return this.hoy.porDondeQueda(quien); const q = this.#aqui(quien); return q && this.zona.vista.porDondeQueda(q); }

  cerrar() { this.hoy.cerrar(); for (const z of this.zonas) { z.vista.cerrar(); z.lienzo.remove(); } }
}
