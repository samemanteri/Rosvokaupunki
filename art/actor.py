"""Blender 5.3 batch export. Isolated scene, meters, joint-local coordinates."""
import bpy, math, os
from math import sin,cos,pi
from pathlib import Path
assert bpy.app.background
dst=Path(__file__).parent
scene=bpy.data.scenes.new("Street")
bpy.context.window.scene=scene
mat=bpy.data.materials.new('Fabric')
mat.use_nodes=True
nodes=mat.node_tree.nodes
att=nodes.new("ShaderNodeVertexColor")
att.layer_name="Col"
bs=nodes.get("Principled BSDF")
bs.inputs['Roughness'].default_value=.79
mat.node_tree.links.new(att.outputs[0],bs.inputs[0])
def xyz(x,y,z):return x,-z,y
def joint(name,parent,offset,pieces):
 v=[];f=[];colors=[]
 for color,rows in pieces:
  n=20 if name in ('head','chest') and max(row[1] for row in rows)>.055 else 10
  start=len(v)
  # local rings from bottom to top
  for y,w,d,z,*xs in rows:
   for j in range(n):
    a=2*pi*j/n
    x=(xs or [0])[0]+w*cos(a)
    depth=z+d*sin(a)
    yy=y
    # Taper the jaw, carve eye sockets and bring the cheekbones forward.
    if name=='head' and color=='bd805d' and w>.042 and sin(a)<0:
     cheek=math.exp(-((abs(x)-.042)/.025)**2)
     depth+=cheek*(.004*math.exp(-((y+.015)/.014)**2)-.009*math.exp(-((y+.045)/.022)**2))
     x*=1-.095*math.exp(-((y+.092)/.031)**2)
    if color in ('d8872c','263345') and len(rows)>5 and w>.045:
     fold=sin(4*a+19*y)+.55*sin(7*a-13*y)
     yy+=.0055*fold
     depth+=.003*sin(a)*fold
     x+=.003*cos(a)*fold
    v.append(xyz(x,yy,depth))
    colors.append(tuple((int(color[k:k+2],16)/255)**2.2 for k in (0,2,4))+(1,))
  for j in range(n):
   for k in range(len(rows)-1):
    a=start+n*k+j;b=start+n*k+(j+1)%n
    f.append((a,a+n,b+n,b))
  f.append(tuple(range(start,start+n)))
  f.append(tuple(reversed(range(len(v)-n,len(v)))))
 mesh=bpy.data.meshes.new(name)
 mesh.from_pydata(v,[],f)
 mesh.materials.append(mat)
 col=mesh.color_attributes.new(name='Col',type='BYTE_COLOR',domain='POINT')
 for i,c in enumerate(colors):col.data[i].color=c
 for p in mesh.polygons:p.use_smooth=len(p.vertices)==4
 ob=bpy.data.objects.new(name,mesh)
 scene.collection.objects.link(ob)
 ob.parent=parent;ob.location=xyz(*offset)
 return ob
def oval(c,y,w,h,d,z=0,x=0):
 return (c,[(y+h*t,w*math.sqrt(1-t*t),d*math.sqrt(1-t*t),z,x) for t in [-.99,-.8,-.4,0,.4,.8,.99]])
def band(c,y,h,w,d,z=0,x=0):
 return c,[(y,w,d,z,x),(y+h,w,d,z,x)]
j='d8872c';edge='9e4b21';pants='263345';denim='36455a';ink='171e2b';skin='bd805d';white='e8e3d5'
hip=joint('hips',None,(0,.935,0),[oval(pants,.012,.174,.133,.119),band(ink,.047,.045,.171,.12)])
chest=joint('chest',hip,(0,.055,0),[
(j,[(-.028,.168,.126,.01),(.01,.19,.139,.01),(.045,.185,.134,.009),(.066,.173,.125,.01),(.091,.18,.135,.006),(.126,.169,.129,.006),(.18,.171,.128,.004),(.22,.183,.131,0),(.27,.196,.134,0),(.34,.207,.142,0),(.391,.217,.132,0),(.423,.211,.119,.005),(.456,.17,.108,0),(.493,.09,.08,0)]),
band(edge,-.02,.04,.181,.134),(ink,[(.015,.005,.006,-.13),(.13,.005,.006,-.126),(.22,.005,.006,-.132),(.34,.005,.006,-.143),(.433,.005,.006,-.121)]),
oval(edge,.438,.164,.125,.11,.086),oval(j,.445,.175,.1,.11,.084),
band(skin,.44,.145,.069,.071),
*([(ink,[(.04,.013,.012,-.067,i*.157),(.14,.02,.014,-.085,i*.139),(.33,.021,.015,-.117,i*.127),(.42,.021,.014,-.102,i*.127),(.48,.019,.016,-.047,i*.116),(.486,.018,.047,.015,i*.115)]) for i in [-1,1]]),
(ink,[(.058,.113,.055,.15),(.09,.154,.074,.16),(.385,.145,.078,.147),(.412,.109,.056,.146)]),
(denim,[(.084,.109,.03,.225),(.105,.127,.039,.225),(.206,.117,.037,.225),(.215,.098,.022,.225)]),
# Canvas pocket, leather badge, zipper teeth, pull tabs and jacket collar
band('ad6d43',.27,.054,.038,.007,.224),band('edd39c',.285,.008,.021,.005,.231),
band('819195',.129,.012,.104,.01,.263),band(white,.131,.005,.1,.01,.266),
band(ink,.195,.007,.105,.009,.26),band('c3b699',.163,.038,.006,.007,.262,.074),
band(denim,.354,.009,.127,.013,.222),band('ceb283',.32,.04,.008,.009,.224,-.062),
band(edge,.452,.044,.114,.104,-.014),band(j,.488,.018,.112,.105,-.014),
band('c9b392',.356,.047,.006,.007,-.148),
*[band(edge,.208,.22,.004,.006,-.144,x) for x in (-.059,.059)],
*[band('f9d5a5',.207,.026,.005,.007,-.145,x) for x in (-.059,.059)]])
head=joint('head',chest,(0,.63,-.018),[
(skin,[(-.128,.031,.042,-.05),(-.116,.054,.061,-.036),(-.09,.075,.078,-.023),(-.042,.094,.099,-.003),(-.014,.096,.103,.002),(.024,.095,.107,.002),(.065,.092,.105,.005),(.105,.078,.09,0),(.13,.049,.062,0)]),
(skin,[(-.059,.008,.009,-.104),(-.052,.014,.014,-.111),(-.045,.012,.014,-.114),(-.032,.009,.014,-.107),(.008,.009,.007,-.1)]),*[oval(skin,-.052,.008,.006,.009,-.106,i*.01) for i in [-1,1]],*[oval('6c4031',-.055,.003,.0019,.003,-.115,i*.009) for i in [-1,1]],oval('482d25',.048,.101,.092,.099,.027),
oval('38261f',.004,.095,.085,.061,.055),
*([oval(skin,-.012,.015,.029,.018,.004,i*.092) for i in (-1,1)]),
*[oval('e1cfc0',-.015,.015,.0058,.007,-.093,i*.037) for i in (-1,1)],
*[oval('38261f',-.015,.0056,.0056,.004,-.1,i*.037) for i in (-1,1)],
*[oval('100f14',-.015,.003,.0035,.002,-.104,i*.037) for i in (-1,1)],
*[oval('fffcef',-.013,.0011,.0011,.0011,-.106,i*.037-.002) for i in (-1,1)],
*[oval('432920',.002,.021,.003,.008,-.095,i*.038) for i in (-1,1)],
*[oval('995542',-.014,.009,.018,.011,-.006,i*.097) for i in (-1,1)],
oval('ab6756',-.081,.019,.004,.006,-.101),oval('66382e',-.078,.022,.0014,.005,-.103),*[oval('95503f',-.075,.012,.003,.005,-.101,i*.009) for i in [-1,1]],
oval(ink,.072,.113,.084,.126,.005),band(denim,.023,.047,.114,.13,.002),oval(ink,.034,.093,.009,.091,-.097)])
for side,sign in [('l',-1),('r',1)]:
 leg=joint(side+'Leg',hip,(sign*.094,0,0),[(pants,[(-.463,.053,.058,0),(-.42,.065,.066,0),(-.387,.071,.075,0),(-.366,.063,.071,0),(-.328,.071,.081,0),(-.15,.082,.096,0),(-.03,.09,.096,0),(.044,.075,.09,0)]),band(denim,-.27,.115,.019,.067,0,.074*sign)])
 knee=joint(side+'Knee',leg,(0,-.437,0),[(pants,[(-.422,.05,.055,0),(-.392,.057,.063,0),(-.33,.048,.052,.008),(-.15,.065,.074,.017),(-.054,.058,.068,0),(.015,.058,.056,0)]),oval(pants,0,.062,.063,.066),band(ink,-.395,.024,.057,.06),band(denim,-.378,.009,.058,.063),band(pants,-.09,.014,.063,.071,.01)])
 joint(side+'Foot',knee,(0,-.432,0),[band(white,-.066,.032,.066,.149,-.061),(ink,[(-.035,.068,.142,-.06),(.01,.064,.136,-.052),(.037,.063,.085,-.009),(.079,.059,.068,.001)]),band('bf6430',0,.015,.055,.008,.078),band('a6a6a0',-.048,.007,.067,.15,-.061),*[band(white,.031-k*.006,.004,.04,.005,-.094-k*.019) for k in range(4)]])
 arm=joint(side+'Arm',chest,(sign*.207,.4,0),[oval(j,-.006,.071,.076,.084),(j,[(-.31,.056,.067,0),(-.272,.062,.075,0),(-.251,.057,.068,0),(-.219,.067,.077,0),(-.198,.064,.073,0),(-.11,.073,.08,0),(-.06,.075,.082,0),(.027,.064,.066,0)]),band(edge,-.15,.02,.075,.083),band('e6dbbd',-.146,.005,.076,.084),band(j,-.248,.015,.064,.076)])
 elbow=joint(side+'Elbow',arm,(0,-.302,0),[oval(j,0,.061,.065,.066),(j,[(-.246,.048,.048,0),(-.18,.056,.057,0),(-.06,.062,.069,0),(.016,.054,.064,0)]),band(ink,-.266,.035,.048,.05),band(edge,-.223,.012,.054,.056),band(j,-.204,.016,.056,.059),oval(skin,-.306,.028,.056,.042),oval(skin,-.318,.015,.034,.016,-.039,-sign*.012),*[oval(skin,-.364+.005*abs(k),.013,.044-.005*abs(k),.0105,k*.019-.009,-sign*.006) for k in (-1,0,1,2)]])
bpy.context.view_layer.update()
bpy.ops.export_scene.gltf(filepath=str(dst/'actor.glb'),export_format='GLB',use_active_scene=True,export_yup=True,export_vertex_color='MATERIAL')

