// 簡報產生器：依第幾堂、幾分鐘、有幾個學生，排出不一樣的簡報。教案和上課模式都用這一份。
// 每一堂的內容在 lesson-1.js、lesson-2.js……，順序的依據寫在 docs/teaching.md。
import one from './lesson-1.js';
import two from './lesson-2.js';
import { rest } from './parts.js';

const PLANS = { 1: one, 2: two };
export const LIMITS = { minutes: [40, 120], students: [1, 40] };
export const PRESETS = [40, 60, 90];
const whole = (v, [min, max], fallback) => (Number.isFinite(Number(v)) && v !== '' && v !== null ? Math.max(min, Math.min(max, Math.round(Number(v)))) : fallback);
export const cleanClass = c => ({ lesson: Object.hasOwn(PLANS, c?.lesson) ? Number(c.lesson) : 1, minutes: whole(c?.minutes, LIMITS.minutes, 60), students: whole(c?.students, LIMITS.students, 12) });

// 兩人一組。單數時有一組 3 人，多出來的當小裁判。
export function groups(n) {
  const sets = Math.max(1, Math.floor(n / 2));
  const trio = n > 1 && n % 2 === 1;
  const pairs = trio ? sets - 1 : sets;
  const text = n === 1 ? '老師和他一組' : [pairs && `${pairs} 組 2 人`, trio && '1 組 3 人'].filter(Boolean).join('，');
  return { sets, trio, pairs, text };
}

// 休息和全班一起下，時間夠長才有。其他段落在 40、60、90、120 分鐘的課各有寫好的長度，中間按比例算。
const AT = [40, 60, 90, 120];
function share(plan, id, m) {
  if (id === 'rest') return m < 80 ? 0 : m < 105 ? 5 : 10;
  if (id === 'together') return m < 100 ? 0 : 12;
  const i = m >= 90 ? 2 : m >= 60 ? 1 : 0;
  const [a, b] = [plan.time[id][i], plan.time[id][i + 1]];
  return Math.round(a + (b - a) * (m - AT[i]) / (AT[i + 1] - AT[i]));
}

export function buildDeck(input) {
  const { lesson, minutes: m, students: n } = cleanClass(input);
  const plan = PLANS[lesson];
  const order = Object.keys(plan.parts);
  const g = groups(n);
  const time = Object.fromEntries(order.filter(id => id !== 'duel').map(id => [id, share(plan, id, m)]));
  time.duel = m - Object.values(time).reduce((a, b) => a + b, 0); // 下棋用剩下的時間
  const parts = { rest, ...plan.build({ m, n, g, time, duel: time.duel }) };
  let from = 0;
  const sections = order.filter(id => time[id] > 0).map(id => { const [short, phase] = plan.parts[id]; const s = { id, short, phase, minutes: time[id], from, to: from + time[id], ...parts[id] }; from = s.to; return s; });
  const slides = sections.flatMap((s, i) => s.slides.map(slide => ({ ...slide, section: i })));
  return {
    lesson, minutes: m, students: n, groups: g, sections, slides, trouble: plan.trouble, sources: plan.sources,
    need: [`${g.sets} 副將棋，木頭棋子比較好玩`, ...plan.need({ n, g }), '投影幕或大螢幕', ...(n > 20 ? [`${Math.ceil(n / 10)} 位小幫手，負責發棋和收棋`] : [])],
  };
}
