// Junta las piezas de la grupeta: a quién se llama, con qué Claude, y qué se apunta en el cuaderno al colgar.
// La usan la pantalla (pantalla.js), la bici (rodando.js) y la carretera (en-ruta.js).
import { Memoria } from '../compania/memoria.js';
import { perfilActual } from '../perfiles/almacen.js';
import { ajustes } from './ajustes.js';
import { Charla } from './charla.js';
import { Claude } from './claude.js';
import { COMPANEROS } from './companeros.js';
import { apuntar, cambiarCuaderno, cuadernoDe, NO_APUNTA } from './cuaderno.js';
import { cuentaClaude, gastar } from './cuenta.js';
import { DeMentira } from './de-mentira.js';
import { Oido } from './oido.js';
import { Voz } from './voz.js';

const persona = () => perfilActual()?.nombre;
const hoy = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-'); };

class Grupeta {
  memoria = new Memoria({ almacen: globalThis.localStorage, clave: 'roadasturias.grupeta-temas' });
  voz = new Voz(COMPANEROS);
  /** Si la charla es por teléfono y no rodando. */
  porTelefono = true;
  /** Lo que dejó la última: { quienes, fallos, guardado, porTelefono } o { quienes, pega }. Null mientras se apunta. */
  resultado = null;
  /** Lo que lleva gastado esta charla, en dólares. Null con respuestas de mentira. */
  gastado = null;
  /** Lo que van dejando las charlas de esta salida: promesas de resultado. Se enseñan juntas al parar. */
  deHoy = [];
  #colgando = false;
  #oyentes = [];
  #registrar = () => {};
  #contexto = () => ({});
  #cerebro = null;
  #quien = undefined; // el perfil con el que se empezó
  #sinApuntar = null; // una charla que no se ha podido apuntar, para probar otra vez

  constructor() {
    this.charla = new Charla({
      voz: this.voz, oido: new Oido(), cuaderno: () => cuadernoDe(this.#quien), contexto: () => this.#contexto(),
      alCambiar: () => this.avisar(), registrar: (texto) => this.#registrar(texto),
    });
  }

  /** contexto: por dónde se va. registrar: para el informe. */
  preparar({ contexto, registrar }) {
    this.#contexto = contexto;
    this.#registrar = registrar;
  }

  /** hacer(): cada vez que cambia algo. */
  alCambiar(hacer) { this.#oyentes.push(hacer); }
  avisar() { for (const hacer of this.#oyentes) hacer(); }

  get rodandoContigo() { return this.charla.viva && !this.porTelefono; }

  llamar(quienes, { porTelefono = true } = {}) {
    if (this.charla.viva) this.colgar();
    this.#quien = persona();
    this.porTelefono = porTelefono;
    this.resultado = null;
    const { velocidad, volumen } = ajustes();
    Object.assign(this.voz, { velocidad, volumen });
    const cuenta = cuentaClaude();
    this.gastado = cuenta ? 0 : null;
    this.#cerebro = cuenta ? new Claude({ clave: cuenta.clave, alGastar: (dolares) => { this.gastado += dolares; gastar(dolares); } }) : new DeMentira({ memoria: this.memoria });
    // Ni nombres de fuera ni nada de lo que se habla: el informe se copia y se pega
    this.#registrar(`Grupeta: ${quienes.join(', ')}, ${porTelefono ? 'por teléfono' : 'rodando'}, ${cuenta ? 'con Claude' : 'respuestas de mentira'}. ${this.voz.resumen}`);
    this.charla.empezar({ cerebro: this.#cerebro, quienes, nombre: this.#quien, porTelefono });
  }

  /** Se acaba la charla y se apunta lo que ha dejado. */
  colgar() {
    if (!this.charla.viva) return Promise.resolve(null);
    this.#colgando = true;
    this.charla.acabar();
    this.#colgando = false;
    return this.#apuntarla();
  }

  /** Si se ha acabado sola, por un fallo, también hay cosas que apuntar. */
  acabadaSola() { if (!this.#colgando && this.#cerebro) this.#apuntarla(); }

  #apuntarla() {
    const { quienes, historia } = this.charla;
    const cerebro = this.#cerebro;
    this.#cerebro = null;
    this.#sinApuntar = { quienes, historia, cerebro, persona: this.#quien, porTelefono: this.porTelefono };
    const resultado = this.apuntarOtraVez();
    if (!this.porTelefono) this.deHoy.push(resultado);
    return resultado;
  }

  /** Se cierra lo que dejó la última, y si no se había podido apuntar, se pierde. */
  olvidar() { this.resultado = this.#sinApuntar = null; }

  get porApuntar() { return Boolean(this.#sinApuntar); }

  async apuntarOtraVez() {
    const esta = this.#sinApuntar;
    if (!esta) return null;
    const { quienes, historia, cerebro, porTelefono } = esta;
    let resultado = { quienes, porTelefono, fallos: [], guardado: true };
    this.resultado = null;
    this.avisar();
    try {
      if (historia.length > quienes.length) {
        const resumen = await cerebro.resumir({ quienes, historia, cuaderno: cuadernoDe(esta.persona) });
        cambiarCuaderno(esta.persona, (cuaderno) => { resultado.fallos = apuntar(cuaderno, quienes, resumen, { dia: hoy() }); });
        resultado.guardado = !quienes.includes(NO_APUNTA);
      }
      if (this.#sinApuntar === esta) this.#sinApuntar = null;
    } catch (error) {
      this.#registrar(`Grupeta, al apuntar: ${error.message}`);
      resultado = { quienes, porTelefono, fallos: [], pega: `No he podido apuntar lo de hoy: ${error.message}.` };
    }
    // Si entre medias ha empezado otra, esto ya no se enseña
    if (!this.charla.viva) this.resultado = resultado;
    this.avisar();
    return resultado;
  }
}

export const grupeta = new Grupeta();
