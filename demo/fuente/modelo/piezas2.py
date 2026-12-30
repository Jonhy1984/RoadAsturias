"""Casco, gafas, cintas, zapatillas. En reposo, ejes Blender; luego siguen al hueso."""
from postura import *
import bpy,bmesh,ver
from mathutils import Vector
from mathutils.bvhtree import BVHTree
CC=np.array([0,-.060,.884])
AX=np.array([.1085,.142,.122])
def radio(d,p=2.25,k=1.,ax=AX):
    a=ax.copy()[None]*np.ones((len(d),1)); a[:,1]=np.where(d[:,1]>0,ax[1]*1.06,ax[1]*.97)
    return k*(np.abs(d/a)**p).sum(1)**(-1/p)
def concha(ax,na=144,nt=60,baja=0.,p=2.25):
    al=np.linspace(0,2*np.pi,na,endpoint=False); V=[]
    # borde: delante alto, encima de la oreja sube, nuca baja
    fr=np.cos(al) # 1 = delante (-y)
    rim=np.interp(fr,[-1,-.75,-.35,.1,.6,1],[-.034,-.032,-.002,.008,.024,.036])-baja
    for t in np.linspace(.03,1,nt):
        lo=np.full(na,-.6);hi=np.full(na,np.pi/2)
        for _ in range(28):
            m=(lo+hi)/2; d=np.stack([np.cos(m)*np.sin(al),-np.cos(m)*np.cos(al),np.sin(m)],1); zz=radio(d,p,1,ax)*d[:,2]; hi=np.where(zz>rim,m,hi); lo=np.where(zz>rim,lo,m)
        el=np.pi/2-(np.pi/2-lo)*t; d=np.stack([np.cos(el)*np.sin(al),-np.cos(el)*np.cos(al),np.sin(el)],1); V.append(d*radio(d,p,1,ax)[:,None])
    V=np.vstack(V); return V,al
def obj(n,V,F):
    m=bpy.data.meshes.new(n); m.from_pydata([tuple(v) for v in V],[],F); bm=bmesh.new(); bm.from_mesh(m); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(m); bm.free(); o=bpy.data.objects.new(n,m); bpy.context.scene.collection.objects.link(o); return o
def aplicar(o):
    d=bpy.context.evaluated_depsgraph_get(); e=o.evaluated_get(d); m=bpy.data.meshes.new_from_object(e); o.modifiers.clear(); o.data=m; return o
def solido(ext,inn,na,nt):
    n=len(ext); V=np.vstack([ext,inn]); F=[]
    for i in range(nt-1):
        for j in range(na): a=i*na+j;b=i*na+(j+1)%na; F+=[[a,a+na,b+na,b],[a+n,b+n,b+na+n,a+na+n]]
    F+=[list(range(na)),[n+j for j in range(na)][::-1]]
    for j in range(na): a=(nt-1)*na+j;b=(nt-1)*na+(j+1)%na; F.append([a,a+n,b+n,b])
    return V,F
def aero(V):   # de la concha lisa al casco: cola corta cortada en seco, lomo central y dos quillas que llevan el aire hacia atras
    V=V.copy(); r=np.linalg.norm(V/AX,axis=1); t=np.clip(V[:,1]/.15,0,1); su=t*t*(3-2*t)
    V[:,1]+=.040*su*np.clip(1-(V[:,2]-.035)**2/.0095,.15,1); V[:,0]*=1-.10*su; V[:,2]-=.010*su*np.clip(V[:,2]/.1,0,1)
    V[:,1]=np.where(V[:,1]>.158,.158+.32*(V[:,1]-.158),V[:,1])
    arriba=np.clip((V[:,2]-.045)/.04,0,1); x=np.abs(V[:,0]); q=.043-.10*np.clip(V[:,1],0,.16)
    alto=.0042*np.exp(-((x-q)/.0065)**2)-.0030*np.exp(-((x-q-.016)/.0095)**2)+.0022*np.exp(-(x/.012)**2)*np.clip((V[:,1]+.02)/.06,0,1)
    d=V/np.linalg.norm(V,axis=1,keepdims=True); return V+d*(alto*arriba)[:,None]
def casco():
    na,nt=192,84; ext,_=concha(AX,na,nt); inn,_=concha(AX-.021,na,nt,baja=-.004)
    V,F=solido(aero(ext),aero(inn),na,nt); o=obj('casco',V+CC,F)
    # pocas tomas: tres delante, dos ranuras a los lados y la salida de atras
    def corte(phi,t0,t1,w0,w1,giro=0.,ex=5):
        th=np.linspace(t0,t1,22); k=np.linspace(0,1,22); ph=phi+giro*k; w=np.interp(k,[0,.5,1],[w0,max(w0,w1)*1.05,w1])
        w=w*np.sqrt(np.clip(1-np.abs(2*k-1)**ex,0.004,1)); L=[]
        for t,p_,ww in zip(th,ph,w):
            c=[]
            for a in np.linspace(0,2*np.pi,14,endpoint=False):
                x=np.sign(np.cos(a))*abs(np.cos(a))**.7*ww; q=p_+x*(1 if np.sin(a)<0 else 1.12); r=1.02+.30*np.sign(np.sin(a))*abs(np.sin(a))**.5
                c.append((np.sin(q)*np.sin(t),-np.cos(t),np.cos(q)*np.sin(t),r))
            L.append(c)
        L=np.array(L).reshape(-1,4); d=L[:,:3]; P=d*(radio(d)*L[:,3])[:,None]; m=14; n=22
        F=[[i*m+j,i*m+(j+1)%m,(i+1)*m+(j+1)%m,(i+1)*m+j] for i in range(n-1) for j in range(m)]+[list(range(m))[::-1],[(n-1)*m+j for j in range(m)]]
        return P+CC,F
    D=np.pi/180; cs=[corte(0,33*D,56*D,.12,.075,ex=3)]
    for s in(-1,1): cs+=[corte(s*27*D,35*D,58*D,.115,.05,-s*.05,3),corte(s*56*D,44*D,66*D,.06,.045,-s*.04,3),corte(s*17*D,132*D,153*D,.05,.085,0,4),corte(s*63*D,96*D,122*D,.026,.034,0,3)]
    VV=[];FF=[];k=0
    for P,f in cs: VV.append(P); FF+=[[i+k for i in q] for q in f]; k+=len(P)
    cu=obj('cortes',np.vstack(VV),FF)
    b=o.modifiers.new('b','BOOLEAN'); b.object=cu; b.operation='DIFFERENCE'; b.solver='EXACT'
    aplicar(o); bpy.data.objects.remove(cu)
    v=o.modifiers.new('v','BEVEL'); v.width=.0019; v.segments=3; v.limit_method='ANGLE'; v.angle_limit=.75; v.harden_normals=False
    aplicar(o)
    # interior oscuro, aro de ajuste
    ext,_=concha(AX-.0135,na,nt,baja=-.006); inn,_=concha(AX-.0200,na,nt,baja=-.006); V,F=solido(aero(ext),aero(inn),na,nt); i=obj('interior',V+CC,F)
    return o,i
def pega(bvh,P,off):
    out=[]
    for p in P:
        co,no,_,_=bvh.find_nearest(Vector(p)); no=np.array(no); out.append(np.array(co)+no*off)
    return np.array(out)
def cintas(bvh):
    import bici; res=[]
    for s in(-1,1):
        for tr in([(s*.098,-.098,.915),(s*.09,-.092,.88),(s*.085,-.088,.845),(s*.080,-.082,.81),(s*.074,-.080,.785)],[(s*.094,-.012,.90),(s*.088,-.022,.865),(s*.085,-.045,.83),(s*.080,-.068,.80),(s*.074,-.080,.785)],[(s*.074,-.080,.785),(s*.055,-.088,.765),(s*.025,-.098,.755),(0,-.100,.752)]):
            C=bici.curva(tr,30); Q=pega(bvh,C,.0024); w=np.linspace(0,1,30)
            if abs(tr[0][2]-.9)<.03: k=np.clip(1-w*4,0,1)[:,None]; Q=Q*(1-k)+C*k
            for _ in range(6): Q[1:-1]=.5*Q[1:-1]+.25*(Q[:-2]+Q[2:])
            bici.PZ.clear()
            lat=np.gradient(Q,axis=0)
            no=[]
            for q in Q: co,n_,_,_=bvh.find_nearest(Vector(q)); no.append(np.array(n_))
            T=lat/np.linalg.norm(lat,axis=1,keepdims=True); V=[]
            for q,t,n_ in zip(Q,T,np.array(no)):
                b=uni(np.cross(t,n_)); n2=np.cross(b,t)
                for u,v in((-1,-1),(1,-1),(1,1),(-1,1)): V.append(q+b*u*.0065+n2*v*.0007)
            m=4; F=[[i*m+j,i*m+(j+1)%m,(i+1)*m+(j+1)%m,(i+1)*m+j] for i in range(29) for j in range(4)]+[[3,2,1,0],[116,117,118,119]]
            res.append((np.array(V),F))
    return res
def gafas():
    nu,nv=61,21; V=[]
    f=lambda x,z:-.1785+13.5*x*x-(z-.873)*.16+3.2*(z-.873)**2*3
    for i in range(nu):
        x=-.071+.142*i/(nu-1); a=abs(x)/.071
        top=.899-.007*a**2-.004*max(0,a-.85)/.15; bot=np.interp(a,[0,.13,.22,.36,.6,.85,1],[.869,.860,.850,.8445,.8455,.857,.872])
        for j in range(nv): z=bot+(top-bot)*j/(nv-1); V.append((x,f(x,z),z))
    V=np.array(V); F=[[i*nv+j,(i+1)*nv+j,(i+1)*nv+j+1,i*nv+j+1] for i in range(nu-1) for j in range(nv-1)]
    N=normales(V,F); n=len(V)
    if N[n//2][1]>0: N=-N
    W=V-N*.0022; bo=[i*nv for i in range(nu)]+[(nu-1)*nv+j for j in range(1,nv)]+[i*nv+nv-1 for i in range(nu-2,-1,-1)]+[j for j in range(nv-2,0,-1)]
    FF=F+[[a+n for a in q[::-1]] for q in F]+[[a,bo[(k+1)%len(bo)],bo[(k+1)%len(bo)]+n,a+n] for k,a in enumerate(bo)]
    lente=(np.vstack([V+N*.0002,W]),FF)
    import bici; bici.PZ.clear(); g=lambda P:[(p[0],p[2],-p[1]) for p in P]
    sup=[V[i*nv+nv-1]-N[i*nv+nv-1]*.001 for i in range(0,nu,3)]
    bici.barrido('g','montura',np.array(g(sup)),[.0030]*2,[.0024]*2,n=21,lados=12,lateral=(0,0,1),exp=3)
    for s in(-1,1): bici.barrido('g','montura',g([(s*.0705,-.112,.889),(s*.079,-.103,.889),(s*.0862,-.085,.888),(s*.0895,-.05,.8875),(s*.0890,-.018,.884),(s*.086,-.002,.876)]),[.0016]*2,[.0055,.0052,.0045,.0035,.0028],n=30,lados=14,exp=3,redonda=.004)
    bici.barrido('g','montura',g([(-.012,-.166,.860),(0,-.170,.872),(.012,-.166,.860)]),[.003]*2,[.003]*2,n=14,lados=10)
    mon=[(np.c_[p['V'][:,0],-p['V'][:,2],p['V'][:,1]],p['F']) for p in bici.PZ]; bici.PZ.clear()
    return lente,mon
def zapato(lado):
    """En ejes del pie izquierdo local (tobillo en 0, punta hacia -y). Devuelve [(mat,V,F)]"""
    ys=np.array([-.2135,-.209,-.200,-.185,-.165,-.140,-.115,-.09,-.065,-.045,-.025,-.005,.02,.045,.062,.070,.0735])
    xi=np.array([-.020,-.034,-.046,-.055,-.0600,-.0605,-.0570,-.0500,-.0440,-.0400,-.0375,-.036,-.0345,-.0310,-.0240,-.0150,-.006])
    xo=np.array([-.004,.010,.022,.034,.0425,.0465,.0480,.0475,.0460,.0450,.0440,.0430,.0410,.0360,.0280,.0180,.010])
    zb=np.array([-.062,-.066,-.071,-.075,-.077,-.077,-.0755,-.073,-.071,-.070,-.070,-.071,-.073,-.074,-.072,-.068,-.060])
    zt=np.array([-.052,-.044,-.037,-.030,-.0225,-.013,-.001,.0125,.0245,.0285,.024,.016,.012,.017,.021,.020,.006])
    n=70; k=np.linspace(0,1,n); s=np.r_[0,np.cumsum(np.hypot(np.diff(ys),np.diff(zt)*.5))]; s/=s[-1]; I=lambda a:np.interp(k,s,a)
    def suav(a): 
        a=a.copy()
        for _ in range(4): a[1:-1]=.5*a[1:-1]+.25*(a[:-2]+a[2:])
        return a
    Y,A,B_,Zb,Zt=[suav(I(a)) for a in(ys,xi,xo,zb,zt)]; m=48; th=np.linspace(0,2*np.pi,m,endpoint=False); V=[]
    for y,a,b,q,t in zip(Y,A,B_,Zb,Zt):
        c,sn=np.cos(th),np.sin(th); ex=np.where(sn>0,.92,.42); x=(a+b)/2+(b-a)/2*np.sign(c)*abs(c)**np.where(sn>0,.95,.55); zz=q+(t-q)*np.where(sn>0,.34+.66*abs(sn)**ex,.34-.34*abs(sn)**ex)
        est=np.where(sn>0,1-.30*np.clip((zz-(q+.045))/.05,0,1),1); x=(a+b)/2+(x-(a+b)/2)*est; V.append(np.stack([x,np.full(m,y),zz],1))
    V=np.vstack(V); F=[[i*m+j,i*m+(j+1)%m,(i+1)*m+(j+1)%m,(i+1)*m+j] for i in range(n-1) for j in range(m)]+[list(range(m))[::-1],[(n-1)*m+j for j in range(m)]]
    V[:,0]*=1; out=[('zapato',V,F)]
    # suela de carbono
    P=[];mm=30
    for y,a,b,q in zip(Y,A,B_,Zb):
        for j in range(mm):
            t=2*np.pi*j/mm; P.append(((a+b)/2+(b-a+.003)/2*np.sign(np.cos(t))*abs(np.cos(t))**.4,y*1.004,q+.0035+.0062*np.sign(np.sin(t))*abs(np.sin(t))**.5-.002))
    Fs=[[i*mm+j,i*mm+(j+1)%mm,(i+1)*mm+(j+1)%mm,(i+1)*mm+j] for i in range(n-1) for j in range(mm)]+[list(range(mm))[::-1],[(n-1)*mm+j for j in range(mm)]]; out.append(('suela',np.array(P),Fs))
    import bici; bici.PZ.clear(); g=lambda P:[(p[0],p[2],-p[1]) for p in P]
    bici.barrido('z','cala',g([(-.006,-.185,-.082),(-.006,-.110,-.081)]),[.024,.031,.029],[.0045]*3,n=8,exp=5,redonda=.004)
    zt_=lambda y:np.interp(y,Y,Zt)
    for y in(-.098,-.052):
        z=zt_(y); no=np.array([.55,-.28,.80]); no/=np.linalg.norm(no); c=np.array([.0195,y,z-.0045]); bici.cil('z','negro',*g([c,c+no*.0075]),.0098,28,.0092); bici.cil('z','aluminio',*g([c+no*.0074,c+no*.0083]),.0062,24)
        for dy in(-.008,.006): 
            pt=[(x,y+dy+.0*x,zt_(y+dy)-.0+.0006-6.5*(x+.008)**2) for x in(-.028,-.018,-.006,.006,.017)]; bici.barrido('z','cable',g(pt),[.0009]*2,[.0009]*2,n=16,lados=7,lateral=(0,0,1))
    out+=[(p['m'],np.c_[p['V'][:,0],-p['V'][:,2],p['V'][:,1]],p['F']) for p in bici.PZ]; bici.PZ.clear()
    if lado<0: out=[(a,v*np.array([-1,1,1]),[f[::-1] for f in ff]) for a,v,ff in out]
    return out
