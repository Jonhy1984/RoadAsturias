// El último kilómetro antes de las rotondas de las que se sale a rodar libre: dónde está en cada ficha y qué agua lleva al lado.
// Solo números; lo que se ve lo dibuja adornos.js. Sale en todas las carreteras que pasan por ahí, no solo rodando libre.

const LARGO = 1000;
/** Dónde empieza cada uno, en metros desde el centro de su rotonda: [al este, al sur]. */
const EMPIEZA = { 'La Villa': [-316, 864], Avilés: [1013, -32], 'La Pola': [-977, 236], Langreo: [29, 904], Arriondas: [-9, 966], 'Pola de Lena': [549, -867] };
/** El agua que acompaña a la carretera por la derecha: de qué metro a cuál, a qué distancia y a qué altura sobre el mar. */
const AGUA = {
  'La Villa': { nombre: 'Ría de Villaviciosa', desde: 40, hasta: 470, cerca: 76, lejos: 125, y: 4 },
  Avilés: { nombre: 'Ría de Avilés', desde: -60, hasta: 800, cerca: 17, lejos: 95, y: 2 },
  Arriondas: { nombre: 'El Sella', desde: -120, hasta: 850, cerca: 17, lejos: 52, y: 30.5 },
};

/** El tramo de salida de ese sitio en una carretera, contado siempre hacia la rotonda, o null si no pasa por él. */
export function tramoDeSalida(via, nombre) {
  const [dx, dz] = EMPIEZA[nombre];
  for (const r of via.rotondas.filter((o) => o.nombre === nombre)) {
    const { d, i } = via.linea.mirar(r.x + dx, r.z + dz, 30, via.alturas);
    if (d > 30 || i >= via.ficha.x.length) continue;
    const s0 = i * via.paso;
    const llega = [...r.s, via.largo].find((s) => Math.abs(Math.abs(s - s0) - LARGO) < 150);
    if (llega === undefined) continue;
    const va = Math.sign(llega - s0);
    return {
      /** A «m» metros del principio y «lado» a la derecha según se llega. */
      junto: (m, lado, alto = 0) => via.junto(s0 + va * m, va * lado, alto),
      rumbo: (m) => via.punto(s0 + va * m).rumbo + (va < 0 ? Math.PI : 0),
    };
  }
  return null;
}

/** El agua de las salidas que haya en esa carretera, con la misma forma que los lagos de las fichas. «corta»: las calles no la cruzan. */
export function aguaDeSalida(via) {
  return Object.entries(AGUA).flatMap(([sitio, { nombre, desde, hasta, cerca, lejos, y }]) => {
    const tramo = tramoDeSalida(via, sitio);
    if (!tramo) return [];
    const vera = (margen) => {
      const [ida, vuelta] = [[], []];
      for (let m = desde - margen; m <= hasta + margen; m += 24) {
        // Se cierra en redondo por las puntas, sin llegar a juntarse
        const t = Math.max(0.01, Math.min(1, (m - desde + margen) / 90, (hasta + margen - m) / 90));
        const redondo = Math.sqrt(Math.max(0, 1 - (1 - t) ** 2));
        const [medio, media] = [(cerca + lejos) / 2, ((lejos - cerca) / 2 + margen) * redondo];
        const orilla = (lado) => { const [x, , z] = tramo.junto(m, lado); return [x, z]; };
        ida.push(orilla(medio - media));
        vuelta.push(orilla(medio + media));
      }
      return [...ida, ...vuelta.reverse()];
    };
    const orilla = vera(0);
    const [xs, zs] = [0, 1].map((k) => orilla.map((p) => p[k]));
    return [{ nombre, y, corta: true, orilla, lamina: vera(3), x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs) }];
  });
}
