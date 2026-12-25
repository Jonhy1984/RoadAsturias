// Lo que hay plantado junto a la carretera: los sitios de verdad (../parajes) y lo que no pinta nada donde está, monumentos de otros sitios y visitas de más lejos todavía.
// Los sitios los dice sitios.js; las formas, monumentos.js y visitas.js.
import * as T from '../../terceros/three.module.min.js';
import { pintura } from '../../dibujo/juguete.js';
import { en } from '../../dibujo/piezas.js';
import { DEL_CAMPO } from '../campo/modelos.js';
import { crearCasa } from '../casa/casa.js';
import { LA_CASA, casaDe } from '../casa/datos.js';
import { LUGARES } from '../parajes/modelos.js';
import { parajesDe } from '../parajes/sitios.js';
import { piesDe } from '../pies.js';
import { cartelDePuerto, crearCronometrador } from '../salida-puerto.js';
import { biciDorada } from '../vecinos/bici-dorada.js';
import { facherito } from '../vecinos/facherito.js';
import { vecinosDe } from '../vecinos/sitios.js';
import { cartelMarron } from './formas.js';
import { MONUMENTOS } from './monumentos.js';
import { cartelesDe, despejado, miradas, monumentosDe, visitasDe } from './sitios.js';
import { VISITAS, platillo } from './visitas.js';

const [VE_CARTEL, VE_SALIDA] = [170, 220];
const VECINOS = { facherito, biciDorada };
const DE_LEJOS = 14000; // lo que se ve lo que corona un monte
const vistas = []; // las visitas que ya salieron, para ir cambiando al pasar de una carretera a otra

// ---------- La bandada ----------

const PASA = [14 * 60, 40 * 60]; // segundos rodando entre una bandada y otra
const VUELO = 26; // lo que tarda en cruzar
const entre = ([a, b]) => a + Math.random() * (b - a);
let falta = entre(PASA);

/** De vez en cuando cruza el cielo una bandada de platillos en uve, como los gansos, y uno que se quedó atrás. */
function crearBandada(barniz) {
  const cuantos = 8;
  const m = new T.InstancedMesh(platillo().clone(), barniz, cuantos);
  m.frustumCulled = false;
  const [antes, rumbo] = [new T.Vector3(), new T.Vector3(0, 0, 1)];
  let vuelo = null;
  const colocar = (t) => {
    const { origen, hacia, lado } = vuelo;
    for (let i = 0; i < cuantos; i += 1) {
      const rezagado = i === cuantos - 1;
      const fila = Math.ceil(i / 2);
      const atras = rezagado ? 150 - t * 60 : fila * 13;
      const aparte = rezagado ? 14 * Math.sin(t * 26) : (i % 2 ? 1 : -1) * fila * 12;
      const avance = -330 + t * 760 - atras;
      const alto = 44 + 2.5 * Math.sin(t * 22 + i) + (rezagado ? 5 * Math.sin(t * 37) - 8 : 0);
      m.setMatrixAt(i, en(origen.x + hacia.x * avance + lado.x * aparte, origen.y + alto, origen.z + hacia.z * avance + lado.z * aparte, { gy: t * 30 + i, gx: 0.14, gz: rezagado ? 0.3 * Math.sin(t * 40) : 0.1 }));
    }
    m.instanceMatrix.needsUpdate = true;
  };
  function mover(dt, ciclista) {
    const paso = Math.hypot(ciclista.x - antes.x, ciclista.z - antes.z);
    if (paso > 0.01 && paso < 5) rumbo.set((ciclista.x - antes.x) / paso, 0, (ciclista.z - antes.z) / paso);
    antes.copy(ciclista);
    if (!vuelo) {
      m.visible = false;
      falta -= dt;
      if (falta > 0) return;
      falta = entre(PASA);
      // Cruzan por delante, de un lado al otro
      const k = Math.random() < 0.5 ? 1 : -1;
      const hacia = new T.Vector3(rumbo.z * k * 0.94 + rumbo.x * 0.34, 0, -rumbo.x * k * 0.94 + rumbo.z * 0.34);
      vuelo = { t: 0, origen: ciclista.clone().addScaledVector(rumbo, 190), hacia, lado: new T.Vector3(hacia.z, 0, -hacia.x) };
    }
    vuelo.t += dt / VUELO;
    if (vuelo.t >= 1) { vuelo = null; m.visible = false; return; }
    m.visible = true;
    colocar(vuelo.t);
  }
  return { malla: m, mover, llamar: () => { falta = 0; } };
}

// ---------- Todo junto ----------

/**
 * Elige los sitios de esa carretera, los allana y los despeja. Va antes de montar el terreno.
 * @param delCampo los merenderos, gasolineras y polígonos que ya tienen sitio
 */
export function crearLugar(via, casas, azar = Math.random, delCampo = []) {
  const casa = casaDe(via);
  const monumentos = monumentosDe(via);
  via.explanar([]);
  const parajes = parajesDe(via);
  const delMonte = parajes.filter((m) => m.suelto);
  const fijos = [...monumentos, ...parajes.filter((m) => !m.suelto), ...(casa ? [casa] : []), ...vecinosDe(via), ...delCampo];
  const visitas = visitasDe(via, casas, fijos, azar, vistas);
  vistas.push(...visitas.map((v) => v.que));
  const todos = [...fijos, ...visitas];
  via.explanar(todos).forEach((y, i) => { todos[i].y = y; });
  for (const m of delMonte) m.y = via.suelo(m.x, m.z);
  const carteles = cartelesDe(via, monumentos);
  const pies = piesDe(via, casas);
  const delPie = pies.flatMap((p) => [...p.carteles, ...(p.crono ? [p.crono] : [])]);
  for (const { x, z } of [...carteles, ...delPie, ...todos.flatMap((m) => [...despejado(m), ...miradas(via, casas, m)])]) via.pisado.anadir(x, z);

  function* montar() {
    const barniz = pintura(0.4);
    const grupo = new T.Group();
    const trozos = [];
    const poner = (cosas, { x, y, z, giro }, radio, mover = () => {}) => {
      const g = new T.Group();
      g.position.set(x, y, z);
      g.rotation.y = giro;
      g.add(...cosas);
      grupo.add(g);
      trozos.push({ g, radio, mover, centro: g.position });
    };
    let familia; // la casa, para saber qué hacen y ponerles voz
    let marcha; // y la del Facherito, para saber a qué distancia suena la suya
    for (const m of [...todos, ...delMonte]) {
      const { cosas, mover, casa: suya, sitio } = yield* (m === casa ? crearCasa(LA_CASA, barniz, azar) : (MONUMENTOS[m.que] ?? VISITAS[m.que] ?? LUGARES[m.que] ?? VECINOS[m.que] ?? DEL_CAMPO[m.que])(barniz, m, via));
      familia ??= suya;
      marcha ??= sitio;
      poner(cosas, { ...m, y: m.y + 0.03 }, m.suelto ? DE_LEJOS : Math.min(1500, Math.max(450, m.alto * 42)), mover);
      yield;
    }
    for (const c of carteles) {
      poner([cartelMarron(...c.cartel)], c, VE_CARTEL);
      yield;
    }
    for (const { carteles: suyos, crono } of pies) {
      for (const c of suyos) {
        poner([cartelDePuerto(via, c.puerto)], c, VE_SALIDA);
        yield;
      }
      if (!crono) continue;
      const { cosas, mover } = crearCronometrador(barniz);
      poner(cosas, crono, VE_SALIDA, mover);
      yield;
    }
    const bandada = crearBandada(barniz);
    grupo.add(bandada.malla);
    // La primera imagen los pinta a todos, estén donde estén, para que la tarjeta los tenga listos y no haya un tirón al llegar
    let estrenados = false;
    const sueltos = [];
    grupo.traverse((o) => {
      if (!o.isMesh) return;
      if (o.frustumCulled) sueltos.push(o);
      o.frustumCulled = false;
      o.onAfterRender = () => { estrenados = true; };
    });
    const local = new T.Vector3();
    function mover(dt, ciclista) {
      if (!estrenados) return;
      for (const o of sueltos.splice(0)) o.frustumCulled = true;
      bandada.mover(dt, ciclista);
      for (const { g, radio, centro, mover: suyo } of trozos) {
        g.visible = centro.distanceTo(ciclista) < radio;
        if (!g.visible) continue;
        // Cada cosa ve al ciclista desde su sitio
        local.copy(ciclista).sub(centro).applyAxisAngle(T.Object3D.DEFAULT_UP, -g.rotation.y);
        suyo(dt, local);
      }
    }
    return [{ grupo, mover, centro: new T.Vector3(), lejos: Infinity, lugar: { todos, llamar: bandada.llamar, familia, marcha } }];
  }
  return { montar };
}
