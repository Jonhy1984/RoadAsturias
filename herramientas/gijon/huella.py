import pyarrow.parquet as pq, pyarrow.fs as fs, pyarrow.compute as pc, pyarrow as pa, sys, json, concurrent.futures as cf
from shapely import wkb
import shapely.geometry as sg
typ,theme,cols=sys.argv[1],sys.argv[2],sys.argv[3].split(',')
S=fs.S3FileSystem(anonymous=True,region='us-west-2',proxy_options='http://127.0.0.1:'+__import__('os').environ['HTTPS_PROXY'].split(':')[-1],tls_ca_file_path='/root/.ccr/ca-bundle.crt')
base=f'overturemaps-us-west-2/release/2026-12-16.0/theme={theme}/type={typ}/'
fl=[f for f in S.get_file_info(fs.FileSelector(base)) if f.is_file]
B=(-5.668,43.528,-5.625,43.550)
def mira(f):
    try:
        h=S.open_input_file(f.path); p=pq.ParquetFile(h); m=p.metadata; ix={m.schema.column(i).path:i for i in range(len(m.schema))}; g=[]
        for r in range(m.num_row_groups):
            st=lambda k:m.row_group(r).column(ix['bbox.'+k]).statistics
            if st('xmin').min<=B[2] and st('xmax').max>=B[0] and st('ymin').min<=B[3] and st('ymax').max>=B[1]: g.append(r)
        if not g: return []
        t=p.read_row_groups(g,columns=cols+['geometry','bbox']); b=t['bbox'].combine_chunks()
        k=pc.and_(pc.and_(pc.less_equal(b.field('xmin'),B[2]),pc.greater_equal(b.field('xmax'),B[0])),pc.and_(pc.less_equal(b.field('ymin'),B[3]),pc.greater_equal(b.field('ymax'),B[1])))
        return t.filter(k).drop_columns(['bbox']).to_pylist()
    except Exception as e: print('ERR',f.path[-40:],str(e)[:200]); return []
out=[]
with cf.ThreadPoolExecutor(24) as ex:
    for r in ex.map(mira,fl): out+=r
for o in out: o['g']=sg.mapping(wkb.loads(o.pop('geometry')))
json.dump(out,open(typ+'.json','w'),default=str); print(typ,len(fl),'ficheros',len(out),'cosas')
