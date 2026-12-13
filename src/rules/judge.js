// 繋ぎの判定:表の並び → 形の一致 → 主役の切り替え。
import { CARDS, RELS } from '../data/cards.js';

const match = (pat, id) => pat === id || (pat === 'lane' && CARDS[id].kind === 'lane');

// prev から id へ繋いだときのコンボの名前。普通の繋ぎなら null。
// pacing:隣に車が並んでいるか。
export function judge(prev, id, pacing) {
  const r = RELS.find(r => match(r.a, prev) && match(r.b, id));
  if (r) return r.name;
  const a = CARDS[prev], b = CARDS[id];
  if (a.shape && a.shape === b.shape && prev !== id) return 'マッチカット';
  if (pacing && a.subj && b.subj && a.subj !== b.subj) return 'クロスカッティング';
  return null;
}
