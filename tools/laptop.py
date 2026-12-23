"""An aluminium laptop whose lid opens: only the laptop and the shadow it throws, to stand on the page's own wall colour.
  Blender -b -P laptop.py -- OUT "deg,deg,..." [samples] [width px]     NNN.png for each angle, and screen.json with the screen's four corners in each picture"""
import bpy, sys, math, os, json
from mathutils import Vector, Matrix
from bpy_extras.object_utils import world_to_camera_view as w2c
A=sys.argv[sys.argv.index('--')+1:]; OUT=A[0]; DEG=[float(x) for x in A[1].split(',')]; SM=int(A[2]) if len(A)>2 else 64; PX=int(A[3]) if len(A)>3 else 1500
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.dirname(HERE)
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
W,D,H,T=3.02,2.20,.105,.052            # decimetres: a 13.5 inch machine, 3 by 2 screen
R=.13
def mat(n,rgb,rough=.4,metal=0,emit=None,coat=0):
    m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*rgb,1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal; b.inputs['Coat Weight'].default_value=coat
    if emit: b.inputs['Emission Color'].default_value=(*emit,1)
    return m
def grain(m,k=.018,s=900):             # bead-blasted aluminium: a very fine tooth, never a pattern
    n=m.node_tree.nodes; L=m.node_tree.links; t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=s; bp=n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=k; bp.inputs['Distance'].default_value=.01; L.new(t.outputs[0],bp.inputs['Height']); L.new(bp.outputs[0],n['Principled BSDF'].inputs['Normal']); return m
alu=grain(mat('alu',(.70,.685,.655),.36,1)); lip=mat('lip',(.80,.785,.76),.16,1); well=mat('well',(.035,.036,.034),.62); key=mat('key',(.022,.023,.022),.46); ink=mat('ink',(.62,.63,.60),.6); pad=grain(mat('pad',(.735,.72,.69),.27,1),.008); gap=mat('gap',(.03,.03,.03),.7); glass=mat('glass',(.006,.007,.006),.09,0,None,.6); plain=mat('plain',(.8,.8,.8),1)
lit=mat('lit',(0,0,0),.3,0,(1,.99,.965)); LIT=lit.node_tree.nodes['Principled BSDF'].inputs['Emission Strength']
def rr(n,w,d,r,h,m,z=0,x=0,y=0,bev=0,seg=4,parent=None):
    """a slab with round corners, its underside at z"""
    pts=[]; k=20 if r>.03 else 6
    for cx,cy,a0 in ((w/2-r,d/2-r,0),(-w/2+r,d/2-r,90),(-w/2+r,-d/2+r,180),(w/2-r,-d/2+r,270)):
        for i in range(k+1): a=math.radians(a0+90*i/k); pts.append((cx+r*math.cos(a),cy+r*math.sin(a)))
    N=len(pts); me=bpy.data.meshes.new(n); me.from_pydata([(a,b,0) for a,b in pts]+[(a,b,h) for a,b in pts],[],[tuple(range(N))[::-1],tuple(range(N,2*N))]+[(i,(i+1)%N,N+(i+1)%N,N+i) for i in range(N)]); me.materials.append(m)
    o=bpy.data.objects.new(n,me); sc.collection.objects.link(o); o.location=(x,y,z)
    for p in me.polygons[2:]: p.use_smooth=True
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=seg; b.limit_method='ANGLE'; b.angle_limit=math.radians(50); b.harden_normals=True
    if parent: o.parent=parent
    return o
def cut(o,c):
    b=o.modifiers.new('c','BOOLEAN'); b.object=c; b.operation='DIFFERENCE'; b.solver='EXACT'; o.modifiers.move(len(o.modifiers)-1,0); c.hide_render=True; c.hide_set(True)
base=rr('base',W,D,R,H,alu,z=.02,bev=.022,seg=5); TOP=.02+H
KW,KD,KY=2.72,1.02,.335                                   # the keyboard's well
cut(base,rr('wellcut',KW,KD,.035,.1,well,z=TOP-.022,y=KY)); rr('wellfloor',KW+.004,KD+.004,.036,.004,well,z=TOP-.0235,y=KY)
PW,PD,PY=1.16,.74,-.615; cut(base,rr('padcut',PW,PD,.045,.1,gap,z=TOP-.012,y=PY)); rr('padfloor',PW,PD,.045,.002,gap,z=TOP-.012,y=PY); rr('pad',PW-.010,PD-.010,.042,.0105,pad,z=TOP-.0108,y=PY,bev=.003,seg=3)
c=rr('scoop',.56,.10,.045,.2,alu,z=TOP-.018,y=-D/2-.022); cut(base,c); c.location.z=TOP-.012        # where a thumb lifts the lid
for y in (.62,.42): rr('port',.05,.105,.02,.034,gap,z=.055,x=-W/2+.018,y=y); rr('port',.05,.105,.02,.034,gap,z=.055,x=W/2-.018,y=y)
# keys
G=.022; U=(KW-.05+G)/14.5
def row(y,h,ks):
    x=-KW/2+.025
    for lab,u in ks:
        w=U*u-G; rr('k',w,h,.018,.017,key,z=TOP-.0205,x=x+w/2,y=y,bev=.0045,seg=2)
        if lab: legend(lab,x+w/2,y,w,h,u)
        x+=U*u
FONT=bpy.data.fonts.load('/System/Library/Fonts/Supplemental/Arial.ttf')
def legend(t,x,y,w,h,u):
    s=.060 if len(t)==1 else .034; cu=bpy.data.curves.new('t','FONT'); cu.body=t; cu.font=FONT; cu.size=s; cu.align_x='CENTER' if len(t)==1 else ('LEFT' if x<0 else 'RIGHT'); cu.align_y='CENTER'; cu.materials.append(ink); o=bpy.data.objects.new('t',cu); sc.collection.objects.link(o)
    o.location=(x if len(t)==1 else (x-w/2+.022 if x<0 else x+w/2-.022),y if len(t)==1 else y-h*.24,TOP-.0205+.0174)
kh=(KD-.05-.105-5*G)/5; y=KY+KD/2-.025-.0525
row(y,.105,[('esc',1.5)]+[(f'F{i}',1) for i in range(1,13)]+[('',1)]); y-=.0525+G+kh/2
row(y,kh,[(q,1) for q in '`1234567890-=']+[('delete',1.5)]); y-=kh+G
row(y,kh,[('tab',1.5)]+[(q,1) for q in 'QWERTYUIOP[]\\']); y-=kh+G
row(y,kh,[('caps lock',1.8)]+[(q,1) for q in "ASDFGHJKL;'"]+[('return',1.7)]); y-=kh+G
row(y,kh,[('shift',2.3)]+[(q,1) for q in 'ZXCVBNM,./']+[('shift',2.2)]); y-=kh+G
row(y,kh,[('fn',1),('control',1),('option',1),('command',1.25),('',5),('command',1.25),('option',1)]); x0=-KW/2+.025+U*11.5
hh=(kh-G)/2
for i,(dy,h) in enumerate(((-(kh-hh)/2,hh),(-(kh-hh)/2,hh),(-(kh-hh)/2,hh))): rr('k',U-G,h,.016,.017,key,z=TOP-.0205,x=x0+U*i+(U-G)/2,y=y+dy,bev=.0045,seg=2)
rr('k',U-G,hh,.016,.017,key,z=TOP-.0205,x=x0+U+(U-G)/2,y=y+(kh-hh)/2,bev=.0045,seg=2)
# the lid: built lying shut, hung on the back edge
hy,hz=D/2-.055,TOP+.012; hinge=bpy.data.objects.new('hinge',None); sc.collection.objects.link(hinge); hinge.location=(0,hy,hz)
def lidp(n,w,d,r,h,m,z,y,x=0,bev=0,seg=4): o=rr(n,w,d,r,h,m,z=z-hz,x=x,y=y-hy,bev=bev,seg=seg,parent=hinge); return o
LZ=TOP+.010; back=mat('back',(.70,.685,.655),.36,1); grain(back)
n=back.node_tree.nodes; L=back.node_tree.links; im=n.new('ShaderNodeTexImage'); im.image=bpy.data.images.load(ROOT+'/public/m/symbol-green-nobg.png'); im.extension='CLIP'; co=n.new('ShaderNodeTexCoord'); mp=n.new('ShaderNodeMapping'); S=.42; L.new(co.outputs['Object'],mp.inputs[0]); mp.inputs['Scale'].default_value=(1/S,1/S,1); mp.inputs['Location'].default_value=(.5,.5,0); L.new(mp.outputs[0],im.inputs[0])
mx=n.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.inputs[6].default_value=(.70,.685,.655,1); mx.inputs[7].default_value=(.030,.085,.026,1); L.new(im.outputs['Alpha'],mx.inputs[0]); L.new(mx.outputs[2],n['Principled BSDF'].inputs['Base Color'])
for s,a,b in (('Metallic',1,.0),('Roughness',.36,.2)):
    q=n.new('ShaderNodeMix'); q.inputs[2].default_value=a; q.inputs[3].default_value=b; L.new(im.outputs['Alpha'],q.inputs[0]); L.new(q.outputs[0],n['Principled BSDF'].inputs[s])
lid=lidp('lid',W,D-.03,R,T,back,LZ,-.012,bev=.018,seg=5)
gl=lidp('glass',W-.03,D-.06,R-.014,.006,glass,LZ-.0035,-.012,bev=.002,seg=2)
SW=W-.03-.15; SH=SW*2/3; SY=-.012-(D-.06)/2+.085+SH/2           # shut, the top of the screen lies toward us
scr=lidp('screen',SW,SH,.03,.0006,lit,LZ-.0044,SY)
cam_dot=lidp('cam',.026,.026,.013,.0006,gap,LZ-.0040,-.012-(D-.06)/2+.043)
bpy.ops.mesh.primitive_cylinder_add(radius=.036,depth=W*.80,vertices=48,rotation=(0,math.pi/2,0),location=(0,hy+.012,TOP-.004)); o=bpy.context.object; o.data.materials.append(gap); bpy.ops.object.shade_smooth()
bpy.ops.mesh.primitive_plane_add(size=60); floor=bpy.context.object; floor.data.materials.append(plain); floor.is_shadow_catcher=True
# light: a bright soft room, one broad window up to the left, a long pale strip behind for the edges to catch
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; nt=w.node_tree; bg=nt.nodes['Background']; g=nt.nodes.new('ShaderNodeTexGradient'); tc=nt.nodes.new('ShaderNodeTexCoord'); mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value=(0,math.pi/2,0); ra=nt.nodes.new('ShaderNodeValToRGB'); sep=nt.nodes.new('ShaderNodeSeparateXYZ'); mr=nt.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value=-.1; mr.inputs[2].default_value=1
nt.links.new(tc.outputs['Generated'],sep.inputs[0]); nt.links.new(sep.outputs[2],mr.inputs[0]); nt.links.new(mr.outputs[0],ra.inputs[0]); e=ra.color_ramp.elements; e[0].color=(.40,.43,.35,1); e[1].color=(.98,.96,.90,1); nt.links.new(ra.outputs[0],bg.inputs[0]); bg.inputs[1].default_value=.55
def area(n,at,to,sx,sy,e,rgb=(1,.96,.90)):
    l=bpy.data.lights.new(n,'AREA'); l.shape='RECTANGLE'; l.size=sx; l.size_y=sy; l.energy=e; l.color=rgb; o=bpy.data.objects.new(n,l); sc.collection.objects.link(o); o.location=at; o.rotation_euler=(Vector(to)-Vector(at)).to_track_quat('-Z','Y').to_euler(); return o
area('window',(-7.5,-.5,6.2),(0,.2,.4),4.2,3.0,430); area('back',(1.0,6.0,10.5),(0,.4,.3),9,1.5,330,(1,.98,.95)); area('low',(5.5,-6.5,3.2),(0,0,.6),4,3,60,(.95,1,.94))
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co
YAW,PITCH,DIST=math.radians(-10),math.radians(26),11.5; AIM=Vector((0,.35,.92)); d=Vector((math.sin(YAW)*math.cos(PITCH),-math.cos(YAW)*math.cos(PITCH),math.sin(PITCH))); co.location=AIM+d*DIST; co.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler()
SPAN=4.36; cam.sensor_width=36; cam.lens=36*DIST/SPAN; sc.render.resolution_x=PX; sc.render.resolution_y=round(PX*1.0)
sc.render.engine='CYCLES'; p=bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type='METAL'; p.get_devices(); [setattr(q,'use',q.type=='METAL') for q in p.devices]; sc.cycles.device='GPU'
sc.cycles.samples=SM; sc.cycles.use_denoising=True; sc.cycles.max_bounces=8; sc.render.use_persistent_data=True; sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'; sc.render.image_settings.color_depth='8'; sc.view_settings.view_transform='Standard'; sc.render.film_transparent=True
J={'w':sc.render.resolution_x,'h':sc.render.resolution_y,'deg':DEG,'q':[]}
for a in DEG:
    hinge.rotation_euler=(-math.radians(a),0,0); on=max(0,min(1,(a-14)/40)); LIT.default_value=on*on*(3-2*on)*.93; bpy.context.view_layer.update()
    M=scr.matrix_world; q=[w2c(sc,co,M@Vector((x,y,0))) for x,y in ((-SW/2,-SH/2),(SW/2,-SH/2),(SW/2,SH/2),(-SW/2,SH/2))]; nrm=(M.to_3x3()@Vector((0,0,-1))).normalized(); face=nrm.dot(d)
    J['q'].append([[round(v.x,5),round(1-v.y,5)] for v in q]+[round(face,3)])
    sc.render.filepath=f'{OUT}/{a:05.1f}.png'; bpy.ops.render.render(write_still=True); print('done',a,flush=True)
json.dump(J,open(OUT+'/screen.json','w'))
