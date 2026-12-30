"""Prepara las fotos del paisaje a partir de los archivos de Poly Haven (CC0).
Uso: python3 paisaje.py CARPETA_TEXTURAS CARPETA_CIELOS CARPETA_SALIDA
Texturas (Diffuse, nor_gl y Rough), en el orden de las capas de materiales.js. Cielos: uno por luz, con el sol llevado a donde está el de la demo."""
import sys
import bpy
import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates

de, cielos, a = sys.argv[1:4]
CAPAS = ['asphalt_04', 'leafy_grass', 'rocky_gravel', 'bark_brown_02', 'castle_wall_slates', 'white_stucco_02', 'clay_roof_tiles_02', 'weathered_planks', 'rock_face_03']
# archivo, giro y alto del sol en la demo (los mismos de natural.js), lado de la lámina, brillo del azul y calidad del jpg
CIELOS = {'cielo': ('rural_4k', 0.42, 0.56, 2048, .42, 86), 'cielo_tarde': ('rolling_hills', -0.72, 0.17, 1024, .30, 88), 'cielo_lluvia': ('stuttgart_hillside', 0.42, 0.56, 1024, .34, 88)}
LADO = 1024
abrir = lambda n, modo: Image.open(f'{de}/{n}.jpg').convert(modo).resize((LADO, LADO), Image.LANCZOS)

color, relieve = Image.new('RGB', (LADO, LADO * len(CAPAS))), Image.new('RGB', (LADO, LADO * len(CAPAS)))
medias = []
for k, n in enumerate(CAPAS):
    c = abrir(f'{n}_Diffuse', 'RGB')
    medias.append(((np.asarray(c, 'f') / 255) ** 2).mean((0, 1)).round(4).tolist())
    color.paste(c, (0, k * LADO))
    r = np.asarray(abrir(f'{n}_nor_gl', 'RGB')).copy()
    r[..., 2] = np.asarray(abrir(f'{n}_Rough', 'L'))
    relieve.paste(Image.fromarray(r), (0, k * LADO))
color.save(f'{a}/paisaje_color.jpg', quality=80)
relieve.save(f'{a}/paisaje_relieve.jpg', quality=68)
print('medias (para materiales.js):', medias)


def lamina(nombre, archivo, GIRO, ALTO, N, brillo, calidad):
    """El cielo, visto desde abajo en una lámina redonda."""
    im = bpy.data.images.load(f'{cielos}/{archivo}.hdr')
    w, h = im.size
    p = np.empty(w * h * 4, 'f')
    im.pixels.foreach_get(p)
    p = p.reshape(h, w, 4)[::-1, :, :3]
    y, x = np.unravel_index(p[:h // 2].sum(2).argmax(), (h // 2, w))
    suyo = np.pi / 2 - y / h * np.pi
    v, u = np.mgrid[0:N, 0:N]
    q0, q1 = (u + .5) / N * 2 - 1, (v + .5) / N * 2 - 1
    r = np.minimum(q0 ** 2 + q1 ** 2, 1)
    alto = np.arcsin((1 - r) / (1 + r))
    rumbo = np.arctan2(q0, q1)
    # La altura se estira para que su sol baje hasta el de aquí; el horizonte y el cenit no se mueven
    pie = .25 if suyo > .45 else .09
    otra = np.where(alto < ALTO, alto / ALTO * (suyo - pie) + pie, suyo + (alto - ALTO) / (np.pi / 2 - ALTO) * (np.pi / 2 - suyo))
    col = (x + (GIRO - rumbo) / (2 * np.pi) * w) % w
    sale = np.stack([map_coordinates(p[..., k], [np.clip((np.pi / 2 - otra) / np.pi * h, 0, h - 1), col], order=1, mode='grid-wrap') for k in range(3)], -1)
    sale *= brillo / np.median(sale[(alto > .5)], 0).mean()
    print(nombre, 'sol', round(float(suyo), 2), 'horizonte:', np.median(np.minimum(sale[(alto > .02) & (alto < .12)], 1.6), 0).round(3).tolist())
    Image.fromarray((np.sqrt(np.clip(sale / 4, 0, 1)) * 255).round().astype('u1')).save(f'{a}/{nombre}.jpg', quality=calidad, subsampling=0)


for nombre, datos in CIELOS.items():
    lamina(nombre, *datos)
