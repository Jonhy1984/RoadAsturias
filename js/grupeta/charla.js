// Una charla con la grupeta: quién habla, cuándo te toca a ti y qué pasa si pulsas un botón. Sin pantalla.
// Va en vueltas: hablan ellos, te escucha a ti, y vuelta a empezar. Pulsar un botón corta la vuelta y empieza otra.
const SILENCIOS = 3; // por teléfono, las veces que se queda sin respuesta antes de preguntar si sigues ahí
const FALLOS = 3; // los que se aguantan seguidos antes de dejarlo
const RESPIRO = { charla: 600, escucha: 5000, solo: 3500 }; // milisegundos entre una vuelta y otra
const TARDE = 260; // y entre que acaban de hablar y se abre el micro: que no se oigan a sí mismos
const CORTE = Symbol('corte');

export class Charla {
  /** 'nada' | 'pensando' | 'hablando' | 'escuchando' | 'callados' (lo has pedido tú) | 'esperando' (un cruce, una pausa) | 'dormida' (no contestas) */
  estado = 'nada';
  quienes = [];
  /** Lo último que se ha dicho: { quien, texto }. quien es 'yo' si has sido tú. */
  dicho = null;
  /** Lo que te va entendiendo mientras hablas. */
  oyendo = '';
  /** Todo lo que se ha dicho: [{ quien, texto }]. */
  historia = [];
  /** Lo que ha fallado, para contarlo, o ''. */
  aviso = '';
  /** Repitiendo despacio: los subtítulos salen aunque estén quitados. */
  despacio = false;
  /** El que se está oyendo ahora mismo, o null. */
  get habla() { return this.estado === 'hablando' ? this.dicho?.quien : null; }
  get viva() { return this.estado !== 'nada'; }

  #cerebro;
  #voz;
  #oido;
  #alCambiar;
  #registrar;
  #contexto;
  #cuaderno;
  #respiro;
  #paso = new AbortController();
  #orden = null; // lo que ha pedido un botón, para la vuelta siguiente
  #callados = false;
  #frenada = false;
  #soloEscucha = false;
  #porTelefono = true;
  #sinMicro = false;
  #despierta = [];
  #vez = 0;

  /**
   * @param voz una Voz, oido un Oido
   * @param contexto () => ({ donde, pueblo }), por dónde se va
   * @param cuaderno () => el cuaderno de quien habla
   * @param respiro los de RESPIRO, más cortos en las pruebas
   */
  constructor({ voz, oido, alCambiar = () => {}, registrar = () => {}, contexto = () => ({}), cuaderno, respiro = RESPIRO }) {
    this.#respiro = respiro;
    this.#voz = voz;
    this.#oido = oido;
    this.#alCambiar = alCambiar;
    this.#registrar = registrar;
    this.#contexto = contexto;
    this.#cuaderno = cuaderno;
  }

  /** @param cerebro un DeMentira o un Claude. porTelefono: si no se está rodando */
  empezar({ cerebro, quienes, nombre, porTelefono = true }) {
    this.acabar();
    Object.assign(this, { quienes, dicho: null, oyendo: '', historia: [], aviso: '' });
    this.#cerebro = cerebro;
    this.#porTelefono = porTelefono;
    this.#callados = this.#frenada = this.#soloEscucha = this.#sinMicro = false;
    this.#orden = null;
    this.#vez += 1;
    cerebro.empezar({ quienes, nombre, cuaderno: this.#cuaderno() });
    this.#vivir(this.#vez);
  }

  acabar() {
    if (!this.viva) return;
    this.#vez += 1;
    this.#cortar();
    this.#poner('nada');
  }

  // ---------- Los botones ----------

  /** «¿Cómo se dice?»: escucha en español. */
  comoSeDice() { this.#mandar({ tipo: 'palabra' }); }
  /** «No te pillé»: lo último, otra vez, despacio y con subtítulos. */
  noTePille() { if (this.historia.some((h) => h.quien !== 'yo')) this.#mandar({ tipo: 'repetir' }); }
  /** Lo que has escrito en vez de decirlo. */
  escribir(texto) { if (texto.trim()) this.#mandar({ tipo: 'respuesta', texto: texto.trim() }); }
  callar(si) {
    this.#callados = si;
    this.#cortar();
  }
  /** «Sigo aquí» */
  seguir() { this.#mandar({ tipo: 'silencio' }); }
  get callados() { return this.#callados; }

  // ---------- Lo que manda la bici ----------

  /** En las series no se te pregunta nada. Si te pilla con el micro abierto, se cierra. */
  set soloEscucha(si) {
    if (si === this.#soloEscucha) return;
    this.#soloEscucha = si;
    if (si && this.estado === 'escuchando') this.#cortar();
  }
  get soloEscucha() { return this.#soloEscucha; }
  /** Un cruce, una pausa u otro que está hablando: acaban la frase y esperan. */
  set frenada(si) {
    if (si === this.#frenada) return;
    this.#frenada = si;
    if (si && this.estado === 'escuchando') this.#cortar();
    this.#avisar();
  }

  // ---------- Por dentro ----------

  #mandar(orden) {
    if (!this.viva) return;
    this.#orden = orden;
    this.#callados = false;
    this.#cortar();
  }

  #cortar() {
    // Si te corta a media frase, lo dicho no se pierde: se mira al colgar
    if (this.oyendo && this.idioma === 'en-GB') this.#apuntar('yo', this.oyendo);
    this.oyendo = '';
    this.#paso.abort(CORTE);
    this.#paso = new AbortController();
    this.#avisar();
  }

  #avisar() { for (const despertar of this.#despierta.splice(0)) despertar(); }

  #poner(estado) {
    this.estado = estado;
    this.#alCambiar();
  }

  #apuntar(quien, texto) {
    this.dicho = { quien, texto };
    this.historia.push(this.dicho);
  }

  #dormir(ms, signal) {
    return new Promise((listo, fallo) => {
      if (signal.aborted) { fallo(signal.reason); return; }
      const reloj = setTimeout(listo, ms);
      signal.addEventListener('abort', () => { clearTimeout(reloj); fallo(signal.reason); }, { once: true });
    });
  }

  /** Espera mientras estén callados o frenados. */
  async #puerta(signal) {
    while (this.#callados || this.#frenada) {
      signal.throwIfAborted();
      this.#poner(this.#callados ? 'callados' : 'esperando');
      await new Promise((listo) => { this.#despierta.push(listo); });
    }
    signal.throwIfAborted();
  }

  async #vivir(vez) {
    let suceso = { tipo: 'saludo' };
    let [silencios, fallos] = [0, 0];
    while (vez === this.#vez) {
      const { signal } = this.#paso;
      let dichas = this.historia.length;
      try {
        const orden = this.#orden;
        this.#orden = null;
        await this.#puerta(signal);
        if (orden?.tipo === 'repetir') {
          await this.#repetir(signal);
          suceso = null;
        } else if (orden?.tipo === 'palabra') {
          suceso = await this.#preguntarPalabra(signal);
        } else if (orden) {
          if (orden.tipo === 'respuesta') this.#apuntar('yo', orden.texto);
          suceso = orden;
        }
        if (suceso) {
          if (suceso.tipo === 'silencio' && this.#soloEscucha) suceso = { tipo: 'escucha' };
          dichas = this.historia.length;
          await this.#hablan(suceso, signal);
          fallos = 0;
          this.aviso = this.#sinMicro ? this.aviso : '';
        }
        suceso = { tipo: 'silencio' };
        if (this.#soloEscucha || this.#frenada) { await this.#descansar(this.#respiro.escucha, signal); continue; }
        const texto = await this.#escuchar('en-GB', signal);
        if (texto) {
          this.#apuntar('yo', texto);
          silencios = 0;
          suceso = { tipo: 'respuesta', texto };
          continue;
        }
        silencios += 1;
        // Por teléfono no se sigue hablando solo sin fin: cuesta dinero y no hay nadie
        if (this.#porTelefono && silencios >= SILENCIOS) {
          silencios = 0;
          this.#poner('dormida');
          await new Promise((listo, fallo) => { signal.addEventListener('abort', () => fallo(signal.reason), { once: true }); });
        }
        await this.#descansar(silencios > 1 ? this.#respiro.solo : this.#respiro.charla, signal);
      } catch (error) {
        if (vez !== this.#vez) return;
        this.despacio = false;
        // Si ya le habían empezado a contestar, no se le contesta otra vez a lo mismo
        if (!suceso || this.historia.length > dichas) suceso = { tipo: 'silencio' };
        if (error === CORTE) continue;
        fallos += 1;
        this.#registrar(`Grupeta: ${error.name}: ${error.message}`);
        this.aviso = `${error.message}.`;
        if (fallos >= FALLOS || ['clave', 'saldo'].includes(error.motivo)) {
          this.aviso += ' Lo dejamos aquí.';
          this.acabar();
          return;
        }
        this.#poner('esperando');
        await this.#dormir(3000 * fallos, this.#paso.signal).catch(() => {});
      }
    }
  }

  async #descansar(ms, signal) {
    this.#poner('esperando');
    await this.#dormir(ms, signal);
  }

  /** Las frases se van pidiendo mientras se dicen, para no esperar a tenerlas todas. */
  async #hablan(suceso, signal) {
    this.#poner('pensando');
    const frases = this.#cerebro.seguir({ quienes: this.quienes, suceso, cuaderno: this.#cuaderno(), contexto: this.#contexto(), escucha: this.#soloEscucha, signal });
    for await (const frase of frases) {
      await this.#puerta(signal);
      this.#apuntar(frase.quien, frase.texto);
      this.#poner('hablando');
      await this.#voz.decir(frase, { signal });
      this.#poner('pensando');
    }
  }

  async #repetir(signal) {
    const hasta = this.historia.findLastIndex((h) => h.quien !== 'yo');
    const desde = this.historia.slice(0, hasta).findLastIndex((h) => h.quien === 'yo') + 1;
    this.despacio = true;
    // Como mucho las dos últimas: repetir un cuarto de hora no ayuda
    for (const frase of this.historia.slice(Math.max(desde, hasta - 1), hasta + 1)) {
      this.dicho = frase;
      this.#poner('hablando');
      await this.#voz.decir(frase, { signal, lento: true });
    }
    this.despacio = false;
  }

  async #preguntarPalabra(signal) {
    const texto = await this.#escuchar('es-ES', signal);
    if (!texto) return null;
    this.#apuntar('yo', `¿Cómo se dice «${texto}»?`);
    return { tipo: 'palabra', texto };
  }

  /** En qué idioma te está escuchando. */
  idioma = 'en-GB';

  async #escuchar(idioma, signal) {
    this.oyendo = '';
    this.idioma = idioma;
    if (this.#sinMicro) {
      // Sin micro se puede escribir: se espera un rato y siguen ellos
      this.#poner('escuchando');
      await this.#dormir(15000, signal);
      return '';
    }
    await this.#dormir(TARDE, signal);
    this.#poner('escuchando');
    try {
      return await this.#oido.escuchar({ idioma, signal, espera: idioma === 'es-ES' ? 7000 : 9000, alOir: (texto) => { this.oyendo = texto; this.#alCambiar(); } });
    } catch (error) {
      if (error.name !== 'FalloOido') throw error;
      this.#registrar(`Micrófono: ${error.message}`);
      this.aviso = `${error.message}. Mientras tanto, ${this.#porTelefono ? 'escríbeles' : 'escucha y ya está'}.`;
      this.#sinMicro = error.motivo !== 'red';
      return '';
    } finally {
      this.oyendo = '';
    }
  }
}
