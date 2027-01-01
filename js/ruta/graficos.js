// Con qué gráficos se ve la carretera. De fábrica, los de siempre; los realistas, solo donde los hay: una carretera entera o,
// en las rutas que pasan por Gijón, el trozo del Muro al final del túnel.
// La lista la enseña y la esconde ruta.js al elegir carretera.
import { ruta } from '../app.js';
import { pasaPorGijon } from '../mundo/encaje-gijon.js';
import { RUTAS } from '../mundo/rutas.js';

const CLAVE = 'roadasturias.graficos';
const ACABADOS = ['pro', 'media', 'baja'];
const lista = document.querySelector('#ruta-graficos select');

const leer = () => { try { return localStorage.getItem(CLAVE); } catch { return null; } };
lista.value = ACABADOS.includes(leer()) ? leer() : 'hoy';
lista.addEventListener('change', () => { try { localStorage.setItem(CLAVE, lista.value); } catch { /* sin permiso para guardar: vale para esta vez */ } });

const entera = () => !ruta.elegida?.libre && Boolean(RUTAS.find((r) => r.archivo === ruta.elegida?.archivo)?.realista);
/** Si solo es realista el trozo de Gijón. Rodando libre se puede llegar desde cualquier sitio. */
export const soloGijon = () => Boolean(ruta.elegida?.libre) || pasaPorGijon(ruta.elegida?.via);

/** El acabado realista elegido, o null si toca el dibujo de siempre. */
export const graficos = () => ((entera() || soloGijon()) && ACABADOS.includes(lista.value) ? lista.value : null);
