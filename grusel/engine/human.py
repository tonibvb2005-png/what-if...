import bpy,sys,os,math,glob
from mathutils import Vector
W='/tmp/claude-0/s/614535449490/scratchpad/w'; P=W+'/mh/packs'
def clean():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    import addon_utils
    addon_utils.enable('bl_ext.user_default.mpfb',default_set=True)
FACE=[os.path.basename(f)[:-7] for f in sorted(glob.glob(P+'/faceunits01/targets/faceunits/*.target'))]
def build(name,macro,skin,clothes,hair=None,brow='eyebrow010',targets={}):
    from bl_ext.user_default.mpfb.services import HumanService,TargetService
    h=HumanService.create_human(macro_detail_dict=macro)
    h.name=name
    for t,v in targets.items():
        fs=glob.glob(P+'/mpfb/data/targets/**/'+t+'.target*',recursive=True)
        if not fs: print('MISSING',t);continue
        TargetService.load_target(h,fs[0],weight=v,name=t)
    TargetService.bake_targets(h)
    for u in FACE:
        TargetService.load_target(h,f'{P}/faceunits01/targets/faceunits/{u}.target',weight=0.0,name=u)
    HumanService.set_character_skin(f'{P}/{skin}',h,skin_type='ENHANCED_SSS')
    HumanService.add_builtin_rig(h,'default')
    def add(rel,typ,sub=0):
        o=HumanService.add_mhclo_asset(f'{P}/{rel}',h,asset_type=typ,subdiv_levels=sub); return o
    objs={}
    objs['eyes']=add('sys/eyes/high-poly/high-poly.mhclo','Eyes')
    objs['brow']=add(f'sys/eyebrows/{brow}/{brow}.mhclo','Eyebrows')
    objs['lash']=add('sys/eyelashes/eyelashes01/eyelashes01.mhclo','Eyelashes')
    objs['teeth']=add('sys/teeth/teeth_base/teeth_base.mhclo','Teeth')
    if hair: objs['hair']=add(hair,'Hair')
    for c in clothes: objs[c.split('/')[-2]]=add(c,'Clothes',1)
    return h,objs

OLD=dict(gender=1.0,age=0.93,muscle=0.5,weight=0.5,proportions=0.45,height=0.45,cupsize=0.5,firmness=0.4,race=dict(asian=0.,caucasian=1.,african=0.))
def tint(o,col,sat=0.0,gain=1.0,rough=.92,bump=None):
    """Diffuse-Textur entsaettigen und einfaerben (Wolle, Leinen von 1922)."""
    for m in o.data.materials:
        nt=m.node_tree
        for b in [n for n in nt.nodes if n.type=='BSDF_PRINCIPLED']:
            i=b.inputs['Base Color']; src=i.links[0].from_socket if i.links else None
            hs=nt.nodes.new('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value=sat; hs.inputs['Value'].default_value=gain
            if src: nt.links.new(src,hs.inputs['Color'])
            else: hs.inputs['Color'].default_value=(.5,.5,.5,1)
            mx=nt.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1
            nt.links.new(hs.outputs[0],mx.inputs[6]); mx.inputs[7].default_value=(*col,1)
            nt.links.new(mx.outputs[2],i)
            for l in list(b.inputs['Roughness'].links): nt.links.remove(l)
            b.inputs['Roughness'].default_value=rough
            b.inputs['Specular IOR Level'].default_value=.15
            b.inputs['Sheen Weight'].default_value=.15
            if bump:
                n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=bump; tc=nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(tc.outputs['Object'],n.inputs['Vector'])
                bp=nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.35; bp.inputs['Distance'].default_value=.002; nt.links.new(n.outputs[0],bp.inputs['Height'])
                il=b.inputs['Normal'].links
                if il: nt.links.new(il[0].from_socket,bp.inputs['Normal'])
                nt.links.new(bp.outputs[0],b.inputs['Normal'])
def wool(o,col):
    m=bpy.data.materials.new('Loden'); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=.95; b.inputs['Sheen Weight'].default_value=.2
    n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=350; tc=nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(tc.outputs['Object'],n.inputs['Vector'])
    bp=nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.6; bp.inputs['Distance'].default_value=.002; nt.links.new(n.outputs[0],bp.inputs['Height']); nt.links.new(bp.outputs[0],b.inputs['Normal'])
    o.data.materials.clear(); o.data.materials.append(m)
def beard(h,col=(.32,.29,.26),n=5200,length=.0062):
    """Vollbart aus echten Haaren, per Gewichtsgruppe auf Kinn, Wangen und Oberlippe."""
    r=h.parent; J=lambda b,t=False:(r.data.bones[b].tail_local if t else r.data.bones[b].head_local)
    eye=J('eye.L'); 
    body=h.vertex_groups['body'].index
    vs=[v for v in h.data.vertices if any(g.group==body and g.weight>.5 for g in v.groups)]
    lips=set()
    for gn in ('lips','Lips'):
        if gn in h.vertex_groups:
            gi=h.vertex_groups[gn].index; lips={v.index for v in h.data.vertices if any(g.group==gi and g.weight>.3 for g in v.groups)}
    head=[v for v in vs if v.co.z>eye.z-.16]
    L=[h.data.vertices[i].co for i in lips]; mz=sum(c.z for c in L)/len(L); my=min(c.y for c in L); mw=max(abs(c.x) for c in L)
    ztop=max(c.z for c in L); zbot=min(c.z for c in L)
    print('lips',len(L),'mz',mz,'my',my,'mw',mw,'eye',eye[:])
    vg=h.vertex_groups.new(name='beard'); ln=h.vertex_groups.new(name='beardlen')
    for v in head:
        if v.index in lips: continue
        x,y,z=abs(v.co.x),v.co.y,v.co.z; w=0
        ear=eye.y+.085
        if y>ear or z<mz-.075 : continue
        up = mz+.004+ (x-mw)*.75 if x>mw else ztop+.013     # Bartkante steigt zur Schlaefe an
        if z<up and not(zbot<z<ztop and x<mw*.95): w=min(1,(up-z)/.008)
        if z<mz-.05: w*=max(0,1-(mz-.05-z)/.025)
        if z<mz and y>my+.075: w*=max(0,1-(y-my-.075)/.02)
        if w>0: vg.add([v.index],w,'REPLACE'); ln.add([v.index],max(.12,min(1,.35+(mz-z)*18 if x<mw*1.6 else .4)),'REPLACE')
    m=bpy.data.materials.new('Barthaar'); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']
    hi=nt.nodes.new('ShaderNodeHairInfo'); cr=nt.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].color=(*[c*.45 for c in col],1); cr.color_ramp.elements[1].color=(*[min(1,c*1.7) for c in col],1)
    nt.links.new(hi.outputs['Random'],cr.inputs[0]); nt.links.new(cr.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.55
    h.data.materials.append(m); mi=len(h.data.materials)
    bpy.context.view_layer.objects.active=h
    md=h.modifiers.new('Bart','PARTICLE_SYSTEM'); ps=h.particle_systems[-1]; st=ps.settings
    st.type='HAIR'; st.count=n; st.hair_length=length; st.hair_step=4; st.material=mi; st.use_modifier_stack=False
    st.root_radius=.10; st.tip_radius=.02; st.radius_scale=.004*.5; st.normal_factor=.0035; st.object_align_factor=(0,-.0012,-.0062); st.factor_random=.0022
    st.child_type='INTERPOLATED'; st.rendered_child_count=6; st.child_percent=2; st.clump_factor=.25; st.roughness_2=.004; st.roughness_endpoint=.004; st.roughness_1=.003
    st.child_length=1; st.render_step=3; st.display_step=2
    ps.vertex_group_density='beard'; ps.vertex_group_length='beardlen'
    # Partikel hinter Armature, vor Masken
    return ps
def killer_mat(h):
    for o in [h]+list(h.parent.children):
        pass
TG={'neck-double-decr':.0}
def gruber(outfit):
    clean()
    if outfit=='coat': cl=['sys/clothes/male_casualsuit05/male_casualsuit05.mhclo','sys/clothes/shoes03/shoes03.mhclo','hats01/clothes/jujube_newsboy_cap/jujube_newsboy_cap.mhclo']
    else: cl=['sys/clothes/male_casualsuit01/male_casualsuit01.mhclo','sys/clothes/shoes03/shoes03.mhclo']
    h,o=build('Gruber',OLD,'sys/skins/old_caucasian_male/old_caucasian_male.mhmat',cl,hair='sys/hair/short02/short02.mhclo',brow='eyebrow012')
    if outfit=='coat':
        tint(o['male_casualsuit05'],(.62,.5,.38),.12,1.0,bump=420); wool(o['jujube_newsboy_cap'],(.045,.036,.028))
    else: tint(o['male_casualsuit01'],(.92,.84,.7),.0,3.2,bump=500)
    tint(o['hair'],(.75,.72,.68),0,1.3,rough=.6); tint(o['brow'],(.7,.68,.65),0,1.5,rough=.7)
    beard(h)
    for k in o: o[k].name='G_'+k
    # Hautporen/Falten verstaerken
    bpy.ops.wm.save_as_mainfile(filepath=f'{W}/blend/gruber_{outfit}.blend')

def killer():
    clean()
    K=dict(gender=1.0,age=0.80,muscle=0.6,weight=0.32,proportions=0.5,height=0.62,cupsize=.5,firmness=.5,race=dict(asian=0.,caucasian=1.,african=0.))
    h,o=build('Killer',K,'sys/skins/old_caucasian_male/old_caucasian_male.mhmat',['sys/clothes/male_casualsuit05/male_casualsuit05.mhclo','sys/clothes/shoes03/shoes03.mhclo','sys/clothes/fedora01/fedora01.mhclo'],brow='eyebrow012')
    tint(o['male_casualsuit05'],(.16,.14,.13),0,.6,bump=420); wool(o['fedora01'],(.02,.018,.016))
    for k in o: o[k].name='K_'+k
    bpy.ops.wm.save_as_mainfile(filepath=f'{W}/blend/killer.blend')
if __name__=='__main__': killer() if sys.argv[1]=='killer' else gruber(sys.argv[1])
