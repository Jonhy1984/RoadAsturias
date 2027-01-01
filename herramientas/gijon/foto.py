# De la foto aérea del IGN (PNOA): el suelo para pegar, dónde hay prado y copas de árbol, y el color de cada tejado.
# Uso: python3 -I herramientas/gijon/foto.py <carpeta con orto.png y building.json> <carpeta de salida>
import json, math, sys
import numpy as np
from PIL import Image, ImageFilter
Image.MAX_IMAGE_PIXELS = None
ent, sal = sys.argv[1:3]
# La foto va de x 1700..4050 y z -10800..-9350 en las medidas de gijon-la-pola, a 25 cm
MX, MZ, PX = 1700 - 3748.8, -10800 + 9683.6, 0.25
im = Image.open(f'{ent}/orto.png').convert('RGB')
W, H = im.width * PX, im.height * PX
chica = im.resize((int(W / 0.75), int(H / 0.75)), Image.LANCZOS)
chica.save(f'{sal}/gijon_suelo.jpg', quality=72, optimize=True, progressive=True)
a = np.asarray(im.resize((int(W), int(H)), Image.BOX)).astype(float)  # un punto por metro
r, g, b = a[..., 0], a[..., 1], a[..., 2]
luz = a.mean(-1)
verdor = g - (r + b) / 2
prado = (verdor > 6) & (luz > 62)
copa = (verdor > 1.5) & (luz < 105) & (g > b)
suave = np.asarray(Image.fromarray((copa * 255).astype('uint8')).filter(ImageFilter.BoxBlur(2.5))) / 255
# Usos cada 4 metros: 2, hierba corta; 5, nada
P = 4
nx, nz = a.shape[1] // P, a.shape[0] // P
us = prado[:nz * P, :nx * P].reshape(nz, P, nx, P).mean((1, 3))
usos = np.where(us > 0.55, 2, 5).astype(int)
# Copas: se van cogiendo las mejores, sin que se pisen
rng = np.random.default_rng(7)
ys, xs = np.nonzero(suave > 0.62)
orden = np.argsort(-(suave[ys, xs] + rng.random(len(ys)) * 0.5))
ocupado = np.zeros_like(copa)
copas = []
KX = math.cos(math.radians(43.45)) * 111320
for k in orden:
    y, x = ys[k], xs[k]
    if ocupado[y, x]: continue
    rx, rz = x + 0.5 + MX, y + 0.5 + MZ
    # Solo el parque, la ribera del Piles y los alrededores del estadio
    if rx < -900 or (rx < -560 and rz < -360): continue
    R = 4 + int(rng.random() * 2.2)
    ocupado[max(0, y - R):y + R + 1, max(0, x - R):x + R + 1] = True
    copas.append([round(rx, 1), round(rz, 1), int(100 * (0.9 + 0.75 * rng.random())), int(min(255, luz[y, x] * 2))])
tejados = {}
grande = np.asarray(im)
for e in json.load(open(f'{ent}/building.json')):
    for an in ([e['g']['coordinates'][0]] if e['g']['type'] == 'Polygon' else [c[0] for c in e['g']['coordinates']]):
        q = np.array([[(p[0] + 5.685) * KX - 3748.8, (43.45 - p[1]) * 111000 + 9683.6] for p in an])
        c = q.mean(0)
        pts = [c + (v - c) * f for v in q for f in (0.25, 0.5, 0.72)]
        m = [grande[int((z - MZ) / PX), int((x - MX) / PX)] for x, z in pts if 0 <= (z - MZ) / PX < grande.shape[0] and 0 <= (x - MX) / PX < grande.shape[1]]
        if m:
            m = np.array(m); l = m.sum(1); m = m[l >= np.median(l)]
            tejados[f'{an[0][0]:.6f},{an[0][1]:.6f}'] = [int(v) for v in np.median(m, 0)]
json.dump({'tejados': tejados, 'copas': copas, 'usos': usos.ravel().tolist(), 'deUsos': {'x': MX, 'z': MZ, 'paso': P, 'nx': nx, 'nz': nz}, 'foto': [MX, MZ, W, H]}, open(f'{ent}/verde.json', 'w'))
print('copas', len(copas), 'tejados', len(tejados), 'hierba', round(float((usos == 2).mean()), 3), chica.size)
