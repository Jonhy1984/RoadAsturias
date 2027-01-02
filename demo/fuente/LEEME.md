# Demo gráfica del Sella (versión top)

Página aparte, en `/demo/`: dos kilómetros de la ruta Colunga, Ribadesella, Arriondas, pegados al río, en un solo mundo realista, con 39 mejoras (12 para ganar FPS, 12 gráficas y 15 de la top), casi todas con su interruptor. Ciclista y entorno van por separado, cada uno en tres acabados: top, media y cutre. La media y la cutre son provisionales, hasta tener medidas de los equipos. Rueda sola, sin rodillo: los vatios y la cadencia se ponen a mano.

- **La página de la demo no toca el juego.** Copia dentro de `demo.js` las piezas que usa de `js/`. Si el juego cambia, la demo no se entera hasta que se vuelve a construir. Fuera de su carpeta solo pide `modelos/` y `letras/`.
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
| `impostores.js` | Árboles planos |
| `vecinos.js`, `reparto.js` | Gente y animales: cómo se mueven y dónde vive cada uno |
| `imagen.js` | Reflejo, niebla, rayos, resplandor, desenfoque y color final |
| `ritmo.js` | Resolución que se ajusta sola y tope de FPS |
| `medidor.js` | La prueba: cada cosa suelta, por grupos y junta, y la mejor configuración para ese equipo |
| `sonido.js` | Viento, río, rueda libre, cadena, ruedas, pájaros y lluvia, sin archivos |

## La carretera realista del juego
`construir.mjs` saca también `js/realista/realista.js`, que es esta misma escena montada sobre una carretera del juego. La usa `js/en-ruta.js` cuando se elige Pro, Media o Baja en «Gráficos».

- `ruta/vista-realista.js`: la ventana, con los mismos mandos que `js/dibujo/vista-carretera.js`. Ahí están los acabados, hasta dónde se pinta cada cosa y las calles de cada carretera.
- `ruta/obras.js`: rotondas, puente y señales. `ruta/peloton.js`: los demás ciclistas, y a quién se puede dibujar.
- La ficha de la carretera sale de `herramientas/tramo-realista.mjs` y va en `carreteras/realista/`. En `js/mundo/rutas.js` lleva `realista: true`.
- Lo que aún no está en realista no sale en ese tramo. Con «como hoy» sale todo.
- La luz (`LUCES_DE_RUTA`) y los efectos que no van (`DESLUMBRAN`) valen para todas las carreteras realistas, y son los de La Madera.
- `node demo/fuente/construir.mjs /tmp/cons juego` construye solo esto, sin tocar la demo.
- Prueba: `node pruebas/realista.mjs [carpeta para capturas]`.

## La Madera (prueba con foto aérea)
Página aparte, en `/madera/`: los 2 últimos kilómetros de la subida desde Gijón (metros 8.984 a 10.984 de `gijon-la-pola`), con lo que hay de verdad en su sitio. No toca el juego ni la demo del Sella: `madera/madera.js` se construye aparte.

    node demo/fuente/construir.mjs /tmp/cons madera      # solo la página
    python3 herramientas/madera/preparar.py              # los datos: madera.json, madera.bin, suelo.jpg y monte.jpg

- `demo/fuente/madera/`: `pagina.js` (la página y su luz), `via.js` (el terreno a 5 m) , `orillas.js` (muros, cierres y carteles), `autovia.js` (calzadas, arcenes, quitamiedos, viaductos y bocas), `coches.js` (los aparcados y los que van por la autovía) y `negocios.js` (parrilla, casa de comidas y taller: hechos aquí a ojo, con el nombre cambiado y sin logotipos).
- `herramientas/madera/lectura.py`: lo leído a ojo en la foto. Ahí se corrige una casa, un muro o un cartel.
- `preparar.py` pide en `/tmp/ign/`: `orto.png` (0,25 m) y `lejos.png` (4 m), que baja `foto.py` del servicio WMS `pnoa-ma` de www.ign.es, y `mdt5.txt` y `mdt25.txt`, del WCS `mdt` de servicios.idee.es (`Elevacion25830_2` y `Elevacion25830_25`, `format=application/asc`, que trae decimales).
- La autovía: el eje de cada calzada, ajustado a la foto cada 10 m (`AUTOVIA`), y su altura, del relieve del IGN. El relieve quita los puentes: en los viaductos (`VIADUCTOS`) se va recto de un lado a otro. A lo largo de ella el terreno es fino (`masFino`) y baja para no asomar por el asfalto.
- Las casas: `allanar` corta y rellena la ladera debajo de cada una (y de cada coche aparcado), y `asentar` no deja el suelo de la casa por debajo del terreno.
- Los coches: `python3 -I herramientas/madera/coches.py ENTRADA TRABAJO` junta el dibujo y saca las piezas de `turismos.glb` y `servicios.glb`; `node herramientas/madera/coches.mjs /tmp/cons TRABAJO` (pide `meshoptimizer`) los aligera a tres detalles en `madera/coches.bin`. `coches.png` se guarda como `madera/coches.jpg` (calidad 86, sin submuestreo de color). La pintura la pone cada coche.
- **Real:** trazado, relieve, sitio y tamaño de las casas, tono de los tejados, árboles, setos, praos, patios, naves con sus coches, autovía y bocas del túnel.
- **A ojo:** fachadas, modelo y color de los coches, tráfico y farolas de la autovía, clase y altura de los árboles, cierres y quitamiedos, gente y animales. Los árboles que tapaban la autovía están rebajados. Los nombres de los negocios están cambiados a propósito.
- Las piezas comunes de la demo tienen ganchos nuevos (`FOTO`, `lugar.plantar`, `lugar.luces`…), apagados si no se piden. `demo.js` no se ha vuelto a construir; `realista.js`, sí, en la 0.49.

## Gijón y el túnel, dentro del juego (ventana mixta)
De la escalera 1 del Muro a la salida del túnel de La Madera (metros 0 a 2.400), de día, en realista; el resto de la ruta sigue en dibujo animado. Se construye con `construir.mjs /tmp/cons juego` (entra por `ruta/todo.js`).

- `demo/fuente/gijon/`: `via.js` (trazado, mar, playa y suelo), `suelo.js` (paseo, aceras, arena, mar, muro, barandilla, escaleras y farolas), `fachadas.js` y `ciudad.js` (los edificios, los árboles y la gente), `monumentos.js` (San Pedro, Pescadería, Escalerona y El Molinón), `tunel.js`, `pinturas.js` (los materiales) y `vista.js` (la luz y el ojo, que se acostumbra a la oscuridad del túnel). `cruces.js`: las dos rotondas como una sola forma (metros al borde del asfalto), de la que salen calzada, bordillo, acera y césped, y el rodeo de la del Piles, que el camino del juego cruza recta. `rotondas.js`: su dibujo, las isletas y la estatua (`herramientas/gijon/estatua.py`, a partir de un cuerpo de Rocketbox, a `carreteras/realista/estatua.bin`; modelada mirando fotos, a vez y media de su tamaño).
- En el juego: `js/mundo/encaje-gijon.js` lleva cada punto de cualquier ruta a su sitio en este Gijón, en los dos sentidos; `js/dibujo/vista-mixta.js` tiene los dos dibujos montados, pinta solo uno y los funde en 0,7 s dentro del túnel. Por El Infanzón no hay túnel: cambia al aire libre, 190 m antes de la rotonda de El Molinón. Si Gijón no se monta, la ruta sigue como siempre.
- Datos: `herramientas/gijon/` (`foto.py` baja la foto aérea del IGN, `huella.py` las plantas de Overture, `preparar.mjs` lo junta) en `carreteras/realista/gijon.{json,bin}` y `gijon_suelo.jpg`.
- **Real:** trazado, orilla, paseo, escaleras, planta de los edificios y árboles del parque. **A ojo, mirando fotos públicas:** fachadas, colores, muchas alturas, los monumentos y el interior del túnel. El relieve de lejos cuenta tejados como suelo: `#llano` lo corrige en el ensanche.
- Preparado para la noche: `encendido` ya enciende farolas, ventanas y rótulos.
- Prueba: `node pruebas/gijon.mjs [carpeta para capturas]`. Las rotondas, por todas las rutas: `node --test pruebas/rotondas-gijon.test.js`.

## Rehacer el ciclista nuevo

Solo hace falta si cambia el cuerpo, la ropa, la bici o los pliegues. Los guiones están en `modelo/` y piden Python con `bpy` (Blender), `numpy`, `scipy` y `Pillow`, y el repositorio de MPFB2 en `/tmp/mh/mpfb2` (la ruta está en `cuerpo.py`).

    git clone --depth 1 https://github.com/makehumancommunity/mpfb2 /tmp/mh/mpfb2
    cd demo/fuente/modelo
    python3 truco.py /tmp/obra                         # 18 ensayos con la ropa puesta: de ahí salen las arrugas
    python3 glb.py /tmp/obra /tmp/obra/ciclista.glb    # lo junta todo, en tres detalles
    gzip -9 -c -n /tmp/obra/ciclista.glb > ../../modelos/ciclista.glb.gz
    python3 paisaje.py TEXTURAS CIELOS ../../modelos   # las fotos del paisaje y los tres cielos

Es un cuerpo de una pieza con 28 huesos, más 7 de la bici. Las arrugas no son tela de verdad: son 18 momentos calculados antes y mezclados al pedalear.

## Rehacer la gente y los animales

Los guiones están en `modelo/vecinos/` y trabajan en `/tmp/vec`, con los modelos originales en `/tmp/cast/obj` y los gestos en `/tmp/cast/mov`. Los originales que no están en Hugging Face (`codepawl/rocketbox-avatars-glb` y `codepawl/rocketbox-motions-glb`) se bajan de Sketchfab con cuenta.

    python3 -I flaco.py mastin.glb mastin_f.npz 9000    # adelgaza los que vienen quietos (pide bpy)
    python3 gente.py                                    # diez personas: huesos, gestos y máscara de la ropa
    python3 animales.py                                 # dieciocho animales
    node empaquetar.mjs /tmp/vec/sale/ demo/modelos/vecinos/

Cada uno lleva tres detalles, y sus movimientos van ya calculados. La ropa se tiñe al pintar, persona a persona.

## De dónde sale lo que no es propio

| Qué | De dónde | Licencia |
|---|---|---|
| Forma y huesos del cuerpo | MakeHuman (MPFB2) | CC0 |
| `piel.jpg` | Piel de MakeHuman, reducida | CC0 |
| `paisaje_color.jpg`, `paisaje_relieve.jpg` | Poly Haven: asphalt_04, leafy_grass, rocky_gravel, bark_brown_02, castle_wall_slates, white_stucco_02, clay_roof_tiles_02, weathered_planks y rock_face_03 | CC0 |
| `cielo.jpg`, `cielo_tarde.jpg`, `cielo_lluvia.jpg` | Poly Haven: rural_asphalt_road, rolling_hills y stuttgart_hillside | CC0 |
| Gente y animales | Microsoft Rocketbox (MIT) y cinco animales de Sketchfab (CC BY 4.0): autores y enlaces en `modelos/vecinos/LICENCIAS.txt` | MIT y CC BY 4.0 |
| `madera/suelo.jpg`, `madera/monte.jpg` y el relieve de `madera.bin` | PNOA y modelo del terreno, © Instituto Geográfico Nacional de España, modificados | CC BY 4.0 |
| `madera/coches.*` | «Generic passenger car pack» y «Generic civil service vehicles pack», de Comrade1280 en Sketchfab (enlaces al pie de la página), aligerados, repintados y sin rótulos | CC BY 4.0 |
| `carreteras/realista/gijon_suelo.jpg` y lo leído de la foto | PNOA, © Instituto Geográfico Nacional de España, modificado | CC BY 4.0 |
| Edificios de Gijón | © colaboradores de OpenStreetMap y Overture Maps | ODbL |
| Casas y calles de `madera/` | © colaboradores de OpenStreetMap | ODbL |

Bici, ropa, casco, gafas y zapatillas están hechos aquí, sin marcas reales. El maillot lleva el logotipo del TriGijón, el mismo del ciclista del juego.
