// El cuadro de la charla: las caras, lo que se dice y los botones. Es el mismo por teléfono y rodando; solo cambia de sitio (css/grupeta.css).
import { ajustar, ajustes } from './ajustes.js';
import { companero, nombres, retratoDe } from './companeros.js';
import { enDolares } from './cuenta.js';
import { grupeta } from './grupeta.js';
import { VELOCIDADES } from './voz.js';

const $ = (id) => document.getElementById(id);
const { charla, voz } = grupeta;
const escribir = (id, texto) => { if ($(id).textContent !== texto) $(id).textContent = texto; };

function estado() {
  switch (charla.estado) {
    case 'pensando': return charla.dicho ? '' : 'Llamando…';
    case 'escuchando': return charla.idioma === 'es-ES' ? 'Dilo en español' : 'Te toca';
    case 'callados': return 'Callados';
    case 'dormida': return '¿Sigues ahí?';
    default: return charla.soloEscucha ? 'Tú solo escucha' : '';
  }
}

function pintarCaras() {
  const caja = $('charla-caras');
  if (caja.dataset.quienes !== charla.quienes.join()) {
    caja.dataset.quienes = charla.quienes.join();
    caja.replaceChildren(...charla.quienes.map((id) => {
      const cara = document.createElement('figure');
      cara.dataset.id = id;
      const foto = Object.assign(document.createElement('img'), { src: retratoDe(id), alt: '' });
      const nombre = Object.assign(document.createElement('figcaption'), { textContent: companero(id).nombre });
      cara.append(foto, nombre);
      return cara;
    }));
  }
  for (const cara of caja.children) cara.classList.toggle('habla', cara.dataset.id === charla.habla);
}

function pintar() {
  const { viva, dicho } = charla;
  $('charla').hidden = !viva;
  if (!viva) return;
  pintarCaras();
  const { subtitulos, velocidad, volumen } = ajustes();
  const escucha = charla.estado === 'escuchando';
  // Sin voz inglesa en el aparato, el texto es lo único que hay
  const seLee = subtitulos || charla.despacio || !voz.hay || dicho?.quien === 'yo';
  $('charla').dataset.estado = charla.estado;
  escribir('charla-estado', charla.aviso || estado());
  $('charla-estado').classList.toggle('pega', Boolean(charla.aviso));
  escribir('charla-quien', escucha && charla.oyendo ? 'Tú' : !dicho || (!seLee && !escucha) ? '' : dicho.quien === 'yo' ? 'Tú' : companero(dicho.quien).nombre);
  escribir('charla-texto', escucha && charla.oyendo ? charla.oyendo : dicho && seLee ? dicho.texto : '');
  $('charla-sigo').hidden = charla.estado !== 'dormida';
  $('charla-callar').setAttribute('aria-pressed', charla.callados);
  escribir('charla-callar', charla.callados ? 'Que sigan' : 'Callar');
  $('charla-siguiente').hidden = grupeta.porTelefono;
  escribir('charla-colgar', grupeta.porTelefono ? 'Colgar' : 'Que se vayan');
  $('charla-escribir').hidden = !grupeta.porTelefono;
  $('charla-subtitulos').checked = subtitulos;
  escribir('charla-velocidad', VELOCIDADES[velocidad]);
  if (document.activeElement !== $('charla-volumen')) $('charla-volumen').value = volumen * 100;
  escribir('charla-gasto', grupeta.gastado === null ? 'De mentira: 0 $' : enDolares(grupeta.gastado));
}

const alPulsar = (id, hacer) => $(id).addEventListener('click', hacer);
alPulsar('charla-palabra', () => charla.comoSeDice());
alPulsar('charla-no', () => charla.noTePille());
alPulsar('charla-callar', () => charla.callar(!charla.callados));
alPulsar('charla-sigo', () => charla.seguir());
alPulsar('charla-colgar', () => grupeta.colgar());
$('charla-subtitulos').addEventListener('change', () => { ajustar({ subtitulos: $('charla-subtitulos').checked }); pintar(); });
alPulsar('charla-velocidad', () => {
  voz.velocidad = (voz.velocidad + 1) % VELOCIDADES.length;
  ajustar({ velocidad: voz.velocidad });
  pintar();
});
$('charla-volumen').addEventListener('input', () => {
  voz.volumen = $('charla-volumen').value / 100;
  ajustar({ volumen: voz.volumen });
});
$('charla-escribir').addEventListener('submit', (evento) => {
  evento.preventDefault();
  charla.escribir($('charla-frase').value);
  $('charla-frase').value = '';
});

let vivia = false;
grupeta.alCambiar(() => {
  pintar();
  if (vivia && !charla.viva) grupeta.acabadaSola();
  vivia = charla.viva;
});

/** La lista de «Tú dijiste / un nativo diría». Con quitar(id), cada una lleva su botón. */
export function listaDeFallos(fallos, quitar = null) {
  return fallos.map(({ id, tipo, dijiste, mejor, porque }) => {
    const fila = document.createElement('li');
    const parte = (clase, titulo, texto) => {
      const p = document.createElement('p');
      p.className = clase;
      p.append(Object.assign(document.createElement('small'), { textContent: titulo }), ` ${texto}`);
      return p;
    };
    fila.append(parte('dijiste', 'Tú dijiste', dijiste), parte('mejor', tipo === 'natural' ? 'Un nativo diría' : 'Lo correcto', mejor));
    if (porque) fila.append(Object.assign(document.createElement('p'), { className: 'porque', textContent: porque }));
    if (quitar) {
      const boton = Object.assign(document.createElement('button'), { type: 'button', className: 'discreto', textContent: 'Ya me lo sé' });
      boton.addEventListener('click', () => quitar(id));
      fila.append(boton);
    }
    return fila;
  });
}

/** Lo que ha dejado una charla, en una frase. guardado: true, false o, si Grace estuvo solo un rato, null. */
export function textoResultado({ quienes, fallos, guardado, pega }) {
  if (pega) return pega;
  if (!fallos.length) return `Con ${nombres(quienes)}, hoy no tengo nada que corregirte.`;
  if (guardado === null) return `De la charla con ${nombres(quienes)}. Se quedan en «Mis fallos», menos lo que dijiste con Grace.`;
  return guardado ? `De la charla con ${nombres(quienes)}. Se quedan en «Mis fallos».` : 'Estaba Grace, así que esto no se guarda: cuando lo cierres, se borra.';
}
