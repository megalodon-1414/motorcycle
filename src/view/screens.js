// タイトルと停止画面。停止画面はプレイの記録(rules/game.js の record)から描く。
import { RELS, CHAIN_NAMES } from '../data/cards.js';
import { C } from '../data/colors.js';

export function drawTitle(g) {
  const { cx, W, H } = g;
  cx.fillStyle = C.bg; cx.fillRect(0, 0, W, H);
  g.font(Math.max(22, H * 0.07), 800); cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillStyle = C.accent;
  cx.fillText('繋ぐ', W / 2, H * 0.42);
  g.font(Math.max(14, H * 0.035), 500); cx.fillStyle = C.textSub; cx.fillText('タップでスタート', W / 2, H * 0.58);
  g.font(Math.max(11, H * 0.024), 400); cx.fillStyle = C.textOff; cx.fillText('灰色の箱 v4(src 版) ・ 横向きで遊んでください', W / 2, H * 0.68);
}

// rec:record(S) の結果。overT:停止してからの秒数。
export function drawOver(g, rec, overT) {
  const { cx, W, H } = g;
  cx.fillStyle = C.overShade; cx.fillRect(0, 0, W, H);
  const p = Math.max(12, W * 0.02);
  g.font(Math.max(20, H * 0.06), 800); cx.textAlign = 'left'; cx.textBaseline = 'top'; cx.fillStyle = C.accent;
  cx.fillText(rec.end, p, p);
  g.font(Math.max(14, H * 0.04), 700); cx.fillStyle = C.text;
  cx.fillText('走った距離 ' + Math.floor(rec.distance * 5) + ' m', p, p + H * 0.1);
  cx.fillText('最長コンボ ' + rec.maxChain, p, p + H * 0.17);
  g.font(Math.max(12, H * 0.03), 600); cx.fillStyle = C.textDim; cx.fillText('見つけた繋がり', p, p + H * 0.28);
  let yy = p + H * 0.34; g.font(Math.max(12, H * 0.028), 500);
  const keys = Object.keys(rec.found);
  if (!keys.length) { cx.fillStyle = C.textOff; cx.fillText('なし', p, yy); yy += H * 0.048; }
  for (const k of keys) { cx.fillStyle = C.text; cx.fillText(k + ' ×' + rec.found[k], p, yy); yy += H * 0.048; }
  const all = [...new Set(RELS.map(r => r.name)), 'マッチカット', 'クロスカッティング', ...Object.values(CHAIN_NAMES)];
  const miss = all.find(nm => !rec.found[nm]);
  if (miss) { cx.fillStyle = C.textMute; cx.fillText('惜しかった:' + miss, p, yy + H * 0.02); }
  // 通ってきた道(コンボと衝突の印つき)
  const mx = W * 0.55, my = p, mw = W * 0.4, mh = H - p * 2;
  cx.fillStyle = C.panelBg; cx.fillRect(mx, my, mw, mh);
  const path = rec.path, lanes = rec.params.lanes;
  if (path.length > 1) {
    const maxY = path[path.length - 1].y || 1, sc = (mh - 20) / maxY;
    const c0 = (lanes - 1) / 2, X = x => mx + mw / 2 + (x - c0) * mw * 0.8 / lanes, Y = y => my + mh - 10 - y * sc;
    cx.strokeStyle = C.road; cx.lineWidth = mw * 0.8; cx.beginPath(); cx.moveTo(X(c0), Y(0)); cx.lineTo(X(c0), Y(maxY)); cx.stroke();
    cx.strokeStyle = C.ink; cx.lineWidth = 2; cx.beginPath();
    path.forEach((q, i) => i ? cx.lineTo(X(q.x), Y(q.y)) : cx.moveTo(X(q.x), Y(q.y))); cx.stroke();
    for (const l of rec.entries) {
      if (l.combo || l.crash) {
        cx.beginPath(); cx.arc(X(l.x), Y(l.y), l.combo ? 4 + Math.min(6, l.chain) : 5, 0, 7);
        cx.fillStyle = l.combo ? C.accent : C.danger; cx.fill();
      }
    }
  }
  g.font(Math.max(11, H * 0.026), 500); cx.fillStyle = C.textFaint; cx.textAlign = 'left'; cx.textBaseline = 'bottom';
  cx.fillText(overT > 0.8 ? 'タップでもう一度' : '', p, H - p);
}
