"""Pasa personas y animales a un formato pequeño: una malla con huesos, su foto y sus movimientos ya calculados."""
import sys,os,json;sys.path.insert(0,'/tmp/vec')
from gl import *
from PIL import ImageDraw,ImageFilter
O='/tmp/cast/obj/';MO='/tmp/cast/mov/';SAL='/tmp/vec/sale/';os.makedirs(SAL,exist_ok=True);FPS=10
rad=np.radians
def rx(a):c,s=np.cos(a),np.sin(a);return np.array([[1,0,0],[0,c,-s],[0,s,c]])
def ry(a):c,s=np.cos(a),np.sin(a);return np.array([[c,0,s],[0,1,0],[-s,0,c]])
def rz(a):c,s=np.cos(a),np.sin(a);return np.array([[c,-s,0],[s,c,0],[0,0,1]])
def rumbo(a):m=np.eye(4);m[:3,:3]=ry(a);return m
def cadena(g,t,q,e,suma={},fija={},yaw=None):
    """Matrices en el mundo. suma: giro de más en ejes del mundo, lo heredan los hijos; fija: giro absoluto"""
    L=np.zeros((len(g.nodos),4,4));L[:,3,3]=1;L[:,:3,3]=t;L[:,:3,:3]=qm(q)*e[:,None,:];M=np.zeros_like(L)
    for i in g.orden:
        m=(yaw if yaw is not None else np.eye(4))@L[i] if g.padre[i]<0 else M[g.padre[i]]@L[i]
        n=g.nombre[i]
        if n in suma:m[:3,:3]=suma[n]@m[:3,:3]
        if n in fija:
            k=np.linalg.norm(m[:3,:3],axis=0);m[:3,:3]=fija[n]*k
        M[i]=m
    return M
def sin_escala(m):return m[...,:3,:3]/np.linalg.norm(m[...,:3,:3],axis=-2,keepdims=True)
def cerrar_bucle(A,n):
    """Los últimos n pasos se funden con lo que había antes del primero: aquí, con el primero"""
    A=A.copy();n=min(n,len(A)//2);cola=A[-n:].copy();A=A[:-n]
    for k in range(n):
        f=(k+1)/(n+1);A[k]=cola[k]*(1-f)+A[k]*f
    return A
class Vecino:
    def __init__(s,nombre,ruta,quedan,fuera=(),yaw=0,frames_ref=None,escala=1,suaviza=0):
        s.nombre=nombre;s.g=g=Glb(ruta);s.yaw=rumbo(yaw);sk=g.d['skins'][0];s.J=sk['joints'];s.ib=g.acc(sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1);s.clips={};s.escala=escala
        s.quedan=quedan;s.kj=[next(j for j in s.J if g.nombre[j]==n) for n in quedan];s.ki=[s.J.index(j) for j in s.kj]
        a={}
        for k,j in enumerate(s.J):
            p=j
            while p>=0 and p not in s.kj:p=g.padre[p]
            a[k]=s.kj.index(p) if p>=0 else 0
        ref=frames_ref or (g.t,g.q,g.s);s.ref=ref;W=cadena(g,*ref,yaw=s.yaw);s.W0=W
        # Las medidas de la malla se pasan a metros con el primer hueso
        s.C=np.linalg.norm((W[s.kj[0]]@s.ib[s.ki[0]])[:3,0])
        P,N,U,H,X,I,Q=[],[],[],[],[],[],[];base=0;s.partes=[]
        for m in g.mallas():
            if m['h'] is None or any(f in m['nombre'] for f in fuera):continue
            n=len(m['p']);w=np.zeros((n,len(quedan)));ww=m['w']/m['w'].sum(1,keepdims=True)
            for c in range(4):np.add.at(w,(np.arange(n),[a[h] for h in m['h'][:,c]]),ww[:,c])
            P.append(m['p']);N.append(m['n']);U.append(m['uv']);X.append(w);I.append(m['i']+base);Q+= [len(s.partes)]*n;s.partes.append(m['mat']);base+=n
        s.P=np.concatenate(P)*s.C;s.N=np.concatenate(N).astype(float);s.U=np.concatenate(U).astype(float);s.X=np.concatenate(X);s.I=np.concatenate(I);s.Q=np.array(Q)
        if suaviza:
            # Un punto suelto con pesos raros saca un pico: se le pega lo que hacen sus vecinos
            u,inv=np.unique(np.round(s.P,4),axis=0,return_inverse=True);inv=inv.ravel();X=np.zeros((len(u),s.X.shape[1]));np.add.at(X,inv,s.X);X/=X.sum(1,keepdims=True)
            ar=np.unique(np.sort(np.concatenate([inv[s.I[:,[0,1]]],inv[s.I[:,[1,2]]],inv[s.I[:,[2,0]]]]),1),axis=0);ar=ar[ar[:,0]!=ar[:,1]]
            for _ in range(suaviza):
                Y=X.copy();c=np.ones(len(u));np.add.at(Y,ar[:,0],X[ar[:,1]]);np.add.at(Y,ar[:,1],X[ar[:,0]]);np.add.at(c,ar[:,0],1);np.add.at(c,ar[:,1],1);X=Y/c[:,None]
            s.X=X[inv]
        o=np.argsort(-s.X,1)[:,:3];s.H=o;w=np.take_along_axis(s.X,o,1);s.w=w/w.sum(1,keepdims=True);s.dom=np.array(quedan)[o[:,0]]
    def S(s,W):
        m=np.stack([W[j]@s.ib[k] for j,k in zip(s.kj,s.ki)]);m[:,:3,:3]/=s.C;return m[:,:3,:]*s.escala
    def piel(s,S,cuales=None):
        c=slice(None) if cuales is None else cuales;return np.einsum('nk,nkij,nj->ni',s.w[c],S[s.H[c]],np.c_[s.P[c],np.ones(len(s.P[c]))])
    def hueso(s,n):return s.g.nombre.index(n)
    def meter(s,nombre,Ws,fps=FPS,pies=None,bucle=0,por_paso=False,anda=False,post=None):
        """pies: huesos cuya parte más baja toca el suelo"""
        A=np.stack([s.S(W) for W in Ws]);cual=np.isin(s.dom,pies) if pies else None
        if post:A=post(A)
        else:
            y=np.array([s.piel(a,cual)[:,1].min() for a in A]);A[:,:,1,3]-=(y if por_paso else np.full(len(A),y.min()))[:,None]
        c=dict(fps=fps)
        if anda:
            # La velocidad a la que hay que llevarlo para que no patine: lo que retrocede la pata que pisa
            pun=[]
            for p in pies:
                q=np.isin(s.dom,[p]);pun.append(np.stack([(lambda v:v[v[:,1].argsort()[:12]].mean(0))(s.piel(a,q)) for a in A]))
            pun=np.stack(pun,1);n=len(A);v=[]
            for k in range(n):
                b=pun[k,:,1].argmin();v.append(-(pun[(k+1)%n,b,2]-pun[k,b,2])*fps)
            c['anda']=round(float(np.median(v)),3)
        if bucle:A=cerrar_bucle(A,bucle)
        c['A']=A;s.clips[nombre]=c;return A
    def guardar(s,foto,mascara=None,extra=None):
        caja=[s.piel(c['A'][0]) for c in s.clips.values()];d=dict(nombre=s.nombre,alto=round(float(caja[0][:,1].max()),3),largo=round(float(np.ptp(caja[0][:,2])),3),huesos=len(s.quedan),clips={k:dict(fps=c['fps'],pasos=len(c['A']),**({'anda':c['anda']} if 'anda' in c else {})) for k,c in s.clips.items()},**(extra or {}))
        np.savez(f'{SAL}{s.nombre}.npz',P=s.P,N=s.N,U=s.U,H=s.H,w=s.w,I=s.I,corte=getattr(s,'corte',np.zeros(len(s.P))),**{'c_'+k:c['A'] for k,c in s.clips.items()});json.dump(d,open(f'{SAL}{s.nombre}.json','w'))
        foto.convert('RGB').save(f'{SAL}{s.nombre}.webp',quality=80,method=6)
        if mascara:mascara.save(f'{SAL}{s.nombre}_m.webp',quality=70,method=6)
        print(s.nombre,len(s.P),len(s.I),d['alto'],d['largo'],{k:(v['pasos'],v.get('anda')) for k,v in d['clips'].items()},flush=True)
