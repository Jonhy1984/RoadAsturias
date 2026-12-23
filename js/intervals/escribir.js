// Pasa un entreno de los nuestros al texto con el que los escribe Intervals.
// Formato de allí: forum.intervals.icu/t/workout-builder-syntax-quick-guide/123701

const tiempo = (s) => `${s >= 60 ? `${Math.floor(s / 60)}m` : ''}${s % 60 ? `${s % 60}s` : ''}`;

export function escribirEntreno({ unidad, bloques }) {
  const letra = unidad === 'ftp' ? '%' : 'w';
  const paso = (que, segundos, valor) => `- ${que} ${tiempo(segundos)} ${valor}${letra}`;
  const rampa = (que, { segundos, desde, hasta }) => (desde === hasta ? paso(que, segundos, desde) : paso(que, segundos, `ramp ${desde}-${hasta}`));
  const texto = (b) => {
    if (b.tipo === 'calentamiento') return rampa('Calentamiento', b);
    if (b.tipo === 'calma') return rampa('Vuelta a la calma', b);
    if (b.tipo === 'constante') return paso('Rodaje', b.segundos, b.valor);
    const serie = paso('Serie', b.segundos, b.valor);
    if (b.repeticiones === 1) return serie;
    if (!b.descanso.segundos) return `${b.repeticiones}x\n${serie}`;
    // Tras la última no hay descanso, y allí las repeticiones van enteras: la última se escribe aparte
    const vuelta = `${serie}\n${paso('Descanso', b.descanso.segundos, b.descanso.valor)}`;
    return `${b.repeticiones > 2 ? `${b.repeticiones - 1}x\n` : ''}${vuelta}\n\n${paso('Última serie', b.segundos, b.valor)}`;
  };
  return bloques.map(texto).join('\n\n'); // las repeticiones van entre líneas en blanco
}
