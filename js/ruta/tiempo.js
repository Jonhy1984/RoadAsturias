// El botón del tiempo, en el menú de la carretera: «Como en la calle» o a mano. Se elige antes de empezar y se recuerda.
// Solo cambia los dibujos realistas: con los de siempre se ve apagado.
import { anotar } from '../app.js';
import { CIELOS, HORAS_DEL_DIA, Tiempo } from '../mundo/tiempo.js';

const CLAVE = 'roadasturias.tiempo';
const caja = document.getElementById('ruta-tiempo');
const [modo, hora, cielo] = ['modo', 'hora', 'cielo'].map((c) => caja.querySelector(`[name=${c}]`));
const graficos = document.querySelector('#ruta-graficos select');

export const tiempo = new Tiempo({ registrar: anotar });

const poner = () => {
  caja.querySelector('.a-mano').hidden = modo.value !== 'yo';
  tiempo.pide = { modo: modo.value, hora: hora.value, cielo: cielo.value };
};
try {
  const antes = JSON.parse(localStorage.getItem(CLAVE)) ?? {};
  if (['calle', 'yo'].includes(antes.modo)) modo.value = antes.modo;
  if (antes.hora in HORAS_DEL_DIA) hora.value = antes.hora;
  if (antes.cielo in CIELOS) cielo.value = antes.cielo;
} catch { /* nada guardado: como en la calle */ }
poner();
caja.addEventListener('change', () => { poner(); try { localStorage.setItem(CLAVE, JSON.stringify(tiempo.pide)); } catch { /* vale para esta vez */ } });

/** Con los dibujos de siempre no hay tiempo que poner. */
const vale = () => { const no = graficos.value === 'hoy'; for (const l of [modo, hora, cielo]) l.disabled = no; caja.classList.toggle('apagado', no); };
graficos.addEventListener('change', vale);
vale();
/** Lo que no se toca mientras se monta la carretera. */
export const quietos = (si) => { for (const l of [modo, hora, cielo]) l.disabled = si || graficos.value === 'hoy'; };
