// 「怎麼用」：隨時打得開的功能清單。按一個功能，就用發亮導覽帶著做一次。
import { HELP } from '../content/welcome.js';
import { esc } from '../shared/site.js';
import { keep } from '../shared/phrase.js';
import { startTour, stopTour } from './tour.js';

let panel = null;
let back = null;
export function closeHelp() {
  if (!panel) return;
  panel.remove();
  panel = null;
  back?.focus?.({ preventScroll: true });
}

export function openHelp({ onHello }) {
  if (panel) { closeHelp(); return; }
  back = document.activeElement;
  const teaching = document.body.classList.contains('teaching');
  const groups = teaching ? HELP.filter(g => g.live) : HELP;
  panel = document.createElement('div');
  panel.className = 'help-back';
  panel.innerHTML = `<aside class="help-panel" role="dialog" aria-modal="true" aria-label="怎麼用"><div class="help-head"><h2 tabindex="-1">怎麼用</h2><button type="button" data-help="close">關閉</button></div>
    <p class="hint">按一個功能，我帶你做一次。${teaching ? '其他功能，結束上課後再看。' : ''}</p>
    ${groups.map(g => `<h3>${g.group}</h3><ul>${g.items.map(i => `<li><button type="button" data-item="${HELP.indexOf(g)}-${g.items.indexOf(i)}"><b>${esc(i.name)}</b><span>${keep(i.about)}</span></button></li>`).join('')}</ul>`).join('')}
    ${teaching ? '' : '<div class="row-btns"><button type="button" data-help="tour">從頭帶我走一圈</button><button type="button" data-help="hello">回到封面</button></div>'}</aside>`;
  document.body.append(panel);
  panel.querySelector('h2').focus({ preventScroll: true });
  panel.addEventListener('click', e => {
    const item = e.target.closest('[data-item]')?.dataset.item.split('-').map(Number);
    const act = e.target === panel ? 'close' : e.target.closest('[data-help]')?.dataset.help;
    if (!item && !act) return;
    stopTour();
    closeHelp();
    if (item) startTour(HELP[item[0]].items[item[1]].steps);
    if (act === 'tour') startTour();
    if (act === 'hello') onHello();
  });
  panel.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.stopPropagation(); closeHelp(); }
    if (e.key !== 'Tab') return;
    const all = [...panel.querySelectorAll('button')];
    const edge = e.shiftKey ? all[0] : all.at(-1);
    if (document.activeElement === edge) { e.preventDefault(); (e.shiftKey ? all.at(-1) : all[0]).focus(); }
  });
}
