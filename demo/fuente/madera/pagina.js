// La página de prueba de La Madera: carga el tramo, lo rueda sola y deja cambiar de vista, de gráficos y de velocidad.
import { Recorrido } from '../../../js/mundo/recorrido.js';
import { ACABADOS, VistaRealista } from '../ruta/vista-realista.js';
import { orillas } from './orillas.js';
import { arreglarCasas, cargarReal, plantarReal } from './via.js';

const $ = (id) => document.getElementById(id);
const pide = new URLSearchParams(location.search);
const ORDEN = ['pro', 'media', 'baja'];

const via = await cargarReal('madera.json');
const [ABAJO, ARRIBA] = via.ficha.rodar;
const recorrido = new Recorrido(via);
let acabado = ORDEN.includes(pide.get('graficos')) ? pide.get('graficos') : 'media';
const vista = await VistaRealista.crear($('lienzo'), via, (parte) => { $('barra').value = parte; $('que').textContent = parte < 0.4 ? 'Levantando el monte' : 'Calculando las sombras'; }, {
  recorrido, inicio: ABAJO, acabado, archivo: 'madera.json', cargar: cargarReal,
  lugar: {
    calles: [], desde: ABAJO - 40, hasta: ARRIBA, tinte: 'madera/', plantar: plantarReal, monte: [['corzo', 'corzo'], ['corzo']], arreglar: arreglarCasas, orillas,
  },
});
let [rodado, corre, kmh, antes] = [Number(pide.get('m') ?? 0) + ABAJO, false, Number(pide.get('kmh') ?? 22), 0];
const medir = () => vista.medir(innerWidth, innerHeight);
addEventListener('resize', medir);
medir();

function poner() {
  $('falta').textContent = `Faltan ${Math.max(0, Math.round((ARRIBA - rodado) / 10) * 10)} m`;
  $('cuesta').textContent = `${recorrido.punto(rodado).pendiente.toFixed(1).replace('.', ',')} % · ${Math.round(recorrido.punto(rodado).y)} m de altitud`;
  $('fps').textContent = vista.imagenesPorSegundo || '…';
  $('detalle').textContent = vista.resumen.split(', ').slice(1, 3).join(', ');
}
function paso(ahora) {
  const dt = Math.min(0.1, (ahora - antes) / 1000);
  antes = ahora;
  const v = corre ? kmh / 3.6 : 0;
  rodado += v * dt;
  if (rodado >= ARRIBA) { rodado = ARRIBA; corre = false; $('pausa').textContent = 'Otra vez'; }
  vista.mover(dt, { rodado, velocidad: v, vatios: v ? 210 : 0, cadencia: v ? 80 : 0, metros: v * dt, ftp: 280 });
  vista.pintar();
  requestAnimationFrame(paso);
}
const abajo = () => { rodado = ABAJO; vista.escena.s = rodado; vista.saltar(); };
const seguir = (si) => { corre = si; $('pausa').textContent = si ? 'Pausar' : 'Seguir'; };
$('camara').onclick = () => { $('camara').textContent = `Vista: ${vista.cambiarCamara()}`; };
$('graficos').onclick = async () => { acabado = ORDEN[(ORDEN.indexOf(acabado) + 1) % 3]; $('graficos').textContent = `Gráficos: ${ACABADOS[acabado].nombre}`; await vista.ponerAcabado(acabado); };
$('pausa').onclick = () => { if (rodado >= ARRIBA) abajo(); seguir(!corre); };
$('inicio').onclick = () => { abajo(); seguir(true); };
$('velocidad').oninput = (e) => { kmh = Number(e.target.value); $('cuanto').textContent = `${kmh} km/h`; };
$('graficos').textContent = `Gráficos: ${ACABADOS[acabado].nombre}`;
if (pide.has('vista')) $('camara').textContent = `Vista: ${vista.cambiarCamara(Number(pide.get('vista')))}`;
$('barra').hidden = true;
$('que').textContent = 'Listo';
$('rodar').hidden = false;
$('rodar').onclick = () => { document.body.classList.remove('de-entrada'); antes = performance.now(); seguir(true); requestAnimationFrame(paso); setInterval(poner, 250); };
Object.assign(globalThis, { vista, via, recorrido, poner, ir: (m) => { rodado = ABAJO + m; vista.escena.s = rodado; vista.saltar(); } });
