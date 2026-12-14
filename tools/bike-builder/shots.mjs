// ショット工房で .glb を読んだ画面を5方向 × 昼夜で撮り、Blender のトゥーンのレンダリングと
// 見本(old-render-2026.jpg)と並べた比較画像を作る。
//   node tools/bike-builder/shots.mjs            (先に build.py と render.py を回しておく)
// 出力:art/bike-01/out/shots/*.png と art/bike-01/out/compare.png
import { chromium } from 'playwright';
import { mkdirSync, existsSync, readFileSync } from 'node:fs';
import { startServer } from '../check/server.mjs';

const OUT = 'art/bike-01/out';
const VIEWS = [['front34', '斜め前'], ['side', '真横(左)'], ['back34', '斜め後ろ'], ['front', '真正面'], ['top', '真上']];
const TODS = [['day', '昼'], ['night', '夜']];
mkdirSync(`${OUT}/shots`, { recursive: true });

const exe = process.env.CHROMIUM_PATH;
const browser = await chromium.launch(exe ? { executablePath: exe } : {});
const server = await startServer('.');
const errors = [];
const ctx = await browser.newContext({ viewport: { width: 960, height: 720 }, deviceScaleFactor: 1 });
const page = await ctx.newPage();
page.on('pageerror', e => errors.push(String(e.stack || e)));
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });

for (const [tod] of TODS) {
  for (const [view] of VIEWS) {
    await page.goto(`${server.url}tools/shot-studio/index.html?model=glb&style=toon&tod=${tod}&view=${view}&still=1&cue=none&shot=side`);
    await page.waitForFunction(() => window.__glbReady === true, null, { timeout: 15000 });
    await page.waitForTimeout(400);
    await page.locator('#stage').screenshot({ path: `${OUT}/shots/${view}-${tod}.png` });
  }
}

// 比較の一覧を、HTML に並べて撮る
const info = JSON.parse(readFileSync(`${OUT}/build-info.json`, 'utf8'));
const img = p => existsSync(p) ? `<img src="${server.url}${p}">` : '<div class="none">なし</div>';
const rows = VIEWS.map(([v, label]) => `<tr><th>${label}</th>
  <td>${img(`${OUT}/render/${v}-day.png`)}</td>
  <td class="w">${img(`${OUT}/shots/${v}-day.png`)}</td>
  <td class="w">${img(`${OUT}/shots/${v}-night.png`)}</td></tr>`).join('');
const html = `<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8"><style>
body{margin:0;padding:16px;background:#fff;font:14px system-ui,"Yu Gothic UI","Noto Sans JP",sans-serif;color:#222;display:flex;gap:16px;align-items:flex-start}
table{border-collapse:collapse} th,td{padding:4px;vertical-align:middle} th{font-weight:600;text-align:left;white-space:nowrap}
thead th{text-align:center;font-size:13px}
td img{display:block;height:200px} td.w img{height:200px}
.side{width:300px} .side img{width:100%} h1{font-size:16px;margin:0 0 8px} p{margin:4px 0;font-size:12px;color:#555}
</style></head><body>
<div><h1>bike-01 1周目(見-a)</h1>
<table><thead><tr><th></th><th>Blender トゥーン(昼)</th><th>ショット工房 .glb(昼)</th><th>ショット工房 .glb(夜)</th></tr></thead><tbody>${rows}</tbody></table>
<p>三角形 ${info.triangles}  .glb ${(info.glb_bytes / 1024).toFixed(1)} KB  色は4色の仮の組</p></div>
<div class="side"><h1>見本(old-render-2026.jpg)</h1>${img('art/bike-01/old-render-2026.jpg')}
<h1 style="margin-top:12px">横の図から取った輪郭</h1>${img(`${OUT}/outlines-side.png`)}</div>
</body></html>`;
await page.setViewportSize({ width: 1500, height: 1200 });
await page.goto(server.url + 'art/bike-01/model.json');  // 工房の毎フレームの処理を止め、同じ場所(origin)の頁にしてから
await page.setContent(html);
await page.waitForLoadState('networkidle');
await page.screenshot({ path: `${OUT}/compare.png`, fullPage: true });

await browser.close();
await server.close();
if (errors.length) { console.log('エラー:', errors); process.exit(1); }
console.log(`撮りました:${OUT}/shots/ と ${OUT}/compare.png`);
