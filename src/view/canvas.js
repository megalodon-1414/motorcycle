// 描画の土台:キャンバス、画面の大きさ、文字、配置。
export function createCanvas(cv) {
  const g = { cv, cx: cv.getContext('2d'), W: 0, H: 0 };
  g.resize = () => {
    const r = window.devicePixelRatio || 1;
    g.W = innerWidth; g.H = innerHeight;
    cv.width = g.W * r; cv.height = g.H * r;
    g.cx.setTransform(r, 0, 0, r, 0, 0);
  };
  g.font = (px, w) => { g.cx.font = (w || 500) + ' ' + px + 'px system-ui,"Hiragino Sans","Noto Sans JP",sans-serif'; };
  g.rrect = (x, y, w, h, r) => {
    const cx = g.cx; cx.beginPath();
    if (cx.roundRect) cx.roundRect(x, y, w, h, r); else cx.rect(x, y, w, h);
  };
  addEventListener('resize', g.resize);
  g.resize();
  return g;
}

// 画面の配置:左半分が空間、右半分が映像(上に今のショット、下に手札2枚)。
export function layout(g) {
  const { W, H } = g;
  const sw = W / 2, vx = W / 2, pad = Math.max(8, W * 0.012);
  return { sw, vx, vw: W / 2, pad, nowY: pad, nowH: H * 0.42 - pad, handY: H * 0.47, handH: H * 0.53 - pad };
}
