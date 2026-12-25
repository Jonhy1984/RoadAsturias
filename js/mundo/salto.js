// Los túneles atajo son dos iguales, uno en cada punta, y a mitad de camino se pasa de uno a otro. Cada uno mira hacia un lado, pero
// por dentro el túnel es recto: quien rueda no tiene que notar ni el salto ni el giro. Solo cuentas, sin pantalla.
const TUNEL = 68; // metros que el túnel sigue de largo al otro lado del salto

const derecho = (a) => Math.atan2(Math.sin(a), Math.cos(a));

/** Si de un punto del camino a otro, a esos metros, hay un salto. */
export const seSalta = (a, b, metros) => Math.hypot(b.x - a.x, b.z - a.z) > Math.abs(metros) * 1.5 + 5;

/** Lo que gira el mundo al pasar de «a» a «b» con un salto en medio. Sumado al rumbo de «a», da el de «b». */
export const giroDelSalto = (a, b) => derecho(b.rumbo - a.rumbo);

/** [x, z] girado como gira un rumbo. */
export const girar = ([x, z], giro) => [x * Math.cos(giro) + z * Math.sin(giro), z * Math.cos(giro) - x * Math.sin(giro)];

/** El recorrido visto desde el metro «m»: lo que cae justo al otro lado de un salto, donde se vería si el túnel siguiera recto. */
export function vistoDesde(recorrido, m) {
  const aqui = recorrido.punto(m);
  const salta = (q) => seSalta(aqui, recorrido.punto(q), q - m);
  const punto = (q) => {
    const p = recorrido.punto(q);
    if (!seSalta(aqui, p, q - m)) return p;
    let [antes, despues] = [m, q];
    while (Math.abs(despues - antes) > 0.01) {
      const medio = (antes + despues) / 2;
      if (salta(medio)) despues = medio; else antes = medio;
    }
    const mas = q - antes;
    if (Math.abs(mas) > TUNEL) return p;
    const borde = recorrido.punto(antes);
    return { ...p, x: borde.x + Math.sin(borde.rumbo) * mas, y: borde.y, z: borde.z + Math.cos(borde.rumbo) * mas, rumbo: borde.rumbo, curvatura: 0, pendiente: 0 };
  };
  return {
    via: recorrido.via,
    largo: recorrido.largo,
    punto,
    junto(q, lado, alto = 0) {
      const p = punto(Math.min(recorrido.largo, Math.max(0, q)));
      return [p.x - Math.cos(p.rumbo) * lado, p.y + alto, p.z + Math.sin(p.rumbo) * lado];
    },
  };
}
