// Con qué gráficos se ve la carretera. De fábrica, los de siempre; los realistas, solo en las carreteras que los tienen.
// La lista la enseña y la esconde ruta.js al elegir carretera.
import { ruta } from '../app.js';
import { RUTAS } from '../mundo/rutas.js';

const CLAVE = 'roadasturias.graficos';
const ACABADOS = ['pro', 'media', 'baja'];
const lista = document.querySelector('#ruta-graficos select');

const leer = () => { try { return localStorage.getItem(CLAVE); } catch { return null; } };
lista.value = ACABADOS.includes(leer()) ? leer() : 'hoy';
lista.addEventListener('change', () => { try { localStorage.setItem(CLAVE, lista.value); } catch { /* sin permiso para guardar: vale para esta vez */ } });

const hay = () => !ruta.elegida?.libre && Boolean(RUTAS.find((r) => r.archivo === ruta.elegida?.archivo)?.realista);

/** El acabado realista elegido, o null si toca el dibujo de siempre. */
export const graficos = () => (hay() && ACABADOS.includes(lista.value) ? lista.value : null);
