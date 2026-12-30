"""Cuerpo: malla MakeHuman (CC0), formas, huesos y postura. Blender: z arriba, mira a -Y, izquierda +X. Metros."""
import json, gzip, numpy as np
D='/tmp/mh/mpfb2/src/mpfb/data/'
def rx(a): c,s=np.cos(a),np.sin(a); return np.array([[1,0,0],[0,c,-s],[0,s,c]])
def rot(eje,a):
    e=np.array(eje,float); e/=np.linalg.norm(e); K=np.array([[0,-e[2],e[1]],[e[2],0,-e[0]],[-e[1],e[0],0]])
    return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
def uni(v): v=np.asarray(v,float); return v/np.linalg.norm(v)
def leer_obj():
    V=[];VT=[];F=[];g=None;G={}
    for l in open(D+'3dobjs/base.obj'):
        if l.startswith('v '): V.append([float(x) for x in l.split()[1:4]])
        elif l.startswith('vt '): VT.append([float(x) for x in l.split()[1:3]])
        elif l.startswith('g '): g=l[2:].strip()
        elif l.startswith('f '):
            f=[tuple(int(k)-1 for k in p.split('/')[:2]) for p in l.split()[1:]]
            G.setdefault(g,[]).append(f)
    return np.array(V),np.array(VT),G
def objetivo(V,ruta,peso):
    if not peso: return
    for l in gzip.open(D+'targets/'+ruta+'.target.gz','rt'):
        if l[0]=='#' or not l.strip(): continue
        i,x,y,z=l.split(); V[int(i)]+=peso*np.array([float(x),float(y),float(z)])
def persona(musculo=.8,peso=.25,viejo=.25,alto=.12,extra=()):
    V,VT,G=leer_obj()
    m={'averagemuscle':2*(1-musculo),'maxmuscle':2*musculo-1}
    w={'minweight':1-2*peso,'averageweight':2*peso}
    a={'young':1-viejo,'old':viejo}
    for ka,va in a.items():
        objetivo(V,f'macrodetails/caucasian-male-{ka}',va)
        for km,vm in m.items():
            for kw,vw in w.items():
                p=va*vm*vw
                objetivo(V,f'macrodetails/universal-male-{ka}-{km}-{kw}',p)
                objetivo(V,f'macrodetails/proportions/male-{ka}-{km}-{kw}-idealproportions',p*.6)
                objetivo(V,f'macrodetails/height/male-{ka}-{km}-{kw}-maxheight',p*alto)
    for r,p in extra: objetivo(V,r,p)
    V=np.stack([V[:,0],-V[:,2],V[:,1]],1)*.1
    return V,VT,G
def huesos(V,G):
    r=json.load(open(D+'rigs/standard/rig.default.json')); r=r.get('bones',r)
    cubo={g:sorted({v for f in fs for v,_ in f}) for g,fs in G.items() if g.startswith('joint')}
    def sitio(e):
        if e['strategy']=='CUBE': return V[cubo[e['cube_name']]].mean(0)
        if e['strategy']=='VERTEX': return V[e['vertex_index']]
        if e['strategy']=='MEAN': return V[e['vertex_indices']].mean(0)
        return V[e['vertex_indices']].mean(0)
    H={k:dict(cabeza=sitio(b['head']),cola=sitio(b['tail']),padre=b['parent'] or None,roll=b['roll']) for k,b in r.items()}
    orden=[]
    def meter(k):
        if k in orden: return
        if H[k]['padre']: meter(H[k]['padre'])
        orden.append(k)
    for k in H: meter(k)
    P=json.load(open(D+'rigs/standard/weights.default.json'))['weights']
    return H,orden,P
def marco(d,eje):
    d=uni(d); e=np.asarray(eje,float); e=uni(e-d*(e@d)); return np.stack([d,e,np.cross(d,e)],1)
def doblar(a,c,l1,l2,guia):
    d=c-a; L=min(np.linalg.norm(d),(l1+l2)*.9995); u=uni(d)
    x=(l1*l1-l2*l2+L*L)/(2*L); h=np.sqrt(max(l1*l1-x*x,0)); g=np.asarray(guia,float); g=uni(g-u*(g@u))
    return a+u*x+g*h
def B(x,y,z): return np.array([x,-z,y],float)   # de ejes del juego (x izq, y arriba, z delante) a Blender
def resolver(H,orden,p):
    """p: cadera (B), pelvis (rad hacia delante), espalda [5 giros], cuello, cabeza, tobillos, puntas, manos..., t"""
    R={};Q={}
    fuera=p.get('sueltos',{})
    def poner(k,rel=None,absol=None):
        pa=H[k]['padre']
        if pa is None: Q[k]=p['raiz']; base=np.eye(3)
        else: Q[k]=Q[pa]+R[pa]@(H[k]['cabeza']-H[pa]['cabeza']); base=R[pa]
        R[k]=absol if absol is not None else ((rel@base) if rel is not None else base)
    ij={}
    for k in orden:
        s=1 if k.endswith('.L') else -1; l='.L' if s>0 else '.R'
        n=k[:-2] if k[-2:] in('.L','.R') else k
        if k=='root': poner(k,absol=rot([0,p.get('guino',0),1],0)@rx(p['pelvis']))
        elif n in p['espalda']: poner(k,rel=rx(p['espalda'][n]))
        elif n=='clavicle': poner(k,rel=rot([0,0,1],-s*p['escapula'])@rot([0,1,0],s*p.get('encoge',0)))
        elif n=='shoulder01': poner(k,rel=rot([0,0,1],-s*p['escapula']*.6))
        elif n=='upperleg01':
            poner(k); a=Q[k]; h1=H[k]['cabeza'];h2=H['lowerleg01'+l]['cabeza'];h3=H['foot'+l]['cabeza']
            tob=p['tobillo'][s]; r=doblar(a,tob,np.linalg.norm(h2-h1),np.linalg.norm(h3-h2),p['guia_rodilla'][s])
            eje=uni(np.cross(r-a,tob-r))   # apunta a -X o +X
            if eje[0]<0: eje=-eje
            R[k]=marco(r-a,eje)@marco(h2-h1,[1,0,0]).T
            R['_pierna'+l]=marco(tob-r,eje)@marco(h3-h2,[1,0,0]).T
            ij['rodilla'+l]=r; ij['cadera'+l]=a
        elif n=='upperleg02': poner(k,absol=R['upperleg01'+l])
        elif n in('lowerleg01','lowerleg02'): poner(k,absol=R['_pierna'+l])
        elif n=='foot': poner(k,absol=p['pie'][s])
        elif n=='upperarm01':
            poner(k); a=Q[k]; h1=H[k]['cabeza'];h2=H['lowerarm01'+l]['cabeza'];h3=H['wrist'+l]['cabeza']
            mu=p['muneca'][s]; c=doblar(a,mu,np.linalg.norm(h2-h1),np.linalg.norm(h3-h2),p['guia_codo'][s])
            e0=uni(np.cross(h2-h1,h3-h2)); e1=uni(np.cross(c-a,mu-c))
            R[k]=marco(c-a,e1)@marco(h2-h1,e0).T; R['_ante'+l]=marco(mu-c,e1)@marco(h3-h2,e0).T
            ij['codo'+l]=c; ij['hombro'+l]=a
            # mano: direccion y palma en reposo
            d0=uni(H['finger3-1'+l]['cabeza']-h3); lat=uni(H['finger2-1'+l]['cabeza']-H['finger5-1'+l]['cabeza'])
            R['_mano'+l]=marco(*p['mano'][s])@marco(d0,lat).T
        elif n=='upperarm02': poner(k,absol=R['upperarm01'+l])
        elif n in('lowerarm01','lowerarm02'):
            A=R['_ante'+l]; M=R['_mano'+l]; h=H[k]; ej=uni(A@(H['wrist'+l]['cabeza']-H['lowerarm01'+l]['cabeza']))
            # torsion de la mano alrededor del antebrazo
            rel=M@A.T; v=np.array([rel[2,1]-rel[1,2],rel[0,2]-rel[2,0],rel[1,0]-rel[0,1]]); an=np.arctan2(v@ej/2,(np.trace(rel)-1)/2)
            poner(k,absol=rot(ej,an*(.25 if n=='lowerarm01' else .7))@A)
        elif n=='wrist': poner(k,absol=R['_mano'+l])
        elif n.startswith('finger'):
            i,j=int(n[6]),int(n[8]); g=p['dedos'][s].get((i,j),(0,0,0))
            lat=uni(R['wrist'+l]@uni(H['finger2-1'+l]['cabeza']-H['finger5-1'+l]['cabeza'])); pal=uni(R['wrist'+l]@uni(np.cross(H['finger3-1'+l]['cabeza']-H['wrist'+l]['cabeza'],H['finger2-1'+l]['cabeza']-H['finger5-1'+l]['cabeza'])))*s
            d=uni(R['wrist'+l]@(H['finger3-1'+l]['cabeza']-H['wrist'+l]['cabeza']))
            poner(k,rel=rot(lat,-s*g[0])@rot(pal,g[1])@rot(d,g[2]))
        else: poner(k)
    return {k:R[k] for k in orden},Q,ij
