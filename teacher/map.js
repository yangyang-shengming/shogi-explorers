// 第零章「學習地圖導覽」：先看終點，再看 8 堂課和工具。一次只看一頁。
import { tidy } from '../shared/phrase.js';
import { LESSONS } from '../content/lessons.js';
import { CHAPTER, FINISH, AFTER, TOOLS } from '../content/welcome.js';
import { createBoard } from '../shared/board.js';
import { load, snapshot, legalMoves, play, whyNot, BLACK, WHITE } from '../shared/rules.js';
import { pieceSVG } from '../shared/pieces.js';
import { bubble, face, readOut, hush } from './guide.js';

function mountFinish(host) {
  host.innerHTML = '<div class="board-host"></div><div class="finish-side"><p class="feedback" aria-live="polite"></p><div class="row-btns"><button type="button" data-do="again" hidden>再試一次</button><button type="button" data-do="answer">看答案</button></div></div>';
  const q = s => host.querySelector(s);
  let pos;
  let over;
  const board = createBoard(q('.board-host'), {
    view: FINISH.view, label: '最後一步', sideNames: { [BLACK]: '你', [WHITE]: '對方' },
    canPick: (s, piece) => !over && piece.side === pos.color,
    targets: s => legalMoves(pos, { view: FINISH.view, promotions: false, from: s }),
    onMove: (m, { viaDrag }) => go(m, !viaDrag),
    onIllegal(from, to) { if (!over) tell(from === to ? '這是對方的玉將。拿你手上的金將。' : whyNot(pos, from, to), 'no'); },
  });
  const tell = (t, tone) => { q('.feedback').textContent = t; q('.feedback').dataset.tone = tone; };
  function go(m, animate) {
    play(pos, m.usi);
    over = true;
    const ways = legalMoves(pos);
    const mate = pos.checked && !ways.length;
    const marks = Object.fromEntries(ways.filter(w => w.type === 'king').map(w => [w.to, 'goal']));
    board.render({ ...snapshot(pos), marks, last: m }, { animate: animate && m });
    tell(mate ? '將死！金將擋在玉將正前方，後面有步兵保護，玉將吃不掉它，也逃不走。' : '玉將還逃得掉，圈圈就是它能去的格子。', mate ? 'yes' : 'no');
    q('[data-do="again"]').hidden = false;
    q('[data-do="answer"]').hidden = mate;
  }
  function reset() {
    pos = load(FINISH.sfen);
    over = false;
    tell('', 'info');
    q('[data-do="again"]').hidden = true;
    q('[data-do="answer"]').hidden = false;
    board.render(snapshot(pos));
  }
  host.onclick = e => {
    const act = e.target.closest('[data-do]')?.dataset.do;
    if (act === 'again') reset();
    if (act === 'answer') { reset(); go(legalMoves(pos).find(m => m.usi === FINISH.answer), true); }
  };
  reset();
  return board;
}

function mountRoad(host) {
  host.innerHTML = `<ol class="road">${LESSONS.map((l, i) => `<li style="--i:${i}"><button type="button" class="stop" data-lesson="${l.id}">${pieceSVG(l.piece)}<b>第 ${l.id} 堂</b><span>${l.title}</span></button></li>`).join('')}</ol><div class="panel road-now" aria-live="polite"></div>`;
  const show = id => {
    const l = LESSONS.find(x => x.id === id);
    host.querySelectorAll('.stop').forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.lesson) === id)));
    host.querySelector('.road-now').innerHTML = `<div><p class="when">第 ${l.id} 堂，${l.ready ? '可以上課' : '教案準備中'}</p><h2>${l.title}</h2><p>${l.goal}</p></div><ul>${l.points.map(p => `<li>${p}</li>`).join('')}</ul>`;
    tidy(host.querySelector('.road-now'));
  };
  host.onclick = e => { const b = e.target.closest('[data-lesson]'); if (b) show(Number(b.dataset.lesson)); };
  show(1);
}

const PAGES = {
  finish: mountFinish,
  after(host) { host.innerHTML = `<dl class="after-list">${AFTER.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`; },
  road: mountRoad,
  tools(host) { host.innerHTML = `<ul class="tool-list">${TOOLS.map(t => `<li><a href="${t.href}">${t.name}</a><p>${t.about}</p></li>`).join('')}</ul><div class="row-btns"><a class="button strong big" href="#home">到首頁，準備第 1 堂</a><a class="button big" href="#hello">再聽一次介紹</a></div>`; },
};

export function mountMap(main) {
  let index = 0;
  let item = null;
  main.innerHTML = `<div class="map-head"><div><p class="when">第零章，學習地圖導覽</p><h1 tabindex="-1"></h1></div><p class="when map-count"></p></div>
    <div class="map-body"><section class="map-guide">${face()}<div class="bubble"></div></section><div class="map-page"></div></div>
    <div class="map-nav"><button type="button" class="big" data-map="prev">上一頁</button><button type="button" class="strong big" data-map="next"></button></div>`;
  const q = s => main.querySelector(s);
  function open(i, focus = true) {
    hush();
    item?.destroy?.();
    index = i;
    const page = CHAPTER[i];
    q('h1').textContent = page.title;
    q('.map-count').textContent = `${i + 1} / ${CHAPTER.length}`;
    q('.map-guide .bubble').innerHTML = bubble(page.say);
    q('.map-body').dataset.page = page.id;
    const old = q('.map-page');
    const host = document.createElement('div');
    host.className = `map-page map-${page.id}`;
    old.replaceWith(host);
    item = PAGES[page.id](host);
    tidy(main);
    q('[data-map="prev"]').disabled = i === 0;
    q('[data-map="next"]').hidden = i === CHAPTER.length - 1;
    q('[data-map="next"]').textContent = i < CHAPTER.length - 1 ? `下一頁：${CHAPTER[i + 1].title}` : '';
    if (focus) { q('h1').focus({ preventScroll: true }); scrollTo(0, 0); }
  }
  const click = e => {
    const act = e.target.closest('[data-map]')?.dataset.map;
    if (act === 'prev') open(index - 1);
    if (act === 'next') open(index + 1);
    if (e.target.closest('[data-guide="speak"]')) readOut(main);
  };
  main.addEventListener('click', click);
  open(0, false);
  return { destroy() { hush(); item?.destroy?.(); main.removeEventListener('click', click); } };
}
