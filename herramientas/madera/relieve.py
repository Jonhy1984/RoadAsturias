# El relieve de verdad: modelo digital del terreno del IGN (sale de sus vuelos con láser), a 5 m junto a la carretera y a 25 m alrededor.
import numpy as np,math
from pyproj import Transformer
from scipy.ndimage import map_coordinates
UTM=Transformer.from_crs(4326,25830,always_xy=True); K=math.cos(math.radians(43.45))*111320
def utm(x,z): return UTM.transform(-5.685+np.asarray(x,float)/K,43.45-np.asarray(z,float)/111000)
def abre(n):
    "Lee la cuadrícula en texto que da el servicio, con su sobre"
    l=open(n,errors='ignore').read().split('\n'); i=next(k for k,q in enumerate(l) if q.startswith('ncols')); c={}
    while l[i][:1].isalpha(): k,v=l[i].split(); c[k.lower()]=float(v); i+=1
    nx,ny=int(c['ncols']),int(c['nrows']); a=np.array(' '.join(q for q in l[i:] if not q.startswith('--')).split()[:nx*ny],float).reshape(ny,nx)
    dx,dy=c.get('dx',c.get('cellsize')),c.get('dy',c.get('cellsize'))   # según el pedido, el servicio dice el lado del cuadro de una forma o de otra
    a[a<-100]=np.nan; return a,(dx,dy),c['xllcorner'],c['yllcorner']+ny*dy
def mira(n,orden=1):
    a,(px,py),X0,Y0=abre(n); a=np.nan_to_num(a,nan=np.nanmin(a))
    def h(x,z): e,m=np.broadcast_arrays(*utm(np.atleast_1d(x),np.atleast_1d(z))); return map_coordinates(a,[(Y0-m)/py-.5,(e-X0)/px-.5],order=orden,mode='nearest')
    return h
