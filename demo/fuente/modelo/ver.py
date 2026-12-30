import bpy, numpy as np, math
def limpiar():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def malla(nombre,V,F,UV=None,U=None,sub=0,color=(.8,.8,.8,1),rug=.5,mat=None):
    m=bpy.data.meshes.new(nombre); m.from_pydata([tuple(v) for v in V],[],[list(map(int,f)) for f in F]); m.update()
    if UV is not None:
        l=m.uv_layers.new(name='uv'); l.data.foreach_set('uv',np.array([UV[t] for f in U for t in f],np.float32).ravel())
    for p in m.polygons: p.use_smooth=True
    o=bpy.data.objects.new(nombre,m); bpy.context.scene.collection.objects.link(o)
    if mat is None:
        mat=bpy.data.materials.new(nombre); mat.use_nodes=True; b=mat.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=color; b.inputs['Roughness'].default_value=rug
    m.materials.append(mat)
    if sub: x=o.modifiers.new('s','SUBSURF'); x.levels=x.render_levels=sub
    return o
def foto(ruta,pos,mira,lente=60,tam=(700,700),n=24):
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.samples=n; s.cycles.use_denoising=True; s.cycles.device='CPU'
    if not s.world: s.world=bpy.data.worlds.new('w'); s.world.use_nodes=True; s.world.node_tree.nodes['Background'].inputs[0].default_value=(.55,.65,.8,1); s.world.node_tree.nodes['Background'].inputs[1].default_value=.5
    if 'sol' not in bpy.data.objects:
        L=bpy.data.lights.new('sol','SUN'); L.energy=3.5; L.angle=.05; o=bpy.data.objects.new('sol',L); o.rotation_euler=(.7,.25,-.9); s.collection.objects.link(o)
    c=bpy.data.cameras.new('c'); c.lens=lente; co=bpy.data.objects.new('c',c); s.collection.objects.link(co); co.location=pos
    from mathutils import Vector
    co.rotation_euler=(Vector(mira)-Vector(pos)).to_track_quat('-Z','Y').to_euler(); s.camera=co
    s.render.resolution_x,s.render.resolution_y=tam; s.render.filepath=ruta; s.render.image_settings.file_format='PNG'; bpy.ops.render.render(write_still=True)
