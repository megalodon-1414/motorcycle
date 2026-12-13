// ルールの計算。画面・保存・時計には触らない。
// 時間は step(S, dt) で外から渡し、乱数は createGame の rng で外から渡す。
// 種を固定した rng を渡せば、同じ操作で同じ展開になる(自動プレイ用)。
//
// 使い方:
//   const S = createGame(params, rng);
//   reserve(S, 0);                 // 手札の左を予約(もう一度で取り消し)
//   const events = step(S, dt);    // 時間を進める。起きた出来事が返る
//   if (S.over) record(S);         // 1回のプレイの記録
import { CARDS, ALWAYS_NAME, CHAIN_NAMES, FIRST_CARD } from '../data/cards.js';
import {
  DEFAULT_PARAMS, FWD0, MAX_LEVEL, START_LEVEL, LANE_T, PACE_LIFE, PATH_STEP,
  EV_CAR_SPEED, EV_CAR_AFTER, HIT_LANE, HIT_Y, RAIL_OVER,
} from '../data/tuning.js';
import { deal, safeLaneCard } from './deck.js';
import { judge } from './judge.js';

// 速度段ごとの前進(車線/秒)。
export const fwd = (S, l) => FWD0[Math.max(1, l)] * S.params.spdMul;

// ショットの実際の長さ(秒)。
export const cardLen = (params, id) => CARDS[id].len * params.durMul;

export function createGame(params = DEFAULT_PARAMS, rng = Math.random) {
  const P = { ...DEFAULT_PARAMS, ...params };
  const S = {
    params: P, rng,
    t: 0, level: START_LEVEL, x: (P.lanes - 1) / 2, y: 0, laneFrom: 0, laneTo: 0, laneT: 9,
    curId: '', curT: 0, curDur: 0, hand: [], res: -1, cars: [], pace: null,
    chain: 0, maxChain: 0, found: {}, seen: {}, tunnel: 0,
    log: [], path: [], pathT: 0,
    over: false, end: '',
    events: [],
  };
  S.laneFrom = S.laneTo = S.x;
  S.hand = [deal(S), deal(S)];
  startCard(S, FIRST_CARD, false);
  S.events = [];
  return S;
}

// 手札 i を予約する。同じ札をもう一度選ぶと取り消し。
export function reserve(S, i) {
  if (S.over) return;
  S.res = S.res === i ? -1 : i;
}

// 時間を dt 秒進める。起きた出来事の配列を返す。
//   {type:'cut', id, combo, milestone, named}  ショットが切り替わった(combo はコンボ名か null)
//   {type:'speed', up}                         速度が変わった
//   {type:'crash', why}                        ぶつかった
//   {type:'end', why}                          フィルムが途切れた(S.over が true になる)
export function step(S, dt) {
  S.events = [];
  if (S.over) return S.events;
  S.t += dt; S.curT += dt;
  if (S.curT >= S.curDur) {
    if (S.res < 0) { gameOver(S, 'フィルムが途切れた'); return S.events; }
    playReserved(S);
  }
  const v = fwd(S, S.level);
  S.y += v * dt;
  if (S.laneT < LANE_T) {
    S.laneT += dt; const p = Math.min(1, S.laneT / LANE_T), e = p * p * (3 - 2 * p);
    S.x = S.laneFrom + (S.laneTo - S.laneFrom) * e;
    const maxX = S.params.lanes - 1;
    if (S.x < -RAIL_OVER || S.x > maxX + RAIL_OVER) {
      S.x = Math.max(0, Math.min(maxX, S.x)); S.laneTo = S.x; S.laneT = LANE_T; crash(S, 'ガードレール');
    }
  }
  // 前の車
  for (const o of S.cars) {
    o.y += o.v * dt;
    if (!o.hit && Math.abs(o.y - S.y) < HIT_Y && Math.abs(o.lane - S.x) < HIT_LANE) { o.hit = true; crash(S, '衝突'); }
  }
  S.cars = S.cars.filter(o => o.y > S.y - 8);
  // 隣を走る車:しばらく並走して、やがて後ろへ離れる
  if (S.pace) {
    const pc = S.pace; pc.life -= dt;
    if (pc.life < 0) pc.off -= v * 0.5 * dt;
    if (!pc.hit && Math.abs(pc.off) < HIT_Y && Math.abs(pc.lane - S.x) < HIT_LANE) { pc.hit = true; crash(S, '隣の車に接触'); }
    if (pc.off < -8) S.pace = null;
  }
  S.pathT += dt; if (S.pathT > PATH_STEP) { S.pathT = 0; S.path.push({ x: S.x, y: S.y }); }
  return S.events;
}

// 1回のプレイの記録(docs/spec/rules.md の「終わりとご褒美」)。
// entries:1行に1つ。ショットの切り替え {t, id, combo, chain, x, y} と、衝突 {t, id:'crash', crash:true, why, x, y}。
export function record(S) {
  return {
    params: { ...S.params },
    end: S.end,
    time: S.t,
    distance: S.y,
    maxChain: S.maxChain,
    found: { ...S.found },
    entries: S.log.map(e => ({ ...e })),
    path: S.path.map(q => ({ ...q })),
  };
}

// ---- 内部 ----

function startCard(S, id, judgeIt) {
  const prev = S.curId, c = CARDS[id], P = S.params;
  let combo = null;
  if (judgeIt) {
    combo = judge(prev, id, !!S.pace);
    if (combo && c.kind === 'lane') { const t = Math.round(S.x) + c.dir; if (t < 0 || t > P.lanes - 1) combo = null; }
  }
  let milestone = null, named = false;
  if (combo) {
    S.chain++; S.maxChain = Math.max(S.maxChain, S.chain);
    S.found[combo] = (S.found[combo] || 0) + 1;
    milestone = CHAIN_NAMES[S.chain] || null;
    if (milestone) S.found[milestone] = (S.found[milestone] || 0) + 1;
    if (ALWAYS_NAME[combo] || !S.seen[combo]) { S.seen[combo] = 1; named = true; }
  } else if (judgeIt) S.chain = 0;
  if (judgeIt) S.events.push({ type: 'cut', id, combo, milestone, named });
  S.curId = id; S.curT = 0; S.curDur = c.len * P.durMul;
  // ショットが空間を作る
  if (c.kind === 'lane') { const from = Math.round(S.x); S.laneFrom = S.x; S.laneTo = from + c.dir; S.laneT = 0; }
  if (c.kind === 'event') {
    const v = fwd(S, S.level), vc = v * EV_CAR_SPEED, close = v - vc;
    S.cars.push({ lane: Math.round(S.x), y: S.y + close * (S.curDur + EV_CAR_AFTER), v: vc, hit: false });
  }
  if (c.kind === 'pace' && !S.pace) {
    const l = Math.round(S.x), side = l >= P.lanes - 1 ? -1 : l <= 0 ? 1 : (S.rng() < .5 ? -1 : 1);
    S.pace = { lane: l + side, off: 0.2, life: PACE_LIFE, hit: false };
  }
  if (c.speed) {
    const nl = Math.max(1, Math.min(MAX_LEVEL, S.level + c.speed));
    if (nl !== S.level) { S.level = nl; S.events.push({ type: 'speed', up: c.speed > 0 }); }
  }
  S.tunnel = id === 'sc_tunnel' ? 1 : 0;
  S.log.push({ t: S.t, id, combo, x: S.x, y: S.y, chain: S.chain });
}

function playReserved(S) {
  const i = S.res, id = S.hand[i];
  S.res = -1;
  startCard(S, id, true);
  let nw = deal(S);
  if (id === 'ev_car' && CARDS[S.hand[1 - i]].kind !== 'lane') nw = safeLaneCard(S); // 車が現れたら、すり抜けを配る
  S.hand[i] = nw;
}

function crash(S, why) {
  S.chain = 0; S.level = 1;
  S.events.push({ type: 'crash', why });
  S.log.push({ t: S.t, id: 'crash', combo: null, crash: true, why, x: S.x, y: S.y, chain: 0 });
}

function gameOver(S, why) {
  S.end = why; S.over = true;
  S.events.push({ type: 'end', why });
}
