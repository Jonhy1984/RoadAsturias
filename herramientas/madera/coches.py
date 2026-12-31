# Saca de los dos paquetes de coches de Comrade1280 (CC BY 4.0) los que se usan: un dibujo para todos y sus piezas sueltas, para que coches.mjs las aligere.
# Uso: python3 -I coches.py carpeta_de_los_glb carpeta_de_trabajo   (la carpeta lleva dentro turismos.glb y servicios.glb)
import sys,json,struct,io,re
import numpy as np
from PIL import Image
ENT,SAL=sys.argv[1:3]
LISTA=[('turismos','Compact Body'),('turismos','Hatchback Body'),('turismos','Sedan Body'),('turismos','Wagon Body'),('turismos','Offroad Body'),('turismos','minivan body'),('servicios','postvan'),('servicios','ambulance')]
NOMBRES=['pequeno','compacto','berlina','familiar','todocamino','monovolumen','furgoneta','camion']
def abre(p):
    b=open(p,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); o=20+n; m=struct.unpack('<I',b[o:o+4])[0]; return j,b[o+8:o+8+m]
TIPO={5126:'<f4',5125:'<u4',5123:'<u2',5121:'u1'}; CUANTOS={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
def lee(j,b,i):
    a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; t=np.dtype(TIPO[a['componentType']]); k=CUANTOS[a['type']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); s=v.get('byteStride',0) or t.itemsize*k
    return np.ndarray((a['count'],k),t,b,o,(s,t.itemsize)).copy()
def matriz(n):
    if 'matrix' in n: return np.array(n['matrix'],float).reshape(4,4).T
    M=np.eye(4); x,y,z,w=n.get('rotation',[0,0,0,1]); R=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]]); M[:3,:3]=R*np.array(n.get('scale',[1,1,1])); M[:3,3]=n.get('translation',[0,0,0]); return M
def imagen(j,b,m):
    t=j['materials'][m].get('pbrMetallicRoughness',{}).get('baseColorTexture')
    if t is None: return None
    v=j['bufferViews'][j['images'][j['textures'][t['index']]['source']]['bufferView']]; o=v.get('byteOffset',0); return Image.open(io.BytesIO(b[o:o+v['byteLength']])).convert('RGB')
ATLAS=Image.new('RGB',(2048,1536))
def carroceria(im,cual):
    # rojo: claro u oscuro; verde: cuánto es pintura (se pinta de cualquier color); lo demás queda gris
    a=np.asarray(im).astype(float)/255; V=a.max(-1); S=(V-a.min(-1))/np.maximum(V,1e-3)
    if cual=='camion': pinta=((V>.55)&(S<.25))|(S>.5); claro=V
    else:
        pinta=np.clip((S-.18)/.14,0,1)*(V>.05); tono=np.argmax(a,-1)*3+np.argmin(a,-1); claro=V.copy()
        for h in np.unique(tono): q=(tono==h)&(pinta>.5); claro[q]=np.clip(V[q]/np.percentile(V[q],85),0,1) if q.sum()>50 else V[q]
    return Image.fromarray((np.stack([claro,pinta*1.,claro*0],-1)*255).round().astype(np.uint8))
salida={}
for k,((arch,cuerpo),nombre) in enumerate(zip(LISTA,NOMBRES)):
    j,b=abre(f'{ENT}/{arch}.glb'); nodos=j['nodes']; padre={h:i for i,n in enumerate(nodos) for h in n.get('children',[])}
    def mundo(i):
        M=matriz(nodos[i])
        while i in padre: i=padre[i]; M=matriz(nodos[i])@M
        return M
    piezas=[]
    for i,n in enumerate(nodos):
        if 'mesh' not in n: continue
        M=mundo(i)
        for q in j['meshes'][n['mesh']]['primitives']:
            P=lee(j,b,q['attributes']['POSITION']); N=lee(j,b,q['attributes']['NORMAL']); U=lee(j,b,q['attributes']['TEXCOORD_0']) if 'TEXCOORD_0' in q['attributes'] else np.zeros((len(P),2)); I=lee(j,b,q['indices']).ravel()
            P=P@M[:3,:3].T+M[:3,3]; N=N@np.linalg.inv(M[:3,:3]); N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9); piezas.append((n.get('name',''),j['materials'][q['material']]['name'],q['material'],P,N,U,I))
    base=[p for p in piezas if p[0].lower().startswith(cuerpo.lower())]; T=np.vstack([p[3] for p in base]); lo,hi=T.min(0),T.max(0)
    suyas=[p for p in piezas if p in base or (arch=='turismos' and 'heel' in p[0] and (p[3].mean(0)>lo-.35).all() and (p[3].mean(0)<hi+.35).all())] if arch=='turismos' else base
    # están puestos en corro: se enderezan buscando el giro en que menos sitio ocupan
    T=np.vstack([p[3] for p in suyas if 'heel' not in p[0]]); gira=lambda g:np.array([[np.cos(g),0,np.sin(g)],[0,1,0],[-np.sin(g),0,np.cos(g)]])
    G=gira(min(np.radians(np.arange(0,90,.5)),key=lambda g:np.prod(np.ptp(T@gira(g).T,axis=0)[[0,2]]))); suyas=[(a,b2,c,P@G.T,N@G.T,U,I) for a,b2,c,P,N,U,I in suyas]
    T=np.vstack([p[3] for p in suyas]); lo,hi=T.min(0),T.max(0); C=(lo+hi)/2; largo_z=hi[2]-lo[2]>hi[0]-lo[0]
    print(nombre,'medidas',(hi-lo).round(2),len(suyas),'piezas',sum(len(p[6])//3 for p in suyas),'caras',[ (p[0][:18],p[5].min().round(2),p[5].max().round(2)) for p in suyas][:3])
    # lo rojo de los faros va detrás; delante, hacia +x
    rojo=[]
    for nom,mat,m,P,N,U,I in suyas:
        if 'optic' in mat.lower():
            im=np.asarray(imagen(j,b,m)).astype(float); c=im[(U[:,1]%1*(im.shape[0]-1)).astype(int),(U[:,0]%1*(im.shape[1]-1)).astype(int)]; r=(c[:,0]>90)&(c[:,1]<60); L=(P-[C[0],lo[1],C[2]])[:,2 if largo_z else 0]; rojo+=L[r].tolist()
    # al girar, z pasa a ser x
    reves=np.mean(rojo)>0; print('   rojo en',round(np.mean(rojo),2),len(rojo),'se gira' if reves else '')
    x0,y0=(k%4)*512,(k//4)*512; partes=[]; rueda=False
    for nom,mat,m,P,N,U,I in suyas:
        im=imagen(j,b,m); ml=mat.lower(); clase='cristal' if 'glass' in ml else 'luz' if 'optic' in ml else 'rueda' if ml.startswith('whee') else 'letrero' if 'decal' in ml else 'cuerpo'
        if clase=='letrero': continue
        P=P-[C[0],lo[1],C[2]]
        if largo_z: P=P[:,[2,1,0]]*[1,1,-1]; N=N[:,[2,1,0]]*[1,1,-1]
        if reves: P=P*[-1,1,-1]; N=N*[-1,1,-1]
        U=U-np.floor(U.min(0)) if U.min()<-.01 or U.max()>1.01 else U
        if clase=='cuerpo': ATLAS.paste(carroceria(im.resize((512,512),Image.LANCZOS),nombre),(x0,y0)); U=(U.clip(0,1)*508+2+[x0,y0])/[2048,1536]
        elif clase=='luz':
            if nombre=='pequeno': ATLAS.paste(im.resize((512,512),Image.LANCZOS),(0,1024))
            elif nombre=='furgoneta': ATLAS.paste(im.resize((512,512),Image.LANCZOS),(1536,1024))
            U=(U.clip(0,1)*508+2+[1536 if k>5 else 0,1024])/[2048,1536]
        elif clase=='rueda':
            a,c=512+(k%4)*256,1024+(k//4)*256; ATLAS.paste(im.resize((256,256),Image.LANCZOS),(a,c)); U=(U.clip(0,1)*252+2+[a,c])/[2048,1536]
        partes.append(dict(clase=clase,p=P.round(4).ravel().tolist(),n=N.round(3).ravel().tolist(),u=U.round(5).ravel().tolist(),i=I.tolist()))
    salida[nombre]=partes
ATLAS.save(f'{SAL}/coches.png'); json.dump(salida,open(f'{SAL}/partes.json','w'))
