// Página de prueba: rueda por una carretera con vatios simulados. No toca los aparatos ni guarda nada.
import { cargarModelo } from './dibujo/ciclista.js';
import { VistaCarretera } from './dibujo/vista-carretera.js';
import { avanzar, PESO_DE_EJEMPLO } from './fisica/velocidad.js';
import { cargarCarretera } from './mundo/carretera.js';

const $ = (id) => document.getElementById(id);
const conComa = (n, d) => n.toLocaleString('es-ES', { minimumFractionDigits: d, maximumFractionDigits: d });
const FTP = 220; // de ejemplo, para que el muñeco sepa cuándo ponerse de pie

const estado = { rodado: 0, velocidad: 0, parado: false };
let via;
let vista;
let antes = 0;

function pintarPerfil() {
  const { y } = via.ficha;
  const [min, max] = [Math.min(...y) - 15, Math.max(...y) + 10];
  const puntos = [];
  for (let i = 0; i < y.length; i += 20) puntos.push(`${((i / (y.length - 1)) * 1000).toFixed(1)},${(100 - ((y[i] - min) / (max - min)) * 100).toFixed(1)}`);
  $('monte').setAttribute('d', `M0,100L${puntos.join('L')}L1000,100Z`);
}

function avance(dt) {
  const vatios = estado.parado ? 0 : Number($('vatios').value);
  const { pendiente } = vista.recorrido.punto(estado.rodado);
  const paso = avanzar({ velocidad: estado.velocidad, segundos: dt, vatios, peso: PESO_DE_EJEMPLO, pendiente, frenar: estado.parado });
  estado.velocidad = paso.velocidad;
  estado.rodado += paso.metros;
  if (estado.rodado >= vista.recorrido.largo) {
    // De vuelta en Roces, se para
    estado.rodado = vista.recorrido.largo;
    estado.velocidad = 0;
  }
  vista.mover(dt, { rodado: estado.rodado, velocidad: estado.velocidad, vatios, cadencia: vatios > 20 ? 60 + Math.min(35, estado.velocidad * 4) : 0, metros: paso.metros, ftp: FTP });
}

function cifras() {
  const p = vista.recorrido.punto(estado.rodado);
  $('velocidad').textContent = conComa(estado.velocidad * 3.6, 0);
  $('pendiente').textContent = conComa(Math.round(p.pendiente * 10) / 10 + 0, 1);
  $('kilometro').textContent = conComa(estado.rodado / 1000, 1);
  $('altura').textContent = conComa(p.y, 0);
  const x = (p.s / via.largo) * 1000;
  $('aqui').setAttribute('x1', x);
  $('aqui').setAttribute('x2', x);
  $('sentido').textContent = p.vuelve ? '← de vuelta a Roces' : 'hacia La Pola →';
}

function imagen(ahora) {
  requestAnimationFrame(imagen);
  const ms = ahora - antes;
  antes = ahora;
  avance(Math.min(ms / 1000, 0.1));
  cifras();
  vista.pintar();
  vista.vigilarFluidez(ms);
  $('fluidez').textContent = vista.imagenesPorSegundo ? `${vista.imagenesPorSegundo} imágenes por segundo · dibujo ${vista.dibujo}` : '';
}

function ir(metros) {
  estado.rodado = metros;
  vista.saltar();
}

async function empezar() {
  const inicio = performance.now();
  const [carretera, modelo] = await Promise.all([cargarCarretera('roces-la-pola'), cargarModelo()]);
  via = carretera;
  vista = await VistaCarretera.crear($('mundo'), via, modelo, (parte) => { $('cargando').textContent = `Montando la carretera… ${Math.round(parte * 100)} %`; });
  pintarPerfil();
  $('total').textContent = `de ${conComa(vista.recorrido.largo / 1000, 1)} km`;
  for (const [nombre, s] of via.ficha.sitios) $('sitios').add(new Option(nombre, s));
  $('sitios').add(new Option('La Pola, para volver', Math.round(vista.recorrido.mitad)));
  $('sitios').addEventListener('change', () => ir(Number($('sitios').value)));
  $('vatios').addEventListener('input', () => { $('vatios-texto').textContent = $('vatios').value; });
  $('camara').addEventListener('click', () => { $('camara').textContent = `Cámara: ${vista.cambiarCamara()}`; });
  $('parar').addEventListener('click', () => {
    estado.parado = !estado.parado;
    $('parar').textContent = estado.parado ? 'Seguir' : 'Parar';
  });
  const medir = () => vista.medir(innerWidth, innerHeight);
  addEventListener('resize', medir);
  medir();
  $('cargando').hidden = true;
  // Para las pruebas: rodar sin reloj y sacar cuentas
  globalThis.prueba = {
    via, vista, estado, ir, avance, cifras, segundosDeCarga: (performance.now() - inicio) / 1000,
  };
  if (new URLSearchParams(location.search).has('quieta')) return;
  antes = performance.now();
  requestAnimationFrame(imagen);
}

empezar().catch((error) => {
  $('cargando').hidden = false;
  $('cargando').textContent = `La carretera no arranca: ${error.message}`;
  console.error(error);
});
