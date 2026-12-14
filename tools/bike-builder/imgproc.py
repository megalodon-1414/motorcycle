# 絵の写真を読んで、線と閉じた領域に分ける(Blender 内蔵の Python + numpy だけで動く)。
# Blender の外の Python が無い環境でも動くように、画像の読み書きは bpy を使う。
import math
from collections import deque

import bpy
import numpy as np


def load_gray(path, work_width):
    """写真を読み、横 work_width 画素の明るさ(0〜1、上が0行目)にする。"""
    img = bpy.data.images.load(path, check_existing=False)
    w, h = img.size
    px = np.empty(w * h * 4, dtype=np.float32)
    img.pixels.foreach_get(px)
    bpy.data.images.remove(img)
    px = px.reshape(h, w, 4)[::-1]  # Blender は下が0行目なので、上下を返す
    g = px[..., 0] * 0.299 + px[..., 1] * 0.587 + px[..., 2] * 0.114
    s = w / work_width
    nh = int(h / s)
    # 平均で縮める(箱の平均)
    ys = (np.arange(nh + 1) * s).astype(int)
    xs = (np.arange(work_width + 1) * s).astype(int)
    c = np.cumsum(np.cumsum(np.pad(g, ((1, 0), (1, 0))), 0), 1)
    out = (c[ys[1:]][:, xs[1:]] - c[ys[:-1]][:, xs[1:]] - c[ys[1:]][:, xs[:-1]] + c[ys[:-1]][:, xs[:-1]])
    area = np.outer(np.diff(ys), np.diff(xs))
    return out / area, (w, h)


def box_blur(a, r):
    c = np.cumsum(np.cumsum(np.pad(a, ((r + 1, r), (r + 1, r)), mode='edge'), 0), 1)
    k = 2 * r + 1
    return (c[k:, k:] - c[:-k, k:] - c[k:, :-k] + c[:-k, :-k]) / (k * k)


def binarize(gray, ratio=0.72, bg_radius=25):
    """紙のむら(明るさの傾き)を消して、線(True)を取り出す。"""
    bg = box_blur(gray, bg_radius)
    return gray < bg * ratio


def dilate(mask, r):
    if r <= 0:
        return mask.copy()
    out = mask.copy()
    h, w = mask.shape
    for dy in range(-r, r + 1):
        for dx in range(-r, r + 1):
            if dx * dx + dy * dy > r * r:
                continue
            sh = np.zeros_like(mask)
            sh[max(0, dy):h + min(0, dy), max(0, dx):w + min(0, dx)] = \
                mask[max(0, -dy):h - max(0, dy), max(0, -dx):w - max(0, dx)]
            out |= sh
    return out


def erode(mask, r):
    return ~dilate(~mask, r)


def close(mask, r):
    """太らせてから細らせる(領域の間の線を埋める)。"""
    return erode(dilate(mask, r), r)


def largest(mask):
    lab, n = label(mask)
    if n <= 1:
        return mask
    counts = np.bincount(lab.ravel())
    counts[0] = 0
    return lab == counts.argmax()


def label(free):
    """線でない所(True)を4近傍で繋がる領域に分ける。0は線。"""
    h, w = free.shape
    lab = np.zeros((h, w), dtype=np.int32)
    n = 0
    for y0 in range(h):
        row = free[y0]
        for x0 in np.nonzero(row & (lab[y0] == 0))[0]:
            if lab[y0, x0]:
                continue
            n += 1
            q = deque([(y0, x0)])
            lab[y0, x0] = n
            while q:
                y, x = q.popleft()
                for yy, xx in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)):
                    if 0 <= yy < h and 0 <= xx < w and free[yy, xx] and not lab[yy, xx]:
                        lab[yy, xx] = n
                        q.append((yy, xx))
    return lab, n


def trace_boundary(mask):
    """領域(True)の外周を、画素の角をたどって順番に並べる(x, y の列)。"""
    h, w = mask.shape
    m = np.pad(mask, 1)
    ys, xs = np.nonzero(m)
    if len(ys) == 0:
        return []
    # 一番上の行の一番左の画素から、時計回りに角をたどる
    i = np.lexsort((xs, ys))[0]
    sy, sx = ys[i], xs[i]
    # 角の座標(x, y)。画素 (y, x) の左上の角は (x, y)
    start = (sx, sy)
    pts = [start]
    d = 0  # 0:右 1:下 2:左 3:上
    x, y = start
    DX = [(1, 0), (0, 1), (-1, 0), (0, -1)]

    def filled(px, py):
        return 0 <= py < h + 2 and 0 <= px < w + 2 and m[py, px]

    for _ in range(4 * (h + 2) * (w + 2)):
        # 進む向きの右手側・左手側の画素を見て曲がる(右手を壁につけて歩く)
        # 向き d に進むとき、左前の画素と右前の画素
        if d == 0:
            l, r = filled(x, y - 1), filled(x, y)
        elif d == 1:
            l, r = filled(x, y), filled(x - 1, y)
        elif d == 2:
            l, r = filled(x - 1, y), filled(x - 1, y - 1)
        else:
            l, r = filled(x - 1, y - 1), filled(x, y - 1)
        if l:
            d = (d + 3) % 4
        elif r:
            pass
        else:
            d = (d + 1) % 4
        dx, dy = DX[d]
        x, y = x + dx, y + dy
        if (x, y) == start:
            break
        pts.append((x, y))
    return [(px - 1, py - 1) for px, py in pts]


def rdp(pts, eps):
    """Ramer-Douglas-Peucker で点を間引く(閉じた輪)。"""
    if len(pts) < 4:
        return pts
    a = np.asarray(pts, dtype=float)

    def rec(s, e):
        seg = a[s:e + 1]
        p0, p1 = seg[0], seg[-1]
        v = p1 - p0
        L = np.hypot(*v)
        if L < 1e-9:
            dists = np.hypot(*(seg - p0).T)
        else:
            dists = np.abs(np.cross(v, seg - p0)) / L
        k = int(np.argmax(dists))
        if dists[k] > eps and 0 < k < len(seg) - 1:
            return rec(s, s + k)[:-1] + rec(s + k, e)
        return [s, e]

    # 一番遠い2点で輪を2つに切ってから間引く
    far = int(np.argmax(np.hypot(*(a - a[0]).T)))
    idx = rec(0, far)[:-1] + rec(far, len(a) - 1)[:-1]
    if far == 0:
        idx = list(range(len(a)))
    return [tuple(a[i]) for i in idx]


def chaikin(pts, n=2):
    p = np.asarray(pts, dtype=float)
    for _ in range(n):
        q = np.roll(p, -1, 0)
        p = np.stack([p * 0.75 + q * 0.25, p * 0.25 + q * 0.75], 1).reshape(-1, 2)
    return [tuple(x) for x in p]


def resample(pts, n):
    """輪を、長さが等しくなるように n 点に並べ直す。"""
    p = np.asarray(pts, dtype=float)
    q = np.vstack([p, p[:1]])
    seg = np.hypot(*np.diff(q, axis=0).T)
    t = np.concatenate([[0], np.cumsum(seg)])
    u = np.linspace(0, t[-1], n, endpoint=False)
    x = np.interp(u, t, q[:, 0])
    y = np.interp(u, t, q[:, 1])
    return list(zip(x.tolist(), y.tolist()))


def signed_area(pts):
    p = np.asarray(pts)
    return 0.5 * np.sum(p[:, 0] * np.roll(p[:, 1], -1) - np.roll(p[:, 0], -1) * p[:, 1])


# ---- 確認用の画像を描く ----
_FONT = {  # 3x5 の数字
    '0': '111101101101111', '1': '010110010010111', '2': '111001111100111', '3': '111001111001111',
    '4': '101101111001001', '5': '111100111001111', '6': '111100111101111', '7': '111001010010010',
    '8': '111101111101111', '9': '111101111001111',
}


def draw_text(rgb, x, y, s, scale=3, color=(1, 0, 0)):
    h, w, _ = rgb.shape
    for k, ch in enumerate(s):
        bits = _FONT.get(ch)
        if not bits:
            continue
        for i, b in enumerate(bits):
            if b == '1':
                yy = y + (i // 3) * scale
                xx = x + (k * 4 + i % 3) * scale
                y0, y1 = max(0, yy), min(h, yy + scale)
                x0, x1 = max(0, xx), min(w, xx + scale)
                if y0 < y1 and x0 < x1:
                    rgb[y0:y1, x0:x1] = color


def draw_poly(rgb, pts, color, closed=True):
    h, w, _ = rgb.shape
    n = len(pts)
    for i in range(n if closed else n - 1):
        (x0, y0), (x1, y1) = pts[i], pts[(i + 1) % n]
        steps = int(max(abs(x1 - x0), abs(y1 - y0))) + 1
        for t in np.linspace(0, 1, steps + 1):
            x = int(round(x0 + (x1 - x0) * t))
            y = int(round(y0 + (y1 - y0) * t))
            if 0 <= x < w and 0 <= y < h:
                rgb[max(0, y - 1):y + 1, max(0, x - 1):x + 1] = color


def save_rgb(rgb, path):
    h, w, _ = rgb.shape
    img = bpy.data.images.new('tmp_out', w, h, alpha=True)
    a = np.ones((h, w, 4), dtype=np.float32)
    a[..., :3] = rgb
    img.pixels.foreach_set(a[::-1].ravel())
    img.filepath_raw = path
    img.file_format = 'PNG'
    img.save()
    bpy.data.images.remove(img)


def label_preview(gray, lines, lab, n, min_area):
    rgb = np.stack([gray] * 3, -1) * 0.5 + 0.5
    rng = np.random.default_rng(1)
    cols = rng.uniform(0.35, 1.0, (n + 1, 3))
    big = []
    for k in range(1, n + 1):
        m = lab == k
        a = int(m.sum())
        if a < min_area:
            continue
        big.append(k)
        rgb[m] = rgb[m] * 0.4 + cols[k] * 0.6
    rgb[lines] = 0
    for k in big:
        ys, xs = np.nonzero(lab == k)
        draw_text(rgb, int(xs.mean()) - 6, int(ys.mean()) - 7, str(k), 3, (0.8, 0, 0))
    return rgb
