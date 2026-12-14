状態:試作(見-a の1周目。置き場所と名前は仮)
最終確認:2026-12-14
書いた人:Claude

# 機体を作る仕組み(bike-builder)

絵の写真(`art/bike-01/`)と設定ファイル(`art/bike-01/model.json`)から、Blender を画面なしで動かして機体を作り、`.blend` と `.glb` を書き出す。仕様は `docs/spec/look.md` の「モデルの作り方」。

Blender 5.3 の中の Python(numpy つき)だけで動く。外の Python は要らない。

## 回し方

Blender の場所はユーザーのPCでは `C:\Program Files (x86)\Steam\steamapps\common\Blender\blender.exe`。

```
blender -b --factory-startup --python tools/bike-builder/build.py -- art/bike-01/model.json
blender -b --factory-startup --python tools/bike-builder/render.py -- art/bike-01/model.json
node tools/bike-builder/shots.mjs
```

| 処理 | すること | 出るもの(`art/bike-01/out/`) |
|---|---|---|
| `labels.py` | 横の図を閉じた領域に分け、番号を振った画像を出す。どの領域がどの部品か(`seeds`)を決めるときに見る | `labels/side.png` |
| `build.py` | 形を作り、書き出す。前の `.blend` があれば開いて、手直し済みの部品は残す | `bike-01.blend`、`bike-01.glb`、`build-info.json`(三角形の数など)、`outlines-side.png`(取った輪郭を絵に重ねたもの) |
| `render.py` | Blender の中でトゥーン風(明暗3段)に5方向からレンダリング。`.blend` は保存しない | `render/*.png` |
| `shots.mjs` | ショット工房で `.glb` を読んだ画面を5方向 × 昼夜で撮り、比較画像を作る | `shots/*.png`、`compare.png` |

`labels/`、`render/`、`shots/` は作り直せるのでリポジトリに入れない(`out/.gitignore`)。

`shots.mjs` は Playwright を使う。Playwright の Chromium が起動できない環境では、`CHROMIUM_PATH` に Chromium 系のブラウザ(Edge など)の場所を渡す。

## 流れ

1. 横の図の写真を縮め、紙のむらを消して二値化し、線で囲まれた領域に分ける(`imgproc.py`)。
2. 部品ごとに、`seeds`(横の図の中の点)を含む領域を合わせる。線を埋めて1つの塊にし(クロージング)、線の太さの半分ほど広げて隣の部品と触れさせる。
3. 外周をたどり、点を間引き(Ramer–Douglas–Peucker)、角を丸め(Chaikin)、同じ間隔の点に並べ直す。
4. 輪郭を横から見た形として、幅の方向(X)に押し出す。細り・傾き・アーチ・くり抜きを付け、角を丸める(ベベル)。左右の部品はミラー。
5. 管とハンドルは、中心のカーブにジオメトリノードで太さを付ける。
6. 部品ごとに色の役割(本体/暗い色/光)のマテリアルを付け、`.glb` に書き出す(モディファイアは適用して形を確定させる)。

向き:Blender の中では +Y が前、+X が左右、+Z が上。原点は機体の真ん中の、一番下(管の底)。`.glb` を three.js で読むと +Y が上、−Z が前になる(ショット工房のバイクの進む向き)。

## 設定ファイルの項目(`model.json`)

位置(`seeds`、`at`、`side`)は横の図の幅・高さに対する割合(左上が 0,0)。それ以外の長さはメートル。

### 全体

| 項目 | 中身 |
|---|---|
| `output.dir` / `output.name` | 書き出す場所と名前 |
| `views.side.file` | 横の図の写真 |
| `views.side.work_width` | 縮めたときの横の画素数(大きいほど細かいが遅い) |
| `views.side.threshold` | 二値化のしきい値(紙の明るさに対する割合。小さいほど濃い線だけ拾う) |
| `views.side.close_gaps` | 線のすき間を閉じる太らせ方(画素) |
| `views.side.grow` / `bridge` | 領域を広げる量 / 複数の領域を1つにまとめるときに埋める線の太さ(画素、部品ごとにも書ける) |
| `views.side.meters_per_width` | 横の図の幅が何メートルか(大きさの基準。今は機体の長さ約2m) |
| `views.side.origin` | 原点(機体の真ん中の一番下)に当たる横の図の位置 |
| `roles` | `.glb` に書く色の役割ごとの色(仮) |
| `defaults` | 角の丸み(`bevel` m、`bevel_segments` 段)、なめらかに見せる角度(`smooth_angle` 度) |
| `palettes` | 確認用の4色の組(地・本体・暗い色・光)、昼と夜。ショット工房もここを読む |
| `render` | 確認用レンダリングの設定(大きさ、レンズ、明暗の段の数としきい値、光の向き、5方向のカメラ) |

### 部品(`parts`)に共通

| 項目 | 中身 |
|---|---|
| `id` | 部品の番号(`art/bike-01/README.md` の表と共通。1つの番号に複数の形があってもよい) |
| `name` | オブジェクトの名前(Blender と `.glb` の中) |
| `label` | 日本語の名前 |
| `type` | 作り方(下の表) |
| `role` | 色の役割:`body`(本体)/ `dark`(暗い色)/ `light`(光) |
| `mirror` | `true` なら左右に映す(Mirror モディファイア) |
| `bevel` / `bevel_segments` | 角の丸みの幅(m)と段の数 |

### 作り方ごと

| `type` | 項目 |
|---|---|
| `extrude`(絵の輪郭を押し出す) | `seeds` 領域を選ぶ点 / `clip` 横の図のこの範囲だけ使う(`y_min` `y_max` `x_min` `x_max`)/ `width` 幅 / `x` 幅の中心 / `taper` 下の端の幅の倍率 / `roll` 上の端を支点に外へ開く角度(度)/ `points` 輪郭の点の数 / `simplify` 間引きの強さ(画素)/ `slices` 幅の方向の分割数 / `arch` 尻尾のアーチ(`center` 巻きの中心、`amount` 端を寄せる量 m)/ `cut` コの字のくり抜き(`wall` 横の壁、`front_wall` 前の壁、`floor` 底の厚み、`inner` 中の機器の箱の `length` `height`) |
| `light`(ライト) | `at` 前の面の位置 / `radius` / `depth` / `bars` 格子の本数 / `visor` 庇が前に出る量 / `segments` 円の角の数 |
| `box`(角を丸めた箱) | `at` / `size`(幅X, 長さY, 高さZ)/ `x` |
| `footpeg`(足置き) | `at` / `x_from` `x_to`(どこからどこまで突き出すか)/ `radius` / `segments` |
| `meter`(計器) | `at` / `radius` / `depth` / `tilt` 後ろへの傾き(度)/ `segments` |
| `mirrors`(ミラー) | `at` / `x` / `stalk` 柄の長さ / `radius` / `thickness` / `segments` |
| `tube`(ジオメトリノードの管) | `inputs` モディファイアの入力(下)/ `splines` 中心のカーブ。点は `side`(横の図の位置)と `x`、または `xyz`(m) |

### 管とハンドルのスライダー(ジオメトリノード `BikeTube`)

`inputs` の値は、モディファイアの入力(Blender の Modifier Properties に出るスライダー)に書き込まれる。

| 入力 | 中身 |
|---|---|
| `Radius` | 太さ(半径 m) |
| `Resolution` | 断面の角の数 |
| `Segment Length` | 曲がりの細かさ(1区間の長さ m。小さいほど滑らかで重い) |
| `Width Scale` | 左右の広がり(X を何倍にするか) |
| `Side Offset` | 左右に寄せる量(m) |
| `Spacing` | 2本の管の間隔(m)。カーブの1本目を外へ、2本目を内へずらす。3本目以降(まとまった後ろの管)は動かない |
| `Mirror` | 左右に映すか |

排気管のカーブの順番は、1本目が足置きの下を通る管、2本目が上を通る管、3本目が後ろでまとまった管。

## 手直し済みの印

Blender で `.blend` を開いて手で直した部品には、印を付ける。印の付いた部品は、作り直しても上書きしない(同じ設定から作った光る面や中の機器、くり抜き用の箱も残る)。

1. 直した部品のオブジェクトを選ぶ。
2. Properties エディタの **Object Properties**(オレンジの四角のタブ)を開く。
3. **Custom Properties** の中の `manual_edit` にチェックを入れる(作るときに False で付けてある)。
   - 無いときは **New** で足し、名前を `manual_edit`、型を **Boolean** にしてチェックを入れる。
4. 保存する(**File > Save**)。

印を外すと、次の作り直しで設定ファイルどおりの形に戻る。ジオメトリノードのスライダーを手で動かしたときも、その部品(`pipes` や `handlebar`)に印を付ければ残る。
