// Enseña la carretera elegida a pantalla completa, detrás de los números. Los metros y la velocidad los lleva la rodada.
import { pasaPorMadera } from './mundo/encaje-madera.js';
import { anotar, medidas, rodada, ruta } from './app.js';
import { Bromas } from './bromas/bromas.js';
import { Sirena } from './bromas/sirena.js';
import { VozDeCasa } from './compania/familia.js';
import { Compania } from './compania/compania.js';
import { Gallo } from './compania/gallo.js';
import { Marcha, seOye } from './compania/marcha.js';
import { Memoria } from './compania/memoria.js';
import { SaludoDelAndarin } from './compania/vecinos.js';
import { Esfuerzo } from './esfuerzo.js';
import { companero } from './grupeta/companeros.js';
import { EnBici } from './grupeta/en-bici.js';
import { grupeta } from './grupeta/grupeta.js';
import { pedirSilencio } from './grupeta/rodando.js';
import { graficos, soloGijon } from './ruta/graficos.js';
import { quietos as quietoElTiempo, tiempo } from './ruta/tiempo.js';
import { Minimapa } from './dibujo/minimapa.js';
import { alIr, pantalla } from './pantallas.js';
import { leerFtp, munecoActual, munecoDe, perfilActual, perfiles } from './perfiles/almacen.js';
import { hastaElCruce, margenHasta } from './ruta/tranquilo.js';
import { Vineta } from './ruta/vineta.js';

const $ = (id) => document.getElementById(id);
const conComa = (n, d) => n.toLocaleString('es-ES', { minimumFractionDigits: d, maximumFractionDigits: d });
const escribir = (id, texto) => { if ($(id).textContent !== texto) $(id).textContent = texto; };

const mapa = new Minimapa($('minimapa'));
export const vineta = new Vineta($('vineta'), () => [...document.querySelectorAll('.numeros, .numero, #entreno, #ahora > *, #entreno > *, #paso, #lado-pista, #media-vuelta, #simulado, #sin-vatios, #impedimento, #charla, #charla-volver, .crono, .mandos, #pildora, #ruta, #cruce, #cuenta-atras, .solo-ruta.esquina > *, #aviso')]);
const memoria = new Memoria({ almacen: globalThis.localStorage });
const gallo = new Gallo({ memoria, almacen: globalThis.localStorage, persona: () => perfilActual()?.nombre ?? '' });
let deBroma = null; // la frase de una broma que espera turno: { quien, nombre, frase, espera }
/** El otro perfil de este ordenador, o null si no lo hay o no se sabe quién rueda. */
function enCasa() {
  const yo = perfilActual();
  const otro = yo && perfiles().find((p) => p.nombre !== yo.nombre);
  return otro ? { nombre: otro.nombre, muneco: munecoDe(otro.nombre) } : null;
}
/** También la usa pruebas/compania.mjs. */
export const compania = new Compania({ memoria, gallo, enCasa, decir: (uno, frase) => { if (!deBroma && !vineta.quien?.broma) vineta.decir(uno, uno.nombre ?? uno.quien.nombre, frase); } });
const enBroma = (quien, nombre, frase) => { deBroma = { quien: { broma: quien }, nombre, frase, espera: ESPERA }; };
/** Y esta, pruebas/bromas.mjs. */
export const bromas = new Bromas({ memoria, decir: enBroma });
ruta.ocupada = () => bromas.activas;
const vozDeCasa = new VozDeCasa({ memoria, decir: enBroma });
const andarin = new SaludoDelAndarin({ memoria, decir: enBroma });
/** Los de la grupeta, si te acompañan hablando en inglés. */
export const enBici = new EnBici();
const sirena = new Sirena();
const marcha = new Marcha();
const ESPERA = 4; // segundos que se deja acabar a quien esté hablando
/** Cómo vas de esfuerzo. */
export const esfuerzo = new Esfuerzo();
const AL_LADO = 11; // metros: más cerca, lo que dicen se queda quieto en la pantalla
const SOBRE_LA_CABEZA = 1.95; // metros del suelo al pico de la viñeta
let vista = null;
let abierta = false;
let ultimaImagen = 0;
let metrosPintados = 0;
let sitioPintado = 0;
let ftp;
let girando = null; // la media vuelta que se está dando o a la que se va, mientras los demás sigan de frente
let corrida = null; // rodando libre, lo que está movida la carretera que se ve respecto a la de la salida

/** La carretera que toca dibujar en ese metro y el recorrido visto desde ella. */
function aqui(m) {
  const { via, recorrido, libre } = ruta.elegida;
  if (!libre) return { via, recorrido };
  const pieza = recorrido.pieza(m);
  return { via: pieza.via, recorrido: recorrido.desde(pieza), corrida: pieza.corrida };
}

/** Funde lo que se veía con lo que viene, para que el cambio de carretera no sea un corte. */
function fundir() {
  const [lienzo, foto] = [$('carretera'), $('carretera-foto')];
  Object.assign(foto, { width: lienzo.width, height: lienzo.height, hidden: false });
  vista.pintar();
  foto.getContext('2d').drawImage(lienzo, 0, 0);
  foto.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700 }).finished.finally(() => { foto.hidden = true; });
}

/** Rodando libre: monta con tiempo la carretera que viene y cambia a ella en la rotonda. Devuelve si hay algo que pintar. «ms» es lo que tardó la última imagen. */
function seguirCamino(m, ms) {
  const { libre, recorrido: camino } = ruta.elegida;
  const pieza = camino.pieza(m);
  if (pieza.via !== vista.via) {
    vista.encargar(pieza.via, camino.punto(m));
    if (vista.pegaDelEncargo) {
      anotar(`Carretera: ${vista.pegaDelEncargo.message}`);
      salir();
      escribir('ruta-pega', 'La carretera que viene no se deja dibujar. Sigues rodando igual, con los números.');
      return false;
    }
    const parte = vista.montada(pieza.via);
    vista.dedicar(60); // ya se ha llegado y no está: a toda prisa
    $('carretera-espera').hidden = parte === 1;
    escribir('carretera-espera', `Montando la carretera… ${Math.round(parte * 100)} %`);
    if (parte < 1) return false;
    if (!vista.enRealista) fundir(); // en lo realista se ve lo mismo por las dos
    vista.pasar(camino.desde(pieza));
    corrida = pieza.corrida;
  } else if (pieza.corrida !== corrida) {
    vista.recorrido = camino.desde(pieza);
    corrida = pieza.corrida;
  }
  const otra = camino.piezas.find((p) => p.inicio > m && p.via !== vista.via);
  const luego = otra ? { via: otra.via, sitio: camino.punto(otra.inicio) } : libre.siguiente;
  if (luego) vista.encargar(luego.via, luego.sitio);
  else if (!libre.oferta.aLaVista) vista.soltarEncargo();
  // En un ordenador lento cada imagen ya tarda lo suyo, y un poco más no se nota
  vista.dedicar(Math.min(40, Math.max(4, ms / 5)));
  // La media vuelta se da en el asfalto que ya hay
  for (const { tipo, giro, via } of camino.piezas) if (tipo === 'giro' && via === vista.via) vista.abrirPaso(giro);
  return true;
}

/** Al dar la vuelta los demás siguen de frente, y cuando ya no se les ve se les deja ir. Devuelve por dónde van ellos. */
function porDondeSiguen(rodado) {
  const camino = ruta.elegida.libre?.camino;
  const media = camino?.media(rodado) ?? null;
  if (media && rodado < media.inicio + media.largo / 2) {
    girando = media;
    return camino.sinVuelta(media);
  }
  if (girando) {
    girando = null;
    compania.vaciar();
  }
  return vista.recorrido;
}

/** Los otros ciclistas, con lo que dicen y el aire que quitan. Va después de colocar la cámara. */
function acompanar(dt, rodado, enMarcha, conFantasma, margen) {
  const { recorrido } = vista;
  const { libre, recorrido: camino } = ruta.elegida;
  const suyo = porDondeSiguen(rodado);
  compania.avanzar(dt, { rodado, velocidad: rodada.velocidad, enMarcha, recorrido: suyo, conFantasma, esfuerzo, pedaleado: rodada.pedaleado, cerrado: bromas.activas, margen });
  rodada.rebufo = compania.rebufo;
  // Rodando libre, pasada la rotonda puede tocar otra carretera, que aún no se ve
  const presentes = compania.colocados(dt, rodado, suyo, libre && !girando ? (m) => camino.pieza(m).via === vista.via : undefined);
  enBici.poner(grupeta.rodandoContigo ? grupeta.charla.quienes.map(companero) : []);
  const mios = enBici.colocar(dt, {
    rodado, velocidad: rodada.velocidad, enMarcha, camino: recorrido, otros: compania.gente, habla: grupeta.charla.habla, vatios: esfuerzo.vatios ?? 0,
    seVe: libre ? (m) => camino.pieza(m).via === vista.via : undefined,
  });
  vista.moverCompania(dt, [...presentes, ...mios]);
  // No se habla encima de otro ni con la rotonda delante
  pedirSilencio(Boolean(vineta.quien) || hastaElCruce(recorrido, rodado) === 0);
  // La frase de una broma espera un poco a que acabe quien esté hablando
  if (deBroma && ((deBroma.espera -= dt) <= 0 || !vineta.quien || vineta.quien.broma)) {
    vineta.decir(deBroma.quien, deBroma.nombre, deBroma.frase);
    deBroma = null;
  }
  const { quien: habla } = vineta;
  vista.atender(presentes.includes(habla) ? habla : null);
  // Al lado, la cabeza baila mucho en la pantalla: la frase se queda quieta
  const yo = recorrido.punto(rodado);
  const cerca = Boolean(habla) && Math.hypot(habla.x - yo.x, habla.z - yo.z) < AL_LADO;
  if (habla?.broma) vineta.mover(dt, dondeHabla(habla), cerca);
  else vineta.mover(dt, presentes.includes(habla) ? vista.enPantalla(habla, SOBRE_LA_CABEZA * habla.quien.talla) ?? vista.porDondeQueda(habla) : null, cerca);
}

/** Dónde está quien habla en una broma. Si se queda atrás, su frase se queda en el borde hasta que dé tiempo a leerla. */
function dondeHabla(quien) {
  const { x, y } = vista.cabezaDe(quien.broma) ?? quien.antes ?? { x: innerWidth * 0.75, y: innerHeight * 0.55 };
  quien.antes = { x: Math.min(innerWidth - 60, Math.max(60, x)), y: Math.min(innerHeight - 40, Math.max(160, y)) };
  return quien.antes;
}

/** Lo que le pasa al muñeco: solo se ve. Ni la velocidad ni el rodillo se enteran. */
function bromear(dt, rodado, datos, margen) {
  bromas.avanzar(dt, {
    margen,
    estado: datos.estado, corte: !$('aviso').hidden && $('aviso').dataset.tipo === 'corte',
    rodado, metros: rodada.metros, velocidad: rodada.velocidad, vatios: datos.vatios ?? 0, cadencia: datos.cadencia ?? 0, pedaleado: rodada.pedaleado, ftp, muneco: vista.muneco, recorrido: vista.recorrido,
    ocupado: (m) => compania.gente.some((u) => u.papel === 'parado' && Math.abs(rodado + u.delante - m) < 40),
    acompanado: compania.gente.some((u) => Math.abs(u.delante) < 60),
    conEntreno: esfuerzo.conEntreno, objetivo: esfuerzo.objetivo, cambia: esfuerzo.cambia, fuerte: esfuerzo.fuerte, resultado: ruta.fantasma.resultado,
  });
  sirena.poner(bromas.excesos.sirena);
}

function olvidarBromas() {
  bromas.vaciar();
  sirena.poner(0);
  deBroma = null;
}

function imagen(ahora) {
  if (!abierta) return;
  requestAnimationFrame(imagen);
  const ms = ahora - ultimaImagen;
  ultimaImagen = ahora;
  const datos = medidas();
  rodada.avanzar(performance.now(), datos);
  const metros = Math.max(0, rodada.metros - metrosPintados);
  metrosPintados = rodada.metros;
  const rodado = ruta.sitio(rodada.metros);
  if (ruta.elegida.libre && !seguirCamino(rodado, ms)) return;
  // Al empezar se sale de donde se haya elegido, y al dar la vuelta entera, otra vez del principio
  if (Math.abs(rodado - sitioPintado) > 100) {
    vista.saltar();
    compania.vaciar();
    enBici.vaciar();
    olvidarBromas();
  }
  sitioPintado = rodado;
  const { vatios = 0, cadencia = 0 } = datos;
  const dt = Math.min(ms / 1000, 0.1);
  if (datos.estado === 'en marcha') esfuerzo.actualizar(dt, { vatios, ftp, plan: datos.plan });
  const carrera = ruta.fantasma.carrera(performance.now(), rodada.metros);
  // Lejos no se ve, y detrás solo si está cerca
  const cerca = carrera && carrera.delante > -60 && carrera.delante < 400;
  vista.moverFantasma(dt, cerca ? rodado + carrera.delante : null, { ...carrera, ftp });
  // Dando la vuelta, como en un cruce: que no empiece nada
  const margen = ruta.elegida.libre?.camino.media(rodado) ? 0 : margenHasta(hastaElCruce(vista.recorrido, rodado, ruta.elegida.libre), rodada.velocidad);
  if (!vista.realista) bromear(dt, rodado, datos, margen);
  if (datos.estado === 'en marcha') {
    vozDeCasa.avanzar(dt, vista.familia, vista.muneco, margen);
    andarin.avanzar(vista.andarin, vista.muneco, margen);
  }
  marcha.poner(sirena.callada || datos.estado !== 'en marcha' ? 0 : seOye(vista.hastaLaMarcha));
  if (vista.montadaCon && vista.realista) tiempo.mover(dt, ...vista.donde);
  vista.mover(dt, { rodado, velocidad: rodada.velocidad, vatios, cadencia, metros, ftp, bromas: vista.realista ? null : bromas });
  acompanar(dt, rodado, datos.estado === 'en marcha', Boolean(cerca && Math.abs(carrera.delante) < 25), margen);
  vista.pintar();
  vista.vigilarFluidez(ms);
  // El mundo se monta en el rato que sobra entre imagen e imagen
  vista.montar(rodado, ms < 20 ? 4 : 2);
  mapa.pintar(ms, ruta.elegida, ruta.red, rodado);
  for (const id of ['velocidad', 'pildora-velocidad']) escribir(id, conComa(rodada.velocidad * 3.6, 0));
  escribir('distancia', conComa(rodada.metros / 1000, 2));
  escribir('pildora-distancia', conComa(rodada.metros / 1000, 1));
}

const montando = (parte) => { $('ir-carretera').textContent = `Montando la carretera… ${Math.round(parte * 100)} %`; };

/** Al pasar de un dibujo a otro se suelta la tarjeta gráfica entera, y con ella el lienzo: hace falta uno nuevo. */
function cerrarVista() {
  vista.cerrar();
  vista = null;
  const lienzo = $('carretera');
  lienzo.replaceWith(lienzo.cloneNode());
}

/** El dibujo de siempre, en la carretera que toque. */
async function abrirDeSiempre(via, datos, avisar = montando) {
  // El 3D se carga solo si se usa: así la página de datos sigue igual de ligera
  const [{ VistaCarretera }, { cargarModelo }] = await Promise.all([import('./dibujo/vista-carretera.js'), import('./dibujo/ciclista.js')]);
  return VistaCarretera.crear($('carretera'), via, await cargarModelo(), avisar, { ...datos, muneco: munecoActual() });
}

/** Sigue con la ventana que había. */
async function seguirEnLaMisma(via, datos) {
  if (vista.via !== via) { await vista.ponerCarretera(via, montando, datos); return; }
  vista.recorrido = datos.recorrido;
  if (vista.faltaMundo(datos.inicio)) await vista.preparar(datos.inicio, montando);
}

/** Monta la carretera con el dibujo que se haya elegido. */
async function abrirVista(via, datos) {
  const acabado = graficos();
  const clase = !acabado ? 'hoy' : soloGijon() ? 'mixta' : 'realista';
  if (vista && vista.clase !== clase) cerrarVista();
  if (acabado) {
    await tiempo.preguntar();
    tiempo.empezar(clase === 'mixta' ? 'gijon' : 'arriondas-cangas', 0);
    // Las sombras quietas llevan el sol de cuando se montó: si ya no es ese, se monta otra vez
    if (vista && !tiempo.vale(vista.montadaCon)) cerrarVista();
  }
  if (clase === 'hoy') {
    Object.assign(compania, { vale: () => true, solos: false });
    if (vista) { await seguirEnLaMisma(via, datos); return; }
    vista = await abrirDeSiempre(via, datos);
  } else if (clase === 'mixta') {
    Object.assign(compania, { vale: () => true, solos: false });
    // La Madera se monta si se va a pasar por ella; rodando libre, puede que sí
    const conMadera = Boolean(ruta.elegida.libre) || pasaPorMadera(via);
    if (vista && conMadera && !vista.conMadera) cerrarVista();
    if (vista) {
      await seguirEnLaMisma(via, datos);
      if (vista.acabado !== acabado) await vista.ponerAcabado(acabado);
      return;
    }
    const hoy = await abrirDeSiempre(via, datos, (parte) => montando(parte * 0.3));
    try {
      const [{ VistaMixta }, { crearVistaGijon, crearVistaMadera, retratarse, seDibuja }] = await Promise.all([import('./dibujo/vista-mixta.js'), import('./realista/realista.js')]);
      const con = (crear) => (lienzo, avisar) => crear(lienzo, avisar, { acabado, muneco: munecoActual(), tiempo: tiempo.estado });
      vista = await VistaMixta.crear(hoy, $('carretera'), { gijon: con(crearVistaGijon), ...(conMadera && { madera: con(crearVistaMadera) }) }, (parte) => montando(0.3 + parte * 0.7), retratarse);
      vista.alCambiarMundo = (sitio) => {
        anotar(`Dibujo: ${sitio ? `${sitio === 'madera' ? 'La Madera' : 'Gijón'}, realista` : 'el de siempre'}`);
        Object.assign(compania, sitio ? { vale: seDibuja, solos: true } : { vale: () => true, solos: false });
        if (!sitio) return;
        compania.gente = compania.gente.filter((u) => seDibuja(u.quien));
        olvidarBromas();
      };
    } catch (error) {
      // Sin la parte realista se rueda igual, con el dibujo de siempre
      anotar(`Gijón realista: ${error.name}: ${error.message}`);
      vista = Object.assign(hoy, { clase: 'hoy', alCambiarDibujo: anotar });
      return;
    }
  } else {
    if (vista?.via === via) {
      vista.recorrido = datos.recorrido;
      if (vista.acabado !== acabado) await vista.ponerAcabado(acabado);
      return;
    }
    if (vista) cerrarVista();
    const { VistaRealista, seDibuja } = await import('./realista/realista.js');
    try {
      vista = await VistaRealista.crear($('carretera'), via, montando, { ...datos, muneco: munecoActual(), acabado, archivo: ruta.elegida.archivo, tiempo: tiempo.estado });
    } catch (error) {
      // El lienzo se ha quedado a medias: el próximo intento, con uno limpio
      $('carretera').replaceWith($('carretera').cloneNode());
      throw error;
    }
    Object.assign(compania, { vale: seDibuja, solos: true });
  }
  vista.clase = clase;
  if (acabado) vista.montadaCon = tiempo.foto();
  vista.alCambiarDibujo = anotar;
}

async function entrar() {
  const inicio = () => ruta.sitio(rodada.metros);
  const { via, recorrido, corrida: suya } = aqui(inicio());
  // Mientras se monta no se cambia nada
  const quietos = [...['ir-carretera', 'cambiar-ruta', 'volver', 'ruta-desde'].map($), $('ruta-graficos').querySelector('select')];
  for (const b of quietos) b.disabled = true;
  quietoElTiempo(true);
  montando(0);
  try {
    await abrirVista(via, { recorrido, inicio: inicio() });
    await vista.ponerMuneco(munecoActual());
    vista.prepararFantasma();
    // Sin ellos se rueda igual
    await vista.traerCompania().catch((error) => anotar(`Otros ciclistas: ${error.message}`));
    await vista.traerBromas().catch((error) => anotar(`Bromas: ${error.message}`));
    corrida = suya;
  } catch (error) {
    anotar(`Carretera: ${error.name}: ${error.message}`);
    escribir('ruta-pega', 'La carretera no se deja dibujar en este ordenador. Puedes rodarla igual desde aquí, con los números. El motivo está en Detalles técnicos.');
    return;
  } finally {
    for (const b of quietos) b.disabled = false;
    quietoElTiempo(false);
    $('ir-carretera').textContent = 'Ver la carretera';
  }
  escribir('ruta-pega', '');
  if (pantalla() !== 'ruta') return; // se ha ido con el botón Atrás mientras se montaba
  abierta = true;
  ftp = leerFtp();
  document.body.classList.add('velodromo', 'en-ruta');
  $('carretera').hidden = false;
  vista.medir(innerWidth, innerHeight);
  vista.saltar();
  compania.vaciar();
  olvidarBromas();
  metrosPintados = rodada.metros;
  ultimaImagen = performance.now();
  requestAnimationFrame(imagen);
}

function salir() {
  abierta = false;
  compania.vaciar();
  enBici.vaciar();
  pedirSilencio(false);
  olvidarBromas();
  marcha.poner(0);
  vineta.callar();
  rodada.rebufo = 1;
  document.body.classList.remove('velodromo', 'en-ruta');
  $('carretera').hidden = true;
  $('carretera-espera').hidden = true;
  vista.soltarEncargo();
  anotar(`Carretera cerrada: ${vista.resumen}`);
}

$('ir-carretera').addEventListener('click', entrar);
$('salir-carretera').addEventListener('click', salir);
alIr(() => { if (abierta) salir(); });
$('camara-carretera').addEventListener('click', () => {
  $('camara-carretera').lastElementChild.textContent = `Cámara: ${vista.cambiarCamara()}`;
});
const pintarSonido = () => $('sonido').setAttribute('aria-pressed', !sirena.callada);
$('sonido').addEventListener('click', () => { sirena.callar(!sirena.callada); pintarSonido(); });
pintarSonido();
addEventListener('resize', () => { if (abierta) vista.medir(innerWidth, innerHeight); });

/** Para pruebas/bromas.mjs. */
export const vistaDePrueba = () => vista;
