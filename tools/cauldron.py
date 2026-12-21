"""Blender 5.3: build the workshop vessel in metres, with its pivot at floor level."""
import bpy as b, math as m, pathlib
from mathutils import Vector
b.ops.wm.read_factory_settings(use_empty=True)
def finish(name,hex,metal=0.0,rough=.38,light=0):
 mat=b.data.materials.new(name);mat.use_nodes=True
 shader=mat.node_tree.nodes.get("Principled BSDF")
 rgb=tuple((c/255.)**2.2 for c in bytes.fromhex(hex))+(1,)
 for k,v in [('Base Color',rgb),('Metallic',metal),('Roughness',rough),('Emission Color',rgb),('Emission Strength',light)]:shader.inputs[k].default_value=v
 return mat
body=finish('Peacock enamel','216467',.28,.29)
bronze=finish('Hammered copper','A95026',.46)
gold=finish('Gilt edges','F2B451',.5,.32)
iron=finish('Cast iron','272137',.32)
stone=finish('Basalt','57445A')
gem=finish('Jade','35E3C1',.1,.23,.65)
fire=finish('Embers','FF7226',0,.55,2.0)
water=finish('Elixir','36BFA7',.05,.25,.65)
def assign(o,mat,name='detail'):
 o.data.materials.append(mat);o.name=name;return o
def lathe(points,mat,name='turned',n=40):
 verts=[(r*m.cos(i*m.tau/n),r*m.sin(i*m.tau/n),z) for r,z in points for i in range(n)]
 faces=[]
 for k in range(len(points)-1):
  for i in range(n):
   a=k*n+i;d=k*n+(i+1)%n;faces.append((a,d,d+n,a+n))
 mesh=b.data.meshes.new(name);mesh.from_pydata(verts,[],faces);mesh.update()
 o=b.data.objects.new(name,mesh);b.context.collection.objects.link(o);return assign(o,mat,name)
def ring(r,s,z,mat,loc=(0,0),rot=(0,0,0)):
 b.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=s,major_segments=36,minor_segments=7,location=(*loc,z),rotation=rot)
 return assign(b.context.object,mat)
def rod(a,c,r,mat):
 v=Vector(c)-Vector(a)
 b.ops.mesh.primitive_cylinder_add(vertices=8,radius=r,depth=v.length,location=(Vector(c)+Vector(a))/2)
 o=assign(b.context.object,mat);o.rotation_euler=v.to_track_quat('Z','Y').to_euler()
def jewel(x,y,z,r,h,mat):
 b.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=r,location=(x,y,z))
 o=assign(b.context.object,mat);o.scale.z=h/r
lathe([(0,0),(.81,0),(.84,.055),(.78,.13),(.62,.18),(0,.18)],stone)
ring(.808,.024,.075,gold)
lathe([(.52,.17),(.49,.22),(.38,.25),(0,.25)],fire)
for i in range(12):
 a=i*m.tau/12;x,y=m.cos(a),m.sin(a)
 jewel(x*.39,y*.39,.27,.09,.13,fire)
 if i%3==1:
  rod((x*.66,y*.66,.13),(x*.52,y*.52,.56),.075,iron)
  jewel(x*.65,y*.65,.18,.11,.085,bronze)
lathe([(0,.28),(.37,.28),(.54,.36),(.64,.5),(.69,.68),(.67,.84),(.6,1),(.62,1.085),(.55,1.085),(.53,.92),(.48,.84),(0,.84)],body,'Bowl')
for rad,h,w,mat in [(.56,.4,.035,gold),(.683,.665,.03,bronze),(.655,.87,.042,bronze),(.632,.937,.018,gold),(.616,1.06,.061,gold),(.61,1.025,.05,bronze),(.55,1.06,.018,iron)]:ring(rad,w,h,mat)
for side in [-1,1]:
 ring(.155,.035,.87,gold,(.707*side,0),(m.pi/2,0,0))
 jewel(.67*side,0,.805,.091,.117,bronze)
for i in range(10):
 a=m.tau*i/10
 def point(ang,z,r=.69):return (r*m.cos(ang),r*m.sin(ang),z)
 for sign in [-1,1]:rod(point(a,.54,.68),point(a+sign*.24,.85,.68),.015,gold)
 jewel(*point(a,.735),.079,.113,gold)
 jewel(*point(a,.735,.733),.059,.09,gem)
lathe([(0,1.008),(.21,1.025),(.42,1.008),(.55,1.022)],water,'Brew')
ring(.48,.009,1.025,gem)
b.ops.object.select_all(action='DESELECT')
for mat in list(b.data.materials):
 objects=[o for o in b.context.scene.objects if o.type=='MESH' and o.active_material==mat]
 if not objects:continue
 for o in objects:o.select_set(True)
 b.context.view_layer.objects.active=objects[0];b.ops.object.join();b.context.object.name=mat.name;b.ops.object.select_all(action='DESELECT')
out=pathlib.Path.cwd()
b.ops.wm.save_as_mainfile(filepath=str(out.parent/'Kira-Cauldron.blend'))
path=out.parent/'cauldron.glb'
b.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_animations=False,export_apply=True)
(out/'assets/283.bin').write_bytes(path.read_bytes())
