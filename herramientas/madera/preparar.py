# Monta los datos de los 2 km finales de La Madera: madera/madera.json, madera.bin, suelo.jpg (de cerca, sin copas) y monte.jpg (de lejos).
# Uso: python3 herramientas/madera/preparar.py   (antes, mascaras.py explica de dónde sale cada máscara)
import sys,os; AQUI=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[AQUI]
from mascaras import *; from tira import at,S,Rx,Rz,casas; from relieve import mira
SAL='/home/user/roadasturias/madera/'; os.makedirs(SAL,exist_ok=True)
DESDE,HASTA=8700,11560; CX,CZ=0,-480
rng=np.random.default_rng(7)
i0,i1=round(DESDE/paso),round(HASTA/paso); x,z,y=X[i0:i1+1],Z[i0:i1+1],Y[i0:i1+1].copy()
import lectura
# --- máscaras
liso=nd.uniform_filter(lum**2,7)-nd.uniform_filter(lum,7)**2; copa&=(np.sqrt(np.maximum(liso,0))>5.5)
via_m=capa([list(zip(X[i0-60:i1+60],Z[i0-60:i1+60]))],[8.4]); calles_m=capa([list(zip(o[1::2],o[2::2])) for o in f['otras']],[o[0]+1 for o in f['otras']])
dVia=nd.distance_transform_edt(~capa([list(zip(x,z))],[1]))*M
D=np.zeros((H,W),bool); q=Image.new('L',(W,H)); g=ImageDraw.Draw(q); C=casas()
def cuadro(x,z,gi,l,a,e=1.0): return [((x+u*(l/2+e)*math.sin(gi)+v*(a/2+e)*math.cos(gi)-ORX)/M,(z+u*(l/2+e)*math.cos(gi)-v*(a/2+e)*math.sin(gi)-ORZ)/M) for u,v in((1,1),(1,-1),(-1,-1),(-1,1))]
for c in C: g.polygon(cuadro(*c[3:8]),fill=1)
casa_m=np.asarray(q)>0; copa&=~(casa_m|calles_m)
gris_l=nd.binary_opening(gris&~copa,iterations=1)
dCasa=nd.distance_transform_edt(~casa_m)*M
dens=nd.uniform_filter(copa.astype(np.float32),25)
aspero=nd.gaussian_filter(rug,3)
PAT=np.zeros((H,W),bool)
# --- color: quitar el velo azul de la foto y equilibrar con el asfalto, que es gris
lin=np.where(rgb/255<=.04045,rgb/255/12.92,((rgb/255+.055)/1.055)**2.4)
velo=np.percentile(lin.reshape(-1,3),0.7,axis=0); asf=np.median(lin[via_m&gris],axis=0)
gan=0.20/(asf-velo); color=lambda L:np.clip((L-velo)*gan,0.002,1)
alb=color(lin); prau=(~copa)&(~gris)&(dens<.2)&~casa_m
print('velo',velo.round(3),'gan',gan.round(2),'prau',np.median(alb[prau],axis=0).round(3),'copa',np.median(alb[copa],axis=0).round(3))
PRAU=np.array([.120,.205,.058]); k=PRAU/np.median(alb[prau],axis=0); print('k',k.round(2))
def previo(a,verdor): # lo contrario de natural(), del sombreador; verdor: 1 en lo verde, donde se lleva al tono del prau del juego
    v=verdor[...,None]; PESO=np.array([.3,.6,.1]); claro=(a@PESO)[...,None]; prau_l=np.median(alb[prau],axis=0)@PESO
    # lo verde, a medias entre su color y el del prau; lo gris, sin el azul de la sombra
    verde_=np.minimum(a*k*.45+PRAU*claro/prau_l*.55,PRAU*2.1); gris_=claro*np.array([1.03,.99,.90]); a=verde_*v+gris_*(1-v); o=a/np.array([.60,.545,.47]); l=(o@np.array([.3,.6,.1]))[...,None]; return np.clip((o-.4*l)/.6,0,1.5)
guarda=lambda a,n,q:Image.fromarray((np.sqrt(np.clip(a/1.5,0,1))*255).round().astype(np.uint8)).save(SAL+n,quality=q)
for q in lectura.PATIOS:
    s0,s1,l0,l1=q; ss,ll=np.meshgrid(np.arange(s0,s1,.5),np.arange(l0,l1,.5)); px,pz=at(ss.ravel(),ll.ravel()); I=np.clip(((pz-ORZ)/M).astype(int),0,H-1),np.clip(((px-ORX)/M).astype(int),0,W-1); PAT[I]=True
PAT&=~copa; alb[PAT]=np.clip(alb[PAT],.10,.30); gris_l|=PAT
# la autovía va hecha aparte: debajo, lo verde de los lados, que si no asoma la de la foto pintada en el valle
aut_m=capa([list(zip(p[::2],p[1::2])) for p in lectura.AUTOVIA],[17]*4); copa&=~aut_m
tapa=nd.binary_dilation(copa|((suave<62)&~PAT),iterations=2)|casa_m|via_m|aut_m; gris_l&=~aut_m; tapa&=~PAT
w=(~tapa).astype(np.float32); num=np.stack([nd.gaussian_filter(alb[...,c]*w,9) for c in range(3)],-1); den=nd.gaussian_filter(w,9)[...,None]
relleno=np.where(den>.02,num/np.maximum(den,.02),np.median(alb[prau],axis=0)); relleno=np.minimum(relleno,np.array([.35,.35,.3]))
bajo=np.where(tapa[...,None],relleno,alb); bosque=nd.gaussian_filter((dens>.6).astype(np.float32),4)[...,None]
bajo=bajo*(1-bosque*.45)
verdor=nd.gaussian_filter((~gris_l).astype(np.float32),1.5)
guarda(previo(bajo,verdor),'suelo.jpg',84)
# --- de lejos
r2=np.asarray(Image.open('/tmp/ign/lejos.png')).astype(np.float32); l2=np.where(r2/255<=.04045,r2/255/12.92,((r2/255+.055)/1.055)**2.4); a2=color(l2)
v2=np.clip((13-(0-(r2[...,1]-(r2[...,0]+r2[...,2])/2)))/13-1+1,0,1); v2=nd.gaussian_filter(((r2[...,1]-(r2[...,0]+r2[...,2])/2)>10).astype(np.float32),1)
guarda(previo(np.maximum(a2,np.array([.030,.045,.016])),v2),'monte.jpg',82)
# --- usos, cada 4 m: 0 prau, 1 bosque, 2 antojana, 3 matorral, 4 bajo un seto, 5 sin hierba
P=4; nx,nz=W*1//P,H*1//P; me=lambda a:a[:nz*P,:nx*P].reshape(nz,P,nx,P).mean((1,3))
U=np.zeros((nz,nx),np.uint8); U[(me(aspero)>7.5)&(me(dens)<.5)]=3; U[me(copa)>.35]=4; U[me(dens)>.6]=1; U[(me(dCasa)<12)&(me(dens)<.5)]=2; U[me(gris_l|calles_m|casa_m)>.5]=5
print('usos',np.bincount(U.ravel()))
# --- árboles: círculos que llenan las copas de la foto
dt=nd.distance_transform_edt(copa)*M; jj,ii=np.nonzero(copa&(dVia<430)&(dVia>4)); ju=rng.random(len(jj))
sel=ju<np.where(dVia[jj,ii]<90,1,.5); jj,ii=jj[sel],ii[sel]
azar=rng.random(len(jj)); orden=np.argsort(-(np.minimum(dt[jj,ii],4.2)+azar*1.6)); ocu=np.zeros((H,W),bool); ar=[]
frio=nd.gaussian_filter((alb[...,2]/np.maximum(alb[...,1],.003))*copa,18)/np.maximum(nd.gaussian_filter(copa.astype(float),18),.05); corte=np.percentile(frio[(dens>.8)&(dVia<430)],58)
dentro=nd.distance_transform_edt(dens>.6)*M
mc=np.stack([nd.gaussian_filter(alb[...,c]*copa,2.5)/np.maximum(nd.gaussian_filter(copa.astype(float),2.5),.05) for c in range(3)],-1); media=np.median(mc[copa],axis=0)
BASE={0:np.array([.068,.185,.034]),1:np.array([.098,.190,.085]),2:np.array([.070,.185,.036])}
DE={}; 
def disco(r):
    n=max(1,int(round(r*2)))
    if n not in DE: a=np.arange(-n//2-1,n//2+2); DE[n]=np.argwhere(np.add.outer(a**2,a**2)<=(n/2)**2)-n//2-1
    return DE[n]
for j,i in zip(jj[orden],ii[orden]):
    if ocu[j,i]: continue
    dv=dVia[j,i]; r=min(dt[j,i]+.6,2.7+2.0*rng.random()); lejos=1 if dv<80 else 1.3 if dv<190 else 1.75
    if dens[j,i]>.55: r=max(r,2.6)
    t=disco(r*1.62*lejos/M)+[j,i]; t=t[(t[:,0]>=0)&(t[:,1]>=0)&(t[:,0]<H)&(t[:,1]<W)]; ocu[t[:,0],t[:,1]]=True
    px,pz=ORX+(i+rng.random())*M,ORZ+(j+rng.random())*M
    if r<2.1: cl,tam=2,r*2/5.4*1.25; alto=tam*(1.25 if dv<9 else 1.5)
    elif dens[j,i]>.6 and frio[j,i]>corte and dentro[j,i]>9: cl,tam=1,min(1.5,r*2/6*1.05*lejos**.5); alto=1.15+.45*rng.random()
    else: cl,tam=0,min(1.6,r*2/9.4*1.2*lejos**.5); alto=tam*(.95+.3*rng.random())*(1.12 if dens[j,i]>.6 else 1)
    if dv<(5.0 if cl==2 else 6.2):       # las copas tapan el asfalto; el tronco, no
        k0=np.argmin(np.hypot(x-px,z-pz)); fal=(5.0 if cl==2 else 6.2)-dv; n=math.hypot(px-x[k0],pz-z[k0]) or 1; px+=(px-x[k0])/n*fal; pz+=(pz-z[k0])/n*fal
    co=BASE[cl]*np.clip(mc[j,i]/media,.72,1.35)*(.9+.2*rng.random()); co=np.sqrt(np.clip(co/1.5,0,1))*255
    ar.append([px*20,pz*20,cl,tam*100,alto*100,*co])
ar=np.round(np.array(ar)).astype(np.int16); print('árboles',len(ar),np.bincount(ar[:,2]),'a menos de 80 m',(dVia[np.clip(((ar[:,1]/20-ORZ)/M).astype(int),0,H-1),np.clip(((ar[:,0]/20-ORX)/M).astype(int),0,W-1)]<80).sum())
# --- relieve del IGN: a 5 m en el tramo, y ahí también la altura del asfalto; a 25 m, el monte de alrededor
h5,h25=mira('/tmp/ign/mdt5.txt'),mira('/tmp/ign/mdt25.txt')
y=nd.gaussian_filter1d(np.mean([h5(*(np.array(at(np.arange(i0,i1+1)*paso,l)))) for l in (-2,0,2)],axis=0),14/paso); print('frente al Garmin',np.abs(y-Y[i0:i1+1])[70:-140].mean().round(2),'m; rampa máxima %.1f %%'%(np.abs(np.gradient(y,paso)).max()*100))
# --- la autovía: la altura del asfalto es la del relieve; en los viaductos, la recta de un lado al otro
def calzada(p,a,b):
    e=np.array(p).reshape(-1,2); dd=np.r_[0,np.cumsum(np.hypot(*np.diff(e,axis=0).T))]; hh=h5(e[:,0],e[:,1]); firme=(dd<a)|(dd>b); alto=nd.gaussian_filter1d(np.interp(dd,dd[firme],hh[firme]),2.5,mode='nearest')
    v=np.nonzero(alto-hh>1.5)[0]; print('autovía',round(dd[-1]),'m, viaducto de',round(dd[v[0]]),'a',round(dd[v[-1]]),'hasta',round((alto-hh).max()),'m de alto; rampa máxima',round(np.abs(np.diff(alto)/np.diff(dd)).max()*100,1),'%')
    return dict(p=np.c_[e,alto].round(2).ravel().tolist(),puente=[int(v[0]),int(v[-1])])
AUT=[calzada(p,*v) for p,v in zip(lectura.AUTOVIA,lectura.VIADUCTOS)]
# --- la autovía se ve al pasar (dato de quien rueda por ahí): la altura de los árboles es a ojo, así que los que la tapan se bajan
from scipy.spatial import cKDTree
kt=cKDTree(ar[:,:2]/20); base=h5(ar[:,0]/20,ar[:,1]/20); tope=np.full(len(ar),99.); ALTO={0:9.4,1:17.,2:5.4}
for desde,hasta,cals in ((230,500,(0,1)),(730,1260,(2,3))):
    for q in cals:
        for x1,z1,y1 in np.array(AUT[q]['p']).reshape(-1,3)[1:lectura.VISTA[q]:3]+[0,0,.3]:
            for s in range(8984+desde,8984+hasta,10):
                k=round(s/paso); ex,ez,ey=X[k],Z[k],y[k-i0]+1.6; n=int(math.hypot(x1-ex,z1-ez)/3); t=np.linspace(.01,.985,n); px,pz,py=ex+(x1-ex)*t,ez+(z1-ez)*t,ey+(y1-ey)*t
                if (h5(px,pz)>py).any(): continue
                for v,l in enumerate(kt.query_ball_point(np.c_[px,pz],2.6)):
                    if l: tope[l]=np.minimum(tope[l],py[v]-base[l])
ALTO_M=np.array([ALTO[c] for c in ar[:,2]]); era=ar[:,4]/100*ALTO_M; nuevo=np.maximum(np.minimum(era,tope),np.minimum(era,2.2)); baja=nuevo<era-.1
ar[baja,3]=np.round(ar[baja,3]*np.maximum(.45,nuevo[baja]/era[baja])); ar[baja,4]=np.round(nuevo[baja]/ALTO_M[baja]*100); print('árboles bajados para que se vea la autovía',baja.sum())
seto=ar[ar[:,2]==2]; mas=[]
for a,b,l,alto in lectura.SETOS:
    for k,s in enumerate(np.arange(a,b,1.5)): px,pz=at(s,l+.25*math.sin(k*2.3)); mas.append([round(float(px)*20),round(float(pz)*20),2,round(34+8*math.sin(k*1.7)),round(alto*(1+.15*math.sin(k*3.1))/ALTO[2]*100),*seto[(k*37)%len(seto),5:]])
ar=np.vstack([ar,np.array(mas,ar.dtype)])
def rejilla(h,p,x0,z0,nx,nz,k): a,b=np.meshgrid(x0+np.arange(nx)*p,z0+np.arange(nz)*p); return dict(x=x0,z=z0,paso=p,nx=nx,nz=nz),np.round(h(a.ravel(),b.ravel())*k).astype(np.int16)
cer,hc=rejilla(h25,40,CX-3600,CZ-3600,181,181,10); fin,hf=rejilla(h5,5,-1000,-1700,441,481,50)
le=f['lejos']; L=d['lejos'].reshape(le['nz'],le['nx']); a0=max(0,math.ceil((CX-30000-le['x'])/600)); a1=min(le['nx']-1,math.floor((CX+30000-le['x'])/600)); b0=max(0,math.ceil((CZ-30000-le['z'])/600)); b1=min(le['nz']-1,math.floor((CZ+30000-le['z'])/600))
lej=dict(x=le['x']+a0*600,z=le['z']+b0*600,paso=600,nx=a1-a0+1,nz=b1-b0+1)
m=f.get('porMetro',2); cs=d['casas'].reshape(-1,6); cerca=[c for c in cs if c[3] and -1000<c[0]/m<1200 and -1700<c[1]/m<700]
numeros={c[0]:k for k,c in enumerate([q for q in C])}   # el número de tira.py, al de la lista nueva
ed={numeros[n]:v for n,v in lectura.CASAS.items()}; rumbo=lambda s:math.atan2(np.interp(s,S,Rx),np.interp(s,S,Rz))
for n,(s,l,ad,de,la,an) in lectura.RECOLOCA.items():
    px,pz=at(s,l); r=rumbo(s); ed[numeros[n]].update(x=round(float(px),2),z=round(float(pz),2),giro=round(math.atan2(ad*math.sin(r)-de*math.cos(r),ad*math.cos(r)+de*math.sin(r)),3),largo=la,ancho=an)
for s,l,la,an,al,tipo in lectura.NUEVAS: px,pz=at(s,l); ed[len(cerca)]=dict(tipo=tipo); cerca.append([round(float(px)*m),round(float(pz)*m),round(rumbo(s)*1000),la*10,an*10,al*10])
partes=dict(cerca=hc,fina=hf,lejos=L[b0:b1+1,a0:a1+1].ravel().astype(np.int16),casas=np.array(cerca).astype(np.int16).ravel(),arboles=ar.ravel(),usos=U.ravel())
tro={}; b=b''
for n in ('cerca','fina','lejos','casas','arboles','usos'): v=partes[n]; tro[n]=[len(b),'uint8' if v.dtype==np.uint8 else 'int16',len(v)]; b+=v.tobytes()
open(SAL+'madera.bin','wb').write(b)
# --- lo que se ha leído a ojo en la foto, casa a casa y metro a metro
s2=lambda s:round(s-DESDE,1)
cosas={t:[[s2(a),s2(b2),*r] for a,b2,*r in v] for t,v in lectura.TIRAS.items()}|{t:[[a if 'toldo' in r or 'pared' in r else s2(a),*r] for a,*r in v] for t,v in lectura.SUELTAS.items()}
corta=lambda o:any(-1000<o[i]<1200 and -1700<o[i+1]<700 for i in range(1,len(o)-1,2))
ficha=dict(largo=(i1-i0)*paso,x=x.round(2).tolist(),z=z.round(2).tolist(),y=y.round(2).tolist(),porMetro=m,rotondas=[],autovia=[],sitios=[['La Madera',0]],cerca=cer,fina=fin,lejos=lej,usos=dict(x=ORX+P/2,z=ORZ+P/2,paso=P,nx=nx,nz=nz),trozos=tro,bruto='madera.bin',
 otras=[o for o in f['otras'] if corta(o)],rios=[],carteles=[[n,s2(s)] for n,s in f['carteles'] if DESDE+50<s<HASTA],cartelesVuelta=[[n,s2(s)] for n,s in f['cartelesVuelta'] if DESDE+50<s<HASTA],
 tinte=dict(cerca=['suelo.jpg',ORX,ORZ,W*M,H*M],lejos=['monte.jpg',-4000,-4500,8000,8000]),edificios=ed,autoviaDebajo=AUT,cosas=cosas,rodar=[s2(8984),s2(10984)])
json.dump(ficha,open(SAL+'madera.json','w'),ensure_ascii=False,separators=(',',':'))
print({n:os.path.getsize(SAL+n)//1024 for n in os.listdir(SAL)},len(C),'casas',len(ficha['otras']),'calles')
