# La estatua de la rotonda de El Molinón: un hombre con americana y los brazos en alto, como la de Manolo Preciado que hay junto al estadio.
# El cuerpo es uno de los de Microsoft Rocketbox (MIT) que ya lleva el juego; la postura, los puños, el pelo y el bigote se hacen aquí, mirando fotos.
# Uso: python3 herramientas/gijon/estatua.py   -> carreteras/realista/estatua.bin
import gzip, json, struct, sys
from pathlib import Path
import numpy as np

RAIZ = Path(__file__).resolve().parents[2]
d = gzip.open(RAIZ / 'demo/modelos/vecinos/vecinos.bin.gz').read()
n = struct.unpack('<I', d[:4])[0]
f, base = json.loads(d[4:4 + n])['xuan'], 4 + n
crudo = np.frombuffer(d, np.uint8, f['cuantos'] * 24, base + f['puntos']).reshape(-1, 24)
P = crudo[:, :6].copy().view('<i2').reshape(-1, 3) / 32767 * np.array(f['medio']) + np.array(f['centro'])
N = crudo[:, 8:11].copy().view(np.int8).reshape(-1, 3) / 127.0
H, W = crudo[:, 16:20].astype(int), crudo[:, 20:24] / 255.0
W = W / W.sum(1)[:, None]
I = np.frombuffer(d, '<u2', f['niveles'][0][1], base + f['niveles'][0][0]).reshape(-1, 3).astype(int)

uno = lambda v: np.array(v, float) / np.linalg.norm(v)
def gira(a, b, cuanto=1.0):
    """De la dirección «a» a la «b»."""
    a, b = uno(a), uno(b)
    eje = np.cross(a, b); s = np.linalg.norm(eje); ang = np.arctan2(s, a @ b) * cuanto
    return eje_ang(eje / s if s > 1e-6 else [0, 0, 1], ang)
def eje_ang(e, ang):
    x, y, z = uno(e); K = np.array([[0, -z, y], [z, 0, -x], [-y, x, 0]])
    return np.eye(3) + np.sin(ang) * K + (1 - np.cos(ang)) * K @ K
def en_torno(R, p): return np.block([[R, (np.array(p) - R @ np.array(p))[:, None]], [np.zeros((1, 3)), np.ones((1, 1))]])

M = np.tile(np.eye(4), (22, 1, 1))
punos = []
# El tronco, algo echado atrás, y la cabeza más
tronco = en_torno(eje_ang([1, 0, 0], -0.10), [0, 1.0, 0])
for b in range(1, 6): M[b] = tronco
M[1] = en_torno(eje_ang([1, 0, 0], -0.05), [0, 1.0, 0])
M[5] = tronco @ en_torno(eje_ang([1, 0, 0], -0.16), [0, 1.56, 0.02])
for lado, (cla, sup, ante, mano), brazo, antebrazo in [(1, (6, 7, 8, 9), (0.66, 0.74, 0.26), (0.30, 0.93, 0.30)), (-1, (14, 15, 16, 17), (-0.95, 0.20, 0.24), (-0.80, 0.55, 0.30))]:
    hombro, codo, muneca = [np.array([lado * x, y, z]) for x, y, z in [(0.185, 1.455, -0.02), (0.40, 1.205, 0.0), (0.565, 1.045, 0.07)]]
    M[cla] = tronco @ en_torno(gira(codo - hombro, brazo, 0.28), [lado * 0.05, 1.45, 0])
    h = (M[cla] @ [*hombro, 1])[:3]
    R1 = gira(codo - hombro, brazo); M[sup] = np.block([[R1, (h - R1 @ hombro)[:, None]], [np.zeros((1, 3)), np.ones((1, 1))]])
    c = (M[sup] @ [*codo, 1])[:3]
    R2 = gira(muneca - codo, antebrazo); M[ante] = np.block([[R2, (c - R2 @ codo)[:, None]], [np.zeros((1, 3)), np.ones((1, 1))]])
    M[mano] = M[ante]
    punos.append(((M[ante] @ [*muneca, 1])[:3], uno(antebrazo), lado))
# Las piernas, un poco abiertas
for lado, patas in [(1, (10, 11, 12, 13)), (-1, (18, 19, 20, 21))]:
    for b in patas: M[b] = en_torno(eje_ang([0, 0, 1], lado * 0.06), [lado * 0.1, 0.92, 0])

p = sum(W[:, i, None] * np.einsum('nij,nj->ni', M[H[:, i]], np.c_[P, np.ones(len(P))])[:, :3] for i in range(4))
q = sum(W[:, i, None] * np.einsum('nij,nj->ni', M[H[:, i], :3, :3], N) for i in range(4))
q /= np.linalg.norm(q, axis=1)[:, None]
# La americana, abierta y al aire: los bajos se separan del cuerpo
falda = np.clip((1.16 - P[:, 1]) / 0.28, 0, 1) * (P[:, 1] > 0.84) * (np.abs(P[:, 0]) < 0.3) * ((np.hypot(P[:, 0], P[:, 2] * 1.5) > 0.185))
p[:, 0] += np.sign(P[:, 0]) * falda * 0.045; p[:, 2] += np.sign(P[:, 2]) * falda * 0.02
# Las manos abiertas, fuera: llevan puños
mano = ((W * np.isin(H, [9, 17])).sum(1) > 0.55) & (np.abs(P[:, 0]) > 0.575)
I = I[~mano[I].all(1)]
partes = [(p, q, I)]

def bola(c, r, R=None, u=12, v=8, bulto=0.0, semilla=1):
    t, a = np.meshgrid(np.linspace(0, np.pi, v + 1), np.linspace(0, 2 * np.pi, u, endpoint=False), indexing='ij')
    s = np.stack([np.sin(t) * np.cos(a), np.cos(t), np.sin(t) * np.sin(a)], -1).reshape(-1, 3)
    x = s * np.array(r); m = s / np.array(r); m /= np.linalg.norm(m, axis=1)[:, None]
    if R is not None: x, m = x @ R.T, m @ R.T
    k = [(i * u + j, i * u + (j + 1) % u, (i + 1) * u + j, (i + 1) * u + (j + 1) % u) for i in range(v) for j in range(u)]
    partes.append((x + np.array(c), m, np.array([t for a0, b0, c0, d0 in k for t in ((a0, b0, c0), (b0, d0, c0))])))

for w, e, lado in punos:
    lat = uno(np.cross(e, [0, 0, 1])); fr = np.cross(lat, e); R = np.stack([lat, e, fr], 1)
    bola(w + e * 0.005, (0.042, 0.055, 0.036), R)
    bola(w + e * 0.075, (0.050, 0.052, 0.046), R)
    for k in range(4): bola(w + e * (0.098 - 0.006 * abs(k - 1.5)) + lat * (k - 1.5) * 0.023 + fr * 0.026, (0.0135, 0.030, 0.026), R, 8, 6)
    bola(w + e * 0.060 + fr * 0.050 + lat * lado * 0.012, (0.036, 0.014, 0.014), R, 8, 6)
# La cabeza: pelo revuelto, bigote y la boca abierta del grito
de_cabeza = lambda x: (M[5] @ [*x, 1])[:3]
cara = P[(H[:, 0] == 5)]
frente = cara[:, 2].max(); alto = cara[:, 1].max()
rng = np.random.default_rng(4)
for k in range(64):
    a, t = rng.uniform(0, 2 * np.pi), rng.uniform(0, 1.35)
    v = np.array([np.sin(t) * np.cos(a), np.cos(t), np.sin(t) * np.sin(a)])
    if v[2] > 0.55 and v[1] < 0.55: continue
    bola(de_cabeza([v[0] * 0.083, alto - 0.105 + v[1] * 0.10, 0.012 + v[2] * 0.10]), (0.023, 0.018, 0.023), eje_ang([0, 1, 0], a), 7, 5)
RC = M[5][:3, :3]
B = frente - 0.022
for k in (-1, 1): bola(de_cabeza([k * 0.018, alto - 0.178, B + 0.004]), (0.026, 0.010, 0.013), RC @ eje_ang([0, 0, 1], -k * 0.25), 10, 6)
bola(de_cabeza([0, alto - 0.232, B - 0.002]), (0.024, 0.010, 0.015), RC, 10, 6)  # el labio de abajo
boca = len(partes); bola(de_cabeza([0, alto - 0.204, B + 0.003]), (0.025, 0.021, 0.014), RC, 10, 6)

pp, nn, ii, hh, en = [], [], [], [], 0
for k, (a, b, c) in enumerate(partes):
    pp.append(a); nn.append(b); ii.append(c + en); hh.append(np.full(len(a), 20 if k == boca else 127)); en += len(a)
pp, nn, ii, hh = np.concatenate(pp), np.concatenate(nn), np.concatenate(ii), np.concatenate(hh)
usa = np.unique(ii); nuevo = np.full(len(pp), -1); nuevo[usa] = np.arange(len(usa)); pp, nn, hh, ii = pp[usa], nn[usa], hh[usa], nuevo[ii]
sal = struct.pack('<II', len(pp), ii.size) + np.round(pp * 10000).astype('<i2').tobytes() + np.c_[np.round(nn * 127), hh].astype('int8').tobytes()
sal += b'\0' * (-len(sal) % 4) + ii.astype('<u2').tobytes()
(RAIZ / 'carreteras/realista/estatua.bin').write_bytes(sal)
print('puntos', len(pp), 'caras', len(ii), 'bytes', len(sal), 'alto', pp[:, 1].max().round(2), 'cara', frente.round(3), alto.round(3))
if len(sys.argv) > 1: np.savez(sys.argv[1], p=pp, n=nn, i=ii)
