// 調整パネル。値はこの端末に保存し、次のゲームから効く。
import { DEFAULT_PARAMS, KNOBS } from '../data/tuning.js';
import { C } from '../data/colors.js';

const KEY = 'tsunagu_src';   // v4('tsunagu_p4')とは別に保存する

export function loadParams() {
  let P = { ...DEFAULT_PARAMS };
  try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s) P = { ...DEFAULT_PARAMS, ...s }; } catch (e) {}
  return P;
}
function save(P) { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {} }

// P は書き換えられる(同じ物を main.js が次のゲームに渡す)。
export function createPanel(panel, gear, P) {
  function render() {
    panel.innerHTML = `<h2 style="margin:0 0 8px;color:${C.accent}">調整</h2>` +
      KNOBS.map(o => `<div class="row"><label for="k_${o.k}">${o.name}</label><input type="range" id="k_${o.k}" min="${o.min}" max="${o.max}" step="${o.step}" value="${P[o.k]}"><span id="v_${o.k}">${P[o.k]}${o.u}</span></div>`).join('') +
      '<p>値はこの端末に保存され、次のゲームから効きます。ショットごとの長さは各カードの右上に出ています。</p><p id="pv"></p>' +
      '<button id="pclose">閉じる</button><button id="preset">初期値に戻す</button><button id="pcopy">値をコピー</button>';
    KNOBS.forEach(o => {
      const el = document.getElementById('k_' + o.k);
      el.addEventListener('input', () => { P[o.k] = +el.value; document.getElementById('v_' + o.k).textContent = P[o.k] + o.u; save(P); });
    });
    document.getElementById('pclose').onclick = () => { panel.style.display = 'none'; };
    document.getElementById('preset').onclick = () => { Object.assign(P, DEFAULT_PARAMS); save(P); render(); };
    document.getElementById('pcopy').onclick = () => {
      const t = 'src / ' + KNOBS.map(o => o.name + ' ' + P[o.k] + o.u).join(' / ');
      document.getElementById('pv').textContent = t;
      try { navigator.clipboard.writeText(t).catch(() => {}); } catch (e) {}
    };
  }
  gear.addEventListener('pointerdown', e => { e.stopPropagation(); render(); panel.style.display = 'block'; });
  panel.addEventListener('pointerdown', e => e.stopPropagation());
  return { isOpen: () => panel.style.display === 'block' };
}
