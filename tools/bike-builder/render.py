# 作った .blend を開き、トゥーン風(明暗の段)に5方向からレンダリングする。確認用。
#   blender -b --factory-startup --python tools/bike-builder/render.py -- art/bike-01/model.json
# 色の組は model.json の "palettes"(4色:地・本体・暗い色・光)。.blend は保存しない。
import json
import math
import os
import sys

import bpy
from mathutils import Vector

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
CFG_PATH = os.path.abspath(args[0] if args else 'art/bike-01/model.json')
CFG = json.load(open(CFG_PATH, encoding='utf-8'))
BASE = os.path.dirname(CFG_PATH)
OUT = os.path.join(BASE, CFG['output']['dir'])
NAME = CFG['output']['name']
RCFG = CFG['render']
bpy.ops.wm.open_mainfile(filepath=os.path.join(OUT, NAME + '.blend'))
sc = bpy.context.scene


def lin(hexcol):
    return tuple((int(hexcol[i:i + 2], 16) / 255) ** 2.2 for i in (1, 3, 5)) + (1,)


def shade_steps(hexcol, steps):
    """役割の色から、明暗の段の色を作る(暗い段ほど少し暗く)。"""
    base = lin(hexcol)
    out = []
    for k in range(steps):
        f = RCFG['shade_min'] + (1 - RCFG['shade_min']) * k / max(1, steps - 1)
        out.append(tuple(c * f for c in base[:3]) + (1,))
    return out


def toon_material(role, pal):
    m = bpy.data.materials.new('toon_' + role)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    em = nt.nodes.new('ShaderNodeEmission')
    nt.links.new(em.outputs[0], out.inputs[0])
    if role == 'light':
        em.inputs['Color'].default_value = lin(pal['light'])
        return m
    dif = nt.nodes.new('ShaderNodeBsdfDiffuse')
    s2r = nt.nodes.new('ShaderNodeShaderToRGB')
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.interpolation = 'CONSTANT'
    cols = shade_steps(pal[role], RCFG['steps'])
    els = ramp.color_ramp.elements
    while len(els) < len(cols):
        els.new(0.5)
    for i, (e, c) in enumerate(zip(els, cols)):
        e.position = RCFG['thresholds'][i - 1] if i else 0.0
        e.color = c
    bw = nt.nodes.new('ShaderNodeRGBToBW')
    nt.links.new(dif.outputs[0], s2r.inputs[0])
    nt.links.new(s2r.outputs['Color'], bw.inputs[0])
    nt.links.new(bw.outputs[0], ramp.inputs['Fac'])
    nt.links.new(ramp.outputs['Color'], em.inputs['Color'])
    return m


def setup_engine():
    for eng in ('BLENDER_EEVEE', 'BLENDER_EEVEE_NEXT'):
        try:
            sc.render.engine = eng
            break
        except TypeError:
            continue
    sc.render.resolution_x = RCFG['size']
    sc.render.resolution_y = RCFG['size']
    sc.render.film_transparent = False
    sc.view_settings.view_transform = 'Standard'
    sc.render.image_settings.file_format = 'PNG'


def setup_light():
    for o in [o for o in bpy.data.objects if o.type == 'LIGHT']:
        bpy.data.objects.remove(o)
    ld = bpy.data.lights.new('sun', 'SUN')
    ld.energy = RCFG['sun_energy']
    ld.angle = 0.0
    sun = bpy.data.objects.new('sun', ld)
    sc.collection.objects.link(sun)
    d = -Vector(RCFG['sun_dir']).normalized()  # sun_dir は光が来る向き
    sun.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    return sun


def bike_bounds():
    dg = bpy.context.evaluated_depsgraph_get()
    lo = Vector((1e9,) * 3)
    hi = Vector((-1e9,) * 3)
    for o in bpy.data.objects:
        if o.get('part_id') is None or o.hide_render or o.type != 'MESH':  # カーブの枠は当てにならない
            continue
        ev = o.evaluated_get(dg)
        for c in ev.bound_box:
            w = o.matrix_world @ Vector(c)
            lo = Vector(map(min, lo, w))
            hi = Vector(map(max, hi, w))
    return lo, hi


def camera(view, center, radius):
    cd = bpy.data.cameras.new('cam')
    cam = bpy.data.objects.new('cam', cd)
    sc.collection.objects.link(cam)
    az, el = math.radians(view['az']), math.radians(view['el'])
    # az:0 = 真正面(+Y の側から見る)、90 = 左の真横(-X の側)
    d = Vector((-math.sin(az) * math.cos(el), math.cos(az) * math.cos(el), math.sin(el)))
    if view.get('ortho'):
        cd.type = 'ORTHO'
        cd.ortho_scale = radius * 2.25
        dist = 10
    else:
        cd.lens = RCFG['lens']
        dist = radius * 1.08 / math.tan(cd.angle / 2)
    cam.location = center + d * dist
    up = Vector(view.get('up', (0, 0, 1)))
    cam.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler()
    if view.get('up'):
        # 真上:前が画面の下になるように回す
        q = (-d).to_track_quat('-Z', 'Y')
        cam_up = q @ Vector((0, 1, 0))
        ang = cam_up.angle(up)
        cam.rotation_euler.rotate_axis('Z', ang if cam_up.cross(up).dot(-d) > 0 else -ang)
    cd.clip_end = 100
    return cam


def main():
    setup_engine()
    setup_light()
    lo, hi = bike_bounds()
    center = (lo + hi) / 2
    radius = max((hi - lo).length / 2, 0.1)
    files = []
    for pname, pal in CFG['palettes'].items():
        if pname not in RCFG['palettes']:
            continue
        mats = {r: toon_material(r, pal) for r in ('body', 'dark', 'light')}
        for o in bpy.data.objects:
            if o.get('role') in mats and o.type in ('MESH', 'CURVE'):
                o.data.materials.clear()
                o.data.materials.append(mats[o['role']])
        world = sc.world or bpy.data.worlds.new('w')
        sc.world = world
        world.use_nodes = True
        # 地の色は見た目だけ(照明には使わない)。光は太陽だけ
        wn = world.node_tree.nodes
        wn.clear()
        wo = wn.new('ShaderNodeOutputWorld')
        lp = wn.new('ShaderNodeLightPath')
        mix = wn.new('ShaderNodeMixShader')
        bg = wn.new('ShaderNodeBackground')
        bg.inputs['Color'].default_value = lin(pal['ground'])
        dark = wn.new('ShaderNodeBackground')
        dark.inputs['Color'].default_value = (0, 0, 0, 1)
        world.node_tree.links.new(lp.outputs['Is Camera Ray'], mix.inputs['Fac'])
        world.node_tree.links.new(dark.outputs[0], mix.inputs[1])
        world.node_tree.links.new(bg.outputs[0], mix.inputs[2])
        world.node_tree.links.new(mix.outputs[0], wo.inputs['Surface'])
        for vname, view in RCFG['views'].items():
            if pname != RCFG['palettes'][0] and vname not in RCFG.get('night_views', []):
                continue
            cam = camera(view, center, radius)
            sc.camera = cam
            path = os.path.join(OUT, 'render', f'{vname}-{pname}.png')
            sc.render.filepath = path
            bpy.ops.render.render(write_still=True)
            files.append(path)
            bpy.data.objects.remove(cam)
    print('RENDERED', len(files))


main()
