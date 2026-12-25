// Dibuja lo que pasa rodando: lo que hay en la orilla, lo que lo persigue, lo que lleva encima y la pájara.
// Las cuentas (cuándo y qué) están en js/bromas; aquí solo se coloca y se mueve cada cosa.
import * as T from '../../terceros/three.module.min.js';
import { ADIOS, LLEGA_RADAR } from '../../bromas/excesos.js';
import { AMBULANCIA, CACA_CAE, CELEBRA, CONTROLA, MONTADO, MORDISCOS, NUBE, PINCHA, VUELO } from '../../bromas/sorpresas.js';
import { ensamblar, palo, pintura, tono, V } from '../juguete.js';
import { en, lamina } from '../piezas.js';
import { esfera, limitar, mezclar, suave } from '../torno.js';
import { Persona } from './gente.js';
import { chubasquero, pintarTabla, porrazo, telarana, TRASTOS } from './trastos.js';

const MAZO = { da: 1.6, seVa: 2.9, fuera: 5.2 }; // a los cuántos segundos da, se vuelve y desaparece
const ORILLA = 1.65; // metros a la derecha del ciclista: en el borde de la calzada
const BOCA = [-0.05, 1.33, 0.4]; // donde le queda la boca, sentado en la bici
const CORONILLA = V(0, 0.12, 0); // en la cabeza, sin agrandar
const LADRILLO = [tono('#22262d'), tono('#e06a20'), tono('#fffdf6'), tono('#1f5fa8')];
const COLORES = ['#d8342b', '#ffc83d', '#2a86e0', '#3f9b3c', '#ff7eb6'].map(tono);

/** De 0 a 1 al llegar y otra vez a 0 al irse. */
const estancia = (t, llega, seVa, tarda) => suave(0, llega, t) * (1 - suave(seVa, seVa + tarda, t));

export class RodandoDibujado {
  grupo = new T.Group();
  #cosas = {};
  #personas = {};
  #reloj = 0;
  #ciclista = null;
  #m = new T.Matrix4();
  #q = new T.Quaternion();
  #serie = null; // los carteles que están pintados
  #papeles = [];

  constructor() {
    this.barniz = pintura(0.4);
    // Lo que lleva puesto el muñeco va con su propio barniz: al mirar desde sus ojos se esconde
    this.puestoBarniz = pintura(0.4);
    const hacer = (nombre, material) => this.#malla(TRASTOS[nombre](), material);
    for (const n of ['nube', 'trasgu', 'radar', 'caracol', 'sofa', 'moto', 'patinete', 'helicoptero', 'ovni', 'carretilla', 'ambulancia']) this.#cosas[n] = this.#suelta(hacer(n));
    const { trasgu, helicoptero, ovni, moto, ambulancia } = this.#cosas;
    this.manitas = [1, -1].map((k) => { const m = hacer('brazoTrasgu'); m.position.set(0.075 * k, 0.17, 0.02); trasgu.add(m); return m; });
    this.helices = hacer('helices');
    this.helices.position.set(0, 0.86, 0.1);
    helicoptero.add(this.helices);
    const luz = () => new T.Mesh(new T.SphereGeometry(0.07, 12, 8), new T.MeshBasicMaterial({ color: '#3aa0ff' }));
    this.luces = [luz(), luz(), luz(), luz(), luz()];
    this.luces[0].position.set(-0.34, 1.4, -0.88);
    moto.add(this.luces[0]);
    this.luces[1].position.set(0, 1.06, 0.4);
    this.#cosas.patinete.add(this.luces[1]);
    this.luces[2].position.set(0, -0.6, 0.2);
    helicoptero.add(this.luces[2]);
    for (const [i, x] of [[3, 0.42], [4, -0.42]]) {
      this.luces[i].position.set(x, 2.27, 0.75);
      this.luces[i].scale.setScalar(1.9);
      ambulancia.add(this.luces[i]);
    }
    this.rayo = new T.Mesh(new T.CylinderGeometry(0.45, 1.5, 1, 32, 1, true).translate(0, -0.5, 0), new T.MeshBasicMaterial({ color: '#9dffb0', transparent: true, opacity: 0.28, side: T.DoubleSide, depthWrite: false }));
    ovni.add(this.rayo);

    // La lluvia, que cae solo debajo de la nube
    this.lluvia = this.#muchos(new T.CylinderGeometry(0.004, 0.004, 0.16, 5), '#bfe2f5', 70);
    this.gotas = Array.from({ length: 70 }, (_, i) => [((i * 0.618) % 1) * 1.1 - 0.55, ((i * 0.381) % 1) * 0.62 - 0.31, (i * 0.271) % 1]);
    this.goma = chubasquero(this.puestoBarniz);
    this.comidas = Object.fromEntries(['bocadillo', 'galleta', 'gel', 'bizcocho', 'filete', 'cachopo', 'huevos', 'pota'].map((n) => [n, this.#suelta(hacer(n === 'cachopo' ? 'cachopoEnMano' : n))]));
    this.mosca = this.#suelta(hacer('mosca'));
    this.susto = hacer('susto', this.puestoBarniz);
    this.lengua = hacer('lengua', this.puestoBarniz);
    this.flash = this.#suelta(new T.Mesh(new T.SphereGeometry(0.16, 14, 10), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false })));

    // La gente
    const persona = (nombre, vestido) => { const p = new Persona(this.barniz, vestido); this.#personas[nombre] = p; this.#suelta(p.grupo); return p; };
    persona('guela', { mujer: true, ropa: '#5b6472', bajo: '#3c4250', gafas: 'ver' });
    this.ofrece = hacer('bocadillo');
    this.ofrece.position.set(0.03, -0.42, 0.28);
    this.#personas.guela.brazos[0].add(this.ofrece);
    persona('agente', { gorro: 'tricornio', ropa: '#5f8a4a', bajo: '#33502c', pelo: '#3a2618' }).coger(1, TRASTOS.pistola(), this.barniz);
    persona('motorista', { gorro: 'tricornio', ropa: '#5f8a4a', bajo: '#33502c', pelo: '#3a2618', gafas: 'sol' }).sentar(true);
    persona('andarina', { mujer: true, ropa: '#a8324a', bajo: '#34558a' }).coger(1, TRASTOS.cesta(), this.barniz);
    persona('carretillero', { ropa: '#3f6fa8', bajo: '#4a4f45' });
    persona('comodo', { ropa: '#22a7a0', bajo: '#6d5b48' }).sentar(true);
    persona('piraguista', { ropa: '#e8742c', bajo: '#274060', pelo: '#5a3a22' });
    persona('medico', { gorro: 'nada', gafas: 'sol', ropa: '#f4f6f8', bajo: '#22262d', pelo: '#1d1712' }).coger(1, TRASTOS.maletin(), this.barniz);
    const control = persona('control', { mujer: true, saya: false, gorro: 'coleta', gafas: 'ver', ropa: '#7fd6c8', bajo: '#34558a', pelo: '#8a4a22' });
    control.coger(0, TRASTOS.tablilla(), this.barniz);
    control.coger(1, TRASTOS.bote(), this.barniz);
    this.jeringa = this.#suelta(hacer('jeringa'));
    const piragua = this.#malla([[esfera(0.24, 0.17, 1.9, 24, 30), tono('#d8342b')], [esfera(0.17, 0.09, 0.42, 18, 12), tono('#22262d'), en(0, 0.12, 0)], [esfera(0.245, 0.03, 1.91, 24, 30), tono('#fffdf6')]]);
    piragua.position.set(-0.3, 1.62, 0.1);
    this.#personas.piraguista.grupo.add(piragua);
    this.guajes = [persona('guaje', { ropa: '#ffc83d', bajo: '#34558a', pelo: '#5a3a22' }), persona('guaja', { mujer: true, saya: false, gorro: 'panuelo', ropa: '#ff7eb6', bajo: '#7a3b46' })];
    for (const g of this.guajes) g.grupo.scale.setScalar(0.62);
    const MINA = { gorro: 'minero', bajo: '#34455e', pelo: '#3a2618' };
    this.mineros = ['#3f6fa8', '#8a8f98', '#3f6fa8', '#6d7580'].map((ropa, i) => persona(`minero${i}`, { ...MINA, ropa, ...(i === 2 && { mujer: true, saya: false, gorro: 'minera' }) }));
    this.ruedas = Array.from({ length: 7 }, () => this.#suelta(this.#malla([[new T.TorusGeometry(0.3, 0.12, 10, 24), LADRILLO[0]]])));
    this.humo = this.#muchos(new T.SphereGeometry(0.3, 10, 8), '#4a4d55', 26, { transparent: true, opacity: 0.35, depthWrite: false });
    this.lumbre = this.#muchos(new T.ConeGeometry(0.09, 0.34, 7), '#ff8a1e', 8);
    this.pancarta = this.#letrero(2.6, 0.65);
    this.pancarta.pintar('LA CUENCA NUN SE RINDE');
    this.balas = {
      balon: this.#suelta(this.#malla([[esfera(0.13, 0.13, 0.13, 22, 16), (p) => (Math.sin(p.x * 48) * Math.sin(p.y * 48) * Math.sin(p.z * 48) > 0.22 ? LADRILLO[0] : LADRILLO[2])]])),
      piedra: this.#suelta(this.#malla([[new T.DodecahedronGeometry(0.05).toNonIndexed(), tono('#8f98a3')]].map(([g, c]) => { g.setIndex([...Array(g.attributes.position.count).keys()]); return [g, c]; }))),
      globo: this.#suelta(this.#malla([[esfera(0.085, 0.1, 0.085, 18, 14), COLORES[2]]])),
    };
    this.salpica = this.#muchos(new T.SphereGeometry(0.022, 8, 6), '#8fd3ff', 30);
    this.carteles = [0, 1, 2].map(() => this.#letrero(1.15, 0.58, true));

    // Las aves: las que esperan y la que apunta
    this.buitres = [0, 1, 2].map(() => this.#ave());
    this.gaviota = this.#ave(true);
    this.pegote = this.#malla([[esfera(0.034, 0.012, 0.03, 14, 8), LADRILLO[2]], [esfera(0.014, 0.01, 0.045, 10, 8), LADRILLO[2], en(0.016, -0.004, -0.035)], [esfera(0.012, 0.008, 0.04, 10, 8), LADRILLO[2], en(-0.018, -0.006, -0.03)]], this.puestoBarniz);
    this.plasta = this.#suelta(new T.Mesh(new T.SphereGeometry(0.03, 10, 8), new T.MeshBasicMaterial({ color: '#fffdf6' })));

    this.tela = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: telarana(), transparent: true, side: T.DoubleSide, depthWrite: false }));
    this.arana = hacer('arana', this.puestoBarniz);

    // La pájara
    this.pajarinos = [0, 1, 2, 3].map(() => this.#suelta(hacer('pajarin')));
    this.estrellas = [0, 1, 2, 3, 4].map(() => this.#suelta(hacer('estrella')));
    // Quien la trae: el hombre del mazo, y el porrazo
    const mazo = persona('mazo', { ropa: '#b3261e', bajo: '#2f3b4a', pelo: '#3a2618' });
    mazo.grupo.scale.set(1.62, 1.35, 1.45);
    mazo.grupo.rotation.order = 'YXZ';
    mazo.coger(1, TRASTOS.mazo(), this.barniz);
    this.pum = this.#suelta(new T.Sprite(new T.SpriteMaterial({ map: porrazo(), transparent: true, depthTest: false })));
    this.cachopo = this.#suelta(hacer('cachopo'));
    this.alas = [1, -1].map((k) => { const m = hacer('alaCachopo'); m.position.set(0.3 * k, 0.05, 0); m.scale.x = k; this.cachopo.add(m); return m; });
    for (const m of this.alas) m.material = this.#dosCaras();

    this.confeti = this.#muchos(new T.PlaneGeometry(0.085, 0.055), '#ffffff', 60, { side: T.DoubleSide });
    for (let i = 0; i < 60; i += 1) this.confeti.setColorAt(i, COLORES[i % 5]);
    this.multas = this.#muchos(new T.PlaneGeometry(0.2, 0.28), '#fffdf6', 10, { side: T.DoubleSide });
    this.#papeles = Array.from({ length: 60 }, (_, i) => [((i * 0.618) % 1) * 2 - 1, (i * 0.381) % 1, ((i * 0.271) % 1) * 2 - 1]);
    this.#recoger();
  }

  // ---------- Para montarlo ----------

  #dosCaras() { return (this.doble ??= Object.assign(this.barniz.clone(), { side: T.DoubleSide })); }

  #malla(partes, material = this.barniz) {
    const m = new T.Mesh(ensamblar(partes), material);
    m.castShadow = m.receiveShadow = true;
    return m;
  }

  #suelta(cosa) {
    cosa.visible = false;
    this.grupo.add(cosa);
    return cosa;
  }

  #muchos(forma, color, cuantos, mas = {}) {
    const m = this.#suelta(new T.InstancedMesh(forma, new T.MeshBasicMaterial({ color, ...mas }), cuantos));
    m.frustumCulled = false;
    return m;
  }

  #letrero(ancho, alto, poste = false) {
    const g = this.#suelta(new T.Group());
    const textura = lamina(512, Math.round((512 * alto) / ancho), () => {});
    const cara = new T.Mesh(new T.PlaneGeometry(ancho, alto), new T.MeshLambertMaterial({ map: textura }));
    cara.position.set(0, 1.5, 0.025);
    const madera = [[new T.BoxGeometry(ancho + 0.04, alto + 0.04, 0.03), tono('#b98247'), en(0, 1.5, 0)]];
    if (poste) madera.push(palo([0, 0, -0.03], [0, 1.4, -0.03], 0.04, 0.035, tono('#8a6430')));
    g.add(this.#malla(madera), cara);
    g.pintar = (texto) => {
      const { width, height } = textura.image;
      pintarTabla(textura.image.getContext('2d'), width, height, texto);
      textura.needsUpdate = true;
    };
    return g;
  }

  #ave(gaviota = false) {
    const g = this.#suelta(new T.Group());
    // La gaviota es la misma, de blanco y con las puntas negras. El pico y los ojos, los suyos
    const de = (partes, blancas) => (gaviota ? partes.map(([f, c, m], i) => [f, blancas(i) ? tono(blancas(i)) : c, m]) : partes);
    const cuerpo = this.#malla(de(TRASTOS.buitre(), (i) => (i < 3 || i > 8 ? '#fffdf6' : null)));
    g.alas = [1, -1].map((k) => { const m = this.#malla(de(TRASTOS.alaBuitre(), (i) => (i ? '#33373f' : '#c3ccd6'))); const eje = new T.Group(); eje.scale.x = k; eje.add(m); m.material = this.#dosCaras(); eje.hoja = m; return eje; });
    g.add(cuerpo, ...g.alas);
    return g;
  }

  // ---------- En cada imagen ----------

  /**
   * @param ciclista el muñeco, ya movido y colocado
   * @param datos {{ bromas, recorrido, rodado, velocidad, cuesta }} bromas: las cuentas; cuesta: la pendiente, en radianes
   */
  mover(dt, ciclista, datos) {
    this.#reloj += dt;
    if (this.#ciclista !== ciclista) this.vestir(ciclista);
    this.#recoger();
    const { sorpresas, excesos, pajara } = datos.bromas;
    ciclista.grupo.updateMatrixWorld(true);
    this.sitioCabeza = ciclista.cabeza.localToWorld(CORONILLA.clone());
    for (const [nombre, h] of Object.entries(sorpresas.hay)) this[`_${nombre}`]?.(h, datos, dt);
    for (const [nombre, h] of Object.entries(excesos.hay)) this[`_${nombre === 'radar' ? 'cajaRadar' : nombre}`](h, datos, dt);
    if (pajara.fuerza > 0) this.#moverPajara(pajara.fuerza, datos, dt);
  }

  /** Lo que va pegado al muñeco se cambia de uno a otro. */
  vestir(ciclista) {
    this.#ciclista = ciclista;
    ciclista.tronco.add(this.goma.tronco);
    ciclista.lados.forEach((l, i) => { l.brazo.add(this.goma.brazos[i][0]); l.antebrazo.add(this.goma.brazos[i][1]); });
    ciclista.cabeza.add(this.susto, this.lengua, this.pegote, this.arana);
    this.pegote.position.set(0.02, 0.112, -0.02);
    this.arana.position.set(0.05, -0.1, -0.13);
    ciclista.bici.add(this.tela);
  }

  #recoger() {
    for (const o of this.grupo.children) o.visible = false;
    for (const o of this.puesto) o.visible = false;
  }

  /** Lo que lleva pegado el muñeco. */
  get puesto() { return [this.susto, this.lengua, this.pegote, this.arana, this.tela, this.goma.tronco, ...this.goma.brazos.flat()]; }

  /** Mirando desde sus ojos, lo de la cabeza estorba, y la comida taparía la carretera. */
  quitarDeLaCara() {
    for (const o of [this.susto, this.lengua, this.pegote, this.arana]) o.visible = false;
    for (const c of Object.values(this.comidas)) if (c.visible) { c.scale.multiplyScalar(0.45); c.position.y -= 0.14; }
  }

  /** Pone algo en ese metro del recorrido, a «lado» metros a la derecha del ciclista, mirando hacia delante o girado. */
  #poner(cosa, { recorrido }, m, lado, alto = 0, giro = 0) {
    cosa.visible = m > 0 && m < recorrido.largo;
    if (!cosa.visible) return;
    cosa.position.set(...recorrido.junto(m, lado, alto));
    cosa.rotation.y = recorrido.punto(m).rumbo + giro;
  }

  /** Lo cuelga del ciclista: [x, y, z] desde donde pisa la bici. */
  #junto(cosa, x, y, z, giro = 0) {
    const { grupo } = this.#ciclista;
    cosa.visible = true;
    cosa.position.set(x, y, z).applyQuaternion(this.#q.setFromAxisAngle(V(0, 1, 0), grupo.rotation.y)).add(grupo.position);
    cosa.rotation.y = grupo.rotation.y + giro;
  }

  // ---------- Al azar. Se llaman como en Sorpresas.hay ----------

  _nube({ lleva: t }) {
    const { nube } = this.#cosas;
    const cerca = estancia(t, NUBE.llega, NUBE.seVa, 4);
    if (cerca > 0) {
      const s = this.#reloj;
      // Llega por detrás, y se marcha por delante, tan contenta
      const lejos = t < NUBE.seVa ? -7 * (1 - cerca) : 9 * (1 - cerca);
      this.#junto(nube, 0.1 * Math.sin(s * 1.1), 2.85 + 0.05 * Math.sin(s * 2) + 1.5 * (1 - cerca), 0.05 + lejos);
      nube.scale.setScalar(0.85 + 0.03 * Math.sin(s * 4));
      const llueve = t > NUBE.llega && t < NUBE.escampa;
      this.lluvia.visible = llueve;
      if (llueve) {
        this.gotas.forEach(([x, z, fase], i) => {
          const cae = (fase + s * 1.7) % 1;
          this.lluvia.setMatrixAt(i, this.#m.makeTranslation(x * 0.8, 2.65 - 2.6 * cae, z));
        });
        this.lluvia.instanceMatrix.needsUpdate = true;
        this.#junto(this.lluvia, 0, 0, 0);
      }
    }
    // El chubasquero se pone de abajo arriba, y se guarda cuando ya da igual
    const puesto = suave(NUBE.saca, NUBE.puesto, t) * (1 - suave(NUBE.guarda - 1, NUBE.guarda, t));
    if (puesto <= 0) return;
    const { tronco, brazos } = this.goma;
    tronco.visible = true;
    tronco.scale.set(1, Math.max(0.01, puesto), 1);
    for (const [manga, puno] of brazos) {
      manga.visible = puesto > 0.35;
      puno.visible = puesto > 0.7;
    }
  }

  _trasgu({ lleva: t }) {
    const { trasgu } = this.#cosas;
    const sube = suave(0, MONTADO.sube, t);
    const baja = suave(MONTADO.baja, MONTADO.fin, t);
    const s = this.#reloj;
    const bote = 0.03 * Math.abs(Math.sin(s * 6));
    const fuera = Math.max(1 - sube, baja);
    this.#junto(trasgu, -1.3 * fuera, 0.95 * (1 - fuera) + 0.9 * Math.sin(Math.PI * fuera) + bote, -0.47 - 0.6 * fuera);
    trasgu.rotation.y += 6.28 * baja;
    // Un ratín agarrado, y otro saludando a los de atrás
    const saluda = Math.sin(s * 0.55) > 0;
    this.manitas[0].rotation.set(saluda ? 0 : 1.3, 0, saluda ? -0.6 + 0.5 * Math.sin(s * 9) : 0);
    this.manitas[1].rotation.set(saluda ? 0.4 : 1.3, 0, 0);
    if (saluda) trasgu.rotation.y += 2.6 * suave(0, 0.3, Math.sin(s * 0.55));
  }

  _guela(h, datos, dt) {
    const { guela } = this.#personas;
    // De cara a la carretera, mirando a quien viene
    this.#poner(guela.grupo, datos, h.sitio, ORILLA + 0.15, 0, h.dado ? 1.0 : 2.45);
    guela.mover(dt, { habla: h.dicho > 0 && !h.dado, saluda: h.dado });
    if (!h.dado) guela.brazos[0].rotation.set(-0.95, 0.35, 0.1);
    this.ofrece.visible = !h.dado;
  }

  _bocadillo({ lleva: t, que }) {
    const comida = this.comidas[que];
    // Mordisco, mastica, mordisco
    const cuanto = estancia(t, 0.35, MORDISCOS - 0.8, 0.8);
    const muerde = Math.max(0, Math.sin((t - 0.6) * 1.9)) ** 0.6;
    const mano = [mezclar(-0.3, BOCA[0] - 0.08, muerde), mezclar(1.12, BOCA[1] - 0.06, muerde), mezclar(0.5, BOCA[2] + 0.02, muerde)];
    this.#ciclista.soltarMano(1, mano, cuanto);
    this.#ciclista.grupo.updateMatrixWorld(true);
    const { mano: hueso } = this.#ciclista.lados[1];
    // Sale del bolsillo creciendo, que ahí dentro no cabía
    comida.visible = t > 0.25 && t < MORDISCOS - 0.6;
    comida.position.copy(hueso.localToWorld(V(0.02, 0.05, 0.075)));
    comida.rotation.y = this.#ciclista.grupo.rotation.y + (que === 'bocadillo' ? 0.5 : 0.15);
    // Cada vez queda menos
    const queda = suave(0.2, 1.1, t) * (1 - 0.7 * suave(2, MORDISCOS - 1.5, t));
    comida.scale.set(queda, que === 'bocadillo' ? Math.min(1, queda * 3) : queda, que === 'bocadillo' ? Math.min(1, queda * 3) : queda);
  }

  _radar(h, datos, dt) {
    const { agente } = this.#personas;
    this.#poner(agente.grupo, datos, h.sitio, ORILLA + 0.2, 0, 2.8);
    agente.mover(dt, { habla: h.dicho > 0 });
    agente.brazos[1].rotation.x = h.dicho ? 0 : -0.75;
    if (h.foto !== undefined) this.#destello(h.lleva - h.foto, agente.grupo.localToWorld(V(-0.2, 1.35, 0.5)));
  }

  #destello(t, donde) {
    if (t < 0 || t > 0.3) return;
    this.flash.visible = true;
    this.flash.position.copy(donde);
    this.flash.scale.setScalar(1 + 9 * t);
    this.flash.material.opacity = 1 - t / 0.3;
  }

  _carteles({ puestos }, datos) {
    if (this.#serie !== puestos) {
      this.#serie = puestos;
      this.carteles.forEach((c, i) => c.pintar(puestos[i].texto));
    }
    this.carteles.forEach((c, i) => this.#poner(c, datos, puestos[i].sitio, ORILLA + 0.45, -0.05, Math.PI + 0.12));
  }

  _guajes(h, datos, dt) {
    const s = this.#reloj;
    const tirado = h.tira !== undefined;
    this.guajes.forEach((g, i) => {
      this.#poner(g.grupo, datos, h.sitio + 0.9 * i, ORILLA + 0.25 + 0.15 * i, 0, 2.2 - 0.3 * i);
      g.mover(dt, { habla: h.dicho > 0 && i === 0, saluda: tirado && i === 1 });
      if (h.dicho) g.grupo.position.y += 0.16 * Math.abs(Math.sin(s * 7 + i));
    });
    // El tiro sale de su mano y va a buscar el casco
    const vuela = tirado ? (h.lleva - h.tira) / VUELO : 0;
    if (tirado && vuela < 1) this.guajes[0].brazos[1].rotation.x = -2.4 * Math.sin(Math.PI * Math.min(1, vuela * 1.4));
    if (vuela >= 1) return;
    const bala = this.balas[h.tiro];
    bala.visible = true;
    const mano = this.guajes[0].grupo.localToWorld(V(-0.35, tirado ? 1.75 : 0.85, 0.3));
    bala.position.copy(mano).lerp(this.sitioCabeza, suave(0, 1, vuela) * 0.4 + vuela * 0.6);
    bala.position.y += 0.5 * Math.sin(Math.PI * vuela);
    bala.rotation.set(s * 9, s * 7, 0);
  }

  _golpe({ lleva: t, tiro }) {
    const [x, z] = [0.5, -0.2];
    const { cabeza } = this.#ciclista;
    // La cabeza se le va del golpe, y vuelve
    cabeza.rotation.z += 0.45 * Math.exp(-t * 3) * Math.cos(t * 11);
    if (tiro !== 'globo') {
      if (t < 1.3) {
        const bala = this.balas[tiro];
        bala.visible = true;
        bala.position.copy(this.sitioCabeza).add(V(x * t * 3, 2.4 * t - 4.9 * t * t, z * t * 3).applyAxisAngle(V(0, 1, 0), this.#ciclista.grupo.rotation.y));
      }
      if (t < 3.2) this.#corona(this.estrellas, t, 0.27, 1 - suave(2.6, 3.2, t));
      return;
    }
    if (t > 1.2) return;
    this.salpica.visible = true;
    for (let i = 0; i < 30; i += 1) {
      const a = i * 2.4;
      const f = 0.6 + ((i * 7) % 5) * 0.28;
      this.salpica.setMatrixAt(i, this.#m.makeTranslation(Math.cos(a) * f * t, f * 1.7 * t - 4.9 * t * t, Math.sin(a) * f * t));
    }
    this.salpica.instanceMatrix.needsUpdate = true;
    this.salpica.position.copy(this.sitioCabeza);
  }

  _piquete(h, datos, dt) {
    const s = this.#reloj;
    const abre = h.abre === undefined ? 0 : suave(0, 2.4, h.lleva - h.abre);
    // Dos a cada lado; los de la izquierda, en el otro borde
    this.mineros.forEach((p, i) => {
      const derecha = i % 2 === 0;
      this.#poner(p.grupo, datos, h.sitio + (i > 1 ? 1.5 : -0.4), derecha ? ORILLA + 0.2 : -5.4, 0, derecha ? 2.4 : -2.4);
      p.mover(dt, { saluda: abre > 0.5, habla: abre > 0 && i === 0 });
    });
    // Los neumáticos cortan el carril hasta que lo ven venir: entonces ruedan a la orilla
    this.ruedas.forEach((r, i) => {
      const [antes, despues] = [-1.1 + i * 0.38, i < 4 ? 1.75 + 0.12 * (i % 2) : -5.35];
      const lado = mezclar(antes, despues, abre);
      this.#poner(r, datos, h.sitio + 3 + 0.3 * (i % 2) + (i < 4 ? 0.7 * i * abre : 0.6 * (i - 4) * abre), lado, 0.42, Math.PI / 2);
      r.rotation.order = 'YXZ';
      r.rotation.y += Math.PI / 2;
      r.rotation.z = -lado * 2.3;
    });
    this.#poner(this.pancarta, datos, h.sitio + 7, ORILLA + 1.15, 0, Math.PI + 0.2);
    // La hoguera va aparte, al otro lado, y no se cruza en el camino
    for (const [cosa, alto] of [[this.humo, 0.5], [this.lumbre, 0.1]]) this.#poner(cosa, datos, h.sitio + 9, -5.6, alto);
    for (let i = 0; i < 26; i += 1) {
      const t = (i / 26 + s * 0.16) % 1;
      const k = 0.4 + 1.9 * t;
      this.humo.setMatrixAt(i, this.#m.makeScale(k, k, k).setPosition(0.25 * Math.sin(i * 2.4 + t * 3) - 0.9 * t, 4.2 * t, 0.25 * Math.cos(i * 2.4)));
    }
    for (let i = 0; i < 8; i += 1) {
      const k = 0.7 + 0.5 * Math.abs(Math.sin(s * 9 + i * 1.7));
      this.lumbre.setMatrixAt(i, this.#m.makeScale(1, k, 1).setPosition(0.22 * Math.sin(i * 0.785), 0.15 * k, 0.22 * Math.cos(i * 0.785)));
    }
    this.humo.instanceMatrix.needsUpdate = this.lumbre.instanceMatrix.needsUpdate = true;
  }

  /** Va por la orilla en el mismo sentido, y el ciclista lo pasa o lo deja irse según lo que ande. */
  #andando(persona, t, datos, dt, { desde, hasta, dura, lado = 1.35, habla }) {
    const delante = mezclar(desde, hasta, t / dura);
    this.#poner(persona.grupo, datos, datos.rodado + delante, lado);
    persona.mover(dt, { anda: Math.min(2.6, Math.max(0.6, datos.velocidad + (hasta - desde) / dura)), habla });
    return delante;
  }

  _piragua({ lleva: t }, datos, dt) { this.#andando(this.#personas.piraguista, t, datos, dt, { desde: 34, hasta: -20, dura: 24, lado: ORILLA + 0.35 }); }

  _caca({ lleva: t }) {
    const pasa = (t - CACA_CAE + 0.5) * 6.5;
    if (Math.abs(pasa) < 30) {
      this.#junto(this.gaviota, 0.25, 3.0 + 0.012 * pasa * pasa, pasa);
      this.gaviota.scale.setScalar(0.6);
      this.#aletear(this.gaviota, 7);
    }
    const cae = limitar((t - CACA_CAE + 0.5) / 0.5, 0, 1);
    this.plasta.visible = cae > 0 && cae < 1;
    if (this.plasta.visible) this.plasta.position.copy(this.sitioCabeza).y += (1 - cae * cae) * 1.25;
    this.pegote.visible = t > CACA_CAE;
    if (this.pegote.visible) this.pegote.scale.setScalar(1.7 * suave(CACA_CAE, CACA_CAE + 0.12, t) * (1 - suave(23, 25, t)) + 0.001);
  }

  #aletear(ave, ritmo) {
    const bate = 0.5 * Math.sin(this.#reloj * ritmo);
    for (const eje of ave.alas) eje.hoja.rotation.z = 0.1 + bate;
  }

  _cima({ lleva: t }) {
    const arriba = estancia(t, 0.5, CELEBRA - 0.9, 0.9);
    const s = this.#reloj;
    for (const [i, k] of [[0, 1], [1, -1]]) this.#ciclista.soltarMano(i, [(0.5 + 0.06 * Math.sin(s * 8)) * k, 1.78 + 0.05 * Math.sin(s * 8 + i), 0.12], arriba);
    this.#ciclista.cabeza.rotation.x -= 0.3 * arriba;
    this.confeti.visible = true;
    this.#junto(this.confeti, 0, 0, 0);
    for (let i = 0; i < 60; i += 1) {
      const [x, y, z] = this.#papeles[i];
      const alto = 3.4 + y * 1.3 - 0.8 * t;
      this.#m.makeRotationFromEuler(new T.Euler(s * 5 + i, i, s * 3 + i)).setPosition(x * 1.3 + 0.1 * Math.sin(s * 3 + i), Math.max(-1, alto), z * 1.6 + 0.6);
      this.confeti.setMatrixAt(i, this.#m);
    }
    this.confeti.instanceMatrix.needsUpdate = true;
  }

  /** Donde se clavan las agujas: detrás y a un lado, desde donde pisa la bici. */
  #clavar(t, cuando, [x, y, z]) {
    // Coge carrerilla, y luego se queda clavada temblando
    const falta = cuando - t;
    const atras = falta > 0 ? 0.12 + 0.35 * suave(0, 0.5, falta) : 0;
    const tiembla = falta < 0 ? 0.12 * Math.exp(falta * 1.6) * Math.sin(t * 40) : 0;
    this.#junto(this.jeringa, x - atras * 0.7, y + atras * 0.35, z - atras * 0.8, 0.7);
    this.jeringa.rotation.x = 0.35 + tiembla;
  }

  _jeringa({ lleva: t }) {
    // Viene volando sola, a traición
    const lejos = 1 - suave(0.2, PINCHA.jeringa - 0.8, t);
    if (t < 7.5) this.#clavar(t, PINCHA.jeringa, [-0.15 - 0.9 * lejos, 0.98 + 0.5 * lejos + 0.1 * Math.sin(t * 5) * lejos, -0.36 - 3.6 * lejos]);
    this.#dolor(t - PINCHA.jeringa);
  }

  _medico({ lleva: t }, datos, dt) {
    const { medico } = this.#personas;
    const seVa = suave(PINCHA.medico + 1.5, 17, t);
    this.#poner(medico.grupo, datos, datos.rodado + mezclar(-9, -1.3, suave(0, 5, t)) - 14 * seVa, 0.95, 0, 0.45 * (1 - seVa));
    medico.mover(dt, { anda: datos.velocidad > 0.5 ? 2.4 : 0 });
    // Antes de pinchar mira a los lados
    medico.cabeza.rotation.y = 0.9 * Math.sin(t * 2.4) * suave(2, 3, t) * (1 - suave(6.5, 7, t));
    medico.brazos[0].rotation.x = -0.35;
    if (t > 3 && t < PINCHA.medico + 2.5) this.#clavar(t, PINCHA.medico, [-0.15, 0.98, -0.36]);
    this.#dolor(t - PINCHA.medico);
  }

  _ambulancia({ lleva: t }, datos) {
    const { ambulancia } = this.#cosas;
    const { llega, seVa, fin } = AMBULANCIA;
    const delante = mezclar(-45, 0.6, suave(0, llega, t)) + 0.25 * Math.sin(t) + 90 * limitar((t - seVa) / (fin - seVa), 0, 1) ** 2;
    this.#poner(ambulancia, datos, datos.rodado + delante, -3.35);
    ambulancia.rotation.x = -datos.cuesta;
    this.#azules(this.luces[3]);
    this.#azules(this.luces[4], Math.PI);
  }

  /** El respingo del pinchazo. */
  #dolor(t) {
    this.susto.visible = t > 0 && t < 3;
    if (t > 0) this.#ciclista.cabeza.rotation.x -= 0.5 * Math.exp(-t * 2) * Math.abs(Math.cos(t * 9));
  }

  _control({ lleva: t }, datos, dt) {
    const { control } = this.#personas;
    const { llega, dice, seVa, fin } = CONTROLA;
    const lejos = suave(seVa, fin, t);
    this.#poner(control.grupo, datos, datos.rodado + mezclar(-9, 0.75, suave(0, llega, t)) - 14 * lejos, 1.2, 0, -0.7 * suave(3, llega, t) * (1 - lejos));
    control.mover(dt, { anda: datos.velocidad > 0.5 ? 2.4 : 0 });
    // Ofrece el bote y, al recogerlo lleno, lo mira al trasluz
    const mira = suave(dice - 3, dice - 2, t) * (1 - lejos);
    control.brazos[1].rotation.x = mezclar(-0.35 - 0.12 * Math.sin(t * 6), -1.15, mira);
    control.cabeza.rotation.x = mezclar(control.cabeza.rotation.x, -0.25, mira);
  }

  // ---------- Despacio cuesta arriba. Se llaman como en Excesos.hay ----------

  _caracol({ lleva: t }, datos) {
    const { caracol } = this.#cosas;
    this.#poner(caracol, datos, datos.rodado + mezclar(-4.2, 9, t / 24), 0.95);
    caracol.scale.set(1.5, 1.5, 1.5 + 0.18 * Math.sin(t * 5));
    caracol.rotation.x = -datos.cuesta;
  }

  _telarana({ lleva: t }) {
    const crece = estancia(t, 4, 22, 2);
    this.tela.visible = this.arana.visible = crece > 0.01;
    // Del sillín a la rueda de atrás, y la araña, colgada del casco
    this.tela.position.set(0, 0.62, -0.5);
    this.tela.rotation.set(-0.12, Math.PI, 0.2);
    this.tela.scale.setScalar(0.62 * crece + 0.001);
    this.arana.scale.setScalar(0.9 * crece + 0.001);
    this.arana.rotation.z = 0.35 * Math.sin(t * 2.2);
  }

  _andarina({ lleva: t }, datos, dt) { this.#andando(this.#personas.andarina, t, datos, dt, { desde: -5, hasta: 16, dura: 22, habla: t > 5 && t < 9 }); }

  _carretilla({ lleva: t }, datos, dt) {
    const delante = this.#andando(this.#personas.carretillero, t, datos, dt, { desde: -6, hasta: 17, dura: 20, habla: false });
    for (const b of this.#personas.carretillero.brazos) b.rotation.x = 0;
    this.#poner(this.#cosas.carretilla, datos, datos.rodado + delante, 1.35);
    this.#cosas.carretilla.rotation.x = -datos.cuesta;
  }

  _buitres({ lleva: t }, datos) {
    const llegan = estancia(t, 5, 26, 4);
    this.buitres.forEach((b, i) => {
      const a = this.#reloj * 0.75 + i * 2.094;
      this.#junto(b, Math.sin(a) * 2.3, mezclar(8, 3.5, llegan) + 0.3 * Math.sin(a * 2 + i) + Math.tan(datos.cuesta) * 4.5, 4.5 + Math.cos(a) * 2.3, a + Math.PI / 2);
      b.rotation.order = 'YXZ';
      b.rotation.z = -0.35;
      b.scale.setScalar(0.8);
      this.#aletear(b, i % 2 ? 2.1 : 1.6);
    });
  }

  _sofa(h, datos, dt) {
    const m = h.sitio + 14;
    this.#poner(this.#cosas.sofa, datos, m, ORILLA + 0.75, 0, 2.2);
    const { comodo } = this.#personas;
    this.#poner(comodo.grupo, datos, m, ORILLA + 0.75, -0.36, 2.2);
    comodo.grupo.position.add(V(0.36, 0, 0.12).applyAxisAngle(V(0, 1, 0), comodo.grupo.rotation.y));
    comodo.mover(dt, { habla: h.dicho && h.lleva < 10, saluda: h.lleva < 4 });
  }

  // ---------- Deprisa cuesta abajo ----------

  _mosca({ lleva: t }) {
    const dentro = 3;
    if (t < dentro) {
      const cerca = suave(dentro - 0.5, dentro, t);
      const r = mezclar(0.42 + 0.06 * Math.sin(t * 9), 0, cerca);
      const boca = this.#ciclista.cabeza.localToWorld(V(0, -0.07, 0.1));
      this.mosca.visible = true;
      this.mosca.position.copy(boca).add(V(Math.cos(t * 7) * r, (0.14 + 0.12 * Math.sin(t * 11)) * (1 - cerca), Math.sin(t * 7) * r));
      this.mosca.rotation.y = -t * 7;
      // Manotazo al aire
      const da = Math.max(0, Math.sin(t * 6)) * estancia(t, 0.6, 2.3, 0.4);
      this.#ciclista.soltarMano(0, [0.36 + 0.14 * Math.sin(t * 14), 1.55, 0.42], da);
    }
    this.susto.visible = t > 1 && t < 6;
    this.lengua.visible = t > 3.6 && t < 5.6;
    if (t > dentro) this.#ciclista.cabeza.rotation.x += 0.22 * Math.abs(Math.sin(t * 10)) * (1 - suave(4.4, 5, t));
  }

  _cajaRadar(h, datos) {
    const m = h.sitio + LLEGA_RADAR;
    this.#poner(this.#cosas.radar, datos, m, ORILLA + 0.45, -0.05, Math.PI);
    if (datos.rodado > m - 6) h.salta ??= h.lleva;
    if (h.salta !== undefined) this.#destello(h.lleva - h.salta, this.#cosas.radar.localToWorld(V(-0.06, 1.77, 0.3)));
  }

  /** Llega por detrás, se pone al lado y, al acabar, tira para adelante. */
  #perseguir(h, datos) {
    const llega = suave(0, 7, h.lleva);
    const seVa = h.seVa === null ? 0 : (h.seVa / ADIOS) ** 2;
    return { delante: mezclar(-40, 1.9, llega) + 0.5 * Math.sin(h.lleva * 0.7) + 70 * seVa, lado: -2.5 + 0.12 * Math.sin(h.lleva * 1.1), m: datos.rodado };
  }

  #azules(luz, extra = 0) { luz.visible = Math.sin(this.#reloj * 14 + extra) > -0.2; }

  _moto(h, datos, dt) {
    const { delante, lado, m } = this.#perseguir(h, datos);
    const { moto } = this.#cosas;
    const { motorista } = this.#personas;
    this.#poner(moto, datos, m + delante, lado);
    this.#poner(motorista.grupo, datos, m + delante - 0.35, lado, 0.32);
    moto.rotation.x = -datos.cuesta;
    motorista.mover(dt, { habla: h.dicho && h.lleva < 11 });
    motorista.brazos[1].rotation.x = -0.35;
    if (!(h.dicho && h.lleva < 11)) motorista.brazos[0].rotation.x = -0.35;
    this.#azules(this.luces[0]);
  }

  _patinete(h, datos, dt) {
    const { delante, lado, m } = this.#perseguir(h, datos);
    const { patinete } = this.#cosas;
    const { motorista } = this.#personas;
    this.#poner(patinete, datos, m + delante, lado);
    this.#poner(motorista.grupo, datos, m + delante - 0.12, lado, 0.15);
    motorista.sentar(false);
    // A esa velocidad, tiembla todo
    patinete.position.y += 0.015 * Math.sin(this.#reloj * 47);
    motorista.grupo.position.y += 0.02 * Math.sin(this.#reloj * 41);
    motorista.mover(dt, { habla: false });
    for (const b of motorista.brazos) b.rotation.x = -0.12;
    this.#azules(this.luces[1]);
  }

  _helicoptero(h) {
    const { helicoptero } = this.#cosas;
    const llega = suave(0, 6, h.lleva);
    const seVa = h.seVa === null ? 0 : (h.seVa / ADIOS) ** 2;
    const s = this.#reloj;
    this.#junto(helicoptero, 1.6 + 0.4 * Math.sin(s * 0.6), mezclar(16, 4.6, llega) + 14 * seVa + 0.2 * Math.sin(s * 1.3), mezclar(-6, 9, llega) + 30 * seVa, 0.45 + 0.12 * Math.sin(s * 0.5));
    helicoptero.rotation.z = 0.08 * Math.sin(s * 0.9);
    this.helices.rotation.y = s * 31;
    this.#azules(this.luces[2], 1.5);
    // Las multas, planeando
    if (h.lleva < 8 || seVa > 0.6) return;
    this.multas.visible = true;
    this.#junto(this.multas, 0, 0, 0);
    for (let i = 0; i < 10; i += 1) {
      const t = (i / 10 + (h.lleva - 8) * 0.17) % 1;
      const [x, , z] = this.#papeles[i];
      this.#m.makeRotationFromEuler(new T.Euler(1.2 + 0.7 * Math.sin(s * 3 + i), s + i, 0.6 * Math.sin(s * 2.4 + i))).setPosition(1.4 + x * 1.6 + 0.5 * Math.sin(t * 9 + i), 4 - 4.6 * t, 8.5 - 9 * t + z * 1.4);
      if (h.lleva - 8 < i * 0.59 && t > (h.lleva - 8) * 0.17) this.#m.makeScale(0, 0, 0);
      this.multas.setMatrixAt(i, this.#m);
    }
    this.multas.instanceMatrix.needsUpdate = true;
  }

  _ovni(h) {
    const { ovni } = this.#cosas;
    const llega = suave(0, 5, h.lleva);
    const seVa = h.seVa === null ? 0 : (h.seVa / ADIOS) ** 3;
    const s = this.#reloj;
    const alto = mezclar(18, 3.9, llega) + 30 * seVa;
    this.#junto(ovni, 0.25 * Math.sin(s * 1.4), alto, 0.7 + 20 * seVa, s * 0.9);
    ovni.rotation.z = 0.12 * Math.sin(s * 1.7);
    ovni.scale.setScalar(0.72);
    const enciende = suave(5, 6, h.lleva) * (1 - Math.min(1, seVa * 40));
    this.rayo.visible = enciende > 0;
    this.rayo.scale.set(1, (alto / 0.72) * enciende + 0.01, 1);
    this.rayo.material.opacity = 0.24 + 0.06 * Math.sin(s * 9);
  }

  // ---------- La pájara ----------

  /** Unas cuantas cosas dando vueltas alrededor de la cabeza. */
  #corona(cosas, t, radio, cuanto, alto = 0.12, giro = 3.1) {
    cosas.forEach((c, i) => {
      const a = t * giro + (i / cosas.length) * Math.PI * 2;
      c.visible = cuanto > 0.02;
      c.position.copy(this.sitioCabeza).add(V(Math.sin(a) * radio, alto + 0.03 * Math.sin(t * 5 + i * 2), Math.cos(a) * radio));
      c.rotation.set(0, a + Math.PI / 2, 0);
      c.scale.setScalar(1.35 * cuanto + 0.001);
    });
  }

  /** Llega corriendo por detrás, se pone a tu izquierda, te suelta el mazazo y se queda atrás. @param mal segundos desde que da la pájara */
  #moverMazo(dt, mal) {
    if (mal > MAZO.fuera) return;
    const { grupo, brazos } = this.#personas.mazo;
    const vuelve = suave(MAZO.seVa, MAZO.seVa + 0.4, mal);
    const deCara = suave(0.75, 1.1, mal) * (1 - vuelve);
    this.#junto(grupo, 1.62, 0, mezclar(-7, 0.32, suave(0, 1, mal)) - 11 * suave(MAZO.seVa + 0.2, MAZO.fuera + 0.4, mal), -deCara * Math.PI / 2);
    this.#personas.mazo.mover(dt, { anda: mal < 1 ? 2.4 : 1.1 });
    // Lo levanta despacio y lo baja de golpe
    const arriba = suave(0.55, 1.35, mal) * (1 - suave(MAZO.da - 0.13, MAZO.da, mal) ** 2);
    const gira = mezclar(mezclar(-0.35, -1.12, suave(1, MAZO.da, mal)), -2.75, arriba) + 1.1 * vuelve;
    brazos.forEach((b, i) => { b.rotation.set(gira, 0, i ? 0 : -0.3); });
    grupo.rotation.x = 0.16 * suave(MAZO.da - 0.12, MAZO.da, mal) * (1 - vuelve) - 0.12 * arriba;
    const t = (mal - MAZO.da) / 0.95;
    this.pum.visible = t > 0 && t < 1;
    this.pum.position.copy(this.sitioCabeza).y += 0.62 + 0.15 * t;
    this.pum.scale.set(1.5, 1.05, 1).multiplyScalar(limitar(t * 9, 0.05, 1) * (1 + 0.12 * Math.sin(t * 25)) * (1 - suave(0.8, 1, t) * 0.95));
  }

  #moverPajara(cuanta, { bromas: { mal } }, dt) {
    const s = this.#reloj;
    this.#moverMazo(dt, mal);
    // Hasta el mazazo no se nota nada
    const fuerza = cuanta * suave(MAZO.da, MAZO.da + 0.35, mal);
    this.#corona(this.pajarinos, s, 0.4, fuerza, 0.13, 2.3);
    this.#corona(this.estrellas, s, 0.29, fuerza * suave(MAZO.da, 2.6, mal), 0.27, -3);
    this.lengua.visible = fuerza > 0.5;
    this.susto.visible = fuerza > 0.5;
    // Y al rato, la aparición, que se aleja según te acercas
    const ve = fuerza * suave(8, 10.5, mal);
    if (ve <= 0.02) return;
    this.#junto(this.cachopo, 0.55 + 0.2 * Math.sin(s * 0.7), 1.95 + 0.12 * Math.sin(s * 1.6), 3.4 + 0.7 * Math.sin(s * 0.45), 0.25 * Math.sin(s * 0.8));
    this.cachopo.rotation.x = -0.75;
    this.cachopo.scale.setScalar(ve);
    this.alas.forEach((a) => { a.rotation.z = 0.35 * Math.sin(s * 8) * Math.sign(a.scale.x); });
  }

  /** Si algo grande va por el otro carril, que taparía a la cámara de ese lado. */
  get porLaIzquierda() { return this.#personas.mazo.grupo.visible || ['ambulancia', 'moto', 'patinete'].some((n) => this.#cosas[n].visible); }

  // ---------- Para la viñeta ----------

  /** Dónde está la cabeza de quien habla, en el mundo, o null si ya no está. */
  cabezaDe(quien) {
    const { guela, agente, andarina, carretillero, comodo, piraguista, guaje, motorista, minero0, medico, control } = this.#personas;
    const gente = { guela, agente, andarina, carretilla: carretillero, sofa: comodo, piragua: piraguista, guajes: guaje, moto: motorista, patinete: motorista, piquete: minero0, medico, control };
    if (gente[quien]) return gente[quien].grupo.visible ? gente[quien].grupo.localToWorld(V(0, 1.98, 0)) : null;
    const alto = { ambulancia: 2.4, trasgu: 0.6, caracol: 0.62, radar: 2.05, helicoptero: 0.95, ovni: 0.65 }[quien];
    const cosa = this.#cosas[quien];
    return cosa?.visible ? cosa.localToWorld(V(0, alto, 0)) : null;
  }
}
