// Cambiar de orden las filas de una lista arrastrándolas. No sabe nada de entrenos.

const UMBRAL = 5; // píxeles antes de contar como arrastre, para no confundirlo con un clic
const BORDE = 70; // cerca del borde de la ventana, la página se desplaza sola

/**
 * Con ratón vale agarrar cualquier hueco de la fila; con el dedo, solo el asa, para poder
 * desplazar la página. alPasar(de, a) avisa mientras se arrastra y alSoltar(de, a) al final.
 * Si se cancela (Escape), alSoltar recibe el mismo sitio dos veces.
 */
export function arrastrable(lista, { asa, alPasar, alSoltar }) {
  let viaje = null;

  lista.addEventListener('pointerdown', (evento) => {
    const fila = evento.target.closest('li');
    if (viaje || !fila || evento.button !== 0 || lista.children.length < 2) return;
    if (evento.target.closest('input, button, select')) return;
    if (evento.pointerType !== 'mouse' && !evento.target.closest(asa)) return;
    viaje = { fila, puntero: evento.pointerId, inicio: evento.clientY + scrollY, y: evento.clientY, activo: false };
  });

  function empezar() {
    const filas = [...lista.children];
    const cajas = filas.map((f) => ({ arriba: f.getBoundingClientRect().top + scrollY, alto: f.offsetHeight }));
    const de = filas.indexOf(viaje.fila);
    const hueco = cajas[1].arriba - cajas[0].arriba - cajas[0].alto;
    Object.assign(viaje, { activo: true, filas, cajas, de, a: de, paso: cajas[de].alto + hueco });
    viaje.fila.setPointerCapture(viaje.puntero);
    viaje.fila.classList.add('volando');
    lista.classList.add('ordenando');
    viaje.reloj = requestAnimationFrame(desplazar);
  }

  function colocar() {
    const { filas, cajas, de, paso } = viaje;
    const ultima = cajas.at(-1);
    const recorrido = Math.min(ultima.arriba + ultima.alto - cajas[de].alto - cajas[de].arriba,
      Math.max(cajas[0].arriba - cajas[de].arriba, viaje.y + scrollY - viaje.inicio));
    // Cada vecina se aparta cuando el borde que avanza pasa de su mitad
    const [arriba, abajo] = [cajas[de].arriba + recorrido, cajas[de].arriba + recorrido + cajas[de].alto];
    const mitad = (c) => c.arriba + c.alto / 2;
    const a = de + cajas.filter((c, i) => i > de && abajo > mitad(c)).length - cajas.filter((c, i) => i < de && arriba < mitad(c)).length;
    filas.forEach((f, i) => {
      const aparta = i > de && i <= a ? -paso : i < de && i >= a ? paso : 0;
      f.style.transform = `translateY(${i === de ? recorrido : aparta}px)`;
    });
    if (a !== viaje.a) {
      viaje.a = a;
      alPasar(de, a);
    }
  }

  function desplazar() {
    if (!viaje?.activo) return;
    const falta = viaje.y < BORDE ? viaje.y - BORDE : Math.max(0, viaje.y - (innerHeight - BORDE));
    if (falta) {
      scrollBy(0, falta / 5);
      colocar();
    }
    viaje.reloj = requestAnimationFrame(desplazar);
  }

  function acabar(vale) {
    if (!viaje) return;
    const { activo, reloj, filas, fila, de, a } = viaje;
    viaje = null;
    if (!activo) return;
    cancelAnimationFrame(reloj);
    fila.classList.remove('volando');
    lista.classList.remove('ordenando');
    for (const f of filas) f.style.transform = '';
    alSoltar(de, vale ? a : de);
  }

  addEventListener('pointermove', (evento) => {
    if (evento.pointerId !== viaje?.puntero) return;
    viaje.y = evento.clientY;
    if (!viaje.activo && Math.abs(viaje.y + scrollY - viaje.inicio) > UMBRAL) empezar();
    if (viaje.activo) colocar();
  });
  addEventListener('pointerup', (evento) => { if (evento.pointerId === viaje?.puntero) acabar(true); });
  addEventListener('pointercancel', (evento) => { if (evento.pointerId === viaje?.puntero) acabar(false); });
  addEventListener('keydown', (evento) => { if (evento.key === 'Escape') acabar(false); });
}
