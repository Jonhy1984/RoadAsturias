// La gente que anima en los puertos: juguetes de madera, repetidos muchas veces. Se mueven solos en la tarjeta gráfica,
// así que cien cuestan casi lo mismo que uno. Ejes de cada uno: +z hacia delante, +y arriba y +x a su izquierda.
import * as T from '../terceros/three.module.min.js';
import { curvo, ensamblar, pintura, tono } from '../dibujo/juguete.js';
import { en, entre } from '../dibujo/piezas.js';
import { esfera, mezclar, redondeo, superficie, torneado } from '../dibujo/torno.js';
import { AMARILLO, BLANCO, CARBON, GRIS, MADERA, OSCURO, PIEL, ROJO, VERDE } from './adornos-piezas.js';
import {
  CABEZA, HOMBRO, NADA, PEINADOS, PIERNA, PIERNAS, QUIETO, ROPA, TEZ, barba, bigote, boina, brazo, brazoDe, cara, casco, deCabeza, dosBrazos, gorra, huevo, llevar, montera, nuca, paja, tronco, vara,
} from './aficionados-cuerpo.js';
import { COLUMNAS, CUANTOS, FILAS, pintarCarteles } from './pancartas.js';

const VIDRIO = tono('#1d6b3a');
const SIDRA = tono('#f2c832');
const CELESTE = tono('#1d7fd1');
const MORRO = tono('#f0a9a0');

const pieza = (forma, color, matriz = null, mueve = QUIETO, tela = NADA) => [forma, color, matriz, { mueve, tela }];

/** Una persona sin brazos: cada personaje pone los suyos. */
const persona = ({ mujer = false, piernas = 'pantalon', pelo = [], gafas, camisa, tela } = {}) => [...PIERNAS[piernas]({ mujer }), ...tronco({ mujer, camisa, tela }), ...cara({ mujer, gafas }), ...pelo];

// ---------- Lo que llevan en las manos ----------

const botella = (matriz, mueve) => pieza(torneado(0, 0.34, (v) => redondeo(v, 0.05, 0.03) * (v < 0.55 ? 0.05 : mezclar(0.05, 0.02, Math.min(1, (v - 0.55) / 0.2))), { vueltas: 9, anillos: 9 }), VIDRIO, matriz, mueve);
const vaso = ([x, y, z], mueve) => [
  pieza(torneado(0, 0.15, (v) => 0.052 + 0.014 * v, { vueltas: 10, anillos: 2 }), tono('#cfe8ec'), en(x, y, z), mueve),
  pieza(torneado(0.004, 0.06, (v) => redondeo(v, 0.01, 0.01) * 0.064, { vueltas: 10, anillos: 3 }), SIDRA, en(x, y, z), mueve),
];

/** Tela que ondea, por las dos caras. dar(u, v) da el punto [x, y], con x desde el palo. */
const cosido = (dar, color, fuera, { mueve, cortes = 6, tela = NADA, sitio = en(0, 0, 0.32) }) => [1, -1].map((lado) => [superficie((u, v) => [...dar(lado > 0 ? 1 - u : u, v), fuera * lado], cortes, 2), color, sitio, { mueve, tela, ondea: 1 }]);

/** La bandera de Asturias, con su palo. */
function asturiana(mueve) {
  const [cx, cy] = [0.62, 2.76];
  // La Cruz de la Victoria: cada brazo se abre hacia la punta, y el de abajo es más largo
  const aspa = (dx, dy, largo) => cosido((u, v) => {
    const [lejos, ancho] = [v * largo, (u - 0.5) * mezclar(0.075, 0.17, v ** 2)];
    return [cx + dx * lejos + Math.abs(dy) * ancho * Math.sign(dy), cy + dy * lejos - Math.abs(dx) * ancho * Math.sign(dx)];
  }, AMARILLO, 0.022, { mueve });
  // Y el alfa y la omega, colgando de los brazos
  const palito = (x0, y0, x1, y1) => cosido((u, v) => {
    const l = Math.hypot(x1 - x0, y1 - y0);
    const w = (u - 0.5) * 0.03;
    return [cx + mezclar(x0, x1, v) + ((y1 - y0) / l) * w, cy + mezclar(y0, y1, v) - ((x1 - x0) / l) * w];
  }, AMARILLO, 0.022, { mueve, cortes: 1 });
  const letras = [[-0.2, -0.13, -0.27, -0.33], [-0.2, -0.13, -0.13, -0.33], [-0.24, -0.26, -0.16, -0.26], [0.13, -0.32, 0.19, -0.32], [0.17, -0.31, 0.13, -0.2], [0.13, -0.2, 0.2, -0.13], [0.2, -0.13, 0.27, -0.2], [0.27, -0.2, 0.23, -0.31], [0.21, -0.32, 0.27, -0.32]];
  return [
    vara([0, 0.86, 0.32], [0, 3.3, 0.32], 0.024, 0.02, MADERA, mueve), huevo(0, 3.32, 0.32, [0.04, 0.04, 0.04], AMARILLO, mueve, NADA, [7, 5]),
    ...cosido((u, v) => [mezclar(0.02, 1.42, u), mezclar(2.22, 3.24, v)], CELESTE, 0.003, { mueve, cortes: 18 }),
    ...aspa(1, 0, 0.33), ...aspa(-1, 0, 0.33), ...aspa(0, 1, 0.33), ...aspa(0, -1, 0.44), ...letras.flatMap((l) => palito(...l)),
  ];
}

/** Una bici de carretera puesta de lado, con el manillar a la izquierda de quien la sujeta. */
function bici(z) {
  const [eje, pedalier, sillin, direccion, delante] = [[-0.5, 0.34, z], [-0.07, 0.3, z], [-0.22, 0.86, z], [0.36, 0.82, z], [0.5, 0.34, z]];
  const tubo = (a, b, g, color = BLANCO, tela = ROPA) => vara(a, b, g, g, color, QUIETO, tela);
  return [
    ...[eje, delante].flatMap(([x, y]) => [pieza(new T.TorusGeometry(0.315, 0.024, 5, 20), CARBON, en(x, y, z)), pieza(new T.TorusGeometry(0.285, 0.012, 4, 20), GRIS, en(x, y, z)), huevo(x, y, z, [0.03, 0.03, 0.045], GRIS, QUIETO, NADA, [6, 4])]),
    tubo(pedalier, sillin, 0.02), tubo(pedalier, direccion, 0.028), tubo([-0.19, 0.76, z], direccion, 0.02), tubo(eje, pedalier, 0.014), tubo(eje, [-0.19, 0.76, z], 0.012), tubo(direccion, delante, 0.018),
    huevo(-0.23, 0.9, z, [0.13, 0.024, 0.05], CARBON, QUIETO, NADA, [8, 4]), tubo(direccion, [0.38, 0.93, z], 0.018, CARBON, NADA),
    tubo([0.4, 0.94, z - 0.2], [0.4, 0.94, z + 0.2], 0.016, CARBON, NADA), ...[-0.19, 0.19].map((k) => pieza(curvo([[0.4, 0.94, z + k], [0.52, 0.93, z + k], [0.53, 0.82, z + k], [0.42, 0.79, z + k]], () => 0.016, 6, 5), CARBON)),
    pieza(new T.TorusGeometry(0.075, 0.012, 4, 12), GRIS, en(pedalier[0], pedalier[1], z + 0.04)), tubo(pedalier, [0.04, 0.17, z + 0.07], 0.012, GRIS, NADA),
  ];
}

/** Un letrero: la tabla de detrás y, aparte, la cara en blanco en la que va la frase. Se hacen nuevos cada vez, porque al juntarlos se mueven. */
const letrero = (y, z, ancho, mueve) => ({
  detras: () => pieza(new T.BoxGeometry(ancho + 0.03, ancho / 2 + 0.03, 0.018), tono('#c9a26c'), en(0, y, z - 0.012), mueve),
  frente: () => pieza(new T.PlaneGeometry(ancho, ancho / 2), BLANCO, en(0, y, z), mueve),
});
const [CON_CARTON, CON_PANCARTA] = [[0, 1.3, 0.13, 0.07], [0, 1.4, 0.02, 0.05]];
const CARTON = letrero(2.14, 0.13, 1, CON_CARTON);
const PANCARTA = letrero(1.42, 0.36, 1.9, CON_PANCARTA);

// ---------- Quién es quién ----------
// «bota» dice cuánto salta, «ancho» el sitio que ocupa a cada lado y «ropa», de qué colores viste. Los que valen para los dos, con «mujer» sí o no

const VIVOS = ['#d8342b', '#ffc83d', '#1f5fa8', '#3f9b3c', '#e8742c', '#a44bb0', '#22a7a0', '#f3efe4', '#e86a9a', '#8cc63f'];
const [CAMISA_BLANCA, SOBRIA] = [['#fffdf6'], ['#7a3f8f', '#a8324a', '#2f6f8f', '#4b7a3a', '#5b6472']];

const ROJIBLANCA = ['#d8342b', '#fffdf6'];
/** Camiseta de rayas de arriba abajo. */
const aRayas = ({ x }) => (Math.floor(x / 0.08 + 0.5) % 2 ? BLANCO : ROJO);

const DE_LOS_DOS = {
  /** Echa un culín con el brazo bien arriba, sin perder gota. */
  escanciador: {
    ropa: CAMISA_BLANCA,
    partes: (mujer) => [
      ...persona({ mujer, piernas: mujer ? 'falda' : 'pantalon', pelo: mujer ? PEINADOS.trenzas() : [...montera(), ...bigote(), ...nuca()] }),
      ...brazo(-1, [-0.36, 1.6, 0.06], [-0.12, 1.98, 0.2], QUIETO, { mujer }), ...brazo(1, [0.34, 1.04, 0.08], [0.23, 0.86, 0.28], QUIETO, { mujer }),
      // El mandil
      pieza(superficie((u, v) => { const a = Math.PI * mezclar(0.14, 0.86, u); return [Math.cos(a) * mezclar(0.27, 0.235, v), mezclar(0.5, 1.2, v), 0.01 + Math.sin(a) * 0.23]; }, 10, 5), VERDE),
      botella(entre([-0.26, 1.98, 0.18], [0.08, 1.9, 0.25]).multiply(en(0, -0.17, 0)), QUIETO), ...vaso([0.17, 0.84, 0.3], QUIETO),
      pieza(curvo([[0.08, 1.9, 0.25], [0.15, 1.8, 0.275], [0.18, 1.4, 0.295], [0.185, 0.9, 0.3]], () => 0.009, 8, 5), SIDRA),
    ],
  },
  /** Brinda con el vaso en alto y lleva la botella en la otra mano. */
  sidrero: {
    bota: 0.05, ropa: VIVOS,
    partes(mujer) {
      const [sube, baja] = [brazoDe(1, 0.22, 0.12), brazoDe(-1, 0.1, 0.25)];
      return [
        ...persona({ mujer, pelo: mujer ? PEINADOS.mono() : [...boina(), ...bigote(), ...nuca()] }),
        ...brazo(1, [0.42, 1.52, 0.1], [0.36, 1.84, 0.18], sube, { mujer }), ...vaso([0.36, 1.86, 0.2], sube),
        ...brazo(-1, [-0.38, 1.05, 0.04], [-0.3, 0.98, 0.3], baja, { mujer }), botella(en(-0.3, 0.9, 0.33, { gx: 0.15 }), baja),
      ];
    },
  },
  /** Salta con los dos brazos arriba. */
  brincador: {
    bota: 0.24, ropa: VIVOS,
    partes: (mujer) => [
      ...persona({ mujer, piernas: 'corto', gafas: mujer ? null : 'sol', pelo: mujer ? PEINADOS.coleta() : [...gorra(), ...nuca()] }),
      ...dosBrazos([0.42, 1.56, 0.04], [0.4, 1.9, 0.12], [0.34, 0.2], { mujer }),
    ],
  },
  /** La bandera de Asturias, a dos manos. */
  abanderado: {
    bota: 0.07, ropa: VIVOS,
    partes: (mujer) => [
      ...persona({ mujer, pelo: mujer ? PEINADOS.melena() : [...PEINADOS.corto(), ...barba()] }),
      ...brazo(1, [0.36, 1.12, 0.14], [0.03, 1.12, 0.32], QUIETO, { mujer }), ...brazo(-1, [-0.38, 1.3, 0.14], [-0.03, 1.42, 0.32], QUIETO, { mujer }),
      ...asturiana([0, 1.15, 0.3, 0.1]),
    ],
  },
  /** De rojiblanco, con la bufanda bien estirada por encima de la cabeza. */
  bufandero: {
    bota: 0.16, ropa: ROJIBLANCA, ancho: 0.6,
    partes: (mujer) => [
      ...persona({ mujer, camisa: aRayas, tela: NADA, pelo: mujer ? PEINADOS.coleta() : [...PEINADOS.corto(), ...barba()] }),
      ...dosBrazos([0.43, 1.52, 0.03], [0.44, 1.88, 0.1], null, { mujer }).map(([f, c, m, como]) => [f, c, m, { ...como, mueve: CON_CARTON }]),
      ...Array.from({ length: 9 }, (_, i) => pieza(new T.BoxGeometry(0.125, 0.2, 0.025), i % 2 ? BLANCO : ROJO, en((i - 4) * 0.125, 1.95, 0.12), CON_CARTON)),
    ],
  },
  /** Una bandera a rayas rojas y blancas, a dos manos. */
  rojiblanco: {
    bota: 0.07, ropa: ROJIBLANCA,
    partes(mujer) {
      const mueve = [0, 1.15, 0.34, 0.1];
      return [
        ...persona({ mujer, camisa: aRayas, tela: NADA, pelo: mujer ? PEINADOS.melena() : [...boina(), ...bigote(), ...nuca()] }),
        ...brazo(1, [0.36, 1.12, 0.14], [0.03, 1.12, 0.32], QUIETO, { mujer }), ...brazo(-1, [-0.38, 1.3, 0.14], [-0.03, 1.42, 0.32], QUIETO, { mujer }),
        vara([0, 0.86, 0.32], [0, 3.3, 0.32], 0.024, 0.02, MADERA, mueve), huevo(0, 3.32, 0.32, [0.04, 0.04, 0.04], AMARILLO, mueve, NADA, [7, 5]),
        ...Array.from({ length: 5 }, (_, i) => cosido((u, v) => [0.02 + 0.28 * (i + u), mezclar(2.22, 3.24, v)], i % 2 ? BLANCO : ROJO, 0.003, { mueve, cortes: 3 })).flat(),
      ];
    },
  },
  /** Un banderín de color en cada mano. */
  banderines: {
    bota: 0.1, ropa: VIVOS, ancho: 0.6,
    partes: (mujer) => [
      ...persona({ mujer, piernas: mujer ? 'falda' : 'corto', pelo: mujer ? PEINADOS.melena() : paja() }),
      ...dosBrazos([0.4, 1.42, 0.08], [0.48, 1.74, 0.18], [0.5, 0.15], { mujer }),
      ...[-1, 1].flatMap((k) => {
        const mueve = brazoDe(k, 0.5, 0.15);
        const punta = (u, v) => [0.5 * u * k, 0.17 * (1 - u) * (2 * v - 1)];
        return [vara([0.48 * k, 1.66, 0.18], [0.56 * k, 2.36, 0.2], 0.013, 0.011, MADERA, mueve), ...cosido((u, v) => punta(k > 0 ? u : 1 - u, v), BLANCO, 0.003, { mueve, tela: ROPA, sitio: en(0.55 * k, 2.2, 0.2) })];
      }),
    ],
  },
  /** El gaitero y la gaitera, con su chaleco. */
  gaitero: {
    ropa: CAMISA_BLANCA,
    partes(mujer) {
      const fuelle = [0.24, 1.15, 0.05, 0.04];
      const k = mujer ? 0.93 : 1;
      return [
        ...persona({ mujer, piernas: mujer ? 'saya' : 'pantalon', pelo: mujer ? PEINADOS.mono() : [...montera(), ...nuca()] }),
        pieza(torneado(0.86, 1.4, (v) => { const r = redondeo(v, 0.1, 0.35) * k; return [r * 0.246, r * mezclar(0.218, 0.185, v)]; }, { vueltas: 14, anillos: 6 }), ROJO),
        huevo(0.24, 1.12, 0.17, [0.15, 0.19, 0.14], tono('#1f7a45'), fuelle, NADA, [12, 8], { gz: -0.5 }),
        // Soplete, punteru y roncón
        vara([0.02, 1.53, 0.19], [0.2, 1.28, 0.22], 0.016, 0.02, CARBON, fuelle), vara([0.14, 1.02, 0.28], [-0.06, 0.7, 0.36], 0.024, 0.04, CARBON, fuelle),
        vara([0.3, 1.22, 0.1], [0.42, 2.1, -0.3], 0.028, 0.045, CARBON, fuelle), huevo(0.37, 1.72, -0.12, [0.044, 0.044, 0.044], AMARILLO, fuelle, NADA, [7, 5]),
        ...brazo(1, [0.45, 1.05, 0.08], [0.1, 0.92, 0.33], fuelle, { mujer }), ...brazo(-1, [-0.38, 1.02, 0.1], [-0.02, 0.8, 0.36], QUIETO, { mujer }),
      ];
    },
  },
  /** Subió antes que tú y espera con la bici, saludando. */
  ciclista: {
    ropa: VIVOS, ancho: 0.95,
    partes: (mujer) => [
      ...persona({ mujer, piernas: 'culote', gafas: 'sol', pelo: [...casco(), ...(mujer ? PEINADOS.coleta().slice(2) : [])] }),
      ...bici(0.36), ...brazo(1, [0.36, 1.1, 0.12], [0.38, 0.98, 0.34], QUIETO, { mujer }), ...brazo(-1, [-0.42, 1.5, 0.06], [-0.4, 1.86, 0.12], brazoDe(-1, 0.4, 0.12), { mujer }),
    ],
  },
  /** Un cartón con una frase, bien alto. */
  cartonero: {
    bota: 0.05, ropa: VIVOS, ancho: 0.6, letrero: CARTON.frente,
    partes: (mujer) => [
      ...persona({ mujer, gafas: mujer ? 'ver' : null, pelo: mujer ? PEINADOS.corto() : [...PEINADOS.corto(), ...bigote()] }),
      ...dosBrazos([0.43, 1.52, 0.03], [0.46, 1.86, 0.1], null, { mujer }).map(([f, c, m, como]) => [f, c, m, { ...como, mueve: CON_CARTON }]), CARTON.detras(),
    ],
  },
  /** Llegó de víspera: silla, nevera y brazo en alto. */
  sentado: {
    ropa: VIVOS, ancho: 0.8,
    partes: (mujer) => [
      ...PIERNAS.sentado({ mujer }), ...llevar([...tronco({ mujer }), ...cara({ mujer, gafas: 'sol' }), ...(mujer ? [...paja(), ...nuca(true)] : [...gorra(), ...nuca()]), ...brazo(1, [0.42, 1.52, 0.08], [0.36, 1.84, 0.16], brazoDe(1, 0.45, 0.1), { mujer }), ...brazo(-1, [-0.34, 1.05, 0.06], [-0.27, 0.93, 0.28], QUIETO, { mujer })], 0, -0.33),
      pieza(new T.BoxGeometry(0.52, 0.035, 0.46), CELESTE, en(0, 0.41, 0.08)), pieza(new T.BoxGeometry(0.52, 0.55, 0.035), CELESTE, en(0, 0.72, -0.2, { gx: -0.12 })),
      ...[-1, 1].flatMap((x) => [vara([0.26 * x, 0, 0.3], [0.26 * x, 0.98, -0.24], 0.015, 0.015, GRIS), vara([0.26 * x, 0, -0.22], [0.26 * x, 0.6, 0.3], 0.015, 0.015, GRIS)]),
      pieza(new T.BoxGeometry(0.42, 0.3, 0.28), tono('#d8342b'), en(-0.6, 0.15, 0.1)), pieza(new T.BoxGeometry(0.44, 0.07, 0.3), BLANCO, en(-0.6, 0.33, 0.1)),
    ],
  },
  /** No se pierde una: el móvil por delante. */
  fotografo: {
    ropa: VIVOS,
    partes(mujer) {
      const enfoca = [0, 1.3, 0.03, 0.05];
      return [
        ...persona({ mujer, piernas: mujer ? 'pantalon' : 'corto', pelo: mujer ? PEINADOS.melena() : [...PEINADOS.corto(), ...barba()] }),
        ...dosBrazos([0.3, 1.2, 0.2], [0.1, 1.5, 0.42], null, { mujer }).map(([f, c, m, como]) => [f, c, m, { ...como, mueve: enfoca }]),
        pieza(new T.BoxGeometry(0.2, 0.1, 0.014), CARBON, en(0, 1.55, 0.45), enfoca), huevo(0.07, 1.57, 0.46, [0.018, 0.018, 0.01], GRIS, enfoca, NADA, [6, 4]),
      ];
    },
  },
  /** Los guajes, que saltan más que nadie. */
  guaje: {
    bota: 0.3, ropa: VIVOS, talla: 0.66,
    partes: (nena) => [
      ...persona({ mujer: true, piernas: 'corto', pelo: nena ? PEINADOS.trenzas() : [...gorra(), ...nuca()] }), ...dosBrazos([0.4, 1.56, 0.04], [0.36, 1.86, 0.12], [0.4, 0.25], { mujer: true }),
    ],
  },
};

const SOLO_UNO = {
  /** La güela, dándole a la cazuela con el cucharón. */
  guela: {
    ropa: SOBRIA,
    partes() {
      const [golpe, sujeta] = [brazoDe(-1, 0.1, 0.42), brazoDe(1, 0.05, 0.08)];
      return [
        ...persona({ mujer: true, piernas: 'saya', gafas: 'ver' }),
        deCabeza(esfera(0.182, 0.19, 0.18, 14, 9), BLANCO, en(0, 1.65, -0.045), ROPA), deCabeza(esfera(0.05, 0.035, 0.03, 7, 4), BLANCO, en(0, 1.45, 0.12), ROPA),
        ...brazo(1, [0.36, 1.08, 0.1], [0.14, 1.14, 0.34], sujeta, { mujer: true }),
        pieza(torneado(0, 0.13, (v) => redondeo(v, 0.1, 0.02) * 0.15, { vueltas: 14, anillos: 5 }), GRIS, en(0.02, 1.14, 0.46, { gx: 0.5 }), sujeta),
        ...brazo(-1, [-0.4, 1.16, 0.08], [-0.3, 1.36, 0.32], golpe, { mujer: true }), vara([-0.32, 1.32, 0.3], [-0.1, 1.42, 0.5], 0.016, 0.014, MADERA, golpe), huevo(-0.08, 1.43, 0.52, [0.045, 0.03, 0.045], MADERA, golpe, NADA, [7, 5]),
      ];
    },
  },
  /** El güelu, con la cachava en alto. */
  guelu: {
    ropa: SOBRIA,
    partes() {
      const agita = brazoDe(-1, 0.3, 0.2);
      return [
        ...persona({ gafas: 'ver', pelo: [...boina(), ...bigote(), ...nuca()] }), ...brazo(1, [0.38, 1.06, 0], [0.26, 0.9, 0.14]),
        ...brazo(-1, [-0.42, 1.5, 0.08], [-0.38, 1.82, 0.2], agita), vara([-0.36, 1.45, 0.18], [-0.44, 2.3, 0.26], 0.016, 0.018, MADERA, agita),
        pieza(curvo([[-0.44, 2.28, 0.26], [-0.45, 2.42, 0.27], [-0.36, 2.45, 0.27], [-0.32, 2.36, 0.26]], () => 0.018, 7, 6), MADERA, null, agita),
      ];
    },
  },
  /** Uno disfrazado de vaca, que en todo puerto hay uno. */
  vaca: {
    bota: 0.2, ropa: CAMISA_BLANCA,
    partes() {
      const mancha = (p) => (Math.sin(p.x * 11 + 1) + Math.sin(p.y * 7.5 + 2) + Math.sin(p.z * 9) > 0.75 ? OSCURO : BLANCO);
      return [
        ...tronco({ camisa: mancha, tela: NADA }), ...cara(), ...PIERNAS.pantalon({}).map(([f, , m, como]) => [f, como.tela === PIERNA ? mancha : OSCURO, m, { ...como, tela: NADA }]),
        deCabeza(esfera(0.215, 0.23, 0.2, 14, 9), mancha, en(0, 1.68, -0.055)), deCabeza(esfera(0.12, 0.07, 0.09, 10, 6), MORRO, en(0, 1.85, 0.12)),
        ...[-1, 1].flatMap((x) => [
          deCabeza(curvo([[0.12 * x, 1.86, -0.04], [0.23 * x, 1.93, -0.03], [0.25 * x, 2.05, 0]], (t) => 0.034 * (1 - 0.75 * t), 5, 6), tono('#efe3c4')),
          deCabeza(esfera(0.1, 0.042, 0.055, 8, 5), OSCURO, en(0.27 * x, 1.78, -0.04, { gz: -0.35 * x })), deCabeza(esfera(0.02, 0.028, 0.02, 6, 4), CARBON, en(0.05 * x, 1.88, 0.2)),
          ...[[HOMBRO * x, 1.3, 0, 0.44 * x, 1.54, 0.05], [0.44 * x, 1.54, 0.05, 0.4 * x, 1.88, 0.12]].map((q, i) => vara(q.slice(0, 3), q.slice(3), 0.078 - i * 0.01, 0.066, mancha, brazoDe(x, 0.3, 0.2))),
        ]),
        pieza(new T.TorusGeometry(0.16, 0.02, 5, 14).rotateX(Math.PI / 2), ROJO, en(0, 1.41, 0.02)), huevo(0, 1.34, 0.2, [0.05, 0.06, 0.04], AMARILLO, QUIETO, NADA, [8, 5]),
      ];
    },
  },
  /** Entre dos, una pancarta. */
  pancarta: {
    ropa: VIVOS, ancho: 1.45, letrero: PANCARTA.frente,
    partes: () => [
      ...[[1.15, false], [-1.15, true]].flatMap(([x, mujer]) => {
        const k = Math.sign(x);
        const tela = mujer ? ROPA : PIERNA;
        return llevar([
          ...persona({ mujer, tela, piernas: mujer ? 'pantalon' : 'corto', gafas: mujer ? null : 'sol', pelo: mujer ? PEINADOS.coleta() : [...PEINADOS.corto(), ...barba()] }),
          ...brazo(-k, [-0.3 * k, 1.1, 0.14], [-0.16 * k, 1.3, 0.34], QUIETO, { mujer, tela }), ...brazo(k, [0.42 * k, 1.52, 0.04], [0.4 * k, 1.86, 0.1], brazoDe(k, 0.4, 0.15), { mujer, tela }),
        ], x, 0);
      }),
      ...[-1, 1].map((k) => vara([0.98 * k, 0.8, 0.33], [0.98 * k, 2, 0.33], 0.02, 0.018, MADERA, CON_PANCARTA)), PANCARTA.detras(),
    ],
  },
  /** Una madre con el guaje a hombros. */
  aHombros: {
    bota: 0.04, ropa: VIVOS,
    partes: () => [
      ...persona({ mujer: true, pelo: PEINADOS.mono().slice(0, 1) }), ...dosBrazos([0.33, 1.16, 0.14], [0.13, 1.33, 0.25], null, { mujer: true }),
      ...llevar([...tronco({ mujer: true, tela: PIERNA }), ...cara({ mujer: true }), ...PEINADOS.corto(), ...dosBrazos([0.4, 1.56, 0.04], [0.36, 1.86, 0.12], [0.45, 0.2], { mujer: true, tela: PIERNA })], 0, 1.3, -0.1, 0.62),
      ...[-1, 1].flatMap((x) => [vara([0.1 * x, 1.8, -0.06], [0.13 * x, 1.52, 0.13], 0.06, 0.045, PIEL, QUIETO, TEZ), vara([0.13 * x, 1.54, 0.12], [0.12 * x, 1.28, 0.19], 0.045, 0.036, PIEL, QUIETO, TEZ), huevo(0.12 * x, 1.26, 0.22, [0.045, 0.035, 0.08], CARBON, QUIETO, NADA, [7, 4])]),
    ],
  },
};

const GENTE = { ...SOLO_UNO };
for (const [nombre, el] of Object.entries(DE_LOS_DOS)) {
  GENTE[nombre] = { ...el, partes: () => el.partes(false) };
  GENTE[`${nombre}Ella`] = { ...el, partes: () => el.partes(true) };
}
export const TIPOS = Object.keys(GENTE);
/** Metros que ocupa cada uno a cada lado. */
export const anchoDe = (tipo) => GENTE[tipo].ancho ?? 0.38;

const [PELOS, PIERNAS_DE, NIEVE] = [['#3a2618', '#5a3a22', '#1f1a18', '#8a5a2c', '#c9973f', '#a4482a', '#6b4a35'], ['#34558a', '#3a3d45', '#6d5b48', '#274060', '#8a8f98', '#7a3b46', '#4d6b3f'], ['#e9e4da', '#cfcac0']];
const CANOSOS = new Set(['guela', 'guelu', 'escanciador', 'sidrero']);

/** Junta las partes y apunta en cada punto cómo se mueve, de qué se tiñe y si ondea. */
function montar(partes) {
  const [mueve, trapo] = [[], []];
  for (const [forma, , , como] of partes) {
    const { position } = forma.attributes;
    for (let i = 0; i < position.count; i += 1) {
      mueve.push(...como.mueve);
      trapo.push(como.tela, como.ondea ? Math.abs(position.getX(i)) : 0);
    }
  }
  const g = ensamblar(partes);
  g.setAttribute('mueve', new T.Float32BufferAttribute(mueve, 4));
  g.setAttribute('trapo', new T.Float32BufferAttribute(trapo, 2));
  return g;
}

/** Al barniz se le añade el movimiento: de lejos se menean un poco y, al acercarse el ciclista, se vienen arriba. */
function animar(material, aire, { rotulado = false } = {}) {
  material.onBeforeCompile = (programa) => {
    Object.assign(programa.uniforms, aire);
    programa.vertexShader = programa.vertexShader
      .replace('#include <common>', `#include <common>
        attribute vec4 mueve; attribute vec2 trapo; attribute vec3 animo;
        ${rotulado ? 'attribute vec2 rotulo;' : 'attribute vec3 ropa; attribute vec3 pelo; attribute vec3 pierna;'}
        uniform float reloj; uniform vec3 ciclista;
        vec3 menear(vec3 p, vec2 giro) {
          vec2 c = cos(giro), s = sin(giro);
          p.xy = vec2(c.x * p.x - s.x * p.y, s.x * p.x + c.x * p.y);
          p.yz = vec2(c.y * p.y - s.y * p.z, s.y * p.y + c.y * p.z);
          return p;
        }`)
      .replace(rotulado ? '#include <uv_vertex>' : '#include <color_vertex>', rotulado
        ? `#include <uv_vertex>\n vMapUv = vMapUv * vec2(${(1 / COLUMNAS).toFixed(5)}, ${(1 / FILAS).toFixed(5)}) + rotulo;`
        : `#include <color_vertex>
        vColor.rgb *= trapo.x < 0.5 ? vec3(1.0) : trapo.x < 1.5 ? ropa : trapo.x < 2.5 ? pelo : trapo.x < 3.5 ? pierna : mix(vec3(1.05), vec3(0.42, 0.3, 0.24), animo.z);`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
        float ganas = mix(0.3, 1.0, 1.0 - smoothstep(14.0, 50.0, distance((modelMatrix * instanceMatrix[3]).xyz, ciclista)));
        vec2 giro = mueve.zw * ganas * vec2(sin(reloj * 7.0 + animo.x), sin(reloj * 9.0 + animo.x * 1.7));
        objectNormal = menear(objectNormal, giro);`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        transformed.z += 0.13 * trapo.y * sin(trapo.y * 5.0 - reloj * 8.0 + animo.x);
        transformed = menear(transformed - vec3(mueve.xy, 0.0), giro) + vec3(mueve.xy, 0.0);
        transformed.y += animo.y * ganas * abs(sin(reloj * 5.0 + animo.x));`);
  };
  material.customProgramCacheKey = () => `aficion${rotulado}`;
  return material;
}

/** Devuelve poner(lista) → mallas. La lista: [{ tipo, x, y, z, giro, azar }], con «azar» entre 0 y 1. */
export function crearGentio() {
  const aire = { reloj: { value: 0 }, ciclista: { value: new T.Vector3() } };
  const barniz = animar(pintura(0.4), aire);
  const carton = animar(new T.MeshStandardMaterial({ map: pintarCarteles(), roughness: 0.8 }), aire, { rotulado: true });
  const moldes = new Map();
  const molde = (nombre, partes) => {
    if (!moldes.has(nombre)) moldes.set(nombre, montar(partes()));
    return moldes.get(nombre);
  };

  /** Repite un molde en los sitios de esa gente, con lo suyo de cada uno. */
  function repetir(base, material, sitios, suyo) {
    const forma = new T.BufferGeometry();
    forma.setIndex(base.index);
    Object.assign(forma.attributes, base.attributes);
    for (const [nombre, valores] of Object.entries(suyo)) forma.setAttribute(nombre, new T.InstancedBufferAttribute(new Float32Array(valores.flat()), valores[0].length));
    const m = new T.InstancedMesh(forma, material, sitios.length);
    sitios.forEach((sitio, k) => m.setMatrixAt(k, sitio));
    m.computeBoundingSphere();
    m.boundingSphere.radius += 2;
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  }

  let frase = 0;
  function poner(lista) {
    return TIPOS.filter((tipo) => lista.some((p) => p.tipo === tipo)).flatMap((tipo) => {
      const suyos = lista.filter((p) => p.tipo === tipo);
      const { bota = 0, ropa, talla = 1, partes, letrero: cartel } = GENTE[tipo];
      const sitios = suyos.map(({ x, y, z, giro, azar }) => { const t = talla * (0.87 + 0.13 * ((azar * 7) % 1)); return en(x, y, z, { gy: giro, sx: t, sy: t, sz: t }); });
      const elegir = (colores, vuelta) => suyos.map(({ azar }) => tono(colores[Math.floor(azar * vuelta) % colores.length]).toArray());
      const animo = suyos.map(({ azar }) => [azar * 40, bota, ((azar * 31) % 1) ** 2.5]);
      const mallas = [repetir(molde(tipo, partes), barniz, sitios, { ropa: elegir(ropa, 97), pelo: elegir(CANOSOS.has(tipo) ? NIEVE : PELOS, 211), pierna: elegir(PIERNAS_DE, 389), animo })];
      if (cartel) {
        // Las frases se van turnando, para que no salgan dos iguales seguidas
        const rotulo = suyos.map(() => { const n = (frase += 5) % CUANTOS; return [(n % COLUMNAS) / COLUMNAS, 1 - (Math.floor(n / COLUMNAS) + 1) / FILAS]; });
        const m = repetir(molde(`letrero ${tipo.replace('Ella', '')}`, () => [cartel()]), carton, sitios, { rotulo, animo });
        m.castShadow = false;
        mallas.push(m);
      }
      return mallas;
    });
  }
  return { aire, poner };
}
