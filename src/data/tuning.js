// 遊びの数値(灰色の箱 v4 と同じ)。

// 調整パネルで変えられる値の初期値。
export const DEFAULT_PARAMS = { durMul: 1, spdMul: 1, lanes: 5, ev: 0.16 };

// 調整パネルのつまみ。
export const KNOBS = [
  { k: 'durMul', name: 'ショットの長さ', min: 0.5, max: 2, step: 0.05, u: '倍' },
  { k: 'spdMul', name: '空間の速度', min: 0.5, max: 2, step: 0.05, u: '倍' },
  { k: 'lanes', name: '車線の数', min: 3, max: 7, step: 1, u: '' },
  { k: 'ev', name: '車が現れるショットの出やすさ', min: 0, max: 0.5, step: 0.02, u: '' },
];

// 速度段ごとの前進(車線/秒)。添字が速度段(1〜5)。
export const FWD0 = [0, 4.5, 5.6, 6.9, 8.3, 10.0];
export const MAX_LEVEL = 5;
export const START_LEVEL = 2;

export const LANE_T = 0.6;        // 車線を移る時間(秒)
export const PACE_LIFE = 18;      // 隣の車が並走する時間(秒)
export const PATH_STEP = 0.15;    // 通った道を記録する間隔(秒)

// 「前に車が現れる」:車の速さ(バイクに対する割合)と、ショットが終わってからぶつかるまでの秒数。
export const EV_CAR_SPEED = 0.45;
export const EV_CAR_AFTER = 1.0;

// 当たり判定(車線と、前後の距離)。
export const HIT_LANE = 0.55;
export const HIT_Y = 0.8;
export const RAIL_OVER = 0.45;    // 道の端をこれだけ越えるとガードレール
