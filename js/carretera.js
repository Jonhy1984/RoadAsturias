// Página de prueba: rueda por una carretera a la velocidad que se elija. No toca los aparatos ni guarda nada.
import { cargarModelo } from './dibujo/ciclista.js';
import { VistaCarretera } from './dibujo/vista-carretera.js';
import { cargarCarretera } from './mundo/carretera.js';

const $ = (id) => document.getElementById(id);
const conComa = (n, d) => n.toLocaleString('es-ES', { minimumFractionDigits: d, maximumFractionDigits: d });
const VATIOS = 180; // de ejemplo, para que el muñeco pedalee
const FTP = 220;
const CAMBIO = 3; // metros por segundo que gana o pierde cada segundo, hasta coger la velocidad elegida

const estado = { rodado: 0, velocidad: 0, parado: false };
// Las rutas hechas: todas salen de Gijón menos el bucle de Cangas
const RUTAS = [
  { nombre: 'La Madera', archivo: 'gijon-la-pola', hasta: 'La Pola, por El Berrón', km: '47,5', alto: 'Punto más alto: 335 m' },
  { nombre: 'El Infanzón', archivo: 'gijon-la-villa', hasta: 'La Villa, por el Pedroso', km: '58,3', alto: 'Punto más alto: 245 m' },
  { nombre: 'La Campa', archivo: 'vuelta-la-campa', hasta: 'La Villa, La Pola y la Madera', km: '78,3', como: 'vuelta redonda', alto: 'Punto más alto: 396 m' },
  { nombre: 'El Fito', archivo: 'vuelta-el-fito', hasta: 'La Villa, Colunga, Arriondas y Nava', km: '140,9', como: 'vuelta redonda', alto: 'Punto más alto: 576 m' },
  { nombre: 'La Colladona', archivo: 'vuelta-las-cuencas', hasta: 'Langreo, Laviana, Mieres y San Tirso', km: '135,2', como: 'vuelta por las cuencas', alto: 'Punto más alto: 843 m' },
  { nombre: 'La Encrucijada', archivo: 'vuelta-la-encrucijada', hasta: 'La Pola, Nava, la Villa y el Infanzón', km: '96,1', como: 'vuelta redonda', alto: 'Punto más alto: 343 m' },
  { nombre: 'La Llama', archivo: 'vuelta-la-llama', hasta: 'La Pola, Nava, Colunga y la Villa', km: '120,9', como: 'vuelta redonda', alto: 'Punto más alto: 424 m' },
  { nombre: 'La Faya los Lobos', archivo: 'vuelta-la-faya', hasta: 'Langreo, Barredos, Bimenes y Nava', km: '104,8', como: 'vuelta redonda', alto: 'Punto más alto: 652 m' },
  { nombre: 'Santo Emiliano', archivo: 'vuelta-santo-emiliano', hasta: 'Langreo, Mieres y San Tirso', km: '92,4', como: 'vuelta redonda', alto: 'Punto más alto: 517 m' },
  { nombre: 'La Colladiella', archivo: 'vuelta-la-colladiella', hasta: 'San Tirso, Turón y la Camperona', km: '123,7', como: 'vuelta redonda', alto: 'Punto más alto: 838 m' },
  { nombre: 'La Cobertoria', archivo: 'vuelta-la-cobertoria', hasta: 'San Tirso, Pola de Lena y la Mozqueta', km: '152,9', como: 'vuelta redonda', alto: 'Punto más alto: 1.174 m' },
  { nombre: 'El Escamplero', archivo: 'vuelta-el-escamplero', hasta: 'Posada, Trubia, Quirós y la Cobertoria', km: '182,3', como: 'vuelta redonda', alto: 'Punto más alto: 1.173 m' },
  { nombre: 'San Lorenzo', archivo: 'gijon-san-lorenzo', hasta: 'Lugones, Trubia, Caranga y Teverga', km: '199,0', como: 'ida y vuelta', alto: 'Punto más alto: 1.343 m' },
  { nombre: 'El Angliru', archivo: 'vuelta-el-angliru', hasta: 'Mieres, Riosa, el Cordal y la Mozqueta', km: '175,8', como: 'vuelta redonda', alto: 'Punto más alto: 1.570 m' },
  { nombre: 'Avilés', archivo: 'vuelta-aviles', hasta: 'La Campa, La Pola, Lugones y la Miranda', km: '113,2', como: 'vuelta redonda', alto: 'Punto más alto: 396 m' },
  { nombre: 'Pravia', archivo: 'vuelta-pravia', hasta: 'Avilés, Salinas, Pravia y Santullano', km: '104,1', como: 'vuelta por Avilés', alto: 'Punto más alto: 284 m' },
  { nombre: 'Los Lagos', archivo: 'gijon-los-lagos', hasta: 'Nava, Arriondas, Cangas y Covadonga', km: '202,6', como: 'ida y vuelta', alto: 'Punto más alto: 1.124 m' },
  { nombre: 'Bucle de Cangas', archivo: 'bucle-cangas', hasta: 'Sale de Cangas de Onís: Moandi y la Llomena', km: '81,3', como: 'vuelta redonda', alto: 'Punto más alto: 995 m' },
];
let via;
let vista;
let antes = 0;
let preparando = false; // mientras se monta el sitio al que se salta, no se rueda

function pintarPerfil() {
  const { recorrido } = vista;
  // La vuelta redonda se enseña según se rueda; las demás, de una punta a otra de la carretera
  const y = via.ficha.vuelta ? Array.from({ length: 6000 }, (_, i) => recorrido.punto((i / 5999) * recorrido.largo).y) : via.ficha.y;
  const [min, max] = [Math.min(...y) - 15, Math.max(...y) + 10];
  const puntos = [];
  for (let i = 0; i < y.length; i += 20) puntos.push(`${((i / (y.length - 1)) * 1000).toFixed(1)},${(100 - ((y[i] - min) / (max - min)) * 100).toFixed(1)}`);
  $('monte').setAttribute('d', `M0,100L${puntos.join('L')}L1000,100Z`);
}

function avance(dt) {
  const pedida = estado.parado ? 0 : Number($('ritmo').value) / 3.6;
  const falta = pedida - estado.velocidad;
  estado.velocidad += Math.sign(falta) * Math.min(Math.abs(falta), CAMBIO * dt);
  const metros = estado.velocidad * dt;
  const vatios = pedida > 0 ? VATIOS : 0;
  estado.rodado += metros;
  if (estado.rodado >= vista.recorrido.largo) {
    // De vuelta en la salida, se para
    estado.rodado = vista.recorrido.largo;
    estado.velocidad = 0;
  }
  vista.mover(dt, { rodado: estado.rodado, velocidad: estado.velocidad, vatios, cadencia: vatios > 20 ? 60 + Math.min(35, estado.velocidad * 4) : 0, metros, ftp: FTP });
}

function cifras() {
  const p = vista.recorrido.punto(estado.rodado);
  $('velocidad').textContent = conComa(estado.velocidad * 3.6, 0);
  $('pendiente').textContent = conComa(Math.round(p.pendiente * 10) / 10 + 0, 1);
  $('kilometro').textContent = conComa(estado.rodado / 1000, 1);
  $('altura').textContent = conComa(p.y, 0);
  const { vuelta, metas, ramal } = via.ficha;
  const x = (vuelta ? estado.rodado / vista.recorrido.largo : p.s / via.largo) * 1000;
  $('aqui').setAttribute('x1', x);
  $('aqui').setAttribute('x2', x);
  // Bajando del puerto por donde se subió, lo siguiente es la rotonda de la que se salía
  if (ramal && p.vuelve && estado.rodado < vista.recorrido.mitad) $('sentido').textContent = `hacia ${ramal.regreso} →`;
  else if (vuelta) $('sentido').textContent = `hacia ${(p.vuelve ? metas.at(-1) : metas.find(([, s]) => s > p.s) ?? metas.at(-1))[0]} →`;
  else $('sentido').textContent = p.vuelve ? '← de vuelta a Gijón' : `hacia ${via.ficha.destino} →`;
}

function imagen(ahora) {
  requestAnimationFrame(imagen);
  const ms = ahora - antes;
  antes = ahora;
  if (preparando) return;
  avance(Math.min(ms / 1000, 0.1));
  cifras();
  vista.pintar();
  vista.vigilarFluidez(ms);
  // El mundo se monta en el rato que sobra entre imagen e imagen
  vista.montar(estado.rodado, ms < 20 ? 4 : 2);
  $('fluidez').textContent = vista.imagenesPorSegundo ? `${vista.imagenesPorSegundo} imágenes por segundo · dibujo ${vista.dibujo}` : '';
}

const cargando = (parte) => { $('cargando').textContent = `Montando la carretera… ${Math.round(parte * 100)} %`; };

async function ir(metros) {
  if (preparando) return;
  if (vista.faltaMundo(metros)) {
    preparando = true;
    cargando(0);
    $('cargando').hidden = false;
    await vista.preparar(metros, cargando);
    $('cargando').hidden = true;
    preparando = false;
  }
  estado.rodado = metros;
  vista.saltar();
}

function elegirRuta() {
  const pedida = RUTAS.find((r) => r.archivo && r.archivo === new URLSearchParams(location.search).get('ruta'));
  if (pedida) return pedida;
  $('cargando').hidden = true;
  $('rutas').hidden = false;
  return new Promise((elegida) => {
    for (const ruta of RUTAS) {
      const boton = document.createElement('button');
      boton.type = 'button';
      boton.disabled = !ruta.archivo;
      for (const [etiqueta, texto] of [['b', ruta.nombre], ['span', ruta.hasta], ['span', ruta.km ? `${ruta.km} km, ${ruta.como ?? 'ida y vuelta'}` : ''], ['span', ruta.alto ?? '']]) {
        if (!texto) continue;
        const linea = document.createElement(etiqueta);
        linea.textContent = texto;
        boton.append(linea);
      }
      boton.addEventListener('click', () => {
        $('rutas').hidden = true;
        $('cargando').hidden = false;
        elegida(ruta);
      });
      $('direcciones').append(boton);
    }
  });
}

async function empezar() {
  const { archivo } = await elegirRuta();
  const inicio = performance.now();
  const [carretera, modelo] = await Promise.all([cargarCarretera(archivo), cargarModelo()]);
  via = carretera;
  vista = await VistaCarretera.crear($('mundo'), via, modelo, cargando);
  pintarPerfil();
  $('total').textContent = `de ${conComa(vista.recorrido.largo / 1000, 1)} km`;
  for (const [nombre, s] of via.ficha.sitios) $('sitios').add(new Option(nombre, Math.round(vista.recorrido.alPasar(s))));
  $('sitios').add(new Option(via.ficha.vuelta ? `${via.ficha.regreso ?? 'El Molinón'}, ya de vuelta` : `${via.ficha.destino}, para volver`, Math.round(vista.recorrido.mitad)));
  $('sitios').addEventListener('change', () => ir(Number($('sitios').value)));
  $('ritmo').addEventListener('input', () => { $('ritmo-texto').textContent = $('ritmo').value; });
  $('camara').addEventListener('click', () => { $('camara').textContent = `Cámara: ${vista.cambiarCamara()}`; });
  $('parar').addEventListener('click', () => {
    estado.parado = !estado.parado;
    $('parar').textContent = estado.parado ? 'Seguir' : 'Parar';
  });
  $('otra').addEventListener('click', () => { location.search = ''; });
  for (const id of ['cifras', 'perfil', 'mandos']) $(id).hidden = false;
  const medir = () => vista.medir(innerWidth, innerHeight);
  addEventListener('resize', medir);
  medir();
  $('cargando').hidden = true;
  // Para las pruebas: rodar sin reloj y sacar cuentas
  globalThis.prueba = {
    via, vista, estado, ir, avance, cifras, segundosDeCarga: (performance.now() - inicio) / 1000,
  };
  if (new URLSearchParams(location.search).has('quieta')) return;
  antes = performance.now();
  requestAnimationFrame(imagen);
}

empezar().catch((error) => {
  $('cargando').hidden = false;
  $('cargando').textContent = `La carretera no arranca: ${error.message}`;
  console.error(error);
});
