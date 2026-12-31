
from ver import *
from scipy.ndimage import map_coordinates
A=np.asarray(Image.open('/tmp/ign/orto.png'))
S=np.arange(len(X))*paso
Rx,Rz=np.gradient(X,paso),np.gradient(Z,paso); 
from scipy.ndimage import gaussian_filter1d as g1
Rx,Rz=g1(Rx,3),g1(Rz,3); n=np.hypot(Rx,Rz); Rx/=n;Rz/=n
def at(s,l):
    x,z,a,b=[np.interp(s,S,q) for q in (X,Z,Rx,Rz)]
    return x-b*l, z+a*l     # derecha del ciclista
def tira(s0,s1,L=62,px=0.3):
    s,l=np.meshgrid(np.arange(s0,s1,px),np.arange(-L,L,px)); x,z=at(s,l)
    return Image.fromarray(np.stack([map_coordinates(A[...,k],[(z-ORZ)/PX,(x-ORX)/PX],order=1) for k in range(3)],-1).astype(np.uint8))
def casas():
    m=f.get('porMetro',2); out=[]
    for i,c in enumerate(d['casas'].reshape(-1,6).astype(float)):
        x,z=c[0]/m,c[1]/m
        if not(-1000<x<1200 and -1700<z<700) or c[3]==0: continue
        k=np.argmin(np.hypot(X-x,Z-z)); 
        sg=(x-X[k])*-Rz[k]+(z-Z[k])*Rx[k]
        out.append((i,S[k],sg,x,z,c[2]/1000,c[3]/10,c[4]/10,c[5]/10,np.hypot(X[k]-x,Z[k]-z)))
    return out
if __name__=='__main__':
    ft=ImageFont.load_default(20); C=casas(); print(sum(c[-1]<110 for c in C))
    for c in C:
        if c[-1]<110 and 8900<c[1]<11200: print(c[0],round(c[1]),round(c[2]),'%.0fx%.0f h%.1f'%c[6:9])
    px=0.3;L=62
    for k,s0 in enumerate(range(8940,11100,1080)):
        W=[]
        for q in (s0,s0+540):
            t=tira(q,q+550); g=ImageDraw.Draw(t)
            for s in range(q-q%50+50,q+550,50): g.line([((s-q)/px,L/px-4),((s-q)/px,L/px+4)],fill='yellow',width=2); g.text(((s-q)/px+3,2),str(s),fill='yellow',font=ft,stroke_width=2,stroke_fill='black')
            for c in C:
                if c[-1]<L and q<c[1]<q+550: g.text(((c[1]-q)/px-10,(c[2]+L)/px-10),str(c[0]),fill='cyan',font=ft,stroke_width=2,stroke_fill='black')
            W.append(np.asarray(t))
        Image.fromarray(np.vstack(W)).save(f'/tmp/ign/t{k}.jpg',quality=88); print(k,np.vstack(W).shape)
