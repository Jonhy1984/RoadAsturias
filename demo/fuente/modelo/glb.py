"""Paso 2: junta cuerpo, ropa, casco, zapatillas y bici en un solo GLB con huesos, tres niveles de detalle y las arrugas que cambian al pedalear.
   python3 glb.py OBRA salida.glb"""
import sys,os; AQUI=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,AQUI)
from truco import *; from piezas2 import *; import bici,struct,json,time
from scipy.spatial import cKDTree
U,VT=c['U'],c['VT']; SAL=sys.argv[2]; KA=6; T0=time.time()
NE=len(E['ensayos']); PB=E['piezas']; B28=HU+PB; NB=len(B28)
SITIO={'rueda_d':bici.ED,'rueda_t':bici.ET,'bielas':bici.BB,'pedalI':bici.BB-np.array([0,.1725,0]),'pedalD':bici.BB+np.array([0,.1725,0])}
CAB={k:aj(H[k]['cabeza']) for k in HU}; CAB.update({k:np.array(SITIO.get(k,[0,0,0]),float) for k in PB}); cab=np.array([CAB[k] for k in B28])
# matrices de cada ensayo, en ejes del juego: x = R (p - cabeza) + Q
RR=np.array([[np.array(e[k]['R']).reshape(3,3) for k in B28] for e in E['ensayos']]); QQ=np.array([[e[k]['Q'] for k in B28] for e in E['ensayos']]); TT=QQ-np.einsum('ebij,bj->ebi',RR,cab)
Wm=np.zeros((n,NB)); 
for j,k in enumerate(o): Wm[:,B28.index(JEFE[j])]+=W[:,j]
def cuatro(w):   # los cuatro huesos que mas pesan, en 8 bits
    i=np.argsort(-w,1)[:,:4]; v=np.take_along_axis(w,i,1); v/=v.sum(1,keepdims=True); q=np.floor(v*255+.5); q[:,0]+=255-q.sum(1); return i.astype(np.uint8),q.astype(np.uint8)
def norm(P,F): return normales(P,[list(f) for f in F])
def subd(X,fr,sub): P,Fq,_=subdividir(X,fr,sub); return P,Fq
def sube(attr,fr,sub):   # cualquier dato por vertice, subdividido igual que la malla
    a=attr.reshape(len(attr),-1); m=a.shape[1]; a=np.c_[a,np.zeros((len(a),(-m)%3))]; r=np.hstack([subd(a[:,i:i+3],fr,sub)[0] for i in range(0,a.shape[1],3)])[:,:m]; return r.reshape(len(r),*attr.shape[1:])
EN=[np.load(f'{OBRA}/ensayo{i}.npz') for i in range(NE)]
PZ=[]   # cada pieza: mat, P (reposo, ejes del juego), F, w (n x NB), X [ensayos] o None, N, uv (por esquina), rep, corte
def pieza(mat,P,F_,w,X=None,NX=None,uv=None,rep=None,corte=None,ang=None): PZ.append(dict(mat=mat,P=P,F=[list(map(int,f)) for f in F_],w=w,X=X,NX=NX,uv=uv,rep=P if rep is None else rep,corte=corte,ang=ang))
def rigido(m,hueso): w=np.zeros((m,NB)); w[:,B28.index(hueso)]=1; return w
peso_=lambda f: W[:,[i for i,k in enumerate(o) if f(k)]].sum(1)
def recorta(fr,sel):   # caras que quedan y sus vertices, renumerados
    us=np.array(sorted({v for f in fr for v in f})); m=-np.ones(sel,int); m[us]=np.arange(len(us)); return us,[[int(m[v]) for v in f] for f in fr]
# --- piel: la cabeza tal cual; brazos y piernas, un punto mas finos
fl,Ll=(lambda r:(r[0],r[1]))((lambda:(lambda P:(np.where(P[:,0]>=0,frac('lowerleg01','foot','.L'),frac('lowerleg01','foot','.R')),np.linalg.norm(H['foot.L']['cabeza']-H['lowerleg01.L']['cabeza'])))(V))())
pie=peso_(lambda k:k.startswith('toe') or k[:-2]=='foot'); mano=peso_(lambda k:k.startswith(('wrist','finger','metacarpal'))); lej=peso_(lambda k:k.startswith('lowerarm')); fa=np.where(izq,frac('lowerarm01','wrist','.L'),frac('lowerarm01','wrist','.R'))
ocu=tap|((pie>.3)&(fl>.9))|(fl>.72)&(pierna>.5)|((mano+lej*(fa>.93))>.95)&(peso_(lambda k:k.startswith('finger'))<.6)
cabe=(hc>-.06)&(brazo<.3)&(z>.5)
Fi=[i for i,f in enumerate(F) if not all(ocu[v] for v in f)]
def de_cuerpo(mat,idx,sub,off=0.,corte=None,uv=True):
    us,fr=recorta([F[i] for i in idx],n); uvc=np.array([VT[t] for i in idx for t in U[i]])
    NV=normales(V,F)[us]
    f=(lambda X:subd(X,fr,sub)) if sub else (lambda X:(X,fr))
    base=V[us]+NV*off; P,Fq=f(base); w=sube(Wm[us],fr,sub) if sub else Wm[us]
    X=[];NX=[]
    for e in EN:
        x=e['piel'].astype(float); nx=normales(x,F)[us]; q,_=f(x[us]+nx*off); X.append(q); NX.append(norm(q,Fq) if sub else nx)
    if sub:   # las uv, por esquina, con el mismo reparto
        ver.limpiar(); ob=ver.malla('t',base,fr,UV=uvc,U=[list(range(4*i,4*i+len(g))) for i,g in enumerate(fr)] ,sub=sub); me=ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); u=np.empty(len(me.loops)*2,np.float32); me.uv_layers[0].data.foreach_get('uv',u); uvc=u.reshape(-1,2)
    rep=sube(V[us],fr,sub) if sub else V[us]; ct=None
    if corte is not None: ct=corte(us); ct=sube(ct[:,None],fr,sub)[:,0] if sub else ct
    pieza(mat,aj(P),Fq,w,[aj(x) for x in X],[aj(x) for x in NX],uvc if uv else None,aj(rep),ct)
assert all(len(f)==4 for f in F)
basta=cabe|(peso_(lambda k:k.startswith('finger'))>.2)
de_cuerpo('piel',[i for i in Fi if all(basta[v] for v in F[i])],0)
de_cuerpo('piel',[i for i in Fi if not all(basta[v] for v in F[i])],1)
# --- calcetines y guantes
pe=peso_(lambda k:k.startswith(('lowerleg','foot','toe')))
de_cuerpo('calcetin',[i for i,f in enumerate(F) if all((fl[v]>.50)&(pe[v]>.5) for v in f) and not all((pie[v]>.6)&(fl[v]>1.02) for v in f)],1,.0021,lambda us:(fl[us]-.60)*Ll,False)
def cg(us):
    P=V[us]; r=np.empty(len(P))
    for l,s in(('.L',P[:,0]>=0),('.R',P[:,0]<0)):
        w_,h=H['wrist'+l]['cabeza'],H['finger3-2'+l]['cabeza']; e=uni(h-w_); t=(P-w_)@e; r[s]=np.minimum(np.linalg.norm(h-w_)-.004-t,t+.022)[s]
    return r
de_cuerpo('guante',[i for i,f in enumerate(F) if all((mano[v]+lej[v]*(fa[v]>.8))>.5 for v in f)],0,.0014,cg,False)
# --- maillot y culote: se arrugan en fino y se guardan en basto, con las normales de lo fino
def frac2(P,a,b):
    r=np.empty(len(P)); L_=0
    for l,s in(('.L',P[:,0]>=0),('.R',P[:,0]<0)): p,q=H[a+l]['cabeza'],H[b+l]['cabeza']; e=q-p; r[s]=(((P-p)@e)/(e@e))[s]; L_=np.linalg.norm(e)
    return r,L_
for nom in('maillot','culote'):
    sel=PRENDAS[nom][0]; us,fr=recorta([f for f in F if all(sel[v] for v in f)],n); P2,F2=subd(S[us],fr,2); P1,F1=subd(S[us],fr,1); d,ix=cKDTree(P2).query(P1); print(nom,'encaje',d.max())
    X=[];NX=[]
    for e in EN: x=e[nom].astype(float); X.append(aj(x[ix])); NX.append(aj(norm(x,F2)[ix]))
    Rp=P1
    if nom=='maillot':
        fb_,L_=frac2(Rp,'upperarm01','lowerarm01'); br=np.abs(Rp[:,0])>.20; inc=np.array([0,-.42,1]); inc/=np.linalg.norm(inc); h_=(Rp-H['neck01']['cabeza'])@inc
        ct=np.minimum(Rp[:,2]-np.interp(Rp[:,1],[-.12,.0,.10],[.192,.175,.150]),.004-h_); ct=np.where(br,np.minimum((.80-fb_)*L_,.3),ct)
    else: fp_,L_=frac2(Rp,'upperleg01','lowerleg01'); ct=np.minimum((.70-fp_)*L_,.3-Rp[:,2])
    qu=[f for f in F1 if not all(ct[v]<-.002 for v in f)]; k,fr2=recorta(qu,len(P1))
    pieza(nom,aj(P1[k]),fr2,sube(Wm[us],fr,1)[k],[x[k] for x in X],[x[k] for x in NX],None,aj(Rp[k]),ct[k])
# --- cabeza: casco, cintas, gafas y pelo
def adelgaza(P,F_,cara,plano=0):   # menos triangulos sin perder la forma
    ob=obj('x',P,F_); 
    if plano: x=ob.modifiers.new('p','DECIMATE'); x.decimate_type='DISSOLVE'; x.angle_limit=plano; aplicar(ob)
    t=ob.modifiers.new('t','TRIANGULATE'); aplicar(ob); nf=len(ob.data.polygons)
    if nf>cara: x=ob.modifiers.new('d','DECIMATE'); x.ratio=cara/nf; aplicar(ob)
    m=ob.data; Q=np.array([v.co for v in m.vertices]).reshape(-1,3); G=[list(p.vertices) for p in m.polygons]; bpy.data.objects.remove(ob); return Q,G
ver.limpiar(); bvh=BVHTree.FromPolygons([tuple(v) for v in V],[tuple(map(int,f)) for f in F])
a,i_=casco()
for ob,mt,k in((a,'casco',8500),(i_,'interior',900)):
    m=ob.data; P=np.array([v.co for v in m.vertices]); Fc=[list(p.vertices) for p in m.polygons]; bpy.data.objects.remove(ob); P,Fc=adelgaza(P,Fc,k); pieza(mt,aj(P),Fc,rigido(len(P),'head'),ang=.6)
for v,f in cintas(bvh): v,f=adelgaza(v,f,70); pieza('correa',aj(v),f,rigido(len(v),'head'),ang=.6)
l_,mo=gafas(); v,f=adelgaza(*l_,900); pieza('lente',aj(v),f,rigido(len(v),'head'),ang=.8)
for v,f in mo: v,f=adelgaza(v,f,260); pieza('montura',aj(v),f,rigido(len(v),'head'),ang=.6)
zo=(V[:,2]>.78)&(peso_(lambda k:k in('head','neck03','neck02') or k.startswith(('temporalis','occ')))>.5)&(V[:,1]>-.075)&(V[:,2]<.935)
us,fr=recorta([f for f in F if all(zo[v] for v in f)],n); pieza('pelo',aj(V[us]),fr,rigido(len(us),'head'))
# --- zapatillas
for s,l in((1,'.L'),(-1,'.R')):
    an=H['foot'+l]['cabeza']; dd=H['toe3-1'+l]['cabeza']-an; yaw=np.arctan2(dd[0],-dd[1]); Rz_=rot([0,0,1],yaw)
    for mt,v,f in zapato(s):
        v,f=adelgaza(np.array(v),f,{'zapato':2600,'suela':700}.get(mt,160)); rep=aj(v*np.array([s,1,1])); pieza({'cala':'cala','cable':'negro'}.get(mt,mt),aj(v@Rz_.T+an),f,rigido(len(v),'foot'+l),rep=rep,ang=.7)
# --- bici: por material y pieza
por={}
for p in bici.todo():
    m={'pantalla':'negro','cadena':'cadena'}.get(p['m'],p['m']); e=por.setdefault((p['g'],m),([],[],[0])); k=e[2][0]; e[0].append(p['V']); e[1].extend([[i+k for i in f] for f in p['F']]); e[2][0]+=len(p['V'])
TOPE_={('cuadro','carbono'):6500,('direccion','carbono'):4200,('cuadro','cadena'):4000,('cuadro','acero'):700,('rueda_t','acero'):3600,('rueda_d','acero'):1900,('bielas','negro'):2600,('bielas','acero'):900,('cuadro','negro'):1500,('direccion','negro'):2200,('cuadro','bidon'):900,('cuadro','cable'):400,('direccion','cable'):200,('cuadro','aluminio'):300,('direccion','aluminio'):300,('rueda_d','aluminio'):300,('rueda_t','aluminio'):300,('pedalI','negro'):500,('pedalD','negro'):500,('rueda_d','negro'):600,('rueda_t','negro'):600,('rueda_d','carbono_mate'):2600,('rueda_t','carbono_mate'):2600,('rueda_d','goma'):1900,('rueda_t','goma'):1900}
for (g,m),(v,f,_) in por.items():
    v=np.vstack(v); k=TOPE_.get((g,m),1500); P,Fc=adelgaza(v,f,k); s0=CAB[g]; pieza(m,P+s0,Fc,rigido(len(P),g),rep=P,ang=.7)
print('piezas',len(PZ),'triangulos',sum(len(f)-2 for p in PZ for f in p['F']),round(time.time()-T0,1))
# ---------- Las arrugas y los pliegues: lo que hay que mover cada punto en reposo para que al doblarse quede como el ensayo ----------
def matrices(w,e): return np.einsum('vb,bij->vij',w,RR[e]),w@TT[e]
def w4(p):
    i,q=cuatro(p['w']); w=np.zeros_like(p['w']); np.put_along_axis(w,i.astype(int),q/255.,1); return w
bl=[p for p in PZ if p['X'] is not None]; DD=[]
for p in bl:
    w=w4(p); x0=[];n0=[]
    for e in range(NE):
        A,b=matrices(w,e); Ai=np.linalg.inv(A); x0.append(np.einsum('vij,vj->vi',Ai,p['X'][e]-b)); q=np.einsum('vij,vj->vi',Ai,p['NX'][e]); n0.append(q/np.maximum(np.linalg.norm(q,axis=1,keepdims=True),1e-9))
    x0=np.array(x0);n0=np.array(n0); med=np.median(x0,0); x0=med+np.clip(x0-med,-.06,.06)   # donde los huesos se cruzan, sin dar saltos
    p['P']=x0.mean(0); nm=n0.mean(0); p['N']=nm/np.maximum(np.linalg.norm(nm,axis=1,keepdims=True),1e-9); DD.append((x0-p['P'],n0-p['N']))
A=np.concatenate([np.concatenate([d.reshape(NE,-1),.012*m.reshape(NE,-1)],1) for d,m in DD],1); u_,s_,vt=np.linalg.svd(A,full_matrices=False); print('varianza',np.round(np.cumsum(s_**2)/np.sum(s_**2),3))
C=u_[:,:KA]*s_[:KA]; esc=np.abs(C).max(0); C=C/esc; Bs=vt[:KA]*esc[:,None]; k=0
for p,(d,m) in zip(bl,DD):
    q=d[0].size; p['DP']=Bs[:,k:k+q].reshape(KA,-1,3); k+=q; p['DN']=Bs[:,k:k+q].reshape(KA,-1,3)/.012; k+=q
    er=np.linalg.norm(np.einsum('ek,kvi->evi',C,p['DP'])-d,axis=2); print(p['mat'],len(p['P']),'error mm: medio %.2f p99 %.2f max %.1f'%(er.mean()*1e3,np.percentile(er,99)*1e3,er.max()*1e3),'mueve max mm %.0f'%(np.abs(d).max()*1e3))
# ---------- Normales y sombra de contacto ----------
def poner_en(e,p):
    P=p['P']+np.einsum('k,kvi->vi',C[e],p['DP']) if 'DP' in p else p['P']; A,b=matrices(w4(p),e); return np.einsum('vij,vj->vi',A,P)+b
def hornear_ao(e,muestras):
    ver.limpiar(); esc_=bpy.context.scene; obs=[]
    for p in PZ:
        m=bpy.data.meshes.new('m'); m.from_pydata([tuple(v) for v in poner_en(e,p)@G2B.T],[],p['F']); ob=bpy.data.objects.new('m',m); esc_.collection.objects.link(ob); obs.append(ob)
    esc_.render.engine='CYCLES'; esc_.cycles.samples=muestras; esc_.world=bpy.data.worlds.new('w'); esc_.world.light_settings.distance=.35; su=bpy.data.meshes.new('s'); su.from_pydata([(-9,-9,0),(9,-9,0),(9,9,0),(-9,9,0)],[],[(0,1,2,3)]); esc_.collection.objects.link(bpy.data.objects.new('s',su))
    esc_.render.bake.target='VERTEX_COLORS'; mt=bpy.data.materials.new('b'); mt.use_nodes=True; bpy.ops.object.select_all(action='DESELECT')
    for ob in obs: ob.data.materials.append(mt); a=ob.data.color_attributes.new('ao','FLOAT_COLOR','POINT'); ob.data.color_attributes.active_color=a; ob.select_set(True)
    bpy.context.view_layer.objects.active=obs[0]; bpy.ops.object.bake(type='AO',target='VERTEX_COLORS'); r=[]
    for ob in obs: a=np.empty(len(ob.data.vertices)*4,np.float32); ob.data.color_attributes['ao'].data.foreach_get('color',a); r.append(a.reshape(-1,4)[:,0].copy())
    return r
ao=[hornear_ao(e,40) for e in(1,5)]
for k,p in enumerate(PZ): p['ao']=(ao[0][k]+ao[1][k])/2
print('ao',round(time.time()-T0,1))
# ---------- Vertices sueltos: se parten donde hay canto o costura de dibujo ----------
def suelta(p):
    m=bpy.data.meshes.new('x'); m.from_pydata([tuple(v) for v in p['P']],[],p['F'])
    if p['ang']: 
        bm=bmesh.new(); bm.from_mesh(m); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(m); bm.free(); ob=bpy.data.objects.new('x',m); bpy.context.scene.collection.objects.link(ob); bpy.context.view_layer.objects.active=ob; bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.ops.object.shade_smooth_by_angle(angle=p['ang'])
    m.calc_loop_triangles(); nl=len(m.loops); vi=np.empty(nl,np.int32); m.loops.foreach_get('vertex_index',vi); tr=np.empty(len(m.loop_triangles)*3,np.int32); m.loop_triangles.foreach_get('loops',tr)
    if 'N' in p: no=p['N'][vi]
    else:
        no=np.empty(nl*3,np.float32); m.corner_normals.foreach_get('vector',no); no=no.reshape(-1,3)
        if not p['ang']: no=norm(p['P'],p['F'])[vi]
    cl=[vi,np.round(no*100)]
    if p['uv'] is not None: cl.append(np.round(np.asarray(p['uv'])*8192))
    _,ix,inv=np.unique(np.column_stack(cl).astype(np.int64),axis=0,return_index=True,return_inverse=True); v=vi[ix]; ji,jw=cuatro(p['w'])
    r=dict(mat=p['mat'],P=p['P'][v],N=no[ix],I=inv.ravel()[tr].astype(np.uint32),J=ji[v],W=jw[v],rep=p['rep'][v],ao=p['ao'][v],corte=(p['corte'][v] if p['corte'] is not None else np.full(len(v),.3)),uv=(np.asarray(p['uv'])[ix] if p['uv'] is not None else np.zeros((len(v),2))))
    if 'DP' in p: r['DP']=p['DP'][:,v]; r['DN']=p['DN'][:,v]
    return r
def funde(L):
    con=any('DP' in p for p in L); r=dict(mat=L[0]['mat']); k=0; I_=[]
    for p in L: I_.append(p['I']+k); k+=len(p['P'])
    for a in('P','N','J','W','rep','ao','corte','uv')+(('id',) if 'id' in L[0] else ()): r[a]=np.concatenate([p[a] for p in L])
    if con: 
        for a in('DP','DN'): r[a]=np.concatenate([p.get(a,np.zeros((KA,len(p['P']),3))) for p in L],1)
    r['I']=np.concatenate(I_); return r
ver.limpiar(); SU=[suelta(p) for p in PZ]; MATS=sorted({p['mat'] for p in SU}); CERCA=[funde([p for p in SU if p['mat']==m]) for m in MATS]
# ---------- De lejos: una sola malla, con el material apuntado en cada punto ----------
CLASES=['piel','maillot','culote','calcetin','guante','casco','interior','correa','lente','zapato','suela','cala','pelo','carbono','carbono_mate','goma','goma_maneta','cinta','sillin','negro','acero','aluminio','cadena','cable','bidon','montura']
assert set(MATS)<=set(CLASES),set(MATS)-set(CLASES)
def nivel(cuotas,fuera):
    L=[]
    for p in SU_:
        k=cuotas.get(p['mat'],cuotas['*'])
        if p['mat'] in fuera: continue
        nf=len(p['F2']); k=max(4,int(nf*k)); ob=obj('x',p['P'],p['F2']); 
        if nf>k: x=ob.modifiers.new('d','DECIMATE'); x.ratio=k/nf; aplicar(ob)
        m=ob.data; P=np.array([v.co for v in m.vertices]).reshape(-1,3); G=np.array([list(q.vertices) for q in m.polygons]); bpy.data.objects.remove(ob)
        if not len(G): continue
        d,j=cKDTree(p['P']).query(P); w=p['w'][j]; q=dict(mat=p['mat'],P=P,F=G.tolist(),w=w,uv=None,rep=p['rep'][j],corte=None if p['corte'] is None else p['corte'][j],ao=p['ao'][j],ang=1.6)
        if 'N' in p: q['N']=p['N'][j]; q['ang']=None
        s=suelta(q); s['id']=np.full(len(s['P']),CLASES.index(p['mat'])); L.append(s)
    return funde(L)
SU_=[]
for p in PZ:
    q=dict(p); q['F2']=[t for f in p['F'] for t in([[f[0],f[a],f[a+1]] for a in range(1,len(f)-1)])]
    if p['corte'] is not None: q['F2']=[t for t in q['F2'] if min(p['corte'][v] for v in t)>-.004]
    SU_.append(q)
MEDIO=nivel({'*':.13,'piel':.2,'maillot':.2,'culote':.22,'calcetin':.25,'guante':.16,'casco':.16,'goma':.36,'carbono_mate':.22,'cadena':.06,'acero':.12,'correa':.35,'carbono':.2},{'interior','cable','cala'})
LEJOS=nivel({'*':.02,'piel':.035,'maillot':.035,'culote':.04,'calcetin':.05,'guante':.03,'casco':.03,'goma':.13,'carbono_mate':.05,'negro':.03,'carbono':.05,'pelo':.15},{'interior','cable','cala','correa','cadena','lente','sillin','cinta','aluminio','acero','bidon','goma_maneta','suela'})
# ---------- El archivo ----------
bl_=[];bv=[];ac=[];pos=0
TIPO={np.dtype(np.float32):5126,np.dtype(np.int16):5122,np.dtype(np.uint16):5123,np.dtype(np.uint8):5121,np.dtype(np.int8):5120,np.dtype(np.uint32):5125}
def mete(a,tipo,norma=False,objetivo=34962,lim=False):
    global pos
    a=np.ascontiguousarray(a); comp=dict(SCALAR=1,VEC2=2,VEC3=3,VEC4=4,MAT4=16)[tipo]; e=dict(bufferView=len(bv),componentType=TIPO[a.dtype],count=len(a),type=tipo)
    if norma: e['normalized']=True
    if lim: e['min']=[int(x) if a.dtype.kind!='f' else float(x) for x in np.atleast_1d(a[:,:comp].min(0) if a.ndim>1 else a.min())]; e['max']=[int(x) if a.dtype.kind!='f' else float(x) for x in np.atleast_1d(a[:,:comp].max(0) if a.ndim>1 else a.max())]
    b=a.tobytes(); v=dict(buffer=0,byteOffset=pos,byteLength=len(b)); 
    if objetivo: v['target']=objetivo
    if a.ndim>1 and a.shape[1]!=comp: v['byteStride']=a.shape[1]*a.dtype.itemsize
    bv.append(v); bl_.append(b); pos+=len(b); k=(-len(b))%4; bl_.append(b'\0'*k); pos+=k; ac.append(e); return len(ac)-1
i16=lambda a:np.c_[np.round(np.clip(a,-1,1)*32767),np.zeros(len(a))].astype(np.int16)
i8=lambda a:np.c_[np.round(np.clip(a,-1,1)*127),np.zeros(len(a))].astype(np.int8)
def malla(p,nombre):
    at=dict(POSITION=mete(i16(p['P']),'VEC3',True,lim=True),NORMAL=mete(i8(p['N']),'VEC3',True),JOINTS_0=mete(p['J'],'VEC4'),WEIGHTS_0=mete(p['W'],'VEC4',True),_REPOSO=mete(i16(p['rep']),'VEC3',True),
        _DATOS=mete(np.c_[np.round(p['ao']*32767),np.round(np.clip(p['corte'],-.3,.3)/.3*32767)].astype(np.int16),'VEC2',True))
    if 'id' in p: at['_CLASE']=mete(np.c_[p['id'],p['id']*0,p['id']*0,p['id']*0].astype(np.uint8),'VEC4')
    if p['mat']=='piel' and 'id' not in p: at['TEXCOORD_0']=mete(np.round(np.clip(p['uv'],0,1)*65535).astype(np.uint16),'VEC2',True)
    I_=p['I']; I_=I_.astype(np.uint16) if len(p['P'])<65536 else I_; pr=dict(attributes=at,indices=mete(I_,'SCALAR',objetivo=34963),material=0); r=dict(name=nombre,primitives=[pr])
    if 'DP' in p: pr['targets']=[dict(POSITION=mete(i16(d),'VEC3',True,lim=True),NORMAL=mete(i8(m/2),'VEC3',True)) for d,m in zip(p['DP'],p['DN'])]; r['weights']=[0]*KA
    print('%-22s puntos %6d triangulos %6d'%(nombre,len(p['P']),len(p['I'])//3)); return r
MA=[malla(p,'cerca_'+p['mat']) for p in CERCA]+[malla(MEDIO,'medio'),malla(LEJOS,'lejos')]
print('cerca',sum(len(p['I'])//3 for p in CERCA),'puntos',sum(len(p['P']) for p in CERCA))
inv=np.zeros((NB,4,4),np.float32); inv[:]=np.eye(4); inv[:,3,:3]=-cab   # por columnas
ib=mete(inv.reshape(NB,16),'MAT4',objetivo=None)
padres={k:H[k]['padre'] for k in HU}
def sube_(k):
    q=padres[k]
    while q and q not in HU: q=JEFE[o.index(q)] if JEFE[o.index(q)]!=k else H[q]['padre']
    return q
nod=[]; hijos={}
for k in B28: hijos.setdefault((sube_(k) if k in HU else {'cuadro':None,'direccion':'cuadro','rueda_d':'direccion'}.get(k,'cuadro')),[]).append(k)
for k in B28:
    q=next((a for a,v in hijos.items() if k in v),None); t=CAB[k]-(CAB[q] if q else 0); e=dict(name=k,translation=[float(x) for x in t]); 
    if k in hijos: e['children']=[B28.index(x) for x in hijos[k]]
    nod.append(e)
for i,m in enumerate(MA): nod.append(dict(name=m['name'],mesh=i,skin=0))
g=dict(asset=dict(version='2.0',generator='RoadAsturias',copyright='Cuerpo: MakeHuman (CC0). Bici, ropa y casco: RoadAsturias.'),extensionsUsed=['KHR_mesh_quantization'],extensionsRequired=['KHR_mesh_quantization'],scene=0,scenes=[dict(nodes=[B28.index(k) for k in hijos[None]]+list(range(NB,NB+len(MA))),extras=dict(reposo=json.load(open(OBRA+'/reposo.json')) and {k:v for k,v in json.load(open(OBRA+'/reposo.json')).items() if k in HU or k[:-2] in('finger3-1','finger2-1','finger5-1','toe3-1')},pliegues=np.round(C,4).tolist(),clases=CLASES))],
    nodes=nod,meshes=MA,skins=[dict(joints=list(range(NB)),inverseBindMatrices=ib)],materials=[dict(name='base',pbrMetallicRoughness=dict(baseColorFactor=[.6,.6,.6,1],metallicFactor=0,roughnessFactor=.7))],accessors=ac,bufferViews=bv,buffers=[dict(byteLength=pos)])
j=json.dumps(g,separators=(',',':')).encode(); j+=b' '*((-len(j))%4); b=b''.join(bl_); open(SAL,'wb').write(struct.pack('<III',0x46546C67,2,28+len(j)+len(b))+struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(b),0x004E4942)+b); print('MB',round(os.path.getsize(SAL)/1e6,2),'s',round(time.time()-T0,1))

import gzip; open(SAL+'.gz','wb').write(gzip.compress(open(SAL,'rb').read(),9,mtime=0)); print('MB comprimido',round(os.path.getsize(SAL+'.gz')/1e6,2))
