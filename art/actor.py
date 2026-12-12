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
  n=12
  start=len(v)
  # local rings from bottom to top
  for y,w,d,z,*xs in rows:
   for j in range(n):
    a=2*pi*j/n
    v.append(xyz((xs or [0])[0]+w*cos(a),y,z+d*sin(a)))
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
(j,[(-.028,.168,.126,.01),(.01,.19,.139,.01),(.13,.176,.129,.014),(.34,.207,.142,0),(.43,.218,.12,.005),(.485,.15,.108,0),(.493,.09,.08,0)]),
band(edge,-.02,.04,.181,.134),band(ink,.02,.43,.009,.008,-.138),
oval(edge,.438,.164,.125,.11,.086),oval(j,.445,.175,.1,.11,.084),
band(skin,.44,.145,.069,.071),
*([band(ink,.13,.32,.022,.018,-.109,i*.124) for i in [-1,1]]),
(ink,[(.058,.113,.055,.15),(.09,.154,.074,.16),(.385,.145,.078,.147),(.412,.109,.056,.146)]),
(denim,[(.084,.109,.03,.225),(.105,.127,.039,.225),(.206,.117,.037,.225),(.215,.098,.022,.225)]),
band('ad6d43',.27,.05,.038,.007,.224),band(white,.13,.009,.10,.01,.263)])
head=joint('head',chest,(0,.63,-.018),[
(skin,[(-.126,.04,.048,-.045),(-.097,.073,.075,-.026),(-.03,.095,.102,0),(.057,.094,.108,.005),(.12,.066,.079,0)]),
oval(skin,-.044,.019,.027,.02,-.102),oval('482d25',.048,.101,.092,.099,.027),
oval('38261f',.004,.095,.085,.061,.055),
*([oval(skin,-.012,.015,.029,.018,.004,i*.092) for i in (-1,1)]),
*([oval(ink,-.016,.013,.006,.006,-.096,i*.039) for i in (-1,1)]),
oval('724637',-.079,.027,.005,.006,-.099),
oval(ink,.072,.113,.084,.126,.005),band(denim,.023,.047,.114,.13,.002),oval(ink,.034,.093,.009,.091,-.097)])
for side,sign in [('l',-1),('r',1)]:
 leg=joint(side+'Leg',hip,(sign*.094,0,0),[(pants,[(-.463,.053,.058,0),(-.42,.065,.066,0),(-.36,.063,.071,0),(-.15,.082,.096,0),(-.03,.09,.096,0),(.044,.075,.09,0)]),band(denim,-.27,.115,.019,.067,0,.074*sign)])
 knee=joint(side+'Knee',leg,(0,-.437,0),[(pants,[(-.422,.05,.055,0),(-.392,.057,.063,0),(-.33,.048,.052,.008),(-.15,.065,.074,.017),(-.054,.058,.068,0),(.015,.058,.056,0)]),oval(pants,0,.062,.063,.066),band(ink,-.395,.024,.057,.06)])
 joint(side+'Foot',knee,(0,-.432,0),[band(white,-.066,.032,.066,.149,-.061),(ink,[(-.035,.068,.142,-.06),(.01,.064,.136,-.052),(.037,.063,.085,-.009),(.079,.059,.068,.001)]),band('bf6430',0,.015,.055,.008,.078)])
 arm=joint(side+'Arm',chest,(sign*.212,.4,0),[oval(j,.002,.071,.085,.084),(j,[(-.31,.056,.067,0),(-.25,.061,.074,0),(-.06,.075,.082,0),(.032,.068,.07,0)]),band(edge,-.15,.02,.075,.083)])
 elbow=joint(side+'Elbow',arm,(0,-.302,0),[oval(j,0,.061,.065,.066),(j,[(-.246,.048,.048,0),(-.18,.056,.057,0),(-.06,.062,.069,0),(.016,.054,.064,0)]),band(ink,-.266,.035,.048,.05),oval(skin,-.322,.037,.077,.05),oval(skin,-.302,.02,.039,.02,-.042)])
bpy.context.view_layer.update()
bpy.ops.export_scene.gltf(filepath=str(dst/'actor.glb'),export_format='GLB',use_active_scene=True,export_yup=True,export_vertex_color='MATERIAL')

