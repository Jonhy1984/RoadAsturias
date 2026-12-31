"""Leer un GLB con numpy: mallas, piel, huesos, movimientos y fotos."""
import json,struct,io,numpy as np
from PIL import Image
T={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32};N={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def qm(q):
    x,y,z,w=np.moveaxis(np.asarray(q,float),-1,0);r=np.empty(x.shape+(3,3))
    r[...,0,0]=1-2*(y*y+z*z);r[...,0,1]=2*(x*y-z*w);r[...,0,2]=2*(x*z+y*w);r[...,1,0]=2*(x*y+z*w);r[...,1,1]=1-2*(x*x+z*z);r[...,1,2]=2*(y*z-x*w);r[...,2,0]=2*(x*z-y*w);r[...,2,1]=2*(y*z+x*w);r[...,2,2]=1-2*(x*x+y*y);return r
class Glb:
    def __init__(s,ruta):
        b=open(ruta,'rb').read();n=struct.unpack('<I',b[12:16])[0];s.d=json.loads(b[20:20+n]);s.b=b[20+n+8:];d=s.d
        s.nodos=d['nodes'];s.padre=[-1]*len(s.nodos)
        for i,k in enumerate(s.nodos):
            for c in k.get('children',[]):s.padre[c]=i
        s.nombre=[k.get('name',str(i)) for i,k in enumerate(s.nodos)]
        s.t=np.array([k.get('translation',[0,0,0]) for k in s.nodos],float);s.q=np.array([k.get('rotation',[0,0,0,1]) for k in s.nodos],float);s.s=np.array([k.get('scale',[1,1,1]) for k in s.nodos],float)
        for i,k in enumerate(s.nodos):
            if 'matrix' in k:
                m=np.array(k['matrix'],float).reshape(4,4).T;s.t[i]=m[:3,3];e=np.linalg.norm(m[:3,:3],axis=0);s.s[i]=e;s.q[i]=mq(m[:3,:3]/e)
        s.orden=[];p=[i for i,x in enumerate(s.padre) if x<0]
        while p:
            i=p.pop();s.orden.append(i);p+=s.nodos[i].get('children',[])
    def acc(s,i):
        a=s.d['accessors'][i];t=T[a['componentType']];n=N[a['type']];v=s.d['bufferViews'][a['bufferView']];o=v.get('byteOffset',0)+a.get('byteOffset',0);z=np.dtype(t).itemsize*n;st=v.get('byteStride',z)
        r=np.frombuffer(s.b,np.uint8,count=st*(a['count']-1)+z,offset=o);r=np.lib.stride_tricks.as_strided(r,(a['count'],z),(st,1)).copy().view(t).reshape(-1,n)
        return r/np.iinfo(t).max if a.get('normalized') else r
    def mundo(s,t=None,q=None,e=None):
        t=s.t if t is None else t;q=s.q if q is None else q;e=s.s if e is None else e;M=np.zeros((len(s.nodos),4,4))
        L=np.zeros_like(M);L[:,3,3]=1;L[:,:3,3]=t;L[:,:3,:3]=qm(q)*e[:,None,:]
        for i in s.orden:M[i]=L[i] if s.padre[i]<0 else M[s.padre[i]]@L[i]
        return M
    def foto(s,i):
        im=s.d['images'][s.d['textures'][i].get('source',0)];v=s.d['bufferViews'][im['bufferView']];o=v.get('byteOffset',0);return Image.open(io.BytesIO(s.b[o:o+v['byteLength']]))
    def color(s,k):
        m=s.d['materials'][k];e=m.get('extensions',{}).get('KHR_materials_pbrSpecularGlossiness');p=m.get('pbrMetallicRoughness',{})
        t=(e or {}).get('diffuseTexture') or p.get('baseColorTexture');f=(e or {}).get('diffuseFactor') or p.get('baseColorFactor') or [1,1,1,1]
        return (s.foto(t['index']) if t else None),f
    def anim(s,nombre,fps,tope=1e9):
        a=next(a for a in s.d['animations'] if a['name']==nombre);C=[]
        fin=0
        for c in a['channels']:
            x=a['samplers'][c['sampler']];ti=s.acc(x['input'])[:,0].astype(float);v=s.acc(x['output']).astype(float);
            if x.get('interpolation')=='CUBICSPLINE':v=v.reshape(len(ti),3,-1)[:,1]
            C.append((c['target']['node'],c['target']['path'],ti,v));fin=max(fin,ti[-1])
        fin=min(fin,tope);n=max(2,round(fin*fps));R=[]
        for k in range(n):
            u=k/n*fin;t,q,e=s.t.copy(),s.q.copy(),s.s.copy()
            for nodo,que,ti,v in C:
                j=min(max(np.searchsorted(ti,u,side='right')-1,0),len(ti)-1);j2=min(j+1,len(ti)-1);f=0 if j2==j else (u-ti[j])/(ti[j2]-ti[j]);a0,b0=v[j],v[j2]
                if que=='rotation' and a0@b0<0:b0=-b0
                w=a0*(1-f)+b0*f
                if que=='rotation':q[nodo]=w/np.linalg.norm(w)
                elif que=='translation':t[nodo]=w
                elif que=='scale':e[nodo]=w
            R.append((t,q,e))
        return R,fin
    def mallas(s):
        """[(nodo, piel, material, pos, nor, uv, huesos, pesos, tri)]"""
        r=[]
        for i,k in enumerate(s.nodos):
            if 'mesh' not in k:continue
            for p in s.d['meshes'][k['mesh']]['primitives']:
                a=p['attributes'];g=lambda n:s.acc(a[n]) if n in a else None
                r.append(dict(nodo=i,piel=k.get('skin'),mat=p.get('material'),nombre=s.nombre[i]+'|'+s.d['meshes'][k['mesh']].get('name',''),p=g('POSITION').astype(float),n=g('NORMAL'),uv=g('TEXCOORD_0'),h=g('JOINTS_0'),w=g('WEIGHTS_0'),i=s.acc(p['indices']).reshape(-1,3).astype(np.int64)))
        return r
def mq(m):
    from numpy.linalg import svd
    u,_,v=svd(m);m=u@v;K=np.array([[m[0,0]-m[1,1]-m[2,2],0,0,0],[m[0,1]+m[1,0],m[1,1]-m[0,0]-m[2,2],0,0],[m[0,2]+m[2,0],m[1,2]+m[2,1],m[2,2]-m[0,0]-m[1,1],0],[m[2,1]-m[1,2],m[0,2]-m[2,0],m[1,0]-m[0,1],m[0,0]+m[1,1]+m[2,2]]])/3
    w,V=np.linalg.eigh(K);return V[[0,1,2,3],np.argmax(w)]
