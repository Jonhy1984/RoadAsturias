// El cambio en la pantalla: elegir normal o virtual en Conexiones, ajustar las marchas y cambiarlas rodando.
// Rodando se cambia con las flechas de arriba (más dura) y abajo del teclado, con + y −, o con los botones.
// Las flechas de los lados son para las rotondas (js/ruta/cruce.js) y los Zwift Play van en js/mandos.
import { TOQUE } from '../ruta/apretar.js';
import { cambioDe, guardarCambio } from './ajuste.js';
import { Caja } from './caja.js';
import { COG, leerDientes, marchasDe } from './marchas.js';

const $ = (id) => document.getElementById(id);
const PASOS = { ArrowUp: 1, '+': 1, ArrowDown: -1, '-': -1 };
const DE_EJEMPLO = { platos: [36, 52], pinones: [11, 12, 13, 14, 15, 17, 19, 21, 24, 27, 30, 34] };
const escribir = (id, texto) => { if ($(id).textContent !== texto) $(id).textContent = texto; };
const marcado = (nombre) => document.querySelector(`[name=${nombre}]:checked`)?.value;
const marcar = (nombre, valor) => { document.querySelector(`[name=${nombre}][value=${valor}]`).checked = true; };

export class Cambio {
  /** Cuánta cuesta se quiere notar en el rodillo, de 0 a 1. */
  get parte() { return this.#ajuste.dureza / 100; }
  /** La caja de cambios, o null con el cambio normal. */
  caja = null;
  #abajo = -Infinity; // desde cuándo está apretada la flecha de abajo
  #persona;
  #ajuste;
  #registrar;
  #alCambiar;

  /** @param sirveMantener si dejar apretada la flecha de abajo es ahora otra cosa: dar la vuelta (js/ruta/dar-la-vuelta.js) */
  constructor({ registrar, alCambiar, sirveMantener = () => false }) {
    this.#registrar = registrar;
    this.#alCambiar = alCambiar;
    addEventListener('keydown', (evento) => {
      const pasos = PASOS[evento.key];
      if (!pasos || evento.ctrlKey || evento.metaKey || evento.altKey || $('marcha').hidden || !$('marcha').offsetParent) return;
      if (document.querySelector('dialog[open]') || evento.target.closest?.('input, select, textarea')) return;
      evento.preventDefault();
      // Dejar la tecla apretada no se lleva diez marchas de golpe
      if (evento.repeat) return;
      // Si se deja apretada para dar la vuelta no se cambia: hasta que se suelta no se sabe
      if (evento.key === 'ArrowDown' && sirveMantener()) this.#abajo = performance.now();
      else this.#mover(pasos);
    });
    addEventListener('keyup', ({ key }) => {
      if (key !== 'ArrowDown') return;
      if (performance.now() - this.#abajo < TOQUE) this.#mover(-1);
      this.#abajo = -Infinity;
    });
    $('marcha-menos').addEventListener('click', () => this.#mover(-1));
    $('marcha-mas').addEventListener('click', () => this.#mover(1));
    for (const boton of $('marchas-lado').children) boton.addEventListener('click', () => this.#mover(Number(boton.dataset.pasos)));
    for (const opcion of document.querySelectorAll('[name=cambio]')) opcion.addEventListener('change', () => this.#elegir(opcion.value === 'virtual'));
    $('ajustar-marchas').addEventListener('click', () => this.#abrir());
    $('cerrar-cambio').addEventListener('click', () => $('dialogo-cambio').close());
    $('dialogo-cambio').addEventListener('close', () => this.#alCambiar());
    $('ficha-cambio').addEventListener('input', () => this.#pintarFicha());
    $('ficha-cambio').addEventListener('submit', (evento) => { evento.preventDefault(); this.#guardar(); });
    // Mientras se arrastra solo cambia el número: al rodillo le llega al soltar
    $('dureza').addEventListener('input', () => this.#pintarDureza($('dureza').valueAsNumber));
    $('dureza').addEventListener('change', () => this.#ponerDureza($('dureza').valueAsNumber));
    this.poner(undefined);
  }

  /** De quién son los ajustes. */
  poner(persona) {
    this.#persona = persona;
    this.#usar(cambioDe(persona));
  }

  #usar(ajuste) {
    if (JSON.stringify(ajuste) === JSON.stringify(this.#ajuste)) return;
    const { dureza, ...marchas } = ajuste;
    const { dureza: antes, ...puestas } = this.#ajuste ?? {};
    this.#ajuste = ajuste;
    if (dureza !== antes) {
      $('dureza').value = dureza;
      this.#pintarDureza(dureza);
    }
    // Cambiar la dureza a media salida no quita la marcha que va puesta
    if (JSON.stringify(marchas) !== JSON.stringify(puestas)) this.caja = ajuste.virtual ? new Caja(ajuste) : null;
  }

  #mover(pasos) {
    if (this.caja?.mover(pasos, performance.now())) this.#alCambiar();
  }

  /** Vuelve a la marcha que se llevaba, si sigue habiendo cambio virtual. @param cual la de Caja.cual */
  volverA(cual) { if (this.caja && cual !== undefined) this.#mover(cual - this.caja.cual); }

  // ---------- Ajustes ----------

  #elegir(virtual) {
    // Sin saber con qué plato se rueda no se puede: primero se pregunta
    if (virtual && !this.#ajuste.plato) { this.#abrir(); return; }
    try { this.#poner({ ...this.#ajuste, virtual }); } catch (error) { this.#registrar(`Cambio: ${error.message}`); }
    this.#alCambiar();
  }

  #poner(ajuste) {
    guardarCambio(this.#persona, ajuste);
    this.#usar(cambioDe(this.#persona));
    this.#registrar(this.caja ? `Cambio virtual, ${this.caja.marchas.length} marchas (${ajuste.tipo})` : 'Cambio normal');
  }

  #pintarDureza(dureza) {
    escribir('dureza-cuanta', `${dureza} %`);
    escribir('dureza-ejemplo', dureza === 100 ? 'Las cuestas se notan enteras.'
      : dureza === 0 ? 'Todo se nota como si fuera llano.' : `Una cuesta del 10 % se nota como una del ${(dureza / 10).toLocaleString('es-ES')} %.`);
  }

  #ponerDureza(dureza) {
    try {
      const ajuste = { ...this.#ajuste, dureza };
      guardarCambio(this.#persona, ajuste);
      this.#usar(ajuste);
      this.#registrar(`Dureza del rodillo al ${dureza} %`);
    } catch (error) { this.#registrar(`Dureza: ${error.message}`); }
    this.#alCambiar();
  }

  #abrir() {
    const { tipo, platos, pinones, plato, pinon } = this.#ajuste;
    marcar('cambio-tipo', tipo);
    $('cambio-platos').value = [...(platos ?? DE_EJEMPLO.platos)].reverse().join(', ');
    $('cambio-pinones').value = (pinones ?? DE_EJEMPLO.pinones).join(', ');
    $('cambio-plato').value = plato ?? '';
    $('cambio-pinon').value = pinon ?? COG;
    escribir('cambio-pega', '');
    this.#pintarFicha();
    $('dialogo-cambio').showModal();
  }

  /** Lo escrito en la ficha. Falla, diciendo por qué, si algo no vale. */
  #leerFicha() {
    const tipo = marcado('cambio-tipo');
    const { platos, pinones } = this.#ajuste;
    return {
      tipo,
      platos: tipo === 'propio' ? leerDientes($('cambio-platos').value, 'platos') : platos,
      pinones: tipo === 'propio' ? leerDientes($('cambio-pinones').value, 'pinones') : pinones,
    };
  }

  #pintarFicha() {
    $('cambio-propio').hidden = marcado('cambio-tipo') !== 'propio';
    try {
      const marchas = marchasDe(this.#leerFicha());
      const suma = marcado('cambio-tipo') === 'propio' ? ' Las que son casi iguales cuentan como una.' : '';
      escribir('cambio-resumen', `${marchas.length} ${marchas.length === 1 ? 'marcha' : 'marchas'}: la más blanda, ${marchas[0].nombre}; la más dura, ${marchas.at(-1).nombre}.${suma}`);
    } catch (error) { escribir('cambio-resumen', error.message); }
  }

  #guardar() {
    try {
      const uno = (id, cual, falta) => {
        if (!$(id).value.trim()) throw new Error(falta);
        const [n, ...mas] = leerDientes($(id).value, cual);
        if (mas.length) throw new Error(falta);
        return n;
      };
      const ficha = this.#leerFicha();
      const plato = uno('cambio-plato', 'platos', 'Falta el plato en el que llevas la cadena. Sin él no sé cuánta dureza poner.');
      const pinon = uno('cambio-pinon', 'pinones', 'Falta el piñón. El del Zwift Cog es de 14.');
      this.#poner({ ...this.#ajuste, ...ficha, plato, pinon, virtual: true });
      $('dialogo-cambio').close();
    } catch (error) { escribir('cambio-pega', error.message); }
  }

  /** @param sinEfecto si ahora mismo mandan los vatios del entreno, que con ellos la marcha no pinta nada */
  pintar({ libre, sinEfecto }) {
    const { caja } = this;
    if (!$('dialogo-cambio').open) marcar('cambio', caja ? 'virtual' : 'normal');
    for (const opcion of document.querySelectorAll('[name=cambio]')) opcion.disabled = !libre;
    $('ajustar-marchas').hidden = !caja;
    $('ajustar-marchas').disabled = !libre;
    $('marcha').hidden = !caja;
    $('marchas-lado').hidden = !caja || sinEfecto;
    if (!caja) return;
    $('marcha').classList.toggle('sin-efecto', sinEfecto);
    escribir('marcha-cual', String(caja.cual + 1));
    escribir('marcha-desarrollo', sinEfecto ? 'manda el entreno' : `de ${caja.marchas.length} · ${caja.marcha.nombre}`);
    const [menos, mas] = $('marchas-lado').children;
    $('marcha-menos').disabled = menos.disabled = caja.cual === 0;
    $('marcha-mas').disabled = mas.disabled = caja.cual === caja.marchas.length - 1;
  }
}
