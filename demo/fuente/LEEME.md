# Demo gráfica del Sella (versión top)

Página aparte, en `/demo/`: dos kilómetros de la ruta Colunga, Ribadesella, Arriondas, pegados al río, en un solo mundo realista, con 39 mejoras (12 para ganar FPS, 12 gráficas y 15 de la top), casi todas con su interruptor. Ciclista y entorno van por separado, cada uno en tres acabados: top, media y cutre. La media y la cutre son provisionales, hasta tener medidas de los equipos. Rueda sola, sin rodillo: los vatios y la cadencia se ponen a mano.

- **No toca el juego.** Copia dentro de `demo.js` las piezas que usa de `js/`. Si el juego cambia, la demo no se entera hasta que se vuelve a construir. Fuera de su carpeta solo pide `modelos/` y `letras/`.
- **No guarda nada en el navegador.** Lo apagado va en la dirección: `?sin=niebla,encoger&fps=30`. Igual con lo demás: `?ciclista=media&luz=tarde&lluvia=si&colores=maillot-b3202a&notas=3120…` (una cifra por efecto, en el orden de `LUCIDAS`).
- **Volver atrás:** la tercera versión, con el de madera, el semirrealista y el paisaje de dibujo, es el commit `2cb3742`.
- **Los cielos de la tarde y de la lluvia** solo se descargan si se piden. Al cambiar la luz se hornean otra vez las sombras.

## Construirla

    npm i --prefix /tmp/cons three@0.184.0 esbuild
    node demo/fuente/recortar.mjs      # solo si cambia el tramo: escribe sella.json y sella.bin
    node demo/fuente/construir.mjs /tmp/cons

`demo.js`, `sella.json` y `sella.bin` salen de ahí: no se tocan a mano.

## Las piezas

| Archivo | Qué hace |
|---|---|
| `principal.js`, `mejoras.js` | La página, los botones, las tres listas, los acabados y los grupos |
| `escena.js` | Monta el mundo, coloca cámara y ciclista y pinta |
| `mundo.js`, `arboles.js`, `ramas.js`, `hierba.js`, `cielo.js` | Lo que se ve. Los árboles llevan tronco, ramas y hojas de lámina transparente (`ramas.js` las dibuja al cargar) |
| `edificios.js` | Las casas: nueve clases, aceras, farolas y las cuatro calles inventadas |
| `natural.js` | Las fotos de materiales, los cielos y la luz de cada hora |
| `tela.js`, `particulas.js` | Ropa tendida y banderas; polen, hojas y lluvia |
| `ciclista.js` | El ciclista en la escena: su acabado, su sombra y sus reflejos |
| `esqueleto.js` | Dónde va cada hueso según el pedal, la postura y los vatios. Lo usan la página y el taller |
| `jinete.js`, `pinturas.js` | El ciclista nuevo: huesos, detalle según la distancia, piel, ropa y bici |
| `horno.js` | La luz calculada una vez, al cargar |
| `glsl.js`, `materiales.js`, `laminas.js` | Pinturas y texturas. Cada mejora es un `#define`: apagada, ni se compila |
| `mallas.js` | Formas encogidas y dibujado por lotes |
| `oclusion.js`, `impostores.js` | Descarte por oclusión y árboles planos |
| `imagen.js` | Reflejo, niebla, rayos, resplandor, desenfoque y color final |
| `ritmo.js` | Resolución que se ajusta sola y tope de FPS |
| `medidor.js` | La prueba: cada cosa suelta, por grupos y junta, y la mejor configuración para ese equipo |
| `sonido.js` | Viento, río, rueda libre, cadena, ruedas, pájaros y lluvia, sin archivos |

## Rehacer el ciclista nuevo

Solo hace falta si cambia el cuerpo, la ropa, la bici o los pliegues. Los guiones están en `modelo/` y piden Python con `bpy` (Blender), `numpy`, `scipy` y `Pillow`, y el repositorio de MPFB2 en `/tmp/mh/mpfb2` (la ruta está en `cuerpo.py`).

    git clone --depth 1 https://github.com/makehumancommunity/mpfb2 /tmp/mh/mpfb2
    cd demo/fuente/modelo
    python3 truco.py /tmp/obra                         # 18 ensayos con la ropa puesta: de ahí salen las arrugas
    python3 glb.py /tmp/obra /tmp/obra/ciclista.glb    # lo junta todo, en tres detalles
    gzip -9 -c -n /tmp/obra/ciclista.glb > ../../modelos/ciclista.glb.gz
    python3 paisaje.py TEXTURAS CIELOS ../../modelos   # las fotos del paisaje y los tres cielos

Es un cuerpo de una pieza con 28 huesos, más 7 de la bici. Las arrugas no son tela de verdad: son 18 momentos calculados antes y mezclados al pedalear.

## De dónde sale lo que no es propio

| Qué | De dónde | Licencia |
|---|---|---|
| Forma y huesos del cuerpo | MakeHuman (MPFB2) | CC0 |
| `piel.jpg` | Piel de MakeHuman, reducida | CC0 |
| `paisaje_color.jpg`, `paisaje_relieve.jpg` | Poly Haven: asphalt_04, leafy_grass, rocky_gravel, bark_brown_02, castle_wall_slates, white_stucco_02, clay_roof_tiles_02, weathered_planks y rock_face_03 | CC0 |
| `cielo.jpg`, `cielo_tarde.jpg`, `cielo_lluvia.jpg` | Poly Haven: rural_asphalt_road, rolling_hills y stuttgart_hillside | CC0 |

Bici, ropa, casco, gafas y zapatillas están hechos aquí, sin marcas reales. El maillot lleva el logotipo del TriGijón, el mismo del ciclista del juego.
