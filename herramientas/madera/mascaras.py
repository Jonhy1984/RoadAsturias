# De la foto aérea del IGN (PNOA) a lo que hay en el suelo: qué es copa, qué es prau, qué está asfaltado y de qué color es cada cosa.
import sys; pass
from ver import *
from scipy import ndimage as nd
Image.MAX_IMAGE_PIXELS=None
M=1.0                                  # metros por punto de trabajo
im=Image.open('/tmp/ign/orto.png'); W,H=round(im.width*PX/M),round(im.height*PX/M)
fino=np.asarray(im).astype(np.float32)
lum4=fino@np.array([.3,.6,.1],np.float32)
k=round(M/PX); lum=lum4.reshape(H,k,W,k).mean((1,3)); rug=lum4.reshape(H,k,W,k).std((1,3))
rgb=fino.reshape(H,k,W,k,3).mean((1,3)); del fino
R,G,B=rgb[...,0],rgb[...,1],rgb[...,2]
verde=(G-(R+B)/2)
suave=nd.gaussian_filter(lum,1.0)
gris=(verde<13)&(suave>95)             # asfalto, hormigón, tejado, tierra
copa=(suave<88)&(verde>-2)
copa=nd.binary_opening(copa,iterations=1); copa=nd.binary_closing(copa,iterations=1)
xx,zz=np.meshgrid(ORX+(np.arange(W)+.5)*M,ORZ+(np.arange(H)+.5)*M)
def capa(lineas,anchos):
    q=Image.new('L',(W,H)); g=ImageDraw.Draw(q)
    for l,a in zip(lineas,anchos): g.line([((x-ORX)/M,(z-ORZ)/M) for x,z in l],fill=1,width=max(1,round(a/M)),joint='curve')
    return np.asarray(q)>0
if __name__=='__main__':
    print(np.percentile(lum,[1,5,25,50,75,95,99]),copa.mean(),gris.mean())
    v=rgb.copy(); v[copa]=v[copa]*.5+np.array([255,60,0])*.5; v[gris]=v[gris]*.5+np.array([0,80,255])*.5
    a=v[round(600/M):round(1500/M),round(350/M):round(1350/M)]; Image.fromarray(a.astype(np.uint8)).save('/tmp/ign/copa.jpg')
