// Junta las piezas de la demo en demo/demo.js, sin lo que no se usa, y las de las carreteras realistas del juego en js/realista/realista.js. Necesita esbuild y three 0.184.0 en una carpeta aparte:
//   npm i --prefix /tmp/cons three@0.184.0 esbuild && node demo/fuente/construir.mjs /tmp/cons
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = dirname(fileURLToPath(import.meta.url));
const taller = join(process.argv[2] ?? '/tmp/cons', 'node_modules');
const { build } = createRequire(join(taller, 'x.js'))('esbuild');
const three = join(taller, 'three/build/three.module.js');

const juntar = (sacudir, minify, outfile) => build({
  entryPoints: [join(aqui, 'principal.js')], bundle: true, format: 'esm', target: 'chrome120', outfile, minify, treeShaking: sacudir,
  write: Boolean(outfile), charset: 'utf8', legalComments: 'none', metafile: true, ignoreAnnotations: !sacudir,
  banner: { js: '// Hecho por demo/fuente/construir.mjs: no tocar a mano. Lleva three.js 0.184.0 (licencia MIT, https://threejs.org).' },
  plugins: [{ name: 'three', setup(b) { b.onResolve({ filter: /(three\.module\.min\.js|^three)$/ }, () => ({ path: three, sideEffects: !sacudir })); b.onResolve({ filter: /^three\/examples\// }, (a) => ({ path: join(taller, a.path) })); } }],
});

// La prueba de La Madera va sola: construir.mjs /tmp/cons madera. No toca ni la demo ni el juego
if (process.argv[3] === 'madera') {
  const r = await build({
    entryPoints: [join(aqui, 'madera/pagina.js')], bundle: true, format: 'esm', target: 'chrome120', outfile: join(aqui, '../../madera/madera.js'), minify: true, treeShaking: true, charset: 'utf8', legalComments: 'none', metafile: true,
    banner: { js: '// Hecho por demo/fuente/construir.mjs: no tocar a mano. Lleva three.js 0.184.0 (licencia MIT, https://threejs.org).' },
    plugins: [{ name: 'three', setup(b) { b.onResolve({ filter: /(three\.module\.min\.js|^three)$/ }, () => ({ path: three })); b.onResolve({ filter: /^three\/examples\// }, (a) => ({ path: join(taller, a.path) })); } }],
  });
  console.log(`madera.js: ${Math.round(Object.values(r.metafile.outputs)[0].bytes / 1024)} KB`);
  process.exit();
}

// Para el juego: three.js y lo que ya tiene cargado se quedan fuera, y se piden donde están
const paraElJuego = async () => {
  const juego = await build({
    entryPoints: [join(aqui, 'ruta/vista-realista.js')], bundle: true, format: 'esm', target: 'chrome120', outfile: join(aqui, '../../js/realista/realista.js'), minify: true, treeShaking: true,
    charset: 'utf8', legalComments: 'none', metafile: true,
    banner: { js: '// Hecho por demo/fuente/construir.mjs: no tocar a mano.' },
    plugins: [{ name: 'del-juego', setup(b) {
      b.onResolve({ filter: /^three$/ }, () => ({ path: '../terceros/three.module.min.js', external: true }));
      b.onResolve({ filter: /^three\/examples\// }, (a) => ({ path: join(taller, a.path) }));
      b.onResolve({ filter: /\/js\// }, (a) => ({ path: `../${a.path.split('/js/')[1]}`, external: true }));
    } }],
  });
  console.log(`js/realista/realista.js: ${Math.round(Object.values(juego.metafile.outputs)[0].bytes / 1024)} KB`);
};
// construir.mjs /tmp/cons juego: solo lo del juego, sin tocar la demo
if (process.argv[3] === 'juego') { await paraElJuego(); process.exit(); }

const bueno = await juntar(true, true, join(aqui, '../demo.js'));
const kb = (r) => Math.round(Object.values(r.metafile.outputs)[0].bytes / 1024);
console.log(`demo.js: ${kb(bueno)} KB`);
console.log(`Sin la sacudida: ${kb(await juntar(false, true))} KB`);
console.log('Piezas del juego que lleva dentro:', Object.keys(bueno.metafile.inputs).filter((f) => /(^|\/)js\//.test(f) && !f.includes('node_modules')).join(', '));
await paraElJuego();
