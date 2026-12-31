from vecinos import *
from PIL import ImageEnhance
def fuente(ruta,ref,yaw,roles,raiz,quita_marcha=False):
    g=Glb(O+ruta);Y=rumbo(yaw);nn={r:next(n for n in g.nombre if n==x or n.startswith(x+'_') and n[len(x)+1:].isdigit()) for r,x in roles.items()}
    def tomar(n,fps,des=0,dura=1e9,marcha=False):
        F,fin=g.anim(n,fps);F=F[int(des*fps):int(min(fin,des+dura)*fps)];W=[cadena(g,*f,yaw=Y) for f in F]
        if marcha:
            r=g.nombre.index(raiz);a,b=W[0][r][:3,3],W[-1][r][:3,3];v=(b-a)/max(1,len(W)-1)
            for k,m in enumerate(W):m[:,0,3]-=v[0]*k;m[:,2,3]-=v[2]*k
        return W
    R=tomar(ref,10)[0];ix={r:g.nombre.index(n) for r,n in nn.items()}
    return dict(g=g,tomar=tomar,R={r:sin_escala(R[i]) for r,i in ix.items()},ix=ix,W0=R,alto=R[ix['muslo']][1,3])
LAD={'I':'L','D':'R'}
def por_lados(d):return {k.replace('#',a):v.replace('#',b) for k,v in d.items() for a,b in LAD.items()} if d else {}
BURRO=fuente('burro_andante.glb','H_Idle_01',np.radians(-90),{'pelvis':'Pelvis','lomo1':'Spine','lomo2':'Spine1','lomo3':'Spine2','cuello1':'Neck','cuello2':'Neck1','cuello3':'Neck2','cabeza':'Head','muslo':'L_Thigh','cola1':'Tail01','cola2':'Tail03','cola3':'Tail04',
  **{k+a:b+'_'+v for a,b in LAD.items() for k,v in dict(muslo='Thigh',rodilla='Calf',corvejon='HorseLink',menudillo='Foot',hombro='Clavicle',brazo='UpperArm',cana='Forearm',mano='Hand').items()}},'CG_01')
LOBO=fuente('lobo_andante.glb','01_Idle',0,{'pelvis':'pelvis','lomo1':'spine_01','lomo2':'spine_03','lomo3':'spine_05','cuello1':'neck_01','cuello2':'neck_02','cuello3':'neck_03','cabeza':'head','muslo':'thigh_L','cola1':'tail_01','cola2':'tail_03','cola3':'tail_05','cola4':'tail_07',
  **{k+a:v+'_'+b for a,b in LAD.items() for k,v in dict(muslo='thigh',rodilla='shin',corvejon='foot',menudillo='toes',hombro='scapula',brazo='upperarm',cana='forearm',mano='hand',dedos='fingers').items()}},'root_115')
def rocket(pre,cuello,cola,caballo=True):
    m={'Pelvis':'pelvis','Spine':'lomo1','Spine1':'lomo2','Spine2':'lomo3','Head':'cabeza','Tail':'cola1','Tail1':'cola2','Tail2':'cola3','Tail3':'cola4'}
    m.update({'Neck':'cuello1','Neck1':'cuello2' if cuello>2 else 'cuello3','Neck2':'cuello3'})
    for a,b in LAD.items():
        m.update({f'{b} Thigh':'muslo'+a,f'{b} Calf':'rodilla'+a,f'{b} Foot':'corvejon'+a,f'{b} Toe0':'menudillo'+a})
        m.update({f'{b} UpperArm':'hombro'+a,f'{b} Forearm':'brazo'+a,f'{b} Hand':'cana'+a,f'{b} Finger0':'mano'+a} if caballo else {f'{b} Clavicle':'hombro'+a,f'{b} UpperArm':'brazo'+a,f'{b} Forearm':'cana'+a,f'{b} Hand':'mano'+a,f'{b} Finger0':'dedos'+a})
    return {f'{pre} {k}':v for k,v in m.items()}
def nombre_baja(v):return v.nombre=='caballo' # la cola del caballo viene estirada: se deja caer
def traspasar(v,F,Ws,mapa,sube=1.,mas=None,cola=1.):
    """Los giros de otro animal, contados desde su postura de pie, puestos sobre la de este"""
    g=v.g;R0=sin_escala(v.W0);fij=[];r=None;pel=next(n for n in g.nombre if n.endswith('Pelvis'));pi=g.nombre.index(pel);k=v.W0[pi][1,3]/F['alto'];out=[]
    for j,W in enumerate(Ws):
        fj={}
        for n,rol in mapa.items():
            if n not in g.nombre:continue
            if rol.startswith('cola') and (not cola or rol not in F['ix'] or nombre_baja(v)):fj[n]=R0[g.nombre.index(n)];continue
            if rol not in F['ix']:continue
            fj[n]=sin_escala(W[F['ix'][rol]])@F['R'][rol].T@R0[g.nombre.index(n)]
        if mas:
            for n,m in mas(j,len(Ws)).items():fj[n]=m@fj.get(n,R0[g.nombre.index(n)])
        out.append(cadena(g,*v.ref,fija=fj,yaw=v.yaw))
    return out
PARTE=dict(muslo=0,rodilla=.35,corvejon=.75,menudillo=1,hombro=0,brazo=.35,cana=.75,mano=1,dedos=1)
def asentar(v,F,Ws,mapa):
    """Cada pata, a la altura que lleva la del animal de donde sale el paso: se estira o se encoge un poco, repartido de arriba abajo"""
    roles={n:r for n,r in mapa.items() if n in v.quedan and r[-1] in 'ID' and r[:-1] in PARTE};k=v.W0[v.g.nombre.index(next(n for n in v.g.nombre if n.endswith('Pelvis')))][1,3]/F['alto'];grupos=[]
    for lado in 'ID':
        for parte in (('muslo','rodilla','corvejon','menudillo'),('hombro','brazo','cana','mano','dedos')):
            hs={n:PARTE[r[:-1]] for n,r in roles.items() if r[-1]==lado and r[:-1] in parte};fin=[n for n,f in hs.items() if f==1]
            for n in v.quedan:
                if n.endswith(('Toe01','Finger01')) and any(n.startswith(q) for q in fin):hs[n]=1
            q=[f for f in ('dedos','mano') if f+lado in F['ix']][0] if 'mano' in parte else 'menudillo';y=np.array([W[F['ix'][q+lado]][1,3] for W in Ws]);grupos.append((hs,np.isin(v.dom,[n for n,f in hs.items() if f==1]),(y-y.min())*k))
    def post(A):
        A=A.copy();Y=np.array([[v.piel(a,c)[:,1].min()-m[j] for j,a in enumerate(A)] for _,c,m in grupos]);A[:,:,1,3]-=Y.mean();Y-=Y.mean()
        for (hs,_,_),d in zip(grupos,Y):
            for n,f in hs.items():A[:,v.quedan.index(n),1,3]-=d*f
        return A
    return post
def hocico(v,A):
    q=np.isin(v.dom,[n for n in v.quedan if n.endswith(('Head','Mouth','mouth'))]);return np.array([v.piel(a,q)[:,1].min() for a in A])
def copiar(v,nombre,F,Ws,mapa,mas=None,cola=1,**k):v.meter(nombre,traspasar(v,F,Ws,mapa,mas=mas,cola=cola),post=asentar(v,F,Ws,mapa),**k)
def pastar(v,F,Ws,mapa,pies,nombre='pasta',meta=.03,**k):
    """Baja el cuello lo justo para que el hocico llegue a la hierba"""
    g=v.g;pre=next(iter(mapa)).rsplit(' ',1)[0]
    baja=np.array([W[F['ix']['cabeza']][1,3] for W in Ws]);p=(baja.max()-baja)/max(1e-6,np.ptp(baja)) if np.ptp(baja)>.35 else np.ones(len(Ws));cu=[n for n in mapa if mapa[n].startswith('cuello')]
    def con(a):return traspasar(v,F,Ws,mapa,mas=lambda j,_:{n:rx(rad(a*p[j])) for n in cu+[n for n in mapa if mapa[n]=='cabeza']})
    post=asentar(v,F,Ws,mapa);lo,hi=-60,70
    for _ in range(9):
        a=(lo+hi)/2;A=post(np.stack([v.S(W) for W in con(a)]));h=hocico(v,A).min()
        if h>meta:lo=a
        else:hi=a
    print('   cuello',nombre,round(a,1));v.meter(nombre,con(a),pies=pies,post=post,**k)
def foto_animal(v,mano=None,tam=768):
    im,_=v.g.color(v.partes[0]);im=im.convert('RGB').resize((tam,tam),Image.LANCZOS);im=mano(im) if mano else im;v.U=np.clip(v.U,.001,.999);return im
def al_paso(v,n=20,T=1.18,vel=1.32,pisa=.62):
    """El paso de un caballo, con sus cuatro tiempos: pata, mano del mismo lado, la otra pata y la otra mano. Cada casco sigue su camino y la pata se dobla para llegar"""
    g=v.g;R0=sin_escala(v.W0);pre=next(q for q in g.nombre if q.endswith(' Pelvis')).rsplit(' ',1)[0];ix=lambda q:g.nombre.index(f'{pre} {q}')
    an=lambda d:np.arctan2(d[2],d[1]);curva=lambda f,xs,ys:np.interp(f%1,xs,ys);sua=lambda t:t*t*(3-2*t);med=vel*T*pisa/2;out=[];corto=0
    ph=(lambda M,q:M[ix(q)][:3,3])
    for j in range(n):
        t=j/n;b=np.cos(4*np.pi*(t-.04));cab=4.*np.cos(4*np.pi*(t-.1))
        suma={f'{pre} {q}':m for q,m in {'Pelvis':rz(rad(1.6*np.sin(2*np.pi*t)))@ry(rad(2.*np.cos(2*np.pi*t))),'Spine1':ry(rad(-1.6*np.cos(2*np.pi*t))),'Neck':rx(rad(5+cab)),'Neck1':rx(rad(3+cab*.5)),'Head':rx(rad(-5-cab*.6))}.items()}
        M=cadena(g,*v.ref,suma=suma,yaw=v.yaw);M[:,1,3]-=.03;fija={q:R0[g.nombre.index(q)] for q in g.nombre if ' Tail' in q}
        for lado,o in (('L',0.),('R',.5)):
            for (A,B,C,D),des,tras in ((('Thigh','Calf','Foot','Toe0'),0.,True),(('UpperArm','Forearm','Hand','Finger0'),.25,False)):
                a,b_,c,d=(f'{lado} {q}' for q in (A,B,C,D));f=(t-o-des)%1;W0=v.W0
                if f<pisa:z=med*(1-2*f/pisa);y=0.;u=0.
                else:
                    u=(f-pisa)/(1-pisa);z=med*(2*sua(u)-1);y=(.10 if tras else .13)*np.sin(np.pi*u**.8)
                # Lo que se inclina la caña, y lo que se dobla el casco
                if tras:gi=curva(f,[0,.3,pisa,.72,.85,.95,1],[-10,4,34,50,30,-2,-10]);ca=curva(f,[0,.08,.5,pisa,.74,.9,1],[-6,0,0,34,62,8,-6])
                else:gi=curva(f,[0,.3,pisa,.74,.86,.96,1],[-19,2,27,74,42,-12,-19]);ca=curva(f,[0,.08,.5,pisa,.74,.9,1],[-6,0,0,34,88,12,-6])
                gi,ca=rad(gi),rad(ca);h0=W0[ix(d)][:3,3];cad=W0[ix(a)][:3,3]
                pie=h0+np.array([0,y,z+(.0 if tras else .02)]);
                # Al levantar el talón, el menudillo sube
                pie=pie+np.array([0,.10*np.sin(max(0,ca))*(f>=.5),0]);corv=pie-rx(gi)@(h0-W0[ix(c)][:3,3])
                P=M[ix(a)][:3,3];va=W0[ix(b_)][:3,3]-cad;vb=W0[ix(c)][:3,3]-W0[ix(b_)][:3,3];la,lb=np.hypot(*va[1:]),np.hypot(*vb[1:]);e=corv-P;L=np.hypot(*e[1:]);corto=max(corto,L-(la+lb)*.999);L=min(L,(la+lb)*.999)
                sig=np.sign(va[1]*vb[2]-va[2]*vb[1]);al=np.arccos(np.clip((la*la+L*L-lb*lb)/(2*la*L),-1,1));ra=an(e)-sig*al-an(va);cod=np.array([0,*(P[1:]+(rx(ra)@va)[1:])]);rb=an(corv-cod)-an(vb)
                R=lambda q:R0[ix(q)];fija.update({f'{pre} {a}':rx(ra)@R(a),f'{pre} {b_}':rx(rb)@R(b_),f'{pre} {c}':rx(gi)@R(c),f'{pre} {d}':rx(ca)@R(d)})
        W=cadena(g,*v.ref,suma=suma,fija=fija,yaw=v.yaw);W[:,1,3]-=.03;out.append(W)
    print('   paso propio: a la pata más estirada le faltan',round(float(corto),3));return out
def granja(nombre,ruta,cuello,escala=1.,mano=None,canino=False,tam=768,F=None):
    g=Glb(f'{O}{ruta}.glb');pre=next(n for n in g.nombre if n.endswith(' Pelvis')).rsplit(' ',1)[0];F=F or (LOBO if canino else BURRO);mapa=rocket(pre,cuello,1,not canino);mapa={k:v for k,v in mapa.items() if k in g.nombre}
    J=[g.nombre[j] for j in g.d['skins'][0]['joints']];Q=[n for n in J if n in mapa or n.endswith(('Clavicle','Toe01','Finger01','Ear L','Ear R','Tail4'))];Q.sort(key=lambda n:not n.endswith('Pelvis'))
    v=Vecino(nombre,f'{O}{ruta}.glb',Q,escala=escala,suaviza=2);pies=[n for n in Q if n.endswith(('Toe0','Toe01','Finger0','Finger01'))];ore=lambda j,n:{q:rz(rad(14*np.sin(2*np.pi*j/n*2+i))) for i,q in enumerate(q for q in Q if ' Ear ' in q)}
    T=F['tomar']
    if nombre_baja(v):
        for n,a in zip([q for q in Q if ' Tail' in q],(-30,-58,-70,-76,-80)):i=g.nombre.index(n);v.W0[i][:3,:3]=rx(rad(a))@v.W0[i][:3,:3]
    if canino:
        copiar(v,'quieta',F,T('01_Idle',5),mapa,fps=5,pies=pies,bucle=3);pastar(v,F,T('05_Sniff',5),mapa,pies,fps=5,bucle=3);copiar(v,'sentada',F,T('06_Sit',4,0,5),mapa,fps=4,pies=pies,bucle=3)
        v.meter('tumbada',traspasar(v,F,T('07_Lie',4,0,5),mapa),fps=4,bucle=3);an=(T('02_Walk',16,0,PASO_LOBO,True),1)
    else:
        copiar(v,'quieta',F,T('H_Idle03_Look',5),mapa,mas=ore,fps=5,pies=pies,bucle=3);pastar(v,F,T('H_Eat',5,1.0,2.9),mapa,pies,fps=5,bucle=3);an=(T('H_Walk',15,marcha=True),0)
    if nombre_baja(v):v.meter('anda',al_paso(v),fps=round(20/1.18),pies=pies,anda=True)
    else:copiar(v,'anda',F,an[0],mapa,cola=an[1],fps=16 if canino else 15,pies=[n for n in pies if n.endswith(('Toe0','Finger0'))],por_paso=True,anda=True)
    v.guardar(foto_animal(v,mano,tam),None,dict(tipo='animal'));return v
def periodo(F,n,rol,fps=20):
    W=F['tomar'](n,fps,marcha=True);x=np.array([w[F['ix'][rol]][2,3]-w[F['ix']['pelvis']][2,3] for w in W]);x-=x.mean();c=[(x[:-k]*x[k:]).mean() for k in range(8,len(x)-8)];return (8+int(np.argmax(c)))/fps
PASO_LOBO=periodo(LOBO,'02_Walk','manoI')
def tono(r,g,b,luz=1.):
    def f(im):
        a=np.asarray(im).astype(float)/255;L=(a@[.3,.59,.11])[...,None];return Image.fromarray((np.clip(L*np.array([r,g,b])*luz,0,1)*255).astype(np.uint8))
    return f
def hacia(c,cuanto,luz=1.):
    def f(im):
        a=np.asarray(im).astype(float)/255;L=(a@[.3,.59,.11])[...,None];return Image.fromarray((np.clip((a*(1-cuanto)+L*np.array(c)*cuanto)*luz,0,1)*255).astype(np.uint8))
    return f
def corral(nombre,ruta,mano=None):
    g=Glb(f'{O}{ruta}.glb');pre=next(n for n in g.nombre if n.endswith(' Pelvis')).rsplit(' ',1)[0];J=[g.nombre[j] for j in g.d['skins'][0]['joints']];Q=[n for n in J if not n.endswith(('Helper','Mouth','Eye','Finger0'))];Q.sort(key=lambda n:not n.endswith('Pelvis'))
    v=Vecino(nombre,f'{O}{ruta}.glb',Q);pies=[n for n in Q if 'Toe' in n];ganso='goose' in ruta;B=lambda n:f'{pre} {n}'
    def pose(pico,mira,paso=None,bal=0):
        s={B('Spine'):rx(rad((22 if ganso else 30)*pico))@rz(rad(bal)),B('Neck'):rx(rad((40 if ganso else 38)*pico)),B('Neck2'):rx(rad((35 if ganso else 25)*pico)),B('Head'):rx(rad(-12*pico))@ry(rad(mira))}
        for b in 'LR':s[B(b+' Thigh')]=rx(rad(-(22 if ganso else 30)*pico))
        if paso is not None:
            for b,o in(('L',0),('R',.5)):
                f=2*np.pi*(paso+o);s[B(b+' Thigh')]=rx(rad(-26*np.cos(f)));s[B(b+' Calf')]=rx(rad(22*max(0,-np.sin(f))));s[B(b+' Foot')]=rx(rad(18*max(0,-np.sin(f))+12*np.cos(f)))
        return cadena(g,*v.ref,suma={k:x for k,x in s.items() if k in g.nombre})
    t=np.arange(40)/40;pic=np.clip(1.4*np.sin(2*np.pi*t)**1,0,1)*(1-.25*(np.sin(2*np.pi*t*7)>0));mir=30*np.sign(np.sin(2*np.pi*t*2))*(pic<.05)
    v.meter('pasta',[pose(a,m) for a,m in zip(pic,mir)],fps=8,pies=pies,por_paso=True);v.meter('quieta',[pose(0,m) for m in 34*np.round(np.sin(2*np.pi*t)*1.4)/1.4],fps=6,pies=pies,por_paso=True)
    v.meter('anda',[pose(.0 if ganso else .1+.12*np.sin(4*np.pi*k/12),0,k/12,(7 if ganso else 3)*np.sin(2*np.pi*k/12)) for k in range(12)],fps=20 if not ganso else 14,pies=pies,por_paso=True,anda=True);v.guardar(foto_animal(v,mano,384),None,dict(tipo='animal'))
def propio(nombre,ruta,yaw,Q,fuera,clips,pies,mano=None,escala=1.,foto=None):
    """Los que ya traen sus movimientos"""
    g=Glb(O+ruta);Q=[next(n for n in g.nombre if n==x or n.startswith(x+'_') and n[len(x)+1:].isdigit()) for x in Q];pies=[next(q for q in Q if q==x or q.startswith(x+'_') and q[len(x)+1:].isdigit()) for x in pies]
    v=Vecino(nombre,O+ruta,Q,fuera=fuera,yaw=yaw,escala=escala)
    for k,(n,fps,des,dura) in clips.items():
        F,fin=g.anim(next(a['name'] for a in g.d['animations'] if a['name']==n),fps);F=F[int(des*fps):int(min(fin,des+dura)*fps)];W=[cadena(g,*f,yaw=v.yaw) for f in F]
        if k=='anda':
            r=g.nombre.index(Q[0]);d=(W[-1][r][:3,3]-W[0][r][:3,3])/(len(W)-1);d=d if np.linalg.norm(d[[0,2]])*len(W)>.4 else d*0
            for i,m in enumerate(W):m[:,0,3]-=d[0]*i;m[:,2,3]-=d[2]*i
        v.meter(k,W,fps=fps,pies=pies,bucle=0 if k=='anda' else 3,por_paso=False,anda=k=='anda')
    v.guardar(foto(v),getattr(v,'mk',None),dict(tipo='animal'));return v
def mosaico(v,sitios,tam,mano=None):
    """Junta varias fotos en una. sitios: material -> (x, y, lado)"""
    A,B=tam;im=Image.new('RGB',tam,(80,70,60));mk=Image.new('L',tam,255);U=v.U.copy();v.corte=np.zeros(len(v.P))
    for p,mat in enumerate(v.partes):
        x,y,z=sitios[mat];f,c=v.g.color(mat);f=f if f else Image.new('RGB',(8,8),tuple(int(255*q) for q in c[:3]));q=v.Q==p;u=np.clip(v.U[q]%1.00001,.002,.998);U[q]=np.c_[(x+u[:,0]*z)/A,(y+u[:,1]*z)/B];im.paste(f.convert('RGB').resize((z,z),Image.LANCZOS),(x,y))
        if v.g.d['materials'][mat].get('alphaMode') in('MASK','BLEND') and 'A' in f.getbands():v.corte[q]=1;mk.paste(f.getchannel('A').resize((z,z),Image.LANCZOS),(x,y))
    v.U=U;n=Image.new('L',(A//2,B//2),0);v.mk=Image.merge('RGB',(n,n,mk.resize((A//2,B//2),Image.LANCZOS)));return mano(im) if mano else im
class Suelto:
    """Un esqueleto hecho a mano: nombre -> (padre, papel, sitio, punta, grosor)"""
    def __init__(s,H):
        s.nombre=list(H);s.padre=[s.nombre.index(h[0]) if h[0] else -1 for h in H.values()];s.nodos=s.nombre;s.orden=list(range(len(H)))
def tallado(nombre,npz,H,F,giro=None,escala=1.,foto=None,sin_cola=False):
    """Los que vienen quietos y sin huesos: articulaciones a mano, pesos por cercanía y andares del lobo"""
    d=np.load(npz);P=d['P'];N=d['N'];g=Suelto(H);v=Vecino.__new__(Vecino);J=np.array([h[2] for h in H.values()],float);E=np.array([h[3] for h in H.values()],float);G=np.array([h[4] for h in H.values()])
    if giro is not None:P,N=giro(P,1),giro(N,0)
    t=np.array([J[i]-(J[p] if p>=0 else 0) for i,p in enumerate(g.padre)]);n=len(H)
    v.nombre=nombre;v.g=g;v.yaw=np.eye(4);v.J=v.kj=v.ki=list(range(n));v.quedan=g.nombre;v.clips={};v.escala=escala;v.C=1.
    v.ib=np.tile(np.eye(4),(n,1,1));v.ib[:,:3,3]=-J;v.ref=(t,np.tile([0.,0,0,1],(n,1)),np.ones((n,3)));v.W0=np.tile(np.eye(4),(n,1,1));v.W0[:,:3,3]=J
    hijo={p:i for i,p in reversed(list(enumerate(g.padre)))}
    for i,(k,h) in enumerate(H.items()):
        r=h[1]
        if r[-1] not in 'ID' or r not in F['ix']:continue
        c=next((q for q in H if H[q][0]==k),None)
        if c is None or H[c][1] not in F['ix']:
            if g.padre[i]>=0:v.W0[i][:3,:3]=np.eye(3)
            continue
        a=J[g.nombre.index(c)]-J[i];b=F['W0'][F['ix'][H[c][1]]][:3,3]-F['W0'][F['ix'][r]][:3,3];b[0]*=.35;a/=np.linalg.norm(a);b/=np.linalg.norm(b)
        x=np.cross(a,b);co=a@b;K=np.array([[0,-x[2],x[1]],[x[2],0,-x[0]],[-x[1],x[0],0]]);v.W0[i][:3,:3]=np.eye(3)+K+K@K/(1+co)
    u,inv=np.unique(np.round(P,5),axis=0,return_inverse=True);inv=inv.ravel();ab=E-J;f=np.clip(((u[:,None]-J)*ab).sum(2)/(ab**2).sum(1),0,1);D=np.linalg.norm(u[:,None]-J-f[...,None]*ab,axis=2)/G;X=1/(D+.05)**5;X/=X.sum(1,keepdims=True)
    I=d['I'];ar=np.unique(np.sort(np.concatenate([inv[I[:,[0,1]]],inv[I[:,[1,2]]],inv[I[:,[2,0]]]]),1),axis=0)
    for _ in range(6):
        Y=X.copy();c=np.ones(len(u));np.add.at(Y,ar[:,0],X[ar[:,1]]);np.add.at(Y,ar[:,1],X[ar[:,0]]);np.add.at(c,ar[:,0],1);np.add.at(c,ar[:,1],1);X=Y/c[:,None]
    v.X=X[inv];v.P=P.astype(float);v.N=N.astype(float);v.U=d['U'].astype(float);v.I=I;v.Q=np.zeros(len(P),int);v.partes=[0];o=np.argsort(-v.X,1)[:,:3];v.H=o;w=np.take_along_axis(v.X,o,1);v.w=w/w.sum(1,keepdims=True);v.dom=np.array(g.nombre)[o[:,0]]
    mapa={k:h[1] for k,h in H.items() if not(sin_cola and h[1].startswith('cola'))};T=F['tomar'];pies=[k for k in H if H[k][1][:-1] in('menudillo','mano','dedos')]
    # Primero, a cuatro patas y rectas
    copiar(v,'quieta',F,T('01_Idle',5),mapa,fps=5,pies=pies,bucle=3);pastar(v,F,T('05_Sniff',5),mapa,pies,meta=.2 if nombre=='mastin' else .03,fps=5,bucle=3) # el mastín tiene el cuello corto: huele sin llegar al suelo
    copiar(v,'anda',F,T('02_Walk',16,0,PASO_LOBO,True),mapa,fps=16,pies=pies,por_paso=True,anda=True);v.guardar(foto,None,dict(tipo='animal'));return v
def patas(lado,tras,dela,g):
    """tras y dela: listas de sitios, el último es la punta"""
    a=LAD[lado];H={};pa='X Pelvis'
    for r,n,k in zip(('muslo','rodilla','corvejon','menudillo'),('Thigh','Calf','Foot','Toe0'),range(4)):H[f'X {a} {n}']=(pa,r+lado,tras[k],tras[k+1],g[k]);pa=f'X {a} {n}'
    pa='X Spine2'
    for r,n,k in zip(('hombro','brazo','cana','mano'),('Clavicle','UpperArm','Forearm','Hand'),range(4)):H[f'X {a} {n}']=(pa,r+lado,dela[k],dela[k+1],g[4+k]);pa=f'X {a} {n}'
    return H
def tronco(p,g):
    N=[('Pelvis','pelvis'),('Spine','lomo1'),('Spine1','lomo2'),('Spine2','lomo3'),('Neck','cuello1'),('Neck1','cuello3'),('Head','cabeza')];H={};pa=None
    for (n,r),a,b,q in zip(N,p,p[1:],g):H['X '+n]=(pa,r,a,b,q);pa='X '+n
    return H
def rabo(p,g):
    H={};pa='X Pelvis'
    for i,(a,b) in enumerate(zip(p,p[1:])):H[f'X Tail{i or ""}']=(pa,f'cola{i+1}',a,b,g);pa=f'X Tail{i or ""}'
    return H
def mastin():
    im,_=Glb(O+'mastin.glb').color(0);c=np.array([.08353799,.03708228]);d=np.array([.94906363,.31508447]);r=np.array([-d[1],d[0]])
    def giro(P,p):q=P[:,[0,2]]-c*p;return np.c_[-(q@r),P[:,1],q@d]
    H=tronco([(.03,.13,-.40),(.01,.13,-.30),(-.01,.12,-.17),(-.03,.12,-.04),(-.02,.16,.07),(0,.19,.14),(.04,.22,.22),(.08,.18,.39)],[.13,.14,.15,.15,.14,.13,.11])
    H|=patas('I',[(.09,.08,-.41),(.11,-.06,-.35),(.12,-.19,-.46),(.13,-.285,-.43),(.13,-.31,-.38)],[(.07,.17,0),(.08,.03,.10),(.07,-.06,.05),(.06,-.22,.09),(.06,-.30,.17)],[.07,.055,.04,.04,.06,.06,.045,.045])
    H|=patas('D',[(-.03,.08,-.42),(-.045,-.06,-.43),(-.035,-.19,-.50),(-.035,-.285,-.48),(-.035,-.31,-.43)],[(-.13,.17,0),(-.14,.03,.09),(-.14,-.06,.03),(-.14,-.21,.05),(-.14,-.285,.13)],[.07,.055,.04,.04,.06,.06,.045,.045])
    H|=rabo([(.03,.10,-.50),(.03,-.02,-.54),(.04,-.13,-.58),(.03,-.23,-.60)],.04)
    return tallado('mastin','/tmp/vec/mastin_f.npz',H,LOBO,giro,1.4,im.convert('RGB').resize((768,768),Image.LANCZOS))
def jabali():
    im,_=Glb(O+'fdd9a3b9.glb').color(0)
    H=tronco([(0,.4,.1),(0,.4,.6),(0,.35,1.1),(0,.35,1.7),(0,.4,2.2),(0,.45,2.5),(0,.45,2.8),(0,0,4.1)],[.5,.55,.6,.6,.5,.45,.4])
    for l,x in(('I',1),('D',-1)):H|=patas(l,[(.45*x,.2,0),(.6*x,-.4,-.05),(.62*x,-.85,.1),(.62*x,-1.2,.45),(.62*x,-1.32,.8)],[(.45*x,.3,1.7),(.55*x,-.15,1.95),(.6*x,-.5,1.75),(.62*x,-1.,2.1),(.62*x,-1.32,2.6)],[.3,.2,.16,.16,.3,.25,.16,.16])
    H|=rabo([(0,.35,-.42),(0,.1,-.47),(0,-.2,-.5),(0,-.55,-.52)],.12)
    return tallado('jabali','/tmp/vec/jabali_f.npz',H,LOBO,None,.3,Image.eval(im.convert('RGB'),lambda q:min(255,int(20+q*1.7))).resize((512,512),Image.LANCZOS),True)
def lobo():
    v=propio('lobo','lobo_andante.glb',0,['pelvis','spine_01','spine_03','spine_05','neck_01','neck_02','neck_03','head','jaw','tail_01','tail_03','tail_05','tail_07']+[f'{k}_{s}' for s in 'LR' for k in('thigh','shin','foot','toes','scapula','upperarm','forearm','hand','fingers')],[f'Object_{k}|' for k in(7,9,14,17,18,19,20)],dict(quieta=('01_Idle',5,0,6),pasta=('05_Sniff',5,0,6),aulla=('08_Howl',5,0,6),anda=('02_Walk',16,0,PASO_LOBO)),['toes_L','toes_R','fingers_L','fingers_R'],escala=.78,foto=lambda v:(setattr(v,'P',v.P+v.N*.014),mosaico(v,{2:(0,0,512),3:(512,0,512),1:(0,512,256)},(1024,768)))[1])
if __name__=='__main__':
    H={'mastin':mastin,'jabali':jabali,'lobo':lobo,
     'vaca':lambda:granja('vaca','cow-brown-01',3,mano=lambda im:hacia((1.2,.84,.55),.8,1.)(Image.eval(im,lambda q:int(62+q*.72)))),'vaca_negra':lambda:granja('vaca_negra','cow-black-01',3),'toro':lambda:granja('toro','bull-brown-01',3),
     'caballo':lambda:granja('caballo','horse-brown-01',3),'cabra':lambda:granja('cabra','goat-brown-01',3),'oveja':lambda:granja('oveja','sheep-white-01',2),'cerdo':lambda:granja('cerdo','pig-pink-01',2),'corzo':lambda:granja('corzo','deer-roe-tabby-01',3),
     'pastor':lambda:granja('pastor','dog-germanshepard-01',3,canino=True),'beagle':lambda:granja('beagle','dog-beagle-01',3,canino=True,tam=512),
     'gallina':lambda:corral('gallina','bird-chicken-brown-01'),'gallo':lambda:corral('gallo','bird-rooster-brown-01'),'oca':lambda:corral('oca','bird-goose-white-01'),
     'burro':lambda:propio('burro','burro_andante.glb',np.radians(-90),['Pelvis','Spine','Spine1','Spine2','Neck','Neck1','Neck2','Head','Jaw','Ear_L','Ear_R','Tail01','Tail02','Tail03','Tail04','Tail05']+[f'{b}_{k}' for b in 'LR' for k in('Thigh','Calf','HorseLink','Foot','Toe0','Clavicle','UpperArm','Forearm','Hand','Finger0')],('Saddle',),dict(quieta=('H_Idle03_Look',5,0,9),pasta=('H_Eat',5,1.,2.9),anda=('H_Walk',15,0,9)),['L_Toe0','R_Toe0','L_Finger0','R_Finger0'],escala=.8,foto=lambda v:mosaico(v,{0:(0,512,256),1:(0,0,512),2:(512,0,512),5:(256,512,256)},(1024,768))),
     'oso':lambda:propio('oso','oso.glb',0,['RigPelvis','RigSpine1','RigSpine2','RigChest','RigNeck1','RigNeck2','RigHead','RigJaw','RigRigLEar1','RigRigREar1']+[f'Rig{s}{k}' for s in 'LR' for k in('BLeg1','BLeg2','BLegAnkle','BLegDigit11','FLegCollarbone','FLeg1','FLeg2','FLegAnkle','FLegDigit11')],(),dict(quieta=('Stand_Idle_01',5,0,6),pasta=('Stand_Eating_01',5,.8,1.),alzada=('StandHind_Idle_01',5,0,6),anda=('Walk',15,0,9)),['RigLBLegDigit11','RigRBLegDigit11','RigLFLegDigit11','RigRFLegDigit11'],escala=.8,foto=lambda v:mosaico(v,{m:((i%2)*512,(i//2)*512,512) for i,m in enumerate(sorted(set(v.partes)))},(1024,512*max(1,-(-len(set(v.partes))//2))),hacia((.95,.74,.5),.45,.62)))}
    for n in (sys.argv[1:] or H):
        try:H[n]()
        except Exception as e:
            import traceback;print('FALLO',n,repr(e));traceback.print_exc(limit=-3)
