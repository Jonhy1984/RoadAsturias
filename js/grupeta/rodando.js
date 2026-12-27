// La grupeta, rodando: cuándo salen, cuándo te preguntan y cuándo te dejan en paz. Al rodillo no le toca nada: solo mira.
import { anotar, guardarEnDrive, medidas, rodada, ruta } from '../app.js';
import { Esfuerzo } from '../esfuerzo.js';
import { puertoEn } from '../mundo/puertos.js';
import { alIr, pantalla } from '../pantallas.js';
import { leerFtp } from '../perfiles/almacen.js';
import { ajustes } from './ajustes.js';
import { sortear } from './companeros.js';
import { grupeta } from './grupeta.js';
import { listaDeFallos, textoResultado } from './panel.js';

const $ = (id) => document.getElementById(id);
const PARA_RODAR = ['indoor', 'ruta', 'velodromo'];
const [CADA, SALEN] = [250, 20000]; // milisegundos entre vistazo y vistazo, y rodados hasta que aparecen
const MAXIMO = 6; // fallos que se enseñan al parar: más no se leen
const CERCA = 2500; // metros a los que un pueblo es «este»
const NO_ES_PUEBLO = /^(Pie|Subida|Cruce|Escalera|Puente|Zona|A la vera|La vieja|El Molinón|La Huesera|Cueña|Lago|Alto|Collada|Mirador|Puerto)|pie de/;
const { charla } = grupeta;
const esfuerzo = new Esfuerzo();
let rodado = 0; // milisegundos de esta salida
let despedidos = false; // les has dicho que se vayan: hoy ya no salen solos
let antes = performance.now();
/** Lo pone en-ruta.js: hay un cruce encima u otro ciclista está hablando. */
let silencio = false;
export const pedirSilencio = (si) => { silencio = si; };

/** Por dónde se va, contado para ellos: { donde, pueblo }. */
function contexto() {
  if (grupeta.porTelefono) return { donde: 'You are all on the phone. Nobody is cycling.' };
  const { elegida } = ruta;
  if (!elegida || pantalla() !== 'ruta') return { donde: pantalla() === 'velodromo' ? 'Riding laps of a velodrome in a cycling game.' : 'Pedalling on an indoor trainer.' };
  const { recorrido, libre } = elegida;
  const m = ruta.sitio(rodada.metros);
  const via = libre ? recorrido.pieza(m).via : recorrido.via;
  const { s, vuelve } = recorrido.punto(m);
  const [pueblo, lejos] = via.ficha.sitios.filter(([n]) => !NO_ES_PUEBLO.test(n)).map(([n, donde]) => [n.split(', por ')[0], Math.abs(donde - s)]).reduce((a, b) => (b[1] < a[1] ? b : a), [null, CERCA]);
  const puerto = puertoEn(via, s, vuelve);
  return {
    pueblo: lejos < CERCA ? pueblo : null,
    donde: `Riding together in a cycling game along a real road in Asturias${pueblo ? `, near ${pueblo}` : ''}${puerto ? `, climbing ${puerto.nombre}` : ''}. You can mention the place or ask about it.`,
  };
}
grupeta.preparar({ contexto, registrar: anotar });

const salir = (menos = []) => grupeta.llamar(sortear(grupeta.memoria, { menos }), { porTelefono: false });

function vistazo() {
  const ahora = performance.now();
  const ms = Math.min(ahora - antes, 2000);
  antes = ahora;
  const { estado, vatios = 0, plan } = medidas();
  const enMarcha = estado === 'en marcha';
  const { compania, series } = ajustes();
  if (enMarcha) {
    rodado += ms;
    esfuerzo.actualizar(ms / 1000, { vatios, ftp: leerFtp(), plan });
  }
  if (estado === 'parada') {
    if (grupeta.rodandoContigo || grupeta.deHoy.length) acabar();
    rodado = 0;
    despedidos = false;
  } else if (enMarcha && compania && !despedidos && !charla.viva && rodado > SALEN && PARA_RODAR.includes(pantalla())) salir();
  if (grupeta.rodandoContigo) {
    // Unos segundos antes de lo fuerte ya no se te pregunta: no te daría tiempo a contestar
    charla.soloEscucha = esfuerzo.fuerte || esfuerzo.yaViene;
    charla.frenada = !enMarcha || silencio || (esfuerzo.fuerte && series === 'silencio');
  }
  $('charla-volver').hidden = !(compania && estado !== 'parada' && !charla.viva && PARA_RODAR.includes(pantalla()));
}
setInterval(vistazo, CADA);

$('charla-siguiente').addEventListener('click', async () => {
  const { quienes } = charla;
  grupeta.colgar();
  salir(quienes);
});
$('charla-colgar').addEventListener('click', () => { despedidos = true; });
$('charla-volver').addEventListener('click', () => { despedidos = false; salir(); });

/** Se ha dado a Parar: lo que hay que corregir de todos los que han ido contigo sale en el cuadro del final. */
async function acabar() {
  grupeta.colgar();
  $('final-ingles').hidden = false;
  $('final-ingles-nota').textContent = 'Mirando qué se puede mejorar…';
  $('final-ingles-lista').replaceChildren();
  const de = await Promise.all(grupeta.deHoy.splice(0));
  if (medidas().estado === 'parada') guardarEnDrive();
  const fallos = de.flatMap((r) => r.fallos);
  const guardado = de.every((r) => r.guardado) ? true : de.some((r) => r.guardado && r.fallos.length) ? null : false;
  $('final-ingles-nota').textContent = textoResultado({
    quienes: [...new Set(de.flatMap((r) => r.quienes))], fallos, guardado, pega: fallos.length ? null : de.find((r) => r.pega)?.pega,
  });
  $('final-ingles-lista').replaceChildren(...listaDeFallos(fallos.slice(-MAXIMO)));
}
$('empezar').addEventListener('click', () => { $('final-ingles').hidden = true; });
$('final').addEventListener('close', () => { $('final-ingles').hidden = true; });

// Por teléfono, irse de la pantalla es colgar
alIr((nueva, desde) => { if (desde === 'grupeta' && charla.viva && grupeta.porTelefono) grupeta.colgar(); });
