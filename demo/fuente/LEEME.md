# Demo gráfica del Sella

Página aparte, en `/demo/`: dos kilómetros de la ruta Colunga, Ribadesella, Arriondas, pegados al río, con 24 mejoras (12 para ganar FPS y 12 gráficas), casi todas con su interruptor. Rueda sola, sin rodillo.

- **No toca el juego.** Copia dentro de `demo.js` las piezas que usa de `js/`. Si el juego cambia, la demo no se entera hasta que se vuelve a construir. Fuera de su carpeta solo pide `modelos/` y `letras/`.
- **No guarda nada en el navegador.** Lo apagado va en la dirección: `?sin=niebla,encoger&fps=30`.

## Construirla

    npm i --prefix /tmp/cons three@0.184.0 esbuild
    node demo/fuente/recortar.mjs      # solo si cambia el tramo: escribe sella.json y sella.bin
    node demo/fuente/construir.mjs /tmp/cons

`demo.js`, `sella.json` y `sella.bin` salen de ahí: no se tocan a mano.

## Las piezas

| Archivo | Qué hace |
|---|---|
| `principal.js`, `mejoras.js` | La página, los botones y las dos listas |
| `escena.js` | Monta el mundo, coloca cámara y ciclista y pinta |
| `mundo.js`, `arboles.js`, `hierba.js`, `cielo.js`, `ciclista.js` | Lo que se ve |
| `horno.js` | La luz calculada una vez, al cargar |
| `glsl.js`, `materiales.js`, `laminas.js` | Pinturas y texturas. Cada mejora es un `#define`: apagada, ni se compila |
| `mallas.js` | Formas encogidas y dibujado por lotes |
| `oclusion.js`, `impostores.js` | Descarte por oclusión y árboles planos |
| `imagen.js` | Reflejo, niebla, resplandor y color final |
| `ritmo.js` | Resolución que se ajusta sola y tope de FPS |
| `medidor.js` | El botón «Medir mi PC» |
| `sonido.js` | Viento, río y rueda libre, sin archivos |
