from cuerpo import *
import scipy.sparse as sp
ESC=.97
BB=(0,.27,0); BIELA=.1725
def cargar():
    V,VT,G=persona(musculo=1.,peso=.12,viejo=.2,alto=.12,extra=[
        ('legs/l-upperleg-muscle-incr',1.),('legs/r-upperleg-muscle-incr',1.),('legs/l-lowerleg-muscle-incr',1.3),('legs/r-lowerleg-muscle-incr',1.3),
        ('legs/l-lowerleg-fat-decr',1.),('legs/r-lowerleg-fat-decr',1.),('legs/l-upperleg-fat-decr',.9),('legs/r-upperleg-fat-decr',.9),
        ('torso/torso-muscle-pectoral-decr',.4),('arms/l-upperarm-shoulder-muscle-decr',.35),('arms/r-upperarm-shoulder-muscle-decr',.35),
        ('arms/l-upperarm-muscle-decr',.45),('arms/r-upperarm-muscle-decr',.45),('arms/l-upperarm-fat-decr',.5),('arms/r-upperarm-fat-decr',.5)])
    V=V*ESC; H,o,P=huesos(V,G)
    caras=G['body']; usados=np.array(sorted({v for f in caras for v,_ in f})); nuevo=-np.ones(len(V),int); nuevo[usados]=np.arange(len(usados))
    W=np.zeros((len(V),len(o)),np.float32)
    for j,k in enumerate(o):
        for i,w in P.get(k,[]): W[i,j]=w
    W=W[usados]; s=W.sum(1); W[s==0,o.index('head')]=1; W/=W.sum(1,keepdims=True)
    F=[[nuevo[v] for v,_ in f] for f in caras]; U=[[t for _,t in f] for f in caras]
    return dict(V=V[usados],F=F,U=U,VT=VT,W=W,H=H,o=o,mapa=nuevo)
def laplace(F,n):
    I=[];J=[]
    for f in F:
        for a,b in zip(f,f[1:]+f[:1]): I+=[a,b];J+=[b,a]
    A=sp.csr_matrix((np.ones(len(I)),(I,J)),(n,n)); A.data[:]=1; return sp.diags(1/np.maximum(A.sum(1).A1 if hasattr(A.sum(1),'A1') else np.asarray(A.sum(1)).ravel(),1))@A
def normales(V,F):
    N=np.zeros_like(V); q=np.array([f if len(f)==4 else f+f[-1:] for f in F]); n=np.cross(V[q[:,2]]-V[q[:,0]],V[q[:,3]]-V[q[:,1]])
    for i in range(4): np.add.at(N,q[:,i],n)
    return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12)
def lbs(V,W,H,o,R,Q):
    M=np.stack([R[k] for k in o]); t=np.stack([Q[k]-R[k]@H[k]['cabeza'] for k in o])
    return np.einsum('vb,bij,vj->vi',W,M,V,optimize=True)+W@t
class Mush:
    """Suaviza los pliegues de las articulaciones sin perder el volumen."""
    def __init__(s,V,F,vueltas=14):
        s.F=F; s.L=laplace(F,len(V)); s.n=vueltas; S=s.suave(V); s.V=V
        s.vec=np.array(s.L.tolil().rows,dtype=object); s.t=np.array([r[0] if r else 0 for r in s.vec]); M=s.marcos(S); s.D=np.einsum('vji,vj->vi',M,V-S)
    def suave(s,V):
        for _ in range(s.n): V=.5*V+.5*(s.L@V)
        return V
    def marcos(s,S):
        N=normales(S,s.F); T=S[s.t]-S; T-=N*(T*N).sum(1,keepdims=True); T/=np.maximum(np.linalg.norm(T,axis=1,keepdims=True),1e-9); return np.stack([N,T,np.cross(N,T)],2)
    def __call__(s,X):
        S=s.suave(X); return S+np.einsum('vij,vj->vi',s.marcos(S),s.D)
def lerp(a,b,t): return a+(b-a)*t
def giro_entre(R,t):   # potencia de una rotacion
    an=np.arccos(np.clip((np.trace(R)-1)/2,-1,1))
    if an<1e-6: return np.eye(3)
    return rot([R[2,1]-R[1,2],R[0,2]-R[2,0],R[1,0]-R[0,1]],an*t)
def postura(c,fase,t=1.,cadera=(0,1.052,-.208),dedos=None):
    H=c['H']; p={}
    ra=.5*(H['upperleg01.L']['cabeza']+H['upperleg01.R']['cabeza'])
    pel=.70*t; p['pelvis']=pel
    raiz=B(*cadera); base=H['root']['cabeza']
    p['raiz']=lerp(base,raiz-rx(pel)@(ra-base),t)
    p['espalda']={k:v*t for k,v in dict(spine05=.10,spine04=.09,spine03=.08,spine02=.08,spine01=.05,neck01=-.18,neck02=-.22,neck03=-.2,head=-.26).items()}
    p['escapula']=.20*t; p['encoge']=-.05*t
    p['tobillo']={};p['pie']={};p['muneca']={};p['mano']={};p['guia_rodilla']={};p['guia_codo']={};p['dedos']={}
    for s in(1,-1):
        l='.L' if s>0 else '.R'; f=fase+(np.pi if s>0 else 0)
        an=H['foot'+l]['cabeza']; d=H['toe3-1'+l]['cabeza']-an; yaw=np.arctan2(d[0],-d[1])   # hacia fuera
        baja=.13-.17*np.sin(f-.35)
        Rp=rx(baja)@rot([0,0,1],-yaw+s*.06)
        ped=np.array([.128*s,BB[1]+np.cos(f)*BIELA,np.sin(f)*BIELA])
        tob=B(*ped)+rx(baja)@B(0,.100,-.132)
        p['pie'][s]=giro_entre(Rp,t)
        p['tobillo'][s]=lerp(an+(p['raiz']-base),tob,t)
        p['guia_rodilla'][s]=B(.02*s,.4,1)
        mu=B(.238*s,.921,.538); wr=H['wrist'+l]['cabeza']
        p['muneca'][s]=lerp(wr+(p['raiz']-base),mu,t**1.0)
        d0=uni(H['finger3-1'+l]['cabeza']-wr); la=uni(H['finger2-1'+l]['cabeza']-H['finger5-1'+l]['cabeza'])
        d1,l1=B(-.13*s,-.13,1),B(-.42*s,.90,.12); R1=marco(d1,l1)@marco(d0,la).T; Rt=giro_entre(R1,t)
        p['mano'][s]=(Rt@d0,Rt@la)
        p['guia_codo'][s]=B(.42*s,-.85,-.25)
        g={}
        for i in(2,3,4,5):
            a=[.55,.75,.45] if i>2 else [.35,.55,.3]
            for j in(1,2,3): g[(i,j)]=(a[j-1]*t,0,0)
        g[(1,1)]=(.45*t,-.10*t*s,0); g[(1,2)]=(.40*t,0,0); g[(1,3)]=(.35*t,0,0)
        p['dedos'][s]=g
    return resolver(H,c['o'],p)
