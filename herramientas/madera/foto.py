import math,io,subprocess,sys
from PIL import Image
KX=math.cos(math.radians(43.45))*111320
def ll(x,z): return -5.685+x/KX, 43.45-z/111000
def orto(x0,x1,z0,z1,px,capa='OI.OrthoimageCoverage',base='https://www.ign.es/wms-inspire/pnoa-ma'):
    W,H=round((x1-x0)/px),round((z1-z0)/px); T=2000
    im=Image.new('RGB',(W,H))
    for j in range(0,H,T):
        for i in range(0,W,T):
            w,h=min(T,W-i),min(T,H-j)
            a,b=ll(x0+i*px,z0+(j+h)*px); c,d=ll(x0+(i+w)*px,z0+j*px)
            u=f'{base}?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS={capa}&STYLES=&CRS=EPSG:4326&BBOX={b},{a},{d},{c}&WIDTH={w}&HEIGHT={h}&FORMAT=image/jpeg'
            for k in range(4):
                try: r=subprocess.run(['curl','-sf','-m','90',u],capture_output=True).stdout; im.paste(Image.open(io.BytesIO(r)),(i,j)); break
                except Exception as e: print('x',e,r[:200])
    return im
if __name__=='__main__':
    im=orto(-1000,1200,-1700,700,0.25); im.save('/tmp/ign/orto.png'); print(im.size)
