// ルールが返した出来事を、画面の演出(浮かぶ文字と枠の光り)に変える。
import { C } from '../data/colors.js';

export const NOTE_LIFE = 1.6;
export const FLASH_LIFE = 0.35;

export function createEffects() {
  return { notes: [], flash: null };
}

function note(V, text, color, big) { V.notes.push({ text, color, t: 0, big }); }

export function applyEvents(V, events) {
  for (const e of events) {
    if (e.type === 'cut') {
      if (e.combo) {
        if (e.milestone) note(V, e.milestone, C.accent, true);
        if (e.named) note(V, e.combo, C.accent, true);
        else if (!e.milestone) note(V, 'COMBO', C.accent, false);
        V.flash = { c: C.accent, t: 0 };
      } else {
        V.flash = { c: C.plainFlash, t: 0 };
      }
    } else if (e.type === 'speed') {
      note(V, e.up ? '加速' : '減速', e.up ? C.accent : C.speedDown, false);
    } else if (e.type === 'crash') {
      note(V, e.why, C.danger, true);
      V.flash = { c: C.danger, t: 0 };
    }
  }
}

export function tickEffects(V, dt) {
  for (const n of V.notes) n.t += dt;
  V.notes = V.notes.filter(n => n.t < NOTE_LIFE);
  if (V.flash) { V.flash.t += dt; if (V.flash.t > FLASH_LIFE) V.flash = null; }
}
