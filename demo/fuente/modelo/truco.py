"""Paso 1: el cuerpo y la ropa en cada ensayo. Deja en OBRA lo que el paso 2 (glb.py) junta.  python3 truco.py OBRA"""
import sys,os,json,subprocess,time
AQUI=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,AQUI)
from ropa import *
from multiprocessing import Pool
OBRA=sys.argv[1]
aj=lambda v:np.stack([v[...,0],v[...,2],-v[...,1]],-1)          # de Blender al juego
G2B=np.array([[1,0,0],[0,0,-1],[0,1,0]],float)                    # del juego a Blender
json.dump({k:aj(H[k]['cabeza']).tolist() for k in o},open(OBRA+'/reposo.json','w'))
subprocess.run(['node',AQUI+'/ensayos.mjs',OBRA+'/reposo.json',OBRA+'/ensayos.json'],check=True)
E=json.load(open(OBRA+'/ensayos.json')); HU=E['huesos']
def jefe(k):   # con que hueso del modelo va cada uno de los 163
    if k in HU: return k
    l=k[-2:] if k[-2:] in('.L','.R') else ''; n_=k[:-2] if l else k
    if n_ in('upperarm02','upperleg02','lowerleg02'): return n_[:-1]+'1'+l
    if n_=='breast': return 'spine01'
    if n_=='pelvis': return 'root'
    if n_.startswith(('finger','metacarpal')): return 'wrist'+l
    if n_.startswith('toe'): return 'foot'+l
    return 'head'
JEFE=[jefe(k) for k in o]
R0_,Q0_,_=postura(c,1.75)   # los dedos cerrados sobre el manillar, vistos desde la muneca
DEDO={k:(R0_['wrist'+k[-2:]].T@R0_[k],R0_['wrist'+k[-2:]].T@(Q0_[k]-Q0_['wrist'+k[-2:]])) for k in o if k.startswith(('finger','metacarpal'))}
def entero(e):
    R,Q={},{}
    for k in HU: R[k]=G2B@np.array(e[k]['R']).reshape(3,3)@G2B.T; Q[k]=G2B@np.array(e[k]['Q'])
    for k,j in zip(o,JEFE):
        if k in HU: continue
        if k in DEDO: A,b=DEDO[k]; R[k]=R[j]@A; Q[k]=Q[j]+R[j]@b
        else: R[k]=R[j]; Q[k]=Q[j]+R[j]@(H[k]['cabeza']-H[j]['cabeza'])
    return R,Q
piel=Mush(V,F,6)
def uno(i):
    R,Q=entero(E['ensayos'][i]); t=time.time()
    X=piel(lbs(V,W,H,o,R,Q)); r=vestir(R,Q)
    np.savez(f'{OBRA}/ensayo{i}.npz',piel=X.astype(np.float32),**{k:v[1].astype(np.float32) for k,v in r.items()}); return i,round(time.time()-t,1)
if __name__=='__main__':
    cuales=[int(k) for k in sys.argv[2].split(',')] if len(sys.argv)>2 else range(len(E['ensayos']))
    with Pool(4) as p:
        for r in p.imap_unordered(uno,cuales): print(*r,flush=True)
