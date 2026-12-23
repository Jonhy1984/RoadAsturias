// La gente que anima en los puertos: juguetes de madera, repetidos muchas veces. Se mueven solos en la tarjeta gráfica,
// así que cien cuestan casi lo mismo que uno. Ejes de cada uno: +z hacia delante, +y arriba y +x a su izquierda.
import * as T from '../terceros/three.module.min.js';
import { curvo, ensamblar, pintura, tono } from '../dibujo/juguete.js';
import { en, entre } from '../dibujo/piezas.js';
import { esfera, mezclar, redondeo, superficie, torneado } from '../dibujo/torno.js';
import { AMARILLO, BLANCO, CARBON, GRIS, MADERA, OSCURO, PIEL, ROJO, VERDE } from './adornos-piezas.js';

const VIDRIO = tono('#1d6b3a');
const SIDRA = tono('#f2c832');
const CANAS = tono('#e9e4da');
const VAQUERO = tono('#34558a');
const CELESTE = tono('#1d7fd1');
const MORRO = tono('#f0a9a0');

// Cada parte del cuerpo dice cómo se mueve: [x e y del eje, cuánto va de lado a lado, cuánto de atrás adelante]
const QUIETO = [0, 0, 0, 0];
const HOMBRO = 0.235;
const brazoDe = (lado, deLado, adelante) => [HOMBRO * lado, 1.3, deLado, adelante];
const CABEZA = [0, 1.45, 0.09, 0.05];

// Las formas, con pocas caras: son muchos y pasan deprisa
const vara = (a, b, grueso, fino, color, mueve = QUIETO, tela = 0) => {
  const largo = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  return [torneado(-largo / 2, largo / 2, (v) => redondeo(v, 0.14, 0.14) * mezclar(grueso, fino, v), { vueltas: 7, anillos: 4 }), color, entre(a, b), { mueve, tela }];
};
const huevo = (x, y, z, [ancho, alto, fondo], color, mueve = QUIETO, tela = 0, [vueltas, anillos] = [10, 7], giros = {}) => [esfera(ancho, alto, fondo, vueltas, anillos), color, en(x, y, z, giros), { mueve, tela }];

/** Un brazo doblado por el codo, del hombro a la mano. */
const brazo = (lado, codo, mano, manga, mueve, tela = 1) => [
  vara([HOMBRO * lado, 1.3, 0], codo, 0.076, 0.064, manga, mueve, tela), vara(codo, mano, 0.056, 0.046, PIEL, mueve), huevo(...mano, [0.06, 0.06, 0.06], PIEL, mueve, 0, [8, 6]),
];

/** Piernas, tronco y cabeza con su cara. El tronco va de blanco si luego se tiñe. */
function cuerpo({ camisa = BLANCO, tela = 1, pantalon = VAQUERO, piel = PIEL, falda = null } = {}) {
  const partes = [
    [torneado(0.76, 1.42, (v) => { const r = redondeo(v, 0.2, 0.3); return [r * 0.232, r * mezclar(0.2, 0.17, v)]; }, { vueltas: 12, anillos: 6 }), camisa, null, { mueve: QUIETO, tela }],
    huevo(0, 1.62, 0.01, [0.165, 0.185, 0.165], piel, CABEZA, 0, [12, 8]),
    huevo(0, 1.615, 0.18, [0.034, 0.032, 0.034], tono('#d98a5e'), CABEZA, 0, [7, 5]),
    // La boca, bien abierta, que están animando
    huevo(0, 1.535, 0.15, [0.05, 0.036, 0.025], tono('#7d2620'), CABEZA, 0, [8, 5]),
  ];
  for (const x of [-1, 1]) {
    partes.push(huevo(0.064 * x, 1.655, 0.152, [0.02, 0.028, 0.014], CARBON, CABEZA, 0, [6, 5]), huevo(0.13 * x, 0.05, 0.05, [0.078, 0.06, 0.14], OSCURO, QUIETO, 0, [8, 5]));
    if (!falda) partes.push(vara([0.11 * x, 0.84, 0], [0.125 * x, 0.05, 0], 0.115, 0.085, pantalon));
  }
  if (falda) partes.push([torneado(0.12, 0.98, (v) => redondeo(v, 0.03, 0.1) * mezclar(0.3, 0.2, v), { vueltas: 14, anillos: 6 }), falda, null, { mueve: QUIETO, tela: 0 }]);
  return partes;
}

const deCabeza = (forma, color, matriz, tela = 0) => [forma, color, matriz, { mueve: CABEZA, tela }];
const montera = () => [
  deCabeza(torneado(0, 0.085, (v) => 0.18 * redondeo(v, 0.12, 0.12) ** 0.25, { vueltas: 12, anillos: 4 }), CARBON, en(0, 1.7, 0, { gx: -0.1 })),
  deCabeza(torneado(0, 0.22, (v) => mezclar(0.16, 0.012, v ** 0.9), { vueltas: 10, anillos: 5 }), CARBON, en(0.02, 1.76, -0.01, { gx: -0.16, gz: -0.3 })),
];
const boina = () => [deCabeza(esfera(0.2, 0.062, 0.2, 14, 6), CARBON, en(0.02, 1.775, -0.01, { gz: -0.14 })), deCabeza(esfera(0.016, 0.03, 0.016, 5, 4), CARBON, en(0.02, 1.84, -0.01))];
const bigote = () => [-1, 1].map((x) => deCabeza(esfera(0.062, 0.024, 0.03, 8, 5), CANAS, en(0.05 * x, 1.575, 0.165, { gz: -0.25 * x })));
const pelo = (color) => [deCabeza(esfera(0.176, 0.14, 0.17, 12, 7), color, en(0, 1.7, -0.035))];
const gorra = () => [deCabeza(esfera(0.176, 0.115, 0.176, 12, 7), BLANCO, en(0, 1.715, -0.005), 1), deCabeza(esfera(0.12, 0.014, 0.12, 10, 4), BLANCO, en(0, 1.725, 0.17, { gx: 0.12 }), 1)];

const botella = (matriz, mueve) => [torneado(0, 0.34, (v) => redondeo(v, 0.05, 0.03) * (v < 0.55 ? 0.05 : mezclar(0.05, 0.02, Math.min(1, (v - 0.55) / 0.2))), { vueltas: 9, anillos: 9 }), VIDRIO, matriz, { mueve, tela: 0 }];
const vaso = ([x, y, z], mueve) => [
  [torneado(0, 0.15, (v) => 0.052 + 0.014 * v, { vueltas: 10, anillos: 2 }), tono('#cfe8ec'), en(x, y, z), { mueve, tela: 0 }],
  [torneado(0.004, 0.06, (v) => redondeo(v, 0.01, 0.01) * 0.064, { vueltas: 10, anillos: 3 }), SIDRA, en(x, y, z), { mueve, tela: 0 }],
];

// ---------- Quién es quién. «bota» dice si salta, y «colores», de qué se tiñe lo que lleva tela ----------

const VIVOS = ['#d8342b', '#ffc83d', '#1f5fa8', '#3f9b3c', '#e8742c', '#a44bb0', '#22a7a0', '#f3efe4'];

const GENTE = {
  /** Echa un culín con el brazo bien arriba, sin perder gota. */
  escanciador: {
    bota: 0, colores: ['#fffdf6'],
    partes() {
      const [mano, copa] = [[-0.12, 1.98, 0.2], [0.17, 0.84, 0.3]];
      return [
        ...cuerpo({ pantalon: OSCURO }), ...montera(), ...bigote(),
        ...brazo(-1, [-0.36, 1.6, 0.06], mano, BLANCO, QUIETO), ...brazo(1, [0.34, 1.04, 0.08], [0.23, 0.86, 0.28], BLANCO, QUIETO),
        // El mandil
        [superficie((u, v) => { const a = Math.PI * mezclar(0.14, 0.86, u); return [Math.cos(a) * 0.25, mezclar(0.5, 1.2, v), 0.01 + Math.sin(a) * 0.23]; }, 10, 5), VERDE, null, { mueve: QUIETO, tela: 0 }],
        botella(entre([-0.26, 1.98, 0.18], [0.08, 1.9, 0.25]).multiply(en(0, -0.17, 0)), QUIETO), ...vaso([copa[0], copa[1], copa[2]], QUIETO),
        [curvo([[0.08, 1.9, 0.25], [0.15, 1.8, 0.275], [0.18, 1.4, 0.295], [0.185, 0.9, 0.3]], () => 0.009, 8, 5), SIDRA, null, { mueve: QUIETO, tela: 0 }],
      ];
    },
  },
  /** Brinda con el vaso en alto y lleva la botella en la otra mano. */
  sidrero: {
    bota: 0.05, colores: VIVOS,
    partes() {
      const [sube, baja] = [brazoDe(1, 0.22, 0.12), brazoDe(-1, 0.1, 0.25)];
      return [
        ...cuerpo({ pantalon: OSCURO }), ...boina(), ...bigote(),
        ...brazo(1, [0.42, 1.52, 0.1], [0.36, 1.84, 0.18], BLANCO, sube), ...vaso([0.36, 1.86, 0.2], sube),
        ...brazo(-1, [-0.38, 1.05, 0.04], [-0.3, 0.98, 0.3], BLANCO, baja), botella(en(-0.3, 0.9, 0.33, { gx: 0.15 }), baja),
      ];
    },
  },
  /** Salta con los dos brazos arriba. */
  brincador: {
    bota: 0.24, colores: VIVOS,
    partes: () => [
      ...cuerpo(), ...gorra(),
      ...[-1, 1].flatMap((k) => brazo(k, [0.42 * k, 1.56, 0.04], [0.4 * k, 1.9, 0.12], BLANCO, brazoDe(k, 0.34, 0.2))),
    ],
  },
  /** La bandera de Asturias, a dos manos. */
  abanderado: {
    bota: 0.07, colores: VIVOS,
    partes() {
      const lleva = [0, 1.15, 0.3, 0.1];
      // La tela y lo que lleva cosido, por las dos caras. dar(u, v) da el punto [x, y] de cada pieza
      const cosido = (dar, color, fuera, cortes = 6) => [1, -1].map((cara) => [superficie((u, v) => [...dar(cara > 0 ? 1 - u : u, v), fuera * cara], cortes, 2), color, en(0, 0, 0.32), { mueve: lleva, tela: 0, ondea: 1 }]);
      const [cx, cy] = [0.62, 2.76];
      // La Cruz de la Victoria: cada brazo se abre hacia la punta, y el de abajo es más largo
      const aspa = (dx, dy, largo) => cosido((u, v) => {
        const [lejos, ancho] = [v * largo, (u - 0.5) * mezclar(0.075, 0.17, v ** 2)];
        return [cx + dx * lejos + Math.abs(dy) * ancho * Math.sign(dy), cy + dy * lejos - Math.abs(dx) * ancho * Math.sign(dx)];
      }, AMARILLO, 0.022);
      // Y el alfa y la omega, colgando de los brazos
      const palito = (x0, y0, x1, y1) => cosido((u, v) => { const l = Math.hypot(x1 - x0, y1 - y0); const w = (u - 0.5) * 0.03; return [cx + mezclar(x0, x1, v) + ((y1 - y0) / l) * w, cy + mezclar(y0, y1, v) - ((x1 - x0) / l) * w]; }, AMARILLO, 0.022);
      const letras = [[-0.2, -0.13, -0.27, -0.33], [-0.2, -0.13, -0.13, -0.33], [-0.24, -0.26, -0.16, -0.26], [0.13, -0.32, 0.19, -0.32], [0.17, -0.31, 0.13, -0.2], [0.13, -0.2, 0.2, -0.13], [0.2, -0.13, 0.27, -0.2], [0.27, -0.2, 0.23, -0.31], [0.21, -0.32, 0.27, -0.32]];
      return [
        ...cuerpo(), ...pelo(tono('#5a3a22')),
        ...brazo(1, [0.36, 1.12, 0.14], [0.03, 1.12, 0.32], BLANCO, QUIETO), ...brazo(-1, [-0.38, 1.3, 0.14], [-0.03, 1.42, 0.32], BLANCO, QUIETO),
        vara([0, 0.86, 0.32], [0, 3.3, 0.32], 0.024, 0.02, MADERA, lleva), huevo(0, 3.32, 0.32, [0.04, 0.04, 0.04], AMARILLO, lleva, 0, [7, 5]),
        ...cosido((u, v) => [mezclar(0.02, 1.42, u), mezclar(2.22, 3.24, v)], CELESTE, 0.003, 18),
        ...aspa(1, 0, 0.33), ...aspa(-1, 0, 0.33), ...aspa(0, 1, 0.33), ...aspa(0, -1, 0.44), ...letras.flatMap((l) => palito(...l)),
      ];
    },
  },
  /** La güela, dándole a la cazuela con el cucharón. */
  guela: {
    bota: 0, colores: ['#7a3f8f', '#a8324a', '#2f6f8f', '#4b7a3a'],
    partes() {
      const [golpe, sujeta] = [brazoDe(-1, 0.1, 0.42), brazoDe(1, 0.05, 0.08)];
      return [
        ...cuerpo({ falda: tono('#4a4658') }),
        deCabeza(esfera(0.19, 0.2, 0.185, 14, 9), BLANCO, en(0, 1.645, -0.04), 1), deCabeza(esfera(0.05, 0.035, 0.03, 7, 4), BLANCO, en(0, 1.44, 0.13), 1),
        ...[-1, 1].map((x) => deCabeza(new T.TorusGeometry(0.042, 0.007, 5, 12), OSCURO, en(0.064 * x, 1.655, 0.168))),
        ...brazo(1, [0.36, 1.08, 0.1], [0.14, 1.14, 0.34], BLANCO, sujeta),
        [torneado(0, 0.13, (v) => redondeo(v, 0.1, 0.02) * 0.15, { vueltas: 14, anillos: 5 }), GRIS, en(0.02, 1.14, 0.46, { gx: 0.5 }), { mueve: sujeta, tela: 0 }],
        ...brazo(-1, [-0.4, 1.16, 0.08], [-0.3, 1.36, 0.32], BLANCO, golpe), vara([-0.32, 1.32, 0.3], [-0.1, 1.42, 0.5], 0.016, 0.014, MADERA, golpe), huevo(-0.08, 1.43, 0.52, [0.045, 0.03, 0.045], MADERA, golpe, 0, [7, 5]),
      ];
    },
  },
  /** El gaitero, con su chaleco y su montera. */
  gaitero: {
    bota: 0, colores: ['#fffdf6'],
    partes() {
      const fuelle = [0.24, 1.15, 0.05, 0.04];
      return [
        ...cuerpo({ pantalon: CARBON }), ...montera(),
        [torneado(0.86, 1.4, (v) => { const r = redondeo(v, 0.1, 0.35); return [r * 0.246, r * mezclar(0.214, 0.18, v)]; }, { vueltas: 14, anillos: 6 }), ROJO, null, { mueve: QUIETO, tela: 0 }],
        huevo(0.24, 1.12, 0.17, [0.15, 0.19, 0.14], tono('#1f7a45'), fuelle, 0, [12, 8], { gz: -0.5 }),
        // Soplete, punteru y roncón
        vara([0.02, 1.53, 0.19], [0.2, 1.28, 0.22], 0.016, 0.02, CARBON, fuelle), vara([0.14, 1.02, 0.28], [-0.06, 0.7, 0.36], 0.024, 0.04, CARBON, fuelle),
        vara([0.3, 1.22, 0.1], [0.42, 2.1, -0.3], 0.028, 0.045, CARBON, fuelle), huevo(0.37, 1.72, -0.12, [0.044, 0.044, 0.044], AMARILLO, fuelle, 0, [7, 5]),
        ...brazo(1, [0.45, 1.05, 0.08], [0.1, 0.92, 0.33], BLANCO, fuelle), ...brazo(-1, [-0.38, 1.02, 0.1], [-0.02, 0.8, 0.36], BLANCO, QUIETO),
      ];
    },
  },
  /** Uno disfrazado de vaca, que en todo puerto hay uno. */
  vaca: {
    bota: 0.2, colores: ['#fffdf6'],
    partes() {
      const mancha = (p) => (Math.sin(p.x * 11 + 1) + Math.sin(p.y * 7.5 + 2) + Math.sin(p.z * 9) > 0.75 ? OSCURO : BLANCO);
      return [
        ...cuerpo({ camisa: mancha, tela: 0, pantalon: mancha }),
        deCabeza(esfera(0.215, 0.23, 0.2, 14, 9), mancha, en(0, 1.68, -0.055)),
        deCabeza(esfera(0.12, 0.07, 0.09, 10, 6), MORRO, en(0, 1.85, 0.12)),
        ...[-1, 1].flatMap((x) => [
          deCabeza(curvo([[0.12 * x, 1.86, -0.04], [0.23 * x, 1.93, -0.03], [0.25 * x, 2.05, 0]], (t) => 0.034 * (1 - 0.75 * t), 5, 6), tono('#efe3c4')),
          deCabeza(esfera(0.1, 0.042, 0.055, 8, 5), OSCURO, en(0.27 * x, 1.78, -0.04, { gz: -0.35 * x })),
          deCabeza(esfera(0.02, 0.028, 0.02, 6, 4), CARBON, en(0.05 * x, 1.88, 0.2)),
          ...[[HOMBRO * x, 1.3, 0, 0.44 * x, 1.54, 0.05], [0.44 * x, 1.54, 0.05, 0.4 * x, 1.88, 0.12]].map((q, i) => vara(q.slice(0, 3), q.slice(3), 0.078 - i * 0.01, 0.066, mancha, brazoDe(x, 0.3, 0.2))),
        ]),
        [new T.TorusGeometry(0.16, 0.02, 5, 14).rotateX(Math.PI / 2), ROJO, en(0, 1.41, 0.02), { mueve: QUIETO, tela: 0 }], huevo(0, 1.34, 0.2, [0.05, 0.06, 0.04], AMARILLO, QUIETO, 0, [8, 5]),
      ];
    },
  },
};
export const TIPOS = Object.keys(GENTE);

/** Junta las partes y apunta en cada punto cómo se mueve, si se tiñe y si ondea. */
function montar(partes) {
  const [mueve, trapo] = [[], []];
  for (const [forma, , , como] of partes) {
    const { position } = forma.attributes;
    for (let i = 0; i < position.count; i += 1) {
      mueve.push(...como.mueve);
      trapo.push(como.tela, como.ondea ? position.getX(i) : 0);
    }
  }
  const g = ensamblar(partes);
  g.setAttribute('mueve', new T.Float32BufferAttribute(mueve, 4));
  g.setAttribute('trapo', new T.Float32BufferAttribute(trapo, 2));
  return g;
}

/** El barniz de siempre, más el movimiento: de lejos se menean un poco y, al acercarse el ciclista, se vienen arriba. */
function crearBarniz(aire) {
  const barniz = pintura(0.4);
  barniz.onBeforeCompile = (programa) => {
    Object.assign(programa.uniforms, aire);
    programa.vertexShader = programa.vertexShader
      .replace('#include <common>', `#include <common>
        attribute vec4 mueve; attribute vec2 trapo; attribute vec3 ropa; attribute vec2 animo;
        uniform float reloj; uniform vec3 ciclista;
        vec3 menear(vec3 p, vec2 giro) {
          vec2 c = cos(giro), s = sin(giro);
          p.xy = vec2(c.x * p.x - s.x * p.y, s.x * p.x + c.x * p.y);
          p.yz = vec2(c.y * p.y - s.y * p.z, s.y * p.y + c.y * p.z);
          return p;
        }`)
      .replace('#include <color_vertex>', '#include <color_vertex>\n vColor.rgb *= mix(vec3(1.0), ropa, trapo.x);')
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
        float ganas = mix(0.3, 1.0, 1.0 - smoothstep(14.0, 50.0, distance((modelMatrix * instanceMatrix[3]).xyz, ciclista)));
        vec2 giro = mueve.zw * ganas * vec2(sin(reloj * 7.0 + animo.x), sin(reloj * 9.0 + animo.x * 1.7));
        objectNormal = menear(objectNormal, giro);`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        transformed.z += 0.13 * trapo.y * sin(trapo.y * 5.0 - reloj * 8.0 + animo.x);
        transformed = menear(transformed - vec3(mueve.xy, 0.0), giro) + vec3(mueve.xy, 0.0);
        transformed.y += animo.y * ganas * abs(sin(reloj * 5.0 + animo.x));`);
  };
  barniz.customProgramCacheKey = () => 'aficion';
  return barniz;
}

/** Devuelve poner(lista) → mallas. La lista: [{ tipo, x, y, z, giro, azar }], con «azar» entre 0 y 1. */
export function crearGentio() {
  const aire = { reloj: { value: 0 }, ciclista: { value: new T.Vector3() } };
  const barniz = crearBarniz(aire);
  const moldes = new Map();
  const molde = (tipo) => {
    if (!moldes.has(tipo)) moldes.set(tipo, montar(GENTE[tipo].partes()));
    return moldes.get(tipo);
  };

  function poner(lista) {
    return TIPOS.filter((tipo) => lista.some((p) => p.tipo === tipo)).map((tipo) => {
      const suyos = lista.filter((p) => p.tipo === tipo);
      const { bota, colores } = GENTE[tipo];
      const base = molde(tipo);
      const forma = new T.BufferGeometry();
      forma.setIndex(base.index);
      Object.assign(forma.attributes, base.attributes);
      const [ropa, animo] = [[], []];
      const m = new T.InstancedMesh(forma, barniz, suyos.length);
      suyos.forEach(({ x, y, z, giro, azar }, k) => {
        const talla = 0.86 + 0.14 * ((azar * 7) % 1);
        m.setMatrixAt(k, en(x, y, z, { gy: giro, sx: talla, sy: talla, sz: talla }));
        ropa.push(...tono(colores[Math.floor(azar * 97) % colores.length]).toArray());
        animo.push(azar * 40, bota);
      });
      forma.setAttribute('ropa', new T.InstancedBufferAttribute(new Float32Array(ropa), 3));
      forma.setAttribute('animo', new T.InstancedBufferAttribute(new Float32Array(animo), 2));
      m.computeBoundingSphere();
      m.boundingSphere.radius += 2;
      m.castShadow = true;
      m.receiveShadow = true;
      return m;
    });
  }
  return { aire, poner };
}
