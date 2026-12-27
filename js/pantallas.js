// En qué pantalla se está. Todas viven en esta misma página: cambiar de página cortaría el Bluetooth.
// Lo que sale en cada una lo dice index.html, con data-en.
const $ = (id) => document.getElementById(id);

const TITULOS = {
  menu: 'RoadAsturias',
  conexiones: 'Conexiones',
  indoor: 'Entreno indoor',
  ruta: 'Rodar por Asturias',
  velodromo: 'Velódromo',
  entrenos: 'Creador de entrenos',
  salidas: 'Mis salidas',
  grupeta: 'La grupeta',
};
const PARA_RODAR = ['indoor', 'ruta', 'velodromo'];

let actual = 'portada';
let vuelta = 'menu'; // adónde lleva el botón de volver
const oyentes = [];

export const pantalla = () => actual;

/** hacer(pantalla, desde): cada vez que se cambia. */
export function alIr(hacer) { oyentes.push(hacer); }

function poner(nueva) {
  if (nueva === actual) return;
  const desde = actual;
  // A Conexiones se va también a media salida: de ahí se vuelve a donde se estaba
  vuelta = nueva === 'conexiones' && PARA_RODAR.includes(desde) ? desde : 'menu';
  actual = nueva;
  document.body.dataset.pantalla = nueva;
  $('titulo').textContent = TITULOS[nueva] ?? '';
  $('volver').textContent = vuelta === 'menu' ? '‹ Menú' : '‹ Volver';
  for (const hacer of oyentes) hacer(nueva, desde);
  scrollTo(0, 0);
}

export function ir(nueva) {
  if (nueva === actual) return;
  poner(nueva);
  history.pushState({ pantalla: nueva }, '');
}

$('volver').addEventListener('click', () => ir(vuelta));

// El botón Atrás de Chrome va a la pantalla de antes. Rodando no saca del menú, que se perdería la conexión.
history.replaceState({ pantalla: actual }, '');
addEventListener('popstate', ({ state }) => {
  const pedida = state?.pantalla ?? 'portada';
  const rodando = document.body.classList.contains('rodando');
  poner(pedida === 'portada' && rodando ? 'menu' : pedida);
  if (pedida === 'portada' && rodando) history.pushState({ pantalla: 'menu' }, '');
  for (const cuadro of document.querySelectorAll('dialog[open]:not(#final)')) cuadro.close();
});
