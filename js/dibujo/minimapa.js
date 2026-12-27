// Pinta el minimapa: lo de delante, arriba. Se acerca solo al llegar a una rotonda.
import { girar, giroDelSalto, seSalta } from '../mundo/salto.js';
import { aCuanto } from '../ruta/cruce.js';
import { CERCA, Guia, desdeDonde, situar, trazar } from '../ruta/minimapa.js';

const [TINTA, PAPEL, AMARILLO, PRAU, HECHO] = ['#17324d', '#fffdf6', '#ffd23f', '#a9d18a', '#c3ccd2'];
const CADA = 30; // milisegundos entre dibujo y dibujo
const ABAJO = 0.82; // dónde va el ciclista, de arriba abajo
const SUBE = 0.46; // qué parte del alto queda entre él y la rotonda a la que va
const [CORTO, NORMAL] = [120, 1000]; // metros que se ven por delante, encima de esa parte: en la rotonda y lejos de ellas
const HUECO = [22, 54]; // de dónde a dónde van los puntitos, en puntos de pantalla desde el ciclista
const limitar = (x, a, b) => Math.min(b, Math.max(a, x));
const derecho = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const escribir = (nodo, texto) => { if (nodo.textContent !== texto) nodo.textContent = texto; };

/** El trozo de una línea entre esas dos distancias, medidas por ella. */
function trozo(linea, desde, hasta) {
  const dentro = [];
  let hecho = 0;
  for (let i = 1; i < linea.length && hecho < hasta; i += 1) {
    const [a, b] = [linea[i - 1], linea[i]];
    const largo = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const en = (d) => { const t = largo ? limitar((d - hecho) / largo, 0, 1) : 0; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
    if (hecho + largo >= desde) {
      if (!dentro.length) dentro.push(en(desde));
      dentro.push(en(hasta));
    }
    hecho += largo;
  }
  return dentro;
}

export class Minimapa {
  #guia = new Guia();
  #lienzo;
  #lapiz;
  #sitio;
  #sigue;
  #espera = 0;
  #antes = null; // { m, p }: metro y sitio del último dibujo
  #tramo = NORMAL;
  #rumbo = 0;

  constructor(caja) {
    this.#lienzo = caja.querySelector('canvas');
    this.#lapiz = this.#lienzo.getContext('2d');
    [this.#sitio, this.#sigue] = caja.querySelectorAll('p');
  }

  /** @param ms desde la última vez; m, el metro del recorrido */
  pintar(ms, elegida, red, m) {
    this.#espera += ms;
    if (this.#espera < CADA) return;
    const dt = Math.min(this.#espera, 200) / 1000;
    this.#espera = 0;
    const mirado = this.#guia.mirar(elegida, red, m);
    this.#letrero(mirado, m);
    const { clientWidth: ancho, clientHeight: alto } = this.#lienzo;
    if (!ancho) return;
    const nitidez = Math.min(devicePixelRatio || 1, 2);
    const [w, h] = [Math.round(ancho * nitidez), Math.round(alto * nitidez)];
    if (this.#lienzo.width !== w || this.#lienzo.height !== h) Object.assign(this.#lienzo, { width: w, height: h });
    this.#lapiz.setTransform(nitidez, 0, 0, nitidez, 0, 0);
    const desde = desdeDonde(mirado, m);
    this.#dibujar(mirado, desde, dt, ancho, alto, desde - m);
  }

  #letrero({ recorrido, viene, falta, elige }, m) {
    const dentro = viene && m >= viene.entra && viene.fin > viene.entra;
    escribir(this.#sitio, !viene ? `Final, ${aCuanto(recorrido.largo - m)}` : dentro ? viene.sitio : `${viene.sitio}, ${aCuanto(falta)}`);
    const salida = viene?.salidas[viene.sigue];
    const lejos = falta > CERCA;
    escribir(this.#sigue, !salida ? '' : elige && lejos ? 'Allí eliges tú' : salida.atras && salida.nombre === 'Dar la vuelta' ? 'Das la vuelta' : `Sales hacia ${salida.nombre}`);
  }

  /** @param saltado metros de carretera que no se dibujan entre el ciclista y la rotonda */
  #dibujar({ recorrido, viene, dejada, elige }, m, dt, ancho, alto, saltado) {
    const p = recorrido.punto(m);
    const dentro = viene && m >= viene.entra && viene.fin > viene.entra;
    const falta = viene ? viene.entra - m : Infinity;
    const centro = falta < CERCA ? situar(recorrido, m, viene) : null;
    // Dentro de la rotonda el mapa se queda quieto y gira la flecha
    const rumbo = dentro ? recorrido.punto(viene.entra).rumbo : p.rumbo;
    // Al irse de una rotonda se aleja poco a poco
    let tramo = dentro ? CORTO : dejada ? limitar(CORTO + (m - dejada.fin) * 1.5, CORTO, NORMAL) : NORMAL;
    if (centro && !dentro) {
      const [delante, lado] = [centro[0] * Math.sin(rumbo) + centro[1] * Math.cos(rumbo), -centro[0] * Math.cos(rumbo) + centro[1] * Math.sin(rumbo)];
      const cabe = Math.max(delante, (Math.abs(lado) * alto * SUBE) / (ancho * 0.32), CORTO);
      tramo = falta < 1000 ? cabe : Math.max(cabe, tramo);
    }
    const seguido = this.#antes !== null && Math.abs(m - this.#antes.m) < 100;
    // Al pasar de un túnel atajo al otro gira todo a la vez, y no se tiene que notar
    if (seguido && seSalta(this.#antes.p, p, m - this.#antes.m)) this.#rumbo += giroDelSalto(this.#antes.p, p);
    this.#antes = { m, p };
    this.#tramo = seguido ? this.#tramo * (tramo / this.#tramo) ** (1 - Math.exp(-dt * 1.6)) : tramo;
    this.#rumbo = seguido ? this.#rumbo + derecho(rumbo - this.#rumbo) * (1 - Math.exp(-dt * 2.5)) : rumbo;

    const escala = (alto * SUBE) / this.#tramo; // puntos por metro
    const [seno, coseno] = [Math.sin(this.#rumbo) * escala, Math.cos(this.#rumbo) * escala];
    const ver = ([x, z]) => [ancho / 2 - x * coseno + z * seno, alto * ABAJO - x * seno - z * coseno];
    const paso = [2, 4, 8, 16].find((n) => n * escala > 1.5) ?? 32;
    const { hecho, queda } = trazar(recorrido, m, { atras: (alto * 0.4) / escala, delante: (alto * 1.6) / escala, paso });

    const lapiz = this.#lapiz;
    Object.assign(lapiz, { lineJoin: 'round', lineCap: 'round' });
    lapiz.fillStyle = PRAU;
    lapiz.fillRect(0, 0, ancho, alto);

    const lineas = [];
    const aros = [];
    for (const c of [dejada, viene]) {
      if (!c || (c === viene && !centro)) continue;
      const medio = c === viene ? centro : m - c.fin < 1500 ? situar(recorrido, m, c) : null;
      if (!medio || !c.radio) continue;
      const aro = { c, medio: ver(medio), radio: Math.max(c.radio * escala, 7), salidas: [] };
      aros.push(aro);
      c.salidas.forEach((salida, i) => {
        if (!salida.punta) return;
        const { angulo } = salida;
        const desdeElMedio = [[Math.cos(angulo) * c.radio, Math.sin(angulo) * c.radio]];
        for (let k = 0; k < salida.punta.length; k += 2) desdeElMedio.push([salida.punta[k], salida.punta[k + 1]]);
        const puntos = desdeElMedio.map((q) => { const [x, z] = girar(q, medio[2]); return [medio[0] + x, medio[1] + z]; });
        const vistos = puntos.map(ver);
        const marcada = c === viene && i === c.sigue;
        aro.salidas.push({ ...salida, vistos, marcada });
        lineas.push({ puntos: vistos, color: marcada && elige ? AMARILLO : PAPEL, ancho: marcada && elige ? 7 : 5 });
      });
    }
    lineas.sort((a, b) => a.ancho - b.ancho);
    lineas.push({ puntos: hecho.map(ver), color: HECHO, ancho: 7 }, { puntos: queda.map(ver), color: AMARILLO, ancho: 7 });
    // Primero todos los bordes, para que las carreteras se junten sin rayas por medio
    for (const { puntos, ancho: grueso } of lineas) this.#linea(puntos, TINTA, grueso + 4);
    for (const { medio, radio } of aros) this.#aro(medio, radio, TINTA, 9);
    for (const { puntos, color, ancho: grueso } of lineas) this.#linea(puntos, color, grueso);
    for (const { c, medio, radio } of aros) {
      this.#aro(medio, radio, PAPEL, 5);
      if (c !== viene) continue;
      if (radio < 12) this.#aro(medio, radio, AMARILLO, 5);
      else if (elige) this.#porElAro(c, medio, radio, (q) => ver(girar(q, centro[2])));
      else this.#linea(queda.map(ver), AMARILLO, 7);
    }

    if (saltado > 0) this.#puntitos(queda.map(ver), saltado, ancho);
    if (viene && centro && !dentro) for (const aro of aros) if (aro.c === viene) this.#nombres(aro, ancho, alto);
    this.#ciclista(ancho / 2, alto * ABAJO, derecho(p.rumbo - this.#rumbo));
  }

  /** Unos puntitos en vez de carretera, y al lado lo que falta: entre el ciclista y la rotonda hay más de lo que se ve. */
  #puntitos(camino, metros, ancho) {
    const lapiz = this.#lapiz;
    const hueco = trozo(camino, ...HUECO);
    lapiz.lineCap = 'butt';
    this.#linea(hueco, PRAU, 13);
    lapiz.lineCap = 'round';
    for (const parte of [0.22, 0.5, 0.78]) {
      const [x, y] = trozo(camino, HUECO[0] + (HUECO[1] - HUECO[0]) * parte, Infinity)[0];
      lapiz.beginPath();
      lapiz.arc(x, y, 3.4, 0, Math.PI * 2);
      Object.assign(lapiz, { fillStyle: AMARILLO, strokeStyle: TINTA, lineWidth: 3 });
      lapiz.stroke();
      lapiz.fill();
    }
    if (ancho < 150) return;
    const [x, y] = hueco[Math.floor(hueco.length / 2)];
    lapiz.font = `700 ${ancho < 280 ? 13 : 16}px "Trebuchet MS", "Segoe UI", system-ui, sans-serif`;
    Object.assign(lapiz, { textAlign: 'left', textBaseline: 'middle', fillStyle: TINTA, strokeStyle: PRAU, lineWidth: 4 });
    const texto = aCuanto(metros).slice(2);
    lapiz.strokeText(texto, x + 13, y);
    lapiz.fillText(texto, x + 13, y);
  }

  /** Por dónde se rodeará la isleta si no se cambia de salida. */
  #porElAro({ salidas, sigue, centro }, medio, radio, ver) {
    if (!salidas[sigue]) return;
    const cero = ver([0, 0]);
    const enPantalla = (x, z) => { const q = ver([x, z]); return Math.atan2(q[1] - cero[1], q[0] - cero[0]); };
    const { angulo } = salidas[sigue];
    const lapiz = this.#lapiz;
    lapiz.beginPath();
    lapiz.arc(...medio, radio, enPantalla(-centro[0], -centro[1]), enPantalla(Math.cos(angulo), Math.sin(angulo)) - (salidas[sigue].atras ? 0.01 : 0), true);
    Object.assign(lapiz, { strokeStyle: AMARILLO, lineWidth: 7 });
    lapiz.stroke();
  }

  #linea(puntos, color, grueso) {
    const lapiz = this.#lapiz;
    lapiz.beginPath();
    for (const q of puntos) lapiz.lineTo(...q);
    Object.assign(lapiz, { strokeStyle: color, lineWidth: grueso });
    lapiz.stroke();
  }

  #aro([x, y], radio, color, grueso) {
    const lapiz = this.#lapiz;
    lapiz.beginPath();
    lapiz.arc(x, y, radio, 0, Math.PI * 2);
    Object.assign(lapiz, { strokeStyle: color, lineWidth: grueso });
    lapiz.stroke();
  }

  /** Adónde lleva cada salida, al lado de su carretera y sin pisarse. */
  #nombres({ medio, radio, salidas }, ancho, alto) {
    const lapiz = this.#lapiz;
    const diminuto = ancho < 150; // en el móvil taparían la rotonda, y ya están en el cuadro
    const letra = ancho < 220 ? 12 : ancho < 280 ? 13 : 16; // más grande, los nombres tapan la rotonda
    lapiz.font = `700 ${letra}px "Trebuchet MS", "Segoe UI", system-ui, sans-serif`;
    Object.assign(lapiz, { textAlign: 'center', textBaseline: 'middle' });
    const medioAlto = letra * 0.72;
    const lejos = radio + letra * 1.4;
    const carteles = salidas.filter((s) => s.marcada || (!s.atras && !diminuto)).map(({ nombre, vistos, marcada }) => {
      const q = vistos.find(([x, y]) => Math.hypot(x - medio[0], y - medio[1]) > lejos) ?? vistos.at(-1);
      const largo = Math.hypot(q[0] - medio[0], q[1] - medio[1]) || 1;
      const [ux, uy] = [(q[0] - medio[0]) / largo, (q[1] - medio[1]) / largo];
      const mitad = lapiz.measureText(nombre).width / 2 + 6;
      return { nombre, marcada, mitad, x: medio[0] + ux * (lejos + mitad), y: medio[1] + uy * (lejos + medioAlto) };
    });
    const meter = (c) => {
      c.x = limitar(c.x, c.mitad + 4, ancho - c.mitad - 4);
      c.y = limitar(c.y, medioAlto + 4, alto - medioAlto - 4);
    };
    carteles.forEach(meter);
    for (let vez = 0; vez < 12; vez += 1) {
      for (const a of carteles) for (const b of carteles) {
        if (a === b || a.y > b.y || (a.y === b.y && carteles.indexOf(a) > carteles.indexOf(b))) continue;
        const pisa = medioAlto * 2 + 3 - (b.y - a.y);
        if (pisa <= 0 || Math.abs(a.x - b.x) > a.mitad + b.mitad + 3) continue;
        a.y -= pisa / 2;
        b.y += pisa / 2;
        meter(a);
        meter(b);
      }
    }
    for (const { nombre, marcada, mitad, x, y } of carteles.sort((a, b) => a.marcada - b.marcada)) {
      lapiz.beginPath();
      lapiz.roundRect(x - mitad, y - medioAlto, mitad * 2, medioAlto * 2, 5);
      Object.assign(lapiz, { fillStyle: marcada ? AMARILLO : PAPEL, strokeStyle: TINTA, lineWidth: 2 });
      lapiz.fill();
      lapiz.stroke();
      lapiz.fillStyle = TINTA;
      lapiz.fillText(nombre, x, y + 1);
    }
  }

  /** @param giro lo que se aparta su rumbo del de «arriba» en el mapa */
  #ciclista(x, y, giro) {
    const lapiz = this.#lapiz;
    lapiz.save();
    lapiz.translate(x, y);
    lapiz.rotate(-giro);
    lapiz.beginPath();
    for (const q of [[0, -13], [10, 10], [0, 5], [-10, 10]]) lapiz.lineTo(...q);
    lapiz.closePath();
    Object.assign(lapiz, { fillStyle: '#c9252c', strokeStyle: PAPEL, lineWidth: 5 });
    lapiz.stroke();
    lapiz.fill();
    lapiz.restore();
  }
}
