import sys; sys.path.insert(0,'src')
from human import *
R=lambda a,c:dict(asian=a,caucasian=c,african=0.)
def M(g=1.,age=.5,mu=.5,we=.5,pr=.5,h=.5,race=R(0.,1.)): return dict(gender=g,age=age,muscle=mu,weight=we,proportions=pr,height=h,cupsize=.4,firmness=.5,race=race)
SK='sys/skins/%s/%s.mhmat'; H='sys/hair/%s/%s.mhclo'; C='sys/clothes/%s/%s.mhclo'; sk=lambda n:SK%(n,n); hr=lambda n:H%(n,n); cl=lambda n:C%(n,n)
CAST={
'ben':(M(1,.50,.45,.42,.6,.55),sk('young_caucasian_male'),['shirts01/clothes/elvs_crude_t-shirt_male/elvs_crude_t-shirt_male.mhclo',cl('male_casualsuit04')],hr('short04'),'eyebrow010'),
'es':(M(.35,.86,.35,.02,.2,.95),sk('old_caucasian_female'),[cl('male_casualsuit02')],hr('long01'),'eyebrow003'),
'mann':(M(1,.74,.45,.55,.45,.35,R(1.,0.)),sk('middleage_asian_male'),[cl('male_casualsuit02')],hr('short02'),'eyebrow010'),
'frau':(M(0,.80,.4,.25,.4,.25,R(1.,0.)),sk('old_asian_female'),[cl('male_casualsuit02')],hr('long01'),'eyebrow003'),
'anna':(M(0,.55,.4,.45,.6,.45),sk('young_caucasian_female'),[cl('female_casualsuit02')],'hair01/hair/toigo_curled_under_bob/toigo_curled_under_bob.mhclo','eyebrow003'),
'martin':(M(1,.72,.5,.6,.5,.55),sk('middleage_caucasian_male'),[cl('male_casualsuit05'),cl('shoes03')],hr('short02'),'eyebrow012'),
}
def plain(o,col,noise=300):
    wool(o,col)
def sockets(h,k=.93,r=.030):
    """Dunkle Augenhoehlen und fahle Haut fuer die Gestalt."""
    e=h.parent.data.bones['eye.L'].head_local; done=set()
    for m in h.data.materials:
        if not m or not m.node_tree: continue
        def walk(t):
            yield t
            for x in t.nodes:
                if x.type=='GROUP' and x.node_tree: yield from walk(x.node_tree)
        for nt,b in [(t,x) for t in {id(t):t for t in walk(m.node_tree)}.values() for x in t.nodes if x.type=='BSDF_PRINCIPLED']:
            if nt.name in done: continue
            i=b.inputs['Base Color']
            if not i.links: continue
            src=i.links[0].from_socket; tc=nt.nodes.new('ShaderNodeTexCoord'); ab=nt.nodes.new('ShaderNodeVectorMath'); ab.operation='ABSOLUTE'; 
            at=nt.nodes.new('ShaderNodeAttribute'); at.attribute_name='rest'; nt.links.new(at.outputs['Vector'],ab.inputs[0])
            d=nt.nodes.new('ShaderNodeVectorMath'); d.operation='DISTANCE'; d.inputs[1].default_value=(abs(e.x),-e.y+.03,e.z-.004); nt.links.new(ab.outputs[0],d.inputs[0])
            mr=nt.nodes.new('ShaderNodeMapRange'); mr.interpolation_type='SMOOTHSTEP'; mr.inputs['From Min'].default_value=r*.55; mr.inputs['From Max'].default_value=r*1.55; mr.inputs['To Min'].default_value=1-k; nt.links.new(d.outputs['Value'],mr.inputs['Value'])
            done.add(nt.name); hs=nt.nodes.new('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value=.40; hs.inputs['Value'].default_value=.72; nt.links.new(src,hs.inputs['Color'])
            mx=nt.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.inputs[6].default_value=(.012,.008,.009,1); nt.links.new(mr.outputs[0],mx.inputs[0]); nt.links.new(hs.outputs[0],mx.inputs[7]); 
            sx=nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(at.outputs['Vector'],sx.inputs[0]); no=nt.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=90; nt.links.new(at.outputs['Vector'],no.inputs['Vector'])
            def st(s,a,b):
                ad=nt.nodes.new('ShaderNodeMath'); ad.operation='MULTIPLY_ADD'; nt.links.new(no.outputs[0],ad.inputs[0]); ad.inputs[1].default_value=.02; nt.links.new(sx.outputs[s],ad.inputs[2])
                q=nt.nodes.new('ShaderNodeMapRange'); q.interpolation_type='SMOOTHSTEP'; q.inputs['From Min'].default_value=a+.01; q.inputs['From Max'].default_value=b+.01; nt.links.new(ad.outputs[0],q.inputs['Value']); return q.outputs[0]
            def op(o,a,b): q=nt.nodes.new('ShaderNodeMath'); q.operation=o; nt.links.new(a,q.inputs[0]); nt.links.new(b,q.inputs[1]); return q.outputs[0]
            kopf=op('MAXIMUM',st(2,e.z+.046,e.z+.064),op('MULTIPLY',st(1,e.y+.070,e.y+.092),st(2,e.z-.075,e.z-.045)))
            m2=nt.nodes.new('ShaderNodeMix'); m2.data_type='RGBA'; m2.inputs[7].default_value=(.004,.0035,.004,1); nt.links.new(kopf,m2.inputs[0]); nt.links.new(mx.outputs[2],m2.inputs[6]); nt.links.new(m2.outputs[2],i)
    a=h.data.attributes.new('rest','FLOAT_VECTOR','POINT'); import numpy as np; co=np.zeros(len(h.data.vertices)*3,np.float32); h.data.vertices.foreach_get('co',co); a.data.foreach_set('vector',co)
def s_ben(h,o):
    plain(o['male_casualsuit04'],(.085,.09,.105)); plain(o['elvs_crude_t-shirt_male'],(.085,.09,.105)); tint(o['hair'],(.30,.21,.15),.6,1.4,rough=.6); tint(o['brow'],(.25,.18,.13),.4,.8,rough=.7)
def s_es(h,o):
    wool(o['male_casualsuit02'],(.004,.004,.0045)); [setattr(b.inputs['Sheen Weight'],'default_value',0) or setattr(b.inputs['Specular IOR Level'],'default_value',.08) for m in o['male_casualsuit02'].data.materials for b in m.node_tree.nodes if b.type=='BSDF_PRINCIPLED']; tint(o['hair'],(.028,.026,.028),0,.9,rough=.42); tint(o['brow'],(.02,.02,.02),0,.3); sockets(h)
def s_mann(h,o):
    plain(o['male_casualsuit02'],(.16,.17,.15)); tint(o['hair'],(.12,.11,.11),0,1.,rough=.6); tint(o['brow'],(.1,.09,.09),0,.6)
def s_frau(h,o):
    plain(o['male_casualsuit02'],(.20,.15,.13)); tint(o['hair'],(.13,.125,.125),0,1.1,rough=.6); tint(o['brow'],(.1,.09,.09),0,.6)
def s_martin(h,o):
    tint(o['male_casualsuit05'],(.34,.40,.26),.4,.75,bump=420); tint(o['hair'],(.35,.29,.24),.4,1.,rough=.6); beard(h,(.12,.09,.065),4200,.0035)
def s_anna(h,o):
    [plain(o[k],(.42,.40,.36)) for k in o if 'casual' in k]; tint(o['hair'],(.36,.25,.17),.5,1.1,rough=.55); tint(o['brow'],(.25,.18,.13),.4,.8)
STY=dict(anna=s_anna,ben=s_ben,es=s_es,mann=s_mann,frau=s_frau,martin=s_martin)
def make(n):
    clean(); m,s,c,h,b=CAST[n]; b=[x for x in (b,'eyebrow010') if os.path.exists(f'{P}/sys/eyebrows/{x}/{x}.mhclo')][0]
    o,ob=build(n.capitalize(),m,s,c,hair=h,brow=b)
    STY[n](o,ob)
    for k in ob: ob[k].name=n[0].upper()+n[1]+'_'+k
    bpy.ops.wm.save_as_mainfile(filepath=f'{W}/blend/{n}.blend'); print('OK',n,[x.name for x in o.parent.children])
if __name__=='__main__':
    for n in sys.argv[1:]: make(n)
