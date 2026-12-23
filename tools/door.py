"""One oak door standing in a wall that is not there: only the door, its frame and the shadows they throw.
  Blender -b -P door.py -- OUT "deg,deg,..." [samples] [hinge]     two passes a frame: a_NN (door, frame, soft shadows), b_NN (sun on the floor)
The wall and floor are the web page's own colours, so they are left out and only their shadows are kept."""
import bpy, sys, math, os
from mathutils import Vector
A=sys.argv[sys.argv.index('--')+1:]; OUT=A[0]; DEG=[float(x) for x in A[1].split(',')]; SM=int(A[2]) if len(A)>2 else 64
HERE=os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; C=bpy.data.collections
W,H,T=1.0,2.25,0.16                      # the opening, and the wall's thickness
PXM=400; LEFT,RIGHT,TOP,BOT=-1.2,0.9,2.5,-0.62   # pixels a metre, and what is in the picture
VW=RIGHT-LEFT
def mat(name,rgb=None,img=None,rough=.5,metal=0,rot=False,off=0,size=(W,H)):
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes; b=n['Principled BSDF']; b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    if rgb: b.inputs['Base Color'].default_value=(*rgb,1)
    if img:
        t=n.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(img); t.extension='MIRROR'; m.node_tree.links.new(t.outputs[0],b.inputs['Base Color'])
        c=n.new('ShaderNodeTexCoord'); g=n.new('ShaderNodeMapping'); s=n.new('ShaderNodeCombineXYZ'); p=n.new('ShaderNodeSeparateXYZ'); L=m.node_tree.links
        L.new(c.outputs['Object'],p.inputs[0]); add=n.new('ShaderNodeMath'); add.operation='ADD'; L.new(p.outputs[0],add.inputs[0]); L.new(p.outputs[1],add.inputs[1])
        L.new(add.outputs[0],s.inputs[0]); L.new(p.outputs[2],s.inputs[1]); L.new(s.outputs[0],g.inputs[0]); g.inputs['Scale'].default_value=(1/size[0],1/size[1],1); g.inputs['Location'].default_value=(off,0,0); L.new(g.outputs[0],t.inputs[0])
        bp=n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.08; L.new(t.outputs[0],bp.inputs['Height']); L.new(bp.outputs[0],b.inputs['Normal'])
    return m
OAK=os.path.join(HERE,'oak.png'); oak=mat('oak',img=OAK,rough=.46); frame=mat('frame',img=OAK,rough=.5,off=.37,size=(1.0,2.6)); steel=mat('steel',(.62,.6,.56),rough=.28,metal=1); plain=mat('plain',(.8,.8,.8),rough=1)
def box(n,x0,x1,y0,y1,z0,z1,m,bev=.003,parent=None):
    bpy.ops.mesh.primitive_cube_add(size=1); o=bpy.context.object; o.name=n; o.scale=(x1-x0,y1-y0,z1-z0); o.location=((x0+x1)/2,(y0+y1)/2,(z0+z1)/2); bpy.ops.object.transform_apply(location=True,scale=True)
    o.data.materials.append(m)
    if bev: k=o.modifiers.new('b','BEVEL'); k.width=bev; k.segments=3; k.limit_method='ANGLE'
    if parent: o.parent=parent
    return o
far=9
wall=[box('wl',-far,-W/2,0,T,0,9,plain,0),box('wr',W/2,far,0,T,0,9,plain,0),box('wt',-W/2,W/2,0,T,H,9,plain,0)]
bpy.ops.mesh.primitive_plane_add(size=40); floor=bpy.context.object; floor.data.materials.append(plain)
# the lining of the opening, and a slim casing round it
j=.03; fr=[box('jl',-W/2,-W/2+j,-.018,T,0,H,frame),box('jr',W/2-j,W/2,-.018,T,0,H,frame),box('jt',-W/2+j,W/2-j,-.018,T,H-j,H,frame)]
c=.045; fr+=[box('cl',-W/2-c,-W/2,-.018,0,0,H+c,frame),box('cr',W/2,W/2+c,-.018,0,0,H+c,frame),box('ct',-W/2,W/2,-.018,0,H,H+c,frame)]
st=.014; fr+=[box('sl',-W/2+j,-W/2+j+st,.03,.06,0,H-j,frame,.001),box('sr',W/2-j-st,W/2-j,.03,.06,0,H-j,frame,.001),box('st',-W/2+j,W/2-j,.03,.06,H-j-st,H-j,frame,.001)]
# the door, hung on the left and opening toward us
hx,hy=-W/2+j+.004,-.02; hinge=bpy.data.objects.new('hinge',None); sc.collection.objects.link(hinge); hinge.location=(hx,hy,0)
lw=W-2*j-.008; leaf=box('leaf',0,lw,0,.044,.008,H-j-.004,oak,.002,hinge)
def rod(p,q,r,parent):
    p,q=Vector(p),Vector(q); d=q-p; bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=d.length,vertices=48,location=(p+q)/2,rotation=d.to_track_quat('Z','Y').to_euler()); o=bpy.context.object; o.data.materials.append(steel); o.parent=parent
    k=o.modifiers.new('b','BEVEL'); k.width=min(.004,r*.4); k.segments=3; k.limit_method='ANGLE'; bpy.ops.object.shade_smooth(); return o
hz=1.02; kx=lw-.075
for s,y in ((-1,0),(1,.044)):
    rod((kx,y,hz),(kx,y+s*.009,hz),.027,hinge); rod((kx,y,hz),(kx,y+s*.058,hz),.0095,hinge); rod((kx+.008,y+s*.055,hz),(kx-.125,y+s*.055,hz),.0095,hinge)
for z in (.25,1.12,2.0): rod((-.004,-.004,z-.05),(-.004,-.004,z+.05),.008,hinge)
# light: a pale room, a broad soft lamp up to the left, and (second pass) the sun behind the wall
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=w.node_tree.nodes['Background']; bg.inputs[0].default_value=(1,.965,.92,1); bg.inputs[1].default_value=.62
l=bpy.data.lights.new('key','AREA'); l.shape='RECTANGLE'; l.size=2.2; l.size_y=1.6; l.energy=210; l.color=(1,.95,.88); key=bpy.data.objects.new('key',l); sc.collection.objects.link(key); key.location=(-2.6,-4.2,4.6); key.rotation_euler=(Vector((0,0,1.0))-key.location).to_track_quat('-Z','Y').to_euler()
# light from outside, on the edges it reaches
b=bpy.data.lights.new('out','AREA'); b.shape='RECTANGLE'; b.size=1.2; b.size_y=2.2; b.energy=26; b.color=(1,.98,.94); out=bpy.data.objects.new('out',b); sc.collection.objects.link(out); out.location=(.35,1.5,1.3); out.rotation_euler=(Vector((-.2,0,1.1))-out.location).to_track_quat('-Z','Y').to_euler()
s=bpy.data.lights.new('sun','SUN'); s.energy=3; s.angle=math.radians(1.2); sun=bpy.data.objects.new('sun',s); sc.collection.objects.link(sun); sun.rotation_euler=Vector((-.16,-1,-1.0)).to_track_quat('-Z','Y').to_euler()
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co; D=8.5; cz=1.45; co.location=(0,-D,cz); co.rotation_euler=(math.pi/2,0,0)
VH=TOP-BOT; sc.render.resolution_x=round(VW*PXM); sc.render.resolution_y=round(VH*PXM); big=max(VW,VH); cam.sensor_fit='AUTO'; cam.sensor_width=36; cam.lens=36*D/big; cam.shift_y=((TOP+BOT)/2-cz)/big; cam.shift_x=(LEFT+RIGHT)/2/big
sc.render.engine='CYCLES'; p=bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type='METAL'; p.get_devices(); [setattr(d,'use',d.type=='METAL') for d in p.devices]; sc.cycles.device='GPU'
sc.cycles.samples=SM; sc.cycles.use_denoising=True; sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'; sc.render.image_settings.color_depth='16'; sc.view_settings.view_transform='Standard'
sc.render.film_transparent=True
if 'ref' in A:
    plug=box('plug',-W/2,W/2,0,T,0,H,plain,0); hid=fr+[o for o in hinge.children]
    for o in wall+[floor,plug]: o.is_shadow_catcher=True
    for o in hid: o.hide_render=True
    sun.hide_render=True; out.hide_render=True; sc.render.filepath=f'{OUT}/ref.png'; bpy.ops.render.render(write_still=True); bpy.data.objects.remove(plug)
    for o in hid: o.hide_render=False
for i,d in enumerate(DEG):
    hinge.rotation_euler=(0,0,-math.radians(d))
    for o in wall+[floor]: o.is_shadow_catcher=True; o.hide_render=False
    key.hide_render=out.hide_render=False; sun.hide_render=True; bg.inputs[1].default_value=.62; [setattr(o,'hide_render',False) for o in fr]
    sc.cycles.samples=SM; sc.render.filepath=f'{OUT}/a_{d:03.0f}.png'; bpy.ops.render.render(write_still=True)
    for o in wall+[floor]: o.is_shadow_catcher=False
    key.hide_render=out.hide_render=True; sun.hide_render=False; bg.inputs[1].default_value=0; sc.cycles.samples=max(16,SM//3); sc.render.filepath=f'{OUT}/b_{d:03.0f}.png'; bpy.ops.render.render(write_still=True)
    print('done',i,d,flush=True)
