// Dónde va cada uno de la grupeta en la carretera: contigo, hablando. Solo cuentas, sin pantalla.
// Van a lo que vayas tú, no te quitan el aire y, si viene alguien por la carretera, se ponen detrás para dejarle sitio.
import { vistoDesde } from '../mundo/salto.js';

const entre = (x, a, b) => Math.min(b, Math.max(a, x));
/** [metros por delante, metros a la derecha]: uno a tu lado y los otros justo delante, para verlos desde cualquier cámara. */
const PUESTOS = [[1.5, -1.05], [3.9, 0.55], [4.6, -0.75]];
const DETRAS = [[-2.8, 0], [-5.2, 0.1], [-7.6, -0.1]];
/** En qué orden van detrás y llegan: el de tu lado, el último. Así, al pasar, ninguno tiene que adelantar a otro. */
const ORDEN = [1, 2, 0];
const PASILLO = -1.05; // por donde pasan de atrás adelante
const [LARGO, ANCHO] = [2.1, 0.6]; // lo que ocupa una bici con su hueco
const [DESDE, LEJOS] = [-30, 60]; // por dónde llegan, y hasta dónde se miran los demás
const MIRA = 4; // lo deprisa que se vuelve a mirarte quien habla

export class EnBici {
  gente = [];

  /** Quiénes van contigo. Los nuevos llegan por detrás y los que se van se quedan atrás. */
  poner(companeros) {
    for (const uno of this.gente) uno.seVa = !companeros.some((c) => c.figura === uno.quien);
    const fila = ORDEN.filter((puesto) => puesto < companeros.length);
    companeros.forEach(({ id, figura }, puesto) => {
      const ya = this.gente.find((u) => u.quien === figura);
      if (ya) ya.puesto = puesto;
      else this.gente.push({ id, quien: figura, papel: 'companero', puesto, delante: DESDE - fila.indexOf(puesto) * 3, lado: 0, velocidad: 0, reloj: puesto * 2.3, gesto: 0 });
    });
  }

  vaciar() { this.gente = []; }

  /**
   * @param datos {{ rodado, velocidad, enMarcha, camino, otros, habla, vatios, seVe }} otros: los demás ciclistas (Compania.gente); habla: el id de quien habla
   * @returns los que hay, como los quiere Acompanantes.mover()
   */
  colocar(dt, { rodado, velocidad, enMarcha, camino, otros = [], habla = null, vatios = 0, seVe = () => true }) {
    const apartados = otros.some((u) => u.papel !== 'frente' && u.papel !== 'parado' && u.papel !== 'casa' && u.delante > -LEJOS / 2 && u.delante < LEJOS / 3);
    const recorrido = vistoDesde(camino, rodado);
    const lista = [];
    const fila = ORDEN.filter((puesto) => this.gente.some((u) => !u.seVa && u.puesto === puesto));
    const tu = { delante: 0, lado: 0 };
    for (const uno of this.gente) {
      const [hueco, lado] = uno.seVa ? [-LEJOS, 0] : apartados ? DETRAS[fila.indexOf(uno.puesto)] : PUESTOS[uno.puesto];
      const demas = [tu, ...this.gente.filter((u) => u !== uno)];
      // Despacio para ponerse en su sitio, sin echarse encima de nadie. Y si paras, paran contigo
      let corrige = entre((hueco - uno.delante) * 0.5, -2, 5);
      if (demas.some((o) => Math.abs(o.lado - uno.lado) < ANCHO && Math.abs(o.delante - uno.delante) < LARGO + 0.3 && (o.delante - uno.delante) * corrige > 0)) corrige = 0;
      const meta = enMarcha || velocidad > 0.5 ? Math.max(0, velocidad + corrige) : 0;
      uno.velocidad = meta;
      uno.metros = meta * dt;
      uno.delante += uno.metros - velocidad * dt;
      // Para pasarte, por tu izquierda, y de lado solo si hay sitio
      const pasa = Math.abs(uno.delante) < LARGO + 0.3 || uno.delante * hueco < 0;
      const mueve = entre((pasa ? PASILLO : lado) - uno.lado, -dt * 1.1, dt * 1.1);
      if (!demas.some((o) => Math.abs(o.delante - uno.delante) < LARGO && Math.abs(o.lado - uno.lado - mueve) < ANCHO && (o.lado - uno.lado) * mueve > 0)) uno.lado += mueve;
      uno.reloj += dt;
      const m = rodado + uno.delante;
      if (m < 0 || m > camino.largo || !seVe(m)) continue;
      const p = recorrido.punto(m);
      const [x, y, z] = recorrido.junto(m, uno.lado * entre(1 - (Math.abs(p.curvatura) - 0.03) * 12, 0.5, 1));
      const deja = p.pendiente < -4 || velocidad < 0.5;
      // Solo se vuelve quien va a tu izquierda: es a quien tienes al lado
      const cuenta = habla === uno.id && uno.puesto === 0 && !apartados ? 1 : 0;
      uno.gesto += (cuenta - uno.gesto) * (1 - Math.exp(-dt * MIRA));
      Object.assign(uno, {
        x, y, z, rumbo: p.rumbo, cuesta: Math.atan(p.pendiente / 100), inclinacion: entre(Math.atan((velocidad ** 2 * p.curvatura) / 9.81), -0.5, 0.5), giro: entre(p.curvatura * 21, -1, 1),
        vatios: deja ? 0 : Math.max(120, vatios), cadencia: deja ? 0 : 70 + uno.puesto * 6, dePie: false,
      });
      lista.push(uno);
    }
    this.gente = this.gente.filter((u) => !u.seVa || u.delante > DESDE);
    return lista;
  }
}
