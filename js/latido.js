// Un reloj que sigue a su hora con la página en segundo plano. A los de siempre Chrome los frena, y al rato los deja en una vez por minuto;
// a los que van en un hilo aparte, no.
const CADA = 250; // milisegundos

/** Llama a «hacer» cuatro veces por segundo mientras la página no esté a la vista. */
export function latir(hacer) {
  let hilo = null;
  const mirar = () => {
    if (document.visibilityState === 'visible') {
      hilo?.terminate();
      hilo = null;
    } else if (!hilo) {
      const codigo = URL.createObjectURL(new Blob([`setInterval(() => postMessage(0), ${CADA})`], { type: 'text/javascript' }));
      hilo = new Worker(codigo);
      URL.revokeObjectURL(codigo);
      hilo.onmessage = hacer;
    }
  };
  document.addEventListener('visibilitychange', mirar);
  mirar();
}
