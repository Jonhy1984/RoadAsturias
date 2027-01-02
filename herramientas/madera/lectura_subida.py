# Lo leído a ojo en la foto aérea del IGN del túnel a los 2 km finales (metros 2.400 a 8.750 de Gijón – La Pola; los del final están en lectura.py).
# s: metros; l: metros a la derecha de la raya, negativos a la izquierda. Los negocios, de la lista de Jonathan (02-01-2027) y de los datos abiertos de Overture.
GRIS='#6a6d70'; PIZARRA='#4c5157'
T=lambda tipo,teja=None,**k:dict(tipo=tipo,**({'teja':teja} if teja else {}),**k)
# número en los edificios de Overture -> cómo es. Lo que no está aquí sale solo de su planta y del color del tejado en la foto
CASAS={
 3083:T('bazar','#a8452f'),3082:T('nave','#a8452f',alto=5),2159:T('grada'),
 2193:T('nave',GRIS,alto=7,placas=1),2194:T('nave',GRIS,alto=7,placas=1),2186:T('nave',alto=8),2184:T('nave',alto=8),2185:T('nave',alto=8),
 2170:None,2166:None,2167:None,2168:None,2169:None,3065:None,3066:None,1298:None,1299:None,1297:T('nave','#a8553c',alto=4.2),
 2478:T('meson','#8c4a34',alto=6),2454:T('estanco','#a85a3c',alto=5.6),326:T('vistalegre','#9c5138',alto=5.8),328:T('residencia',PIZARRA,alto=6.2),1422:T('residencia',PIZARRA,alto=8.5),
 2145:T('pueblo','#a9583a'),2487:T('pueblo'),2484:T('piedra'),2507:T('casona'),2505:T('pueblo'),1312:T('pueblo'),1527:T('baja'),1524:T('pueblo'),
 637:None,322:T('nave',GRIS,alto=5),626:T('nave','#c3c6c6',alto=8),492:T('casona','#b0613f'),616:T('piedra'),618:T('pueblo'),643:T('piedra'),596:T('baja'),
}
# casas a mano, donde la planta de los datos no vale: s, l, corrida al este y al sur, giro, largo, ancho, alto, cómo es
MANO=[(7530,30,-6,-5.7,-.547,40,9,5.4,T('nave','#9c4a3a'))]
# de lo que ya estaba puesto en los 2 km finales, lo que cambia: dónde (x, z), giro y cómo es. La casa blanca de la cima, de las fotos de Jonathan
CAMBIA=[(571,173,2.037,T('cima','#7a5142',alto=5.8))]
QUITA=[n for n,v in CASAS.items() if v is None]   # marquesinas y bares que se levantan enteros aparte, en sitios.js
# metros de un lado a otro donde manda el polígono: ahí el verde tiene que ser verde de verdad para contar como árbol
POLIGONO=(2400,2760)
# patios, aparcamientos y explanadas: desde, hasta, de l a l
PATIOS=[(2400,2434,-70,-7),(2434,2492,-58,-7),(2500,2512,-90,-6),(2512,2582,-36,-7),(2400,2600,8,20),(2400,2465,20,64),(2462,2512,20,75),(2510,2600,20,78),(2598,2645,7,78),(2640,2672,5,16),
 (3598,3650,6,12),(3600,3650,-5,-60),(3730,3780,6,21),(4285,4332,7,19),(4326,4432,7,76),(4575,4612,-82,-46),(5476,5518,-22,-5),(5645,5690,-16,-5),(5683,5760,-22,-5),(7205,7290,6,16),(7440,7505,20,52)]
# campo de fútbol: desde, hasta, l cercana y lejana
CAMPO=(2517,2586,-41,-147)
# desde, hasta, l, alto[, color]
TIRAS=dict(
 valla=[(2514,2582,-39.5),(2400,2432,-71),(2541,2600,21)],
 muro=[(2681,2700,-7.2,1.1),(2686,2699,4.95,.5),(3602,3616,6.4,.9),(3654,3681,-5.3,.5),(3700,3732,6.6,1),(3780,3794,6.8,1),(3797,3812,-5.7,.6),(3876,3893,-5.1,.6),(4178,4190,-5,.6),(4240,4270,-5.1,.5),(4286,4304,-5,.5),(4494,4504,7.2,1),(4831,4862,-6.1,.8),(5495,5508,-7.4,.5),(5690,5756,-9.2,1.1,'#e9e6de'),(5632,5648,-5.6,.7),(5806,5824,-6,.8),(6528,6556,-6.6,.9),(7254,7280,-6,.6),(7485,7502,-7,.9),(7612,7642,6.2,.8),(7925,7942,-6.2,1)],
 estacas=[],
 quitamiedos=[(7170,7206,-5.3),(7344,7420,-5.3),(7560,7640,-5.3),(7700,7800,5.3),(8060,8200,-5.3),(8230,8330,5.3),(8420,8470,5.3)])
SUELTAS=dict(
 palmeras=[(2695,-30,4.6),(5730,-16,4.2)],torres=[],
 # las columnas rojas del autobús: dónde paran lo dicen los datos abiertos; cómo son, Jonathan
 paradas=[(2474,6.2),(2532,-6.2),(3722,6.2),(3765,-6.2),(5512,-6.2),(5530,6.2),(6795,6.2),(8480,-6.2),(9306,6.4),(10020,-6.2),(10963,7.1)],
 semaforos=[(3608,5.2),(3646,-5.2)],
 pasos=[2415,2600,2700,3362,3480])
# sitios enteros: clase, s, l del centro, largo (a lo largo de la carretera), ancho
SITIOS=[('surtidor',2420,-43,22,13,'ballena'),('tienda',2431,-62,6,9,'ballena'),('surtidor',2618,29,24,12,'bepe'),('tienda',2634,36,9,9,'bepe'),('surtidor',4368.5,20,17,12,'cepas'),('tienda',4389,27,13,9,'cepas'),
 ('texu',2658,25,17,15),('fundacion',2424,33,46,24),('coopera',2485,50,38,36),('terraza',3754,27,12,11),('campo',2551.5,-94,67,103)]
# carteles: s, l, clase, renglón, ancho, alto  (los renglones, en negocios de orillas.js)
CARTELES=[(2441,-8.5,'poste','bazar',3.4,1.3),(2410,-8,'totem','ballena',1.5,4.2),(2604,8,'totem','bepe',1.5,4.2),(2414,8.5,'poste','fundacion',3.4,1.3),(2506,22,'poste','coopera',3.4,1.3),(2540,22,'poste','surgas',3,1.15),(2570,22,'poste','naces',3,1.15),(2602,46,'poste','caracola',3,1.15),
 (2514,-9,'poste','fede',3.2,1.2),(2644,6.8,'poste','texon',2.8,1.1),(3726,7.4,'poste','pirata',3,1.2),(3602,7.4,'poste','meson',2.6,1),(4355,8.5,'totem','cepas',1.5,3.6),(5479,-7.6,'poste','vista',2.6,1),(5686,-8.4,'poste','santon',3.2,1.2),(5505,8.4,'poste','guau',2.4,.95),(5516,-9,'poste','caseria',2.6,1)]
def coches():
    "Los aparcados que se ven en la foto: s, l, giro respecto a la carretera, color[, talla]. Las filas, con sus huecos."
    import random; r=random.Random(20270102); C=['#e4e6e6','#23262b','#9aa0a5','#8d1f1c','#23406f','#d8dadb','#5b6167','#e4e6e6','#3d5a47','#c9cccd']; o=[]
    def fila(a,b,paso,l,giro,lleno):
        s=a
        while s<b:
            if r.random()<lleno: o.append((round(s+r.uniform(-.3,.3),1),l,giro,r.choice(C),*((1.2,) if r.random()>.9 else ())))
            s+=paso
    fila(2404,2594,6.3,10.6,1.57,.7)                                   # la vía de servicio del polígono
    for l in(-13,-24,-31): fila(2518,2580,2.9,l,.02,.62)               # los campos de la federación
    fila(2440,2488,2.9,-13.5,.02,.5); fila(2405,2440,6,23,1.57,0)      # el bazar
    fila(2514,2548,3,27,.05,.55); fila(2640,2668,2.9,10.5,.1,.6)       # nave de placas y El Texu
    fila(3736,3777,2.75,10.2,.03,.92); fila(3736,3777,2.75,16.8,.03,.9) # El Estanco de Mareo, lleno
    fila(4286,4330,3,13,.05,.5); fila(5481,5514,2.9,-9.5,.1,.75); fila(5484,5496,2.9,-17,.1,.6)
    fila(5652,5680,5.4,-7.2+1.2,1.57,0); fila(5702,5756,5.6,-7.3,1.57,.8)
    fila(6560,6574,2.9,38,.3,.9)
    for l in(24,29.5,35,40.5,46): fila(7456,7499,3.1,l,.35,.8)           # la campa llena de coches
    return o
CAMIONES=[(2575,46,1.57),(2596,58,.2),(7232,11.5,0)]
# farolas altas: desde, hasta, cada cuántos metros, l. Dónde está cada una no se ve en la foto: van a ojo
FAROLAS=[(2408,2800,32,7.4),(3560,4440,38,-6.2),(5470,5780,42,-6.3),(10900,11010,36,-6.2)]
