// La Navidad en las carreteras: se encarga de juntar las luces, Papá Noel, los Reyes y los gorros. Las fechas, en ../fechas.js.
import * as T from '../../terceros/three.module.min.js';
import { ensamblar, pintura } from '../../dibujo/juguete.js';
import { crearBombillas, crearLuces, encender } from './luces.js';
import { NIEVE, partesDeGorro } from './gorro.js';
import { PapaNoel } from './papanoel.js';
import { Reyes } from './reyes.js';

export { repartir } from './reparto.js';

const SE_VEN = 260;

/** El gorro de las vacas, del tamaño del casco que llevan el resto del año. */
export function gorro() {
  const grupo = new T.Group();
  const m = new T.Mesh(ensamblar(partesDeGorro()), pintura(0.5));
  m.position.y = 0.035;
  m.scale.setScalar(0.62);
  grupo.add(m);
  return grupo;
}

/**
 * Uno para toda la carretera: se pone en el sitio que toque según por dónde se vaya, que dos no se ven a la vez.
 * De primeras se pinta aunque no se vea, para que la tarjeta lo tenga listo y no haya un tirón al llegar.
 */
function deSitioEnSitio(quien, sitios, via) {
  const centros = sitios.map(({ s }) => new T.Vector3(...via.junto(s, 0)));
  let cual = null;
  let estrenado = false;
  quien.grupo.traverse((o) => {
    if (!o.isMesh) return;
    o.frustumCulled = false;
    o.onAfterRender = () => { estrenado = true; };
  });
  return (dt, ciclista) => {
    let d = SE_VEN;
    let cerca = null;
    centros.forEach((c, i) => { const lejos = c.distanceTo(ciclista); if (lejos < d) { d = lejos; cerca = i; } });
    if (cerca !== null && cerca !== cual) quien.empezar(sitios[cerca]);
    cual = cerca;
    quien.grupo.visible = cual !== null || !estrenado;
    if (cual !== null) quien.mover(dt, ciclista);
  };
}

export function* crear(via, casas, { pueblos, trineos, cabalgatas }) {
  const barniz = pintura(0.4);
  const bombillas = crearBombillas();
  const pueblosHechos = yield* crearLuces(via, casas, pueblos, barniz, bombillas.material);
  // Una bombilla suelta, para estrenarlas también cuanto antes
  const grupo = new T.Group();
  const muestra = encender([[0, 0, 0, 0.001, NIEVE]], bombillas.material);
  grupo.add(muestra);
  const errantes = [];
  for (const [Quien, sitios] of [[PapaNoel, trineos], [Reyes, cabalgatas]]) {
    yield;
    if (!sitios.length) continue;
    const quien = new Quien(barniz, via);
    grupo.add(quien.grupo);
    errantes.push(deSitioEnSitio(quien, sitios, via));
  }
  const mover = (dt, ciclista) => {
    bombillas.reloj.value = (bombillas.reloj.value + dt) % 3600;
    for (const m of errantes) m(dt, ciclista);
  };
  return [...pueblosHechos, { grupo, mover, centro: new T.Vector3(), lejos: Infinity }];
}
