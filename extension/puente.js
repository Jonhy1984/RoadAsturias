// En la página de RoadAsturias: lleva lo que ella cuenta a la extensión, y al revés lo que se pulse encima de la tele.
const YO = 'roadasturias-extension';
const raiz = document.documentElement;
raiz.dataset.tele = chrome.runtime.getManifest().version;

let puerto = null;
let ultimo = {}; // todo lo contado, para repetirlo si se corta con la extensión
let rodando = false;

const alJuego = (mensaje) => postMessage({ de: YO, ...mensaje }, location.origin);

function conectar() {
  if (puerto || !rodando) return;
  try {
    puerto = chrome.runtime.connect({ name: 'juego' });
  } catch {
    delete raiz.dataset.tele; // han quitado o cambiado la extensión con la página abierta
    return;
  }
  puerto.onMessage.addListener(({ orden }) => alJuego({ orden }));
  puerto.onDisconnect.addListener(() => { puerto = null; setTimeout(conectar, 300); });
  puerto.postMessage(ultimo);
}

addEventListener('message', async ({ source, origin, data }) => {
  if (source !== window || origin !== location.origin || data?.de !== 'roadasturias') return;
  if (data.garmin) {
    try { await chrome.runtime.sendMessage({ subir: data.garmin }); } catch { alJuego({ garmin: { estado: 'no', detalle: 'la extensión no contesta; recarga esta página' } }); }
  }
  if (!data.datos) return;
  ultimo = { ...ultimo, ...data.datos };
  rodando = ultimo.estado !== 'parada';
  if (puerto) puerto.postMessage(data.datos);
  else conectar();
});
chrome.runtime.onMessage.addListener(({ garmin }) => { if (garmin) alJuego({ garmin }); });
