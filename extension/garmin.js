// En la página de Garmin: si hay una salida esperando, la pone donde se importan archivos y pulsa el botón, como se haría a mano.
// No está en ningún manual de Garmin: si cambian la página, no la encontrará, y se dice.
const [SALE, ACABA] = [45000, 45000]; // milisegundos que se espera a que salga el hueco del archivo, y a que conteste Garmin
const BOTON = /^(import data|import|importar datos|importar)$/i;
const SUBE = /upload-service\/upload/;

const esperar = (ms) => new Promise((listo) => { setTimeout(listo, ms); });
async function hasta(mirar, ms) {
  for (const fin = Date.now() + ms; Date.now() < fin; await esperar(250)) {
    const hay = mirar();
    if (hay) return hay;
  }
  return null;
}
const visible = (nodo) => nodo.getClientRects().length > 0;

function cartel(texto) {
  const caja = document.createElement('div');
  caja.textContent = `RoadAsturias: ${texto}`;
  caja.style.cssText = 'position:fixed;left:50%;bottom:24px;translate:-50%;z-index:2147483647;max-width:90vw;padding:14px 22px;border-radius:14px;background:#17324d;color:#fff;font:700 18px/1.3 system-ui,sans-serif';
  document.documentElement.append(caja);
}

function poner(archivo) {
  const lleva = new DataTransfer();
  lleva.items.add(archivo);
  const hueco = document.querySelector('input[type=file]');
  if (hueco) {
    hueco.files = lleva.files;
    for (const tipo of ['input', 'change']) hueco.dispatchEvent(new Event(tipo, { bubbles: true }));
    return true;
  }
  const zona = [...document.querySelectorAll('[class*="dropzone" i], [class*="drop-zone" i]')].find(visible);
  if (!zona) return false;
  for (const tipo of ['dragenter', 'dragover', 'drop']) zona.dispatchEvent(new DragEvent(tipo, { bubbles: true, cancelable: true, dataTransfer: lleva }));
  return true;
}

/** Lo que ha contestado Garmin a la subida: su número, o null si no ha llegado a contestar. */
function respuesta() {
  return new Promise((listo) => {
    const mirar = (lista) => { const suya = lista.find(({ name, responseStatus }) => SUBE.test(name) && responseStatus); if (suya) listo(suya.responseStatus); };
    new PerformanceObserver((o) => mirar(o.getEntries())).observe({ type: 'resource' });
    setTimeout(() => listo(null), SALE + ACABA);
  });
}

async function subir({ nombre, datos }) {
  const archivo = new File([Uint8Array.from(atob(datos), (c) => c.charCodeAt(0))], nombre, { type: 'application/octet-stream' });
  const contesta = respuesta();
  if (!await hasta(() => poner(archivo), SALE)) return { estado: 'no', detalle: 'no encuentro dónde poner el archivo en la página de Garmin' };
  // El menú de arriba también tiene un «Importar datos», pero es un enlace
  const boton = await hasta(() => [...document.querySelectorAll('button, input[type=submit]')].find((b) => BOTON.test((b.textContent || b.value).trim()) && visible(b) && !b.disabled && !b.closest('header, nav')), 10000);
  boton?.click();
  const numero = await contesta;
  if (numero === 409) return { estado: 'estaba' };
  if (numero >= 200 && numero < 300) return { estado: 'subida' };
  return { estado: 'no', detalle: numero ? `Garmin ha contestado con un error ${numero}` : boton ? 'Garmin no ha contestado a tiempo' : 'no encuentro el botón de importar' };
}

(async () => {
  const fit = await chrome.runtime.sendMessage({ dameFit: true });
  if (!fit) return;
  // Si había que entrar con la cuenta, Garmin deja después en su portada
  if (!/import-data/.test(location.pathname)) {
    if (!/sign-?in|login/i.test(location.pathname)) location.assign('/modern/import-data');
    return;
  }
  const resultado = await subir(fit);
  if (resultado.estado === 'no') cartel(`${resultado.detalle}. Vuelve a RoadAsturias y descarga el archivo para subirlo a mano.`);
  await chrome.runtime.sendMessage({ garmin: resultado });
})();
