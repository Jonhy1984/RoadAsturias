# Demo gráfica del Sella (tercera versión)

Página aparte, en `/demo/`: dos kilómetros de la ruta Colunga, Ribadesella, Arriondas, pegados al río, con 24 mejoras (12 para ganar FPS y 12 gráficas), casi todas con su interruptor, y tres ciclistas a elegir: el de madera del juego, uno semirrealista y uno realista. Rueda sola, sin rodillo: los vatios y la cadencia se ponen a mano.

- **No toca el juego.** Copia dentro de `demo.js` las piezas que usa de `js/`. Si el juego cambia, la demo no se entera hasta que se vuelve a construir. Fuera de su carpeta solo pide `modelos/` y `letras/`.
- **No guarda nada en el navegador.** Lo apagado va en la dirección: `?sin=niebla,encoger&fps=30`. Igual con el ciclista: `?ciclista=realista&calidad=media&colores=maillot-b3202a`.
- **El ciclista nuevo y las fotos del paisaje** (`demo/modelos/`, unos 6 MB) solo se descargan si se piden.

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
| `mundo.js`, `arboles.js`, `ramas.js`, `hierba.js`, `cielo.js` | Lo que se ve. Los árboles llevan tronco, ramas y hojas de lámina transparente (`ramas.js` las dibuja al cargar) |
| `natural.js` | El paisaje del ciclista realista: fotos de asfalto, hierba, grava y corteza, cielo y luz (`#define REAL`) |
| `ciclista.js` | Los tres ciclistas en uno: cuál se ve, su sombra y sus reflejos |
| `esqueleto.js` | Dónde va cada hueso según el pedal, la postura y los vatios. Lo usan la página y el taller |
| `jinete.js`, `pinturas.js` | El ciclista nuevo: huesos, detalle según la distancia, piel, ropa y bici |
| `horno.js` | La luz calculada una vez, al cargar |
| `glsl.js`, `materiales.js`, `laminas.js` | Pinturas y texturas. Cada mejora es un `#define`: apagada, ni se compila |
| `mallas.js` | Formas encogidas y dibujado por lotes |
| `oclusion.js`, `impostores.js` | Descarte por oclusión y árboles planos |
| `imagen.js` | Reflejo, niebla, resplandor y color final |
| `ritmo.js` | Resolución que se ajusta sola y tope de FPS |
| `medidor.js` | El botón «Medir mi PC» |
| `sonido.js` | Viento, río y rueda libre, sin archivos |

## Rehacer el ciclista nuevo

Solo hace falta si cambia el cuerpo, la ropa, la bici o los pliegues. Los guiones están en `modelo/` y piden Python con `bpy` (Blender), `numpy`, `scipy` y `Pillow`, y el repositorio de MPFB2 en `/tmp/mh/mpfb2` (la ruta está en `cuerpo.py`).

    git clone --depth 1 https://github.com/makehumancommunity/mpfb2 /tmp/mh/mpfb2
    cd demo/fuente/modelo
    python3 truco.py /tmp/obra                         # 18 ensayos con la ropa puesta: de ahí salen las arrugas
    python3 glb.py /tmp/obra /tmp/obra/ciclista.glb    # lo junta todo, en tres detalles
    gzip -9 -c -n /tmp/obra/ciclista.glb > ../../modelos/ciclista.glb.gz
    python3 paisaje.py TEXTURAS CIELO.hdr ../../modelos   # las fotos del paisaje

Es un cuerpo de una pieza con 28 huesos, más 7 de la bici. Las arrugas no son tela de verdad: son 18 momentos calculados antes y mezclados al pedalear.

## De dónde sale lo que no es propio

| Qué | De dónde | Licencia |
|---|---|---|
| Forma y huesos del cuerpo | MakeHuman (MPFB2) | CC0 |
| `piel.jpg` | Piel de MakeHuman, reducida | CC0 |
| `paisaje_color.jpg`, `paisaje_relieve.jpg` | Poly Haven: asphalt_04, leafy_grass, rocky_gravel y bark_brown_02 | CC0 |
| `cielo.jpg` | Poly Haven: rural_asphalt_road | CC0 |

Bici, ropa, casco, gafas y zapatillas están hechos aquí, sin marcas reales.
