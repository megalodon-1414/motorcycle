# ゲーム本体

3つに分ける(`../CLAUDE.md` の絶対のルール6)。今の中身は灰色の箱 v4 と同じ遊び(`npm run compare-v4` で、ルールの動きが v4 と一致することを確かめた)。

開くのは `index.html`(ES モジュールなので、ファイルを直接開かずにサーバー経由で。公開ページや `npm run check` はそうなっている)。

| 場所 | 中身 |
|---|---|
| `index.html` | ページ。キャンバスと調整パネルの入れ物 |
| `main.js` | 入口。ループ、入力、画面の切り替え。実時間の dt をルールに渡す |
| `rules/game.js` | ルールの計算。`createGame(params, rng)`、`reserve(S, i)`、`step(S, dt)`、`record(S)`。画面・保存・時計に触らない |
| `rules/deck.js` | 山札から引く、安全なすり抜けを配る |
| `rules/judge.js` | 繋ぎの判定(関係表 → 形の一致 → 主役の切り替え) |
| `data/cards.js` | ショット表、関係表、コンボの名前、山札の重み |
| `data/tuning.js` | 遊びの数値(速度、時間、当たり判定)と調整パネルのつまみ |
| `data/colors.js` | 色の組。描画はここの名前だけを使う |
| `view/canvas.js` | キャンバス、文字、画面の配置 |
| `view/effects.js` | ルールが返した出来事を、浮かぶ文字と枠の光りに変える |
| `view/space.js` | 左:真上から見た道とバイク |
| `view/shots.js` | 右:今のショットと手札(記号の絵) |
| `view/screens.js` | タイトルと停止画面(停止画面はプレイの記録から描く) |
| `view/panel.js` | 調整パネルと、値の保存 |

## ルールの使い方(自動プレイなど)

```js
import { createGame, reserve, step, record } from './rules/game.js';
const S = createGame({ lanes: 5 }, myRng);   // rng は 0〜1 を返す関数。省くと Math.random
reserve(S, 0);                               // 手札の左を予約(もう一度で取り消し)
const events = step(S, 1 / 60);              // 時間を進める。起きた出来事が返る
if (S.over) console.log(record(S));          // 1回のプレイの記録
```

出来事:`cut`(ショットの切り替え。コンボ名、連鎖の名前、名前を出すか)、`speed`、`crash`、`end`。
