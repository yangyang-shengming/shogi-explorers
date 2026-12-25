// 封面：門簾後面，老師打招呼。一次只說一句。
import { HELLO } from '../content/welcome.js';
import { GLYPHS } from '../shared/glyphs.js';
import { bubble, portrait, readOut, hush } from './guide.js';

export function mountHello(root, { onDone, onSkip }) {
  let index = 0;
  root.className = 'hello';
  root.innerHTML = `<h1 class="noren" aria-label="將棋探險隊">${[...'將棋探險隊'].map(c => `<span aria-hidden="true"><svg viewBox="-50 -50 100 100"><path d="${GLYPHS[c]}"/></svg></span>`).join('')}</h1>
    <div class="hello-scene">${portrait()}<section class="bubble" aria-label="老師的話"></section></div>
    <button type="button" class="plain hello-skip" data-guide="skip">跳過，直接到首頁</button>`;
  const box = root.querySelector('.bubble');
  const show = () => { box.innerHTML = bubble(HELLO[index].say, { go: HELLO[index].go }); box.querySelector('[data-guide="go"]').focus({ preventScroll: true }); };
  const click = e => {
    const act = e.target.closest('[data-guide]')?.dataset.guide;
    if (act === 'speak') readOut(box);
    if (act === 'skip') onSkip();
    if (act !== 'go') return;
    hush();
    index += 1;
    if (index < HELLO.length) show(); else onDone();
  };
  root.addEventListener('click', click);
  show();
  return { destroy() { hush(); root.removeEventListener('click', click); root.innerHTML = ''; root.className = ''; } };
}
