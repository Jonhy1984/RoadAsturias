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

const BORDE = 7; // píxeles a cada lado del final de una barra que valen para alargarla

const simbolo = (unidad) => (unidad === 'ftp' ? '%' : 'W');

/** Clase CSS del color de una zona. Sin FTP no hay zona, y va en un color neutro. */
export const claseZona = (n) => (n ? `z${n}` : 'sin-zona');

/** Las barras de una fila de tramos, para meterlas en cualquier hueco. */
export function barras(fila, total, techo, separacion, unidad, ftp) {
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

function textoTramo(t, unidad, ftp, eje) {
  const s = simbolo(unidad);
  const otra = simbolo(unidad === 'ftp' ? 'w' : 'ftp');
  const rampa = t.desde !== t.hasta;
  const pasar = (v) => enLaOtra(v, unidad, ftp);
  const potencia = rampa ? `de ${t.desde} a ${t.hasta} ${s}` : `${t.desde} ${s}`;
  const equivale = ftp ? ` (${rampa ? `${pasar(t.desde)} a ${pasar(t.hasta)}` : pasar(t.desde)} ${otra})` : '';
  const nombre = t.series > 1 ? `Serie ${t.serie} de ${t.series}` : t.tipo === 'series' ? 'Serie' : TIPOS[t.tipo] ?? 'Descanso';
  const zonas = [...new Set([zona(t.desde, unidad, ftp), zona(t.hasta, unidad, ftp)])].filter(Boolean);
  const enZona = zonas.length ? ` · Z${zonas.join(' a Z')}` : '';
  const tiempo = formatoDuracion(t.segundos);
  return eje === 'ancho'
    ? { fuerte: tiempo, resto: `${nombre}, ${potencia}${enZona}` }
    : { fuerte: potencia + equivale, resto: `${nombre}, ${tiempo}${enZona}` };
}

/** De qué parte de una rampa se tira: del principio, del final o de toda ella. En lo plano, de todo. */
function parteDe(t, segundo) {
  if (t.desde === t.hasta) return 'todo';
  const donde = (segundo - t.inicio) / t.segundos;
  return donde < 1 / 3 ? 'desde' : donde > 2 / 3 ? 'hasta' : 'todo';
}

/**
 * El gráfico grande del editor. Se vuelve a pintar entero con cada cambio.
 * alElegir(bloque): clic en una barra. alTirar(tramo, { eje, parte, incremento }): se está tirando de
 * ella con el ratón, a lo alto (potencia) o a lo ancho (segundos); el tramo es como estaba al empezar
 * y el incremento, lo que lleva en total.
 */
export class Grafico {
  #caja;
  #alElegir;
  #alTirar;
  #ultimo;
  #vista; // lo pintado ahora: { zona, nota, fila, largo, techo, unidad, ftp }
  #tiron = null; // { puntero, x, y, indice, tramo, parte, borde, techo, largo, eje }; sin eje aún no se tira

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
    // Mientras se tira de una barra las escalas no encogen, o la barra se escaparía del ratón
    const techo = Math.max(maximo * 1.12, this.#tiron?.techo ?? 0);
    const largo = Math.max(total, this.#tiron?.largo ?? 0);
    const ancho = this.#caja.clientWidth || 800;
    const masCorto = Math.min(...fila.map((t) => t.segundos)) / largo * ancho;

    const zona = div('zona');
    zona.append(barras(fila, largo, techo, masCorto > 8 ? 2 : masCorto > 3 ? 1 : 0, unidad, ftp));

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

    const minutos = largo / 60;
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
    this.#vista = { zona, nota, fila, largo, techo, unidad, ftp };
    this.#caja.setAttribute('aria-label', `Gráfico del entreno: ${formatoDuracion(total)}. Los datos están en la lista de bloques.`);
  }

  /** Resalta un bloque y apaga los demás. Sin número, todos iguales. */
  resaltar(bloque) {
    for (const barra of this.#caja.querySelectorAll('.tramo')) {
      barra.classList.toggle('apagado', bloque !== undefined && Number(barra.dataset.bloque) !== bloque);
    }
  }

  #segundo(evento) {
    const { zona, largo } = this.#vista;
    const { left, width } = zona.getBoundingClientRect();
    return Math.min(0.9999, Math.max(0, (evento.clientX - left) / width)) * largo;
  }

  #indice(segundo) {
    return this.#vista.fila.findLastIndex((t) => t.inicio <= segundo);
  }

  /** La barra que acaba justo donde está el ratón, o -1. En las estrechas el borde también lo es. */
  #borde(evento) {
    const { zona, fila, largo } = this.#vista;
    const segundosPorPixel = largo / zona.clientWidth;
    const s = this.#segundo(evento);
    return fila.findIndex((t, i) => {
      const lejos = s - t.inicio - t.segundos;
      const barra = lejos > 0 ? fila[i + 1] : t;
      return Math.abs(lejos) <= Math.min(BORDE * segundosPorPixel, (barra ?? t).segundos / 4);
    });
  }

  #anotar(indice) {
    const { zona, nota, fila, largo, unidad, ftp } = this.#vista;
    const t = fila[indice];
    const texto = textoTramo(t, unidad, ftp, this.#tiron?.eje);
    const fuerte = document.createElement('strong');
    fuerte.textContent = texto.fuerte;
    nota.replaceChildren(fuerte, texto.resto);
    nota.hidden = false;
    const medio = nota.offsetWidth / 2;
    const centro = ((t.inicio + t.segundos / 2) / largo) * zona.clientWidth;
    nota.style.left = `${Math.min(zona.clientWidth - medio, Math.max(medio, centro))}px`;
    this.resaltar(t.bloque);
  }

  #desanotar() {
    this.#vista.nota.hidden = true;
    this.resaltar();
  }

  #tirar(incremento) {
    const { tramo, eje, parte, indice } = this.#tiron;
    this.#alTirar(tramo, { eje, parte, incremento });
    this.#anotar(indice);
  }

  #soltar() {
    const { eje } = this.#tiron;
    this.#tiron = null;
    this.#caja.classList.remove('tirando', 'alto', 'ancho');
    if (eje) this.pintar(...this.#ultimo); // las escalas vuelven a ajustarse
  }

  #escuchar() {
    const caja = this.#caja;
    const enZona = (evento) => evento.target.closest('.zona');

    caja.addEventListener('pointermove', (evento) => {
      if (this.#tiron?.eje) return;
      const borde = enZona(evento) ? this.#borde(evento) : -1;
      caja.classList.toggle('en-borde', borde >= 0);
      if (enZona(evento)) this.#anotar(borde >= 0 ? borde : this.#indice(this.#segundo(evento)));
      else this.#desanotar();
    });
    caja.addEventListener('pointerleave', () => { if (!this.#tiron?.eje) this.#desanotar(); });
    // Con el dedo no se tira, porque arrastrar en vertical es desplazar la página: solo se elige.
    // Con el ratón se elige al soltar sin haber tirado. El clic no sirve: si al pulsar se sale de un
    // campo, el gráfico se repinta a medio clic y el navegador lo pierde.
    caja.addEventListener('click', (evento) => {
      if (evento.pointerType === 'touch' && enZona(evento)) this.#alElegir(this.#vista.fila[this.#indice(this.#segundo(evento))].bloque);
    });
    caja.addEventListener('pointerdown', (evento) => {
      if (this.#tiron || evento.button !== 0 || evento.pointerType === 'touch' || !enZona(evento)) return;
      const segundo = this.#segundo(evento);
      const borde = this.#borde(evento);
      const indice = borde >= 0 ? borde : this.#indice(segundo);
      const { fila, techo, largo } = this.#vista;
      this.#tiron = {
        puntero: evento.pointerId, x: evento.clientX, y: evento.clientY, indice, tramo: fila[indice],
        parte: parteDe(fila[indice], segundo), borde: borde >= 0, techo, largo,
      };
    });
    addEventListener('pointermove', (evento) => {
      const tiron = this.#tiron;
      if (evento.pointerId !== tiron?.puntero) return;
      const [ancho, alto] = [evento.clientX - tiron.x, tiron.y - evento.clientY];
      if (!tiron.eje) {
        // El primer empujón decide, y ya no cambia hasta soltar: así no se tocan las dos cosas a la vez
        if (Math.hypot(ancho, alto) < 6) return;
        tiron.eje = tiron.borde || Math.abs(ancho) > Math.abs(alto) ? 'ancho' : 'alto';
        caja.classList.add('tirando', tiron.eje);
      }
      const { zona } = this.#vista;
      this.#tirar(tiron.eje === 'ancho' ? (ancho / zona.clientWidth) * tiron.largo : (alto / zona.clientHeight) * tiron.techo);
    });
    addEventListener('pointerup', (evento) => {
      if (evento.pointerId !== this.#tiron?.puntero) return;
      const { eje, tramo } = this.#tiron;
      this.#soltar();
      if (!eje) this.#alElegir(tramo.bloque);
    });
    const cancelar = () => {
      if (this.#tiron?.eje) this.#tirar(0);
      if (this.#tiron) this.#soltar();
    };
    addEventListener('pointercancel', (evento) => { if (evento.pointerId === this.#tiron?.puntero) cancelar(); });
    addEventListener('keydown', (evento) => { if (evento.key === 'Escape' && this.#tiron) cancelar(); });
  }
}
