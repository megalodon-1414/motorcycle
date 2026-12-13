// 左半分:真上から見た道とバイク。
import { CARDS } from '../data/cards.js';
import { C } from '../data/colors.js';
import { LANE_T, MAX_LEVEL } from '../data/tuning.js';

function carRect(cx, X, Y, lw, col) {
  const w = lw * 0.58, h = lw * 1.0;
  cx.fillStyle = col; cx.fillRect(X - w / 2, Y - h / 2, w, h);
  cx.fillStyle = C.carGlass; cx.fillRect(X - w / 2 + 3, Y - h / 2 + h * 0.18, w - 6, h * 0.22);
}

export function drawSpace(g, S, V, L) {
  const { cx, H } = g;
  cx.save(); cx.beginPath(); cx.rect(0, 0, L.sw, H); cx.clip();
  cx.fillStyle = C.roadside; cx.fillRect(0, 0, L.sw, H);
  const n = S.params.lanes, lw = Math.min(L.sw / (n + 1.6), H / 10), rx0 = L.sw / 2 - n / 2 * lw, carSY = H * 0.82;
  const lx = x => rx0 + (x + 0.5) * lw, sy = y => carSY - (y - S.y) * lw;
  // 道の外の印(流れて速さを伝える)
  cx.fillStyle = C.shoulderMark;
  const step = 1.6, off = S.y % step;
  for (let k = -2; k < H / lw / step + 2; k++) {
    const Y = carSY - (k * step - off) * lw;
    cx.fillRect(rx0 - lw * 0.55, Y, lw * 0.12, lw * 0.4);
    cx.fillRect(rx0 + n * lw + lw * 0.43, Y, lw * 0.12, lw * 0.4);
  }
  cx.fillStyle = C.road; cx.fillRect(rx0, 0, lw * n, H);
  cx.strokeStyle = C.laneDash; cx.lineWidth = 2; cx.setLineDash([lw * 0.4, lw * 0.4]); cx.lineDashOffset = -(S.y * lw) % (lw * 0.8);
  for (let b = 0.5; b < n - 1; b++) { cx.beginPath(); cx.moveTo(lx(b), 0); cx.lineTo(lx(b), H); cx.stroke(); }
  cx.setLineDash([]);
  cx.strokeStyle = C.edgeLine; cx.lineWidth = 4;
  for (const b of [-0.5, n - 0.5]) { cx.beginPath(); cx.moveTo(lx(b), 0); cx.lineTo(lx(b), H); cx.stroke(); }
  // 前の車(画面の上にまだ見えない車は矢印で知らせる)
  for (const o of S.cars) {
    const X = lx(o.lane), Y = sy(o.y), h = lw;
    if (Y < -h) {
      cx.fillStyle = C.warn; cx.beginPath(); cx.moveTo(X, 6); cx.lineTo(X - 8, 18); cx.lineTo(X + 8, 18); cx.closePath(); cx.fill();
      continue;
    }
    if (Y > H + h) continue;
    carRect(cx, X, Y, lw, o.hit ? C.carHit : C.carFront);
  }
  // 隣を走る車
  if (S.pace) {
    const pc = S.pace;
    carRect(cx, lx(pc.lane), carSY - pc.off * lw, lw, pc.hit ? C.carHit : C.carPace);
    // 隣の車が映っているショットのとき、枠で示す
    if (CARDS[S.curId].subj === 'car') {
      cx.strokeStyle = C.carPace; cx.lineWidth = 2;
      cx.strokeRect(lx(pc.lane) - lw * 0.45, carSY - pc.off * lw - lw * 0.65, lw * 0.9, lw * 1.3);
    }
  }
  // バイク(車線を移るときに傾く)
  const lean = S.laneT < LANE_T ? (S.laneTo - S.laneFrom) * Math.sin(Math.PI * S.laneT / LANE_T) : 0;
  cx.save(); cx.translate(lx(S.x), carSY); cx.rotate(lean * 0.4);
  const bw = lw * 0.2, bh = lw * 0.75;
  cx.fillStyle = C.accent; g.rrect(-bw / 2, -bh / 2, bw, bh, bw / 2); cx.fill();
  cx.fillStyle = C.bikeDark; cx.beginPath(); cx.arc(0, bh * 0.05, bw * 0.75, 0, 7); cx.fill();
  cx.fillStyle = C.accent; cx.fillRect(-bw * 1.3, -bh * 0.28, bw * 2.6, 3); cx.restore();
  if (S.tunnel) { cx.fillStyle = C.tunnelShade; cx.fillRect(0, 0, L.sw, H); }
  // 速度、距離、コンボ
  const p = L.pad; g.font(Math.max(12, H * 0.028), 700); cx.textAlign = 'left'; cx.textBaseline = 'top';
  cx.fillStyle = C.text; cx.fillText('速度', p, p);
  const q = Math.max(10, L.sw * 0.035);
  for (let i = 1; i <= MAX_LEVEL; i++) { cx.fillStyle = i <= S.level ? C.accent : C.meterOff; cx.fillRect(p + i * (q + 4) + q * 0.6, p, q, q); }
  g.font(Math.max(12, H * 0.026), 500); cx.fillStyle = C.textSub; cx.fillText(Math.floor(S.y * 5) + ' m', p, p + q + 8);
  if (S.chain > 0) {
    g.font(Math.max(18, H * 0.05), 800); cx.textAlign = 'right'; cx.fillStyle = C.accent;
    cx.fillText('COMBO ×' + S.chain, L.sw - p, p);
  }
  // 浮かぶ文字
  cx.textAlign = 'center';
  V.notes.forEach((nn, i) => {
    cx.globalAlpha = Math.max(0, 1 - nn.t / 1.6);
    g.font(nn.big ? Math.max(16, H * 0.045) : Math.max(12, H * 0.03), 800);
    cx.fillStyle = nn.color; cx.fillText(nn.text, L.sw / 2, H * 0.36 - nn.t * 30 - i * H * 0.06);
  });
  cx.globalAlpha = 1; cx.restore();
}
