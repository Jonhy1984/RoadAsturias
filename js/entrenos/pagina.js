// La página de entrenos: la biblioteca por carpetas y el editor de bloques.
import { cuentaDe } from '../intervals/cuenta.js';
import { Mandar } from '../intervals/mandar.js';
import { guardarFtp, leerFtp, perfilActual, perfiles } from '../perfiles/almacen.js';
import { borrar, deSerie, guardar, propios } from './almacen.js';
import { arrastrable } from './arrastrar.js';
import { Grafico, claseZona, miniatura } from './grafico.js';
import {
  CARPETAS, LIMITES, TIPOS, ZONAS, bloqueNuevo, cambiarUnidad, dentro, duracion, encajar, enLaOtra,
  entrenoNuevo, formatoDuracion, leerEntreno, zona,
} from './modelo.js';

const $ = (id) => document.getElementById(id);
let serie = []; // los que trae el programa
let abierta = 'todas'; // carpeta que se está viendo
let ftp = leerFtp();
let borrador = null; // entreno en el editor
let original = ''; // cómo estaba al abrirlo, para saber si hay cambios

function crear(etiqueta, propiedades = {}, ...hijos) {
  const nodo = Object.assign(document.createElement(etiqueta), propiedades);
  nodo.append(...hijos);
  return nodo;
}

const copia = (dato) => structuredClone(dato);
const hayCambios = () => borrador !== null && JSON.stringify(borrador) !== original;

// ---------- Avisos ----------

function avisar(texto, { malo = false, deshacer, boton = 'Deshacer' } = {}) {
  $('aviso').hidden = !texto;
  $('aviso').dataset.tipo = malo ? 'corte' : 'info';
  $('aviso-texto').textContent = texto;
  $('deshacer').hidden = !deshacer;
  $('deshacer').textContent = boton;
  $('deshacer').onclick = deshacer ?? null;
}

/** Hace algo que puede fallar (guardar, leer) y, si falla, lo cuenta. */
function intentar(hacer) {
  try {
    return hacer();
  } catch (error) {
    avisar(error.message, { malo: true });
    return undefined;
  }
}

// ---------- FTP ----------

function pintarFtp() {
  const persona = perfilActual()?.nombre;
  const sinElegir = !persona && perfiles().length > 0;
  $('ftp-de').textContent = persona ? `FTP de ${persona}` : 'Tu FTP';
  $('ftp').disabled = sinElegir;
  $('ftp').value = ftp ?? '';
  $('ftp').removeAttribute('aria-invalid');
  $('ftp-nota').textContent = sinElegir ? 'Di antes quién va a rodar, en la portada.' : ftp
    ? 'Se queda guardado solo en este ordenador.'
    : 'Ponlo y verás los vatios de cada bloque. Se queda solo en este ordenador.';
}

$('ftp').addEventListener('input', () => {
  const vacio = $('ftp').value === '' && !$('ftp').validity.badInput;
  const valor = Number($('ftp').value);
  const vale = vacio || dentro(valor, LIMITES.fichaFtp);
  $('ftp').setAttribute('aria-invalid', !vale);
  if (!vale) return;
  ftp = vacio ? undefined : valor;
  intentar(() => guardarFtp(ftp));
  if (borrador) refrescar();
  else pintarBiblioteca(); // los que van en vatios cambian de color
});
$('ftp').addEventListener('change', () => {
  if ($('ftp').getAttribute('aria-invalid') === 'true') {
    avisar(`El FTP tiene que estar entre ${LIMITES.fichaFtp.min} y ${LIMITES.fichaFtp.max} W. Dejo el que había.`, { malo: true });
  }
  pintarFtp();
});

// ---------- Biblioteca ----------

const mandar = new Mandar({ alMandar: (texto) => avisar(texto) });

function pintarBiblioteca() {
  const mios = intentar(propios) ?? [];
  const todos = [...mios, ...serie];
  const cuantos = (carpeta) => todos.filter((e) => carpeta === 'todas' || e.carpeta === carpeta).length;

  $('carpetas').replaceChildren(...Object.entries({ todas: 'Todas', ...CARPETAS }).map(([clave, nombre]) => {
    const boton = crear('button', { type: 'button' }, nombre, crear('span', { className: 'cuantos', textContent: cuantos(clave) }));
    if (clave === abierta) boton.setAttribute('aria-current', 'true');
    boton.addEventListener('click', () => {
      abierta = clave;
      avisar('');
      pintarBiblioteca();
      $('carpetas').querySelector('[aria-current]').focus();
    });
    return boton;
  }));

  $('titulo-carpeta').textContent = CARPETAS[abierta] ?? 'Todos los entrenos';
  const orden = Object.keys(CARPETAS);
  const visibles = todos
    .filter((e) => abierta === 'todas' || e.carpeta === abierta)
    .sort((a, b) => orden.indexOf(a.carpeta) - orden.indexOf(b.carpeta) || a.nombre.localeCompare(b.nombre, 'es', { numeric: true }));
  $('lista').replaceChildren(...visibles.map(ficha));
  $('vacia').hidden = visibles.length > 0;
}

function ficha(entreno) {
  const datos = [CARPETAS[entreno.carpeta], formatoDuracion(duracion(entreno)), !entreno.id && 'de serie'].filter(Boolean).join(' · ');
  const abrir = crear('button', { type: 'button', className: 'abrir' },
    crear('strong', { textContent: entreno.nombre }), crear('small', { textContent: datos }), miniatura(entreno, ftp));
  abrir.addEventListener('click', () => editar(entreno));
  const tarjeta = crear('li', { className: 'caja' }, abrir);
  const accion = (texto, hacer) => {
    const boton = crear('button', { type: 'button', className: 'discreto', textContent: texto });
    boton.setAttribute('aria-label', `${texto} ${entreno.nombre}`);
    boton.addEventListener('click', () => intentar(hacer));
    return boton;
  };
  const aIntervals = accion('A Intervals', () => mandar.abrir(entreno));
  if (!entreno.id) {
    tarjeta.append(crear('div', { className: 'pie' }, aIntervals));
    return tarjeta;
  }
  tarjeta.append(crear('div', { className: 'pie' }, aIntervals,
    accion('Duplicar', () => {
      guardar({ ...entreno, id: undefined, nombre: `${entreno.nombre.slice(0, LIMITES.nombre - 8)} (copia)` });
      avisar(`Duplicado «${entreno.nombre}».`);
      pintarBiblioteca();
    }),
    accion('Exportar', () => exportar(entreno)),
    accion('Borrar', () => {
      borrar(entreno.id);
      pintarBiblioteca();
      avisar(`Borrado «${entreno.nombre}».`, {
        deshacer: () => intentar(() => {
          guardar(entreno);
          avisar(`Recuperado «${entreno.nombre}».`);
          pintarBiblioteca();
        }),
      });
      $('deshacer').focus();
    })));
  return tarjeta;
}

function exportar({ id, ...entreno }) {
  const nombre = entreno.nombre.normalize('NFD').replace(/[^\w -]/g, '').trim().replace(/\s+/g, '-').toLowerCase() || 'entreno';
  const direccion = URL.createObjectURL(new Blob([`${JSON.stringify(entreno, null, 2)}\n`], { type: 'application/json' }));
  crear('a', { href: direccion, download: `${nombre}.json` }).click();
  setTimeout(() => URL.revokeObjectURL(direccion), 10000);
}

$('traer').addEventListener('click', () => $('archivo').click());
$('archivo').addEventListener('change', async () => {
  const traidos = [];
  const fallos = [];
  for (const archivo of $('archivo').files) {
    try {
      let dato;
      try { dato = JSON.parse(await archivo.text()); } catch { throw new Error('No es un entreno de RoadAsturias'); }
      traidos.push(guardar({ ...leerEntreno(dato), id: undefined }).nombre);
    } catch (error) {
      fallos.push(`${archivo.name}: ${error.message}.`);
    }
  }
  $('archivo').value = '';
  pintarBiblioteca();
  avisar([traidos.length && `Traído: ${traidos.join(', ')}.`, ...fallos].filter(Boolean).join(' '), { malo: fallos.length > 0 });
});

$('nuevo').addEventListener('click', () => editar(entrenoNuevo(abierta === 'todas' ? 'otros' : abierta), true));

// ---------- Editor ----------

/** Al tirar de una barra, la duración salta de poco en poco si es corta y de mucho en mucho si es larga. */
const PASOS_TIEMPO = [[60, 5], [300, 15], [1200, 30], [Infinity, 60]]; // [hasta tantos segundos, salto]

const grafico = new Grafico($('grafico'), {
  alElegir: (bloque) => {
    const fila = $('bloques').children[bloque];
    fila.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    fila.querySelector('input').focus({ preventScroll: true });
  },
  alTirar: (tramo, { eje, parte, incremento }) => {
    const { bloques, unidad } = borrador;
    const bloque = bloques[tramo.bloque];
    if (eje === 'ancho') {
      const donde = tramo.tipo === 'descanso' ? bloque.descanso : bloque;
      const limites = tramo.tipo === 'descanso' ? LIMITES.entreSeries : LIMITES.segundos;
      const segundos = tramo.segundos + incremento;
      const paso = PASOS_TIEMPO.find(([hasta]) => segundos < hasta)[1];
      donde.segundos = incremento ? encajar(Math.round(segundos / paso) * paso, { min: 5, max: limites.max }) : tramo.segundos;
    } else {
      const paso = unidad === 'ftp' ? 1 : 5;
      const mover = (valor) => (incremento ? encajar(Math.round((valor + incremento) / paso) * paso, LIMITES[unidad]) : valor);
      if ('desde' in bloque) {
        if (parte !== 'hasta') bloque.desde = mover(tramo.desde);
        if (parte !== 'desde') bloque.hasta = mover(tramo.hasta);
      } else if (tramo.tipo === 'descanso') bloque.descanso.valor = mover(tramo.desde);
      else bloque.valor = mover(tramo.desde);
    }
    for (const campo of $('bloques').children[tramo.bloque].querySelectorAll('input')) campo.sincronizar?.();
    refrescar();
  },
});

/** Los bloques con uno cambiado de sitio. */
function movido(de, a) {
  const bloques = [...borrador.bloques];
  bloques.splice(a, 0, ...bloques.splice(de, 1));
  return bloques;
}

arrastrable($('bloques'), {
  asa: '.asa',
  alPasar: (de, a) => {
    grafico.pintar({ ...borrador, bloques: movido(de, a) }, ftp);
    grafico.resaltar(a);
  },
  alSoltar: (de, a) => {
    borrador.bloques = movido(de, a);
    pintarBloques();
  },
});

function editar(entreno, nuevo = false) {
  borrador = copia(entreno);
  original = JSON.stringify(borrador);
  avisar('');
  $('biblioteca').hidden = true;
  $('editor').hidden = false;
  $('sin-guardar').hidden = true;
  $('origen').textContent = nuevo ? 'Entreno nuevo' : entreno.id ? '' : 'Es de serie: al guardar se crea tu copia y este no se toca.';
  $('nombre').value = borrador.nombre;
  $('carpeta').value = borrador.carpeta;
  pintarBloques();
  scrollTo(0, 0);
  if (nuevo) $('nombre').focus();
}

function cerrarEditor() {
  borrador = null;
  $('editor').hidden = true;
  $('biblioteca').hidden = false;
  pintarBiblioteca();
  scrollTo(0, 0);
}

/** Lo que cambia mientras se escribe: gráfico, total y equivalencias. No toca los campos. */
function refrescar() {
  grafico.pintar(borrador, ftp);
  $('total').textContent = formatoDuracion(duracion(borrador));
  for (const hueco of $('bloques').querySelectorAll('.equivale')) hueco.textContent = hueco.calcular();
  for (const fila of $('bloques').children) fila.colorear();
  $('sin-colores').hidden = borrador.unidad === 'ftp' || Boolean(ftp);
}

function pintarBloques() {
  document.querySelector(`[name=unidad][value=${borrador.unidad}]`).checked = true;
  $('bloques').replaceChildren(...borrador.bloques.map(filaBloque));
  for (const boton of $('tipos').querySelectorAll('button')) boton.disabled = borrador.bloques.length >= LIMITES.bloques;
  refrescar();
}

/** Un campo de número. Lo que no vale se marca en rojo y, al salir, vuelve a un valor bueno. */
function campoNumero(nombre, limites, leer, poner, paso = 1) {
  const campo = crear('input', { type: 'number', inputMode: 'numeric', min: limites.min, max: limites.max, step: paso, value: leer() });
  campo.setAttribute('aria-label', nombre);
  campo.sincronizar = () => { campo.value = leer(); };
  campo.addEventListener('input', () => {
    const valor = campo.value === '' ? NaN : Number(campo.value);
    const vale = dentro(valor, limites);
    campo.setAttribute('aria-invalid', !vale);
    if (vale) { poner(valor); refrescar(); }
  });
  campo.addEventListener('change', () => {
    if (campo.value !== '') poner(encajar(Number(campo.value), limites));
    campo.value = leer();
    campo.removeAttribute('aria-invalid');
    refrescar();
  });
  return campo;
}

/** Minutos y segundos: dos campos que valen como uno. */
function campoTiempo(nombre, limites, leer, poner) {
  const minutos = crear('input', { type: 'number', inputMode: 'numeric', min: 0, max: Math.floor(limites.max / 60) });
  const segundos = crear('input', { type: 'number', inputMode: 'numeric', min: 0, max: 59, step: 5 });
  minutos.setAttribute('aria-label', `${nombre}, minutos`);
  segundos.setAttribute('aria-label', `${nombre}, segundos`);
  const escribir = () => {
    minutos.value = Math.floor(leer() / 60);
    segundos.value = leer() % 60;
  };
  escribir();
  minutos.sincronizar = escribir;
  const total = () => Number(minutos.value) * 60 + Number(segundos.value);
  const marcar = (mal) => [minutos, segundos].forEach((c) => c.setAttribute('aria-invalid', mal));
  const grupo = crear('span', { className: 'grupo' }, minutos, 'min', segundos, 's');
  grupo.addEventListener('input', () => {
    const vale = dentro(total(), limites);
    marcar(!vale);
    if (vale) { poner(total()); refrescar(); }
  });
  grupo.addEventListener('focusout', (evento) => {
    if (grupo.contains(evento.relatedTarget)) return;
    if (total() > 0) poner(encajar(total(), limites));
    escribir();
    marcar(false);
    refrescar();
  });
  return grupo;
}

function filaBloque(bloque, i) {
  const { unidad } = borrador;
  const letra = unidad === 'ftp' ? '%' : 'W';
  const otra = unidad === 'ftp' ? 'W' : '%';
  const grupo = (...hijos) => crear('span', { className: 'grupo' }, ...hijos);
  const potencia = (nombre, donde, clave) =>
    campoNumero(nombre, LIMITES[unidad], () => donde[clave], (v) => { donde[clave] = v; }, unidad === 'ftp' ? 1 : 5);
  const tiempo = (nombre, donde, limites = LIMITES.segundos) =>
    campoTiempo(nombre, limites, () => donde.segundos, (v) => { donde.segundos = v; });
  const equivale = (...valores) => {
    const hueco = crear('span', { className: 'equivale' });
    hueco.calcular = () => (ftp ? `= ${valores.map((leer) => enLaOtra(leer(), unidad, ftp)).join(' a ')} ${otra}` : '');
    return hueco;
  };

  const campos = crear('div', { className: 'campos' });
  if (bloque.tipo === 'series') {
    const descanso = grupo('con', tiempo('Descanso entre series', bloque.descanso, LIMITES.entreSeries), 'de descanso a',
      potencia('Potencia del descanso', bloque.descanso, 'valor'), letra, equivale(() => bloque.descanso.valor));
    const verDescanso = () => { descanso.hidden = bloque.repeticiones === 1; };
    verDescanso();
    campos.append(
      grupo(campoNumero('Número de series', LIMITES.repeticiones, () => bloque.repeticiones, (v) => { bloque.repeticiones = v; verDescanso(); }), '×',
        tiempo('Duración de cada serie', bloque), 'a', potencia('Potencia de la serie', bloque, 'valor'), letra, equivale(() => bloque.valor)),
      descanso,
    );
  } else if (bloque.tipo === 'constante') {
    campos.append(grupo(tiempo('Duración', bloque), 'a', potencia('Potencia', bloque, 'valor'), letra, equivale(() => bloque.valor)));
  } else {
    campos.append(grupo(tiempo('Duración', bloque), 'de', potencia('Potencia al empezar', bloque, 'desde'), 'a',
      potencia('Potencia al acabar', bloque, 'hasta'), letra, equivale(() => bloque.desde, () => bloque.hasta)));
  }

  const { bloques } = borrador;
  const boton = (dibujo, nombre, apagado, hacer) => {
    const b = crear('button', { type: 'button', textContent: dibujo, title: nombre, disabled: apagado });
    b.setAttribute('aria-label', `${nombre}: ${TIPOS[bloque.tipo]}, bloque ${i + 1}`);
    b.addEventListener('click', hacer);
    return b;
  };
  const mover = (a) => () => {
    borrador.bloques = movido(i, a);
    pintarBloques();
    // El foco sigue al bloque; si ya no puede ir más allá, pasa a la otra flecha
    const [subir, bajar] = $('bloques').children[a].querySelectorAll('.mover button');
    const [esta, laOtra] = a < i ? [subir, bajar] : [bajar, subir];
    (esta.disabled ? laOtra : esta).focus();
  };
  const fila = crear('li', { className: 'caja bloque' },
    crear('span', { className: 'asa', title: 'Arrastra para cambiarlo de sitio', ariaHidden: 'true' }),
    crear('h3', { textContent: TIPOS[bloque.tipo] }), campos,
    crear('div', { className: 'mover' },
      boton('↑', 'Subir', i === 0, mover(i - 1)),
      boton('↓', 'Bajar', i === bloques.length - 1, mover(i + 1)),
      boton('Duplicar', 'Duplicar', bloques.length >= LIMITES.bloques, () => {
        bloques.splice(i + 1, 0, copia(bloque));
        pintarBloques();
        $('bloques').children[i + 1].querySelector('input').focus();
      }),
      boton('Quitar', 'Quitar', bloques.length === 1, () => {
        bloques.splice(i, 1);
        pintarBloques();
        avisar(`Quitado: ${TIPOS[bloque.tipo].toLowerCase()}.`, {
          deshacer: () => {
            borrador.bloques.splice(i, 0, bloque);
            pintarBloques();
            avisar('');
          },
        });
      })));
  fila.colorear = () => {
    const color = (valor) => `var(--${claseZona(zona(valor, unidad, ftp))})`;
    const [arriba, abajo] = 'desde' in bloque ? [bloque.desde, bloque.hasta] : [bloque.valor, bloque.valor];
    fila.style.setProperty('--franja', `linear-gradient(${color(arriba)}, ${color(abajo)})`);
  };
  fila.addEventListener('pointerenter', () => grafico.resaltar(i));
  fila.addEventListener('pointerleave', () => grafico.resaltar());
  return fila;
}

$('zonas').append(...ZONAS.map(({ nombre }, i) => crear('li', { className: claseZona(i + 1), textContent: nombre })));

$('nombre').addEventListener('input', () => {
  borrador.nombre = $('nombre').value;
  avisar('');
});
$('carpeta').append(...Object.entries(CARPETAS).map(([clave, nombre]) => new Option(nombre, clave)));
$('carpeta').addEventListener('change', () => { borrador.carpeta = $('carpeta').value; });

for (const opcion of document.querySelectorAll('[name=unidad]')) {
  opcion.addEventListener('change', () => {
    if (!ftp) {
      document.querySelector(`[name=unidad][value=${borrador.unidad}]`).checked = true;
      avisar('Para pasar de % a vatios, o al revés, necesito tu FTP. Ponlo aquí arriba.');
      $('ftp').focus();
      return;
    }
    borrador = cambiarUnidad(borrador, opcion.value, ftp);
    avisar('');
    pintarBloques();
  });
}

$('tipos').append(...Object.entries(TIPOS).map(([tipo, nombre]) => {
  const boton = crear('button', { type: 'button', className: 'principal', textContent: `+ ${nombre}` });
  boton.addEventListener('click', () => {
    // La vuelta a la calma va al final: lo que se añada después se cuela delante
    const { bloques, unidad } = borrador;
    const sitio = tipo !== 'calma' && bloques.at(-1).tipo === 'calma' ? bloques.length - 1 : bloques.length;
    bloques.splice(sitio, 0, bloqueNuevo(tipo, unidad, ftp));
    pintarBloques();
    const fila = $('bloques').children[sitio];
    fila.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    fila.querySelector('input').focus({ preventScroll: true });
  });
  return boton;
}));

$('guardar').addEventListener('click', () => {
  if (!borrador.nombre.trim()) {
    avisar('Ponle un nombre antes de guardarlo.', { malo: true });
    $('nombre').focus();
    return;
  }
  const guardado = intentar(() => guardar(borrador));
  if (!guardado) return;
  if (abierta !== 'todas') abierta = guardado.carpeta;
  cerrarEditor();
  avisar(`Guardado «${guardado.nombre}» en ${CARPETAS[guardado.carpeta]}.`,
    cuentaDe(perfilActual()?.nombre) && { boton: 'Mandar a Intervals', deshacer: () => mandar.abrir(guardado) });
});

$('volver').addEventListener('click', () => {
  avisar('');
  if (!hayCambios()) { cerrarEditor(); return; }
  $('sin-guardar').hidden = false;
  $('quedarse').focus();
});
$('descartar').addEventListener('click', cerrarEditor);
$('quedarse').addEventListener('click', () => { $('sin-guardar').hidden = true; });

// ---------- Página ----------

addEventListener('beforeunload', (evento) => { if (hayCambios()) evento.preventDefault(); });
addEventListener('storage', () => {
  ftp = leerFtp();
  pintarFtp();
  if (borrador) refrescar();
  else pintarBiblioteca();
});

// Si se abrió desde la pantalla de rodar, esa sigue ahí con el rodillo conectado: basta con cerrar esta
$('rodar').addEventListener('click', (evento) => {
  if (!window.opener || window.opener.closed) return;
  evento.preventDefault();
  window.close();
});

document.documentElement.classList.toggle('dentro', window.parent !== window);
pintarFtp();
pintarBiblioteca();
deSerie().then((lista) => {
  serie = lista;
  if (!borrador) pintarBiblioteca();
}).catch((error) => avisar(`No he podido cargar los entrenos de serie (${error.message}). Los tuyos están bien.`, { malo: true }));
