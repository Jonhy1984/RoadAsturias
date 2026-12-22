// La gráfica de una salida: vatios, pulso, cadencia y velocidad, una encima de otra y con el mismo tiempo.
import { claseZona } from '../entrenos/grafico.js';
import { zona } from '../entrenos/modelo.js';
import { formatoTiempo } from '../sesion.js';
import { enFila } from './modelo.js';

const SVG = 'http://www.w3.org/2000/svg';
const COLUMNAS = 600;
const PASOS_MINUTOS = [1, 2, 5, 10, 15, 20, 30, 60, 120, 240];
const BANDAS = [
  { clave: 'vatios', nombre: 'Vatios', unidad: 'W', desdeCero: true, pasos: [25, 50, 100, 200, 500] },
  { clave: 'pulso', nombre: 'Pulso', unidad: 'ppm', pasos: [5, 10, 20, 50] },
  { clave: 'cadencia', nombre: 'Cadencia', unidad: 'rpm', pasos: [5, 10, 20, 50] },
  { clave: 'velocidad', nombre: 'Velocidad', unidad: 'km/h', pasos: [5, 10, 20, 50] },
];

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

/** Junta los puntos en columnas, con la media de cada una. Donde no hubo dato queda null. */
export function enColumnas(fila, maximo = COLUMNAS) {
  const total = fila.at(-1).crono + 1;
  const cuantas = Math.min(maximo, total);
  const columnas = Array.from({ length: cuantas }, () => ({ vatios: [], pulso: [], cadencia: [], velocidad: [] }));
  for (const punto of fila) {
    const columna = columnas[Math.floor((punto.crono / total) * cuantas)];
    for (const clave of Object.keys(columna)) if (punto[clave] !== null) columna[clave].push(punto[clave]);
  }
  const media = (v) => (v.length ? v.reduce((a, b) => a + b, 0) / v.length : null);
  return columnas.map((c) => Object.fromEntries(Object.entries(c).map(([clave, valores]) => [clave, media(valores)])));
}

/**
 * El color de cada columna sale de los 30 segundos de alrededor: segundo a segundo los vatios bailan tanto
 * que saldría un código de barras. Con la mediana, los cambios de ritmo se siguen viendo en su sitio.
 */
export function vatiosParaColor(valores, segundosPorColumna) {
  const lado = Math.round(15 / segundosPorColumna);
  return valores.map((valor, i) => {
    if (valor === null) return null;
    const cerca = valores.slice(Math.max(0, i - lado), i + lado + 1).filter((v) => v !== null).sort((a, b) => a - b);
    return cerca[Math.floor(cerca.length / 2)];
  });
}

function escala(valores, { desdeCero, pasos }) {
  const [menor, mayor] = [Math.min(...valores), Math.max(...valores)];
  const suelo = desdeCero ? 0 : Math.max(0, Math.floor((menor - 5) / 10) * 10);
  const techo = Math.max(desdeCero ? mayor * 1.08 : mayor + 5, suelo + 20);
  const paso = pasos.find((p) => (techo - suelo) / p <= (desdeCero ? 5 : 3)) ?? pasos.at(-1);
  return { suelo, techo, paso };
}

function banda(ficha, columnas, ftp, segundosPorColumna) {
  const caja = div(`banda ${ficha.clave}`);
  caja.append(div('rotulo', `${ficha.nombre} (${ficha.unidad})`));
  const valores = columnas.map((c) => c[ficha.clave]);
  const hay = valores.filter((v) => v !== null);
  if (!hay.length) {
    caja.classList.add('sin-datos');
    caja.append(div('', 'Sin datos en esta salida.'));
    return caja;
  }
  const { suelo, techo, paso } = escala(hay, ficha);
  const y = (v) => 100 - ((v - suelo) / (techo - suelo)) * 100;
  const lienzo = div('lienzo');
  for (let v = Math.ceil(suelo / paso) * paso; v < techo; v += paso) {
    const linea = div('linea', String(v));
    linea.style.bottom = `${100 - y(v)}%`;
    lienzo.append(linea);
  }
  const dibujo = svg('svg', { viewBox: `0 0 ${columnas.length} 100`, preserveAspectRatio: 'none', 'aria-hidden': 'true' });
  if (ficha.desdeCero) {
    // Las columnas seguidas del mismo color van en una sola pieza
    const paraColor = vatiosParaColor(valores, segundosPorColumna);
    const color = (n) => (paraColor[n] === null ? null : claseZona(zona(paraColor[n], 'w', ftp)));
    for (let i = 0; i < valores.length;) {
      const suyo = color(i);
      let trazo = `M${i} 100`;
      let j = i;
      for (; j < valores.length && color(j) === suyo; j += 1) trazo += ` V${y(valores[j] ?? 0).toFixed(2)} H${j + 1}`;
      if (suyo) dibujo.append(svg('path', { d: `${trazo} V100Z`, class: `tramo ${suyo}` }));
      i = j;
    }
  } else {
    let trazo = '';
    // Cada punto es un guion del ancho de su columna, para que un dato suelto también se vea
    valores.forEach((v, i) => { if (v !== null) trazo += `${valores[i - 1] == null ? 'M' : 'L'}${i} ${y(v).toFixed(2)} L${i + 1} ${y(v).toFixed(2)} `; });
    dibujo.append(svg('path', { d: trazo, class: 'trazo' }));
  }
  lienzo.append(dibujo);
  caja.append(lienzo);
  return caja;
}

/** Los segundos de cronómetro en los que se siguió después de una pausa. */
function pausas(fila) {
  return fila.filter((p, i) => i && p.tramo !== fila[i - 1].tramo).map((p) => p.crono);
}

export function pintarGrafica(caja, { ficha, trozos }) {
  const fila = enFila(trozos).map((p) => ({ ...p, velocidad: p.velocidad === null ? null : p.velocidad * 3.6 }));
  const total = fila.at(-1).crono + 1;
  const columnas = enColumnas(fila);
  // Las salidas de antes de la 0.15 no guardaban la velocidad: su banda no sale
  const fichas = BANDAS.filter((b) => b.clave !== 'velocidad' || fila.some((p) => p.velocidad !== null));
  const bandas = fichas.map((b) => banda(b, columnas, ficha.ftp, total / columnas.length));

  const tiempo = div('tiempo');
  const minutos = total / 60;
  const cada = PASOS_MINUTOS.find((p) => minutos / p <= Math.max(3, (caja.clientWidth || 800) / 110)) ?? 480;
  for (let m = 0; m < minutos; m += cada) {
    const marca = div('marca', m ? `${m} min` : '0');
    marca.style.left = `${(m / minutos) * 100}%`;
    if (1 - m / minutos > 0.05 || !m) tiempo.append(marca);
  }

  const encima = div('encima');
  for (const segundo of pausas(fila)) {
    const raya = div('pausa');
    raya.style.left = `${(segundo / total) * 100}%`;
    encima.append(raya);
  }
  const guia = div('guia');
  const nota = div('nota');
  guia.hidden = true;
  nota.hidden = true;
  encima.append(guia, nota);

  const texto = (v, unidad) => (v === null ? `-- ${unidad}` : `${Math.round(v)} ${unidad}`);
  encima.addEventListener('pointermove', (evento) => {
    const { left, width } = encima.getBoundingClientRect();
    const donde = Math.min(0.99999, Math.max(0, (evento.clientX - left) / width));
    const c = columnas[Math.floor(donde * columnas.length)];
    const fuerte = document.createElement('strong');
    fuerte.textContent = formatoTiempo(donde * total * 1000);
    nota.replaceChildren(fuerte, fichas.map((b) => texto(c[b.clave], b.unidad)).join(' · '));
    guia.hidden = false;
    nota.hidden = false;
    guia.style.left = `${donde * 100}%`;
    // Al lado de la raya, hacia donde haya sitio, para no tapar lo que se mira
    const x = donde * width;
    const cabe = x + 12 + nota.offsetWidth <= width;
    nota.style.left = `${cabe ? x + 12 : Math.max(0, x - 12 - nota.offsetWidth)}px`;
  });
  encima.addEventListener('pointerleave', () => { guia.hidden = true; nota.hidden = true; });

  const pila = div('pila');
  pila.append(...bandas, tiempo, encima);
  pila.setAttribute('role', 'img');
  pila.setAttribute('aria-label', `${fichas.map((b) => b.nombre).join(', ')} a lo largo de ${formatoTiempo(ficha.duracion)}. Las medias y los máximos están arriba.`);
  caja.replaceChildren(pila);
}
