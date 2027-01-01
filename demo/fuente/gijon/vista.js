// La ventana a Gijón: la misma de las carreteras realistas, con su sitio, su sol y su túnel a oscuras.
import { cargarGijon } from './via.js';
import { altoEnGijon, genteDeGijon, levantarGijon, plantarGijon } from './ciudad.js';
import { dentroDelTunel } from './tunel.js';
import { enCarril } from '../../../js/mundo/recorrido.js';
import { VistaRealista } from '../ruta/vista-realista.js';

/** El sol de media mañana, de cara al Muro: da en las fachadas y no echa su sombra a la calzada. */
const SOL = { manana: { giro: 1.68, alto: 0.72 } };
const GIRO_DE_SIEMPRE = 0.42;
const LUCES = { manana: { sol: ['#fff0dc', 5.0], cielo: ['#b4cff2', 1.95], fuerza: 0.00005, turbio: 0.00003, bruma: 0, apaga: 1.2, encendido: 0, nubes: 0.3, aire: [[0.33, 0.48, 0.70], [0.16, 0.13, 0.08]], color: { esquinas: 0, contraste: 1.07 } } };
/** Hasta cuántos metros se pinta cada cosa. La ciudad y el mar, siempre. */
const lejos = (k) => ({ suelo: 1900 * k, casa: 1300 * k, asfalto: 1200 * k, raya: 420 * k, hito: 330 * k, saliente: 520 * k, tunel: 700 });
const LEJANIA = { pro: lejos(1.2), media: lejos(1), baja: lejos(0.75) };
/** Lo que se abre el ojo dentro del túnel, y lo que tarda en abrirse y en cerrarse. */
const OJO = { dentro: 1.25, sale: 2.2, abre: 1.6, cierra: 0.55 };

/** Por dónde se va: el juego dice el metro de su ruta, y «pasar» lo lleva a este Gijón. */
export class Andar {
  giros = [];
  largo = 1e9;
  constructor(via) { this.via = via; this.pasar = (m) => enCarril(via, m); }
  punto(m) { return this.pasar(m); }
  junto(m, lado, alto = 0) { const p = this.punto(m); return [p.x - Math.cos(p.rumbo) * lado, p.y + alto, p.z + Math.sin(p.rumbo) * lado]; }
}

export async function crearVistaGijon(lienzo, avisar, { recorrido = null, inicio = 128, muneco = 1, acabado = 'media', carpeta } = {}) {
  let alto = () => 0;
  let andar = null;
  const largo = 2632;
  const vista = await VistaRealista.crear(lienzo, { largo }, avisar, {
    recorrido, inicio, muneco, acabado,
    cargar: async () => { const via = await cargarGijon(carpeta); alto = altoEnGijon(via); return via; },
    andar: (via) => (andar = new Andar(via)),
    lugar: {
      calles: [], tinte: 'carreteras/realista/', sol: SOL, giraCielo: GIRO_DE_SIEMPRE - SOL.manana.giro, luces: LUCES, pinta: { TUNEL: 1 },
      levantar: levantarGijon, plantar: plantarGijon, gente: genteDeGijon, alto: (m, l) => alto(m, l), monte: [],
      lejania: () => LEJANIA[vistaDe.acabado ?? acabado], punto: (_, m) => andar.punto(m),
      extra: function* nada() { yield; }, // que no salgan las cunetas de la demo
    },
  });
  vistaDe.acabado = vista.acabado;
  const { escena } = vista;
  // Aquí no nacen matas: la hierba de los jardines es la de su pintura
  const poner = escena.poner.bind(escena);
  escena.poner = (pone) => { poner(pone); escena.hierba.grupo.visible = false; };
  escena.hierba.mover = () => {};
  escena.hierba.grupo.visible = false;
  const mover = escena.mover.bind(escena);
  let abierto = null;
  // El ojo se hace a la oscuridad: al salir, un momento de deslumbre
  escena.mover = (dt, datos) => {
    mover(dt, datos);
    const t = dentroDelTunel(escena.via, escena.ojo.position.x, escena.ojo.position.z);
    const meta = t && t.m > 8 ? OJO.dentro + (OJO.sale - OJO.dentro) * Math.max(0, Math.min(1, 1 - (t.sale - 8) / 22)) : 1;
    abierto = abierto === null || !dt ? meta : abierto + (meta - abierto) * (1 - Math.exp(-dt / (meta > abierto ? OJO.abre : OJO.cierra)));
    escena.imagen.final.uniforms.expone.value = abierto;
    escena.enTunel = Boolean(t);
  };
  return Object.assign(vista, { andar, gijon: true, senales: { mover() {} } });
}
const vistaDe = {};
