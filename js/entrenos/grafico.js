// El dibujo de un entreno: tiempo a lo ancho, potencia a lo alto y el color según la intensidad.
import { TIPOS, duracion, enLaOtra, formatoDuracion, porZonas, tramos, zona } from './modelo.js';

const SVG = 'http://www.w3.org/2000/svg';
const PASOS_MINUTOS = [1, 2, 5, 10, 15, 20, 30, 60, 120, 240, 480, 960];

function svg(etiqueta, atributos) {
  const nodo = document.createElementNS(SVG, etiqueta);
  for (const [clave, valor] of Object.entries(atributos)) nodo.setAttribute(clave, valor);
  return nodo;
}

function div(clase, texto = '') {
  const nodo = document.createElement('div');
  nodo.className = clase;
  nodo.textContent = texto;
  return nodo;
}

const simbolo = (unidad) => (unidad === 'ftp' ? '%' : 'W');

/** Clase CSS del color de una zona. Sin FTP no hay zona, y va en un color neutro. */
export const claseZona = (n) => (n ? `z${n}` : 'sin-zona');

function barras(fila, total, techo, separacion, unidad, ftp) {
  // El dibujo se estira al hueco que haya, así que las medidas son proporciones
  const dibujo = svg('svg', { viewBox: '0 0 1000 100', preserveAspectRatio: 'none', 'aria-hidden': 'true' });
  const x = (s) => (s / total) * 1000;
  const y = (v) => 100 - (v / techo) * 100;
  for (const t of fila) {
    for (const trozo of porZonas(t, unidad, ftp)) {
      const [a, b] = [x(trozo.inicio), x(trozo.inicio + trozo.segundos)];
      dibujo.append(svg('path', {
        d: `M${a} 100 V${y(trozo.desde)} L${b} ${y(trozo.hasta)} V100Z`,
        class: `tramo ${claseZona(trozo.zona)}`,
        'data-bloque': t.bloque,
      }));
    }
    if (t.inicio && separacion) {
      dibujo.append(svg('path', { d: `M${x(t.inicio)} 0 V100`, class: 'separa', 'stroke-width': separacion }));
    }
  }
  return dibujo;
}

/** Versión pequeña, sin números, para las fichas de la biblioteca. */
export function miniatura(entreno, ftp) {
  const fila = tramos(entreno);
  const techo = Math.max(...fila.map((t) => Math.max(t.desde, t.hasta)), entreno.unidad === 'ftp' ? 120 : 0);
  const caja = div('miniatura');
  caja.append(barras(fila, duracion(entreno), techo, 0, entreno.unidad, ftp));
  return caja;
}

function textoTramo(t, unidad, ftp) {
  const s = simbolo(unidad);
  const otra = simbolo(unidad === 'ftp' ? 'w' : 'ftp');
  const rampa = t.desde !== t.hasta;
  const pasar = (v) => enLaOtra(v, unidad, ftp);
  const potencia = rampa ? `de ${t.desde} a ${t.hasta} ${s}` : `${t.desde} ${s}`;
  const equivale = ftp ? ` (${rampa ? `${pasar(t.desde)} a ${pasar(t.hasta)}` : pasar(t.desde)} ${otra})` : '';
  const nombre = t.series > 1 ? `Serie ${t.serie} de ${t.series}` : t.tipo === 'series' ? 'Serie' : TIPOS[t.tipo] ?? 'Descanso';
  const zonas = [...new Set([zona(t.desde, unidad, ftp), zona(t.hasta, unidad, ftp)])].filter(Boolean);
  const enZona = zonas.length ? ` · Z${zonas.join(' a Z')}` : '';
  return { potencia: potencia + equivale, nombre: `${nombre}, ${formatoDuracion(t.segundos)}${enZona}` };
}

/** De qué parte de una rampa se tira: del principio, del final o de toda ella. En lo plano, de todo. */
function parteDe(t, segundo) {
  if (t.desde === t.hasta) return 'todo';
  const donde = (segundo - t.inicio) / t.segundos;
  return donde < 1 / 3 ? 'desde' : donde > 2 / 3 ? 'hasta' : 'todo';
}

/**
 * El gráfico grande del editor. Se vuelve a pintar entero con cada cambio.
 * alElegir(bloque): clic en una barra. alTirar(tramo, parte, incremento): se está tirando de ella
 * con el ratón; el tramo es como estaba al empezar y el incremento, lo que lleva en total.
 */
export class Grafico {
  #caja;
  #alElegir;
  #alTirar;
  #ultimo;
  #vista; // lo pintado ahora: { zona, nota, fila, total, techo, unidad, ftp }
  #tiron = null; // { puntero, y, indice, tramo, parte, techo, activo }

  constructor(caja, { alElegir, alTirar }) {
    this.#caja = caja;
    this.#alElegir = alElegir;
    this.#alTirar = alTirar;
    new ResizeObserver(() => this.#ultimo && this.pintar(...this.#ultimo)).observe(caja);
    this.#escuchar();
  }

  pintar(entreno, ftp) {
    this.#ultimo = [entreno, ftp];
    const fila = tramos(entreno);
    const total = duracion(entreno);
    const { unidad } = entreno;
    const lineaFtp = unidad === 'ftp' ? 100 : ftp;
    const maximo = Math.max(...fila.map((t) => Math.max(t.desde, t.hasta)), lineaFtp ?? 0);
    // Mientras se tira de una barra la escala no encoge, o la barra se escaparía del ratón
    const techo = Math.max(maximo * 1.12, this.#tiron?.techo ?? 0);
    const ancho = this.#caja.clientWidth || 800;
    const masCorto = Math.min(...fila.map((t) => t.segundos)) / total * ancho;

    const zona = div('zona');
    zona.append(barras(fila, total, techo, masCorto > 8 ? 2 : masCorto > 3 ? 1 : 0, unidad, ftp));

    const paso = [25, 50, 100, 200, 500].find((p) => techo / p <= 5);
    for (let v = 0; v < techo; v += paso) {
      if (lineaFtp && Math.abs(v - lineaFtp) < techo * 0.08) continue; // le deja sitio a la del FTP
      const linea = div('linea', v ? `${v} ${simbolo(unidad)}` : '');
      linea.style.bottom = `${(v / techo) * 100}%`;
      zona.append(linea);
    }
    if (lineaFtp) {
      const linea = div('linea ftp', 'FTP');
      linea.style.bottom = `${(lineaFtp / techo) * 100}%`;
      zona.append(linea);
    }

    const minutos = total / 60;
    const cada = PASOS_MINUTOS.find((p) => minutos / p <= Math.max(3, ancho / 110)) ?? 1440;
    for (let m = 0; m < minutos; m += cada) {
      const marca = div('marca', m ? `${m} min` : '0');
      marca.style.left = `${(m / minutos) * 100}%`;
      if (1 - m / minutos > 50 / ancho) zona.append(marca);
    }

    const nota = div('nota');
    nota.hidden = true;
    zona.append(nota);
    this.#caja.replaceChildren(zona);
    this.#vista = { zona, nota, fila, total, techo, unidad, ftp };
    this.#caja.setAttribute('aria-label', `Gráfico del entreno: ${formatoDuracion(total)}. Los datos están en la lista de bloques.`);
  }

  /** Resalta un bloque y apaga los demás. Sin número, todos iguales. */
  resaltar(bloque) {
    for (const barra of this.#caja.querySelectorAll('.tramo')) {
      barra.classList.toggle('apagado', bloque !== undefined && Number(barra.dataset.bloque) !== bloque);
    }
  }

  #segundo(evento) {
    const { zona, total } = this.#vista;
    const { left, width } = zona.getBoundingClientRect();
    return Math.min(0.9999, Math.max(0, (evento.clientX - left) / width)) * total;
  }

  #indice(segundo) {
    return this.#vista.fila.findLastIndex((t) => t.inicio <= segundo);
  }

  #anotar(indice) {
    const { zona, nota, fila, total, unidad, ftp } = this.#vista;
    const t = fila[indice];
    const { potencia, nombre } = textoTramo(t, unidad, ftp);
    const fuerte = document.createElement('strong');
    fuerte.textContent = potencia;
    nota.replaceChildren(fuerte, nombre);
    nota.hidden = false;
    const medio = nota.offsetWidth / 2;
    const centro = ((t.inicio + t.segundos / 2) / total) * zona.clientWidth;
    nota.style.left = `${Math.min(zona.clientWidth - medio, Math.max(medio, centro))}px`;
    this.resaltar(t.bloque);
  }

  #desanotar() {
    this.#vista.nota.hidden = true;
    this.resaltar();
  }

  #tirar(incremento) {
    const { tramo, parte, indice } = this.#tiron;
    this.#alTirar(tramo, parte, incremento);
    this.#anotar(indice);
  }

  #soltar() {
    const { activo } = this.#tiron;
    this.#tiron = null;
    this.#caja.classList.remove('tirando');
    if (!activo) return;
    this.pintar(...this.#ultimo); // la escala vuelve a ajustarse
  }

  #escuchar() {
    const caja = this.#caja;
    const enZona = (evento) => evento.target.closest('.zona');

    caja.addEventListener('pointermove', (evento) => {
      if (this.#tiron?.activo) return;
      if (enZona(evento)) this.#anotar(this.#indice(this.#segundo(evento)));
      else this.#desanotar();
    });
    caja.addEventListener('pointerleave', () => { if (!this.#tiron?.activo) this.#desanotar(); });
    // Con el dedo no se tira, porque arrastrar en vertical es desplazar la página: solo se elige.
    // Con el ratón se elige al soltar sin haber tirado. El clic no sirve: si al pulsar se sale de un
    // campo, el gráfico se repinta a medio clic y el navegador lo pierde.
    caja.addEventListener('click', (evento) => {
      if (evento.pointerType === 'touch' && enZona(evento)) this.#alElegir(this.#vista.fila[this.#indice(this.#segundo(evento))].bloque);
    });
    caja.addEventListener('pointerdown', (evento) => {
      if (this.#tiron || evento.button !== 0 || evento.pointerType === 'touch' || !enZona(evento)) return;
      const segundo = this.#segundo(evento);
      const indice = this.#indice(segundo);
      const tramo = this.#vista.fila[indice];
      this.#tiron = { puntero: evento.pointerId, y: evento.clientY, indice, tramo, parte: parteDe(tramo, segundo), techo: this.#vista.techo, activo: false };
    });
    addEventListener('pointermove', (evento) => {
      const tiron = this.#tiron;
      if (evento.pointerId !== tiron?.puntero) return;
      const pixeles = tiron.y - evento.clientY;
      if (!tiron.activo && Math.abs(pixeles) < 4) return;
      tiron.activo = true;
      caja.classList.add('tirando');
      this.#tirar((pixeles / this.#vista.zona.clientHeight) * tiron.techo);
    });
    addEventListener('pointerup', (evento) => {
      if (evento.pointerId !== this.#tiron?.puntero) return;
      const { activo, tramo } = this.#tiron;
      this.#soltar();
      if (!activo) this.#alElegir(tramo.bloque);
    });
    const cancelar = () => {
      if (this.#tiron?.activo) this.#tirar(0);
      if (this.#tiron) this.#soltar();
    };
    addEventListener('pointercancel', (evento) => { if (evento.pointerId === this.#tiron?.puntero) cancelar(); });
    addEventListener('keydown', (evento) => { if (evento.key === 'Escape' && this.#tiron) cancelar(); });
  }
}
