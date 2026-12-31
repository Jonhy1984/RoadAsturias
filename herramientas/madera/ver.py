import json,math,sys,numpy as np
from PIL import Image,ImageDraw,ImageFont
D='/home/user/roadasturias/carreteras/'
f=json.load(open(D+'gijon-la-pola.json')); b=open(D+'gijon-la-pola.bin','rb').read()
d={k:np.frombuffer(b,t,c,i) for k,(i,t,c) in f['trozos'].items()}
X,Z,Y=[np.array(f[k]) for k in 'xzy']; paso=f['largo']/(len(X)-1)
ORX,ORZ,PX=-1000,-1700,0.25
Image.MAX_IMAGE_PIXELS=None
if __name__=='__main__':
    im=Image.open('/tmp/ign/orto.png'); g=ImageDraw.Draw(im); p=lambda x,z:((x-ORX)/PX,(z-ORZ)/PX)
    m=f.get('porMetro',2); n=0
    for c in d['casas'].reshape(-1,6).astype(float):
        x,z,gi,l,a,h=c[0]/m,c[1]/m,c[2]/1000,c[3]/10,c[4]/10,c[5]/10
        if not(-1000<x<1200 and -1700<z<700): continue
        n+=1; q=[p(x+u*l/2*math.sin(gi)+v*a/2*math.cos(gi), z+u*l/2*math.cos(gi)-v*a/2*math.sin(gi)) for u,v in((1,1),(1,-1),(-1,-1),(-1,1))]
        g.polygon(q,outline='#ff3030',width=3)
    for o in f['otras']:
        q=[p(o[i],o[i+1]) for i in range(1,len(o)-1,2)]; g.line(q,fill='#30d0ff',width=3)
    g.line([p(x,z) for x,z in zip(X,Z)],fill='#ffe020',width=4)
    ft=ImageFont.load_default(40)
    for s in range(8600,11800,100):
        i=round(s/paso); q=p(X[i],Z[i]); g.ellipse([q[0]-8,q[1]-8,q[0]+8,q[1]+8],fill='red'); g.text((q[0]+14,q[1]-20),str(s),fill='white',font=ft,stroke_width=3,stroke_fill='black')
    print(n); im.save('/tmp/ign/mapa.png')
    im.resize((1760,1920),Image.LANCZOS).save('/tmp/ign/mapa_s.jpg')
