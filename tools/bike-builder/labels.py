# 絵の写真を閉じた領域に分け、番号を振った確認用の画像を出す。
# 設定ファイルの「どの領域がどの部品か」(seeds)を決めるときに見る。
#   blender -b --factory-startup --python tools/bike-builder/labels.py -- art/bike-01/model.json
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import imgproc as ip  # noqa: E402

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
cfg_path = os.path.abspath(args[0] if args else 'art/bike-01/model.json')
cfg = json.load(open(cfg_path, encoding='utf-8'))
base = os.path.dirname(cfg_path)
out_dir = os.path.join(base, cfg['output']['dir'], 'labels')
os.makedirs(out_dir, exist_ok=True)

for name, v in cfg['views'].items():
    gray, size = ip.load_gray(os.path.join(base, v['file']), v['work_width'])
    lines = ip.binarize(gray, v.get('threshold', 0.72))
    closed = ip.dilate(lines, v.get('close_gaps', 2))
    lab, n = ip.label(~closed)
    rgb = ip.label_preview(gray, closed, lab, n, v.get('min_area', 150))
    ip.save_rgb(rgb, os.path.join(out_dir, f'{name}.png'))
    print(f'{name}: {size[0]}x{size[1]} -> {gray.shape[1]}x{gray.shape[0]}, regions={n}')
