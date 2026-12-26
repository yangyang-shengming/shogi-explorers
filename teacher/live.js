// 上課模式：把簡報投影出來。左邊是畫面，右邊是給孩子看的字，老師要說的話平常藏著。
import { PUZZLES } from '../content/lessons.js';
import { buildDeck } from '../content/deck.js';
import { createBoard } from '../shared/board.js';
import { load, snapshot } from '../shared/rules.js';
import { mountPuzzle } from '../shared/puzzle.js';
import { mountDuel } from '../play/duel-board.js';
import { phrase, keep } from '../shared/phrase.js';
import { store } from '../shared/site.js';
import { portrait } from './guide.js';
import { scene, rulesList, callBoard, waysBoard } from './scenes.js';
import { nowClass } from './class-form.js';
import { GAMES, howEnded } from '../play/duel.js';

export const clockText = s => `${Math.floor(Math.abs(s) / 60)}:${String(Math.abs(s) % 60).padStart(2, '0')}`;

export function mountLive(stage, { onExit, onHelp }) {
  const deck = buildDeck(nowClass());
  let index = 0;
  let item = null;
  let left = 0;
  let running = true;
  document.body.classList.add('teaching');
  stage.hidden = false;
  stage.innerHTML = `<div class="stage-board"></div><section class="stage-side">
      <p class="when count"></p><h1 tabindex="-1"></h1><p class="screen"></p><p class="hands"></p><p class="feedback" aria-live="polite"></p>
      <div class="script" ${store.setting('script') ? '' : 'hidden'}><h2>老師說</h2><ul class="talk"></ul><p class="watch"></p></div></section>
    <nav class="flow" aria-label="這堂課的流程" hidden><h2>跳到哪一段？</h2><ol>${deck.sections.map((s, i) => `<li><button type="button" data-go="${i}"><span>${s.from}–${s.to} 分</span>${s.title}</button></li>`).join('')}</ol></nav>
    <footer class="stage-bar"><button type="button" data-do="exit">結束上課</button><button type="button" data-do="script" aria-pressed="${Boolean(store.setting('script'))}">老師提示</button><button type="button" data-do="flow" aria-expanded="false">流程</button><button type="button" data-do="reset">重擺棋盤</button><button type="button" data-do="full">全螢幕</button><button type="button" data-do="help">怎麼用</button>
      <button type="button" class="clock" data-do="clock"></button><button type="button" data-do="prev">上一頁</button><button type="button" class="strong" data-do="next">下一頁</button></footer>`;
  const q = s => stage.querySelector(s);
  const tell = (t, tone = 'info') => { q('.feedback').innerHTML = phrase(t); q('.feedback').dataset.tone = tone; };
  const showClock = () => {
    q('.clock').textContent = `${left < 0 ? '超過' : '剩'} ${clockText(left)}${running ? '' : '（暫停）'}`;
    q('.clock').setAttribute('aria-label', `${q('.clock').textContent}，按一下${running ? '暫停' : '繼續'}`);
    q('.clock').classList.toggle('over', left < 0);
    const big = q('.big-clock');
    if (big) big.textContent = clockText(Math.max(0, left));
  };
  function mount() {
    item?.destroy?.();
    item = null;
    const old = q('.stage-board');
    const host = document.createElement('div');
    const v = deck.slides[index].visual;
    host.className = `stage-board${v.board || v.puzzle || v.duel ? '' : ' stage-art'}`;
    old.replaceWith(host);
    tell('');
    q('[data-do="reset"]').disabled = !(v.puzzle || v.duel);
    if (v.puzzle) item = mountPuzzle(host, PUZZLES.find(p => p.id === v.puzzle), { onMessage: tell, onSolved: t => tell(t, 'yes') });
    else if (v.duel) item = mountDuel(host, { game: GAMES[v.duel], onMessage: t => tell(t, 'no'), onStatus: s => tell(`輪到${s.names[s.turn]}${s.danger ? '，玉將有危險！' : ''}`), onFinish: s => tell(`${howEnded(s)}${s.end.winner ? `${s.names[s.end.winner]}贏了！` : '平手！'}`, 'yes') });
    else if (v.board) { item = createBoard(host, { label: v.board.label, hands: false, ...(v.board.view && { view: v.board.view }) }); item.render(snapshot(load(v.board.sfen))); } else host.innerHTML = v.host ? portrait() : v.scene ? scene(v.scene) : v.list ? rulesList(v.list) : v.call ? callBoard(v.call) : v.ways ? waysBoard(v.ways) : '<p class="big-clock"></p>';
  }
  function open(i) {
    const before = deck.slides[index].section;
    index = Math.max(0, Math.min(deck.slides.length - 1, i));
    const s = deck.slides[index];
    const part = deck.sections[s.section];
    if (s.section !== before || !q('h1').textContent) left = part.minutes * 60; // 同一段的頁共用一個倒數
    q('.count').textContent = `${part.title}　${index + 1} / ${deck.slides.length}`;
    q('h1').innerHTML = phrase(s.title);
    q('.screen').innerHTML = phrase(s.screen);
    q('.hands').hidden = !s.hands;
    q('.hands').innerHTML = `<b>換你們動手：</b>${phrase(s.hands)}`;
    q('.talk').innerHTML = s.talk.map(t => `<li>${keep(t)}</li>`).join('');
    q('.watch').hidden = !s.watch;
    q('.watch').innerHTML = `<b>注意：</b>${keep(s.watch)}`;
    q('[data-do="prev"]').disabled = index === 0;
    q('[data-do="next"]').textContent = index === deck.slides.length - 1 ? '下課' : '下一頁';
    stage.querySelectorAll('[data-go]').forEach((b, k) => (k === s.section ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')));
    flow(false);
    mount();
    showClock();
    q('h1').focus({ preventScroll: true });
  }
  function flow(on) { q('.flow').hidden = !on; q('[data-do="flow"]').setAttribute('aria-expanded', String(on)); }
  const tick = setInterval(() => { if (running) { left -= 1; showClock(); } }, 1000);
  const act = {
    exit: onExit,
    help: onHelp,
    prev() { open(index - 1); },
    next() { if (index === deck.slides.length - 1) onExit(); else open(index + 1); },
    reset: mount,
    flow() { flow(q('.flow').hidden); if (!q('.flow').hidden) q('.flow [aria-current]').focus(); },
    clock() { running = !running; showClock(); },
    script() { const s = q('.script'); s.hidden = !s.hidden; q('[data-do="script"]').setAttribute('aria-pressed', String(!s.hidden)); store.setting('script', !s.hidden); },
    full() { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.().catch(() => tell('這個瀏覽器不能全螢幕，按 F11 試試看。')); },
  };
  const click = e => {
    const go = e.target.closest('[data-go]');
    if (go) open(deck.slides.findIndex(s => s.section === Number(go.dataset.go)));
    else act[e.target.closest('[data-do]')?.dataset.do]?.();
  };
  const key = e => {
    if (document.querySelector('.help-panel')) return;
    if (e.key === 'Escape') flow(false);
    if (e.key === 'PageDown' || e.key === 'ArrowRight') { e.preventDefault(); if (index < deck.slides.length - 1) act.next(); }
    if (e.key === 'PageUp' || e.key === 'ArrowLeft') { e.preventDefault(); act.prev(); }
  };
  stage.addEventListener('click', click);
  addEventListener('keydown', key);
  open(0);
  return { destroy() {
    clearInterval(tick);
    item?.destroy?.();
    stage.removeEventListener('click', click);
    removeEventListener('keydown', key);
    if (document.fullscreenElement) document.exitFullscreen();
    stage.hidden = true;
    stage.innerHTML = '';
    document.body.classList.remove('teaching');
  } };
}
