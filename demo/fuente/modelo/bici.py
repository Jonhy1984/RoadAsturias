"""Bici de carretera original, en ejes del juego (x izquierda, y arriba, z delante), metros. Cada pieza: (nombre, material, V, F, N o None)."""
import numpy as np
A=np.array
def uni(v): return v/np.linalg.norm(v)
PZ=[]
def pon(grupo,mat,V,F,suave=40): PZ.append(dict(g=grupo,m=mat,V=np.asarray(V,float),F=[list(map(int,f)) for f in F],s=suave))
def curva(P,n,cerrada=False):
    """Catmull-Rom centripeta remuestreada por longitud"""
    P=np.asarray(P,float)
    if len(P)==2: return P[0]+(P[1]-P[0])*np.linspace(0,1,n)[:,None]
    Q=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]); out=[]
    for i in range(len(P)-1):
        a,b,c,d=Q[i:i+4]; t=np.linspace(0,1,24,endpoint=i==len(P)-2)[:,None]
        out.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t**2+(-a+3*b-3*c+d)*t**3))
    C=np.vstack(out); s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))]
    return np.stack([np.interp(np.linspace(0,s[-1],n),s,C[:,k]) for k in range(3)],1)
def barrido(grupo,mat,P,ancho,alto,n=24,lados=28,lateral=(1,0,0),exp=2.,tapas=True,cola=0.,redonda=0.):
    """ancho = semieje lateral; alto = semieje perpendicular. cola: afila la parte de atras (perfil de ala)"""
    C=curva(P,n) if len(P)<n else np.asarray(P,float); n=len(C)
    f=lambda x: np.interp(np.linspace(0,1,n),np.linspace(0,1,len(np.atleast_1d(x))),np.atleast_1d(x)) if np.ndim(x) else np.full(n,x)
    aw,al,ex,co=f(ancho),f(alto),f(exp),f(cola)
    if redonda:
        L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))]; k=np.minimum(np.clip(L/redonda,0,1),np.clip((L[-1]-L)/redonda,0,1)); k=np.sqrt(1-(1-k)**2); k=np.maximum(k,.02); aw,al=aw*k,al*k
    T=np.gradient(C,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True); V=[]
    lat=np.asarray(lateral,float); th=np.linspace(0,2*np.pi,lados,endpoint=False)
    for i in range(n):
        x=uni(lat-T[i]*(lat@T[i])); y=np.cross(T[i],x); c,s=np.cos(th),np.sin(th); e=2/ex[i]
        px=np.sign(c)*abs(c)**e*aw[i]; py=np.sign(s)*abs(s)**e*al[i]; px=px*(1-co[i]*np.clip(-py/al[i],0,1)**1.5) if al[i]>0 else px
        V.append(C[i]+px[:,None]*x+py[:,None]*y)
        lat=x if len(P)>2 and lateral=='libre' else lat
    V=np.vstack(V); F=[]
    for i in range(n-1):
        for j in range(lados): a=i*lados+j; b=i*lados+(j+1)%lados; F.append([a,b,b+lados,a+lados])
    if tapas: F+= [list(range(lados))[::-1],[ (n-1)*lados+j for j in range(lados)]]
    pon(grupo,mat,V,F)
def revol(grupo,mat,perfil,centro=(0,0,0),eje='x',n=96,cerrado=False,suave=40,ang=None):
    """perfil: [(x, radio)] alrededor del eje x"""
    p=np.asarray(perfil,float); th=np.linspace(0,2*np.pi,n,endpoint=False); m=len(p); V=[]
    for a in th: V.append(np.stack([p[:,0],np.cos(a)*p[:,1],np.sin(a)*p[:,1]],1))
    V=np.vstack(V)+A(centro); F=[]
    for i in range(n):
        for j in range(m if cerrado else m-1):
            k=(i+1)%n; j2=(j+1)%m; F.append([i*m+j,k*m+j,k*m+j2,i*m+j2])
    pon(grupo,mat,V,F,suave)
def cil(grupo,mat,a,b,r,n=16,r2=None):
    a,b=A(a,float),A(b,float); d=b-a; lat=(1,0,0) if abs(uni(d)[0])<.9 else (0,1,0); barrido(grupo,mat,[a,b],[r,r2 or r],[r,r2 or r],n=2,lados=n,lateral=lat)
def placa(grupo,mat,contorno,x0,x1,agujeros=(),suave=30):
    """contorno en (y,z) extruido en x; agujeros con triangulacion de Blender"""
    from mathutils.geometry import tessellate_polygon
    from mathutils import Vector
    lazos=[np.asarray(contorno,float)]+[np.asarray(h,float) for h in agujeros]
    t=tessellate_polygon([[Vector((0,*q)) for q in l] for l in lazos]); P=np.vstack(lazos); n=len(P)
    V=np.vstack([np.c_[np.full(n,x0),P],np.c_[np.full(n,x1),P]]); F=[]
    for f in t:
        f=list(f); a=P[f]; ar=(a[1,0]-a[0,0])*(a[2,1]-a[0,1])-(a[1,1]-a[0,1])*(a[2,0]-a[0,0])
        if ar<0: f=f[::-1]
        F.append([k+n for k in f]); F.append(f[::-1])
    k=0
    for h,l in enumerate(lazos):
        m=len(l); ar=np.sum(l[:,0]*np.roll(l[:,1],-1)-np.roll(l[:,0],-1)*l[:,1])
        for j in range(m):
            a=k+j;b=k+(j+1)%m
            pos=(ar>0)==(h==0)
            F.append([a,b,b+n,a+n] if pos else [b,a,a+n,b+n])
        k+=m
    pon(grupo,mat,V,F,suave)
circ=lambda r,n=24,c=(0,0),a0=0: [(c[0]+r*np.cos(a0+t),c[1]+r*np.sin(a0+t)) for t in np.linspace(0,2*np.pi,n,endpoint=False)]
def dientes(radio,z,alto=.0042):
    out=[]
    for i in range(z):
        for k,h in ((-.32,0),(-.13,1),(.13,1),(.32,0)): t=2*np.pi*(i+k)/z; r=radio-.0022+h*alto; out.append((r*np.cos(t),r*np.sin(t)))
    return out
BB=A([0,.27,0]); ET=A([0,.34,-.408]); ED=A([0,.34,.587])
def rueda(g,trasera):
    R=.34; r=.0138
    th=np.linspace(-.72*np.pi,.72*np.pi,22); revol(g,'goma',[(np.sin(t)*r,R-r+np.cos(t)*r) for t in th],n=160)
    y=lambda d:R-.0245-d
    per=[(.0128,R-.0205),(.0142,y(.006)),(.0146,y(.016)),(.0138,y(.028)),(.0112,y(.040)),(.0072,y(.0475)),(0,y(.0505))]; per=per+[(-a,b) for a,b in per[-2::-1]]
    revol(g,'carbono_mate',per,n=160)
    # vinilo original en la llanta
    ancho=.021 if trasera else .021
    # buje
    ap=.026 if not trasera else .024
    revol(g,'negro',[(-.047,.0085),(-.044,.0125),(-ap-.004,.014),(-ap-.002,.024),(-ap+.002,.024),(-ap+.004,.0125),(0,.0115),(ap-.004,.0125),(ap-.002,.024),(ap+.002,.024),(ap+.004,.014),(.044,.0125),(.047,.0085)],n=40)
    nr=24
    for i in range(nr):
        l=1 if i%2 else -1; a=2*np.pi*i/nr; cr=(1 if (i//2)%2 else -1)*.62
        p=A([l*ap,.0225*np.cos(a+cr),.0225*np.sin(a+cr)]); q=A([l*.0015,.268*np.cos(a),.268*np.sin(a)])
        d=q-p; barrido(g,'acero',[p,q],[.0011,.0011],[.00055,.00055],n=2,lados=6,lateral=(1,0,0),tapas=False)
        cil(g,'aluminio',q-uni(d)*.013,q,.0018,6)
    # disco (izquierda) con ventanas
    x=.0365; vent=[]
    for i in range(30):
        a=2*np.pi*i/30
        for rr,da in ((.0605,0),(.0665,.07),(.0725,.14)): vent.append([(rr*np.cos(a+da)+.0021*np.cos(t),rr*np.sin(a+da)+.0021*np.sin(t)) for t in np.linspace(0,2*np.pi,8,endpoint=False)])
    on=[((.0785+.0009*np.cos(12*t))*np.cos(t),(.0785+.0009*np.cos(12*t))*np.sin(t)) for t in np.linspace(0,2*np.pi,144,endpoint=False)]
    placa(g,'acero',on,x-.0009,x+.0009,vent+[circ(.0545,60)])
    for i in range(6):
        a=2*np.pi*i/6; f=lambda r,t:(r*np.cos(t),r*np.sin(t)); placa(g,'negro',[f(.018,a-.22),f(.056,a+.33),f(.056,a+.50),f(.018,a+.22)],x-.0012,x+.0012)
    revol(g,'negro',[(x-.004,.0),(x-.004,.021),(x+.003,.021),(x+.003,.0)],n=32,suave=20)
    if trasera:
        z=[11,12,13,14,15,16,17,19,21,24,27,30]
        for i,k in enumerate(z):
            rr=k*.0127/2/np.pi; xx=-.0475+.0+i*.00375*-1+.0; xx=-.0505+i*.00355
            h=[]
            if k>18: h=[[ (q[0],q[1]) for q in circ(rr*.13,8,(rr*.66*np.cos(a),rr*.66*np.sin(a)))] for a in np.linspace(0,2*np.pi,7,endpoint=False)]
            placa(g,'acero',dientes(rr,k),xx-.0008,xx+.0008,h)
def bielas():
    g='bielas'
    R=52*.0127/2/np.pi; r2=36*.0127/2/np.pi
    def vent(ra,rb,n=4,hueco=.36,off=0): 
        v=[]
        for i in range(n):
            a0=2*np.pi*i/n+hueco+off; a1=2*np.pi*(i+1)/n-hueco+off; t=np.linspace(a0,a1,14); v.append([(rb*np.cos(k),rb*np.sin(k)) for k in t]+[(ra*np.cos(k),ra*np.sin(k)) for k in t[::-1]])
        return v
    placa(g,'negro',dientes(R,52),-.0485,-.0455,vent(.066,.092))
    revol(g,'acero',[(-.0486,R-.0065),(-.0489,R-.004),(-.0486,R-.0035)],n=104)
    placa(g,'acero',dientes(r2,36),-.0405,-.0385,[circ(.055,48)])
    for i in range(4): # arana
        a=2*np.pi*i/4+.0; f=lambda r,t:(r*np.cos(t),r*np.sin(t)); placa(g,'negro',[f(.012,a-.6),f(.055,a-.22),f(.072,a-.17),f(.072,a+.17),f(.055,a+.22),f(.012,a+.6)],-.053,-.046)
        c=f(.063,a); cil(g,'acero',(-.0545,c[0],c[1]),(-.044,c[0],c[1]),.0042,10)
    for l in(-1,1):
        s=1 if l<0 else -1   # derecha arriba con angulo 0
        barrido(g,'carbono',[(l*.0585,0,0),(l*.062,s*.045,0),(l*.0665,s*.11,0),(l*.0685,s*.1725,0)],[.0085,.0078,.0068,.0062],[.0185,.0165,.0135,.0125],n=26,lateral=(1,0,0),exp=3,redonda=.012)
        cil(g,'aluminio',(l*.0655,0,0),(l*.0695,0,0),.0105,24); cil(g,'negro',(l*.0668,s*.1725,0),(l*.0765,s*.1725,0),.0078,20)
        # pedal: cuerpo y eje
        P=A([l*.126,s*.1725,0]); cil('pedal'+('I' if l>0 else 'D'),'acero',(l*.074,0,0),(l*.098,0,0),.0062,16)
        gp='pedal'+('I' if l>0 else 'D')
        barrido(gp,'negro',[(l*.097,0,0),(l*.152,0,0)],[.016,.013],[.0085,.0075],n=10,lateral=(0,0,1),exp=3,redonda=.004)
        placa(gp,'negro',[(-.004,-.036),(.006,-.036),(.0085,-.018),(.0085,.022),(.004,.046),(-.004,.04),(-.0085,.01),(-.0085,-.022)],l*.100 if l>0 else l*.150,l*.150 if l>0 else l*.100)
def cadena():
    g='cuadro'; x=-.0435; R=52*.0127/2/np.pi; r=15*.0127/2/np.pi; j=11*.0127/2/np.pi
    c1=(BB[1],BB[2]); c2=(ET[1],ET[2]); j1=(.258,-.392); j2=(.186,-.357)
    # tangentes: recorrido plato(arriba)->pinon(arriba)->alrededor->polea1->polea2->plato(abajo)
    def tang(a,ra,b,rb,lado):   # tangente exterior, puntos del lado indicado
        a,b=A(a),A(b); d=b-a; L=np.linalg.norm(d); an=np.arctan2(d[1],d[0]); be=np.arccos(np.clip((ra-rb)/L,-1,1)); t=an+lado*be
        return a+ra*A([np.cos(t),np.sin(t)]),b+rb*A([np.cos(t),np.sin(t)])
    def cruz(a,ra,b,rb,lado):
        a,b=A(a),A(b); d=b-a; L=np.linalg.norm(d); an=np.arctan2(d[1],d[0]); be=np.arccos(np.clip((ra+rb)/L,-1,1)); t=an+lado*be
        return a+ra*A([np.cos(t),np.sin(t)]),b-rb*A([np.cos(t),np.sin(t)])
    mejor=None
    def arco(c,r,p,q,s):
        a0=np.arctan2(*(p-A(c))[::-1]); a1=np.arctan2(*(q-A(c))[::-1])
        if s>0:
            while a1<a0: a1+=2*np.pi
        else:
            while a1>a0: a1-=2*np.pi
        return [A(c)+r*A([np.cos(t),np.sin(t)]) for t in np.linspace(a0,a1,max(3,int(abs(a1-a0)*r/.003)))]
    # plano (y,z); la cadena va de arriba del plato hacia atras (z-)
    p1,p2=max((tang(c1,R,c2,r,s) for s in(1,-1)),key=lambda u:u[0][0])
    p3,p4=min((tang(c2,r,j1,j,s) if 0 else cruz(c2,r,j1,j,s) for s in(1,-1)),key=lambda u:-(-u[0][1]))   # sale por detras (z menor)
    p5,p6=max((cruz(j1,j,j2,j,s) for s in(1,-1)),key=lambda u:u[0][1])
    p7,p8=min((tang(j2,j,c1,R,s) for s in(1,-1)),key=lambda u:u[1][0])
    lin=lambda a,b:[a+(b-a)*t for t in np.linspace(0,1,max(2,int(np.linalg.norm(b-a)/.004)))]
    C=lin(p1,p2)+arco(c2,r,p2,p3,1)+lin(p3,p4)+arco(j1,j,p4,p5,-1)+lin(p5,p6)+arco(j2,j,p6,p7,1)+lin(p7,p8)+arco(c1,R,p8,p1,1)
    C=np.array(C); s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))]; n=int(round(s[-1]/.0127)); n+=n%2
    q=np.stack([np.interp(np.linspace(0,s[-1],n,endpoint=False),s,C[:,k]) for k in(0,1)],1)
    for i in range(n):
        a,b=q[i],q[(i+1)%n]; d=uni(b-a); m=A([-d[1],d[0]]); w=.0038
        con=[]
        for cc,sg in((b,1),(a,-1)):
            for t in np.linspace(-1.25,1.25,6): con.append(cc+w*(np.cos(t)*d*sg+np.sin(t)*m*sg))
        med=[(a+b)/2+m*w*.62,(a+b)/2-m*w*.62]; con=con[:6]+[med[0]]+con[6:]+[med[1]]
        e=.0034 if i%2 else .0024
        for l in(-1,1): placa(g,'cadena',con,x+l*e-.0004,x+l*e+.0004,suave=20)
        cil(g,'acero',(x-.0041,*a),(x+.0041,*a),.0017,8); cil(g,'cadena',(x-.0022,*a),(x+.0022,*a),.0036,10)
    for c in(j1,j2): placa(g,'negro',[(c[0]+u,c[1]+v) for u,v in dientes(j,11,.0035)],x-.001,x+.001); cil(g,'acero',(x-.008,*c),(x+.008,*c),.0045,14)
    for l in(-.006,.006):
        a,b=A(j1),A(j2); d=uni(b-a); m=A([-d[1],d[0]]); con=[a-d*.016+m*.006,a-d*.016-m*.006,a-m*.014,(a+b)/2-m*.008,b-m*.013,b+d*.014,b+m*.013,(a+b)/2+m*.004,a+m*.013]; placa(g,'carbono_mate',con,x+l-.001,x+l+.001)
    # cuerpo del cambio
    barrido(g,'negro',[(-.058,.322,-.418),(-.066,.300,-.430),(-.064,.272,-.415),(-.052,.258,-.395)],[.011,.014,.013,.008],[.013,.017,.016,.012],n=18,exp=3,redonda=.008)
    barrido(g,'negro',[(-.055,.345,-.412),(-.060,.318,-.424)],[.006,.006],[.012,.010],n=8,exp=3,redonda=.005)
def cuadro():
    g='cuadro'; C='carbono'
    HT=A([0,.838,.383]);HB=A([0,.690,.428])
    barrido(g,C,[HT,(HT+HB)/2,HB],[.0205,.0215,.0245],[.031,.030,.033],n=18,cola=.0,exp=2.3)
    barrido(g,C,[(0,.806,.398),(0,.785,.25),(0,.762,.05),(0,.744,-.130)],[.021,.0175,.0155,.0165],[.024,.0175,.0155,.018],n=30,exp=2.6)
    barrido(g,C,[(0,.722,.420),(0,.60,.315),(0,.42,.140),(0,.285,.012)],[.0245,.0235,.0255,.033],[.034,.030,.0295,.030],n=34,exp=2.7)
    barrido(g,C,[(0,.275,-.002),(0,.45,-.056),(0,.62,-.104),(0,.768,-.148)],[.030,.0185,.0155,.0165],[.026,.0255,.024,.025],n=34,exp=2.4)
    barrido(g,C,[(-.038,.27,0),(.038,.27,0)],[.0265,.0265],[.0265,.0265],n=12,lateral=(0,1,0),redonda=.004)
    for l in(-1,1): revol(g,'negro',[(l*.038,.0215),(l*.0435,.0215),(l*.0445,.018),(l*.0445,.012)][::l],centro=BB,n=40)
    # tija y rail
    barrido(g,'carbono_mate',[(0,.755,-.146),(0,.85,-.1735),(0,.928,-.197)],[.0125,.012,.012],[.0225,.0215,.0205],n=16,cola=.35)
    barrido(g,'negro',[(0,.918,-.194),(0,.944,-.204)],[.018,.024],[.016,.02],n=8,exp=4,redonda=.006)
    for l in(-1,1):
        barrido(g,'acero',[(l*.018,.957,-.075),(l*.021,.947,-.115),(l*.022,.945,-.17),(l*.022,.945,-.235),(l*.030,.958,-.30)],[.0034]*2,[.0034]*2,n=30,lados=10)
        barrido(g,'negro',[(l*.022,.945,-.185),(l*.022,.945,-.225)],[.007]*2,[.007]*2,n=8,exp=4,redonda=.003)
        # vainas y tirantes
        barrido(g,C,[(l*.033,.268,-.020),(l*.040,.283,-.13),(l*.052,.313,-.28),(l*.0635,.336,-.392)],[.0125,.0095,.0095,.0085],[.021,.0155,.0145,.0165],n=26,exp=2.8,redonda=.01)
        barrido(g,C,[(l*.010,.640,-.108),(l*.027,.622,-.128),(l*.042,.54,-.215),(l*.055,.43,-.325),(l*.0625,.350,-.404)],[.0085,.0078,.0070,.0070,.0075],[.017,.0135,.0118,.0122,.0145],n=30,exp=2.6,redonda=.01)
        # puntera
        placa(g,C,[(q[0]*1+.34,q[1]-.405) for q in circ(.0195,22)],*sorted((l*.057,l*.066)))
        cil(g,'aluminio',(l*.05,*ET[1:]),(l*.0685,*ET[1:]),.0082,20)
        # horquilla
        barrido('direccion',C,[(l*.012,.692,.430),(l*.030,.672,.437),(l*.0475,.60,.462),(l*.0535,.48,.512),(l*.0555,.345,.583)],[.0135,.0125,.0095,.0085,.0085],[.030,.029,.0255,.0205,.0125],n=36,exp=2.4,cola=.25,redonda=.008)
        cil('direccion','aluminio',(l*.048,*ED[1:]),(l*.0625,*ED[1:]),.0082,20)
    # corona, direccion y espaciadores
    barrido('direccion',C,[(0,.700,.4255),(0,.665,.437)],[.0255,.022],[.034,.031],n=8,exp=2.3,redonda=.008)
    d=uni(HT-HB)
    for a,b,m in((.0015,.006,'aluminio'),(.007,.017,C),(.018,.026,C)): barrido('direccion',m,[HT+d*a,HT+d*b],[.0195]*2,[.026]*2,n=3,exp=2.3)
    # potencia y manillar integrados
    barrido('direccion',C,[(0,.866,.362),(0,.8735,.385),(0,.880,.43),(0,.884,.470),(0,.884,.496)],[.0195,.021,.0225,.029,.036],[.019,.0195,.0165,.0125,.0105],n=26,exp=2.8,redonda=.012)
    for l in(-1,1):
        P=[(0,.884,.488),(l*.05,.885,.487),(l*.105,.885,.484),(l*.150,.883,.487),(l*.180,.880,.503),(l*.194,.877,.532),(l*.198,.866,.562),(l*.201,.842,.578),(l*.204,.808,.574),(l*.207,.777,.552),(l*.209,.759,.520),(l*.210,.753,.468)]
        Cc=curva(P,90); L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(Cc,axis=0),axis=1))]; L/=L[-1]
        w=np.interp(L,[0,.3,.42,.5,1],[.0195,.019,.0135,.0122,.0122]); h=np.interp(L,[0,.3,.42,.5,1],[.0085,.0085,.011,.0122,.0122])
        # lateral va girando: arriba es z; en la curva, x
        k=90; T=np.gradient(Cc,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True); lados=24; th=np.linspace(0,2*np.pi,lados,endpoint=False); V=[]
        up=A([0,1.,0])
        for i in range(k):
            y=up-T[i]*(up@T[i]); y=uni(y); up=y; z=np.cross(T[i],y); V.append(Cc[i]+np.cos(th)[:,None]*z*w[i]+np.sin(th)[:,None]*y*h[i])
        V=np.array(V); cor=int(k*.44)
        for a,b,m in((0,cor+1,C),(cor,k,'cinta')):
            VV=V[a:b].copy()
            if m=='cinta': 
                ce=Cc[a:b][:,None]; paso=(L[a:b]*26%1)[:,None,None]; VV=ce+(VV-ce)*(1.13+.035*paso)
            n=len(VV); F=[[i*lados+j,i*lados+(j+1)%lados,(i+1)*lados+(j+1)%lados,(i+1)*lados+j] for i in range(n-1) for j in range(lados)]
            F+=[list(range(lados))[::-1],[(n-1)*lados+j for j in range(lados)]]
            if l<0: pass
            pon('direccion',m,VV.reshape(-1,3),F)
        cil('direccion','negro',(l*.210,.753,.470),(l*.210,.7528,.4645),.0125,20)
        # goma y maneta
        barrido('direccion','goma_maneta',[(l*.1965,.868,.545),(l*.1985,.879,.575),(l*.200,.886,.610),(l*.201,.897,.640),(l*.202,.915,.654),(l*.2025,.924,.655)],[.0140,.0150,.0148,.0140,.0125,.010],[.017,.0185,.018,.017,.0145,.010],n=40,exp=2.5,redonda=.010)
        barrido('direccion','negro',[(l*.2015,.893,.652),(l*.204,.868,.667),(l*.2085,.832,.661),(l*.2135,.800,.640),(l*.217,.778,.634)],[.0085,.0095,.0088,.0078,.0065],[.0075,.0045,.0038,.0034,.003],n=30,exp=2.6,redonda=.007)
        barrido('direccion','negro',[(l*.199,.878,.632),(l*.2015,.846,.632),(l*.205,.822,.626)],[.0065,.008,.006],[.004,.003,.0025],n=16,redonda=.006)
    # ciclocomputador
    barrido('direccion','negro',[(0,.888,.502),(0,.897,.535),(0,.900,.56)],[.012,.012,.02],[.004]*3,n=14,exp=4,redonda=.004)
    barrido('direccion','negro',[(0,.9035,.545),(0,.9095,.638)],[.0265]*2,[.008]*2,n=16,exp=5,redonda=.006)
    barrido('direccion','pantalla',[(0,.9118,.556),(0,.9168,.629)],[.0215]*2,[.0012]*2,n=3,exp=9)
    # latiguillos: del manillar al cuadro y a la pinza trasera
    barrido('direccion','cable',[(.0465,.645,.450),(.051,.56,.482),(.0545,.47,.508),(.052,.40,.535)],[.0023]*2,[.0023]*2,n=30,lados=8)
    barrido(g,'cable',[(.045,.300,-.215),(.047,.322,-.262),(.043,.352,-.300),(.040,.363,-.322)],[.0023]*2,[.0023]*2,n=24,lados=8)
    barrido(g,'cable',[(-.0635,.330,-.375),(-.069,.318,-.402),(-.070,.300,-.418)],[.002]*2,[.002]*2,n=16,lados=8)
    # pinzas de freno
    for gg,a,b in((g,(.040,.352,-.335),(.041,.318,-.318)),('direccion',(.044,.418,.522),(.043,.372,.518))):
        barrido(gg,'negro',[a,b],[.0135]*2,[.0135]*2,n=14,exp=4,redonda=.007); cil(gg,'aluminio',(a[0]+.012,(a[1]+b[1])/2,(a[2]+b[2])/2),(a[0]+.0155,(a[1]+b[1])/2,(a[2]+b[2])/2),.0085,18)
    # desviador
    barrido(g,'negro',[(-.030,.392,-.052),(-.040,.386,-.050)],[.013]*2,[.017]*2,n=8,lateral=(0,1,0),exp=3,redonda=.004)
    for xx in(-.0525,-.0385): 
        t=np.linspace(1.75,2.35,12); R=.110; con=[(BB[1]+np.sin(k)*R*1.0,np.cos(k)*R) for k in t]+[(BB[1]+np.sin(k)*(R+.017),np.cos(k)*(R+.017)) for k in t[::-1]]; placa(g,'aluminio',con,xx-.0009,xx+.0009)
    # bidones y portabidones
    for a,b,col in((A([0,.415,.070]),A([0,.560,.212]),'bidon'),(A([0,.385,-.004]),A([0,.560,-.060]),'bidon')):
        d=uni(b-a); lat=A([1.,0,0]); m=np.cross(d,lat); 
        if (m@A([0,1,0]))<0 and col: m=-m
        off=m*.057 if b[2]>.1 else A([0,.012,.057])
        a2,b2=a+off,a+off+d*.150
        PP=[a2+d*t for t in(0,.004,.02,.075,.085,.095,.128,.140,.147,.150)]; Rr=[.030,.0355,.0365,.0365,.0335,.0365,.0365,.033,.026,.024]
        barrido(g,col,np.array(PP),Rr,Rr,n=10,lados=36)
        q=a2+d*.150; barrido(g,'negro',np.array([q+d*t for t in(-.001,.002,.011,.013,.016,.019,.034,.037)]),[.026,.0275,.0275,.025,.012,.0095,.0095,.006],[.026,.0275,.0275,.025,.012,.0095,.0095,.006],n=8,lados=30)
        for l in(-1,1):
            barrido(g,'carbono_mate',[a2-off*.72+d*.045+lat*l*.006,a2+d*.050+lat*l*.0385-off*.10,a2+d*.085+lat*l*.036+off*.24,a2+d*.112+lat*l*.012+off*.63],[.0018]*2,[.008,.0075,.007,.006],n=24,lados=14,exp=3,lateral=tuple(lat*.7+m*.3),redonda=.006)
        barrido(g,'carbono_mate',[a2-off*.70+d*.02,a2-off*.70+d*.12],[.010]*2,[.003]*2,n=8,exp=4,redonda=.005)
def sillin():
    n=40; V=[];F=[]; m=36
    for i in range(n):
        t=i/(n-1); z=-.063-t*.262
        w=np.interp(t,[0,.04,.2,.45,.62,.78,.9,.97,1],[.006,.0165,.0205,.030,.051,.0705,.0715,.056,.030]); yt=.987+np.interp(t,[0,.05,.3,.6,.85,1],[-.010,-.003,-.004,-.004,.003,.004]); gr=np.interp(t,[0,.1,.5,1],[.010,.019,.024,.022])
        for j in range(m):
            a=2*np.pi*j/m; c,s=np.cos(a),np.sin(a); x=np.sign(c)*abs(c)**.75*w; y=(abs(s)**.7*.006 if s>0 else -abs(s)**.8*gr)
            can=np.exp(-(x/.011)**2)*np.interp(t,[0,.22,.35,.85,.95],[0,0,1,1,0])*.012 if s>0 else 0
            V.append((x,yt+y-can-.022*(abs(x)/.0715)**2.2*.45,z))
    for i in range(n-1):
        for j in range(m): a=i*m+j;b=i*m+(j+1)%m; F.append([a,a+m,b+m,b])
    F+=[list(range(m)),[(n-1)*m+j for j in range(m)][::-1]]
    pon('cuadro','sillin',V,F)
def todo():
    PZ.clear(); rueda('rueda_d',False); rueda('rueda_t',True); bielas(); cadena(); cuadro(); sillin(); return PZ
SITIO={'rueda_d':ED,'rueda_t':ET,'bielas':BB}
def montada(fase,giro_ruedas=0.):
    """Devuelve las piezas en su sitio para una fase de biela."""
    out=[]
    for p in todo():
        V=p['V'].copy(); g=p['g']
        def gx(V,a): c,s=np.cos(a),np.sin(a); return np.c_[V[:,0],c*V[:,1]-s*V[:,2],s*V[:,1]+c*V[:,2]]
        if g=='bielas': V=gx(V,fase)+BB
        elif g in('pedalI','pedalD'):
            f=fase+(np.pi if g=='pedalI' else 0); V=gx(V,.13-.17*np.sin(f-.35))+BB+A([0,np.cos(f)*.1725,np.sin(f)*.1725])
        elif g in SITIO: V=gx(V,giro_ruedas)+SITIO[g]
        out.append(dict(p,V=V))
    return out
