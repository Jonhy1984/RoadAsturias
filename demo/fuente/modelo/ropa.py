"""Maillot y culote: salen del cuerpo, se simulan como tela al pasar de estar de pie a ir en la bici."""
from postura import *; import ver,bpy
HOL,BL=1.10,.12   # tela que sobra y lo tiesa que es
c=cargar(); V=c['V'];F=c['F'];W=c['W'];o=c['o'];H=c['H']; n=len(V); L=laplace(F,n)
def peso(f): return W[:,[i for i,k in enumerate(o) if f(k)]].sum(1)
# fraccion a lo largo del brazo y del muslo
def frac(a,b,l):
    p,q=H[a+l]['cabeza'],H[b+l]['cabeza']; d=q-p; return ((V-p)@d)/(d@d)
brazo=peso(lambda k:k.startswith(('upperarm','lowerarm','wrist','finger','metacarpal'))); pierna=peso(lambda k:k.startswith(('upperleg','lowerleg','foot','toe')))
izq=V[:,0]>0
fb=np.where(izq,frac('upperarm01','lowerarm01','.L'),frac('upperarm01','lowerarm01','.R')); fp=np.where(izq,frac('upperleg01','lowerleg01','.L'),frac('upperleg01','lowerleg01','.R'))
lejos=peso(lambda k:k.startswith(('lowerarm','wrist','finger','metacarpal')))
cab=peso(lambda k:k.startswith(('neck02','neck03','head','jaw','oris','levator','special','tongue','temporalis','risorius','orbicularis','oculi','eye')))
cuello=H['neck01']['cabeza']; ncu=uni(H['head']['cabeza']-cuello); hc=(V-cuello)@ncu
z=V[:,2]; tor=(brazo<.5)&(pierna<.5)
en_maillot=(z>.10)&(pierna<.75)&((brazo<.5)|(fb<.95))&(lejos<.6)&(cab<.65)
en_culote=(z<.36)&(brazo<.3)&(fp<.93)&(peso(lambda k:k.startswith(('lowerleg','foot','toe')))<.75)
# cuerpo alisado bajo la ropa
S=V.copy(); cent=np.abs(V[:,0])<.05; entre=cent&(((z<.17)&(z>.02))|((V[:,1]>.02)&(z>-.0)&(z<.25)))
zona=(en_maillot|en_culote)
for i in range(24):   # alisa sin encoger
    S=S+zona[:,None]*(.5 if i%2==0 else -.53)*(L@S-S)
for i in range(45): S=S+entre[:,None]*.6*(L@S-S)
N_=normales(V,F)
for i in range(6):    # que el cuerpo de verdad no asome
    fal=((V-S)*N_).sum(1)-.0008; fal=np.where(zona&~entre,np.maximum(fal,0),0); S=S+N_*fal[:,None]; S=S+zona[:,None]*.25*(L@S-S)
mu=Mush(S,F,8)
def subdividir(X,fr,sub):
    ver.limpiar(); ob=ver.malla('t',X,fr,sub=sub); e=ob.evaluated_get(bpy.context.evaluated_depsgraph_get()); me=e.to_mesh()
    P=np.empty(len(me.vertices)*3,np.float32); me.vertices.foreach_get('co',P); Fq=np.array([list(p.vertices) for p in me.polygons],np.int32); E=np.empty(len(me.edges)*2,np.int32); me.edges.foreach_get('vertices',E)
    return P.reshape(-1,3).astype(float),Fq,E.reshape(-1,2)
def tela(R1,Q1,sel,minimo,maximo,holgura,sub,vueltas,blando,semilla=3,fijo=None):
    fr=[f for f in F if all(sel[v] for v in f)]; us=np.array(sorted({v for f in fr for v in f})); nu=-np.ones(n,int); nu[us]=np.arange(len(us)); fr=[[int(nu[v]) for v in f] for f in fr]
    R0,Fq,E=subdividir(S[us],fr,sub); X=mu(lbs(S,W,H,o,R1,Q1)); X0,_,_=subdividir(X[us],fr,sub)
    m=len(R0); Fl=[list(f) for f in Fq]; N0=normales(X0,Fl)
    # diagonales tambien, para que la tela no se cizalle sola
    D=np.vstack([Fq[:,[0,2]],Fq[:,[1,3]]]); T=np.vstack([E,D]); l0=np.linalg.norm(R0[T[:,0]]-R0[T[:,1]],axis=1)*holgura
    LL=laplace(Fl,m); g=np.bincount(T.ravel(),minlength=m)[:,None]
    rng=np.random.default_rng(semilla); r=rng.normal(size=m)
    for _ in range(3): r=LL@r
    r/=abs(r).max(); x=X0+N0*(minimo+.0012*(1+r))[:,None]
    a,b=T.T
    for it in range(vueltas):
        d=x[b]-x[a]; L_=np.linalg.norm(d,axis=1); e=L_-l0
        k=np.where(e>0,.10,.55)   # estira facil, se resiste a encoger: por eso arruga
        c_=(d/np.maximum(L_,1e-9)[:,None])*(e*k*.5)[:,None]
        dx=np.zeros_like(x)
        for j in range(3): dx[:,j]=np.bincount(a,c_[:,j],m)-np.bincount(b,c_[:,j],m)
        x=x+dx*2.2/g*1.5
        l1=(LL@x)-x; x=x-blando*((LL@l1)-l1)*.5+blando*.08*l1
        q=x-X0; h=(q*N0).sum(1); t=q-h[:,None]*N0; tl=np.linalg.norm(t,axis=1); lim=.010
        t*=np.minimum(1,lim/np.maximum(tl,1e-9))[:,None]*.995
        mx=maximo if np.isscalar(maximo) else maximo(R0)
        h=np.clip(h-.00001,minimo,mx); x=X0+t+h[:,None]*N0
    x=.6*x+.4*(LL@x)
    return R0,x,Fq,(q*N0).sum(1)
def mx(R): # mas suelto en la barriga y la zona lumbar, pegado en hombros y mangas
    z=R[:,2]; return np.interp(z,[.12,.17,.30,.45,.56,.66],[.009,.017,.021,.018,.015,.009])*np.where(abs(R[:,0])>.25,.62,1)
PRENDAS=dict(maillot=(en_maillot,.0050,mx,HOL,2,320,BL),culote=(en_culote,.0022,.0065,1.03,2,260,.2))
tap=((z>.17)&(brazo<.5)&(hc<-.03)&(cab<.5)&(pierna<.99))|((fb<.62)&(brazo>=.5)&(lejos<.3))|((z<=.30)&(brazo<.3)&(fp<.58)&(pierna>=0)&(z>-.35))
tap&=(zona)
def vestir(R1,Q1):
    """{prenda: (reposo, puestas, caras)} con el cuerpo en esa postura"""
    return {n_:tela(R1,Q1,*a)[:3] for n_,a in PRENDAS.items()}
