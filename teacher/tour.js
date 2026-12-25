// 導覽：把一個地方打亮，其他先變暗也先按不到，等老師按了再往下走。
import { TOUR } from '../content/welcome.js';
import { bubble, face, readOut, hush } from './guide.js';
import { closeHelp } from './help.js';

const BEFORE = {
  hideScript() { if (!document.querySelector('.script').hidden) document.querySelector('[data-do="script"]').click(); },
  closeHelp,
};
let stop = null;
export const stopTour = () => stop?.();

// steps：沒給就走完整的一圈。free：發亮的地方可以自由操作；look：只能看，先不要按
export function startTour(steps = TOUR) {
  const whole = steps === TOUR;
  stopTour();
  const layer = document.createElement('div');
  layer.className = 'tour';
  layer.innerHTML = `<div class="tour-light"></div><section class="bubble tour-bubble" role="dialog" aria-label="導覽">${face()}<div class="tour-text"></div></section>`;
  document.body.append(layer);
  const light = layer.querySelector('.tour-light');
  const box = layer.querySelector('.tour-bubble');
  const text = layer.querySelector('.tour-text');
  let index = -1;
  let target = null;
  let answered = false;
  let passing = false; // 導覽自己按的，不要擋
  let frame = 0;
  let gone = false;
  let drawn = '';

  const step = () => steps[index];
  const write = (say, go) => {
    text.innerHTML = `${bubble(say, { go })}<div class="tour-foot">${go ? '' : '<b>按發亮的地方</b>'}<button type="button" class="plain" data-guide="skip">${whole ? '跳過導覽' : '不看了'}</button><span>${index + 1} / ${steps.length}</span></div>`;
    drawn = '';
  };
  function open(i) {
    hush();
    if (i >= steps.length) return stop();
    index = i;
    target = null;
    answered = false;
    if (step().before === 'closeHelp') closeHelp();
    if (step().at && location.hash !== `#${step().at}`) location.hash = `#${step().at}`;
    write(step().say, step().press ? '' : step().go || '知道了');
    if (!step().target) text.querySelector('[data-guide="go"]').focus({ preventScroll: true });
  }
  // 換頁後元素才會出現，每一格畫面都找一次、對一次位置
  function follow() {
    frame = requestAnimationFrame(follow);
    if (step().target && !target?.isConnected) {
      if (step().at && location.hash !== `#${step().at}`) { location.hash = `#${step().at}`; return; }
      target = document.querySelector(step().target);
      if (!target?.getClientRects().length) { target = null; return; } // 還沒畫出來
      if (step().before) { passing = true; BEFORE[step().before](); passing = false; }
      scrollBy({ top: target.getBoundingClientRect().top - 70, behavior: 'instant' }); // 上面留一點，下面放得下對話框
      const focus = step().press === true ? target : step().press ? target.querySelector('[tabindex="0"]') : text.querySelector('[data-guide="go"]');
      focus?.focus({ preventScroll: true });
    }
    place();
  }
  function place() {
    const w = document.documentElement.clientWidth;
    const h = innerHeight;
    const r = target?.getBoundingClientRect();
    const key = r ? [r.x, r.y, r.width, r.height, w, h].join() : `c${w},${h}`;
    if (key === drawn) return;
    drawn = key;
    const bw = box.offsetWidth;
    const bh = box.offsetHeight;
    const clamp = (v, max) => Math.max(12, Math.min(v, max - 12));
    if (!r) {
      Object.assign(light.style, { left: '50%', top: '50%', width: 0, height: 0 });
      Object.assign(box.style, { left: `${(w - bw) / 2}px`, top: `${(h - bh) / 2}px` });
      return;
    }
    const pad = 8;
    const L = Math.max(4, r.left - pad);
    const T = Math.max(4, r.top - pad);
    const R = Math.min(w - 4, r.right + pad);
    const B = Math.min(h - 4, r.bottom + pad);
    Object.assign(light.style, { left: `${L}px`, top: `${T}px`, width: `${R - L}px`, height: `${B - T}px` });
    let x = clamp((L + R - bw) / 2, w - bw);
    let y;
    if (h - B > bh + 28) y = B + 16;
    else if (T > bh + 28) y = T - bh - 16;
    else {
      y = clamp((T + B - bh) / 2, h - bh);
      if (w - R > bw + 28) x = R + 16; else if (L > bw + 28) x = L - bw - 16; else y = h - bh - 12;
    }
    Object.assign(box.style, { left: `${x}px`, top: `${y}px` });
  }
  function guard(e) {
    if (passing) return;
    const inBox = box.contains(e.target);
    const inTarget = Boolean(!step().look && target?.contains(e.target));
    if (step().free && inTarget && e.key !== 'Escape') return;
    if (e.type === 'keydown') {
      const press = e.key === 'Enter' || e.key === ' ' || (inTarget && typeof step().press === 'string' && e.key.startsWith('Arrow'));
      if (e.key === 'Escape') { e.preventDefault(); stop(); } else if (e.key !== 'Tab' && !(press && (inBox || inTarget))) { e.preventDefault(); e.stopPropagation(); }
      return;
    }
    if (!inBox && !inTarget) {
      e.preventDefault();
      e.stopPropagation();
      if (e.type === 'click') { box.classList.remove('nudge'); void box.offsetWidth; box.classList.add('nudge'); }
      return;
    }
    if (e.type !== 'click') return;
    if (inBox) {
      const act = e.target.closest('[data-guide]')?.dataset.guide;
      if (act === 'speak') readOut(box);
      if (act === 'skip') stop();
      if (act === 'go') open(index + 1);
      return;
    }
    const { press, after } = step();
    if (answered || (typeof press === 'string' && !e.target.closest(press))) return;
    answered = true;
    setTimeout(() => { if (gone) return; if (after) { write(after, '知道了'); text.querySelector('[data-guide="go"]').focus({ preventScroll: true }); } else open(index + 1); });
  }
  const events = ['click', 'pointerdown', 'keydown'];
  events.forEach(n => addEventListener(n, guard, true));
  stop = () => {
    stop = null;
    gone = true;
    hush();
    cancelAnimationFrame(frame);
    events.forEach(n => removeEventListener(n, guard, true));
    layer.remove();
  };
  open(0);
  follow();
}
