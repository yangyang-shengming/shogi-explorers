// 要上哪一堂、幾分鐘、有幾個學生。首頁和備課頁共用，改了馬上重排。
import { LIMITS, PRESETS, cleanClass } from '../content/deck.js';
import { LESSONS } from '../content/lessons.js';
import { store } from '../shared/site.js';

export const nowClass = () => cleanClass(store.setting('class'));
export function mountClassForm(host, onChange) {
  const draw = () => {
    const { lesson, minutes, students } = nowClass();
    host.querySelectorAll('[data-pick]').forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.pick) === lesson)));
    host.querySelectorAll('[data-min]').forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.min) === minutes)));
    if (document.activeElement !== host.querySelector('[name="minutes"]')) host.querySelector('[name="minutes"]').value = minutes;
    if (document.activeElement !== host.querySelector('[name="students"]')) host.querySelector('[name="students"]').value = students;
  };
  const save = change => { store.setting('class', cleanClass({ ...nowClass(), ...change })); draw(); onChange(); };
  host.classList.add('class-form', 'noprint');
  host.innerHTML = `<div class="which" role="group" aria-label="要上哪一堂"><b>要上哪一堂？</b><div class="picks">${LESSONS.filter(l => l.ready).map(l => `<button type="button" data-pick="${l.id}">第 ${l.id} 堂　${l.title}</button>`).join('')}</div></div>
    <div role="group" aria-label="這堂課幾分鐘"><b>這堂課幾分鐘？</b><div class="picks">${PRESETS.map(m => `<button type="button" data-min="${m}">${m} 分鐘</button>`).join('')}<label>自己填 <input type="number" name="minutes" min="${LIMITS.minutes[0]}" max="${LIMITS.minutes[1]}" inputmode="numeric"> 分鐘</label></div></div>
    <div role="group" aria-label="有幾個學生"><b>有幾個學生？</b><div class="picks"><button type="button" data-add="-1" aria-label="少一個學生">−</button><label><input type="number" name="students" min="${LIMITS.students[0]}" max="${LIMITS.students[1]}" inputmode="numeric" aria-label="學生人數"> 人</label><button type="button" data-add="1" aria-label="多一個學生">＋</button></div></div>
    <p class="hint">可以排 ${LIMITS.minutes.join(' 到 ')} 分鐘，${LIMITS.students.join(' 到 ')} 個學生。</p>`;
  host.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (b?.dataset.pick) save({ lesson: Number(b.dataset.pick) });
    if (b?.dataset.min) save({ minutes: Number(b.dataset.min) });
    if (b?.dataset.add) save({ students: nowClass().students + Number(b.dataset.add) });
  });
  // 還在打字時，只有填到範圍內才更新；離開欄位時再修正
  host.addEventListener('input', e => { const [min, max] = LIMITS[e.target.name]; const v = Number(e.target.value); if (v >= min && v <= max) save({ [e.target.name]: v }); });
  host.addEventListener('focusout', e => { if (e.target.name) { const { name, value } = e.target; save({ [name]: value }); e.target.value = nowClass()[name]; } });
  draw();
  return { save };
}
