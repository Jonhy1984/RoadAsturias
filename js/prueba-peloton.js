// Prueba aparte: ¿cuántos ciclistas mueve este PC? Rueda solo, con vatios inventados y sin conectar nada.
import { cargarModelo } from './dibujo/ciclista.js';
import { cargarRivales } from './dibujo/peloton.js';
import { Vista } from './dibujo/vista.js';
import { Rodada } from './rodada.js';

const $ = (id) => document.getElementById(id);
const TANDAS = [1, 8, 24]; // ciclistas en pista, contándote
const SEGUNDOS = 12;
const VATIOS = 230;

/** Sitios del pelotón: filas de tres a lo largo, contigo hacia la mitad y abajo. */
const huecos = [];
for (let fila = 1; fila <= 9; fila += 1) {
  for (const lado of [0, 1, 2]) huecos.push({ delante: (fila % 3 ? 1 : -1) * Math.ceil(fila / 1.6) * 2.5 + lado * 0.8, carril: 0.42 + lado * 0.85 });
}
huecos.unshift({ delante: 0.7, carril: 1.32 });

const rodada = new Rodada(performance.now());
let vista;
let tanda = 0;
let cuantos = TANDAS[0];
let midiendo = true;
let tiempos = [];
let empezo = 0;
let ultima = 0;
let anteriores = [];

/** Van y vienen un poco, cada uno a su aire, para que se vea vivo. */
function rivales(t) {
  return huecos.slice(0, cuantos - 1).map(({ delante, carril }, i) => {
    const sitio = rodada.sitio + delante + 0.7 * Math.sin(t / 3.1 + i * 2.3);
    const metros = Math.max(0, sitio - (anteriores[i] ?? sitio));
    anteriores[i] = sitio;
    return {
      sitio, metros, carril: carril + 0.1 * Math.sin(t / 2.3 + i), velocidad: rodada.velocidad,
      cadencia: 84 + (i * 5) % 14, vatios: VATIOS, dePie: Math.sin(t / 5 + i * 1.9) > 0.86,
    };
  });
}

function apuntar() {
  const orden = tiempos.sort((a, b) => a - b);
  const tipico = orden[Math.floor(orden.length / 2)];
  const fila = $('tabla').tBodies[0].insertRow();
  for (const texto of [cuantos, Math.round(1000 / tipico), `${5 - vista.calidad} de 5`]) fila.insertCell().textContent = texto;
  $('tabla').hidden = false;
}

function cambiar(n) {
  cuantos = n;
  anteriores = [];
  tiempos = [];
  empezo = performance.now();
  $('cuantos').textContent = `En pista: ${n}`;
}

function imagen(ahora) {
  requestAnimationFrame(imagen);
  const milisegundos = ahora - ultima;
  ultima = ahora;
  const antes = rodada.sitio;
  rodada.avanzar(performance.now(), { vatios: VATIOS, estado: 'en marcha' });
  const dt = Math.min(milisegundos / 1000, 0.1);
  vista.mover(dt, { sitio: rodada.sitio, velocidad: rodada.velocidad, vatios: VATIOS, cadencia: 88, metros: Math.max(0, rodada.sitio - antes), ftp: 250 }, rivales(ahora / 1000));
  vista.pintar();
  vista.vigilarFluidez(milisegundos);
  if (!midiendo) return;
  const lleva = (performance.now() - empezo) / 1000;
  // Los dos primeros segundos no cuentan: es el acomodo
  if (lleva > 2 && milisegundos < 500) tiempos.push(milisegundos);
  $('que').textContent = `Midiendo con ${cuantos === 1 ? 'uno solo' : `${cuantos} ciclistas`}… quedan ${Math.max(0, Math.ceil(SEGUNDOS * (TANDAS.length - tanda) - lleva))} s. No cambies de ventana.`;
  if (lleva < SEGUNDOS || !tiempos.length) return;
  apuntar();
  tanda += 1;
  if (tanda < TANDAS.length) { cambiar(TANDAS[tanda]); return; }
  midiendo = false;
  $('que').textContent = 'Listo. Mándale a Claude una captura de esta tabla. Ahora puedes curiosear con los botones de abajo.';
  $('mandos').hidden = false;
}

try {
  const [modelo, mallas] = await Promise.all([cargarModelo(), cargarRivales()]);
  vista = await Vista.crear($('mundo'), modelo, 'dia');
  await vista.ponerRivales(modelo, mallas);
  const medir = () => vista.medir(innerWidth, innerHeight);
  addEventListener('resize', medir);
  medir();
  $('tarjeta').textContent = `${vista.tarjeta} · ${innerWidth}×${innerHeight}`;
  $('cuantos').addEventListener('click', () => cambiar(TANDAS[(TANDAS.indexOf(cuantos) + 1) % TANDAS.length]));
  $('camara').addEventListener('click', () => { $('camara').textContent = `Cámara: ${vista.cambiarCamara()}`; });
  $('ambiente').addEventListener('click', () => {
    const nuevo = vista.ambiente === 'dia' ? 'noche' : 'dia';
    vista.ponerAmbiente(nuevo);
    $('ambiente').textContent = nuevo === 'dia' ? 'Luz: de día' : 'Luz: de noche';
  });
  globalThis.prueba = { vista, rodada, rivales, cambiar }; // para las pruebas
  cambiar(TANDAS[0]);
  ultima = performance.now();
  requestAnimationFrame(imagen);
} catch (error) {
  $('que').textContent = `No arranca: ${error.message}`;
}
