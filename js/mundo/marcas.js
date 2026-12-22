// Los carteles de las vallas: frases y marcas de broma. Los dibujos son nuestros, no copias de los logotipos.
import { LETRA, TINTA } from '../dibujo/piezas.js';

/** Un cartel mide 8 × 0,84 metros; el lienzo guarda esa proporción para que los círculos salgan redondos. */
export const ANCHO_CARTEL = 1216;
export const ALTO_CARTEL = 128;

const CREMA = '#fffdf6';
const ROJO = '#e5383b';
const AMARILLO = '#ffd23f';
const CASTANO = '#8a4b2a';
const GORDA = `"Arial Black", Impact, ${LETRA}`;
const FINA = `"Century Gothic", "Segoe UI", ${LETRA}`;
const SERIA = 'Georgia, "Times New Roman", serif';

// ---------- Piezas de un cartel: cada una dice lo que ocupa y se pinta desde su borde izquierdo ----------

/** Un renglón, o varios trozos de distinto color seguidos. */
function texto(trozos, { talla = 84, color = CREMA, letra = LETRA, peso = 900, cursiva = false } = {}) {
  const lista = typeof trozos === 'string' ? [[trozos, color]] : trozos;
  const poner = (l) => {
    l.font = `${cursiva ? 'italic ' : ''}${peso} ${talla}px ${letra}`;
    l.textAlign = 'left';
    l.textBaseline = 'alphabetic';
  };
  return {
    ancho(l) {
      poner(l);
      return lista.reduce((suma, [palabra]) => suma + l.measureText(palabra).width, 0);
    },
    pintar(l) {
      poner(l);
      let x = 0;
      for (const [palabra, tinta] of lista) {
        l.fillStyle = tinta;
        l.fillText(palabra, x, talla * 0.36);
        x += l.measureText(palabra).width;
      }
    },
  };
}

/** Un dibujo hecho alrededor del centro. */
const dibujo = (ancho, trazar) => ({
  ancho: () => ancho,
  pintar(l) {
    l.translate(ancho / 2, 0);
    trazar(l);
  },
});

function mancha(l, color, trazar) {
  l.fillStyle = color;
  l.beginPath();
  trazar(l);
  l.fill();
}

const ovalo = (l, color, x, y, rx, ry = rx, giro = 0) => mancha(l, color, () => l.ellipse(x, y, rx, ry, giro, 0, Math.PI * 2));

function trazo(l, color, grueso, trazar) {
  l.strokeStyle = color;
  l.lineWidth = grueso;
  l.lineCap = 'round';
  l.lineJoin = 'round';
  l.beginPath();
  trazar(l);
  l.stroke();
}

// ---------- Dibujos ----------

/** Muñeco de ruedas con montera picona. */
const ruedas = dibujo(120, (l) => {
  trazo(l, CREMA, 17, () => { l.moveTo(-22, -4); l.lineTo(-46, -20); l.lineTo(-46, -42); l.moveTo(22, -4); l.lineTo(48, 14); });
  trazo(l, CREMA, 19, () => { l.moveTo(-14, 36); l.lineTo(-17, 54); l.moveTo(14, 36); l.lineTo(17, 54); });
  for (const [y, r] of [[34, 27], [20, 31], [5, 30], [-9, 24]]) {
    ovalo(l, CREMA, 0, y, r, 9.5);
    trazo(l, TINTA, 2.5, () => l.ellipse(0, y, r, 9.5, 0, 0.15, Math.PI - 0.15));
  }
  ovalo(l, CREMA, 0, -30, 18, 16);
  ovalo(l, TINTA, -6, -32, 2.8, 4.2);
  ovalo(l, TINTA, 6, -32, 2.8, 4.2);
  trazo(l, TINTA, 2.5, () => l.arc(0, -27, 7, 0.3, Math.PI - 0.3));
  mancha(l, TINTA, () => { l.moveTo(-20, -40); l.lineTo(-9, -58); l.lineTo(0, -51); l.lineTo(13, -62); l.lineTo(20, -40); });
});

/** Jabalí a la carrera. */
const jabali = dibujo(150, (l) => {
  trazo(l, CREMA, 9, () => {
    l.moveTo(-34, 14); l.lineTo(-60, 34); l.moveTo(-24, 18); l.lineTo(-40, 44);
    l.moveTo(26, 16); l.lineTo(44, 40); l.moveTo(34, 10); l.lineTo(62, 28);
  });
  ovalo(l, CREMA, -4, 0, 46, 25, -0.08);
  mancha(l, CREMA, () => { l.moveTo(22, -24); l.lineTo(74, 2); l.lineTo(72, 13); l.lineTo(28, 20); });
  mancha(l, CREMA, () => { // las cerdas del lomo
    l.moveTo(-44, -10);
    for (let i = 0; i < 6; i += 1) { l.lineTo(-38 + i * 12, -38 - (i % 2) * 5); l.lineTo(-31 + i * 12, -20); }
    l.lineTo(30, 0);
  });
  mancha(l, CREMA, () => { l.moveTo(24, -20); l.lineTo(27, -42); l.lineTo(40, -18); });
  trazo(l, CREMA, 5, () => { l.moveTo(-48, -4); l.quadraticCurveTo(-72, -8, -66, -28); });
  trazo(l, TINTA, 4, () => { l.moveTo(60, 8); l.quadraticCurveTo(66, -2, 58, -8); });
  ovalo(l, TINTA, 43, -5, 3.4);
});

/** Uno que ya empezará mañana. */
const siesta = dibujo(170, (l) => {
  trazo(l, CREMA, 6, () => { l.moveTo(-76, -34); l.lineTo(-76, 50); l.moveTo(76, -34); l.lineTo(76, 50); });
  trazo(l, CREMA, 5, () => { l.moveTo(-76, -30); l.quadraticCurveTo(0, 78, 76, -30); });
  trazo(l, CREMA, 17, () => { l.moveTo(-24, 6); l.quadraticCurveTo(8, 20, 34, 0); l.lineTo(52, -10); });
  trazo(l, CREMA, 9, () => { l.moveTo(-18, 4); l.lineTo(-10, 40); });
  ovalo(l, CREMA, -43, -9, 13);
  l.fillStyle = CREMA;
  l.font = `900 26px ${LETRA}`;
  l.fillText('z', -26, -26);
  l.fillText('Z', -8, -40);
});

const manzana = (l, x, y, r, color) => {
  ovalo(l, color, x - r * 0.38, y, r * 0.72, r * 0.9);
  ovalo(l, color, x + r * 0.38, y, r * 0.72, r * 0.9);
  trazo(l, CASTANO, r * 0.2, () => { l.moveTo(x, y - r * 0.6); l.lineTo(x + r * 0.2, y - r * 1.35); });
  ovalo(l, '#58b368', x + r * 0.7, y - r * 1.15, r * 0.45, r * 0.2, -0.4);
};

/** Tres fabes en cuesta. */
const fabes = dibujo(140, (l) => {
  for (const [x, largo] of [[-38, 24], [0, 36], [38, 48]]) {
    l.save();
    l.translate(x, 46 - largo);
    l.rotate(-0.32);
    trazo(l, CREMA, 25, () => { l.moveTo(4, -largo + 13); l.quadraticCurveTo(-7, 0, 4, largo - 13); });
    l.restore();
  }
});

/** Dos vaques que se topen. */
const vaques = dibujo(230, (l) => {
  ovalo(l, AMARILLO, 0, 0, 50);
  for (const lado of [-1, 1]) {
    l.save();
    l.scale(lado, 1);
    trazo(l, ROJO, 11, () => { l.moveTo(88, 14); l.lineTo(94, 46); l.moveTo(76, 16); l.lineTo(72, 46); l.moveTo(48, 14); l.lineTo(38, 44); l.moveTo(38, 10); l.lineTo(22, 34); });
    mancha(l, ROJO, () => l.roundRect(30, -24, 70, 44, 17));
    mancha(l, ROJO, () => { l.moveTo(44, -24); l.lineTo(12, -16); l.lineTo(4, 8); l.lineTo(16, 16); l.lineTo(42, 12); });
    trazo(l, CREMA, 6, () => { l.moveTo(22, -18); l.quadraticCurveTo(6, -26, 10, -40); });
    trazo(l, ROJO, 5, () => { l.moveTo(98, -14); l.quadraticCurveTo(112, 0, 106, 22); });
    ovalo(l, '#ffb3b8', 62, 22, 11, 8);
    ovalo(l, TINTA, 20, -5, 3);
    l.restore();
  }
});

const cachopo = dibujo(130, (l) => {
  ovalo(l, CREMA, 0, 26, 62, 22);
  ovalo(l, '#c9782b', 0, 14, 52, 22);
  ovalo(l, '#e09a45', 0, 8, 52, 21);
  trazo(l, AMARILLO, 8, () => { l.moveTo(-47, 21); l.quadraticCurveTo(0, 44, 47, 21); });
  for (const [x, y] of [[-26, 4], [-4, 14], [16, 0], [32, 10], [-10, -4]]) ovalo(l, '#b5651f', x, y, 4, 2.6);
  trazo(l, CREMA, 4, () => { l.moveTo(-14, -24); l.quadraticCurveTo(-22, -36, -14, -48); l.moveTo(14, -24); l.quadraticCurveTo(6, -36, 14, -48); });
});

/** Una mano que no frena. */
const sinFreno = dibujo(110, (l) => {
  trazo(l, CREMA, 13, () => {
    for (const [x, y] of [[-20, -30], [-6, -38], [8, -36], [21, -26]]) { l.moveTo(x * 0.8, 6); l.lineTo(x, y); }
    l.moveTo(-14, 22); l.lineTo(-36, 2);
  });
  mancha(l, CREMA, () => l.roundRect(-23, -4, 46, 44, 14));
  trazo(l, ROJO, 9, () => { l.arc(0, 0, 50, 0, Math.PI * 2); l.moveTo(-35, -35); l.lineTo(35, 35); });
});

/** Un cono de obra, que estorba. */
const cono = dibujo(110, (l) => {
  mancha(l, AMARILLO, () => { l.moveTo(-9, -50); l.lineTo(9, -50); l.lineTo(32, 36); l.lineTo(-32, 36); });
  mancha(l, TINTA, () => { l.moveTo(-15, -28); l.lineTo(15, -28); l.lineTo(20, -9); l.lineTo(-20, -9); });
  mancha(l, TINTA, () => { l.moveTo(-25, 10); l.lineTo(25, 10); l.lineTo(29, 26); l.lineTo(-29, 26); });
  mancha(l, AMARILLO, () => l.roundRect(-48, 35, 96, 15, 6));
});

const sudor = dibujo(70, (l) => {
  for (const [x, y, r] of [[-14, 8, 19], [18, -14, 12], [20, 28, 9]]) {
    mancha(l, CREMA, () => { l.moveTo(x, y - r * 2); l.quadraticCurveTo(x + r * 1.3, y - r * 0.2, x + r, y + r * 0.3); l.arc(x, y + r * 0.2, r, 0.1, Math.PI - 0.1); l.quadraticCurveTo(x - r * 1.3, y - r * 0.2, x, y - r * 2); });
  }
});

/** Dos ces cantando, de espaldas. */
const ces = dibujo(130, (l) => {
  trazo(l, CREMA, 13, () => { l.arc(-22, 4, 32, 1.05, Math.PI * 2 - 1.05); });
  trazo(l, CREMA, 13, () => { l.arc(22, 4, 32, Math.PI + 1.05, Math.PI * 3 - 1.05); });
  trazo(l, AMARILLO, 5, () => { l.moveTo(50, -34); l.lineTo(50, -56); l.lineTo(62, -52); });
  ovalo(l, AMARILLO, 45, -33, 7, 5, -0.3);
});

// ---------- Los carteles ----------

const frase = (palabras, fondo, color) => ({ fondo, piezas: [texto(palabras, { color, talla: 80 })] });
const lema = (palabras, color = CREMA, talla = 40) => texto(palabras, { color, talla, peso: 700 });

const CARTELES = [
  frase('¡PUXA, HO!', '#1f6fd1', AMARILLO),
  { // MARITRINI
    fondo: '#17324d',
    piezas: [dibujo(520, (l) => {
      ovalo(l, ROJO, 0, 0, 60);
      mancha(l, CREMA, () => l.roundRect(-250, -31, 500, 62, 4));
      l.fillStyle = TINTA;
      l.font = `900 58px ${GORDA}`;
      l.textAlign = 'center';
      l.textBaseline = 'alphabetic';
      l.fillText('MARITRINI', 0, 21, 470);
    }), lema('CON ACEITUNA, POR FAVOR')],
  },
  { fondo: '#1d57b8', piezas: [ruedas, texto('MICHIGRÍN', { color: AMARILLO, letra: GORDA, talla: 78 }), lema('SI PINCHES, CANTA')] },
  frase('SIDRA PAL QUE GANE · AGUA PAL RESTO', '#2f8f4e', CREMA),
  { fondo: TINTA, piezas: [texto('PUMBA', { letra: GORDA, talla: 92 }), jabali, lema('PA CORRER COMO UN XABALÍN')] },
  { fondo: '#0b8a5f', piezas: [fabes, texto('fabadas', { letra: FINA, talla: 96 }), lema('IMPOSIBLE NUN REPETIR')] },
  frase('NEUMÁTICOS EL PINCHAZU', AMARILLO, TINTA),
  { // SEXI
    fondo: '#1546a0',
    piezas: [dibujo(130, (l) => { // un guiño
      ovalo(l, '#ff7aa8', 0, 0, 56);
      ovalo(l, TINTA, -20, -12, 6, 10);
      trazo(l, TINTA, 7, () => { l.moveTo(10, -10); l.quadraticCurveTo(21, -20, 33, -10); });
      mancha(l, ROJO, () => { l.moveTo(-30, 14); l.quadraticCurveTo(-10, 4, 0, 12); l.quadraticCurveTo(10, 4, 30, 14); l.quadraticCurveTo(0, 48, -30, 14); });
      trazo(l, CREMA, 5, () => { l.moveTo(-18, 18); l.quadraticCurveTo(0, 23, 18, 18); });
    }), texto('SEXI', { letra: GORDA, talla: 94, cursiva: true }), lema('HASTA CON CULOTE')],
  },
  { fondo: '#1d1d24', piezas: [siesta, texto('JUST DO IT…', { letra: GORDA, talla: 76 }), texto('MAÑANA', { color: AMARILLO, talla: 60 })] },
  frase('PROHIBIDO PASTAR EN LA PISTA', CREMA, ROJO),
  { fondo: '#1b2a6b', piezas: [vaques, texto('RED VACA', { color: ROJO, letra: GORDA, talla: 86 }), lema('TE DA LLECHE', AMARILLO, 46)] },
  { // YO TUVE
    fondo: CREMA,
    piezas: [texto('Yo', { color: TINTA, letra: FINA, talla: 92, peso: 700 }), dibujo(270, (l) => {
      mancha(l, ROJO, () => l.roundRect(-130, -50, 260, 100, 24));
      l.fillStyle = CREMA;
      l.font = `700 84px ${FINA}`;
      l.textAlign = 'center';
      l.textBaseline = 'alphabetic';
      l.fillText('Tuve', 0, 30, 220);
    }), lema('PIERNES. FAI AÑOS', TINTA, 48)],
  },
  frase('CHIGRE LA ÚLTIMA VUELTA', ROJO, CREMA),
  { fondo: '#111116', piezas: [ces, texto('CANTADORA CARMEN', { letra: FINA, talla: 72, peso: 700 }), lema('Nº 5 EN EL KARAOKE', AMARILLO)] },
  { fondo: '#0d6fb8', piezas: [texto('SINMANO', { letra: GORDA, talla: 88, cursiva: true }), sinFreno, lema('FRENOS, ¿PA QUÉ?')] },
  frase('¿ORBAYU? ESO YE SUDOR', '#17324d', '#8fd8f5'),
  { // SIDRAMAN
    fondo: '#111116',
    piezas: [dibujo(500, (l) => {
      l.font = `900 88px ${GORDA}`;
      l.textBaseline = 'alphabetic';
      l.textAlign = 'left';
      const trozos = [['SIDRA', CREMA], ['M', ROJO], ['AN', CREMA]];
      const total = trozos.reduce((suma, [t]) => suma + l.measureText(t).width, 0);
      l.scale(Math.min(1, 490 / total), 1);
      let x = -total / 2;
      for (const [t, color] of trozos) {
        const w = l.measureText(t).width;
        l.fillStyle = color;
        l.fillText(t, x, 50);
        if (t === 'M') manzana(l, x + w / 2, -37, 15, ROJO);
        x += w;
      }
    }), lema('NADA, PEDALEA Y ESCANCIA', AMARILLO, 44)],
  },
  { fondo: '#f26a21', piezas: [texto('ZUFRE', { letra: GORDA, talla: 96, cursiva: true }), sudor, lema('NUN YE UN VIDEOXUEGU')] },
  frase('FABES: EL GEL DE TODA LA VIDA', '#a8437a', CREMA),
  { fondo: '#c8202f', piezas: [cachopo, texto('McCachopo', { color: AMARILLO, letra: GORDA, talla: 82 }), lema('PA DOS. O PA UN CICLISTA')] },
  { // GÜELU
    fondo: CREMA,
    piezas: [
      texto([['G', '#3b7de0'], ['ü', ROJO], ['e', '#f0b400'], ['l', '#2f9e4f'], ['u', '#3b7de0']], { letra: SERIA, talla: 112, peso: 700 }),
      lema('PREGÚNTA-Y, SÁBELO TOO', TINTA, 50),
    ],
  },
  { // IXUXÚ
    fondo: '#1f5fbf',
    piezas: [dibujo(440, (l) => {
      ovalo(l, AMARILLO, 0, 0, 214, 58);
      l.fillStyle = '#1f5fbf';
      l.font = `900 84px ${GORDA}`;
      l.textAlign = 'center';
      l.textBaseline = 'alphabetic';
      l.fillText('IXUXÚ', 0, 33, 330);
    }), lema('MÓNTALO TÚ. LA BICI TAMIÉN', AMARILLO, 42)],
  },
  frase('MENOS WATTS Y MÁS CACHOPO', '#f28c28', TINTA),
  { fondo: '#e8501c', piezas: [cono, texto('ESTORBA', { letra: GORDA, talla: 88 }), lema('SI NUN LO SUBES, NUN CUENTA')] },
];

export const CUANTOS_CARTELES = CARTELES.length;

/** Pinta un cartel en su renglón: las piezas en fila, centradas, y encogidas si no caben. */
export function pintarCartel(l, numero, y) {
  const { fondo, piezas } = CARTELES[numero];
  const SEPARA = 34;
  l.save();
  l.beginPath();
  l.rect(0, y, ANCHO_CARTEL, ALTO_CARTEL);
  l.clip();
  l.fillStyle = fondo;
  l.fillRect(0, y, ANCHO_CARTEL, ALTO_CARTEL);
  const anchos = piezas.map((p) => p.ancho(l));
  const total = anchos.reduce((a, b) => a + b, 0) + SEPARA * (piezas.length - 1);
  const encoge = Math.min(1, (ANCHO_CARTEL - 70) / total);
  l.translate(ANCHO_CARTEL / 2, y + ALTO_CARTEL / 2);
  l.scale(encoge, encoge);
  let x = -total / 2;
  piezas.forEach((p, i) => {
    l.save();
    l.translate(x, 0);
    p.pintar(l);
    l.restore();
    x += anchos[i] + SEPARA;
  });
  l.restore();
}
