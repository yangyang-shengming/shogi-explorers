import { header, store, esc } from '../shared/site.js';
import { LESSONS, LIVE, PUZZLES } from '../content/lessons.js';
import { createBoard } from '../shared/board.js';
import { load, snapshot } from '../shared/rules.js';
import { mountPuzzle } from '../shared/puzzle.js';
import { mountMatch } from '../shared/match.js';
import { mountDuel } from '../play/duel-board.js';
import { mountHello } from './hello.js';
import { mountMap } from './map.js';
import { startTour, stopTour } from './tour.js';

header(document.querySelector('#top'), { base: '../', links: [{ href: '#map', name: '學習地圖', tab: 'map' }, { href: '#plan', name: '備課', tab: 'plan' }, { href: '#board', name: '展示棋盤', tab: 'board' }, { href: '../play/', name: '學生站' }] });
const main = document.querySelector('main');
const stage = document.querySelector('#stage');
let live = null;
let stopStage = null;

function plan() {
  const lesson = LESSONS[0];
  const { need, steps, trouble, sources } = LIVE[1];
  let clock = 0;
  main.innerHTML = `<section class="today"><div><p class="when">第 1 堂，40 分鐘</p><h1>${lesson.title}</h1><p class="lead">${lesson.goal}</p>
      <div class="row-btns"><a class="button strong big" href="#live">開始上課</a><button type="button" class="big" data-do="print">列印教案</button></div></div>
      <div class="need"><h2>上課前準備</h2><ul>${need.map(n => `<li>${n}</li>`).join('')}</ul></div></section>
    <h2>流程和照唸稿</h2>
    <ol class="plan">${steps.map(s => { const from = clock; clock += s.minutes; return `<li class="panel"><p class="when">${from}–${clock} 分</p><div><h3>${s.title}</h3><p class="screen">${s.screen}</p><ul class="talk">${s.talk.map(t => `<li>${t}</li>`).join('')}</ul>${s.hands ? `<p class="hands"><b>換孩子動手：</b>${s.hands}</p>` : ''}<p class="watch"><b>注意：</b>${s.watch}</p></div></li>`; }).join('')}</ol>
    <h2>現場常見狀況</h2><dl class="trouble">${trouble.map(([a, b]) => `<div class="panel"><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
    <h2 class="noprint">這堂課參考了</h2><ul class="sources noprint">${sources.map(([name, href]) => `<li><a href="${href}">${name}</a></li>`).join('')}</ul>
    <div class="row-btns noprint"><a class="button" href="#map">看 8 堂課的學習地圖</a><button type="button" class="plain" data-do="tour">再帶我走一圈</button></div>`;
}

function board() {
  main.innerHTML = '<h1>展示棋盤</h1><p class="lead">完整的將棋盤，兩邊都能動，走錯會說明原因。這裡下的棋不會存檔。</p><div class="host"></div>';
  live = mountMatch(main.querySelector('.host'));
}

// ── 上課模式 ──
function startLive() {
  const { steps } = LIVE[1];
  let index = 0;
  let item = null;
  let left = 0;
  let running = true;
  document.body.classList.add('teaching');
  stage.hidden = false;
  stage.innerHTML = `<div class="stage-board"></div><section class="stage-side">
      <p class="when count"></p><h1 tabindex="-1"></h1><p class="screen"></p><p class="hands"></p><p class="feedback" aria-live="polite"></p>
      <div class="script" ${store.setting('script') ? '' : 'hidden'}><h2>老師說</h2><ul class="talk"></ul><p class="watch"></p></div></section>
    <footer class="stage-bar"><button type="button" data-do="exit">結束上課</button><button type="button" data-do="script" aria-pressed="${Boolean(store.setting('script'))}">老師提示</button><button type="button" data-do="full">全螢幕</button><button type="button" data-do="reset">重擺棋盤</button>
      <button type="button" class="clock" data-do="clock"></button><button type="button" data-do="prev">上一步</button><button type="button" class="strong" data-do="next">下一步</button></footer>`;
  const q = s => stage.querySelector(s);
  const tell = (t, tone = 'info') => { q('.feedback').textContent = t; q('.feedback').dataset.tone = tone; };
  const showClock = () => {
    const s = Math.abs(left);
    const time = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    q('.clock').textContent = `${left < 0 ? `超過 ${time}` : `剩 ${time}`}${running ? '' : '（暫停）'}`;
    q('.clock').setAttribute('aria-label', `${q('.clock').textContent}，按一下${running ? '暫停' : '繼續'}`);
    q('.clock').classList.toggle('over', left < 0);
  };
  function mount() {
    item?.destroy?.();
    const step = steps[index];
    const host = q('.stage-board');
    tell('');
    if (step.puzzle) item = mountPuzzle(host, PUZZLES.find(p => p.id === step.puzzle), { onMessage: tell, onSolved: t => tell(t, 'yes') });
    else if (step.board.kind === 'duel') item = mountDuel(host, { onMessage: t => tell(t, 'no'), onStatus: s => tell(`輪到${s.names[s.turn]}`), onFinish: s => tell(s.end.winner ? `${s.names[s.end.winner]}贏了！` : '平手！', 'yes') });
    else { item = createBoard(host, { label: step.board.label, hands: false, ...(step.board.view && { view: step.board.view }) }); item.render(snapshot(load(step.board.sfen))); }
  }
  function open(i) {
    index = Math.max(0, Math.min(steps.length - 1, i));
    const step = steps[index];
    left = step.minutes * 60;
    q('.count').textContent = `${index + 1} / ${steps.length}`;
    q('h1').textContent = step.title;
    q('.screen').textContent = step.screen;
    q('.hands').hidden = !step.hands;
    q('.hands').innerHTML = `<b>換你們動手：</b>${esc(step.hands)}`;
    q('.talk').innerHTML = step.talk.map(t => `<li>${esc(t)}</li>`).join('');
    q('.watch').innerHTML = `<b>注意：</b>${esc(step.watch)}`;
    q('[data-do="prev"]').disabled = index === 0;
    q('[data-do="next"]').textContent = index === steps.length - 1 ? '下課' : '下一步';
    showClock();
    mount();
    q('h1').focus({ preventScroll: true });
  }
  const tick = setInterval(() => { if (running) { left -= 1; showClock(); } }, 1000);
  const act = {
    exit() { location.hash = '#plan'; },
    prev() { open(index - 1); },
    next() { if (index === steps.length - 1) location.hash = '#plan'; else open(index + 1); },
    reset: mount,
    clock() { running = !running; showClock(); },
    script() { const s = q('.script'); s.hidden = !s.hidden; q('[data-do="script"]').setAttribute('aria-pressed', String(!s.hidden)); store.setting('script', !s.hidden); },
    full() { if (document.fullscreenElement) document.exitFullscreen(); else stage.requestFullscreen?.().catch(() => tell('這個瀏覽器不能全螢幕，按 F11 試試看。')); },
  };
  const click = e => act[e.target.closest('[data-do]')?.dataset.do]?.();
  const key = e => { if (e.key === 'PageDown' || e.key === 'ArrowRight') { e.preventDefault(); if (index < steps.length - 1) act.next(); } if (e.key === 'PageUp' || e.key === 'ArrowLeft') { e.preventDefault(); act.prev(); } };
  stage.addEventListener('click', click);
  addEventListener('keydown', key);
  open(0);
  stopStage = () => {
    clearInterval(tick);
    item?.destroy?.();
    stage.removeEventListener('click', click);
    removeEventListener('keydown', key);
    if (document.fullscreenElement) document.exitFullscreen();
    stage.hidden = true;
    stage.innerHTML = '';
    document.body.classList.remove('teaching');
    stopStage = null;
  };
}

main.addEventListener('click', e => { if (e.target.closest('[data-do="print"]')) print(); if (e.target.closest('[data-do="tour"]')) startTour(); });

// ── 封面：第一次來會先看到，看過或跳過就不再自動出現 ──
function hello() {
  const leave = then => () => { store.setting('guide', 'seen'); location.hash = '#plan'; then?.(); };
  document.body.classList.add('entering');
  const page = mountHello(document.querySelector('#hello'), { onDone: leave(startTour), onSkip: leave() });
  live = { destroy() { page.destroy(); document.body.classList.remove('entering'); } };
}
function route() {
  const tab = location.hash.slice(1) || 'plan';
  stopStage?.();
  live?.destroy();
  live = null;
  document.querySelectorAll('.top nav a').forEach(a => (a.dataset.tab === tab ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  if (tab === 'hello') { stopTour(); main.innerHTML = ''; hello(); } else if (tab === 'live') { main.innerHTML = ''; startLive(); } else if (tab === 'board') board(); else if (tab === 'map') live = mountMap(main); else plan();
}
addEventListener('hashchange', route);
if (!location.hash && !store.setting('guide')) history.replaceState(null, '', '#hello');
route();
