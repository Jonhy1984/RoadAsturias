// Junta las piezas de la demo en demo/demo.js, sin lo que no se usa. Necesita esbuild y three 0.184.0 en una carpeta aparte:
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

const bueno = await juntar(true, true, join(aqui, '../demo.js'));
const kb = (r) => Math.round(Object.values(r.metafile.outputs)[0].bytes / 1024);
console.log(`demo.js: ${kb(bueno)} KB`);
console.log(`Sin la sacudida: ${kb(await juntar(false, true))} KB`);
console.log('Piezas del juego que lleva dentro:', Object.keys(bueno.metafile.inputs).filter((f) => /(^|\/)js\//.test(f) && !f.includes('node_modules')).join(', '));
