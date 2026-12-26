// El informe de Detalles técnicos se guarda solo en este Chrome mientras se rueda: si se cierra la página o se cuelga, luego se puede copiar igual.
// Solo los últimos, y no salen de este ordenador ni van en la copia de seguridad.

const CLAVE = 'roadasturias-informe:'; // más cuándo se abrió la página
const CUANTOS = 5; // además del de ahora
const CADA = 5000; // milisegundos entre guardado y guardado

const parrafo = ({ version, navegador, lineas }) => [`RoadAsturias ${version}`, navegador, ...lineas].join('\n');

export class Informes {
  #almacen;
  #clave;
  #dato;
  #guardar = false;
  #sucio = false;
  #ultimo = -Infinity;

  /** @param abierta cuándo se ha abierto la página, en milisegundos */
  constructor({ almacen, abierta, version, navegador }) {
    this.#almacen = almacen;
    this.#clave = `${CLAVE}${abierta}`;
    this.#dato = { version, navegador, lineas: [], hasta: abierta };
  }

  get texto() { return parrafo(this.#dato); }

  /** Lo que hay apuntado cambia siempre por aquí. */
  poner(lineas) {
    this.#dato.lineas = lineas;
    this.#sucio = true;
  }

  /** Se guarda desde que se conecta un aparato: así, abrir la página para otra cosa no echa a los que valen. */
  empezar() { this.#guardar = true; }

  /** Se puede llamar a menudo. @param ya sin esperar, que la página se va */
  repasar(cuando, { ya = false } = {}) {
    if (!this.#guardar || !this.#sucio || (!ya && cuando - this.#ultimo < CADA)) return;
    this.#ultimo = cuando;
    this.#dato.hasta = cuando;
    const texto = JSON.stringify(this.#dato);
    const otros = this.#claves().filter((clave) => clave !== this.#clave);
    try {
      for (const vieja of otros.splice(CUANTOS)) this.#almacen.removeItem(vieja);
      // Si no queda sitio, se van los más viejos
      for (;;) {
        try { this.#almacen.setItem(this.#clave, texto); break; } catch (error) {
          if (!otros.length) throw error;
          this.#almacen.removeItem(otros.pop());
        }
      }
      this.#sucio = false;
    } catch { this.#guardar = false; /* Chrome no deja guardar: queda el de la pantalla, como siempre */ }
  }

  /** Las claves de los guardados, del más nuevo al más viejo. */
  #claves() {
    return Object.keys(this.#almacen).filter((clave) => clave.startsWith(CLAVE)).sort((a, b) => b.slice(CLAVE.length) - a.slice(CLAVE.length));
  }

  /** Los de otras veces: [{ desde, hasta, texto, lineas }], del más nuevo al más viejo. */
  anteriores() {
    try {
      return this.#claves().filter((clave) => clave !== this.#clave).flatMap((clave) => {
        try {
          const dato = JSON.parse(this.#almacen.getItem(clave));
          return [{ desde: Number(clave.slice(CLAVE.length)), hasta: dato.hasta, texto: parrafo(dato), lineas: dato.lineas }];
        } catch { return []; }
      });
    } catch { return []; }
  }
}
