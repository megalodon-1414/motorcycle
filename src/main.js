// 入口:ループ、入力、画面の切り替え。
// ルール(rules/)に実時間の dt を渡し、返ってきた出来事を演出(view/effects.js)に変えて描く。
import { createGame, reserve, step, record } from './rules/game.js';
import { C } from './data/colors.js';
import { createCanvas, layout } from './view/canvas.js';
import { createEffects, applyEvents, tickEffects } from './view/effects.js';
import { drawSpace } from './view/space.js';
import { drawVideo } from './view/shots.js';
import { drawTitle, drawOver } from './view/screens.js';
import { loadParams, createPanel } from './view/panel.js';

const MAX_DT = 0.05;   // 1コマで進める時間の上限(秒)

const g = createCanvas(document.getElementById('c'));
const gear = document.getElementById('gear');
const P = loadParams();
const panel = createPanel(document.getElementById('panel'), gear, P);

let S = null, V = null, rec = null, mode = 'title', overT = 0;

function newGame() {
  S = createGame(P);
  V = createEffects();
  rec = null;
  mode = 'play';
}

function update(dt) {
  if (mode !== 'play') return;
  const events = step(S, dt);
  applyEvents(V, events);
  if (S.over) { rec = record(S); mode = 'over'; overT = 0; return; }
  tickEffects(V, dt);
}

function draw() {
  if (mode === 'title') { drawTitle(g); return; }
  const L = layout(g);
  drawSpace(g, S, V, L); drawVideo(g, S, V, L);
  g.cx.fillStyle = C.divider; g.cx.fillRect(L.sw - 1, 0, 2, g.H);
  if (mode === 'over') drawOver(g, rec, overT);
}

// ---- 入力 ----
const tap = i => { if (mode === 'play') reserve(S, i); };
g.cv.addEventListener('pointerdown', e => {
  e.preventDefault();
  if (mode === 'title') { newGame(); return; }
  if (mode === 'over') { if (overT > 0.8) newGame(); return; }
  const L = layout(g);
  if (e.clientX > L.vx && e.clientY > L.handY - L.pad) tap(e.clientX < L.vx + L.vw / 2 ? 0 : 1);
});
addEventListener('keydown', e => {
  if (panel.isOpen()) return;
  if (mode !== 'play') { if (e.key === ' ' || e.key === 'Enter') { if (mode === 'title' || overT > 0.8) newGame(); } return; }
  if (['1', 'f', 'F', 'ArrowLeft'].includes(e.key)) tap(0);
  if (['2', 'j', 'J', 'ArrowRight'].includes(e.key)) tap(1);
});

// ---- ループ ----
let last = performance.now();
function loop(now) {
  const dt = Math.min(MAX_DT, (now - last) / 1000); last = now;
  if (mode === 'over') overT += dt;
  gear.style.display = mode === 'play' ? 'none' : 'block';
  if (!panel.isOpen()) update(dt);
  draw(); requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
