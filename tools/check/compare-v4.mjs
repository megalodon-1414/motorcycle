// src/rules/ が灰色の箱 v4 と同じ動きをするかを比べる(①-a の確かめ用)。
// 実行:npm run compare-v4
//
// v4 のページをブラウザで開き、中のルール(update と tap)を直接呼ぶ。
// 同じ種の乱数、同じ操作、同じ時間の刻み(ばらつきあり)を src/rules/ にも与えて、
// 1回のプレイの記録(時刻、ショット、コンボか、連鎖、位置、衝突)が完全に一致するかを見る。
// 仕様を変えたあとは一致しなくなるのが正しいので、npm run check には入れていない。
import { chromium } from 'playwright';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { createGame, reserve, step } from '../../src/rules/game.js';

const SEEDS = Number(process.env.SEEDS || 300);
const MAX_FRAMES = 4000;
const PARAM_SETS = [
  {},                                               // 初期値
  { durMul: 0.7, spdMul: 1.4, lanes: 3, ev: 0.4 },  // 変えた値
];

// 種から決まる乱数(mulberry32)。ブラウザにも同じ文字列で渡す。
const MULBERRY = `(seed)=>{let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}`;
const mulberry = eval(MULBERRY);

// 操作と時間の刻みを決める(ゲームの乱数とは別の種)。
// 奇数の種:気まぐれに押す(取り消しもある。早く途切れやすい)。
// 偶数の種:予約が空のときだけ押す(長く走り続ける)。
function script(seed) {
  const r = mulberry(seed * 7919 + 13), ops = [];
  for (let k = 0; k < MAX_FRAMES; k++) {
    const dt = Math.round((0.008 + r() * 0.042) * 1e6) / 1e6;
    const tap = r() < 0.05 ? (r() < 0.5 ? 0 : 1) : -1;
    ops.push([dt, tap]);
  }
  return ops;
}

const norm = l => ({ t: l.t, id: l.id, combo: !!l.combo, crash: !!l.crash, x: l.x, y: l.y, chain: l.chain });

const careful = seed => seed % 2 === 0;

function runSrc(params, seed, ops) {
  const S = createGame(params, mulberry(seed));
  for (const [dt, tap] of ops) {
    if (tap >= 0 && (!careful(seed) || S.res < 0)) reserve(S, tap);
    step(S, dt);
    if (S.over) break;
  }
  return { end: S.end, t: S.t, y: S.y, maxChain: S.maxChain, found: S.found, path: S.path.length, log: S.log.map(norm) };
}

// ---- v4 をブラウザで開く ----
function findChromium() {
  if (process.env.CHROMIUM_PATH) return process.env.CHROMIUM_PATH;
  try { if (existsSync(chromium.executablePath())) return null; } catch {}
  for (const root of ['/opt/pw-browsers', `${process.env.HOME || ''}/.cache/ms-playwright`]) {
    if (!existsSync(root)) continue;
    for (const d of readdirSync(root).filter(n => n.startsWith('chromium')).sort().reverse())
      for (const sub of ['chrome-linux64/chrome', 'chrome-linux/chrome']) { const f = `${root}/${d}/${sub}`; if (existsSync(f)) return f; }
  }
  return null;
}
let html = readFileSync('prototypes/graybox-v4/index.html', 'utf8');
const hook = 'requestAnimationFrame(loop);\n}';
if (!html.includes(hook)) throw new Error('v4 の終わりの形が想定と違います');
html = html.replace(hook, 'requestAnimationFrame(loop);\nwindow.__v4={newGame,tap,update,get:()=>S,mode:()=>mode,setP:o=>{P={...DEF,...o};}};\n}');

const exe = findChromium();
const browser = await chromium.launch(exe ? { executablePath: exe } : {});
const page = await browser.newPage({ viewport: { width: 844, height: 390 } });
await page.addInitScript(() => { window.requestAnimationFrame = () => 0; });   // 本物のループは止める
await page.setContent(html);

let total = 0, bad = 0, crashes = 0, ends = 0, cuts = 0, combos = 0;
for (const params of PARAM_SETS) {
  for (let seed = 1; seed <= SEEDS; seed++) {
    const ops = script(seed);
    const v4 = await page.evaluate(({ params, seed, ops, MULBERRY, careful }) => {
      const api = window.__v4;
      api.setP(params);
      Math.random = eval(MULBERRY)(seed);
      api.newGame();
      for (const [dt, tap] of ops) {
        if (tap >= 0 && (!careful || api.get().res < 0)) api.tap(tap);
        api.update(dt);
        if (api.mode() === 'over') break;
      }
      const S = api.get();
      return { end: S.end, t: S.t, y: S.y, maxChain: S.maxChain, found: S.found, path: S.path.length,
        log: S.log.map(l => ({ t: l.t, id: l.id, combo: !!l.combo, crash: !!l.crash, x: l.x, y: l.y, chain: l.chain })) };
    }, { params, seed, ops, MULBERRY, careful: careful(seed) });
    const src = runSrc(params, seed, ops);
    total++;
    const a = JSON.stringify(v4), b = JSON.stringify(src);
    if (a !== b) {
      bad++;
      if (bad <= 3) {
        console.log(`不一致 params=${JSON.stringify(params)} seed=${seed}`);
        const i = v4.log.findIndex((l, k) => JSON.stringify(l) !== JSON.stringify(src.log[k]));
        console.log('  v4 :', JSON.stringify(i >= 0 ? v4.log[i] : { end: v4.end, t: v4.t, y: v4.y }));
        console.log('  src:', JSON.stringify(i >= 0 ? src.log[i] : { end: src.end, t: src.t, y: src.y }));
      }
    }
    crashes += src.log.filter(l => l.crash).length;
    cuts += src.log.filter(l => !l.crash).length;
    combos += src.log.filter(l => l.combo).length;
    if (src.end) ends++;
  }
}
await browser.close();
console.log(`${total} 回のプレイを比べた:一致 ${total - bad}、不一致 ${bad}(ショット ${cuts} 回、コンボ ${combos} 回、衝突 ${crashes} 回、途切れて終わり ${ends} 回を含む)`);
process.exit(bad ? 1 : 0);
