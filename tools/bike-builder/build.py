# 設定ファイル(model.json)と絵の写真から、機体を Blender で作って .blend と .glb を書き出す。
#   blender -b --factory-startup --python tools/bike-builder/build.py -- art/bike-01/model.json
#
# 向き(Blender の中):+Y が前、+X が機体の左右(右手)、+Z が上。原点は機体の真ん中の、一番下(管の底)。
# glTF に書き出すと three.js では +Y が上、-Z が前になる(ショット工房のバイクの進む向き)。
#
# 手直し済みの印:オブジェクトのカスタムプロパティ manual_edit を True にした部品は、作り直さない。
import json
import math
import os
import sys

import bmesh
import bpy
import numpy as np
from mathutils import Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import imgproc as ip  # noqa: E402

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
CFG_PATH = os.path.abspath(args[0] if args else 'art/bike-01/model.json')
CFG = json.load(open(CFG_PATH, encoding='utf-8'))
BASE = os.path.dirname(CFG_PATH)
OUT = os.path.join(BASE, CFG['output']['dir'])
os.makedirs(OUT, exist_ok=True)
NAME = CFG['output']['name']
BLEND = os.path.join(OUT, NAME + '.blend')
MANUAL = 'manual_edit'
log = []


def say(*a):
    s = ' '.join(str(x) for x in a)
    log.append(s)
    print(s)


# ---------------------------------------------------------------- 開く
def open_scene():
    """前の .blend があれば開く(手直し済みの部品を残すため)。無ければ空の場面。"""
    if os.path.exists(BLEND):
        bpy.ops.wm.open_mainfile(filepath=BLEND)
    else:
        bpy.ops.wm.read_factory_settings(use_empty=True)
    parts = [ob for ob in bpy.data.objects if ob.get('part_id') is not None]
    kept = {ob.name for ob in parts if ob.get(MANUAL)}
    # 印の付いた部品と同じ設定から作ったもの(光る面、中の機器、くり抜き用の箱など)も残す
    kept_keys = {ob.get('part_key', ob.name) for ob in parts if ob.get(MANUAL)}
    for ob in parts:
        if ob.name in kept or ob.get('part_key', ob.name) in kept_keys:
            continue
        bpy.data.objects.remove(ob, do_unlink=True)
    for coll in (bpy.data.meshes, bpy.data.curves):
        for d in list(coll):
            if d.users == 0:
                coll.remove(d)
    return kept


def collection():
    c = bpy.data.collections.get(NAME)
    if not c:
        c = bpy.data.collections.new(NAME)
        bpy.context.scene.collection.children.link(c)
    return c


# ---------------------------------------------------------------- 色の役割
def materials():
    mats = {}
    for role, hexcol in CFG['roles'].items():
        m = bpy.data.materials.get(role) or bpy.data.materials.new(role)
        r, g, b = (int(hexcol[i:i + 2], 16) / 255 for i in (1, 3, 5))
        m.diffuse_color = (r ** 2.2, g ** 2.2, b ** 2.2, 1)
        m.use_nodes = True
        bsdf = m.node_tree.nodes.get('Principled BSDF')
        if bsdf:
            bsdf.inputs['Base Color'].default_value = m.diffuse_color
            bsdf.inputs['Roughness'].default_value = 1.0
            if role == 'light':
                bsdf.inputs['Emission Color'].default_value = m.diffuse_color
                bsdf.inputs['Emission Strength'].default_value = 1.0
        m['role'] = role
        mats[role] = m
    return mats


# ---------------------------------------------------------------- 絵の輪郭
SIDE = CFG['views']['side']
_side_cache = {}


def side_labels():
    if 'lab' not in _side_cache:
        gray, _ = ip.load_gray(os.path.join(BASE, SIDE['file']), SIDE['work_width'])
        lines = ip.binarize(gray, SIDE.get('threshold', 0.72))
        closed = ip.dilate(lines, SIDE.get('close_gaps', 2))
        lab, n = ip.label(~closed)
        _side_cache.update(gray=gray, lab=lab, closed=closed)
    return _side_cache['lab']


def side_to_m(fx, fy):
    """横の図の位置(画像の幅・高さに対する割合)を、Blender の (Y, Z) メートルにする。"""
    lab = side_labels()
    h, w = lab.shape
    mpw = SIDE['meters_per_width']
    ox, oy = SIDE['origin']
    return ((ox - fx) * mpw, (oy - fy) * mpw * h / w)


def side_outline(part):
    """部品の種(seeds)を含む領域を合わせ、外周を取り、間引いて滑らかにする。"""
    lab = side_labels()
    h, w = lab.shape
    mask = np.zeros_like(lab, dtype=bool)
    for fx, fy in part['seeds']:
        cy, cx = min(h - 1, int(fy * h)), min(w - 1, int(fx * w))
        k = lab[cy, cx]
        r = 1
        while k == 0 and r <= 8:  # 線の上なら、近くの領域を探す
            win = lab[max(0, cy - r):cy + r + 1, max(0, cx - r):cx + r + 1]
            nz = win[win > 0]
            if len(nz):
                k = np.bincount(nz).argmax()
            r += 1
        if k == 0:
            say(f'  ! 種 {fx},{fy} が線の上にある({part["id"]})')
            continue
        mask |= lab == k
    # 領域の間の線(幅を太らせた分)を埋めて1つの塊にする
    # 領域は線の内側なので、線の太さの半分ほど広げて隣の部品と触れさせる
    grow = part.get('grow', SIDE.get('grow', 5))
    mask = ip.dilate(mask, grow)
    mask = ip.largest(ip.close(mask, part.get('bridge', SIDE.get('bridge', 6))))
    clip = part.get('clip')
    if clip:
        yy, xx = np.mgrid[0:h, 0:w]
        if 'y_max' in clip:
            mask &= yy < clip['y_max'] * h
        if 'y_min' in clip:
            mask &= yy >= clip['y_min'] * h
        if 'x_max' in clip:
            mask &= xx < clip['x_max'] * w
        if 'x_min' in clip:
            mask &= xx >= clip['x_min'] * w
    pts = ip.trace_boundary(mask)
    pts = ip.rdp(pts, part.get('simplify', 1.2))
    pts = ip.chaikin(pts, 2)
    pts = ip.resample(pts, part.get('points', 28))
    out = [side_to_m(x / w, y / h) for x, y in pts]
    if ip.signed_area(out) < 0:
        out.reverse()
    return out, [(x, y) for x, y in pts]


# ---------------------------------------------------------------- 形
def new_object(name, data, part, mats):
    ob = bpy.data.objects.new(name, data)
    collection().objects.link(ob)
    ob['part_id'] = str(part['id'])
    ob['part_key'] = part.get('key', part['name'])  # 設定ファイルのどの部品から作ったか
    ob['part_name'] = part.get('label', name)
    ob['role'] = part['role']
    ob[MANUAL] = False
    ob.id_properties_ui(MANUAL).update(description='True にすると作り直しで上書きしない(手直し済みの印)')
    if hasattr(data, 'materials'):
        data.materials.clear()
        data.materials.append(mats[part['role']])
    return ob


def extrude_profile(prof, x0, x1, slices=1):
    """横から見た輪郭 (Y, Z) を、X の x0〜x1 に押し出した bmesh。slices は幅方向の分割数。"""
    bm = bmesh.new()
    n = len(prof)
    rings = []
    for k in range(slices + 1):
        x = x0 + (x1 - x0) * k / slices
        rings.append([bm.verts.new((x, y, z)) for y, z in prof])
    bm.faces.new(list(reversed(rings[0])))
    bm.faces.new(rings[-1])
    for a, b in zip(rings, rings[1:]):
        for i in range(n):
            j = (i + 1) % n
            bm.faces.new((a[i], a[j], b[j], b[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return bm


def shade(ob, angle=None):
    me = ob.data
    ang = math.radians(angle if angle is not None else CFG['defaults']['smooth_angle'])
    if hasattr(me, 'set_sharp_from_angle'):
        me.shade_smooth()
        me.set_sharp_from_angle(angle=ang)


def add_bevel(ob, part):
    bw = part.get('bevel', CFG['defaults']['bevel'])
    if bw <= 0:
        return
    m = ob.modifiers.new('Bevel', 'BEVEL')
    m.width = bw
    m.segments = part.get('bevel_segments', CFG['defaults']['bevel_segments'])
    m.limit_method = 'ANGLE'
    m.angle_limit = math.radians(30)
    m.harden_normals = False
    m.miter_outer = 'MITER_ARC'


def add_mirror(ob):
    m = ob.modifiers.new('Mirror', 'MIRROR')
    m.use_axis[0] = True
    m.use_clip = False
    m.use_bisect_axis[0] = False


def build_extrude(part, mats):
    prof, _ = side_outline(part)
    w = part['width']
    x = part.get('x', 0.0)
    bm = extrude_profile(prof, x - w / 2, x + w / 2, part.get('slices', 4 if part.get('arch') else 1))
    zs = [v.co.z for v in bm.verts]
    zmin, zmax = min(zs), max(zs)
    # 細り:上から下へ、幅を taper 倍にする
    tap = part.get('taper', 1.0)
    if tap != 1.0:
        for v in bm.verts:
            t = (zmax - v.co.z) / max(1e-6, zmax - zmin)
            s = 1 + (tap - 1) * t
            v.co.x = x + (v.co.x - x) * s
    # 尻尾のアーチ:幅方向の端ほど、巻きの中心の側へ寄せる(前から見て逆U字)
    arch = part.get('arch')
    if arch:
        cy, cz = side_to_m(*arch['center'])
        for v in bm.verts:
            u = (v.co.x - x) / (w / 2)
            d = Vector((0, cy - v.co.y, cz - v.co.z))
            if d.length > 1e-6:
                v.co += d.normalized() * arch['amount'] * u * u
    # 傾き:Y 軸まわりに、上の端を支点として外へ開く(脚のカウル)
    roll = part.get('roll', 0.0)
    if roll:
        r = math.radians(roll)
        for v in bm.verts:
            dz = v.co.z - zmax
            dx = v.co.x
            v.co.x = dx * math.cos(r) - dz * math.sin(r)
            v.co.z = zmax + dx * math.sin(r) + dz * math.cos(r)
    me = bpy.data.meshes.new(part['name'])
    bm.to_mesh(me)
    bm.free()
    ob = new_object(part['name'], me, part, mats)
    cut = part.get('cut')
    if cut:
        add_u_cut(ob, part, prof, mats)
    if part.get('mirror'):
        add_mirror(ob)
    add_bevel(ob, part)
    shade(ob)
    return ob


def add_u_cut(ob, part, prof, mats):
    """頭のカウルをコの字にくり抜く。案:上から見て後ろと上が開いている(仮)。"""
    cut = part['cut']
    wall = cut['wall']
    w = part['width']
    ys = [p[0] for p in prof]
    zs = [p[1] for p in prof]
    front, back = max(ys), min(ys)
    bot, top = min(zs), max(zs)
    sx = w / 2 - wall
    y0 = back - 1.0
    y1 = front - cut.get('front_wall', wall)
    z0 = bot + cut.get('floor', wall)
    z1 = top + 1.0
    me = bpy.data.meshes.new(part['name'] + '_cutter')
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co.x = sx if v.co.x > 0 else -sx
        v.co.y = y1 if v.co.y > 0 else y0
        v.co.z = z1 if v.co.z > 0 else z0
    bm.to_mesh(me)
    bm.free()
    cutter = bpy.data.objects.new(part['name'] + '_cutter', me)
    collection().objects.link(cutter)
    cutter.parent = ob
    cutter['part_id'] = str(part['id'])
    cutter['part_key'] = part['name']
    cutter.display_type = 'WIRE'
    cutter.hide_render = True
    cutter.hide_set(True)
    m = ob.modifiers.new('Cut (U)', 'BOOLEAN')
    m.operation = 'DIFFERENCE'
    m.object = cutter
    m.solver = 'EXACT'
    # 中の機器(暗い色)
    inner = cut.get('inner')
    if inner:
        ip_ = dict(id=part['id'], key=part['name'], name=part['name'] + '_inner', role='dark', label=part.get('label', '') + '(中の機器)')
        me2 = bpy.data.meshes.new(ip_['name'])
        bm = bmesh.new()
        bmesh.ops.create_cube(bm, size=1.0)
        ih = inner['height']
        for v in bm.verts:
            v.co.x = (sx - 0.005) * (1 if v.co.x > 0 else -1)
            v.co.y = (y1 - 0.005) if v.co.y > 0 else (y1 - inner['length'])
            v.co.z = (z0 + ih) if v.co.z > 0 else (z0 - 0.01)
        bm.to_mesh(me2)
        bm.free()
        o2 = new_object(ip_['name'], me2, ip_, mats)
        add_bevel(o2, {'bevel': 0.015, 'bevel_segments': 1})
        shade(o2)


def mesh_from_bm(bm, part, mats, name=None):
    me = bpy.data.meshes.new(name or part['name'])
    bm.to_mesh(me)
    bm.free()
    return new_object(name or part['name'], me, part, mats)


def cylinder(bm, center, axis, radius, length, segs, cap=True):
    """bm に円柱を足す。axis は 'X' 'Y' 'Z'。"""
    res = bmesh.ops.create_cone(bm, cap_ends=cap, segments=segs, radius1=radius, radius2=radius, depth=length)
    vs = res['verts']
    rot = {'X': ((0, 0, 1), (0, 1, 0), (-1, 0, 0)), 'Y': ((1, 0, 0), (0, 0, -1), (0, 1, 0)), 'Z': None}[axis]
    for v in vs:
        c = v.co.copy()
        if rot:
            c = Vector((rot[0][0] * c.x + rot[0][1] * c.y + rot[0][2] * c.z,
                        rot[1][0] * c.x + rot[1][1] * c.y + rot[1][2] * c.z,
                        rot[2][0] * c.x + rot[2][1] * c.y + rot[2][2] * c.z))
        v.co = c + Vector(center)
    return vs


def box(bm, lo, hi):
    res = bmesh.ops.create_cube(bm, size=1.0)
    for v in res['verts']:
        v.co.x = hi[0] if v.co.x > 0 else lo[0]
        v.co.y = hi[1] if v.co.y > 0 else lo[1]
        v.co.z = hi[2] if v.co.z > 0 else lo[2]
    return res['verts']


def build_light(part, mats):
    """ライト:丸い枠、横の格子3本、上の庇(本体)と、格子のすき間で光る円(光)。"""
    y, z = side_to_m(*part['at'])
    r = part['radius']
    d = part['depth']
    segs = part.get('segments', 16)
    # 光る円
    bm = bmesh.new()
    cylinder(bm, (0, y - d * 0.35, z), 'Y', r * 0.86, d * 0.5, segs)
    glow = mesh_from_bm(bm, dict(part, role='light'), mats, part['name'] + '_glow')
    shade(glow, 60)
    # 枠と格子と庇
    bm = bmesh.new()
    ring_in, ring_out = r * 0.86, r
    res = bmesh.ops.create_circle(bm, cap_ends=False, segments=segs, radius=ring_out)
    outer = res['verts']
    res = bmesh.ops.create_circle(bm, cap_ends=False, segments=segs, radius=ring_in)
    inner = res['verts']
    for i in range(segs):
        j = (i + 1) % segs
        bm.faces.new((outer[i], outer[j], inner[j], inner[i]))
    for v in outer + inner:
        v.co = Vector((v.co.x, 0, v.co.y))
    ext = bmesh.ops.extrude_face_region(bm, geom=list(bm.faces))
    for v in [e for e in ext['geom'] if isinstance(e, bmesh.types.BMVert)]:
        v.co.y -= d
    for v in bm.verts:
        v.co += Vector((0, y, z))
    bars = part.get('bars', 3)
    bh = r * 0.12
    for k in range(bars):
        bz = z + (k - (bars - 1) / 2) * r * 0.55
        box(bm, (-ring_in * 1.02, y - d * 0.25, bz - bh / 2), (ring_in * 1.02, y + 0.02, bz + bh / 2))
    vz = part.get('visor', 0.0)
    if vz:
        box(bm, (-r * 1.05, y - d, z + r * 0.92), (r * 1.05, y + vz, z + r * 1.08))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    frame = mesh_from_bm(bm, dict(part, role='body'), mats, part['name'] + '_frame')
    shade(frame, 40)
    return frame


def build_box(part, mats):
    """単純な箱(角を丸める)。at は横の図の位置、size は (幅X, 長さY, 高さZ) メートル。"""
    y, z = side_to_m(*part['at'])
    sx, sy, sz = part['size']
    x = part.get('x', 0.0)
    bm = bmesh.new()
    box(bm, (x - sx / 2, y - sy / 2, z - sz / 2), (x + sx / 2, y + sy / 2, z + sz / 2))
    ob = mesh_from_bm(bm, part, mats)
    if part.get('mirror'):
        add_mirror(ob)
    add_bevel(ob, part)
    shade(ob)
    return ob


def build_footpeg(part, mats):
    y, z = side_to_m(*part['at'])
    x0, x1 = part['x_from'], part['x_to']
    bm = bmesh.new()
    cylinder(bm, ((x0 + x1) / 2, y, z), 'X', part['radius'], x1 - x0, part.get('segments', 8))
    ob = mesh_from_bm(bm, part, mats)
    add_mirror(ob)
    shade(ob, 50)
    return ob


def build_meter(part, mats):
    y, z = side_to_m(*part['at'])
    r, d = part['radius'], part['depth']
    tilt = math.radians(part.get('tilt', 30))
    bm = bmesh.new()
    cylinder(bm, (0, 0, 0), 'Z', r, d, part.get('segments', 14))
    ob = mesh_from_bm(bm, part, mats)
    ob.rotation_euler = (-tilt, 0, 0)
    ob.location = (0, y, z)
    # 計器の面(光)
    bm = bmesh.new()
    cylinder(bm, (0, 0, d / 2 + 0.003), 'Z', r * 0.78, 0.006, part.get('segments', 14))
    face = mesh_from_bm(bm, dict(part, role='light'), mats, part['name'] + '_face')
    face.parent = ob
    shade(ob, 50)
    shade(face, 50)
    return ob


def build_mirrors(part, mats):
    y, z = side_to_m(*part['at'])
    x = part['x']
    h = part['stalk']
    r = part['radius']
    bm = bmesh.new()
    cylinder(bm, (x, y, z + h / 2), 'Z', part.get('stalk_radius', 0.012), h, 6)
    cylinder(bm, (x, y, z + h + r * 0.7), 'Y', r, part.get('thickness', 0.025), part.get('segments', 12))
    ob = mesh_from_bm(bm, part, mats)
    add_mirror(ob)
    shade(ob, 50)
    return ob


# ---------------------------------------------------------------- ジオメトリノード(管・ハンドル)
def tube_group():
    """中心のカーブに太さを付けて管にし、左右に映す。入力はモディファイアのスライダーになる。"""
    name = 'BikeTube'
    ng = bpy.data.node_groups.get(name)
    if ng:
        return ng
    ng = bpy.data.node_groups.new(name, 'GeometryNodeTree')
    itf = ng.interface
    itf.new_socket('Geometry', in_out='INPUT', socket_type='NodeSocketGeometry')
    socks = [
        ('Radius', 'NodeSocketFloat', 0.04, 0.005, 0.3, '太さ(半径 m)'),
        ('Resolution', 'NodeSocketInt', 8, 3, 32, '断面の角の数'),
        ('Segment Length', 'NodeSocketFloat', 0.08, 0.01, 0.5, '曲がりの細かさ(1区間の長さ m)'),
        ('Width Scale', 'NodeSocketFloat', 1.0, 0.2, 3.0, '左右の広がり(X を何倍にするか)'),
        ('Side Offset', 'NodeSocketFloat', 0.0, -1.0, 1.0, '左右に寄せる量(m)'),
        ('Spacing', 'NodeSocketFloat', 0.0, 0.0, 0.5, '2本の管の間隔(m)'),
        ('Mirror', 'NodeSocketBool', True, None, None, '左右に映す'),
    ]
    for nm, st, dv, mn, mx, desc in socks:
        s = itf.new_socket(nm, in_out='INPUT', socket_type=st)
        s.default_value = dv
        s.description = desc
        if mn is not None:
            s.min_value, s.max_value = mn, mx
    itf.new_socket('Geometry', in_out='OUTPUT', socket_type='NodeSocketGeometry')
    N, L = ng.nodes, ng.links
    gi = N.new('NodeGroupInput')
    go = N.new('NodeGroupOutput')
    # X をずらす量 = X * (Width Scale - 1) + lane * Spacing + Side Offset
    pos = N.new('GeometryNodeInputPosition')
    sep = N.new('ShaderNodeSeparateXYZ')
    L.new(pos.outputs['Position'], sep.inputs[0])
    m1 = N.new('ShaderNodeMath'); m1.operation = 'SUBTRACT'; m1.inputs[1].default_value = 1.0
    L.new(gi.outputs['Width Scale'], m1.inputs[0])
    m2 = N.new('ShaderNodeMath'); m2.operation = 'MULTIPLY'
    L.new(sep.outputs['X'], m2.inputs[0]); L.new(m1.outputs[0], m2.inputs[1])
    # 何本目のカーブか(1本目=-0.5、2本目=+0.5、ほか=0)。2本の管の間隔を Spacing で変えるため
    idx = N.new('GeometryNodeInputIndex')
    fod = N.new('GeometryNodeFieldOnDomain'); fod.domain = 'CURVE'; fod.data_type = 'FLOAT'
    L.new(idx.outputs[0], fod.inputs[0])
    c0 = N.new('ShaderNodeMath'); c0.operation = 'COMPARE'; c0.inputs[1].default_value = 0; c0.inputs[2].default_value = 0.1
    c1 = N.new('ShaderNodeMath'); c1.operation = 'COMPARE'; c1.inputs[1].default_value = 1; c1.inputs[2].default_value = 0.1
    L.new(fod.outputs[0], c0.inputs[0]); L.new(fod.outputs[0], c1.inputs[0])
    dl = N.new('ShaderNodeMath'); dl.operation = 'SUBTRACT'
    L.new(c1.outputs[0], dl.inputs[0]); L.new(c0.outputs[0], dl.inputs[1])
    hs = N.new('ShaderNodeMath'); hs.operation = 'MULTIPLY'; hs.inputs[1].default_value = 0.5
    L.new(gi.outputs['Spacing'], hs.inputs[0])
    m3 = N.new('ShaderNodeMath'); m3.operation = 'MULTIPLY_ADD'
    L.new(dl.outputs[0], m3.inputs[0]); L.new(hs.outputs[0], m3.inputs[1]); L.new(gi.outputs['Side Offset'], m3.inputs[2])
    m4 = N.new('ShaderNodeMath'); m4.operation = 'ADD'
    L.new(m2.outputs[0], m4.inputs[0]); L.new(m3.outputs[0], m4.inputs[1])
    cmb = N.new('ShaderNodeCombineXYZ')
    L.new(m4.outputs[0], cmb.inputs['X'])
    setp = N.new('GeometryNodeSetPosition')
    L.new(gi.outputs['Geometry'], setp.inputs['Geometry'])
    L.new(cmb.outputs['Vector'], setp.inputs['Offset'])
    rs = N.new('GeometryNodeResampleCurve')
    rs.inputs['Mode'].default_value = 'Length'
    L.new(setp.outputs['Geometry'], rs.inputs['Curve'])
    L.new(gi.outputs['Segment Length'], rs.inputs['Length'])
    circ = N.new('GeometryNodeCurvePrimitiveCircle')
    L.new(gi.outputs['Resolution'], circ.inputs['Resolution'])
    L.new(gi.outputs['Radius'], circ.inputs['Radius'])
    c2m = N.new('GeometryNodeCurveToMesh')
    c2m.inputs['Fill Caps'].default_value = True
    L.new(rs.outputs['Curve'], c2m.inputs['Curve'])
    L.new(circ.outputs['Curve'], c2m.inputs['Profile Curve'])
    tr = N.new('GeometryNodeTransform')
    tr.inputs['Scale'].default_value = (-1, 1, 1)
    L.new(c2m.outputs['Mesh'], tr.inputs['Geometry'])
    flip = N.new('GeometryNodeFlipFaces')
    L.new(tr.outputs['Geometry'], flip.inputs['Mesh'])
    sw = N.new('GeometryNodeSwitch'); sw.input_type = 'GEOMETRY'
    L.new(gi.outputs['Mirror'], sw.inputs['Switch'])
    L.new(flip.outputs['Mesh'], sw.inputs['True'])
    join = N.new('GeometryNodeJoinGeometry')
    L.new(sw.outputs[0], join.inputs['Geometry'])
    L.new(c2m.outputs['Mesh'], join.inputs['Geometry'])
    sm = N.new('GeometryNodeSetShadeSmooth')
    L.new(join.outputs['Geometry'], sm.inputs['Mesh'])
    L.new(sm.outputs['Mesh'], go.inputs['Geometry'])
    for i, n in enumerate([gi, pos, sep, m1, m2, idx, fod, c0, c1, dl, hs, m3, m4, cmb, setp, rs, circ, c2m, tr, flip, sw, join, sm, go]):
        n.location = (i * 180, (i % 3) * -160)
    return ng


def set_inputs(mod, values):
    ng = mod.node_group
    for item in ng.interface.items_tree:
        if getattr(item, 'in_out', None) == 'INPUT' and item.name in values:
            v = values[item.name]
            if hasattr(mod, 'properties'):  # Blender 5.x
                getattr(mod.properties.inputs, item.identifier).value = v
            else:
                mod[item.identifier] = v


def build_tube(part, mats):
    """管やハンドル。中心のカーブ(Bezier、自動の取っ手)にジオメトリノードで太さを付ける。"""
    cu = bpy.data.curves.new(part['name'], 'CURVE')
    cu.dimensions = '3D'
    for sp in part['splines']:
        pts = []
        for p in sp['points']:
            if 'side' in p:
                y, z = side_to_m(*p['side'])
                pts.append((p.get('x', 0.0), y, z))
            else:
                pts.append(tuple(p['xyz']))
        s = cu.splines.new('BEZIER')
        s.bezier_points.add(len(pts) - 1)
        for bp, co in zip(s.bezier_points, pts):
            bp.co = co
            bp.handle_left_type = bp.handle_right_type = 'AUTO'
    ob = new_object(part['name'], cu, part, mats)
    mod = ob.modifiers.new('Tube', 'NODES')
    mod.node_group = tube_group()
    set_inputs(mod, part['inputs'])
    return ob


# ---------------------------------------------------------------- 書き出しと数
def tri_count(ob):
    dg = bpy.context.evaluated_depsgraph_get()
    ev = ob.evaluated_get(dg)
    try:
        me = ev.to_mesh()
    except RuntimeError:
        return 0
    me.calc_loop_triangles()
    n = len(me.loop_triangles)
    ev.to_mesh_clear()
    return n


def export(objs):
    bpy.ops.object.select_all(action='DESELECT')
    for ob in objs:
        if ob.visible_get():
            ob.select_set(True)
    path = os.path.join(OUT, NAME + '.glb')
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, export_apply=True,
                              export_extras=True, export_cameras=False, export_lights=False,
                              export_yup=True, export_texcoords=False, export_animations=False)
    return path


def outline_preview(parts_px):
    _side_cache or side_labels()
    gray = _side_cache['gray']
    rgb = np.stack([gray] * 3, -1) * 0.6 + 0.4
    for pid, pts in parts_px:
        draw_col = (0.9, 0.25, 0.1)
        ip.draw_poly(rgb, pts, draw_col)
        cx = int(sum(p[0] for p in pts) / len(pts))
        cy = int(sum(p[1] for p in pts) / len(pts))
        ip.draw_text(rgb, cx - 4, cy - 6, pid, 3, (0.1, 0.2, 0.9))
    ip.save_rgb(rgb, os.path.join(OUT, 'outlines-side.png'))


BUILDERS = {'extrude': build_extrude, 'light': build_light, 'box': build_box, 'footpeg': build_footpeg,
            'meter': build_meter, 'mirrors': build_mirrors, 'tube': build_tube}


def main():
    kept = open_scene()
    mats = materials()
    kept_ids = {bpy.data.objects[n].get('part_id') for n in kept}
    px = []
    for part in CFG['parts']:
        pid = str(part['id'])
        if any(bpy.data.objects[n].get('part_key', n) == part['name'] for n in kept):
            say(f'残す(手直し済み): {pid} {part["name"]}')
            continue
        ob = BUILDERS[part['type']](part, mats)
        if part['type'] == 'extrude':
            _, pts = side_outline(part)
            px.append((pid, pts))
    outline_preview(px)
    objs = [o for o in bpy.data.objects if o.get('part_id') is not None and o.type in ('MESH', 'CURVE')
            and not o.hide_render]
    total = 0
    rows = []
    for ob in sorted(objs, key=lambda o: (len(o['part_id']), o['part_id'], o.name)):
        t = tri_count(ob)
        total += t
        rows.append({'object': ob.name, 'part': ob['part_id'], 'role': ob['role'], 'tris': t,
                     'manual_edit': bool(ob.get(MANUAL))})
    path = export(objs)
    size = os.path.getsize(path)
    bpy.ops.wm.save_as_mainfile(filepath=BLEND, compress=True)
    info = {'triangles': total, 'glb_bytes': size, 'objects': rows, 'kept_manual': sorted(kept)}
    json.dump(info, open(os.path.join(OUT, 'build-info.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    say(f'三角形 {total}  .glb {size / 1024:.1f} KB  → {path}')


main()
