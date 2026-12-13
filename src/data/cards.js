// ショット表と関係表(灰色の箱 v4 と同じ中身)。
// 仕様は docs/spec/cards.md と docs/spec/rules.md。

// ショット表:1行に1ショット。
// len=ショットの長さ(秒)、subj=映っている主役、shape=形(マッチカット用)
export const CARDS = {
  cam_back:     { kind: 'cam', cam: 'back', subj: 'bike', len: 4, label: '後ろから追う' },
  cam_side:     { kind: 'cam', cam: 'side', subj: 'bike', len: 4, label: '横から並走' },
  cam_front:    { kind: 'cam', cam: 'front', subj: 'bike', len: 3.5, label: '前から迎える' },
  cam_air:      { kind: 'cam', cam: 'air', subj: 'bike', len: 8, label: '空から見下ろす' },
  cam_face:     { kind: 'cam', cam: 'face', subj: 'bike', len: 3, label: 'ライダーの顔' },
  lane_R:       { kind: 'lane', dir: 1, subj: 'bike', len: 2.5, label: '右へすり抜ける' },
  lane_L:       { kind: 'lane', dir: -1, subj: 'bike', len: 2.5, label: '左へすり抜ける' },
  ev_car:       { kind: 'event', len: 3, label: '前に車が現れる' },
  ev_pace:      { kind: 'pace', len: 4, label: '隣に車が並ぶ' },
  car_cam:      { kind: 'carshot', subj: 'car', len: 3.5, label: '隣の車を撮る' },
  car_face:     { kind: 'carshot', subj: 'car', len: 3, label: '隣の運転手の顔' },
  ins_throttle: { kind: 'insert', speed: 1, len: 1.5, label: 'アクセルを開ける' },
  ins_brake:    { kind: 'insert', speed: -1, len: 2, label: 'ブレーキを握る' },
  ins_meter:    { kind: 'insert', shape: 'circle', len: 1.8, label: 'メーターの針' },
  ins_wheel:    { kind: 'insert', shape: 'circle', len: 1.8, label: '回る車輪' },
  sc_sun:       { kind: 'scene', shape: 'circle', len: 7, label: '沈む夕日' },
  sc_sign:      { kind: 'scene', len: 4, label: '道路標識' },
  sc_tunnel:    { kind: 'scene', len: 5, label: 'トンネル' },
};

// 特別な繋がりの表(良い並び = コンボ)。'lane' は左右どちらのすり抜けにも当たる。
export const RELS = [
  { a: 'cam_back', b: 'cam_side', name: '回り込み' },
  { a: 'cam_side', b: 'cam_front', name: '回り込み' },
  { a: 'cam_face', b: 'sc_sun', name: '視線つなぎ' },
  { a: 'cam_face', b: 'sc_sign', name: '視線つなぎ' },
  { a: 'ev_car', b: 'lane', name: 'アクションつなぎ' },
  { a: 'sc_tunnel', b: 'cam_front', name: '光への抜け' },
  { a: 'cam_air', b: 'sc_sun', name: '旅の全景' },
  { a: 'ins_throttle', b: 'ins_meter', name: '原因と結果' },
  { a: 'car_face', b: 'cam_face', name: '視線の交換' },
];

// 観客が意識しにくい技法は、毎回名前を出す。
export const ALWAYS_NAME = { 'マッチカット': 1 };

// 連続したコンボの数につく名前。
export const CHAIN_NAMES = { 3: '見せ場', 5: '名シーン', 8: '伝説の一幕' };

// 山札:まず種類を重みで選び、次に種類の中から等しい確率で1枚選ぶ。
// 重みのうち、調整値や状況で変わるもの('ev_car' は調整値、'ev_pace' と 'car' は並走中かどうか)は
// rules/deck.js で決める。同じ id を2回並べると、その分出やすくなる。
export const DECK_GROUPS = {
  cam: ['cam_back', 'cam_side', 'cam_front', 'cam_air', 'cam_face'],
  lane: ['lane_R', 'lane_L'],
  car: ['car_cam', 'car_face'],
  ins: ['ins_throttle', 'ins_throttle', 'ins_brake', 'ins_meter', 'ins_wheel'],
  scene: ['sc_sun', 'sc_sign', 'sc_tunnel'],
};
export const DECK_WEIGHTS = {
  cam: 0.30,
  lane: 0.13,
  ev_pace: 0.07,   // 並走中は 0
  car: 0.03,       // 並走中は CAR_WEIGHT_PACING
  ins: 0.16,
  scene: 0.12,
};
export const CAR_WEIGHT_PACING = 0.2;

// 最初に流れるショット。
export const FIRST_CARD = 'cam_back';
