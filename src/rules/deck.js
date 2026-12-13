// 山札から1枚引く(重みつき)。乱数は rng() で外から渡す。
import { CARDS, DECK_GROUPS, DECK_WEIGHTS, CAR_WEIGHT_PACING } from '../data/cards.js';

const pick = (rng, a) => a[Math.floor(rng() * a.length)];

export function deal(S) {
  const pacing = !!S.pace;
  const w = [
    ['cam', DECK_WEIGHTS.cam],
    ['lane', DECK_WEIGHTS.lane],
    ['ev_car', S.params.ev],
    ['ev_pace', pacing ? 0 : DECK_WEIGHTS.ev_pace],
    ['car', pacing ? CAR_WEIGHT_PACING : DECK_WEIGHTS.car],
    ['ins', DECK_WEIGHTS.ins],
    ['scene', DECK_WEIGHTS.scene],
  ];
  let r = S.rng() * w.reduce((s, x) => s + x[1], 0), k = 'cam';
  for (const [n, v] of w) { if (r < v) { k = n; break; } r -= v; }
  return DECK_GROUPS[k] ? pick(S.rng, DECK_GROUPS[k]) : k;
}

// 車が現れたのに手札にすり抜けが無いときに配る、安全な方向のすり抜け。
export function safeLaneCard(S) {
  const l = Math.round(S.x), pl = S.pace ? S.pace.lane : -9;
  const ok = ['lane_R', 'lane_L'].filter(id => {
    const t = l + CARDS[id].dir;
    return t >= 0 && t <= S.params.lanes - 1 && t !== pl;
  });
  return ok.length ? pick(S.rng, ok) : pick(S.rng, ['lane_R', 'lane_L']);
}

export { pick };
