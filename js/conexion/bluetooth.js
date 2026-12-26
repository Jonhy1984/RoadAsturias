// Un aparato Bluetooth de verdad, a través de Chrome.
import { Aparato } from './aparato.js';
import { Mando } from './mando.js';

const LIMITE_CONEXION = 20000;
const INTENTOS_PRIMERA_VEZ = 3;
/** Si está conectado pero mudo este tiempo, se corta y se conecta otra vez. Si sigue mudo, se espera el doble, y así hasta el tope. */
const [MUDO, MUDO_TOPE] = [15000, 30000];
const RESPIRO = 1000; // entre cortar y volver a conectar
/** Pedaleando este tiempo sin que llegue cadencia, se pide también la fuente de reserva. */
const SIN_CADENCIA = 5000;

const esperar = (ms) => new Promise((listo) => setTimeout(listo, ms));

function conLimite(promesa, ms) {
  let reloj;
  const limite = new Promise((_, fallo) => {
    reloj = setTimeout(() => fallo(new Error(`sin respuesta en ${ms / 1000} segundos`)), ms);
  });
  return Promise.race([promesa, limite]).finally(() => clearTimeout(reloj));
}

export class AparatoBluetooth extends Aparato {
  #dispositivo = null;
  #turno = 0; // cambia al desconectar o elegir otro aparato, y así lo antiguo se descarta
  #enlazando = false;
  #prueba = null; // el intento de conexión en curso
  #aguante = MUDO; // lo que se le deja estar mudo
  #servidor = null;
  #conReserva = false;
  #cola = Promise.resolve();
  #mando = null;

  /** ¿Está obedeciendo el rodillo? */
  get mandando() { return this.estado === 'conectado' && Boolean(this.#mando?.activo); }

  /** Pide el mando del rodillo. Hasta que no se llama, el programa solo lee. */
  async tomarMando() {
    if (this.mandando) return;
    if (this.estado !== 'conectado') throw new Error('el rodillo no está conectado');
    this.#mando?.anular();
    const mando = new Mando({ encolar: this.#encolar, registrar: (texto) => this.registrar(texto) });
    this.#mando = mando;
    try {
      await conLimite(mando.tomar(this.#servidor), LIMITE_CONEXION);
      if (this.#mando !== mando) throw new Error('se ha cortado mientras tanto');
    } catch (error) {
      mando.anular();
      throw error;
    }
  }

  pedirVatios(vatios) { this.#mando?.pedir(vatios); }

  pedirPendiente(pendiente) { this.#mando?.pedirPendiente(pendiente); }

  async soltarMando(vatios) {
    const mando = this.#mando;
    this.#mando = null;
    await mando?.soltar(vatios);
    mando?.anular();
  }

  /** Con el rodillo conectado, las operaciones van de una en una: Chrome no admite dos a la vez. */
  #encolar = (hacer) => {
    const turno = this.#cola.then(hacer);
    this.#cola = turno.catch(() => {});
    return turno;
  };

  #olvidarMando() {
    this.#mando?.anular();
    this.#mando = null;
    this.#cola = Promise.resolve();
  }

  /** Abre la ventana de Chrome para elegir aparato. Tiene que venir de una pulsación. */
  async elegir({ todos = false } = {}) {
    const servicios = this.ficha.fuentes.map((f) => f.servicio);
    const dispositivo = await navigator.bluetooth.requestDevice(
      todos
        ? { acceptAllDevices: true, optionalServices: servicios }
        : {
            filters: this.ficha.filtros,
            ...(this.ficha.excluir && { exclusionFilters: this.ficha.excluir }),
            optionalServices: servicios,
          },
    );
    this.desconectar();
    this.#dispositivo = dispositivo;
    this.nombreReal = dispositivo.name || 'sin nombre';
    this.registrar(`elegido «${this.nombreReal}»`);
    dispositivo.addEventListener('gattserverdisconnected', this.#alCaer);
    this.reiniciarLectura();
    this.#conReserva = false;
    this.#aguante = MUDO;
    this.ponerEstado('conectando');
    await this.#enlazar(INTENTOS_PRIMERA_VEZ);
  }

  desconectar() {
    this.#turno += 1;
    if (this.#prueba) this.#prueba.vigente = false;
    this.#enlazando = false;
    this.#olvidarMando();
    const dispositivo = this.#dispositivo;
    if (!dispositivo) return;
    this.#dispositivo = null;
    dispositivo.removeEventListener('gattserverdisconnected', this.#alCaer);
    dispositivo.gatt.disconnect();
    this.registrar(`desconectado (${this.resumenEnlace()})`);
    this.ponerEstado('desconectado');
  }

  /** Se llama cada segundo. */
  vigilar(ahora = performance.now()) {
    if (this.estado !== 'conectado') return;
    this.#pedirReservaSiHaceFalta(ahora);
    if (this.cuenta.paquetes && ahora - this.ultimoDato < MUDO) this.#aguante = MUDO;
    if (ahora - this.ultimoDato < this.#aguante) return;
    this.#aguante = Math.min(this.#aguante * 2, MUDO_TOPE);
    this.registrar('conectado pero mudo: corto y conecto otra vez');
    this.#rehacer();
  }

  /** Como desconectar y conectar a mano. Sin cortar antes, Chrome da por buena la conexión que tenía y el aparato sigue mudo. */
  async #rehacer() {
    const turno = ++this.#turno;
    if (this.#prueba) this.#prueba.vigente = false;
    this.#enlazando = true; // que el corte no cuente como una caída
    this.#olvidarMando();
    this.ponerEstado('reconectando');
    this.#dispositivo.gatt.disconnect();
    await esperar(RESPIRO);
    if (turno === this.#turno) this.#reconectar();
  }

  #pedirReservaSiHaceFalta(ahora) {
    if (this.#conReserva || this.ftmsDaCadencia || this.sinCadenciaDesde === null) return;
    if (ahora - this.sinCadenciaDesde < SIN_CADENCIA) return;
    this.#conReserva = true; // se recuerda para las siguientes reconexiones
    const fuente = this.ficha.fuentes.find((f) => f.reserva);
    this.registrar(`hay vatios sin cadencia: pido también ${fuente.id}`);
    this.#encolar(() => this.#enganchar(fuente, this.#servidor, this.#dispositivo, this.#prueba))
      .catch((error) => this.registrar(`${fuente.id} no disponible (${error.name}: ${error.message})`));
  }

  #alCaer = () => {
    if (this.#enlazando) return; // el intento en curso ya se entera por su cuenta
    this.registrar(`conexión perdida (${this.resumenEnlace()})`);
    this.#reconectar();
  };

  #reconectar() {
    this.ponerEstado('reconectando');
    this.#enlazar(Infinity).catch((error) => this.registrar(`error al reconectar (${error.message})`));
  }

  async #enlazar(maximo) {
    const turno = ++this.#turno;
    this.#olvidarMando();
    const dispositivo = this.#dispositivo;
    this.#enlazando = true;
    for (let intento = 1; ; intento += 1) {
      this.intento = intento;
      this.avisos.cambio();
      const prueba = { vigente: true };
      this.#prueba = prueba;
      this.empezarCuenta();
      try {
        await conLimite(this.#abrir(dispositivo, prueba), LIMITE_CONEXION);
        if (turno !== this.#turno) return;
        if (!dispositivo.gatt.connected) throw new Error('se cortó nada más conectar');
        this.#enlazando = false;
        this.ultimoDato = performance.now();
        this.registrar(`conectado (intento ${intento})`);
        this.ponerEstado('conectado');
        return;
      } catch (error) {
        prueba.vigente = false;
        if (turno !== this.#turno) return;
        this.registrar(`intento ${intento} fallido: ${error.name}: ${error.message}`);
        dispositivo.gatt.disconnect();
        if (intento >= maximo) {
          this.desconectar();
          throw error;
        }
        await esperar(Math.min(1000 * 2 ** (intento - 1), 10000));
        if (turno !== this.#turno) return;
      }
    }
  }

  async #abrir(dispositivo, prueba) {
    const servidor = await dispositivo.gatt.connect();
    if (!prueba.vigente) {
      // Llegó tarde: si ya nadie quiere este aparato, no se deja enganchado
      if (this.#dispositivo !== dispositivo) dispositivo.gatt.disconnect();
      return;
    }
    this.#servidor = servidor;
    let enganchadas = 0;
    let ultimoError;
    // De una en una: Chrome no admite dos operaciones a la vez con el mismo aparato
    for (const fuente of this.ficha.fuentes) {
      if (!prueba.vigente) return;
      if (fuente.reserva && enganchadas && !this.#conReserva) continue;
      try {
        await this.#enganchar(fuente, servidor, dispositivo, prueba);
        enganchadas += 1;
      } catch (error) {
        if (!prueba.vigente) return; // ya hay otro intento en marcha
        ultimoError = error;
        this.registrar(`${fuente.id} no disponible (${error.name}: ${error.message})`);
      }
    }
    if (!enganchadas) throw ultimoError;
  }

  async #enganchar({ id, servicio, caracteristica }, servidor, dispositivo, prueba) {
    const canal = await (await servidor.getPrimaryService(servicio)).getCharacteristic(caracteristica);
    canal.addEventListener('characteristicvaluechanged', () => {
      if (prueba.vigente && dispositivo === this.#dispositivo) this.recibir(id, canal.value);
    });
    await canal.startNotifications();
  }
}
