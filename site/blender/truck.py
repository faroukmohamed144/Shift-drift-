"""Parametric Dongfeng Captain-style trucks and vans, modelled in Blender and exported as GLB.
Blender axes: +X = front of the vehicle, Y = width, Z = up. Units: metres.
Run: python3 truck.py <model-id> <out.glb>
"""
import bpy, bmesh, math, sys, json
from mathutils import Vector, Matrix

# ---------------------------------------------------------------- scene
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.unit_settings.system = 'METRIC'

MATS = {}
WHEELS = []
def mat(name, color, metal=0.0, rough=0.5, alpha=1.0, emit=None, emit_s=0.0, coat=0.0):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Metallic'].default_value = metal
    b.inputs['Roughness'].default_value = rough
    if coat:
        b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .05
    if alpha < 1:
        b.inputs['Alpha'].default_value = alpha
        try: m.surface_render_method = 'BLENDED'
        except Exception: pass
        m.blend_method = 'BLEND' if hasattr(m, 'blend_method') else None
    if emit:
        b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = emit_s
    MATS[name] = m; return m

def srgb(h):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16)/255 for i in (0, 2, 4)]
    return tuple((x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4) for x in c)

def M():
    return dict(
        paint=mat('paint', srgb('#f2f4f6'), .1, .28, coat=1),
        black=mat('black_plastic', srgb('#16181c'), 0, .55),
        trim=mat('dark_trim', srgb('#2a2d33'), .2, .4),
        chrome=mat('chrome', srgb('#e8ecf0'), 1, .06),
        alu=mat('aluminium', srgb('#c9ced5'), .9, .28),
        rubber=mat('rubber', srgb('#0d0e10'), 0, .82),
        rim=mat('steel_rim', srgb('#d6d9de'), .85, .25),
        rimred=mat('rim_hub', srgb('#b3121f'), .3, .35),
        glass=mat('glass', srgb('#1b2633'), .2, .02, alpha=.38),
        tint=mat('tinted_glass', srgb('#0b1118'), .3, .03, alpha=.82),
        lens=mat('lamp_lens', srgb('#ffffff'), 0, .02, alpha=.22),
        lamp=mat('lamp', srgb('#ffffff'), 0, .1, emit=(1, .97, .9), emit_s=4),
        drl=mat('drl', srgb('#ffffff'), 0, .1, emit=(.85, .92, 1), emit_s=8),
        amber=mat('amber', srgb('#ff8a00'), 0, .2, emit=(1, .45, 0), emit_s=2),
        red=mat('tail_red', srgb('#c0101d'), 0, .2, emit=(1, .05, .05), emit_s=2.5),
        reflector=mat('reflector', srgb('#cfd5dc'), 1, .12),
        seat=mat('seat', srgb('#2b2e34'), 0, .8),
        dash=mat('dash', srgb('#1e2025'), 0, .6),
        chassis=mat('chassis_black', srgb('#111214'), .3, .5),
        tank=mat('tank', srgb('#1a1b1e'), .4, .4),
        board=mat('bed_board', srgb('#e3e6ea'), .6, .3),
        plate=mat('plate', srgb('#f4f6f9'), 0, .4),
        blue=mat('dongfeng_blue', srgb('#1d33a8'), .3, .35),
        gold=mat('sd_gold', srgb('#d9c510'), .8, .25),
    )

def link(o):
    bpy.context.scene.collection.objects.link(o); return o

def mesh_obj(name, bm, material, smooth=True):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    if smooth:
        for p in me.polygons: p.use_smooth = True
    o = bpy.data.objects.new(name, me); me.materials.append(material); return link(o)

def box(name, size, loc, material, bevel=0.0, segs=3, rot=(0, 0, 0)):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.scale(bm, vec=Vector(size), verts=bm.verts)
    o = mesh_obj(name, bm, material, smooth=bevel > 0)
    o.location = loc; o.rotation_euler = rot
    if bevel > 0:
        md = o.modifiers.new('bevel', 'BEVEL'); md.width = bevel; md.segments = segs; md.limit_method = 'ANGLE'
        o.modifiers.new('wn', 'WEIGHTED_NORMAL').keep_sharp = True
    return o

def cyl(name, r, depth, loc, material, axis='Y', verts=32, r2=None, bevel=0.0):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=verts, radius1=r, radius2=r2 if r2 is not None else r, depth=depth)
    o = mesh_obj(name, bm, material)
    if axis == 'Y': o.rotation_euler = (math.pi/2, 0, 0)
    elif axis == 'X': o.rotation_euler = (0, math.pi/2, 0)
    o.location = loc
    if bevel:
        md = o.modifiers.new('bevel', 'BEVEL'); md.width = bevel; md.segments = 2; md.limit_method = 'ANGLE'
    return o

def lathe(name, profile, material, axis='Y', segs=64):
    """revolve a (radius, offset) profile around the axis"""
    bm = bmesh.new(); vs = [bm.verts.new((r, 0, z)) for r, z in profile]
    for a, b in zip(vs, vs[1:]): bm.edges.new((a, b))
    bmesh.ops.spin(bm, geom=bm.verts[:] + bm.edges[:], angle=2*math.pi, steps=segs, axis=(0, 0, 1), cent=(0, 0, 0))
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    o = mesh_obj(name, bm, material)
    if axis == 'Y': o.rotation_euler = (math.pi/2, 0, 0)
    return o

def text(name, s, size, loc, material, extrude=.008, rot=(math.pi/2, 0, math.pi/2)):
    cu = bpy.data.curves.new(name, 'FONT'); cu.body = s; cu.size = size; cu.extrude = extrude
    cu.align_x = 'CENTER'; cu.align_y = 'CENTER'
    o = bpy.data.objects.new(name, cu); link(o); o.data.materials.append(material)
    o.location = loc; o.rotation_euler = rot
    return o

def tube(name, pts, r, material):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 3
    sp = cu.splines.new('POLY'); sp.points.add(len(pts)-1)
    for p, c in zip(sp.points, pts): p.co = (*c, 1)
    o = bpy.data.objects.new(name, cu); link(o); o.data.materials.append(material); return o

def mirror_y(o, name=None):
    """duplicate an object to the other side (Y -> -Y)"""
    c = o.copy(); c.data = o.data.copy() if o.type == 'MESH' else o.data; c.name = (name or o.name) + '_R'
    link(c); c.location.y = -o.location.y; c.rotation_euler = (-o.rotation_euler.x, o.rotation_euler.y, -o.rotation_euler.z)
    c.scale = o.scale.copy()
    if o.type == 'MESH':
        c.modifiers.clear()
        for md in o.modifiers:
            n = c.modifiers.new(md.name, md.type)
            for k in ('width', 'segments', 'limit_method', 'keep_sharp', 'levels', 'render_levels'):
                if hasattr(md, k): setattr(n, k, getattr(md, k))
    return c

def both(o):
    return [o, mirror_y(o)]

# ---------------------------------------------------------------- wheel
def wheel(name, r, w, loc, m, dual=False, inner=False, hub_red=False):
    parts = []
    def one(off, face):
        rr = r*.62  # rim radius
        prof = [(rr, -w/2), (r-.05, -w/2), (r-.015, -w/2+.02), (r, -w/2+.06), (r, w/2-.06), (r-.015, w/2-.02), (r-.05, w/2), (rr, w/2)]
        t = lathe(name+'_tyre', prof, m['rubber'], segs=72); t.location = (loc[0], loc[1]+off, loc[2]); parts.append(t)
        # tread: shallow blocks around the circumference
        n = 36
        for i in range(n):
            a = i/n*2*math.pi
            b = box(name+'_tread', (.06, w*.36, .018), (loc[0]+math.cos(a)*(r+.003), loc[1]+off+(.12*w if i % 2 else -.12*w), loc[2]+math.sin(a)*(r+.003)), m['rubber'], rot=(0, -a+math.pi/2, 0))
            parts.append(b)
        rim = lathe(name+'_rim', [(rr*.2, face*w*.18), (rr*.92, face*w*.22), (rr, face*w*.1), (rr, -face*w*.36), (rr*.94, -face*w*.4)], m['rim'], segs=48)
        rim.location = (loc[0], loc[1]+off, loc[2]); parts.append(rim)
        hub = cyl(name+'_hub', rr*.34, w*.22, (loc[0], loc[1]+off+face*w*.26, loc[2]), m['rimred'] if hub_red else m['chrome'], verts=24); parts.append(hub)
        for i in range(8 if r > .38 else 6):
            a = i/(8 if r > .38 else 6)*2*math.pi
            nut = cyl(name+'_nut', .016, .03, (loc[0]+math.cos(a)*rr*.24, loc[1]+off+face*w*.38, loc[2]+math.sin(a)*rr*.24), m['chrome'], verts=6); parts.append(nut)
        for i in range(6 if r > .38 else 4):
            a = (i+.5)/(6 if r > .38 else 4)*2*math.pi
            hole = cyl(name+'_hole', rr*.11, w*.06, (loc[0]+math.cos(a)*rr*.6, loc[1]+off+face*w*.205, loc[2]+math.sin(a)*rr*.6), m['black'], verts=16); parts.append(hole)
    face = 1 if loc[1] > 0 else -1
    if dual:
        one(face*w*.52, face); one(-face*w*.52, face)
    else:
        one(0, face)
    WHEELS.append((name, parts, loc))
    return parts

# ---------------------------------------------------------------- cab-over truck
def cab_over(P, m):
    cw, cd, ch, cb, lean = P['cw'], P['cd'], P['ch'], P['cb'], P['lean']
    top = cb + ch
    # body shell: a box with the front pulled back at the top (windshield rake) and generous rounding
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts:
        x = 0 if v.co.x > 0 else -cd; y = v.co.y*cw; z = top if v.co.z > 0 else cb
        if v.co.x > 0 and v.co.z > 0: x = -lean
        v.co = Vector((x, y, z))
    # horizontal loop at the belt line so the lower face stays vertical
    belt = cb + ch*P.get('belt', .45)
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:]+bm.edges[:]+bm.faces[:], plane_co=(0, 0, belt), plane_no=(0, 0, 1))
    for v in bm.verts:
        if abs(v.co.z-belt) < 1e-4 and v.co.x > -.5: v.co.x = 0
    cab = mesh_obj('cab_body', bm, m['paint'])
    md = cab.modifiers.new('bevel', 'BEVEL'); md.width = P.get('round', .12); md.segments = 6; md.limit_method = 'ANGLE'; md.angle_limit = math.radians(25)
    cab.modifiers.new('wn', 'WEIGHTED_NORMAL').keep_sharp = True
    # lower apron below the cab floor, down to the bumper
    ap = box('apron', (.42, cw-.02, cb-P['bump_z']+.05), (-.21, 0, (cb+P['bump_z'])/2), m['paint'], bevel=.06)
    # ---- front face details
    ws_b = belt + .03; ws_t = top - .07
    def on_front(z):  # x of the front surface at height z
        return 0 if z <= belt else -(z-belt)/(top-belt)*lean
    # windshield: glass + black frame, following the rake
    wl = math.atan2(lean, top-belt)
    wcz = (ws_b+ws_t)/2; wcx = on_front(wcz)+.012
    box('ws_frame', (.02, cw*.95, ws_t-ws_b+.06), (wcx-.004, 0, wcz), m['black'], bevel=.03, rot=(0, -wl, 0))
    box('windshield', (.012, cw*.91, ws_t-ws_b), (wcx+.006, 0, wcz), m['glass'], bevel=.025, rot=(0, -wl, 0))
    # wipers
    for s in (1, -1):
        box('wiper', (.012, cw*.36, .016), (on_front(ws_b+.05)+.03, s*cw*.12, ws_b+.05), m['black'], rot=(.0, -wl, s*.12))
    # chrome / black grille band with the DONGFENG wordmark (C/E style) or body-colour panel (T/W style)
    gz0, gz1 = P['grille'][0], P['grille'][1]
    if P.get('black_band'):
        box('band', (.03, cw*.9, belt-gz1-.02+.12), (.012, 0, (belt+gz1)/2+.04), m['black'], bevel=.02)
        text('wordmark', 'DONGFENG', cw*.085, (.032, 0, (belt+gz1)/2+.05), m['chrome'])
    else:
        text('wordmark', 'DONGFENG', cw*.05, (.012, -cw*.2, belt-.12), m['trim'], extrude=.004)
        text('wordmark2', 'CAPTAIN', cw*.05, (.012, cw*.2, belt-.12), m['trim'], extrude=.004)
    gw = cw*P.get('grille_w', .5)
    box('grille', (.04, gw, gz1-gz0), (.01, 0, (gz0+gz1)/2), m['black'], bevel=.02)
    nb = P.get('bars', 3)
    for i in range(nb):
        z = gz0+(gz1-gz0)*(i+.6)/(nb+.2)
        box('grille_bar', (.025, gw*.96, .018), (.035, 0, z), m['chrome'], bevel=.006)
    # emblem: chrome ring with two swept leaves
    ez = (gz0+gz1)/2+P.get('emblem_dz', 0)
    er = (gz1-gz0)*.36
    ring = lathe('emblem_ring', [(er*.78, -.008), (er, -.008), (er, .008), (er*.78, .008), (er*.78, -.008)], m['chrome'], axis='X', segs=48)
    ring.rotation_euler = (0, math.pi/2, 0); ring.location = (.05, 0, ez)
    for s in (1, -1):
        leaf = cyl('emblem_leaf', er*.42, .014, (.05, s*er*.18, ez+s*er*.12), m['chrome'], axis='X', verts=20); leaf.scale = (1, .55, 1.25); leaf.rotation_euler = (s*.7, math.pi/2, 0)
    # headlamps: housing, reflector, two projectors, a DRL strip and a clear lens
    hz = P['lamp_z']; hw = cw*P.get('lamp_w', .2); hh = P.get('lamp_h', .16)
    for s in (1, -1):
        y = s*(cw/2-hw/2-.04)
        box('lamp_housing', (.06, hw, hh), (0.0, y, hz), m['trim'], bevel=.03)
        box('lamp_reflector', (.02, hw*.9, hh*.8), (.028, y, hz), m['reflector'], bevel=.02)
        for k in (-.22, .22):
            cyl('projector', hh*.22, .03, (.04, y+k*hw, hz), m['lamp'], axis='X', verts=24)
        box('drl', (.012, hw*.85, .014), (.045, y, hz-hh*.36), m['drl'])
        box('lamp_lens', (.016, hw, hh), (.05, y, hz), m['lens'], bevel=.02)
        box('indicator', (.03, .06, hh*.6), (.0, s*(cw/2-.01), hz), m['amber'], bevel=.01)
    # bumper with fog lamps, plate and a step
    bz = P['bump_z']; bh = P.get('bump_h', .32)
    box('bumper', (.22, cw+.05, bh), (-.02, 0, bz+bh/2), m['paint'] if P.get('body_bumper', True) else m['black'], bevel=.06)
    box('bumper_lip', (.2, cw*.86, .07), (.0, 0, bz+.03), m['black'], bevel=.025)
    box('lower_grille', (.03, cw*.46, bh*.38), (.09, 0, bz+bh*.5), m['black'], bevel=.015)
    for s in (1, -1):
        box('fog_surround', (.03, .2, bh*.42), (.085, s*cw*.34, bz+bh*.48), m['black'], bevel=.02)
        cyl('fog', bh*.12, .02, (.1, s*cw*.34, bz+bh*.48), m['lamp'], axis='X', verts=20)
    box('plate', (.012, .44, .12), (.1, 0, bz+bh*.72), m['plate'], bevel=.008)
    text('plate_txt', 'S & D', .07, (.108, 0, bz+bh*.72), m['black'], extrude=.002)
    # ---- sides: doors, windows, handles, mirrors, steps, logo
    gz0w, gz1w = belt+.08, top-.15
    nd = 2 if P.get('dc') else 1
    seg = (cd-.2)/nd
    for i in range(nd):
        x1 = -.12-lean*.6-i*seg; x0 = x1-seg+.08
        for s in (1, -1):
            y = s*(cw/2+.003)
            # window glass (front edge follows the rake on the first door)
            bm = bmesh.new()
            pts = [(x0, gz0w), (x0, gz1w), (x1-(.18 if i == 0 else 0), gz1w), (x1, gz0w+(.12 if i == 0 else 0))]
            vs = [bm.verts.new((x, 0, z)) for x, z in pts]; bm.faces.new(vs)
            bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=.012)
            g = mesh_obj('side_glass', bm, m['tint'], smooth=False); g.location.y = y
            # door seams
            for xs in (x0-.03, x1+.03):
                box('door_seam', (.008, .006, top-cb-.12), (xs, y, cb+(top-cb)/2-.02), m['black'])
            box('door_handle', (.14, .03, .035), (x0+.15, y+s*.012, gz0w-.12), m['chrome'], bevel=.01)
    for s in (1, -1):
        # logo badge and CAPTAIN script on the door
        box('sd_badge', (.18, .006, .18), (-cd*.45, s*(cw/2+.006), cb+.25), m['gold'], bevel=.02)
        text('door_name', P['badge'], .09, (-cd*.62, s*(cw/2+.006), belt-.05), m['trim'], extrude=.003, rot=(math.pi/2, 0, math.pi if s > 0 else 0))
        # big mirror on a tubular arm
        ax = -lean*.5-.05
        tube('mirror_arm', [(ax, s*(cw/2), top-.25), (ax+.05, s*(cw/2+.22), top-.25), (ax+.05, s*(cw/2+.25), top-.75), (ax, s*(cw/2), top-.85)], .012, m['black'])
        box('mirror_head', (.08, .19, .38), (ax+.06, s*(cw/2+.26), top-.52), m['black'], bevel=.04)
        box('mirror_glass', (.01, .16, .34), (ax+.015, s*(cw/2+.26), top-.52), m['reflector'], bevel=.01)
        # entry step and side marker
        box('step', (.4, .16, .05), (-cd*.55, s*(cw/2-.04), cb-.18), m['black'], bevel=.015)
        box('marker', (.06, .012, .03), (-.3, s*(cw/2+.004), cb+.05), m['amber'])
    # ---- interior seen through the glass
    for k, s in enumerate((1, 0, -1) if cw > 1.8 else (1, -1)):
        box('seat_base', (.42, cw*.24, .14), (-cd*.62, s*cw*.27, cb+.35), m['seat'], bevel=.04)
        box('seat_back', (.12, cw*.24, .62), (-cd*.8, s*cw*.27, cb+.72), m['seat'], bevel=.05, rot=(0, -.18, 0))
    if P.get('dc'):
        box('rear_bench', (.4, cw*.82, .14), (-cd*.4-seg, 0, cb+.35), m['seat'], bevel=.04)
    box('dashboard', (.42, cw*.92, .26), (-lean-.32, 0, belt+.02), m['dash'], bevel=.05)
    st = lathe('steering', [(.17, -.012), (.19, -.012), (.19, .012), (.17, .012), (.17, -.012)], m['black'], axis='X', segs=32)
    st.rotation_euler = (0, math.pi/2-.9, 0); st.location = (-lean-.48, cw*.27, belt+.16)
    return cab

def chassis(P, m, front_axle, rear_axle, tail, r):
    rail_z = r*1.15; tw = P.get('frame_w', .82)
    L = -tail
    for s in (1, -1):
        box('rail', (L-.25, .07, .2), ((tail-.25)/2-.1, s*tw/2, rail_z), m['chassis'], bevel=.01)
    x = -.4
    while x > tail+.2:
        box('crossmember', (.08, tw, .12), (x, 0, rail_z), m['chassis'], bevel=.01); x -= .85
    tank = cyl('fuel_tank', .23, .78, (front_axle-r-.7, -(tw/2+.25), rail_z-.12), m['tank'], axis='X', verts=40, bevel=.02)
    for dx in (-.25, .25):
        cyl('tank_strap', .235, .035, (front_axle-r-.7+dx, -(tw/2+.25), rail_z-.12), m['alu'], axis='X', verts=40)
    box('battery_box', (.45, .3, .32), (front_axle-r-.7, tw/2+.22, rail_z-.14), m['black'], bevel=.03)
    tube('exhaust', [(front_axle-.6, -.2, rail_z-.2), (rear_axle+.4, -.25, rail_z-.25), (rear_axle+.1, -.45, rail_z-.25)], .04, m['alu'])
    for s in (1, -1):
        box('mudflap', (.02, .36, .42), (rear_axle-r-.18, s*(P['track']/2), r*.7), m['rubber'])
    box('rear_beam', (.08, tw+.5, .1), (tail+.05, 0, rail_z-.08), m['chassis'], bevel=.01)
    for s in (1, -1):
        box('tail_lamp', (.05, .3, .12), (tail+.02, s*(tw/2+.15), rail_z-.08), m['red'], bevel=.02)
    return rail_z

def flat_bed(P, m, tail, rail_z):
    bl, bw, bh = P['bed']; x0 = tail+bl; y = max(rail_z+.14, 2*P['r']+.12)
    for s in (1, -1):
        box('subframe', (bl-.1, .08, y-rail_z-.08), (x0-bl/2, s*.42, (y+rail_z)/2), m['chassis'], bevel=.01)
    for k in range(int(bl/.5)):
        box('bed_joist', (.06, bw-.06, .07), (x0-.25-k*.5, 0, y-.07), m['chassis'])
    box('bed_floor', (bl, bw, .07), (x0-bl/2, 0, y), m['alu'], bevel=.01)
    for s in (1, -1):
        box('bed_side', (bl, .04, bh), (x0-bl/2, s*bw/2, y+bh/2+.03), m['board'], bevel=.008)
        for k in range(1, 4):
            box('rib', (bl*.98, .046, .012), (x0-bl/2, s*bw/2, y+.03+bh*k/4), m['alu'])
        for i in range(1, 4):
            box('post', (.05, .05, bh+.03), (x0-bl*i/4, s*bw/2, y+bh/2+.03), m['alu'], bevel=.008)
    box('tail_gate', (.04, bw, bh), (tail+.02, 0, y+bh/2+.03), m['board'], bevel=.008)
    box('head_board', (.04, bw, bh), (x0-.02, 0, y+bh/2+.03), m['board'], bevel=.008)
    # head-board rack (guard behind the cab)
    rh = P['cb']+P['ch']-y-.05
    for s in (1, -1):
        box('rack_post', (.05, .05, rh), (x0-.04, s*(bw/2-.03), y+rh/2), m['alu'], bevel=.01)
    for k in range(4):
        box('rack_bar', (.04, bw-.05, .035), (x0-.04, 0, y+bh+.1+k*(rh-bh-.15)/4), m['alu'], bevel=.008)

def build_truck(P, m):
    r = P['r']; front = -P['fo']; rear = front-P['wb']; tail = -P['L']
    cab_over(P, m)
    for s in (1, -1):
        wheel('wheel_f', r, r*.6, (front, s*P['track']/2, r), m, hub_red=P.get('hub_red', False))
        wheel('wheel_r', r, r*.55, (rear, s*(P['track']/2-(.1 if P['dual'] else 0)), r), m, dual=P['dual'], hub_red=P.get('hub_red', False))
        # front fender: a curved shell over the wheel, black
        arc = lathe('fender', [(r*1.12, -.14), (r*1.2, -.14), (r*1.2, .14), (r*1.12, .14), (r*1.12, -.14)], m['black'], axis='Y', segs=40)
        arc.location = (front, s*(P['cw']/2-.12), r)
    rail_z = chassis(P, m, front, rear, tail, r)
    if P.get('bed'):
        flat_bed(P, m, tail, rail_z)
    else:
        pass

# ---------------------------------------------------------------- van / microbus
def build_van(P, m):
    L, W, H, r = P['L'], P['W'], P['H'], P['r']; front = -P['fo']; rear = front-P['wb']
    # side profile, extruded across the width, then rounded
    prof = [(0, .3), (0, 1.0), (-.16, 1.2), (-.66, 1.36), (-1.45, H-.12), (-1.7, H), (-L+.15, H), (-L, H-.15), (-L, .45), (-L+.2, .3)]
    bm = bmesh.new()
    vs = [bm.verts.new((x, -W/2, z)) for x, z in prof]; f = bm.faces.new(vs)
    ext = bmesh.ops.extrude_face_region(bm, geom=[f]);
    bmesh.ops.translate(bm, vec=(0, W, 0), verts=[v for v in ext['geom'] if isinstance(v, bmesh.types.BMVert)])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    body = mesh_obj('van_body', bm, m['paint'])
    md = body.modifiers.new('bevel', 'BEVEL'); md.width = .12; md.segments = 6; md.limit_method = 'ANGLE'; md.angle_limit = math.radians(20)
    body.modifiers.new('wn', 'WEIGHTED_NORMAL').keep_sharp = True
    # windshield + glass
    wl = math.atan2(1.45-.66, H-.12-1.36)
    box('ws_frame', (.02, W*.88, 1.1), (-1.06, 0, (1.36+H-.12)/2+.01), m['black'], bevel=.03, rot=(0, -wl, 0))
    box('windshield', (.012, W*.84, 1.04), (-1.045, 0, (1.36+H-.12)/2+.01), m['glass'], bevel=.025, rot=(0, -wl, 0))
    # V-style front: big horizontal-slot grille (cargo/bus) or closed EV face
    if not P.get('ev'):
        box('grille', (.04, W*.56, .5), (.015, 0, .72), m['paint'], bevel=.03)
        for k in range(8):
            for j in range(9):
                box('slot', (.03, W*.045, .022), (.033, (j-4)*W*.058+(.01 if k % 2 else -.01), .52+k*.055), m['black'])
    else:
        box('ev_panel', (.03, W*.7, .3), (.012, 0, .78), m['black'], bevel=.04)
        box('ev_bar', (.02, W*.74, .025), (.03, 0, .95), m['drl'])
    ez = 1.0
    ring = lathe('emblem_ring', [(.07, -.008), (.09, -.008), (.09, .008), (.07, .008), (.07, -.008)], m['chrome'], axis='X', segs=40)
    ring.rotation_euler = (0, math.pi/2, 0); ring.location = (.02, 0, ez)
    for s in (1, -1):
        y = s*(W/2-.2)
        box('lamp_housing', (.08, .34, .2), (-.02, y, 1.03), m['trim'], bevel=.04, rot=(0, -.35, s*.25))
        cyl('projector', .045, .03, (.02, y, 1.03), m['lamp'], axis='X', verts=24)
        box('drl', (.015, .3, .015), (.02, y, .96), m['drl'], rot=(0, 0, s*.25))
        box('lamp_lens', (.02, .34, .2), (.025, y, 1.03), m['lens'], bevel=.03, rot=(0, -.35, s*.25))
    box('bumper', (.24, W+.04, .3), (-.04, 0, .42), m['paint'], bevel=.07)
    box('bumper_lower', (.2, W*.92, .14), (-.02, 0, .3), m['black'], bevel=.04)
    box('plate', (.012, .44, .12), (.09, 0, .42), m['plate'], bevel=.008)
    text('plate_txt', 'S & D', .07, (.098, 0, .42), m['black'], extrude=.002)
    for s in (1, -1):
        sy = s*(W/2+.003)
        # front door glass
        bm = bmesh.new(); vs = [bm.verts.new((x, 0, z)) for x, z in [(-1.62, 1.42), (-1.62, H-.22), (-1.52, H-.22), (-.8, 1.44), (-.78, 1.42)]]; bm.faces.new(vs)
        bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=.012); g = mesh_obj('door_glass', bm, m['tint'], smooth=False); g.location.y = sy
        box('door_seam', (.008, .006, H-.75), (-1.68, sy, .42+(H-.75)/2), m['black'])
        box('handle', (.14, .03, .035), (-1.5, sy+s*.012, 1.3), m['chrome'], bevel=.01)
        if P.get('bus'):
            n = int((L-3.0)/.95)
            for i in range(n):
                x0 = -1.9-i*.95
                bm = bmesh.new(); vs = [bm.verts.new((x, 0, z)) for x, z in [(x0, 1.42), (x0, H-.32), (x0-.85, H-.32), (x0-.85, 1.42)]]; bm.faces.new(vs)
                bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=.012); g = mesh_obj('bus_glass', bm, m['tint'], smooth=False); g.location.y = sy
        else:
            box('slide_rail', (L*.42, .03, .03), (-L*.62, sy, H-.42), m['black'])
            box('slide_seam', (.008, .006, H-.8), (-2.9, sy, .42+(H-.8)/2), m['black'])
        box('mirror_head', (.1, .22, .26), (-.95, s*(W/2+.16), 1.62), m['black'], bevel=.04)
        box('mirror_arm', (.06, .12, .05), (-.95, s*(W/2+.05), 1.55), m['black'], bevel=.015)
        box('rear_lamp', (.05, .14, .6), (-L+.02, s*(W/2-.12), 1.25), m['red'], bevel=.02)
        box('stripe', (L*.9, .006, .03), (-L/2-.1, sy, .62), m['blue'])
        box('sd_badge', (.2, .006, .2), (-L*.6 if not P.get('bus') else -1.2, sy, 1.0), m['gold'], bevel=.02)
        if P.get('ev'):
            box('ev_strip', (.6, .006, .1), (-L*.42, sy, .55), m['blue'])
    for xa in (front, rear):
        cut = cyl('arch_cut', r*1.13, W+.4, (xa, 0, r), m['black'], axis='Y', verts=48)
        bo = body.modifiers.new('arch', 'BOOLEAN'); bo.object = cut; bo.operation = 'DIFFERENCE'; bo.solver = 'EXACT'
        body.modifiers.move(len(body.modifiers)-1, 0)
        cut.hide_render = True; cut.hide_set(True); cut['drop'] = 1
    for xa in (front, rear):
        for s in (1, -1):
            wheel('wheel', r, r*.6, (xa, s*(W/2-r*.34), r), m)
            arc = lathe('arch', [(r*1.12, -.1), (r*1.2, -.1), (r*1.2, .1), (r*1.12, .1), (r*1.12, -.1)], m['black'], axis='Y', segs=40)
            arc.location = (xa, s*(W/2-.06), r)
        box('wheel_house', (2*r*1.1, W-.1, .02), (xa, 0, r*2.1), m['black'])
    # interior
    for s in (1, -1):
        box('seat_base', (.45, .46, .14), (-1.95, s*.45, .9), m['seat'], bevel=.04)
        box('seat_back', (.12, .46, .66), (-2.15, s*.45, 1.28), m['seat'], bevel=.05, rot=(0, -.18, 0))
    box('dashboard', (.45, W*.9, .28), (-.9, 0, 1.3), m['dash'], bevel=.06)
    if P.get('bus'):
        for i in range(int((L-3.0)/.95)):
            for s in (1, -1):
                box('bus_seat', (.4, .8, .62), (-2.6-i*.95, s*.48, 1.1), m['seat'], bevel=.05)

# ---------------------------------------------------------------- models
BASE_T = dict(kind='truck', L=5.43, wb=2.8, fo=1.12, r=.34, cw=1.72, cd=1.6, ch=1.3, cb=.78, lean=.3, belt=.42,
              track=1.5, dual=True, bump_z=.32, grille=(.95, 1.14), lamp_z=1.04, lamp_w=.25, lamp_h=.2,
              bed=(3.4, 1.83, .38), badge='CAPTAIN T', bars=2)
MODELS = {
 'w':  dict(BASE_T, L=4.9, wb=3.05, fo=.7, r=.3, cw=1.62, cd=1.55, ch=1.22, cb=.74, lean=.55, belt=.38, bump_z=.26, grille=(.86, 1.04), lamp_z=.98, track=1.4, bed=(3.05, 1.75, .36), badge='CAPTAIN W', round=.16, bars=2, grille_w=.56),
 't':  dict(BASE_T),
 'td': dict(BASE_T, L=5.73, wb=3.0, fo=1.2, cd=2.55, dc=True, bed=(2.84, 1.83, .38), badge='CAPTAIN T'),
 'e':  dict(BASE_T, L=6.0, wb=3.31, fo=1.05, r=.39, cw=1.98, cd=1.62, ch=1.36, cb=.98, lean=.36, belt=.48, track=1.62, bump_z=.42, grille=(1.18, 1.38), lamp_z=1.3, lamp_w=.2, lamp_h=.2, bed=None, badge='CAPTAIN E', black_band=True, bars=2, hub_red=False),
 'c10':dict(BASE_T, L=7.0, wb=3.8, fo=1.2, r=.43, cw=2.2, cd=1.78, ch=1.34, cb=1.04, lean=.38, belt=.47, track=1.8, bump_z=.46, grille=(1.26, 1.46), lamp_z=1.38, lamp_w=.19, lamp_h=.22, bed=None, badge='CAPTAIN C', black_band=True, bars=2, hub_red=True, frame_w=.86),
 'c13':dict(BASE_T, L=8.0, wb=4.4, fo=1.2, r=.43, cw=2.2, cd=1.85, ch=1.44, cb=1.08, lean=.4, belt=.47, track=1.8, bump_z=.48, grille=(1.3, 1.52), lamp_z=1.44, lamp_w=.19, lamp_h=.22, bed=None, badge='CAPTAIN C', black_band=True, bars=2, hub_red=True, frame_w=.86),
 'v':  dict(kind='van', L=5.75, W=2.0, H=2.59, wb=3.61, fo=.95, r=.36),
 'ev': dict(kind='van', L=5.27, W=1.89, H=2.0, wb=3.4, fo=.85, r=.32, ev=True),
 'm15':dict(kind='van', L=5.75, W=2.0, H=2.59, wb=3.61, fo=.95, r=.36, bus=True),
 'm19':dict(kind='van', L=6.0, W=2.06, H=2.59, wb=4.21, fo=.95, r=.36, bus=True),
}

def main(mid, out):
    reset(); MATS.clear(); WHEELS.clear(); m = M(); P = MODELS[mid]
    (build_truck if P['kind'] == 'truck' else build_van)(P, m)
    for o in [o for o in bpy.context.scene.objects if o.get('drop')]:
        o.hide_set(False)
    # fonts/curves to meshes so the GLB holds only meshes
    bpy.ops.object.select_all(action='SELECT')
    for o in list(bpy.context.scene.objects):
        if o.type in ('FONT', 'CURVE'):
            bpy.context.view_layer.objects.active = o; o.select_set(True)
    bpy.ops.object.convert(target='MESH')
    bpy.ops.object.select_all(action='SELECT')
    bpy.context.view_layer.objects.active = [o for o in bpy.context.scene.objects if o.type == 'MESH'][0]
    bpy.ops.object.convert(target='MESH')
    for o in [o for o in bpy.context.scene.objects if o.get('drop')]:
        bpy.data.objects.remove(o, do_unlink=True)
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    for k, (name, parts, loc) in enumerate(WHEELS):
        bpy.ops.object.select_all(action='DESELECT')
        live = [o for o in parts if o.name in bpy.context.scene.objects]
        for o in live: o.select_set(True)
        bpy.context.view_layer.objects.active = live[0]
        bpy.ops.object.join()
        w = bpy.context.view_layer.objects.active; w.name = f'wheel_{k}'; w['wheel'] = 1
        bpy.context.scene.cursor.location = Vector((loc[0], 0, loc[2]))
        bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
    groups = {}
    for o in bpy.context.scene.objects:
        if o.type == 'MESH' and o.data.materials and not o.get('wheel'):
            groups.setdefault(o.data.materials[0].name, []).append(o)
    for name, objs in groups.items():
        bpy.ops.object.select_all(action='DESELECT')
        for o in objs: o.select_set(True)
        bpy.context.view_layer.objects.active = objs[0]
        if len(objs) > 1: bpy.ops.object.join()
        bpy.context.view_layer.objects.active.name = name
    bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_apply=True, export_yup=True,
                              export_materials='EXPORT', export_cameras=False, export_lights=False)
    tris = sum(len(o.data.polygons) for o in bpy.context.scene.objects if o.type == 'MESH')
    print(json.dumps({'model': mid, 'objects': len(bpy.context.scene.objects), 'faces_pre_mod': tris}))

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
