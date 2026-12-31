# Lo leído a ojo en la foto aérea estirada a lo largo de la carretera (tira.py). s: metros de Gijón – La Pola; l: metros a la derecha de la raya, negativos a la izquierda.
# El sitio, el tamaño y el tono del tejado salen de la foto. La fachada no se ve desde arriba: la clase de casa es la que pega con ese tejado.
GRIS='#6a6d70'; BEIS='#b98f70'; PARDO='#7a5040'
T=lambda tipo,teja=None,**k:dict(tipo=tipo,**({'teja':teja} if teja else {}),**k)
CASAS={2105:T('parrilla','#c8683c'),2106:T('cuadra'),2107:T('chale'),2108:T('baja',GRIS),2109:T('chale'),2103:T('piedra'),2104:T('casona'),1925:T('piedra'),1926:T('pueblo'),1928:T('cuadra'),1927:T('chale'),1937:T('horreo',PARDO),1936:T('nave'),1935:T('chale'),
 1929:T('comidas','#9a5038'),1930:T('pueblo'),1931:T('baja'),1932:T('chale',BEIS),1924:T('chale'),1923:T('baja'),1922:T('chale',PARDO),1921:T('baja'),1920:T('cuadra',GRIS),1916:T('casona'),1917:T('chale'),1918:T('baja'),1919:T('cuadra'),1915:T('cuadra',GRIS),
 1913:T('taller'),1914:T('taller'),1911:T('nave'),1912:T('cuadra',PARDO),1904:T('piedra'),1905:T('pueblo'),1906:T('casona'),1907:T('piedra'),1908:T('baja'),1909:T('cuadra'),1910:T('piedra'),1900:T('baja'),1901:T('baja'),1902:T('piedra'),1899:T('piedra'),1903:T('cuadra'),
 2124:T('chale'),2122:T('chale',GRIS),2125:T('chale',BEIS),2121:T('chale'),2123:T('casona',GRIS),2120:T('chale',BEIS),2119:T('piedra'),2126:T('cuadra'),2127:T('cuadra'),2130:T('piedra',PARDO),2139:T('baja'),2140:T('baja'),2134:T('piedra'),2141:T('baja'),2142:T('piedra')}
# s, l, largo (a lo largo de la carretera), ancho, alto, clase: las que se ven en la foto y faltan en el mapa
NUEVAS=[(9609,12,8,12,5.6,'piedra'),(9922,-30,42,14,5,'taller'),(9886,-43,26,9,4.4,'nave'),(9928,-12.5,8,12,3.2,'baja'),(10284,9.2,4.4,4.4,2.8,'cuadra')]
# desde, hasta, l, alto
TIRAS=dict(
 valla=[(9821,9902,-6.95)],
 muro=[(9820,9903,-6.8,.8,'#e0b47a'),(9126,9308,6.1,.95),(9576,9604,7,1.1),(9618,9648,7,1.1),(9722,9738,7,1.1),(9620,9644,-7.6,.9),(10252,10278,7.6,1.2)],
 estacas=[(8990,9040,6.4),(9468,9572,6.6),(9650,9720,6.8),(9250,9400,-6.4),(9670,9740,-6.6),(9752,9808,-6.6),(10036,10200,-6.4),(10040,10205,6.6),(10450,10600,6.4),(10700,10722,5.8),(10760,10960,6),(10470,10590,-6.4)],
 quitamiedos=[(10626,10698,5.1)])
# coches aparcados: s, l, giro respecto a la carretera, color; palmeras, torre de la luz
SUELTAS=dict(
 coches=[(9832,-8.4,.25,'#d8dadb'),(9836.5,-8.4,.25,'#9aa0a5'),(9841,-8.4,.25,'#e6e7e6'),(9845.5,-8.4,.25,'#23262b'),(9850,-8.4,.25,'#c9cccd'),(9856,-8.4,.25,'#5b6167'),(9870,-8.2,1.57,'#eceded',1.25),(9878,-8.2,1.57,'#eceded',1.25),(9891,-8,1.57,'#c97a22',1.15),(9899,-8.2,1.57,'#30343a'),
  (9905,-14,.2,'#1c3f9c'),(9909.5,-14,.2,'#d9dadb'),(9914,-14,.2,'#7d8288'),(9918.5,-14,.2,'#1f2c44'),(9857,-19,0,'#d3d5d6'),(9862,-19,0,'#42474d'),(9914.5,8.6,1.57,'#a3221f'),(9925,8.9,1.57,'#a3221f'),(9057,28,.6,'#e4e5e5'),(10292,14,1.57,'#e6e7e7'),(10266,19,.3,'#cfd2d3'),(9617,24,0,'#2b4a86'),(10656,33,1.2,'#2d5fa8',1.3),(10654,38,1.2,'#e3e4e4',1.3)],
 palmeras=[(9420.6,18,5.2),(9417,31,3.6),(9637,-17,3.4)], torres=[(9133,56)], marquesinas=[(9315,7.4)],
 # negocios que se reconocen: su sitio sale de los datos abiertos de Overture (el taller, de quien rueda por ahí); el nombre, cambiado a propósito
 # s, l, clase, renglón, ancho, alto
 camiones=[(9848,-17,-.1)],
 negocios=[(9041,6.9,'poste',0,3,1.15),(-3,2.5,'toldo',1,6.4,1.5),(7.3,2.62,'pared',3,2.9,1.05),(9817,-7.2,'poste',2,3.4,1.3)])
# patios y aparcamientos: desde, hasta, de l a l
PATIOS=[(9817,9996,-62,-4.6),(9734,9768,5,34),(9360,9396,6,60),(9058,9112,8,30),(10276,10316,5,20),(10212,10244,9,40),(10640,10700,26,50),(9604,9626,6,40)]
# La autovía que pasa por debajo, en túnel: sus cuatro calzadas, de la boca hacia fuera, en puntos del mapa general (1,25 m por punto, esquina en -1000, -1700)
_P=lambda *q:[round(v,1) for x,y in q for v in (-1000+x*1.25,-1700+y*1.25)]
AUTOVIA=[_P((822,830),(815,740),(803,600),(785,400),(772,200),(762,0)),_P((845,832),(835,740),(820,560),(803,400),(787,200),(778,0)),
 _P((866,1062),(895,1150),(935,1280),(985,1430),(1040,1590),(1085,1760),(1113,1885)),_P((887,1053),(915,1130),(955,1250),(1005,1400),(1060,1570),(1110,1740),(1142,1882))]
# casas recolocadas con la foto: número de tira.py -> s, l y hacia dónde va su largo (adelante, a la derecha), largo y ancho
RECOLOCA={2105:(9045.8,28.2,.363,.932,23,15.6),1929:(9427,-13.0,1,0,27,8.6)}
