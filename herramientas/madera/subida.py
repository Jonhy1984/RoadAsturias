# Monta La Madera entera, de la salida del túnel de Roces a pasada la cima: carreteras/realista/madera.json, madera.bin, madera_suelo.jpg y madera_monte.jpg.
# Uso: python3 herramientas/madera/subida.py   (antes: la foto y el relieve del IGN en /tmp/ign y los edificios de Overture en /tmp/ign/ov; ver LEEME)
# Los 2 km finales ya estaban leídos casa a casa: salen de madera/madera.json, tal cual.
import sys,os,json,math,time; AQUI=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[AQUI]
import numpy as np; from PIL import Image,ImageDraw; from scipy import ndimage as nd; from scipy.spatial import cKDTree
import shapely.geometry as sg
from relieve import mira; import lectura_subida as L
Image.MAX_IMAGE_PIXELS=None; T0=time.time(); ya=lambda q:print('%5.1f s'%(time.time()-T0),q,flush=True)
RAIZ=AQUI+'/../../'; SAL=RAIZ+'carreteras/realista/'
f=json.load(open(RAIZ+'carreteras/gijon-la-pola.json')); bb=open(RAIZ+'carreteras/gijon-la-pola.bin','rb').read(); d={k:np.frombuffer(bb,t,c,i) for k,(i,t,c) in f['trozos'].items()}
vf=json.load(open(RAIZ+'madera/madera.json')); vb=open(RAIZ+'madera/madera.bin','rb').read(); vd={k:np.frombuffer(vb,t,c,i) for k,(i,t,c) in vf['trozos'].items()}
X,Z=np.array(f['x']),np.array(f['z']); paso=f['largo']/(len(X)-1); S=np.arange(len(X))*paso
DESDE,HASTA,VIEJO,EMPALME=2400,11560,8700,8790            # la salida del túnel; el final; donde empezaba lo de antes, y desde dónde manda
ORX,ORZ,W,H,M=-1200,-6750,2200,7450,1.0
i0,i1=round(DESDE/paso),round(HASTA/paso); x,z=X[i0:i1+1],Z[i0:i1+1]
Rx,Rz=[nd.gaussian_filter1d(np.gradient(q[i0:],paso),3) for q in(X,Z)]; n=np.hypot(Rx,Rz); Rx/=n; Rz/=n; SS=S[i0:]
def at(s,l): px,pz,a,b=[np.interp(s,SS,q) for q in(X[i0:],Z[i0:],Rx,Rz)]; return px-b*l,pz+a*l
rumbo=lambda s:math.atan2(np.interp(s,SS,Rx),np.interp(s,SS,Rz))
eje=cKDTree(np.c_[x,z])
def donde(px,pz):
    dd,k=eje.query([px,pz]); k=int(k)+i0; a,b=Rx[k-i0],Rz[k-i0]; return S[k],(px-X[k])*-b+(pz-Z[k])*a,dd
rng=np.random.default_rng(7); px_=lambda x,z:((x-ORX)/M,(z-ORZ)/M)
def capa(lineas,anchos):
    q=Image.new('L',(W,H)); g=ImageDraw.Draw(q)
    for l,a in zip(lineas,anchos): g.line([px_(*p) for p in l],fill=1,width=max(1,round(a/M)),joint='curve')
    return np.asarray(q)>0
# --- la foto, a un metro por punto, a trozos para que quepa
im=Image.open('/tmp/ign/orto.png').convert('RGB'); rgb=np.zeros((H,W,3),np.float32); rug=np.zeros((H,W),np.float32); P3=np.array([.3,.6,.1],np.float32)
for j in range(0,H,500):
    a=np.asarray(im.crop((0,j*4,W*4,min(H,j+500)*4))).astype(np.float32); h=a.shape[0]//4; rgb[j:j+h]=a.reshape(h,4,W,4,3).mean((1,3)); rug[j:j+h]=(a@P3).reshape(h,4,W,4).std((1,3))
lum=rgb@P3; verde=rgb[...,1]-(rgb[...,0]+rgb[...,2])/2; suave=nd.gaussian_filter(lum,1); ya('foto')
gris=(verde<13)&(suave>95); copa=(suave<88)&(verde>-2); copa=nd.binary_closing(nd.binary_opening(copa))
liso=nd.uniform_filter(lum**2,7)-nd.uniform_filter(lum,7)**2; copa&=np.sqrt(np.maximum(liso,0))>5.5; del liso
otras=[o for o in f['otras'] if any(ORX<o[i]<ORX+W and ORZ<o[i+1]<ORZ+H for i in range(1,len(o)-1,2))]
def fuera_del_tunel(o):
    "Las calles de la rotonda no cruzan por dentro del túnel: se parten."
    sal=[]; act=[]
    for a,b in zip(o[1::2],o[2::2]):
        if -6660<b<-6488 and abs(a-506.8)<30: sal.append(act); act=[]
        else: act+=[a,b]
    return [[o[0],*q] for q in sal+[act] if len(q)>=4]
otras=[q for o in otras for q in fuera_del_tunel(o)]
via_m=capa([list(zip(X[i0:i1+60],Z[i0:i1+60]))],[8.4]); calles_m=capa([list(zip(o[1::2],o[2::2])) for o in otras],[o[0]+1 for o in otras]); dVia=(nd.distance_transform_edt(~capa([list(zip(x,z))],[1]))*M).astype(np.float32)
kPol=capa([list(zip(*at(np.arange(L.POLIGONO[0]-160,L.POLIGONO[1]),0)))],[420]); copa&=~(kPol&(verde<6))
aut=vf['autoviaDebajo']; aut_m=capa([[(p[k],p[k+1]) for k in range(0,len(p),3)] for p in(c['p'] for c in aut)],[17]*len(aut)); copa&=~aut_m; ya('máscaras')
# --- casas: la planta de Overture, a caja; el color del tejado, de la foto
K=111320*math.cos(math.radians(43.45)); aM=lambda p:((p[0]+5.685)*K,(43.45-p[1])*111000)
def lineal(c): c=c/255; return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
casas=[]; ed={}; nn=json.load(open('/tmp/ign/ov/building.json')); tunel=sg.LineString([at(2400,0),(X[582]-(X[600]-X[582]),Z[582]-(Z[600]-Z[582]))]).buffer(30)
for k,b in enumerate(nn):
    if k in L.QUITA: continue
    g=b['g']; c=g['coordinates'][0] if g['type']=='Polygon' else max((q[0] for q in g['coordinates']),key=len); po=sg.Polygon([aM(p) for p in c]).buffer(0)
    if po.is_empty or po.area<9: continue
    cx,cz=po.centroid.coords[0]; s,l,dd=donde(cx,cz)
    if s>EMPALME or dd>(330 if s>2420 else 260) or not(ORX+20<cx<ORX+W-20 and ORZ+20<cz<ORZ+H-20) or po.intersects(tunel): continue
    r=list(po.minimum_rotated_rectangle.exterior.coords); e=[(r[q+1][0]-r[q][0],r[q+1][1]-r[q][1]) for q in(0,1)]; m=[math.hypot(*q) for q in e]; u=0 if m[0]>=m[1] else 1; q=math.sqrt(po.area/max(1,m[0]*m[1])) if po.area/(m[0]*m[1])<.8 else 1
    la,an=m[u]*q,m[1-u]*q; rc=sg.Polygon(r).centroid if q==1 else po.centroid; cx,cz=rc.x,rc.y; gi=math.atan2(*e[u]); gi=(gi+math.pi/2)%math.pi-math.pi/2
    j,i=int((cz-ORZ)/M),int((cx-ORX)/M); t=rgb[max(0,j-2):j+3,max(0,i-2):i+3].reshape(-1,3); t=np.median(t,0); rojo=t[0]>t[1]*1.1 and t[0]>t[2]*1.12
    pl=b['num_floors']; al=b['height'] or (pl*3+(.6 if pl<4 else .8) if pl else None); naveG=po.area>330 or b['class'] in('industrial','warehouse')
    al=min(18,al) if al else 6 if naveG else 2.9 if po.area<55 else 5.7
    if pl==1 and naveG: al=max(al,5.6)
    v={}
    if naveG and not(pl and pl>2): v['tipo']='nave'
    elif (pl and pl>3) or b['class']=='apartments' or al>9: v['tipo']='bloque'
    # el color del tejado: sin el velo azul de la foto y con la claridad de las tejas del juego
    h=lineal(t); h=np.clip(h-np.array([.006,.012,.020]),.004,1)
    if rojo: h=h*np.array([1.10,.96,.80]); h*=np.clip(.16/(h@P3),.6,1.7)
    else: h=np.full(3,h@P3)*np.array([1,1,1.02]); h*=np.clip(.20/(h@P3),.55,1.8)
    v['teja']='#'+''.join('%02x'%int(round(255*(12.92*q if q<.0031308 else 1.055*q**(1/2.4)-.055))) for q in np.clip(h,0,1))
    fijo=dict(L.CASAS.get(k) or {}); al=fijo.pop('alto',al); v.update(fijo); dens_=dd
    if dd>170 and v.get('tipo') not in('nave','bloque'): v['tipo']='lejana'
    ed[len(casas)]=v; casas.append([round(cx*2),round(cz*2),round(gi*1000),round(la*10),round(an*10),round(al*10)])
for s,l,ex,ez,gi,la,an,al,v in L.MANO: px,pz=at(s,l); ed[len(casas)]=v; casas.append([round((float(px)+ex)*2),round((float(pz)+ez)*2),round(gi*1000),round(la*10),round(an*10),round(al*10)])
nuevas=len(casas)
for k,c in enumerate(vd['casas'].reshape(-1,6)):          # lo de los 2 km finales, como estaba
    s,l,dd=donde(c[0]/2,c[1]/2)
    if s<=EMPALME or c[3]==0: continue
    if str(k) in vf['edificios']: ed[len(casas)]=vf['edificios'][str(k)]
    casas.append([int(q) for q in c])
    for px,pz,gi,v in L.CAMBIA:
        if math.hypot(c[0]/2-px,c[1]/2-pz)<2: v=dict(v); casas[-1][2]=round(gi*1000); casas[-1][5]=round(v.pop('alto')*10); ed[len(casas)-1]=v
ya(f'casas {nuevas}+{len(casas)-nuevas}')
q=Image.new('L',(W,H)); g=ImageDraw.Draw(q)
def cuadro(x,z,gi,l,a,e=1.0): return [px_(x+u*(l/2+e)*math.sin(gi)+v*(a/2+e)*math.cos(gi),z+u*(l/2+e)*math.cos(gi)-v*(a/2+e)*math.sin(gi)) for u,v in((1,1),(1,-1),(-1,-1),(-1,1))]
for c in casas: g.polygon(cuadro(c[0]/2,c[1]/2,c[2]/1000,c[3]/10,c[4]/10),fill=1)
for t,s,l,la,an,*_ in L.SITIOS:
    if t!='campo': px,pz=at(s,l); g.polygon(cuadro(float(px),float(pz),rumbo(s),la,an,2),fill=1)
casa_m=np.asarray(q)>0; copa&=~(casa_m|calles_m); PAT=np.zeros((H,W),bool)
def marca(s0,s1,l0,l1): l0,l1=sorted((l0,l1)); ss,ll=np.meshgrid(np.arange(s0,s1,.5),np.arange(l0,l1,.5)); a,b=at(ss.ravel(),ll.ravel()); PAT[np.clip(((b-ORZ)/M).astype(int),0,H-1),np.clip(((a-ORX)/M).astype(int),0,W-1)]=True
for p in L.PATIOS: marca(*p)
copa&=~(PAT&(verde<9)); marca(*L.CAMPO); copa&=~PAT|(verde>=9)
import lectura
for p in lectura.PATIOS: marca(*p)
PAT&=~copa; gris_l=nd.binary_opening(gris&~copa)|PAT; dCasa=(nd.distance_transform_edt(~casa_m)*M).astype(np.float32); dens=nd.uniform_filter(copa.astype(np.float32),25); aspero=nd.gaussian_filter(rug,3); ya('densidad')
# --- color: quitar el velo azul y equilibrar con el asfalto; lo mismo que en preparar.py
lin=lineal(rgb).astype(np.float32); cerca_=dVia<500; velo=np.percentile(lin[cerca_][::7],0.7,axis=0); asf=np.median(lin[via_m&gris],axis=0); gan=0.20/(asf-velo); color=lambda L_:np.clip((L_-velo)*gan,0.002,1).astype(np.float32); alb=color(lin); del lin
prau=(~copa)&(~gris)&(dens<.2)&~casa_m&cerca_; medio=np.median(alb[prau],axis=0); PRAU=np.array([.120,.205,.058]); k=PRAU/medio; print('velo',velo.round(3),'gan',gan.round(2),'k',k.round(2))
def previo(a,verdor):
    v=verdor[...,None]; claro=(a@np.array([.3,.6,.1]))[...,None]; prau_l=medio@np.array([.3,.6,.1]); verde_=np.minimum(a*k*.45+PRAU*claro/prau_l*.55,PRAU*2.1); gris_=claro*np.array([1.03,.99,.90]); a=verde_*v+gris_*(1-v); o=a/np.array([.60,.545,.47]); l=(o@np.array([.3,.6,.1]))[...,None]; return np.clip((o-.4*l)/.6,0,1.5)
def guarda(a,n,q,tam=None):
    i=Image.fromarray((np.sqrt(np.clip(a/1.5,0,1))*255).round().astype(np.uint8)); i=i.resize(tam,Image.LANCZOS) if tam else i; i.save(SAL+n,quality=q)
alb[PAT]=np.clip(alb[PAT],.10,.30)
tapa=nd.binary_dilation(copa|((suave<62)&~PAT),iterations=2)|casa_m|via_m|aut_m; gris_l&=~aut_m; tapa&=~PAT
w=(~tapa).astype(np.float32); den=nd.gaussian_filter(w,9)[...,None]; num=np.stack([nd.gaussian_filter(alb[...,c]*w,9) for c in range(3)],-1); relleno=np.minimum(np.where(den>.02,num/np.maximum(den,.02),medio),np.array([.35,.35,.3])); del num
bajo=np.where(tapa[...,None],relleno,alb)*(1-nd.gaussian_filter((dens>.6).astype(np.float32),4)[...,None]*.45); del relleno
guarda(previo(bajo,nd.gaussian_filter((~gris_l).astype(np.float32),1.5)),'madera_suelo.jpg',80,(1760,5960)); del bajo; ya('suelo')
r2=np.asarray(Image.open('/tmp/ign/lejos.png').convert('RGB')).astype(np.float32); v2=nd.gaussian_filter(((r2[...,1]-(r2[...,0]+r2[...,2])/2)>10).astype(np.float32),1); guarda(previo(np.maximum(color(lineal(r2)),np.array([.030,.045,.016])),v2),'madera_monte.jpg',80,(1667,2500)); ya('monte')
# --- usos, cada 4 m, como siempre
P=4; nx,nz=W//P,H//P; me=lambda a:a[:nz*P,:nx*P].astype(np.float32).reshape(nz,P,nx,P).mean((1,3)); U=np.zeros((nz,nx),np.uint8); U[(me(aspero)>7.5)&(me(dens)<.5)]=3; U[me(copa)>.35]=4; U[me(dens)>.6]=1; U[(me(dCasa)<12)&(me(dens)<.5)]=2; U[me(gris_l|calles_m|casa_m|PAT)>.5]=5; print('usos',np.bincount(U.ravel()))
# --- árboles: círculos que llenan las copas. Cuanto más lejos de la carretera, más gordos y menos
dt=nd.distance_transform_edt(copa)*M; jj,ii=np.nonzero(copa&(dVia<330)&(dVia>4)); sel=rng.random(len(jj))<np.where(dVia[jj,ii]<90,1,.4); jj,ii=jj[sel],ii[sel]; orden=np.argsort(-(np.minimum(dt[jj,ii],4.2)+rng.random(len(jj))*1.6)); ocu=np.zeros((H,W),bool); ar=[]
fc=nd.gaussian_filter(copa.astype(np.float32),18); frio=nd.gaussian_filter((alb[...,2]/np.maximum(alb[...,1],.003))*copa,18)/np.maximum(fc,.05); corte=np.percentile(frio[(dens>.8)&(dVia<330)],58); dentro=nd.distance_transform_edt(dens>.6)*M
fc=np.maximum(nd.gaussian_filter(copa.astype(np.float32),2.5),.05); mc=np.stack([nd.gaussian_filter(alb[...,c]*copa,2.5)/fc for c in range(3)],-1); media=np.median(mc[copa],axis=0)
BASE={0:np.array([.068,.185,.034]),1:np.array([.098,.190,.085]),2:np.array([.070,.185,.036])}; DE={}
def disco(r):
    n=max(1,int(round(r*2)))
    if n not in DE: a=np.arange(-n//2-1,n//2+2); DE[n]=np.argwhere(np.add.outer(a**2,a**2)<=(n/2)**2)-n//2-1
    return DE[n]
ya('copas'); az=rng.random((len(jj),6))
for q,(j,i) in enumerate(zip(jj[orden],ii[orden])):
    if ocu[j,i]: continue
    a1,a2,a3,a4,a5,a6=az[q]; dv=dVia[j,i]; r=min(dt[j,i]+.6,2.7+2.0*a1); lejos=1 if dv<60 else 1.45 if dv<140 else 2.1
    if dens[j,i]>.55: r=max(r,2.6)
    t=disco(r*1.62*lejos/M)+[j,i]; t=t[(t[:,0]>=0)&(t[:,1]>=0)&(t[:,0]<H)&(t[:,1]<W)]; ocu[t[:,0],t[:,1]]=True; px,pz=ORX+(i+a2)*M,ORZ+(j+a3)*M
    if r<2.1: cl,tam=2,r*2/5.4*1.25; alto=tam*(1.25 if dv<9 else 1.5)
    elif dens[j,i]>.6 and frio[j,i]>corte and dentro[j,i]>9: cl,tam=1,min(1.6,r*2/6*1.05*lejos**.5); alto=1.15+.45*a4
    else: cl,tam=0,min(1.7,r*2/9.4*1.2*lejos**.5); alto=tam*(.95+.3*a5)*(1.12 if dens[j,i]>.6 else 1)
    lim=5.0 if cl==2 else 6.2
    if dv<lim: dd,k0=eje.query([px,pz]); dd=dd or 1; px+=(px-x[k0])/dd*(lim-dv); pz+=(pz-z[k0])/dd*(lim-dv)
    co=np.sqrt(np.clip(BASE[cl]*np.clip(mc[j,i]/media,.72,1.35)*(.9+.2*a6)/1.5,0,1))*255; ar.append([px*20,pz*4,cl,tam*100,alto*100,*co])
ar=np.round(np.array(ar)).astype(np.int16); ya(f'árboles {len(ar)} {np.bincount(ar[:,2])}')
# al final mandan los de antes, que ya dejaban ver la autovía
va=vd['arboles'].reshape(-1,8).astype(float).copy(); sv=S[i0+eje.query(va[:,:2]/20)[1]]; va=va[sv>EMPALME]; va[:,1]=np.round(va[:,1]/5); dd=eje.query(va[:,:2]/[20,4])[0]; va=va[(dd<90)|(rng.random(len(va))<.55)]
sn=S[i0+eje.query(ar[:,:2]/[20,4])[1]]; ar=np.vstack([ar[sn<=EMPALME],va.astype(np.int16)]); ya(f'en total {len(ar)}')
# --- relieve y altura del asfalto
h5,h25=mira('/tmp/ign/mdt5.txt'),mira('/tmp/ign/mdt25.txt'); y=nd.gaussian_filter1d(np.mean([h5(*(np.array(at(np.arange(i0,i1+1)*paso,l)))) for l in(-2,0,2)],axis=0),14/paso,mode='nearest'); print('frente al Garmin',np.abs(y-np.array(f['y'])[i0:i1+1]).mean().round(2),'m; rampa máxima %.1f %%'%(np.abs(np.gradient(y,paso)).max()*100),'en la boca',y[0].round(2))
def rejilla(h,p,x0,z0,nx,nz,k): a,b=np.meshgrid(x0+np.arange(nx)*p,z0+np.arange(nz)*p); return dict(x=x0,z=z0,paso=p,nx=nx,nz=nz),np.round(h(a.ravel(),b.ravel())*k).astype(np.int16)
cer,hc=rejilla(h25,50,-4000,-10000,161,281,10); fin,hf=rejilla(h5,5,ORX,ORZ,W//5+1,H//5+1,50)
le=f['lejos']; LE=d['lejos'].reshape(le['nz'],le['nx']); CX,CZ=0,-3000; a0=max(0,math.ceil((CX-30000-le['x'])/600)); a1=min(le['nx']-1,math.floor((CX+30000-le['x'])/600)); b0=max(0,math.ceil((CZ-30000-le['z'])/600)); b1=min(le['nz']-1,math.floor((CZ+30000-le['z'])/600)); lej=dict(x=le['x']+a0*600,z=le['z']+b0*600,paso=600,nx=a1-a0+1,nz=b1-b0+1)
# --- cierres de estacas donde hay prau pegado a la carretera: sin copas, sin casas y sin asfalto, a 7-10 metros
es=[]; libre_=~(copa|gris_l|casa_m|calles_m|PAT)
for la in(-1,1):
    ss=np.arange(2810,EMPALME,4); bien=np.ones(len(ss),bool)
    for l in(6.5,8,10,13): a,b=at(ss,l*la); bien&=libre_[((b-ORZ)/M).astype(int),((a-ORX)/M).astype(int)]
    k=0
    while k<len(ss):
        q=k
        while q<len(ss) and bien[q]: q+=1
        if q-k>=6: es.append((int(ss[k]),int(ss[q-1]),6.5*la))
        k=max(q,k+1)
print('estacas',len(es),sum(b-a for a,b,_ in es),'m')
m2=lambda s:round(s-DESDE,1); viejo=lambda s:round(s+VIEJO-DESDE,1); vale=lambda s:s+VIEJO>EMPALME
cosas={t:[[m2(a),m2(b2),*r] for a,b2,*r in v] for t,v in{**L.TIRAS,'estacas':es}.items()}
for t in('coches','palmeras','torres'): cosas[t]=[[m2(a),*r] for a,*r in(L.coches() if t=='coches' else L.SUELTAS[t])]
cosas['camiones']=[[m2(a),*r] for a,*r in L.CAMIONES]; cosas['negocios']=[[m2(a),*r] for a,*r in L.CARTELES]; cosas['marquesinas']=[]
for t,v in vf['cosas'].items():
    for e in v:
        if t in('valla','muro','estacas','quitamiedos'): cosas[t].append([viejo(e[0]),viejo(e[1]),*e[2:]])
        elif t=='negocios' and e[2] in('toldo','pared'): cosas[t].append(e)
        elif t!='marquesinas': cosas[t].append([viejo(e[0]),*e[1:]])
cosas['paradas']=[[m2(a),l] for a,l in L.SUELTAS['paradas']]; cosas['semaforos']=[[m2(a),l] for a,l in L.SUELTAS['semaforos']]; cosas['pasos']=[m2(a) for a in L.SUELTAS['pasos']]; cosas['sitios']=[[t,m2(s),*r] for t,s,*r in L.SITIOS]; cosas['farolas']=[[m2(a),m2(b2),c,l] for a,b2,c,l in L.FAROLAS]
partes=dict(cerca=hc,fina=hf,lejos=LE[b0:b1+1,a0:a1+1].ravel().astype(np.int16),casas=np.array(casas).astype(np.int16).ravel(),arboles=ar.ravel(),usos=U.ravel()); tro={}; b=b''
for n in('cerca','fina','lejos','casas','arboles','usos'): v=partes[n]; tro[n]=[len(b),'uint8' if v.dtype==np.uint8 else 'int16',len(v)]; b+=v.tobytes(); b+=b'\0'*(len(b)%2)
open(SAL+'madera.bin','wb').write(b)
ficha=dict(largo=(i1-i0)*paso,x=x.round(2).tolist(),z=z.round(2).tolist(),y=y.round(2).tolist(),porMetro=2,rotondas=[],autovia=[],sitios=[['La Madera',0]],cerca=cer,fina=fin,lejos=lej,usos=dict(x=ORX+P/2,z=ORZ+P/2,paso=P,nx=nx,nz=nz),trozos=tro,bruto='madera.bin',arbol=[20,4],desde=DESDE,tunel=72,origen=[next(r[c] for r in f['rotondas'] if r['nombre']=='El Molinón') for c in 'xz'],
 otras=otras,rios=[],carteles=[[n,m2(s)] for n,s in f['carteles'] if DESDE+20<s<HASTA],cartelesVuelta=[[n,m2(s)] for n,s in f['cartelesVuelta'] if DESDE+20<s<HASTA],tinte=dict(cerca=['madera_suelo.jpg',ORX,ORZ,W*M,H*M],lejos=['madera_monte.jpg',-5000,-10500,10000,15000]),edificios=ed,autoviaDebajo=aut,cosas=cosas,rodar=[0,m2(10984)])
json.dump(ficha,open(SAL+'madera.json','w'),ensure_ascii=False,separators=(',',':')); ya('listo'); print({n:os.path.getsize(SAL+n)//1024 for n in os.listdir(SAL) if 'madera' in n},len(otras),'calles')
