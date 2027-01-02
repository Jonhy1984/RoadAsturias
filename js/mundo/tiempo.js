// El tiempo que hace en las carreteras realistas: el de la calle, o el que se elija. Da un «estado» con números de 0 a 1 que el dibujo va mezclando.
// El de la calle lo cuenta Open-Meteo para puntos fijos de las carreteras, cada uno con su altura: así puede nevar arriba y abajo no.
// Solo cambia lo que se ve: la dureza del rodillo no sabe nada de esto.
import { dondeSol } from './sol.js';

const SITIO = 'https://api.open-meteo.com/v1/forecast';
/** Dónde se pregunta: el sitio realista, su z en las medidas de ese dibujo, y el punto de verdad con su altura. Nada del que rueda. */
export const PUNTOS = [
  { zona: 'gijon', z: 0, lat: 43.537, lon: -5.639, alto: 6 },
  { zona: 'madera', z: -6300, lat: 43.507, lon: -5.681, alto: 65 },
  { zona: 'madera', z: -3100, lat: 43.478, lon: -5.69, alto: 175 },
  { zona: 'madera', z: 3, lat: 43.45, lon: -5.677, alto: 336 },
  { zona: 'arriondas-cangas', z: 0, lat: 43.37, lon: -5.16, alto: 50 },
];
const CADUCA = 15 * 60 * 1000;
const [PACIENCIA, REINTENTA] = [4000, 3 * 60 * 1000]; // milisegundos que se espera la respuesta, y lo que se tarda en volver a preguntar si no llega
const CAMBIA = 14; // segundos en los que se pasa de un tiempo a otro
const HORAS = 3; // lo que se mira por delante: lo que dura una salida larga
const entre = (v, a, b) => Math.min(1, Math.max(0, (v - a) / (b - a)));

/** Un día cualquiera de los buenos: lo que se ve si no se sabe nada. */
export const NORMAL = Object.freeze({ nubes: 0.25, lluvia: 0, nieva: 0, niebla: 0, nevado: 0, mojado: 0, calor: 0, viento: 4 });

/** Los códigos del tiempo de la OMM: [lluvia, nieve, niebla]. */
const CODIGOS = {
  45: [0, 0, 0.7], 48: [0, 0, 0.85], 51: [0.15, 0, 0.1], 53: [0.25, 0, 0.15], 55: [0.38, 0, 0.2], 56: [0.2, 0, 0.1], 57: [0.35, 0, 0.15],
  61: [0.35, 0, 0], 63: [0.6, 0, 0.05], 65: [1, 0, 0.12], 66: [0.35, 0, 0], 67: [0.7, 0, 0.05], 71: [0, 0.35, 0.05], 73: [0, 0.65, 0.12], 75: [0, 1, 0.25], 77: [0, 0.3, 0],
  80: [0.4, 0, 0], 81: [0.7, 0, 0], 82: [1, 0, 0.1], 85: [0, 0.5, 0.05], 86: [0, 1, 0.2], 95: [0.85, 0, 0.05], 96: [1, 0, 0.05], 99: [1, 0, 0.1],
};

/** De lo que cuenta el servicio de un punto, al estado. @param alto la altura del punto */
export function aEstado({ current: a, hourly: h = {} }, alto = 0) {
  const grados = a.temperature_2m;
  let [lluvia, nieva, niebla] = CODIGOS[a.weather_code] ?? [0, 0, 0];
  // Cae lo que toca a esa altura, no lo que toca en el valle de al lado
  if (lluvia && grados < 0.8) [lluvia, nieva] = [0, Math.max(0.3, lluvia)];
  if (nieva && grados > 3.2) [lluvia, nieva] = [nieva * 0.8, 0];
  const se_ve = h.visibility?.[1] ?? h.visibility?.[0] ?? 20000;
  if (!lluvia && !nieva) niebla = Math.max(niebla, 0.75 * (1 - entre(se_ve, 300, 3000)));
  const fondo = h.snow_depth?.[1] ?? h.snow_depth?.[0] ?? 0;
  let nevado = entre(fondo, 0.004, 0.07);
  if (grados > 7 && alto < 400) nevado = 0; // el servicio reparte la nieve a bulto: con ese calor y a esa altura no la hay
  if (!nevado && grados <= 0) nevado = 0.12; // helada
  const antes = Math.max(a.precipitation ?? 0, h.precipitation?.[0] ?? 0);
  return {
    nubes: entre(a.cloud_cover ?? 25, 0, 100), lluvia, nieva, niebla, nevado,
    mojado: lluvia ? Math.min(1, 0.55 + lluvia) : Math.max(antes > 0.1 && grados > 0 ? 0.65 : 0, niebla * 0.4, nevado > 0.2 ? 0.35 : 0),
    calor: entre(a.apparent_temperature ?? grados, 27, 37), viento: Math.max(1, Math.min(16, a.wind_speed_10m ?? 4)), grados,
  };
}
/** Si en las próximas horas se puede mojar el suelo. */
const caera = ({ hourly: h = {} }) => (h.weather_code ?? []).some((c) => (CODIGOS[c] ?? [0])[0] > 0) || (h.precipitation ?? []).some((v) => v > 0.1);

/** Lo que se puede elegir a mano. */
export const HORAS_DEL_DIA = { dia: 0.6, atardecer: 0.055, noche: -0.3 };
export const CIELOS = {
  sol: { nubes: 0.12 }, nubes: { nubes: 0.95 }, lluvia: { nubes: 1, lluvia: 0.75, mojado: 1, viento: 7 }, niebla: { nubes: 0.9, niebla: 0.8, mojado: 0.3, viento: 1.5 },
  nieve: { nubes: 1, nieva: 0.7, nevado: 0.95, viento: 3 }, calor: { nubes: 0.05, calor: 1, viento: 1.5 },
};

export class Tiempo {
  /** El estado que se pinta ahora mismo. Es siempre el mismo objeto: quien lo tenga lo ve cambiar. */
  estado = { ...NORMAL, alto: 0.6, giro: null, noche: false, moja: false };
  #puntos = new Map();
  #pedido = 0;
  #llega = null;
  #caera = false;

  /** @param pide { modo: 'calle' | 'yo', hora, cielo }; registrar(texto); ahora() y traer(url): para las pruebas */
  constructor({ registrar = () => {}, ahora = () => new Date(), traer = (url) => fetch(url, { signal: AbortSignal.timeout(PACIENCIA), referrerPolicy: 'no-referrer' }) } = {}) { Object.assign(this, { registrar, ahora, traer }); }

  pide = { modo: 'calle', hora: 'dia', cielo: 'sol' };

  /** Pregunta al servicio, si hace falta. Nunca falla: sin respuesta, lo último que se supo o un día normal. */
  async preguntar() {
    const hoy = this.ahora().getTime();
    if (this.pide.modo !== 'calle' || hoy < this.#pedido) return;
    if (this.#llega) { await this.#llega; return; }
    this.#llega = (async () => {
      try {
        const de = (c) => PUNTOS.map((p) => p[c]).join(',');
        const consulta = new URLSearchParams({ latitude: de('lat'), longitude: de('lon'), elevation: de('alto'), current: 'temperature_2m,apparent_temperature,precipitation,weather_code,cloud_cover,wind_speed_10m', hourly: 'snow_depth,visibility,precipitation,weather_code', past_hours: 1, forecast_hours: HORAS + 1, wind_speed_unit: 'ms' });
        const r = await this.traer(`${SITIO}?${consulta}`);
        if (!r.ok) throw new Error(`respuesta ${r.status}`);
        const lista = await r.json();
        if (!Array.isArray(lista) || lista.length !== PUNTOS.length) throw new Error('respuesta rara');
        const leidos = PUNTOS.map((p, k) => aEstado(lista[k], p.alto));
        if (leidos.some((e) => Object.values(e).some((v) => !Number.isFinite(v)))) throw new Error('faltan números');
        PUNTOS.forEach((p, k) => this.#puntos.set(p, leidos[k]));
        this.#caera = lista.some(caera);
        this.#pedido = hoy + CADUCA;
        this.registrar(`Tiempo de la calle: ${['gijon', 'madera'].map((z) => { const k = PUNTOS.findLastIndex((p) => p.zona === z); return `${z === 'gijon' ? 'Gijón' : 'alto de La Madera'}, ${Math.round(leidos[k].grados)} °C, código ${lista[k].current.weather_code}`; }).join('; ')}`);
      } catch (error) {
        this.#pedido = hoy + REINTENTA;
        this.registrar(`Tiempo de la calle: no llega (${error.message}). ${this.#puntos.size ? 'Sigue el último.' : 'Día normal.'}`);
      } finally { this.#llega = null; }
    })();
    await this.#llega;
  }

  /** Lo que tocaría ahora en un sitio, sin mezclar. @param z por dónde se va, en las medidas de ese dibujo */
  enElSitio(zona, z = 0) {
    const { pide } = this;
    if (pide.modo === 'yo') return { ...NORMAL, ...CIELOS[pide.cielo], alto: HORAS_DEL_DIA[pide.hora], giro: null };
    const sol = dondeSol(this.ahora());
    const suyos = PUNTOS.filter((p) => p.zona === zona && this.#puntos.has(p));
    if (!suyos.length) return { ...NORMAL, ...sol };
    let k = suyos.findIndex((p) => p.z > z);
    if (k < 0) k = suyos.length;
    const [a, b] = [suyos[Math.max(0, k - 1)], suyos[Math.min(suyos.length - 1, k)]];
    const t = a === b ? 0 : (z - a.z) / (b.z - a.z);
    const [ea, eb] = [this.#puntos.get(a), this.#puntos.get(b)];
    return { ...Object.fromEntries(Object.keys(NORMAL).map((c) => [c, ea[c] + (eb[c] - ea[c]) * t])), ...sol };
  }

  /** Al montar: el tiempo de ahora de golpe, y si en lo que dura la salida hará falta pintar la noche o el suelo mojado. */
  empezar(zona, z) {
    const { pide, estado } = this;
    const toca = this.enElSitio(zona, z);
    const altos = pide.modo === 'yo' ? [toca.alto] : [0, 1, 2, HORAS].map((h) => dondeSol(new Date(this.ahora().getTime() + h * 3600000)).alto);
    Object.assign(estado, toca, { noche: Math.min(...altos) < 0.16, moja: toca.mojado > 0 || (pide.modo === 'calle' && this.#caera) });
    return estado;
  }

  /** Si lo ya montado vale para el tiempo que se pide ahora, sin volver a montar. @param con lo que dio foto() al montarlo */
  vale(con) {
    const ahora = this.foto();
    if (!con || con.modo !== ahora.modo || (ahora.noche && !con.noche) || (ahora.moja && !con.moja)) return false;
    if (ahora.modo === 'yo') return con.hora === ahora.hora;
    return ahora.alto < 0 ? con.alto < 0.1 : con.alto >= 0 && Math.abs(con.giro - ahora.giro) < 0.6;
  }

  foto() { const { alto, giro, noche, moja } = this.estado; return { ...this.pide, alto, giro, noche, moja }; }

  /** Rodando: se acerca poco a poco a lo que toca por donde se va. */
  mover(dt, zona, z) {
    if (!zona) return;
    this.preguntar();
    const { estado } = this;
    const toca = this.enElSitio(zona, z);
    const t = 1 - Math.exp((-3 * dt) / CAMBIA);
    for (const c of Object.keys(NORMAL)) estado[c] += (toca[c] - estado[c]) * t;
    estado.alto += (toca.alto - estado.alto) * t;
    // Mientras nieva, va cuajando
    if (this.pide.modo === 'calle' && estado.nieva > 0.3) this.cuaja = Math.min(0.8, (this.cuaja ?? 0) + (dt * estado.nieva) / 900);
    if (this.cuaja && estado.nieva > 0.1) estado.nevado = Math.max(estado.nevado, this.cuaja);
  }
}
