import bpy,sys,numpy as np
r,sal,meta=sys.argv[-3],sys.argv[-2],int(sys.argv[-1])
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=r);S=bpy.context.scene
me=[o for o in S.objects if o.type=='MESH' and len(o.data.polygons)>200]
for o in S.objects:o.select_set(o in me)
bpy.context.view_layer.objects.active=me[0]
if len(me)>1:bpy.ops.object.join()
o=bpy.context.object;bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM');bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.remove_doubles(threshold=1e-5);bpy.ops.object.mode_set(mode='OBJECT')
if len(o.data.polygons)>meta:
    m=o.modifiers.new('d','DECIMATE');m.ratio=meta/len(o.data.polygons);bpy.ops.object.modifier_apply(modifier='d')
m=o.data;m.calc_loop_triangles();uv=m.uv_layers[0].data;cn=m.corner_normals;K={};P,N,U,I=[],[],[],[]
for t in m.loop_triangles:
    q=[]
    for l,v in zip(t.loops,t.vertices):
        u=uv[l].uv;k=(v,round(u.x,4),round(u.y,4))
        if k not in K:K[k]=len(P);c=m.vertices[v].co;n=m.vertices[v].normal;P.append((c.x,c.z,-c.y));N.append((n.x,n.z,-n.y));U.append((u.x,1-u.y))
        q.append(K[k])
    I.append(q)
np.savez(sal,P=np.array(P),N=np.array(N),U=np.array(U),I=np.array(I));P=np.array(P);print(len(P),len(I),P.min(0),P.max(0))
