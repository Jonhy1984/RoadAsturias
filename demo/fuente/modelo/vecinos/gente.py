from vecinos import *
B='Bip01 ';LR=['L','R']
Q=[B+n for n in ['Pelvis','Spine','Spine1','Spine2','Neck','Head']]+[f'{B}{l} {n}' for l in LR for n in ['Clavicle','UpperArm','Forearm','Hand','Thigh','Calf','Foot','Toe0']]
PIES=[f'{B}{l} {n}' for l in LR for n in ('Foot','Toe0')]
MOV={};
def mov(n):
    if n not in MOV:MOV[n]=Glb(MO+n+'.glb')
    return MOV[n]
def clip(v,n,dura=5.,des=0.):
    m=mov(n);F,fin=m.anim(m.d['animations'][0]['name'],FPS);k0=int(des*FPS);F=F[k0:k0+int(dura*FPS)+6];g=v.g
    par=[(i,m.nombre.index(x)) for i,x in enumerate(g.nombre) if x in m.nombre and (x.startswith('Bip01'))]
    p=v.hueso(B+'Pelvis');pm=m.nombre.index(B+'Pelvis');r=np.linalg.norm(g.t[v.hueso(B+'L Calf')])/np.linalg.norm(m.t[m.nombre.index(B+'L Calf')]);S=[]
    for t,q,e in F:
        T,K,E=g.t.copy(),g.q.copy(),g.s.copy()
        for i,j in par:K[i]=q[j]
        b=v.hueso('Bip01');bm=m.nombre.index('Bip01.001');K[b]=q[bm];T[p]=t[pm]*r;T[b]=t[bm]*r
        S.append((T,K,E))
    return S
def curva(ps):
    """Curva cerrada que pasa por (fase, grados)"""
    x=np.array([p[0] for p in ps],float);y=np.array([p[1] for p in ps],float);x=np.r_[x-1,x,x+1];y=np.r_[y,y,y]
    def f(u):
        u%=1;j=np.searchsorted(x,u,side='right')-1;h=x[j+1]-x[j];a=(u-x[j])/h;m0=(y[j+1]-y[j-1])/(x[j+1]-x[j-1])*h;m1=(y[j+2]-y[j])/(x[j+2]-x[j])*h
        return (2*a**3-3*a*a+1)*y[j]+(a**3-2*a*a+a)*m0+(-2*a**3+3*a*a)*y[j+1]+(a**3-a*a)*m1
    return f
CAD=curva([(0,27),(.12,22),(.3,4),(.5,-11),(.62,-2),(.75,20),(.87,29)]);ROD=curva([(0,4),(.13,16),(.28,9),(.42,5),(.55,24),(.70,60),(.84,34),(.95,4)]);TOB=curva([(0,1),(.08,-7),(.3,6),(.46,11),(.6,-17),(.75,-1),(.9,2)])
def anda(v,base,pasos=16,solo_piernas=False):
    """Un paso completo. base: la postura de los brazos (y del tronco, si solo_piernas)"""
    g=v.g;Ws=[]
    for k in range(pasos):
        f=k/pasos;T,K,E=g.t.copy(),g.q.copy(),g.s.copy();b=base[0] if not solo_piernas else base[int(k/pasos*len(base))%len(base)]
        for i,n in enumerate(g.nombre):
            if any(z in n for z in ('Clavicle','UpperArm','Forearm','Hand','Finger')) or (solo_piernas and any(z in n for z in('Spine','Neck','Head'))):K[i]=b[1][i]
        s={}
        for l,o in (('L',0.),('R',.5)):
            h,r,t=CAD(f+o),ROD(f+o),TOB(f+o);s[f'{B}{l} Thigh']=rx(rad(-h));s[f'{B}{l} Calf']=rx(rad(r));s[f'{B}{l} Foot']=rx(rad(-t));
            u=(f+o)%1;s[f'{B}{l} Toe0']=rx(rad(-22*np.exp(-((u-.52)/.07)**2)))
            if not solo_piernas:
                br=np.cos(2*np.pi*(f+o));s[f'{B}{l} UpperArm']=rx(rad(17*br-3));s[f'{B}{l} Forearm']=rx(rad(-14+9*br))
        w=np.cos(2*np.pi*f);s[B+'Pelvis']=ry(rad(-5*w))@rz(rad(2.5*np.sin(2*np.pi*f)));s[B+'Spine1']=ry(rad(9*w))@rx(rad(3));s[B+'Neck']=ry(rad(-4*w))
        Ws.append(cadena(g,T,K,E,suma=s))
    return Ws
def dibujo(v):
    """Una sola foto: cuerpo arriba; cabeza y pelo, abajo. Y otra que dice qué es camisa, qué es pantalón y qué se recorta"""
    A,C=768,384;foto=Image.new('RGB',(A,A+C),(90,70,55));mk=Image.new('RGB',(A//2,(A+C)//2),(0,0,255));sitios={0:(0,0,A),1:(0,A,C),2:(C,A,C)};U=v.U-0;v.corte=np.zeros(len(v.P))
    for p,mat in enumerate(v.partes):
        im,_=v.g.color(mat);nom=v.g.d['materials'][mat]['name'];c=2 if 'opacity' in nom else 1 if 'head' in nom else 0;x,y,z=sitios[c];q=v.Q==p
        foto.paste(im.convert('RGB').resize((z,z),Image.LANCZOS),(x,y));uv=np.clip(v.U[q],.002,.998);U[q]=np.c_[(x+uv[:,0]*z)/A,(y+uv[:,1]*z)/(A+C)]
        if c==2:
            v.corte[q]=1;a=im.getchannel('A') if 'A' in im.getbands() else Image.new('L',im.size,255);mk.paste(Image.merge('RGB',(Image.new('L',(z//2,)*2),Image.new('L',(z//2,)*2),a.resize((z//2,)*2,Image.LANCZOS))),(x//2,y//2))
        if c==0:
            px=np.asarray(im.convert('RGB').resize((A//2,)*2,Image.LANCZOS)).astype(float)/255;R=np.zeros((A//2,A//2),np.uint8);I=Image.fromarray(R);d=ImageDraw.Draw(I)
            zona={**{B+n:1 for n in('Spine1','Spine2')},**{B+n:3 for n in('Pelvis','Spine')},B+'Neck':2,B+'Head':5}
            for l in LR:zona.update({f'{B}{l} Clavicle':1,f'{B}{l} UpperArm':2,f'{B}{l} Forearm':2,f'{B}{l} Hand':5,f'{B}{l} Thigh':4,f'{B}{l} Calf':4,f'{B}{l} Foot':6,f'{B}{l} Toe0':6})
            zv=np.array([zona[n] for n in v.dom])
            tri=v.I[(v.Q[v.I[:,0]]==p)]
            # Lo de la cintura va con la prenda de su mismo trozo de tela
            pa=list(range(len(v.P)))
            def raiz(k):
                while pa[k]!=k:pa[k]=pa[pa[k]];k=pa[k]
                return k
            for t in tri:
                for k in t[1:]:pa[raiz(k)]=raiz(t[0])
            isla=np.array([raiz(t[0]) for t in tri]);zt=np.median(zv[tri],1).astype(int)
            # El faldón de una chaqueta lo mueve el muslo, pero es chaqueta: lo que no baja de la rodilla y toca el pecho va entero arriba
            pant=np.array(['Calf' in n for n in v.dom])[tri].any(1);uvt=(v.U[tri].mean(1)*A/2).astype(int).clip(0,A//2-1);co=px[uvt[:,1],uvt[:,0]]
            ca=np.median(co[zt==1],0) if (zt==1).any() else np.zeros(3);cb=np.median(co[pant],0) if pant.any() else np.zeros(3)
            for i in set(isla):
                m=isla==i;c1,c4=(zt[m]==1).sum()+(zt[m]==2).sum(),(zt[m]==4).sum()
                if pant[m].any():
                    if c1 or c4:zt[m&(zt==3)]=1 if c1>=c4*.35 else 4
                elif c1:zt[m&((zt==3)|(zt==4))]=1
                elif c4:
                    q=np.median(co[m],0);zt[m&((zt==3)|(zt==4))]=1 if np.abs(q-ca).sum()<np.abs(q-cb).sum() else 4
            for t,zz in zip(tri,zt):d.polygon([tuple(v.U[k]*A/2) for k in t],fill=int(zz),outline=int(zz))
            Z=np.asarray(I);L=px@[.3,.59,.11];cr=np.stack([px[...,0]-px[...,1],px[...,1]-px[...,2]],-1);f=np.concatenate([cr*3.2,L[...,None]*.9],-1)
            med=lambda m:np.median(f[m],0) if m.sum()>50 else np.array([9,9,9.]);piel=med(Z==5);arr=med((Z==1));aba=med(Z==4);D=lambda c:np.linalg.norm(f-c,axis=-1)
            dp,da,db=D(piel),D(arr),D(aba);up=np.zeros(Z.shape,bool);lo=up.copy()
            up|=(Z==1)&((da<dp*1.6)|(dp>.35));up|=(Z==2)&(da<dp);up|=(Z==3)&(da<=db);lo|=(Z==4)&((db<dp*1.1)|(dp>.4));lo|=(Z==3)&(db<da)
            su=lambda m:Image.fromarray((m*255).astype(np.uint8)).filter(ImageFilter.MedianFilter(7)).filter(ImageFilter.GaussianBlur(1))
            mk.paste(Image.merge('RGB',(su(up),su(lo),Image.new('L',Z.shape,255))),(0,0))
            v.medias=[round(float(np.mean(L[m]**2)),3) if m.sum()>200 else .2 for m in(up,lo)];v.cubre=[round(float(m.mean()),2) for m in(up,lo)]
    v.U=U;return foto,mk
F=dict(quieta='f-idle-neutral-01',mira='f-idle-look-around-01',charla='f-gestic-talk-relaxed-01',cuenta='f-gestic-talk-neutral-02',aplaude='f-claphands-01',anima='f-cheer-01',saluda='f-wave-01',sentada='f-sit-chair-idle-neutral-01',paraguas='f-umbrella-idle-01')
M=dict(quieta='m-idle-neutral-01',mira='m-idle-look-around-01',charla='m-gestic-talk-relaxed-01',cuenta='m-cell-phone-talk-01',aplaude='m-claphands-01',anima='m-cheer-01',sentada='m-sit-chair-idle-neutral-01',paraguas='m-umbrella-idle-01')
CASTA=dict(ana='female-adult-08',pin='male-adult-14',luz='female-adult-09',xuan='male-adult-07',carmina='female-adult-01',pepe='gardener-male-01',nela='female-adult-14',tino='male-adult-03',colas='male-adult-05',falo='male-adult-11')
if __name__=='__main__':
    for nom in (sys.argv[1:] or CASTA):
        f=CASTA[nom];v=Vecino(nom,f'{O}{f}.glb',Q);mu='female' in f;K=F if mu else M;base=None
        for k,n in K.items():
            C=clip(v,n,4.5 if k in('aplaude','anima','saluda') else 6.);base=C if k=='quieta' else base;pa=C if k=='paraguas' else None
            lento=k not in('aplaude','anima','saluda');v.meter(k,[cadena(v.g,*c) for c in (C[::2] if lento else C)],fps=5 if lento else 10,pies=PIES,bucle=3 if lento else 6)
            if pa:v.meter('andaParaguas',anda(v,pa,solo_piernas=True),fps=15,pies=PIES,por_paso=True,anda=True)
        v.meter('anda',anda(v,base),fps=15,pies=PIES,por_paso=True,anda=True)
        foto,mk=dibujo(v);h=cadena(v.g,*v.ref);cab=h[v.hueso(B+'Head')][:3,3];man=h[v.hueso(B+'R Hand')][:3,3];mai=h[v.hueso(B+'L Hand')][:3,3]
        v.guardar(foto,mk,dict(tipo='persona',mujer=mu,medias=v.medias,cubre=v.cubre,cabeza=cab.round(3).tolist(),mano=man.round(3).tolist(),manoI=mai.round(3).tolist(),cima=round(float(v.P[:,1].max()),3)))
