// 右半分:今のショットと手札2枚(灰色の箱用の記号で描く)。
import { CARDS } from '../data/cards.js';
import { C } from '../data/colors.js';
import { cardLen } from '../rules/game.js';

// ショットの絵。hl:マッチカットが成立したとき、形を橙色で光らせる。
function icon(g, id, X, Y, s, hl) {
  const { cx } = g, c = CARDS[id];
  cx.strokeStyle = C.ink; cx.fillStyle = C.ink; cx.lineWidth = Math.max(3, s * 0.09); cx.lineCap = 'round'; cx.lineJoin = 'round';
  const miniBike = (x, y, k) => { cx.fillStyle = C.accent; g.rrect(x - k * 0.12, y - k * 0.4, k * 0.24, k * 0.8, k * 0.1); cx.fill(); cx.fillStyle = C.ink; };
  const miniCar = (x, y, k, col) => { cx.fillStyle = col; cx.fillRect(x - k * 0.3, y - k * 0.45, k * 0.6, k * 0.9); cx.fillStyle = C.ink; };
  const camAt = (x, y, ang) => {
    cx.save(); cx.translate(x, y); cx.rotate(ang); cx.fillRect(-s * 0.18, -s * 0.12, s * 0.26, s * 0.24);
    cx.beginPath(); cx.moveTo(s * 0.08, 0); cx.lineTo(s * 0.24, -s * 0.12); cx.lineTo(s * 0.24, s * 0.12); cx.closePath(); cx.fill(); cx.restore();
  };
  const face = (x, y, col) => {
    cx.strokeStyle = col; cx.fillStyle = col; cx.beginPath(); cx.arc(x, y, s * 0.6, 0, 7); cx.stroke();
    cx.beginPath(); cx.arc(x - s * 0.22, y - s * 0.1, s * 0.07, 0, 7); cx.arc(x + s * 0.22, y - s * 0.1, s * 0.07, 0, 7); cx.fill();
    cx.beginPath(); cx.moveTo(x - s * 0.2, y + s * 0.25); cx.lineTo(x + s * 0.2, y + s * 0.25); cx.stroke();
  };
  const circ = hl ? C.accent : C.ink;
  switch (id) {
    case 'cam_face': face(X, Y, C.ink); return;
    case 'car_face': face(X, Y, C.carPace); return;
    case 'car_cam': miniBike(X - s * 0.5, Y + s * 0.1, s * 0.8); miniCar(X + s * 0.3, Y, s, C.carPace); camAt(X + s * 1.0, Y, Math.PI); return;
    case 'ev_car':
      miniBike(X, Y + s * 0.5, s * 0.8); miniCar(X, Y - s * 0.4, s, C.carFront);
      g.font(Math.max(14, s * 0.6), 900); cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillStyle = C.warn; cx.fillText('!', X + s * 0.65, Y - s * 0.4); return;
    case 'ev_pace': miniBike(X - s * 0.3, Y, s); miniCar(X + s * 0.35, Y, s, C.carPace); return;
    case 'ins_throttle':
      cx.fillRect(X - s * 0.9, Y - s * 0.15, s * 1.2, s * 0.3); cx.beginPath(); cx.arc(X + s * 0.5, Y, s * 0.35, -2.4, 2.4); cx.stroke();
      cx.beginPath(); cx.moveTo(X + s * 0.5, Y - s * 0.75); cx.lineTo(X + s * 0.75, Y - s * 0.45); cx.lineTo(X + s * 0.25, Y - s * 0.45); cx.closePath(); cx.fillStyle = C.accent; cx.fill(); return;
    case 'ins_brake': cx.fillRect(X - s * 0.9, Y - s * 0.15, s * 1.2, s * 0.3); cx.beginPath(); cx.moveTo(X - s * 0.6, Y - s * 0.3); cx.lineTo(X + s * 0.6, Y - s * 0.6); cx.stroke(); return;
    case 'ins_meter':
      cx.strokeStyle = circ; cx.beginPath(); cx.arc(X, Y, s * 0.75, 0, 7); cx.stroke(); cx.strokeStyle = C.ink;
      cx.beginPath(); cx.moveTo(X, Y); cx.lineTo(X + s * 0.45, Y - s * 0.4); cx.stroke(); return;
    case 'ins_wheel':
      cx.strokeStyle = circ; cx.beginPath(); cx.arc(X, Y, s * 0.75, 0, 7); cx.stroke(); cx.strokeStyle = C.ink;
      for (let a = 0; a < 6; a++) { cx.beginPath(); cx.moveTo(X, Y); cx.lineTo(X + Math.cos(a) * s * 0.7, Y + Math.sin(a) * s * 0.7); cx.stroke(); } return;
    case 'sc_sun':
      cx.fillStyle = circ; cx.beginPath(); cx.arc(X, Y + s * 0.3, s * 0.6, Math.PI, 0); cx.fill();
      cx.beginPath(); cx.moveTo(X - s * 1.1, Y + s * 0.3); cx.lineTo(X + s * 1.1, Y + s * 0.3); cx.stroke(); return;
    case 'sc_sign': cx.strokeRect(X - s * 0.6, Y - s * 0.8, s * 1.2, s * 0.8); cx.beginPath(); cx.moveTo(X, Y); cx.lineTo(X, Y + s * 0.9); cx.stroke(); return;
    case 'sc_tunnel':
      cx.beginPath(); cx.moveTo(X - s * 0.9, Y + s * 0.7); cx.lineTo(X - s * 0.9, Y - s * 0.1); cx.arc(X, Y - s * 0.1, s * 0.9, Math.PI, 0); cx.lineTo(X + s * 0.9, Y + s * 0.7); cx.stroke();
      cx.fillStyle = C.tunnelHole; cx.beginPath(); cx.moveTo(X - s * 0.55, Y + s * 0.7); cx.lineTo(X - s * 0.55, Y - s * 0.05); cx.arc(X, Y - s * 0.05, s * 0.55, Math.PI, 0); cx.lineTo(X + s * 0.55, Y + s * 0.7); cx.fill(); return;
  }
  if (c.kind === 'cam') {
    miniBike(X, Y, s);
    if (c.cam === 'back') camAt(X, Y + s * 0.85, -Math.PI / 2);
    if (c.cam === 'front') camAt(X, Y - s * 0.85, Math.PI / 2);
    if (c.cam === 'side') camAt(X + s * 0.75, Y, Math.PI);
    if (c.cam === 'air') { camAt(X - s * 0.7, Y - s * 0.7, Math.PI / 4); cx.setLineDash([4, 4]); cx.beginPath(); cx.arc(X, Y, s * 0.55, 0, 7); cx.stroke(); cx.setLineDash([]); }
    return;
  }
  if (c.kind === 'lane') {
    const d = c.dir; miniBike(X - d * s * 0.55, Y + s * 0.35, s * 0.8);
    cx.beginPath(); cx.moveTo(X - d * s * 0.55, Y - s * 0.1); cx.bezierCurveTo(X - d * s * 0.55, Y - s * 0.5, X + d * s * 0.55, Y - s * 0.3, X + d * s * 0.55, Y - s * 0.75); cx.stroke();
    cx.beginPath(); cx.moveTo(X + d * s * 0.55, Y - s * 0.95); cx.lineTo(X + d * s * 0.55 - s * 0.16, Y - s * 0.68); cx.lineTo(X + d * s * 0.55 + s * 0.16, Y - s * 0.68); cx.closePath(); cx.fill();
    cx.fillStyle = C.laneCar; cx.fillRect(X - d * s * 0.55 - s * 0.2, Y - s * 0.9, s * 0.4, s * 0.6);
  }
}

// 1枚の枠(今のショット、または手札)。
function frame(g, S, x, y, w, h, id, tag, opts) {
  const { cx } = g;
  cx.fillStyle = C.panelBg; cx.fillRect(x, y, w, h);
  cx.strokeStyle = opts.border || C.frameLine; cx.lineWidth = opts.border ? 5 : 2; cx.strokeRect(x + 1, y + 1, w - 2, h - 2);
  g.font(Math.max(11, h * 0.075), 700); cx.textAlign = 'left'; cx.textBaseline = 'top'; cx.fillStyle = opts.tagColor || C.textMute; cx.fillText(tag, x + 10, y + 8);
  g.font(Math.max(10, h * 0.06), 500); cx.textAlign = 'right'; cx.fillStyle = C.textFaint; cx.fillText(cardLen(S.params, id).toFixed(1) + '秒', x + w - 10, y + 8);
  icon(g, id, x + w / 2, y + h * 0.45, Math.min(w, h) * 0.24, opts.hl);
  g.font(Math.max(13, Math.min(h * 0.085, w * 0.09)), 700); cx.textAlign = 'center'; cx.textBaseline = 'bottom'; cx.fillStyle = C.text;
  cx.fillText(CARDS[id].label, x + w / 2, y + h - 12);
}

export function drawVideo(g, S, V, L) {
  const { cx, H } = g;
  cx.fillStyle = C.bg; cx.fillRect(L.vx, 0, L.vw, H);
  const p = L.pad, x = L.vx + p, w = L.vw - p * 2;
  const left = S.curDur - S.curT, warn = S.res < 0 && left < 1.6;
  const blink = warn && Math.floor(S.t * 6) % 2 === 0;
  const hlNow = V.flash && V.flash.c === C.accent && CARDS[S.curId].shape;
  frame(g, S, x, L.nowY, w, L.nowH, S.curId, '今', { border: V.flash ? V.flash.c : (blink ? C.danger : null), hl: hlNow });
  const pr = Math.min(1, S.curT / S.curDur);
  cx.fillStyle = C.progressBg; cx.fillRect(x, L.nowY + L.nowH - 5, w, 5);
  cx.fillStyle = warn ? C.danger : C.accent; cx.fillRect(x, L.nowY + L.nowH - 5, w * pr, 5);
  const bw = (w - p) / 2;
  S.hand.forEach((id, i) => {
    const on = S.res === i;
    frame(g, S, x + i * (bw + p), L.handY, bw, L.handH, id, on ? '次に繋ぐ' : '手札', { border: on ? C.accent : null, tagColor: on ? C.accent : C.textMute });
  });
}
