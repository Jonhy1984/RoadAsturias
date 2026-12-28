// El centro de la extensión: junta la página de RoadAsturias con las que estén a la vista, y lleva el archivo a la de Garmin.
const GARMIN = 'https://connect.garmin.com/modern/import-data';
const PACIENCIA = 3000; // milisegundos sin la página de RoadAsturias antes de darla por perdida
const VALE = 15 * 60000; // lo que se guarda un archivo sin subir
let juego = null; // la página que está rodando
let ultimo = null; // lo último que ha contado
const teles = new Set();

const decirATodas = (mensaje) => { for (const tele of teles) tele.postMessage(mensaje); };
/** Lo miran las demás páginas para saber si tienen que enseñar algo. */
const guardar = (activa) => chrome.storage.local.set({ activa });

function mirarSiFalta() {
  setTimeout(() => {
    if (juego || !teles.size) return;
    decirATodas({ perdida: true });
    guardar(false);
  }, PACIENCIA);
}

function entraJuego(puerto) {
  juego = puerto;
  const { tab } = puerto.sender;
  chrome.storage.local.set({ activa: true, pestana: tab.id });
  chrome.tabs.update(tab.id, { autoDiscardable: false }); // que Chrome no la cierre para ahorrar memoria
  puerto.onMessage.addListener((datos) => {
    ultimo = { ...ultimo, ...datos };
    decirATodas({ datos });
    if (ultimo.estado === 'parada') { guardar(false); juego = null; ultimo = null; puerto.disconnect(); }
  });
  puerto.onDisconnect.addListener(() => {
    if (juego !== puerto) return;
    juego = null;
    ultimo = null;
    if (teles.size) mirarSiFalta();
    else setTimeout(() => { if (!juego) guardar(false); }, PACIENCIA);
  });
}

function entraTele(puerto) {
  teles.add(puerto);
  if (ultimo) puerto.postMessage({ datos: ultimo });
  if (!juego) mirarSiFalta();
  puerto.onMessage.addListener(({ orden }) => {
    if (orden === 'ir') irAlJuego();
    else juego?.postMessage({ orden });
  });
  puerto.onDisconnect.addListener(() => teles.delete(puerto));
}

chrome.runtime.onConnect.addListener((puerto) => (puerto.name === 'juego' ? entraJuego : entraTele)(puerto));
// Si Chrome se cerró a media salida, que no se quede puesto
chrome.runtime.onStartup.addListener(() => guardar(false));
chrome.runtime.onInstalled.addListener(() => guardar(false));

async function irAlJuego() {
  const { pestana } = await chrome.storage.local.get('pestana');
  try {
    const { windowId } = await chrome.tabs.update(pestana, { active: true });
    chrome.windows.update(windowId, { focused: true });
  } catch { /* ya no está */ }
}

// ---------- Garmin ----------

async function abrirGarmin({ nombre, datos }, tab) {
  // Antes de abrirla, para que la página ya lo encuentre
  await chrome.storage.session.set({ fit: { nombre, datos, cuando: Date.now(), de: tab.id } });
  const { id } = await chrome.tabs.create({ url: GARMIN, index: tab.index + 1, windowId: tab.windowId });
  const { fit } = await chrome.storage.session.get('fit');
  if (fit) await chrome.storage.session.set({ fit: { ...fit, en: id } });
}

async function pendiente(tab) {
  const { fit } = await chrome.storage.session.get('fit');
  return fit && Date.now() - fit.cuando < VALE && (fit.en ?? tab) === tab ? fit : null;
}

async function acabarGarmin(tab, resultado) {
  const fit = await pendiente(tab);
  if (!fit) return;
  await chrome.storage.session.remove('fit');
  chrome.tabs.sendMessage(fit.de, { garmin: resultado }).catch(() => {});
  if (['subida', 'estaba'].includes(resultado.estado)) chrome.tabs.update(fit.de, { active: true }).catch(() => {});
}

chrome.runtime.onMessage.addListener((mensaje, { tab }, contestar) => {
  if (mensaje.subir) abrirGarmin(mensaje.subir, tab).then(() => contestar(true));
  else if (mensaje.dameFit) pendiente(tab.id).then((fit) => contestar(fit && { nombre: fit.nombre, datos: fit.datos }));
  else if (mensaje.garmin) acabarGarmin(tab.id, mensaje.garmin).then(() => contestar(true));
  else return false;
  return true; // se contesta luego
});
chrome.tabs.onRemoved.addListener((id) => acabarGarmin(id, { estado: 'no', detalle: 'se ha cerrado la página de Garmin' }));
