// Aparatos Bluetooth de mentira para las pruebas en Chromium. Se mete tal cual en la página.

// window.falso: el rodillo obedece como dice la norma FTMS, y se queja si se le habla sin mando
// o con dos operaciones a la vez. Los pedales marcan un 6 % más que él, y el 52 % con la izquierda.
export function ponerFalsos() {
  const falso = { ordenes: [], cadencia: 90, hechos: 0, pedido: null, cuesta: null, conMando: false, contesta: true, niega: false, solapes: 0 };
  window.falso = falso;
  const esperar = (ms) => new Promise((listo) => setTimeout(listo, ms));
  const crearAparato = (name, canales) => {
    const aparato = Object.assign(new EventTarget(), { name, mudo: false });
    let ocupado = false;
    const operacion = async (hacer) => {
      if (ocupado) { falso.solapes += 1; throw new DOMException('GATT operation already in progress.', 'NetworkError'); }
      if (!aparato.gatt.connected) throw new DOMException('GATT Server is disconnected.', 'NetworkError');
      ocupado = true;
      await esperar(10);
      ocupado = false;
      return hacer?.();
    };
    aparato.avisar = (id, bytes) => {
      const canal = canales[id];
      if (!canal.oye || !aparato.gatt.connected) return;
      canal.value = new DataView(Uint8Array.from(bytes).buffer);
      canal.dispatchEvent(new Event('characteristicvaluechanged'));
    };
    for (const [id, extra] of Object.entries(canales)) {
      canales[id] = Object.assign(new EventTarget(), {
        startNotifications: () => operacion(() => { canales[id].oye = true; }),
        readValue: () => operacion(() => new DataView(Uint8Array.from(extra.bytes).buffer)),
        writeValueWithResponse: (bytes) => operacion(() => extra.escribir([...bytes])),
      });
    }
    aparato.gatt = {
      connected: false,
      connect: async () => {
        aparato.gatt.connected = true;
        return { getPrimaryService: async () => ({ getCharacteristic: async (id) => canales[id] ?? Promise.reject(new DOMException('no está', 'NotFoundError')) }) };
      },
      disconnect: () => {
        if (!aparato.gatt.connected) return;
        aparato.gatt.connected = false;
        falso.conMando = false;
        for (const canal of Object.values(canales)) canal.oye = false;
        aparato.dispatchEvent(new Event('gattserverdisconnected'));
      },
    };
    return aparato;
  };
  const cuestaDe = (bytes) => new DataView(Uint8Array.from(bytes).buffer).getInt16(3, true) / 100;
  const obedecer = (bytes) => {
    const [codigo, bajo, alto] = bytes;
    falso.ordenes.push({ hora: performance.now(), codigo, vatios: codigo === 5 ? bajo + alto * 256 : undefined, ...(codigo === 17 && { cuesta: cuestaDe(bytes) }) });
    if (!falso.contesta) return;
    let resultado = 1;
    if (falso.niega) resultado = 5;
    else if (codigo === 0) falso.conMando = true;
    else if (!falso.conMando) resultado = 5;
    else if (codigo === 5) falso.pedido = bajo + alto * 256;
    else if (codigo === 17) falso.cuesta = cuestaDe(bytes);
    else if (codigo === 1) { falso.conMando = false; falso.pedido = null; }
    setTimeout(() => falso.rodillo.avisar(0x2ad9, [0x80, codigo, resultado]), 20);
  };
  falso.rodillo = crearAparato('KICKR FALSO', {
    indoor_bike_data: {}, 0x2ad9: { escribir: obedecer }, 0x2ada: {}, 0x2ad8: { bytes: [0, 0, 0xd0, 7, 1, 0] },
  });
  falso.pedales = crearAparato('ASSIOMA FALSO', { cycling_power_measurement: {} });
  const par = (n) => [Math.round(n) & 255, Math.round(n) >> 8];
  setInterval(() => {
    const meta = falso.cadencia ? falso.pedido ?? 120 : 0;
    falso.hechos = falso.cadencia ? falso.hechos + (meta - falso.hechos) * 0.12 : 0;
    if (!falso.rodillo.mudo) falso.rodillo.avisar('indoor_bike_data', [0x44, 0, 0, 0, ...par(falso.cadencia * 2), ...par(falso.hechos)]);
  }, 100);
  setInterval(() => { if (!falso.pedales.mudo) falso.pedales.avisar('cycling_power_measurement', [3, 0, ...par(falso.hechos * 1.06), 104]); }, 1000);
  Object.defineProperty(navigator, 'bluetooth', { configurable: true, value: {
    getAvailability: async () => true,
    requestDevice: async (o) => (o.optionalServices.includes('fitness_machine') ? falso.rodillo : falso.pedales),
  } });
}

/** Da a Parar y cierra el cuadro del final sin marcar nada. */
export async function parar(p) {
  await p.click('#parar');
  await p.click('#final-hacer:text-is("Solo guardarla")');
}

/** Va a una pantalla desde cualquier otra, pinchando como lo haría cualquiera. quien: el nombre de la tarjeta, si hay perfiles. */
export async function irA(p, sitio, quien) {
  const donde = () => p.evaluate(() => document.body.dataset.pantalla);
  if (await donde() === 'portada') await p.click(quien ? `.persona-posible:has(strong:text-is("${quien}"))` : '#sin-perfil, .persona-posible');
  if (await p.isVisible('#salir-carretera')) await p.click('#salir-carretera');
  if (await donde() === sitio) return;
  if (await donde() === 'velodromo') await p.click('#salir-velodromo');
  while (await donde() !== 'menu') await p.click('#volver');
  if (sitio !== 'menu') await p.click(`#ir-${sitio}`);
  if (sitio === 'velodromo') await p.waitForSelector('body.velodromo', { timeout: 60000 });
}
