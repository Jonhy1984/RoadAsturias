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

/** El gráfico grande del editor. Se vuelve a pintar entero con cada cambio. */
export class Grafico {
  #caja;
  #alElegir;
  #ultimo;

  constructor(caja, alElegir) {
    this.#caja = caja;
    this.#alElegir = alElegir;
    new ResizeObserver(() => this.#ultimo && this.pintar(...this.#ultimo)).observe(caja);
  }

  pintar(entreno, ftp) {
    this.#ultimo = [entreno, ftp];
    const fila = tramos(entreno);
    const total = duracion(entreno);
    const { unidad } = entreno;
    const lineaFtp = unidad === 'ftp' ? 100 : ftp;
    const maximo = Math.max(...fila.map((t) => Math.max(t.desde, t.hasta)), lineaFtp ?? 0);
    const techo = maximo * 1.12;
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
    this.#escuchar(zona, nota, fila, total, unidad, ftp);
    this.#caja.replaceChildren(zona);
    this.#caja.setAttribute('aria-label', `Gráfico del entreno: ${formatoDuracion(total)}. Los datos están en la lista de bloques.`);
  }

  /** Resalta un bloque y apaga los demás. Sin número, todos iguales. */
  resaltar(bloque) {
    for (const barra of this.#caja.querySelectorAll('.tramo')) {
      barra.classList.toggle('apagado', bloque !== undefined && Number(barra.dataset.bloque) !== bloque);
    }
  }

  #escuchar(zona, nota, fila, total, unidad, ftp) {
    const buscar = (evento) => {
      const { left, width } = zona.getBoundingClientRect();
      const s = Math.min(0.9999, Math.max(0, (evento.clientX - left) / width)) * total;
      return fila.findLast((t) => t.inicio <= s);
    };
    zona.addEventListener('pointermove', (evento) => {
      const t = buscar(evento);
      const { potencia, nombre } = textoTramo(t, unidad, ftp);
      const fuerte = document.createElement('strong');
      fuerte.textContent = potencia;
      nota.replaceChildren(fuerte, nombre);
      nota.hidden = false;
      const medio = nota.offsetWidth / 2;
      const centro = ((t.inicio + t.segundos / 2) / total) * zona.clientWidth;
      nota.style.left = `${Math.min(zona.clientWidth - medio, Math.max(medio, centro))}px`;
      this.resaltar(t.bloque);
    });
    zona.addEventListener('pointerleave', () => {
      nota.hidden = true;
      this.resaltar();
    });
    zona.addEventListener('click', (evento) => this.#alElegir(buscar(evento).bloque));
  }
}
